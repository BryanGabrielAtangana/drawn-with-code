"""Turns an episode's board.py into a storyboard film with voices, a rough soundtrack and captions, plus a one-page picture of every shot.
usage: python tools/storyboard.py episodes/03-the-locked-door MODEL.onnx VOICES.bin WORK_DIR"""
import os, sys, re, json, pathlib, subprocess, runpy, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, fftconvolve
from PIL import Image, ImageDraw, ImageFont
root = pathlib.Path(__file__).resolve().parent.parent; ep = pathlib.Path(sys.argv[1]); work = pathlib.Path(sys.argv[4]); work.mkdir(exist_ok=True, parents=True)
FILM = '--film' in sys.argv  # the film uses shots.py: same words, continuous action, and stops after the sound
LIST = next((a[7:] for a in sys.argv if a.startswith('--list=')), 'shots' if FILM else 'board')  # --list=talk uses talk.py and writes talk-timing.js
REC = os.environ.get('RECORDINGS')  # a folder of real recordings, named who_the_words.wav; used in place of the test voice
EP = runpy.run_path(str(ep / (LIST + '.py'))); SHOTS = EP['SHOTS']; ROOM = EP.get('ROOM'); SR = 48000; FPS = 24; W, H = 1920, 1080; rng = np.random.default_rng(7)
NAME = {'james': 'James', 'david': 'David', 'mother': 'Mum', 'grandma': 'Woman', 'boy': 'Boy'}; COL = {'james': '#9db8f2', 'david': '#b8d69a', 'mother': '#f7bd6a', 'grandma': '#d5b8f0', 'boy': '#ffd86a'}
VOICE = {'james': ('am_liam', 1, 1), 'david': ('am_eric', 1, .97), 'mother': ('af_bella', 1.0, 1.0), 'grandma': ('af_sarah', .9, .92), 'boy': ('af_sky', 1.2, .95)}  # voice, pitch, pace
filt = lambda x, lo=None, hi=None, n=2: lfilter(*butter(n, [lo / (SR / 2), hi / (SR / 2)] if lo and hi else (lo or hi) / (SR / 2), 'band' if lo and hi else 'high' if lo else 'low'), x)
# ---- voices
from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[2], sys.argv[3]); up = lambda a, r: np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a)
def say(who, text, o):
    rec = pathlib.Path(REC or '.') / (who + '_' + re.sub(r'\W+', '_', text.lower()).strip('_') + '.wav')
    if REC and rec.exists():  # kept natural: only trimmed, and set to the same loudness as the others
        a, r = sf.read(rec); a = a if a.ndim == 1 else a.mean(1); a = np.interp(np.arange(0, len(a) - 1, r / SR), np.arange(len(a)), a) if r != SR else a
        q = np.where(np.abs(a) > .008)[0]; a = a[max(0, q[0] - 1200):q[-1] + 2400].copy(); a[-1200:] *= np.linspace(1, 0, 1200); loud = np.abs(a) > .02; a *= .13 / np.sqrt(np.mean(a[loud] ** 2)); print('recording', rec.name, round(len(a) / SR, 2)); return np.tanh(a / .8) * .8
    if REC: print('NO RECORDING', rec.name)
    f = work / ('v_' + re.sub(r'\W+', '_', who + text + str(o.get('speed', 1))) + '.wav')
    if not f.exists():
        v, pitch, pace = VOICE[who]; a, _ = k.create(text, voice=v, speed=o.get('speed', 1) * pace / pitch, lang='en-us'); a = np.asarray(a, float); q = np.where(np.abs(a) > .012)[0]; a = a[max(0, q[0] - 400):q[-1] + 1800]; sf.write(f, up(a, 24000 * pitch / SR), SR)
    a, _ = sf.read(f); a = a / np.abs(a).max() * (.5 if o.get('soft') else .8)
    if o.get('fx') == 'phone': a = np.tanh(filt(a, 380, 3300, 3) * 2.2); a = a / np.abs(a).max() * .62
    if o.get('fx') == 'door': a = filt(a, hi=620, n=2); a = a / np.abs(a).max() * .5
    return a
