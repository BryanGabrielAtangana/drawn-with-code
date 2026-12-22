"""Reads a storyboard, records every line, works out mouth shapes, and mixes the soundtrack.
usage: python tools/voices.py episodes/01-meeting-a-friend MODEL.onnx VOICES.bin
Writes timing.js (used by the picture) and sound.wav (used by the renderer)."""
import json, sys, re, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
VOICE = {}
root = pathlib.Path(__file__).resolve().parent.parent
for f in (root / 'cast').glob('*.js'):
    s = f.read_text(); VOICE[f.stem] = re.search(r"voice: '(\w+)'", s)[1]
ep = pathlib.Path(sys.argv[1]); film = json.loads((ep / 'storyboard.json').read_text()); k = Kokoro(sys.argv[2], sys.argv[3]); SR = 24000; FPS = 30
OPEN = {**{c: (1, 1.0, 0, 0) for c in 'ɑaæʌ'}, **{c: (.62, .95, .1, 0) for c in 'əɚɜɐ'}, **{c: (.5, 1.12, 0, 0) for c in 'ɛe'}, **{c: (.32, 1.16, 0, 0) for c in 'iɪj'}, **{c: (.72, .8, .75, 0) for c in 'ɔo'}, **{c: (.4, .7, 1, 0) for c in 'ʊuw'}, **{c: (0, .96, 0, 0) for c in 'mbp'}, **{c: (.12, 1, 0, 1) for c in 'fv'}, **{c: (.3, .85, .45, 0) for c in 'ʃʒɹr'}, **{c: (.2, 1.05, 0, 0) for c in 'szθð'}, **{c: (.28, 1, 0, 0) for c in 'tdnlɾkɡŋh'}}
VOW = set('ɑaæʌəɚɜɐɛeiɪɔoʊu')
def mouth(a, text):
    n = int(np.ceil(len(a) / SR * FPS)); hop = SR // FPS; env = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(n)]); env = env / (np.percentile(env, 92) + 1e-6); live = env > .09
    ph = [c for c in k.tokenizer.phonemize(text, film['language']) if c in OPEN]; wt = np.array([1.7 if c in VOW else .85 for c in ph]); edge = np.cumsum(wt) / wt.sum(); pos = np.cumsum(live) / max(1, live.sum()); out = []
    for i in range(n):
        if not live[i]: out.append([0, 1, 0, 0]); continue
        o, w, r, f = OPEN[ph[min(len(ph) - 1, int(np.searchsorted(edge, pos[i])))]]; out.append([o * float(np.clip(.35 + .75 * env[i], 0, 1.05)), w, r, f])
    m = np.array(out); s = m.copy(); s[1:-1] = m[:-2] * .22 + m[1:-1] * .56 + m[2:] * .22; return np.round(s, 3).tolist()
t = 0; lines = []; clips = []
for l in film['lines']:
    a, _ = k.create(l['say'], voice=VOICE[l['who']], speed=l.get('speed', 1.0), lang=film['language']); a = np.asarray(a, np.float32); q = np.where(np.abs(a) > .012)[0]; a = a[max(0, q[0] - 500):q[-1] + 1600]; a = a / np.abs(a).max() * .82
    if l.get('voice') == 'phone':
        from scipy.signal import butter, lfilter as lf
        b1, a1 = butter(3, [420 / (SR / 2), 3100 / (SR / 2)], 'band'); a = np.tanh(lf(b1, a1, a) * 2.4).astype(np.float32); a = a / np.abs(a).max() * .7
    t += l['gap']; lines.append(dict(start=round(t, 3), end=round(t + len(a) / SR, 3), mouth=mouth(a, l['say']))); clips.append((t, a)); t += len(a) / SR
end = round(t + film['end'], 3); (ep / 'timing.js').write_text('window.FILM = ' + json.dumps(film, ensure_ascii=False) + ';\nwindow.TIMING = ' + json.dumps(dict(fps=FPS, end=end, lines=lines)) + ';\n')

# ---------- sound: voices, steps, street and room tone, and a small score made from plucked strings
def T(v):
    if isinstance(v, (int, float)): return float(v)
    m = re.match(r'(?:L(\d+)(e?)|end)([+-][\d.]+)?$', v); b = end if v.startswith('end') else lines[int(m[1])]['end' if m[2] else 'start']; return b + float(m[3] or 0)
SR2 = 48000; N = int(end * SR2); rng = np.random.default_rng(3); mix = np.zeros((N, 2)); tt = np.arange(N) / SR2
def put(at, x, g=1, pan=0):
    i = int(at * SR2)
    if i < 0 or i >= N: return
    x = x[:N - i]; mix[i:i + len(x), 0] += x * g * (1 - max(0, pan)); mix[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def low(x, a):
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)
for (at, a), l in zip(clips, film['lines']):
    put(at, np.interp(np.arange(len(a) * 2) / 2, np.arange(len(a)), a), .95, -.12 if l['who'] == 'john' else .12)
def curve(key, d0):
    y = np.full(N, float(d0)); 
    for m in film['music']:
        if key in m: i = max(0, int(T(m['at']) * SR2)); f = int(.9 * SR2); r = np.clip((np.arange(N) - i) / f, 0, 1); y = y * (1 - r) + m[key] * r
    return y
