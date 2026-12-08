/**
 * Small rotating 3D globe for the home page hero (three.js).
 * "Two worlds" on one planet: the left half is today's world (rust, embers),
 * the right half is a vegan world (green land, blue ocean). As the globe spins,
 * every continent passes from one world into the other.
 */
import * as THREE from "three";
import { fbm } from "./globe";

export type MiniGlobeHandle = { setActive: (on: boolean) => void; dispose: () => void };

export function createMiniGlobe(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): MiniGlobeHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);

  const tilt = new THREE.Group();
  tilt.rotation.set(0.32, 0, -0.18);
  const globe = new THREE.Group();
  tilt.add(globe);
  scene.add(tilt);

  const uniforms = { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() } };

  // Shared GLSL: how far a view-space point is into the "vegan world" (0 = left/today, 1 = right/vegan).
  const sideFn = /* glsl */ `float worldSide(vec3 v) { return smoothstep(-0.35, 0.35, v.x); }`;

  // ---------- ocean: lit sphere with soft terminator ----------
  globe.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 96),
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
          varying vec3 vN; varying vec3 vView;
          ${sideFn}
          void main() {
            float s = worldSide(vN);
            vec3 light = normalize(vec3(mix(-0.7, 0.7, s), 0.45, 0.75));
            float d = clamp(dot(vN, light), 0.0, 1.0);
            vec3 oldC = mix(vec3(0.08, 0.04, 0.03), vec3(0.36, 0.16, 0.09), d);
            vec3 newC = mix(vec3(0.01, 0.07, 0.18), vec3(0.06, 0.40, 0.70), d);
            vec3 col = mix(oldC, newC, s);
            // specular glint on the vegan side
            vec3 h = normalize(light + vView);
            col += pow(max(dot(vN, h), 0.0), 40.0) * 0.2 * s;
            float rim = pow(1.0 - max(dot(vN, vView), 0.0), 2.5);
            col += rim * mix(vec3(0.9, 0.35, 0.15), vec3(0.3, 0.85, 1.0), s) * 0.55;
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    ),
  );

  // ---------- land as dots ----------
  const target = 14000;
  const pos: number[] = [];
  const rnd: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < target; i++) {
    const y = 1 - (i / (target - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * r, z = Math.sin(th) * r;
    const n = fbm(x * 1.7 + 3.1, y * 1.7 - 1.3, z * 1.7 + 0.7);
    if (n + (Math.abs(y) > 0.9 ? 0.08 : 0) > 0.49) {
      pos.push(x * 1.006, y * 1.006, z * 1.006);
      rnd.push(Math.random());
    }
  }
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  landGeo.setAttribute("aRand", new THREE.Float32BufferAttribute(rnd, 1));
  globe.add(
    new THREE.Points(
      landGeo,
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uPixel;
          attribute float aRand; varying float vR; varying vec3 vV;
          void main() {
            vR = aRand;
            vV = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = 2.6 * uPixel * (4.6 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying float vR; varying vec3 vV;
          ${sideFn}
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.1, d);
            float s = worldSide(vV);
            float ember = step(0.85, vR) * (0.6 + 0.4 * sin(uTime * 4.0 + vR * 40.0));
            vec3 oldC = mix(vec3(0.60, 0.38, 0.28), vec3(1.0, 0.40, 0.15), ember);
            vec3 newC = mix(vec3(0.22, 0.78, 0.40), vec3(0.70, 0.95, 0.45), vR);
            vec3 col = mix(oldC, newC, s);
            float facing = smoothstep(-0.15, 0.35, vV.z);
            gl_FragColor = vec4(col, a * facing);
          }`,
      }),
    ),
  );

  // ---------- atmosphere glow ----------
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1.14, 64, 64),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vN;
          void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec3 vN;
          ${sideFn}
          void main() {
            float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0, 0.0, 1.0))), 3.0);
            vec3 col = mix(vec3(1.0, 0.40, 0.15), vec3(0.30, 0.90, 1.0), worldSide(vN));
            gl_FragColor = vec4(col, 1.0) * i;
          }`,
      }),
    ),
  );

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let raf = 0;
  let active = true;
  let last = performance.now();
  globe.rotation.y = 1.2;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    uniforms.uTime.value += dt;
    globe.rotation.y += dt * 0.18;
    renderer.render(scene, camera);
    if (active) raf = requestAnimationFrame(frame);
  }

  if (opts.reducedMotion) {
    renderer.render(scene, camera);
  } else {
    raf = requestAnimationFrame(frame);
  }

  return {
    setActive(on) {
      if (opts.reducedMotion || on === active) return;
      active = on;
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else cancelAnimationFrame(raf);
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
