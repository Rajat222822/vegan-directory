/**
 * Cinematic sound for /why-vegan, generated live with the Web Audio API.
 * No audio files: nothing to license, nothing to download.
 *
 * - "Today" bed: a low, uneasy drone with wind.
 * - "Vegan world" bed: a forest (stream, leaves, crickets, songbirds, a distant koel) over a soft warm chord.
 * - Cues: whoosh (card arrives), boom (heavy fact), chime (hopeful fact), swell (the turn).
 *
 * Browsers only allow sound after a click, so start() must be called from a click handler.
 */
export type Cue = "whoosh" | "boom" | "chime" | "swell" | "heartbeat";

export class StoryAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private darkBus!: GainNode;
  private lightBus!: GainNode;
  private fxBus!: GainNode;
  private noise!: AudioBuffer;
  private muted = false;
  private mix = 0;
  private birdTimer: ReturnType<typeof setTimeout> | null = null;

  get started() {
    return this.ctx !== null;
  }

  start() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;
    if (ctx.state === "suspended") void ctx.resume();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    comp.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp);
    this.master.gain.setTargetAtTime(0.7, ctx.currentTime, 1.5); // fade in

    this.darkBus = ctx.createGain();
    this.lightBus = ctx.createGain();
    this.fxBus = ctx.createGain();
    this.darkBus.connect(this.master);
    this.lightBus.connect(this.master);
    this.fxBus.connect(this.master);
    this.fxBus.gain.value = 0.9;

    // white noise buffer, reused
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    this.buildDark();
    this.buildLight();
    this.buildForest();
    this.scheduleBirds();
    this.setMix(this.mix);
  }

  private buildDark() {
    const ctx = this.ctx!;
    // low detuned drone
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;
    lp.Q.value = 6;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.22;
    lp.connect(droneGain).connect(this.darkBus);
    for (const f of [55, 55.6, 82.4]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.connect(lp);
      o.start();
    }
    // slow filter movement (unease)
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 70;
    lfo.connect(lfoAmt).connect(lp.frequency);
    lfo.start();

    // wind
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 500;
    bp.Q.value = 0.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.12;
    const wl = ctx.createOscillator();
    wl.frequency.value = 0.11;
    const wlAmt = ctx.createGain();
    wlAmt.gain.value = 300;
    wl.connect(wlAmt).connect(bp.frequency);
    wl.start();
    src.connect(bp).connect(windGain).connect(this.darkBus);
    src.start();
  }

  private buildLight() {
    const ctx = this.ctx!;
    // A major add9, gentle and open
    const notes = [220, 277.18, 329.63, 493.88, 659.25];
    const pad = ctx.createGain();
    pad.gain.value = 0.035;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    pad.connect(lp).connect(this.lightBus);
    notes.forEach((f, i) => {
      for (const det of [-4, 4]) {
        const o = ctx.createOscillator();
        o.type = i < 3 ? "triangle" : "sine";
        o.frequency.value = f;
        o.detune.value = det;
        const g = ctx.createGain();
        g.gain.value = 0.5;
        // each voice breathes at its own speed
        const trem = ctx.createOscillator();
        trem.frequency.value = 0.08 + i * 0.03;
        const tAmt = ctx.createGain();
        tAmt.gain.value = 0.35;
        trem.connect(tAmt).connect(g.gain);
        trem.start();
        o.connect(g).connect(pad);
        o.start();
      }
    });
    // airy shimmer
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6000;
    const sg = ctx.createGain();
    sg.gain.value = 0.015;
    src.connect(hp).connect(sg).connect(this.lightBus);
    src.start();
  }


  /** Forest bed for the vegan world: a stream, leaves in the breeze, distant crickets. */
  private buildForest() {
    const ctx = this.ctx!;
    // stream: low-passed noise with a slow, uneven flow
    const water = ctx.createBufferSource();
    water.buffer = this.noise;
    water.loop = true;
    const wLp = ctx.createBiquadFilter();
    wLp.type = "lowpass";
    wLp.frequency.value = 900;
    const wHp = ctx.createBiquadFilter();
    wHp.type = "highpass";
    wHp.frequency.value = 180;
    const wGain = ctx.createGain();
    wGain.gain.value = 0.07;
    const flow = ctx.createOscillator();
    flow.frequency.value = 0.23;
    const flowAmt = ctx.createGain();
    flowAmt.gain.value = 0.025;
    flow.connect(flowAmt).connect(wGain.gain);
    flow.start();
    water.connect(wHp).connect(wLp).connect(wGain).connect(this.lightBus);
    water.start();

    // leaves rustling: soft high band that swells now and then
    const leaves = ctx.createBufferSource();
    leaves.buffer = this.noise;
    leaves.loop = true;
    const lBp = ctx.createBiquadFilter();
    lBp.type = "bandpass";
    lBp.frequency.value = 3200;
    lBp.Q.value = 0.6;
    const lGain = ctx.createGain();
    lGain.gain.value = 0.012;
    const gust = ctx.createOscillator();
    gust.frequency.value = 0.09;
    const gustAmt = ctx.createGain();
    gustAmt.gain.value = 0.012;
    gust.connect(gustAmt).connect(lGain.gain);
    gust.start();
    leaves.connect(lBp).connect(lGain).connect(this.lightBus);
    leaves.start();

    // crickets: a quiet, pulsing high tone far away
    const cr = ctx.createOscillator();
    cr.type = "sine";
    cr.frequency.value = 4400;
    const crGain = ctx.createGain();
    crGain.gain.value = 0;
    const pulse = ctx.createOscillator();
    pulse.type = "square";
    pulse.frequency.value = 14;
    const pulseAmt = ctx.createGain();
    pulseAmt.gain.value = 0.004;
    pulse.connect(pulseAmt).connect(crGain.gain);
    const slow = ctx.createOscillator();
    slow.frequency.value = 0.5;
    const slowAmt = ctx.createGain();
    slowAmt.gain.value = 0.003;
    slow.connect(slowAmt).connect(crGain.gain);
    pulse.start();
    slow.start();
    cr.connect(crGain).connect(this.lightBus);
    cr.start();
  }

  /** Birds sing at random, more often the further we are into the vegan world. */
  private scheduleBirds() {
    const next = 1200 + Math.random() * 3200;
    this.birdTimer = setTimeout(() => {
      if (!this.ctx) return;
      if (!this.muted && this.mix > 0.3 && Math.random() < this.mix) {
        const r = Math.random();
        if (r < 0.45) this.chirps();
        else if (r < 0.75) this.trill();
        else this.koel();
      }
      this.scheduleBirds();
    }, next);
  }

  private birdVoice(pan: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = 0;
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    g.connect(panner).connect(this.lightBus);
    return g;
  }

  /** Small songbird: a few quick up-and-down chirps. */
  private chirps() {
    const ctx = this.ctx!;
    const out = this.birdVoice(Math.random() * 1.6 - 0.8);
    const base = 2600 + Math.random() * 1600;
    const n = 3 + Math.floor(Math.random() * 4);
    let t = ctx.currentTime + 0.05;
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      o.type = "sine";
      const len = 0.06 + Math.random() * 0.06;
      o.frequency.setValueAtTime(base * (0.9 + Math.random() * 0.2), t);
      o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.3), t + len * 0.6);
      o.frequency.exponentialRampToValueAtTime(base * 0.85, t + len);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      e.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(e).connect(out);
      out.gain.value = 1;
      o.start(t);
      o.stop(t + len + 0.02);
      t += len + 0.04 + Math.random() * 0.08;
    }
  }

  /** Trill: a fast warble that rises and falls. */
  private trill() {
    const ctx = this.ctx!;
    const out = this.birdVoice(Math.random() * 1.6 - 0.8);
    out.gain.value = 1;
    const t = ctx.currentTime + 0.05;
    const dur = 0.6 + Math.random() * 0.6;
    const o = ctx.createOscillator();
    o.type = "sine";
    const f = 3000 + Math.random() * 1200;
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 1.15, t + dur * 0.5);
    o.frequency.linearRampToValueAtTime(f * 0.9, t + dur);
    const fm = ctx.createOscillator();
    fm.frequency.value = 28 + Math.random() * 14;
    const fmAmt = ctx.createGain();
    fmAmt.gain.value = 260;
    fm.connect(fmAmt).connect(o.frequency);
    const e = ctx.createGain();
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(0.035, t + 0.08);
    e.gain.setValueAtTime(0.035, t + dur - 0.15);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e).connect(out);
    o.start(t);
    fm.start(t);
    o.stop(t + dur + 0.05);
    fm.stop(t + dur + 0.05);
  }

  /** A distant Indian koel-like call: "ku-oo", rising each time. */
  private koel() {
    const ctx = this.ctx!;
    const out = this.birdVoice(Math.random() * 1.2 - 0.6);
    out.gain.value = 1;
    let t = ctx.currentTime + 0.05;
    const base = 700 + Math.random() * 120;
    const reps = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < reps; i++) {
      const f = base * (1 + i * 0.12);
      for (const [dt, from, to, len] of [
        [0, f * 0.92, f, 0.16],
        [0.2, f * 1.25, f * 1.45, 0.32],
      ] as const) {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(from, t + dt);
        o.frequency.exponentialRampToValueAtTime(to, t + dt + len);
        const e = ctx.createGain();
        e.gain.setValueAtTime(0.0001, t + dt);
        e.gain.exponentialRampToValueAtTime(0.03, t + dt + 0.04);
        e.gain.exponentialRampToValueAtTime(0.0001, t + dt + len);
        o.connect(e).connect(out);
        o.start(t + dt);
        o.stop(t + dt + len + 0.02);
      }
      t += 0.85;
    }
  }

  /** 0 = today, 1 = vegan world. */
  setMix(m: number) {
    this.mix = m;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.darkBus.gain.setTargetAtTime(Math.cos((m * Math.PI) / 2), t, 0.6);
    this.lightBus.gain.setTargetAtTime(Math.sin((m * Math.PI) / 2), t, 0.6);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.25);
    if (!m && this.ctx.state === "suspended") void this.ctx.resume();
  }

  get isMuted() {
    return this.muted;
  }

  cue(kind: Cue) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const t = ctx.currentTime + 0.01;
    if (kind === "whoosh") {
      const s = ctx.createBufferSource();
      s.buffer = this.noise;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(250, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + 0.45);
      bp.frequency.exponentialRampToValueAtTime(600, t + 0.9);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      s.connect(bp).connect(g).connect(this.fxBus);
      s.start(t);
      s.stop(t + 1);
    } else if (kind === "boom") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(70, t);
      o.frequency.exponentialRampToValueAtTime(32, t + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      o.connect(g).connect(this.fxBus);
      o.start(t);
      o.stop(t + 1.9);
    } else if (kind === "heartbeat") {
      for (const [dt, v] of [[0, 0.7], [0.28, 0.45]] as const) {
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(58, t + dt);
        o.frequency.exponentialRampToValueAtTime(38, t + dt + 0.25);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t + dt);
        g.gain.exponentialRampToValueAtTime(v, t + dt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.3);
        o.connect(g).connect(this.fxBus);
        o.start(t + dt);
        o.stop(t + dt + 0.35);
      }
    } else if (kind === "chime") {
      [880, 1318.5, 1760].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = ctx.createGain();
        const s = t + i * 0.09;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 2.2);
        o.connect(g).connect(this.fxBus);
        o.start(s);
        o.stop(s + 2.3);
      });
    } else if (kind === "swell") {
      const s = ctx.createBufferSource();
      s.buffer = this.noise;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(200, t);
      lp.frequency.exponentialRampToValueAtTime(7000, t + 2.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 2.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      s.connect(lp).connect(g).connect(this.fxBus);
      s.start(t);
      s.stop(t + 3.3);
      // rising tone into the light
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(440, t + 2.4);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(0.12, t + 2.0);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      o.connect(og).connect(this.fxBus);
      o.start(t);
      o.stop(t + 3.5);
    }
  }

  dispose() {
    if (this.birdTimer) clearTimeout(this.birdTimer);
    void this.ctx?.close();
    this.ctx = null;
  }
}
