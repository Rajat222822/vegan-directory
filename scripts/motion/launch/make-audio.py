#!/usr/bin/env python3
"""Soundtrack for the Vegan Duniya launch film, made entirely here (no samples, no licences).

    python3 make-audio.py cues.json out.wav

cues.json = {"duration": 30, "cues": [{"at": 0.15, "name": "pop", "gain": 1}, ...]} (exported by launch.html)
Music: 120 bpm, C major (Am-F-C-G), soft kick, claps, hats, bass, pad and plucks, side-chained to the
kick. Effects (pop, whip, click, whoosh, ...) are synthesised and placed exactly on their frames.
"""
import json, sys, wave
import numpy as np

SR = 44100
spec = json.load(open(sys.argv[1]))
DUR = float(spec["duration"])
N = int(SR * DUR)
rng = np.random.default_rng(11)
BPM = 120.0
BEAT = 60.0 / BPM

def t_(d): return np.arange(int(SR * d)) / SR
def lp(x, fc):
    """one-pole low-pass (fc may be an array)"""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def norm(x, peak=1.0):
    m = np.max(np.abs(x)); return x / m * peak if m > 0 else x
def place(buf, x, at, gain=1.0):
    i = int(round(at * SR))
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x * gain
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def saw(f, d, detune=0.0):
    tt = t_(d); out = np.zeros_like(tt)
    for dv in (-detune, 0, detune):
        ph = (tt * f * (1 + dv)) % 1.0; out += 2 * ph - 1
    return out / 3

# ------------------------------------------------------------------ instruments
def kick():
    tt = t_(0.42); f = 48 + 110 * np.exp(-tt * 28)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7.5)
    x[: int(SR * .004)] += rng.standard_normal(int(SR * .004)) * .3
    return x
def clap():
    tt = t_(0.22); n = rng.standard_normal(len(tt))
    env = np.exp(-tt * 22) + 0.5 * np.exp(-np.maximum(0, tt - .012) * 30) * (tt > .012)
    return hp(lp(n, 2600), 700) * env
def hat(open_=False):
    tt = t_(0.18 if open_ else 0.05); n = rng.standard_normal(len(tt))
    return hp(n, 7000) * np.exp(-tt * (18 if open_ else 80))
def pluck(f, d=0.32):
    tt = t_(d); x = saw(f, d, 0.003) * np.exp(-tt * 9)
    return lp(x, 2600 * np.exp(-tt * 6) + 400)
def pad(fs, d):
    tt = t_(d); x = sum(saw(f, d, 0.006) for f in fs) / len(fs)
    att = np.minimum(1, tt / 0.35); rel = np.minimum(1, (d - tt) / 0.4)
    return lp(x, 1500) * att * rel
def bassnote(f, d):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt)
    return x * np.minimum(1, tt / .01) * np.exp(-tt * 3.5)

CH = [  # Am, F, C, G  (pad voicings, bass root)
    ([57, 60, 64, 69], 45), ([57, 60, 65, 69], 41), ([55, 60, 64, 67], 48), ([55, 59, 62, 67], 43)]

music = np.zeros(N); side = np.ones(N)
K, C_, Hh, Bs, Pd, Pl = (np.zeros(N) for _ in range(6))
beats = int(DUR / BEAT) + 1
for b in range(beats):
    tb = b * BEAT
    if tb >= DUR: break
    bar, inbar = divmod(b, 4)
    chord, root = CH[bar % 4]
    full = 1.25 <= tb < 25.3
    if full and not (13.8 <= tb < 14.3):
        place(K, kick(), tb, 1.0)
        # side-chain duck
        i = int(tb * SR); L = int(SR * .32)
        seg = side[i:i + L]; seg *= 1 - 0.55 * np.exp(-np.arange(len(seg)) / SR * 9)
    if 6.15 <= tb < 25.3 and inbar in (1, 3): place(C_, clap(), tb, .5)
    if 3.2 <= tb < 25.3:
        place(Hh, hat(), tb + BEAT / 2, .28)
        if inbar == 3: place(Hh, hat(True), tb + BEAT * .75, .12)
    if 1.25 <= tb < 25.3:
        for e in (0, .5):
            place(Bs, bassnote(midi(root), BEAT / 2), tb + e * BEAT, .55)
    if inbar == 0 and tb < 25.5:
        place(Pd, pad([midi(n) for n in chord], 4 * BEAT + .3), tb, .5)
    if 10.25 <= tb < 25.0:
        arp = chord + [chord[1] + 12]
        for k in range(2):
            place(Pl, pluck(midi(arp[(inbar * 2 + k) % len(arp)] + 12)), tb + k * BEAT / 2, .18)