# ---- timing
t = 0; ev = []
for i, s in enumerate(SHOTS):
    s['t0'] = t; t += s['pre']; s['said'] = []
    for who, text, o in s['lines']:
        t += o.get('gap', 0); a = say(who, text, o); s['said'].append((who, o.get('show', text), t, t + len(a) / SR, a)); t += len(a) / SR
    t += s['post']; s['t1'] = t
END = t; N = int((END + 3) * SR); mix = np.zeros((N, 2)); wet = np.zeros(N)
def put(at, x, g=1, pan=0, rev=0):
    i = int(at * SR); x = x[:max(0, N - i)]; mix[i:i + len(x), 0] += x * g * (1 - max(0, pan)); mix[i:i + len(x), 1] += x * g * (1 + min(0, pan)); wet[i:i + len(x)] += x * g * rev
def env(n, a=.05, r=.1): x = np.ones(n); A = min(n, int(a * SR)); Q = min(n, int(r * SR)); x[:A] *= np.linspace(0, 1, A); x[-Q:] *= np.linspace(1, 0, Q); return x
# ---- Sunday's song: a small original tune (D major), so nothing here belongs to anyone else. (midi, beats)
TUNE = [(62, 1), (66, 1), (69, 2), (71, 1), (69, 1), (66, 2), (67, 1), (66, 1), (64, 2), (62, 1), (64, 1), (66, 3), (62, 1), (66, 1), (69, 1), (74, 2), (73, 1), (71, 2), (69, 1), (67, 1), (66, 1), (64, 2), (62, 4)]; HARM = [(57, 1), (62, 1), (66, 2), (67, 1), (66, 1), (62, 2), (62, 1), (62, 1), (61, 2), (57, 1), (61, 1), (62, 3)]; CH = [(50, 57, 62, 66), (43, 55, 59, 62), (52, 55, 59, 64), (45, 57, 61, 64), (50, 57, 62, 66), (43, 55, 59, 67), (45, 57, 64, 67), (50, 57, 62, 66)]; BEAT = 60 / 84
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def tract(f0, form, seed=0):  # a sung vowel: harmonics shaped by the mouth
    r = np.random.default_rng(seed); ph = np.cumsum(f0) / SR * 2 * np.pi; o = np.zeros(len(f0)); m = f0.mean()
    for h in range(1, int(min(34, 5200 / m))):
        f = h * m; o += np.sin(h * ph + r.uniform(0, 6.28)) * sum(g / (1 + ((f - c) / b) ** 2) for c, b, g in form) / h ** .35
    return o
AH = [(720, 110, 1), (1150, 130, .55), (2650, 220, .22), (3300, 260, .14)]; HM = [(260, 110, 1), (900, 260, .06), (2300, 300, .02)]; OH = [(480, 100, 1), (820, 110, .5), (2550, 240, .12)]
def sing(tune, dur, form, octv=-12, seed=0, vib=.012, slide=.07):
    n = int(dur * SR); f = np.zeros(n); a = np.zeros(n); i = 0; r = np.random.default_rng(seed); j = 0
    while i < n:
        m, b = tune[j % len(tune)]; L = int(b * BEAT * SR); e = min(n, i + L); f[i:e] = hz(m + octv); s = np.linspace(0, 1, e - i); a[i:e] = np.clip(s / .06, 0, 1) * np.clip((1 - s) / .12, .25, 1) * (.82 + .18 * np.sin(np.pi * s)); i = e; j += 1
    K = int(slide * SR); f = np.convolve(np.pad(f, (K, K), 'edge'), np.ones(K) / K, 'same')[K:-K]; tt = np.arange(n) / SR; f = f * (1 + vib * np.sin(2 * np.pi * (5.2 + r.uniform(-.4, .4)) * tt + r.uniform(0, 6)) * np.clip(tt * 2, 0, 1) + .003 * np.interp(tt, np.linspace(0, dur, 40), r.normal(0, 1, 40)))
    x = tract(f, form, seed) * np.convolve(a, np.ones(900) / 900, 'same'); x += filt(r.normal(0, 1, n), 900, 5000) * a * .02 * np.abs(x).max(); return x / np.abs(x).max()
