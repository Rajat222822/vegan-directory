/**
 * The /why-vegan globe (three.js).
 * One scene that morphs from "today" (smoky, rust-red) to "a vegan world" (green land, blue ocean)
 * as `setProgress(0..1)` is called by the scroll handler.
 */
import * as THREE from "three";

export type GlobeHandle = {
  setProgress: (p: number) => void;
  /** "kick" = bright pulse (the turn), "shake" = rumble (heavy fact). */
  impulse: (kind: "kick" | "shake") => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

// ---------- tiny 3D value noise (for stylised continents, no texture download) ----------
function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}
export function fbm(x: number, y: number, z: number) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < 4; i++) {
    v += a * noise3(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return v;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createGlobe(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): GlobeHandle {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const root = new THREE.Group(); // positioned per layout
  const globe = new THREE.Group(); // rotates
  root.add(globe);
  scene.add(root);

  const uniforms = {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uPixel: { value: renderer.getPixelRatio() },
  };

  // ---------- ocean ----------
  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uMix; varying vec3 vN; varying vec3 vView;
        void main() {
          vec3 light = normalize(vec3(-0.6, 0.5, 0.8));
          float d = clamp(dot(vN, light), 0.0, 1.0);
          vec3 oldDeep = vec3(0.10, 0.06, 0.05), oldLit = vec3(0.30, 0.16, 0.11);
          vec3 newDeep = vec3(0.01, 0.10, 0.24), newLit = vec3(0.07, 0.42, 0.72);
          vec3 col = mix(mix(oldDeep, oldLit, d), mix(newDeep, newLit, d), uMix);
          float rim = pow(1.0 - max(dot(vN, vView), 0.0), 3.0);
          col += rim * mix(vec3(0.55, 0.20, 0.10), vec3(0.25, 0.75, 1.0), uMix) * 0.6;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  globe.add(ocean);

  // ---------- land as glowing dots ----------
  const target = small ? 9000 : 16000;
  const pos: number[] = [];
  const rnd: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < target; i++) {
    const y = 1 - (i / (target - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * r, z = Math.sin(th) * r;
    const n = fbm(x * 1.7 + 3.1, y * 1.7 - 1.3, z * 1.7 + 0.7);
    const polar = Math.abs(y) > 0.9 ? 0.08 : 0;
    if (n + polar > 0.49) {
      pos.push(x * 1.006, y * 1.006, z * 1.006);
      rnd.push(Math.random());
    }
  }
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  landGeo.setAttribute("aRand", new THREE.Float32BufferAttribute(rnd, 1));
  const land = new THREE.Points(
    landGeo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float uMix; uniform float uTime; uniform float uPixel;
        attribute float aRand; varying float vR; varying float vFacing;
        void main() {
          vR = aRand;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vFacing = dot(normalize((modelViewMatrix * vec4(position,0.0)).xyz), vec3(0.0,0.0,1.0));
          float bloom = mix(1.0, 1.35, uMix) * (0.85 + 0.3 * sin(uTime * 1.5 + aRand * 20.0) * mix(0.6, 0.25, uMix));
          gl_PointSize = 2.8 * bloom * uPixel * (6.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uMix; uniform float uTime; varying float vR; varying float vFacing;
        void main() {
          vec2 c = gl_PointCoord - 0.5; float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.1, d);
          vec3 oldA = vec3(0.55, 0.35, 0.27), oldB = vec3(0.95, 0.32, 0.18);
          float ember = step(0.86, vR) * (0.6 + 0.4 * sin(uTime * 4.0 + vR * 40.0));
          vec3 oldC = mix(oldA, oldB, ember);
          vec3 newC = mix(vec3(0.20, 0.72, 0.36), vec3(0.65, 0.92, 0.40), vR);
          vec3 col = mix(oldC, newC, uMix);
          float side = smoothstep(-0.2, 0.35, vFacing);
          gl_FragColor = vec4(col, a * side);
        }`,
    }),
  );
  globe.add(land);

  // ---------- atmosphere ----------
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 64, 64),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vN;
        void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uMix; varying vec3 vN;
        void main() {
          float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0,0.0,1.0))), 3.2);
          vec3 col = mix(vec3(0.95, 0.35, 0.15), vec3(0.30, 0.85, 1.0), uMix);
          gl_FragColor = vec4(col, 1.0) * i * mix(0.9, 1.0, uMix);
        }`,
    }),
  );
  root.add(atmo);

  // ---------- drifting particles: smoke & embers (today) -> sparkles & seeds (vegan world) ----------
  const pCount = small ? 450 : 900;
  const pPos = new Float32Array(pCount * 3);
  const pSeed = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    pPos.set([Math.cos(t) * r, u, Math.sin(t) * r], i * 3);
    pSeed[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeed, 1));
  const particles = new THREE.Points(
    pGeo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uMix; uniform float uPixel;
        attribute float aSeed; varying float vLife; varying float vSeed;
        void main() {
          float speed = mix(0.05, 0.03, uMix);
          float life = fract(uTime * speed + aSeed);
          vLife = life; vSeed = aSeed;
          float radius = 1.05 + life * mix(1.4, 1.0, uMix);
          vec3 p = normalize(position) * radius;
          p.y += life * mix(0.25, 0.6, uMix);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = mix(7.0, 4.0, uMix) * (0.4 + aSeed) * uPixel * (6.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uMix; uniform float uTime; varying float vLife; varying float vSeed;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.0, d);
          float fade = sin(vLife * 3.14159);
          vec3 smoke = mix(vec3(0.35, 0.22, 0.18), vec3(1.0, 0.45, 0.2), step(0.8, vSeed));
          vec3 spark = mix(vec3(0.55, 1.0, 0.65), vec3(0.6, 0.9, 1.0), vSeed);
          vec3 col = mix(smoke, spark, uMix);
          float twinkle = mix(1.0, 0.6 + 0.4 * sin(uTime * 3.0 + vSeed * 50.0), uMix);
          gl_FragColor = vec4(col, soft * fade * mix(0.35, 0.8, uMix) * twinkle);
        }`,
    }),
  );
  root.add(particles);

  // ---------- distant stars ----------
  const sCount = 700;
  const sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = 18 + Math.random() * 10;
    const k = Math.sqrt(1 - u * u);
    sPos.set([Math.cos(t) * k * r, u * r, Math.sin(t) * k * r - 10], i * 3);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(
    sGeo,
    new THREE.PointsMaterial({ size: 0.06, color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  scene.add(stars);

  // ---------- camera path: the globe travels from the top of the screen to the bottom ----------
  // Keyframes along scroll progress (0..1). x/y in world units, s = scale.
  type Key = { p: number; x: number; y: number; s: number };
  const WIDE: Key[] = [
    { p: 0.0, x: 0.0, y: 2.6, s: 1.35 }, // cold open: a huge planet peeking from the top
    { p: 0.07, x: 1.35, y: 0.9, s: 1.0 },
    { p: 0.18, x: 1.55, y: 0.25, s: 1.12 },
    { p: 0.3, x: 1.3, y: -0.35, s: 1.05 },
    { p: 0.4, x: 1.55, y: -0.75, s: 1.25 }, // the planet sinks under the weight
    { p: 0.54, x: 0.0, y: 0.0, s: 1.55 }, // the turn: centre stage
    { p: 0.66, x: 1.35, y: 0.55, s: 1.05 },
    { p: 0.78, x: 1.5, y: 0.0, s: 1.15 },
    { p: 0.9, x: 1.3, y: -0.6, s: 1.05 },
    { p: 1.0, x: 0.6, y: -1.9, s: 1.3 }, // sets like a sun at the bottom
  ];
  const NARROW: Key[] = [
    { p: 0.0, x: 0.0, y: 2.2, s: 1.0 },
    { p: 0.07, x: 0.0, y: 1.35, s: 0.7 },
    { p: 0.4, x: 0.0, y: 0.85, s: 0.75 },
    { p: 0.54, x: 0.0, y: 0.35, s: 1.0 },
    { p: 0.66, x: 0.0, y: 1.3, s: 0.7 },
    { p: 0.9, x: 0.0, y: 0.95, s: 0.75 },
    { p: 1.0, x: 0.0, y: -0.6, s: 0.9 },
  ];
  let keys = WIDE;
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    keys = w / h > 1.05 ? WIDE : NARROW;
  }
  function pathAt(p: number) {
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (p >= keys[i].p && p <= keys[i + 1].p) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    const t = smoothstep(0, 1, (p - a.p) / Math.max(0.0001, b.p - a.p));
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t };
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- pointer tilt ----------
  let tx = 0, ty = 0;
  const onPointer = (e: PointerEvent) => {
    tx = (e.clientY / window.innerHeight - 0.5) * 0.35;
    ty = (e.clientX / window.innerWidth - 0.5) * 0.5;
  };
  if (!opts.reducedMotion) window.addEventListener("pointermove", onPointer, { passive: true });

  // ---------- loop ----------
  let progress = 0;
  let mix = 0;
  let active = true;
  let raf = 0;
  let last = performance.now();
  let spin = 0;
  let kick = 0; // short scale pulse (the turn)
  let shake = 0; // camera shake (heavy facts)

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const targetMix = smoothstep(0.44, 0.64, progress);
    mix += (targetMix - mix) * Math.min(1, dt * 4);
    uniforms.uMix.value = mix;
    if (!opts.reducedMotion) {
      uniforms.uTime.value += dt;
      spin += dt * (0.06 + 0.05 * mix);
    }
    globe.rotation.y = spin + progress * Math.PI * 1.6;
    globe.rotation.x += (tx + 0.25 - globe.rotation.x) * Math.min(1, dt * 3);
    root.rotation.y += (ty * 0.4 - root.rotation.y) * Math.min(1, dt * 3);
    const k = pathAt(progress);
    kick *= Math.pow(0.04, dt);
    shake *= Math.pow(0.02, dt);
    const ease = opts.reducedMotion ? 1 : Math.min(1, dt * 2.2);
    const sc = k.s * (1 + 0.05 * mix + kick * 0.18);
    root.scale.setScalar(root.scale.x + (sc - root.scale.x) * ease);
    root.position.x += (k.x - root.position.x) * ease;
    root.position.y += (k.y - root.position.y) * ease;
    camera.position.x = (Math.random() - 0.5) * shake * 0.08;
    camera.position.y = (Math.random() - 0.5) * shake * 0.08;
    camera.rotation.z = Math.sin(uniforms.uTime.value * 0.15) * 0.03 * (1 - mix);
    (stars.material as THREE.PointsMaterial).opacity = 0.18 + 0.35 * mix;
    renderer.render(scene, camera);
    if (active && !opts.reducedMotion) raf = requestAnimationFrame(frame);
  }
  { const k0 = pathAt(0); root.position.set(k0.x, k0.y, 0); root.scale.setScalar(k0.s); }
  raf = requestAnimationFrame(frame);

  return {
    setProgress(p: number) {
      progress = p;
      if (opts.reducedMotion || !active) {
        mix = smoothstep(0.44, 0.64, p);
        frame(performance.now());
      }
    },
    impulse(kind: "kick" | "shake") {
      if (opts.reducedMotion) return;
      if (kind === "kick") kick = 1;
      else shake = 1;
    },
    setActive(a: boolean) {
      if (a === active) return;
      active = a;
      if (a && !opts.reducedMotion) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else cancelAnimationFrame(raf);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
