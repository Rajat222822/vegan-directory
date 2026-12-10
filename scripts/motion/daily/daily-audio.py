#!/usr/bin/env python3
"""Soundtrack for the Vegan Duniya daily reel, synthesised here (no samples, no licences).

    python3 daily-audio.py cues.json out.wav

cues.json = {"duration": D, "lock": T, "scenes": [..], "cues": [...]} exported by daily.html.
120 bpm, A minor: soft intro, groove from the end of the hook, riser + snare roll into the logo, big chord at the lock.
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
    tt = t_(0.45); f = 46 + 150 * np.exp(-tt * 32)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6.5)
    x += np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt * 260) * .35          # beater click
    return np.tanh(x * 1.6)
def snare():
    tt = t_(0.24); n = rng.standard_normal(len(tt))
    body = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 28) * .6
    return body + hp(lp(n, 7000), 1200) * np.exp(-tt * 17) * .8
def clap():
    tt = t_(0.22); n = rng.standard_normal(len(tt))
    env = np.exp(-tt * 22) + 0.5 * np.exp(-np.maximum(0, tt - .012) * 30) * (tt > .012)
    return hp(lp(n, 3200), 800) * env
def hat(open_=False):
    tt = t_(0.2 if open_ else 0.045); n = rng.standard_normal(len(tt))
    return hp(n, 7500) * np.exp(-tt * (14 if open_ else 90))
def supersaw(fs, d, voices=7, spread=0.018):
    """bright detuned saw chord, stereo (L, R differ in voice phases)"""
    tt = t_(d); L = np.zeros_like(tt); R = np.zeros_like(tt)
    for f in fs:
        for v in range(voices):
            dv = (v / (voices - 1) - .5) * 2 * spread
            ph0 = rng.random()
            sw = 2 * ((tt * f * (1 + dv) + ph0) % 1.0) - 1
            (L if v % 2 else R)[:] += sw
            if v == voices // 2: L += sw; R += sw
    k = len(fs) * voices; return L / k, R / k
def bassnote(f, d):
    tt = t_(d); x = saw(f, d, 0.002) * .6 + np.sin(2 * np.pi * f * tt)
    x = lp(x, 900 * np.exp(-tt * 10) + 180)
    return x * np.minimum(1, tt / .005) * np.minimum(1, (d - tt) / .02)
def lead(f, d):
    tt = t_(d); vib = 1 + .004 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .15)
    ph = np.cumsum(f * vib) / SR
    x = (2 * (ph % 1) - 1) * .6 + np.sign(np.sin(2 * np.pi * ph)) * .4
    x = lp(x, 5200 * np.exp(-tt * 4) + 1400)
    return x * np.minimum(1, tt / .008) * np.exp(-tt * 1.6) * np.minimum(1, (d - tt) / .03)
def reverb(x, secs=2.6, wet=.35):
    """cheap stereo-ish hall: convolution with decaying filtered noise (FFT)"""
    n = int(SR * secs); tt = np.arange(n) / SR
    ir = lp(rng.standard_normal(n), 5000) * np.exp(-tt * 6.9 / secs); ir[0] = 0
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    y = y / (np.max(np.abs(y)) + 1e-9) * np.max(np.abs(x))
    return x * (1 - wet) + y * wet
def env_fc(d, f0, f1):  # exponential filter sweep
    return np.geomspace(f0, f1, int(SR * d))

# Arc (120 bpm, 1 bar = 2 s):
LOCK = float(spec["lock"]); SC = [float(x) for x in spec["scenes"]]
GS = SC[1] if len(SC) > 1 else 2.0          # groove starts at the second scene
CH = [([57, 60, 64, 69, 72], 45), ([57, 60, 65, 69, 72], 41), ([55, 60, 64, 67, 72], 48), ([55, 59, 62, 67, 71], 43)]
def chord_at(t): return CH[int(t // (4 * BEAT)) % 4]
GE = LOCK - 1.0                              # groove ends one second before the logo lands
def groove(t): return GS <= t < GE
K, Sn, Hh, Bs, Ld, Rz, OUT = (np.zeros(N) for _ in range(7))
SyL, SyR = np.zeros(N), np.zeros(N)
side = np.ones(N)
def duck(at, depth=.6):
    i = int(at * SR); L = int(SR * .3); seg = side[i:i + L]; seg *= 1 - depth * np.exp(-np.arange(len(seg)) / SR * 10)
for k in range(int(LOCK / (BEAT / 4)) + 1):
    tb = k * BEAT / 4; beat, sub = divmod(k, 4); inbar = beat % 4
    if sub == 0 and (groove(tb) or tb < GS):
        place(K, kick(), tb, 1.0 if groove(tb) else .45); duck(tb, .6 if groove(tb) else .3)
        if groove(tb) and inbar in (1, 3): place(Sn, clap(), tb, .55); place(Sn, snare(), tb, .3)
    if groove(tb):
        place(Hh, hat(), tb, .2 if sub % 2 else .12)
        if sub == 2: place(Hh, hat(True), tb, .09); place(Bs, bassnote(midi(chord_at(tb)[1]), BEAT / 2 - .02), tb, .9)
def roll(t0, t1, g=.45):
    t = t0
    while t < t1:
        p = (t - t0) / (t1 - t0); place(Sn, snare(), t, g * (.25 + .75 * p))
        t += BEAT / 2 if p < .35 else BEAT / 4 if p < .7 else BEAT / 8
roll(max(0, GE - .5), LOCK - .02, .5)
for bar in range(int(LOCK / (4 * BEAT)) + 1):
    tb = bar * 4 * BEAT
    if tb >= LOCK: break
    fs = [midi(n) for n in chord_at(tb)[0]]
    if tb + 4 * BEAT <= GS + 4 * BEAT and tb < GS:
        L, R = supersaw(fs, 4 * BEAT + .05); fc = np.geomspace(350, 1600, len(L)); a = np.minimum(1, np.arange(len(L)) / SR / .3)
        place(SyL, lp(L, fc) * a, tb, .5); place(SyR, lp(R, fc) * a, tb, .5)
    elif groove(tb):
        for off in (0, .5, 1.5, 2.5, 3.0, 3.5):
            L, R = supersaw(fs, .2, 5); e = np.exp(-t_(.2) * 9)
            place(SyL, lp(L * e, 6500), tb + off * BEAT, .5); place(SyR, lp(R * e, 6500), tb + off * BEAT, .5)
MEL = [(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 79, .5), (2.5, 76, .5), (3, 72, 1), (4, 74, .5), (4.5, 76, .5), (5, 79, 1.5), (6.5, 76, .5), (7, 74, 1)]
at0 = GS + 2 * BEAT
while at0 < GE - 2:
    for b0, n, d in MEL:
        at = at0 + b0 * BEAT
        if at < GE - .3: place(Ld, lead(midi(n), d * BEAT), at, .3)
    at0 += 8 * BEAT
def riser(t0, d, f0=200, f1=2400, g=.5):
    n = int(SR * d); p = np.linspace(0, 1, n)
    tone = np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, n)) / SR); noise = lp(rng.standard_normal(n), np.geomspace(400, 11000, n))
    place(Rz, (tone * .35 + noise * .65) * p ** 2.2, t0, g)
riser(max(0, LOCK - 2.0), 2.0, 200, 2800, .5)
for n in [36, 48, 55, 60, 64, 67, 72, 76]:
    L, R = supersaw([midi(n)], 3.5, 5, .012); e = np.minimum(1, t_(3.5) / .01) * np.exp(-t_(3.5) * .9)
    place(OUT, lp((L + R) * e, 3200), LOCK, .22)
place(OUT, kick(), LOCK, 1.0)
for k, n in enumerate([72, 76, 79, 84, 88]):
    tt = t_(2.4); f = midi(n); bell = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 2.4)
    place(OUT, bell, LOCK + .05 + k * .09, .18)
OUT = reverb(OUT, 3.2, .45)
drums = K * .95 + Sn + Hh
musicL = drums + (Bs * .7 + SyL + Ld) * side + Rz + OUT
musicR = drums + (Bs * .7 + SyR + np.concatenate([np.zeros(int(SR * .015)), Ld[:-int(SR * .015)]])) * side + Rz + OUT
m = max(np.max(np.abs(musicL)), np.max(np.abs(musicR)), 1e-9)
musicL, musicR = musicL / m * .5, musicR / m * .5
fo = int(SR * 1.0); musicL[-fo:] *= np.linspace(1, 0, fo); musicR[-fo:] *= np.linspace(1, 0, fo)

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
    if name == "impact":
        tt = t_(2.0); f = 32 + 90 * np.exp(-tt * 7)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.8)
        x += lp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 9) * .6
        return np.tanh(x * 1.4) * .9
    if name == "longriser":
        n = int(SR * 1.2); p = np.linspace(0, 1, n)
        x = lp(rng.standard_normal(n), np.geomspace(300, 12000, n)) * p ** 2
        x += np.sin(2 * np.pi * np.cumsum(np.geomspace(180, 1600, n)) / SR) * p ** 3 * .3
        return x * .55
    raise ValueError(name)

cache = {}
sfx = np.zeros(N)
for c in spec["cues"]:
    if c["name"] not in cache: cache[c["name"]] = fx(c["name"])
    place(sfx, cache[c["name"]], c["at"], c.get("gain", 1))
sfx = norm(sfx, 0.55) if np.max(np.abs(sfx)) > .55 else sfx

L = np.tanh((musicL + sfx) * 1.2) * .92
R = np.tanh((musicR + sfx) * 1.2) * .92
st = np.stack([L, R], 1)
st = st / max(1e-9, np.max(np.abs(st))) * 0.95
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("audio:", sys.argv[2], f"{DUR:.1f}s, {len(spec['cues'])} cues")