# outro: held pad + bell on the logo
place(Pd, pad([midi(n) for n in [48, 55, 60, 64, 67]], 4.6), 25.5, .7)
for k, n in enumerate([72, 76, 79, 84]):
    tt = t_(2.6); f = midi(n)
    bell = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 2.2)
    place(Pl, bell, 25.55 + k * .12, .14)

music = K * 0.9 + C_ + Hh + (Bs * 0.8 + Pd * 0.55 + Pl) * side
music = norm(music, 0.42)
music *= np.minimum(1, np.arange(N) / (SR * 0.25))  # fade in
fo = int(SR * 1.2); music[-fo:] *= np.linspace(1, 0, fo)  # fade out

# ------------------------------------------------------------------ effects
def fx(name):
    if name == "pop":
        tt = t_(.12); f = 700 * np.exp(-tt * 20) + 420
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30) * .55
    if name == "whip":
        n = int(SR * .22); fc = np.geomspace(600, 9000, n)
        return lp(rng.standard_normal(n), fc) * np.sin(np.linspace(0, np.pi, n)) ** 3 * .5
    if name == "click":
        tt = t_(.035); return (np.sin(2 * np.pi * 2400 * tt) * .6 + rng.standard_normal(len(tt)) * .4) * np.exp(-tt * 160) * .7
    if name == "key":
        tt = t_(.03); return hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 190) * (.5 + .3 * rng.random())
    if name == "tick":
        tt = t_(.04); return np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt * 120) * .5
    if name in ("whoosh", "swish", "swoosh"):
        d = {"whoosh": .75, "swish": .45, "swoosh": .9}[name]
        n = int(SR * d); fc = np.concatenate([np.geomspace(250, 6000, n // 2), np.geomspace(6000, 400, n - n // 2)])
        x = lp(rng.standard_normal(n), fc) * np.sin(np.linspace(0, np.pi, n)) ** 2
        return x * (.9 if name == "swoosh" else .7)
    if name == "boom":
        tt = t_(1.6); f = 38 + 70 * np.exp(-tt * 9)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
        x += lp(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 6) * .5
        return x
    if name == "chime":
        tt = t_(1.8); x = np.zeros_like(tt)
        for s0, n in ((0, 76), (.09, 79), (.18, 84)):
            d = np.maximum(0, tt - s0); f = midi(n)
            x += (np.sin(2 * np.pi * f * d) + .25 * np.sin(2 * np.pi * f * 3.01 * d)) * np.exp(-d * 3) * (tt >= s0)
        return x * .45
    if name == "shimmer":
        tt = t_(1.2); x = np.zeros_like(tt)
        for k, n in enumerate([84, 88, 91, 96, 100]):
            d = np.maximum(0, tt - k * .05)
            x += np.sin(2 * np.pi * midi(n) * d) * np.exp(-d * 4) * (tt >= k * .05)
        return x * .25 + hp(rng.standard_normal(len(tt)), 8000) * np.exp(-tt * 5) * .12
    if name == "riser":
        n = int(SR * .6); fc = np.geomspace(300, 9000, n)
        x = lp(rng.standard_normal(n), fc) * np.linspace(0, 1, n) ** 2
        tt = t_(.6); x += np.sin(2 * np.pi * np.cumsum(np.geomspace(200, 1200, n)) / SR) * np.linspace(0, 1, n) ** 3 * .25
        return x * .7
    raise ValueError(name)

cache = {}
sfx = np.zeros(N)
for c in spec["cues"]:
    if c["name"] not in cache: cache[c["name"]] = fx(c["name"])
    place(sfx, cache[c["name"]], c["at"], c.get("gain", 1))
sfx = norm(sfx, 0.55) if np.max(np.abs(sfx)) > .55 else sfx

mix = music + sfx
# soft clip + gentle stereo width (pad/music slightly delayed on the right)
L = np.tanh(mix * 1.1) * .92
Rm = np.concatenate([np.zeros(int(SR * .012)), music[:-int(SR * .012)]])
R = np.tanh((Rm + sfx) * 1.1) * .92
st = np.stack([L, R], 1)
st = st / max(1e-9, np.max(np.abs(st))) * 0.95
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("audio:", sys.argv[2], f"{DUR:.1f}s, {len(spec['cues'])} cues")