def choir(dur):
    o = np.zeros(int(dur * SR))
    for v in range(4):
        for q in range(6): o += sing([(c[v], 4) for c in CH], dur, OH if q % 2 else AH, octv=[0, 0, 0, -12][q % 4] if v > 1 else 0, seed=v * 10 + q, vib=.016) * (1 + .1 * q) * .5
    return o / np.abs(o).max()
noise = lambda d: rng.normal(0, 1, int(d * SR)); T = lambda d: np.arange(int(d * SR)) / SR
def thump(f, d, g=30): x = T(d); return np.sin(2 * np.pi * f * x * (1 + .5 * np.exp(-x * 60))) * np.exp(-x * g)
def bell(f, d=1.2): x = T(d); return sum(np.sin(2 * np.pi * f * m * x) * np.exp(-x * q) * a for m, q, a in ((1, 4, 1), (2.76, 9, .35), (5.4, 16, .12)))
CLICK = lambda: np.concatenate([thump(120, .16, 34) * .9 + filt(noise(.16), 1500, 6000) * np.exp(-T(.16) * 70) * .3, np.zeros(int(.05 * SR)), filt(noise(.05), 2500, 9000) * np.exp(-T(.05) * 130) * .55])
mstart = [q for q in SHOTS if q['pic'] and q['pic'].startswith('metro')]
last = lambda s: max(q['t1'] for q in SHOTS if q['scene'] == s and not q['black'] or q is None) if s != 1 else mstart[-1]['t1']
for s in SHOTS:
    for a in s['snd']:
        if a[0] == 'real':  # ('real', when, file, loudness, left-right, {speed, who}): a recorded sound; 'L0+.1' = just after line 0 ends
            _, at, f, g, *rest = a; pn = rest[0] if rest else 0; o = rest[1] if len(rest) > 1 else {}; m = re.match(r'L(\d+)([+-].+)$', at) if isinstance(at, str) else None; at = s['said'][int(m[1])][3] + float(m[2]) if m else s['t0'] + at
            x, _r = sf.read(root / 'sounds' / (f + '.wav')); x = up(x, o.get('speed', 1)); d = o.get('loop')
            if d:
                q = int(.5 * SR); y = np.zeros(int(d * SR) + len(x)); i = 0; w = np.ones(len(x)); w[:q] = np.linspace(0, 1, q) ** .5; w[-q:] = np.linspace(1, 0, q) ** .5
                while i < d * SR: y[i:i + len(x)] += x * w; i += len(x) - q
                x = y[:int(d * SR)] * env(int(d * SR), .3, 1)
            put(at, x, g, pn, .2)
            if o.get('who'): h = SR // 30; e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x), h)]); s.setdefault('laughs', []).append(dict(who=o['who'], a=round(at, 3), env=np.round(e / e.max(), 2).tolist()))
            continue
        kind, at = a[0], a[1]; at = s['t1'] + float(at[3:]) if isinstance(at, str) else s['t0'] + at; d = a[2] if len(a) > 2 else 0; d = last(s['scene']) - at if d in ('scene', 'metro') else d; how = a[3] if len(a) > 3 else ''
        if kind == 'worship':
            put(at, choir(d) * env(int(d * SR), 1.2, 2.2), .30, 0, .9); put(at + 1.3, sing(TUNE, d - 1.3, AH, 0, 3, .014) * env(int((d - 1.3) * SR), .2, 2), .23, 0, .8); x = sum(sing([(c[0], 4) for c in CH], d, [(180, 120, 1)], -12, 5, 0) for _ in range(1)); put(at, x * env(len(x), 2, 2), .12)
            for b in np.arange(4 * BEAT, d - 1.5, 2 * BEAT): put(at + b, thump(62, .3, 14), .28); put(at + b + BEAT, sum(np.roll(filt(noise(.12), 900, 5200) * np.exp(-T(.12) * 55), int(rng.uniform(0, 900))) for _ in range(7)) * .3, .1, 0, .7)
        if kind == 'crowd':
            x = np.zeros(int(d * SR))
            for i, (w, l) in enumerate([('david', 'That was so good, thank you so much, see you next week'), ('mother', 'Did you see the children today, they were wonderful'), ('grandma', 'God bless you, my dear, how is your family'), ('boy', 'Can we go outside now, please, can we'), ('james', 'Yes, we can meet on Tuesday after class'), ('mother', 'Are you coming to eat with us later')]):
                v = say(w, l, {}); 
                for q in np.arange(rng.uniform(0, 2), d - 1, len(v) / SR + rng.uniform(.3, 1.6)): i0 = int(q * SR); z = v[:len(x) - i0]; x[i0:i0 + len(z)] += z
            put(at, filt(x, 250, 1700) * env(len(x), .4, 1.2), .085, 0, .9)
        if kind == 'snap': x = filt(noise(.09), 1800, 8000) * np.exp(-T(.09) * 60); put(at, x, .12)
        if kind == 'metro':
            x = filt(noise(d), hi=170, n=2) * 5 + filt(noise(d), 300, 900) * .35; tt = T(d)[:len(x)]; x *= .8 + .2 * np.sin(2 * np.pi * .23 * tt); put(at, x * env(len(x), .6, .5), .06)
            for q in np.arange(.5, d - .4, 1.45): 
                for e in (0, .17): put(at + q + e, thump(85, .14, 34) + filt(noise(.14), 700, 2600) * np.exp(-T(.14) * 60) * .25, .13, rng.uniform(-.3, .3))
        if kind == 'ring':
            for i, m in enumerate((76, 79, 83, 79)): put(at + i * .15, bell(hz(m), .5), .10, -.1)
        if kind == 'hangup': put(at, bell(hz(71), .3), .09); put(at + .13, bell(hz(66), .35), .09)
        if kind in ('hum', 'humfar'): x = sing(TUNE, d, HM, -12, 11, .009) * env(int(d * SR), .25, .03 if kind == 'humfar' or s['pic'] == 'corridor:4' or how == 'cut' else .5); x = x * np.linspace(.8, .35, len(x)) if kind == 'humfar' else x; put(at, filt(x, hi=700) * 1.2 if kind == 'humfar' else x, .16, .1, .35 if 'corridor' in s['pic'] or kind == 'humfar' else .08)
        if kind == 'hum2': x = sing(HARM[4:], d, OH, -12, 23, .012) * env(int(d * SR), .5, .4); put(at, x, .11, -.25, .1)
        if kind == 'muffled': x = sing(TUNE, d, AH, 0, 3, .014) + .5 * choir(d); put(at, filt(x, hi=420) * env(len(x), .8, .02), .62, -.15, .15)
        if kind == 'steps':
            for i, q in enumerate(np.arange(0, d, .56)): put(at + q, filt(noise(.1), 180, 1500) * np.exp(-T(.1) * 55) + thump(95, .1, 45) * .6, .11, -.12 if i % 2 else .12, .35)
        if kind in ('click', 'clickfar'): x = CLICK(); put(at, x if kind == 'click' else filt(x, hi=1300), .5 if kind == 'click' else .3, 0, .5)
        if kind == 'drawer': x = filt(noise(.9), 200, 1400) * np.sin(np.pi * T(.9) / .9) ** 1.5 * (.7 + .3 * np.sin(2 * np.pi * 23 * T(.9))); put(at, x, .13); put(at + .85, thump(110, .15, 35), .3)
        if kind == 'drone': tt = T(d); x = sum(np.sin(2 * np.pi * f * tt + p) * (1 + .3 * np.sin(2 * np.pi * r * tt)) for f, p, r in ((55, 0, .13), (58.3, 1, .17), (110.4, 2, .11), (164.8, .5, .07))); put(at, x * env(len(x), 3, 2.5), .035)
        if kind == 'unlock': put(at, bell(hz(81), .25), .05)
        if kind == 'thud': put(at, thump(78, .25, 20) + filt(noise(.25), 200, 1200) * np.exp(-T(.25) * 30) * .3, .42, 0, .2)
        if kind == 'tap': put(at, thump(210, .07, 60), .3)
        if kind == 'low': tt = T(4); put(at, sum(np.sin(2 * np.pi * f * tt) * g for f, g in ((36.7, 1), (73.4, .8), (110, .4))) * np.exp(-tt * .9) * env(len(tt), .02, 1), .3, 0, .4)
        if kind == 'room': x = filt(noise(d), hi=240) * 2.4 + np.sin(2 * np.pi * 100 * T(d)) * .12; put(at, x * env(len(x), .5, 1), .022)
        if kind == 'sizzle': x = filt(noise(d), lo=3500) * (.6 + .4 * np.abs(np.interp(T(d), np.linspace(0, d, int(d * 30)), rng.normal(0, 1, int(d * 30))))); put(at, x * env(len(x), .3, 1.4), .018, .25)
        if kind == 'towel': x = filt(noise(.32), 300, 1800) * np.sin(np.pi * T(.32) / .32) ** 2; put(at, x, .16, .25)
        if kind == 'knock':
            for i in range(3): put(at + i * .36, thump(165, .13, 38) + filt(noise(.13), 400, 1900) * np.exp(-T(.13) * 70) * .5, .5, 0, .5)
        if kind == 'handle': put(at, thump(240, .08, 50) + filt(noise(.08), 1200, 6000) * np.exp(-T(.08) * 60) * .4, .3, 0, .4); x = filt(noise(.8), 300, 1500) * np.sin(np.pi * T(.8) / .8) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 17 * T(.8))); put(at + .15, x, .05, 0, .4)
        if kind == 'bed': put(at, filt(noise(.5), 150, 900) * np.sin(np.pi * T(.5) / .5) ** 2, .16); put(at + .08, sum(np.sin(2 * np.pi * f * T(.35) * (1 - .1 * T(.35))) for f in (310, 467)) * np.exp(-T(.35) * 11), .03)
        if kind == 'window': put(at, thump(190, .1, 40), .22); x = filt(noise(1.0), 250, 1300) * np.sin(np.pi * T(1.0)) ** 2; put(at + .1, x, .07); w = filt(noise(3.0), hi=500) * np.sin(np.pi * T(3.0) / 3) ** 1.2; put(at + .5, w, .10)
        if kind == 'keys':
            for q in np.sort(rng.uniform(0, .9, 9)): put(at + q, bell(rng.uniform(2300, 4300), .16) * .5, .05, .2, .3)
        if kind == 'laugh':
            for who, f0, off, pn in (('james', 178, 0, .15), ('david', 138, .22, -.15)):
                for i in range(7 if who == 'james' else 8):
                    L = .12 + .02 * (i % 2); n = int(L * SR); f = f0 * (1.18 - .055 * i) * np.linspace(1.08, .9, n); a = np.sin(np.pi * np.arange(n) / n) ** .8; x = tract(f, AH, i + 3); x = x / np.abs(x).max() * a + filt(noise(L)[:n], 900, 4500) * a * .3; put(at + off + i * .19 + rng.uniform(-.012, .012), x, .17 * (.92 ** i), pn, .12)
        if kind == 'off': put(at, thump(320, .04, 90), .2)
        if kind == 'hope':
            for i, c in enumerate([(50, 57, 66), (47, 54, 62), (43, 55, 59), (45, 57, 64)]):
                x = sum(sing([(m, 8)], 4.4, [(240, 160, 1), (700, 300, .12)], 0, m, .006) for m in c); put(at + i * 3.1, x * env(len(x), 1.4, 1.8), .035, 0, .6)
    for who, _, a, _, x in s['said']: put(a, x, .95, {'james': .1, 'david': -.1}.get(who, 0) if s['scene'] == 2 else 0, .2 if ROOM == 'small' else .22 if s['pic'] and ('corridor' in s['pic'] or 'people' in s['pic']) else .06)