def pluck(f, d=2.2):
    n = int(d * SR2); p = int(SR2 / f); b = low(rng.uniform(-1, 1, p), .55); o = np.zeros(n); prev = 0.
    from scipy.signal import lfilter
    x = np.zeros(n); x[:p] = b; a = np.zeros(p + 2); a[0] = 1; a[p] = -.498; a[p + 1] = -.498; return lfilter([1], a, x) * np.exp(-np.arange(n) / SR2 * 1.1)
mus = np.zeros((N + SR2 * 4, 2)); H = lambda m: 440 * 2 ** ((m - 69) / 12); beat = 60 / 92; ch = [[48, 55, 64, 71, 67], [45, 52, 60, 67, 64], [41, 53, 60, 69, 64], [43, 55, 62, 71, 65]]; pat = [0, 2, 1, 3, 4, 2, 1, 3]; b = 0
while b * beat / 1 < end:
    c = ch[int(b // 4) % 4]
    for j in range(2):
        x = pluck(H(c[pat[int(b % 4) * 2 + j]] + 12 * (j == 1 and b % 4 == 2))); i = int((b + j / 2) * beat * SR2)
        if i < N: mus[i:i + len(x)][:, 0] += x[:len(mus) - i] * .5; mus[i:i + len(x)][:, 1] += x[:len(mus) - i] * .42
    b += 1
duck = np.ones(N)
for l in lines: duck *= 1 - .45 * np.clip(np.minimum((tt - l['start'] + .2) / .2, (l['end'] + .3 - tt) / .3), 0, 1)
mix += mus[:N] * (curve('play', 1) * duck)[:, None] * .2
ten = sum(np.sin(2 * np.pi * f * tt + p) * (1 + .3 * np.sin(2 * np.pi * r * tt)) for f, p, r in ((55, 0, .13), (82.4, 1, .17), (110.4, 2, .11), (130.8, .5, .07))); mix += (ten * curve('tension', 0) * .035)[:, None]
sc = [(T(s['from']), min(end, T(s['to'])), s['set']) for s in film['scenes']]
for a, z, st in sc:
    env = np.clip(np.minimum((tt - a) / .5, (z - tt) / .5), 0, 1); nz = low(rng.normal(0, 1, N), .985 if st == 'street' else .992); mix += (nz * env * (.10 if st == 'street' else .09))[:, None]
    if st == 'street':
        for _ in range(int((z - a) * .9)):
            s0 = rng.uniform(a, z - .5); f = rng.uniform(2900, 4300)
            for q in range(rng.integers(2, 5)): d = np.arange(int(.07 * SR2)) / SR2; put(s0 + q * .11, np.sin(2 * np.pi * (f * d + 5200 * d * d * rng.choice([-1, 1]))) * np.sin(np.pi * d / .07), .012, rng.uniform(-.7, .7))
    else:
        for _ in range(int((z - a) * .5)): d = np.arange(int(.25 * SR2)) / SR2; put(rng.uniform(a + .4, z - .6), sum(np.sin(2 * np.pi * f * d) for f in (2310, 3890, 5420)) * np.exp(-d * 26), .008, rng.uniform(-.8, .8))
if 'ring' in film:
    r = T(film['ring'][0])
    while r < T(film['ring'][1]): d = np.arange(int(.45 * SR2)) / SR2; put(r, np.sign(np.sin(2 * np.pi * 150 * d)) * .5 * np.sin(np.pi * d / .45) ** .3 * (.5 + .5 * np.sin(2 * np.pi * 26 * d)), .07); r += 1.1
for z0, z1, s in [(T(s['from']), min(end, T(s['to'])), s) for s in film['scenes']]:
    if s.get('light') == 'grey':
        n = low(rng.normal(0, 1, N), .55) * np.clip(np.minimum((tt - z0) / .5, (z1 - tt) / .5), 0, 1); mix += (n * .012)[:, None]
    if s.get('style') == 'pencil':  # the scratch of graphite as the memory is drawn
        for q in np.arange(z0 - .9, min(z1, z0 + 1.6), .17): d = np.arange(int(.13 * SR2)) / SR2; x = rng.normal(0, 1, len(d)); put(q + rng.uniform(0, .05), (x - low(x, .7)) * np.sin(np.pi * d / .13) ** 2, .022, rng.uniform(-.4, .4))
for w in film['walk']:
    a, z = T(w['from']), min(T(w['to']), end); x0 = [p for p in film['place'] if p['who'] == w['who'] and T(p['at']) <= a + 1e-6][-1]['x']; sp = abs(w['x'] - x0) / (T(w['to']) - a); step = 545 / 2 / sp; s = a + step * .6
    while s < z - .1: d = np.arange(int(.09 * SR2)) / SR2; put(s, low(rng.normal(0, 1, len(d)), .8) * np.exp(-d * 60), .16, -.3 if w['who'] == 'john' else .3); s += step
fade = np.clip(np.minimum(tt / .6, (end - tt) / 1.6), 0, 1); mix *= fade[:, None]; mix = np.tanh(mix * 1.05); mix *= .89 / np.abs(mix).max(); sf.write(ep / 'sound.wav', mix, SR2)
print('length', end, [(l['start'], l['end']) for l in lines])
