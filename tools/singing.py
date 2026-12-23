"""Singing made from a person's own recorded voice: one held note is taken apart (pitch, mouth shape, breath) and put back together on a tune.
held(file, a, b) reads the held note between a and b seconds; sing(note, tune, seconds, beat) returns the tune sung with it."""
import numpy as np, soundfile as sf, pyworld as pw
SR = 48000; FP = 5.0
def held(path, a, b, form=1.0):
    x, r = sf.read(path); x = x[int(a * r):int(b * r)].astype(float); f0, t = pw.harvest(x, r, f0_floor=65, f0_ceil=600, frame_period=FP); sp = pw.cheaptrick(x, f0, t, r); ap = pw.d4c(x, f0, t, r)
    ok = f0 > 0; e = np.sqrt(sp.sum(1)); ok &= e > .45 * np.median(e[ok]); sp, ap = sp[ok], ap[ok]; sp = sp / sp.sum(1, keepdims=True)          # only steady, voiced moments; all equally loud
    if form != 1: q = np.arange(sp.shape[1]) / form; sp = np.array([np.interp(q, np.arange(len(s)), s) for s in sp]); ap = np.array([np.interp(q, np.arange(len(s)), s) for s in ap])
    return sp, ap
def sing(note, tune, dur, beat, octv=-12, seed=0, vib=.009, start=0.0, breath=.16):
    sp, ap = note; r = np.random.default_rng(seed); n = int((start + dur) * 1000 / FP) + 1; T = np.arange(n) * FP / 1000; f = np.zeros(n); a = np.zeros(n); v = np.zeros(n); t = 0; j = 0
    while t < start + dur:
        m, b = tune[j % len(tune)]; L = b * beat; w = (T >= t) & (T < t + L); u = T[w] - t; f[w] = m + octv + r.normal(0, .06); long = b >= 2
        a[w] = (.72 + .28 * np.clip(u / .09, 0, 1)) * (1 - .35 * np.clip((u - L * .55) / (L * .45), 0, 1)) * (1 - np.clip((u - (L - breath)) / .07, 0, 1) * (1 if long else .18)); v[w] = np.clip((u - .28) / .4, 0, 1) * (1 if long else .35); t += L; j += 1
    k = np.hanning(17); k /= k.sum(); f = np.convolve(np.pad(f, 8, 'edge'), k, 'valid'); a = np.convolve(np.pad(a, 8, 'edge'), np.hanning(17) / np.hanning(17).sum(), 'valid')       # a voice slides into a note, it never jumps
    drift = np.interp(T, np.linspace(0, T[-1] + 1e-6, max(3, int(T[-1] * 3))), r.normal(0, .07, max(3, int(T[-1] * 3)))); hz = 440 * 2 ** ((f + drift - 69) / 12) * (1 + vib * v * np.sin(2 * np.pi * np.cumsum(5.1 + .5 * np.sin(T * .7 + seed)) * FP / 1000))
    N = len(sp); p = np.abs((np.arange(n) * .8 + r.uniform(0, N)) % (2 * N - 2) - (N - 1)).astype(int); y = pw.synthesize(hz.astype(float), (sp[p] * (a ** 2)[:, None] * .02 + 1e-12).copy(order='C'), ap[p].copy(order='C'), SR, FP)
    y = y[int(start * SR):int(start * SR) + int(dur * SR)]; return y / np.abs(y).max()
def child(path, out, pitch=1.14, form=1.17):  # a young woman's line made smaller: higher voice, shorter throat
    x, r = sf.read(path); x = x.astype(float); f0, t = pw.harvest(x, r, f0_floor=90, f0_ceil=700); sp = pw.cheaptrick(x, f0, t, r); ap = pw.d4c(x, f0, t, r); q = np.arange(sp.shape[1]) / form
    y = pw.synthesize(f0 * pitch, np.array([np.exp(np.interp(q, np.arange(len(s)), np.log(s + 1e-16))) for s in sp]).copy(order='C'), np.array([np.interp(q, np.arange(len(s)), s) for s in ap]).copy(order='C'), r); sf.write(out, y / np.abs(y).max() * .7, r)