if ROOM == 'small': L = int(.28 * SR); ir = filt(rng.normal(0, 1, L) * np.exp(-np.arange(L) / SR * 22), 250, 5200); ir[:int(.004 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); r = fftconvolve(wet, ir)[:N] * 1.6
else: ir = filt(rng.normal(0, 1, int(1.9 * SR)) * np.exp(-np.arange(int(1.9 * SR)) / SR * 3.4), hi=4200); ir /= np.sqrt((ir ** 2).sum()); r = fftconvolve(wet, ir)[:N]
d2 = int(.013 * SR); mix[:, 0] += r * .55; mix[d2:, 1] += r[:-d2] * .55
mix = mix[:int(END * SR)]; mix = np.tanh(mix * 1.1); mix *= .87 / np.abs(mix).max(); mix[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None]; sf.write(work / 'sound.wav', mix, SR)
if FILM:  # mouth shapes for every line, 30 a second
    src = (root / 'tools/voices.py').read_text(); ns = dict(np=np, re=re, SR=SR, FPS=30, k=k, film={'language': 'en-us'}); exec(src[src.index('OPEN = '):src.index('t = 0; lines = []')], ns)
    out = [dict(id=s['id'], scene=s['scene'], t0=round(s['t0'], 3), t1=round(s['t1'], 3), fadeIn=s['fadeIn'], fadeOut=s['fadeOut'], laughs=s.get('laughs', []), lines=[dict(who=w, show=tx, a=round(a, 3), b=round(b, 3), mouth=ns['mouth'](x, tx)) for w, tx, a, b, x in s['said']]) for s in SHOTS]
    (ep / ('movie-timing.js' if LIST == 'shots' else LIST + '-timing.js')).write_text('window.SHOTS = ' + json.dumps(out, ensure_ascii=False) + ';\n'); print('film', round(END, 1), 's,', len(SHOTS), 'shots'); sys.exit()
# ---- pictures: each speaking shot also needs the speaker's mouth half and fully open
talks = {}
for s in SHOTS:
    if s['pic']: talks.setdefault(s['pic'], set()).add(None); [talks[s['pic']].update({(NAME[w], '0'), (NAME[w], '.35'), (NAME[w], '.8')}) for w, *_ , in s['said'] if not (w == 'james' and s['pic'] == 'corridor:9')]
key = lambda p, tk: p + (f':{tk[0]}:{tk[1]}' if tk else ''); jobs = [key(p, tk) for p, v in talks.items() for tk in v]; need = [j for j in jobs if not (work / (j.replace(':', '-') + '.jpg')).exists()]
if need: subprocess.run(['node', str(root / 'tools/stills.js'), str(work), *need], check=True)
if '--still' in sys.argv: sys.exit()
IM = {j: Image.open(work / (j.replace(':', '-') + '.jpg')).convert('RGB') for j in jobs}
F = lambda w, s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', s)
def caption(img, who, text):
    d = ImageDraw.Draw(img, 'RGBA'); fn, ft = F('Bold', 34), F('Medium', 48); nw = d.textlength(NAME[who].upper(), fn); tw = d.textlength(text, ft); x = (W - nw - 26 - tw) / 2; y = H - 128; d.rounded_rectangle((x - 34, y - 18, x + nw + 26 + tw + 34, y + 72), 20, fill=(8, 6, 14, 190)); d.text((x, y + 12), NAME[who].upper(), font=fn, fill=COL[who]); d.text((x + nw + 26, y), text, font=ft, fill='#fff')
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', str(work / 'sound.wav'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', str(ep / 'storyboard.mp4')], stdin=subprocess.PIPE)
ease = lambda u: u * u * (3 - 2 * u)
for i, s in enumerate(SHOTS):
    f0, f1 = round(s['t0'] * FPS), round(s['t1'] * FPS)
    for f in range(f0, f1):
        t = f / FPS; u = (t - s['t0']) / (s['t1'] - s['t0'])
        if s['black']:
            img = Image.new('RGB', (W, H), '#050409')
            if s['title']: a = int(255 * min(1, max(0, (t - s['t0'] - .5) / 1.2), (s['t1'] - t) / .7)); d = ImageDraw.Draw(img); ft = F('ExtraBold', 118); d.text((W / 2, H / 2 - 20), s['title'], font=ft, fill=(a, a, a), anchor='mm'); d.rounded_rectangle((W / 2 - 170, H / 2 + 92, W / 2 + 170, H / 2 + 98), 3, fill=(int(a * .3), int(a * .62), a))
            elif i == 0 and t > .8: d = ImageDraw.Draw(img); a = int(150 * min(1, t - .8, max(0, (s['t1'] - t) / .6))); d.text((W / 2, H / 2), 'Storyboard. Test voices and test sound.', font=F('Regular', 40), fill=(a, a, a), anchor='mm')
        else:
            tk = None; cap = None
            for who, text, a, b, x in s['said']:
                if a - .1 <= t <= b + .35: cap = (who, text)
                if a <= t <= b and (NAME[who], '0') in talks[s['pic']]: q = int((t - a) * SR); e = np.sqrt(np.mean(x[max(0, q - 900):q + 900] ** 2)) / (np.sqrt(np.mean(x ** 2)) + 1e-6); tk = (NAME[who], '0' if e < .45 else '.35' if e < 1.1 else '.8')
            src = IM[key(s['pic'], tk)]; z0, z1, cx, cy = s['cam']; z = z0 + (z1 - z0) * ease(u); w, h = 2400 / z, 1350 / z; x0 = (2400 - w) * cx; y0 = (1350 - h) * cy; img = src.transform((W, H), Image.AFFINE, (w / W, 0, x0, 0, h / H, y0), Image.BILINEAR)
            g = min(1, (t - s['t0'] + .04) / .5) if i and (SHOTS[i - 1]['black'] or SHOTS[i - 1]['scene'] != s['scene']) else 1
            if g < 1: img = Image.eval(img, lambda v: int(v * g))
            if cap: caption(img, *cap)
        ff.stdin.write(img.tobytes())
