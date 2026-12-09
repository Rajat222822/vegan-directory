#!/usr/bin/env python3
"""Synthesises the small sound-effect set used by render.mjs (no samples, no licences: all generated here).
Run: python3 scripts/motion/make-sfx.py   ->  scripts/motion/sfx/*.wav  (44.1 kHz, mono)"""
import wave, pathlib
import numpy as np

SR = 44100
out = pathlib.Path(__file__).parent / "sfx"
out.mkdir(exist_ok=True)
rng = np.random.default_rng(7)

def save(name, x, peak=0.8):
    x = x / (np.max(np.abs(x)) or 1) * peak
    with wave.open(str(out / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na); e[-nr:] = np.linspace(1, 0, nr); return e
def lowpass_sweep(noise, f0, f1):
    # one-pole low-pass whose cut-off glides from f0 to f1
    n = len(noise); y = np.zeros(n); f = np.geomspace(f0, f1, n); s = 0.0
    for i in range(n):
        a = 1 - np.exp(-2 * np.pi * f[i] / SR); s += a * (noise[i] - s); y[i] = s
    return y

# whoosh: filtered noise that opens then closes (scene change)
n = int(SR * 0.7); x = lowpass_sweep(rng.standard_normal(n), 300, 5000)
x *= np.sin(np.linspace(0, np.pi, n)) ** 2; save("whoosh", x, 0.55)

# pop: soft short blip with a quick downward pitch (text appearing)
tt = t(0.14); f = 520 * np.exp(-tt * 9) + 380
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 28); save("pop", x, 0.6)

# tick: tiny wooden tick for list items
tt = t(0.06); x = (np.sin(2 * np.pi * 1250 * tt) + 0.4 * rng.standard_normal(len(tt)) * np.exp(-tt * 200)) * np.exp(-tt * 70)
save("tick", x, 0.5)

# chime: two bell-like notes (end card)
tt = t(1.6); x = np.zeros_like(tt)
for start, f0 in ((0.0, 880.0), (0.18, 1318.5)):
    m = tt >= start; d = tt[m] - start
    x[m] += (np.sin(2 * np.pi * f0 * d) + 0.35 * np.sin(2 * np.pi * f0 * 2.01 * d) + 0.15 * np.sin(2 * np.pi * f0 * 3.02 * d)) * np.exp(-d * 3.2)
save("chime", x * env(len(tt), 0.005, 0.1), 0.6)

# riser: rising filtered noise into the first scene
n = int(SR * 1.1); x = lowpass_sweep(rng.standard_normal(n), 200, 7000) * np.linspace(0, 1, n) ** 2
save("riser", x * env(n, 0.02, 0.03), 0.45)

# thump: low soft hit for big numbers
tt = t(0.5); f = 90 * np.exp(-tt * 6) + 42
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9); save("thump", x, 0.85)
print("wrote", sorted(p.name for p in out.glob("*.wav")))