ff.stdin.close(); ff.wait()
# ---- every shot on one page per scene
for sc in sorted({s['scene'] for s in SHOTS}):
    L = [s for s in SHOTS if s['scene'] == sc and s['pic']]; cw, ch = 620, 349; cols = 4; rows = -(-len(L) // cols); rh = ch + 176; pg = Image.new('RGB', (cols * (cw + 30) + 30, rows * rh + 150), '#f6f2ea'); d = ImageDraw.Draw(pg); d.text((34, 34), f'The Locked Door. Scene {sc}', font=F('ExtraBold', 58), fill='#1f1a26')
    for i, s in enumerate(L):
        x = 30 + (i % cols) * (cw + 30); y = 130 + (i // cols) * rh; pg.paste(IM[s['pic']].resize((cw, ch), Image.LANCZOS), (x, y)); lines = []; 
        def wrap(t, f, c):
            cur = ''
            for w in t.split():
                if d.textlength(cur + ' ' + w, f) > cw - 8: lines.append((cur, f, c)); cur = w
                else: cur = (cur + ' ' + w).strip()
            lines.append((cur, f, c))
        wrap(f'{i + 1}. ' + s['see'], F('Medium', 22), '#3a3340'); [wrap(f'{NAME[w]}: {tx}', F('Bold', 21), '#7a3f2a') for w, tx, *_ in s['said']]
        for q, (tx, f, c) in enumerate(lines[:6]): d.text((x + 2, y + ch + 10 + q * 27), tx, font=f, fill=c)
    pg.save(ep / f'storyboard-scene-{sc}.jpg', quality=88)
json.dump([dict(scene=s['scene'], pic=s['pic'], t0=round(s['t0'], 2), t1=round(s['t1'], 2), lines=[(w, tx, round(a, 2), round(b, 2)) for w, tx, a, b, _ in s['said']]) for s in SHOTS], open(ep / 'timing.json', 'w'), indent=1, ensure_ascii=False)
print('length', round(END, 1), 'shots', len(SHOTS))
