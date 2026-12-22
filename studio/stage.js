/* stage.js: reads a storyboard and its voice timing, and draws any moment of the film. draw(t) is all the renderer needs. */
(() => {
const S = window.Studio, { sm, clamp, lerp, rnd, Pen, O, Z, ell } = S, { sin, cos, PI, min, max, floor, round } = Math, NUM = ['yaw', 'pitch', 'roll', 'brow', 's', 'blush'];
const W = 1920, H = 1080, BAR = 118;
S.film = (canvas, film, timing) => {
  let g = canvas.getContext('2d'); let offc; const off = () => offc || (offc = Object.assign(document.createElement('canvas'), { width: W, height: H })); const L = timing.lines, end = timing.end; canvas.width = W; canvas.height = H;
  const T = v => { if (typeof v === 'number') return v; const m = v.match(/^(L(\d+)(e?)|end)([+-][\d.]+)?$/); if (!m) throw Error('bad time ' + v); return (m[1] === 'end' ? end : m[3] ? L[+m[2]].end : L[+m[2]].start) + (m[4] ? +m[4] : 0); };
  const who = [...new Set(film.place.map(p => p.who))], sh = {}; who.forEach(n => sh[n] = S.head.build(S.cast[n]));
  const shots = film.shots.map(s => ({ ...s, at: T(s.at) })), scenes = film.scenes.map(s => ({ ...s, from: T(s.from), to: T(s.to) }));
  shots.forEach((s, i) => s.end = i + 1 < shots.length ? shots[i + 1].at : end);
  const byWho = (a, f) => Object.fromEntries(who.map(n => [n, a.filter(x => x.who === n).map(f)]));
  const place = byWho(film.place, p => ({ ...p, at: T(p.at) })), walk = byWho(film.walk, w => ({ ...w, from: T(w.from), to: T(w.to) })), act = byWho(film.act, a => ({ ...a, from: T(a.from), to: T(a.to) })), feel = byWho(film.feel, f => ({ ...f, at: T(f.at) }));
  /* painted layers, cached sharp and blurred */
  const cache = {}, layer = (id, i, ly, blur) => { const k = id + i, set = S.sets[id], [x0, x1, y0, y1] = set.span, r = set.res; if (!cache[k]) { const c = document.createElement('canvas'); c.width = (x1 - x0) * r; c.height = (y1 - y0) * r; const q = c.getContext('2d'); q.scale(r, r); q.translate(-x0, -y0); ly.paint(new Pen(q)); cache[k] = { 0: c }; } blur = round(blur); if (!cache[k][blur]) { const c = document.createElement('canvas'), s = cache[k][0]; c.width = s.width; c.height = s.height; const q = c.getContext('2d'); q.filter = `blur(${blur}px)`; q.drawImage(s, 0, 0); cache[k][blur] = c; } return cache[k][blur]; };
  const view = (cam, par, fn) => { g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x * par, -cam.y - (par - 1) * 160); fn(); g.restore(); };
  const paint = (id, i, ly, cam, blur) => { const s = S.sets[id], [x0, , y0] = s.span; view(cam, ly.par || 1, () => { g.scale(1 / s.res, 1 / s.res); g.drawImage(layer(id, i, ly, blur), x0 * s.res, y0 * s.res); }); };

  const state = (n, t) => {
    const pl = place[n].filter(p => p.at <= t + 1e-6).pop(), c = S.cast[n]; let x = pl.x, wk = 0, ph = 0;
    for (const w of walk[n]) if (w.from >= pl.at - 1e-6 && t >= w.from) { const u = clamp((t - w.from) / (w.to - w.from)), v = u < .9 ? u : .9 + .1 * (1 - (1 - (u - .9) / .1) ** 2) * .5 + .05 * ((u - .9) / .1), X = lerp(pl.x, w.x, min(1, v)); ph += Math.abs(X - x) / (S.body.CYCLE * c.height); x = X; wk = sm(w.from, w.from + .3, t) * (1 - sm(w.to - .35, w.to + .05, t)); }
    const h = { yaw: 0, pitch: 0, roll: 0, brow: 0, blush: 0, s: .6, gaze: [-.3, 0], ex: { smile: 1, worry: 0, joy: 0, surprise: 0 } };
    for (const f of feel[n]) { const k = sm(f.at, f.at + (f.ease || .28), t); if (!k) continue; for (const q of NUM) if (q in f) h[q] = lerp(h[q], f[q], k); if (f.gaze) { const j = sm(f.at, f.at + .12, t); h.gaze = h.gaze.map((v, i) => lerp(v, f.gaze[i], j)); } if (f.ex) for (const q in h.ex) h.ex[q] = lerp(h.ex[q], q === f.ex ? 1 : 0, k); }
    /* speech */
    let o = 0, wd = 1, r = 0, fv = 0, talk = 0; L.forEach((l, i) => { if (film.lines[i].who !== n || film.lines[i].voice || t < l.start - .1 || t > l.end + .12) return; const a = (t - l.start) * timing.fps, k = floor(a), m = l.mouth, A = m[clamp(k, 0, m.length - 1)], B = m[clamp(k + 1, 0, m.length - 1)], u = a - k, e = sm(l.start - .1, l.start, t) * (1 - sm(l.end, l.end + .12, t)); o = lerp(A[0], B[0], u) * e; wd = lerp(1, lerp(A[1], B[1], u), e); r = lerp(A[2], B[2], u) * e; fv = lerp(A[3], B[3], u) * e; talk = e; h.pitch += e * (.022 * sin(t * 7.3) + o * .03); h.roll += e * .018 * sin(t * 3.1 + 1); h.yaw += e * .03 * sin(t * 2.3); h.brow += e * .5 * max(0, sin(t * 3.7)); });
    h.mouth = { w: wd * (1 + .06 * max(0, h.s)), o: max(o, h.ex.joy * (talk ? .3 : .42) * (h.s > .8 ? 1 : 0), h.ex.surprise * (talk ? 0 : .3)), r: max(r, h.ex.surprise * (talk ? 0 : .5)), f: fv, s: h.s * (1 - .2 * talk) };
    /* blinks at irregular but fixed times */
    let lid = 0; for (let b = floor(t / 3) - 1; b <= floor(t / 3) + 1; b++) { const at = b * 3 + rnd(b * 7 + n.length * 13) * 2.4, u = t - at; if (u > 0 && u < .22) lid = max(lid, u < .07 ? u / .07 : 1 - (u - .1) / .12); } h.lid = clamp(lid) * (1 - h.ex.joy);
    const seed = n.length * 2.1; h.time = t; h.sway = sin(t * 1.4 + seed) * .25 + wk * sin(ph * 2 * PI) * .5; h.roll += .008 * sin(t * .9 + seed); h.yaw += .012 * sin(t * .7 + seed);
    const gest = act[n].map(a => ({ name: a.do, t: t - a.from, k: a.snap ? (t >= a.from && t <= a.to ? 1 : 0) : sm(a.from, a.from + .32, t) * (1 - sm(a.to, a.to + .38, t)) })).filter(a => a.k > 0);
    return { x, face: pl.face, seat: pl.seat, walk: wk, phase: ph, breath: sin(t * 1.8 + seed), lean: (talk * -.012 + .006 * sin(t * .8 + seed)), sway: sin(t * 1.5 + seed) * .3, time: t, gest, head: h };
  };
  const person = (n, st, set) => { const c = S.cast[n]; g.save(); g.translate(st.x, st.seat ? set.seat : 0); if (!st.seat) { g.save(); g.scale(1, .1); const q = g.createRadialGradient(0, 40, 0, 0, 40, 290); q.addColorStop(0, 'rgba(50,20,45,.5)'); q.addColorStop(.6, 'rgba(50,20,45,.28)'); q.addColorStop(1, 'rgba(50,20,45,0)'); g.fillStyle = q; g.fillRect(-300, -260, 600, 600); g.restore(); } g.scale(-st.face * c.height, c.height); S.body.draw(new Pen(g), c, sh[n], st); g.restore(); };
  /* the back of someone's head and shoulder, close to the lens and out of focus */
  const shoulder = (n, side, t) => { const c = S.cast[n], o = c.outfit, p = new Pen(g), y = 6 * sin(t * 1.8); g.save(); g.filter = 'blur(11px)'; g.translate(side < 0 ? 250 : W - 250, 0); g.scale(-side, 1); g.translate(0, y); p.fill(Z('-420,1200 -400,880 -260,770 -70,730 110,750 250,850 330,1200'), p.lin(-300, 700, 300, 1100, o.sleeve[1], o.sleeve[2])); p.fill(Z('-120,600 90,600 110,800 -150,800'), c.skin.shade); p.fill(Z('-190,380 -170,230 -20,150 130,220 160,390 130,560 60,650 -100,650 -170,540'), c.backHair || '#1d1218'); p.fill(Z('130,390 176,370 184,440 150,500 126,480'), c.skin.shade); p.glow(150, 300, 60, 200, '#ffd9a0', .35); if (o.over) p.fill(Z('-170,690 0,730 140,690 170,770 0,820 -190,770'), '#a81b2a'); g.restore(); };

  const GRADE = {
    grey: () => { g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(W / 2, H * .4, 80, W / 2, H / 2, W * .62); q.addColorStop(0, '#eef2f4'); q.addColorStop(1, '#7f8fae'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(120,120,125,.28)'; g.fillRect(0, 0, W, H); },
    morning: () => { g.globalCompositeOperation = 'soft-light'; const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, 'rgba(255,220,160,.45)'); q.addColorStop(1, 'rgba(60,60,120,.3)'); g.fillStyle = q; g.fillRect(0, 0, W, H); },
    day: () => { g.globalCompositeOperation = 'soft-light'; const q = g.createRadialGradient(W / 2, H * .35, 100, W / 2, H / 2, W * .65); q.addColorStop(0, 'rgba(255,214,140,.5)'); q.addColorStop(1, 'rgba(50,20,50,.65)'); g.fillStyle = q; g.fillRect(0, 0, W, H); },
    evening: () => { g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dcb2cc'); q.addColorStop(.6, '#ffd6b0'); q.addColorStop(1, '#a98cc0'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'screen'; const r = g.createRadialGradient(W * .56, H * .5, 0, W * .56, H * .5, W * .6); r.addColorStop(0, 'rgba(255,150,70,.16)'); r.addColorStop(1, 'rgba(255,120,80,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  };
  const caption = t => { const i = L.findIndex(l => t >= l.start - .12 && t <= l.end + .55); if (i < 0) return; const f = film.lines[i], n = S.cast[f.who], y = H - BAR / 2 + 15, a = min(1, (t - L[i].start + .12) / .12, (L[i].end + .55 - t) / .15); g.globalAlpha = clamp(a); g.textAlign = 'left'; g.font = '700 42px Inter,"Segoe UI",sans-serif'; const k = f.key ? f.say.indexOf(f.key) : -1, parts = k < 0 ? [[f.say, '#fff']] : [[f.say.slice(0, k), '#fff'], [f.key, '#ffd25e'], [f.say.slice(k + f.key.length), '#fff']], nm = n.name.toUpperCase(); g.font = '700 25px Inter,"Segoe UI",sans-serif'; const nw = g.measureText(nm).width + 26; const IT = f.voice === 'over' ? 'italic ' : ''; g.font = IT + '600 42px Inter,"Segoe UI",sans-serif'; let x = W / 2 - (nw + g.measureText(f.say).width) / 2; g.font = '700 25px Inter,"Segoe UI",sans-serif'; g.fillStyle = n.colour; g.fillText(nm, x, y - 1); x += nw; g.font = IT + '600 42px Inter,"Segoe UI",sans-serif'; for (const [s, c] of parts) { g.fillStyle = c; g.fillText(s, x, y); x += g.measureText(s).width; } g.globalAlpha = 1; };

  S.ring = film.ring ? (t => { const a = T(film.ring[0]), b = T(film.ring[1]); return t >= a && t <= b && (t - a) % 1.1 < .6; }) : null;
  const draw = t => {
    const s = shots.filter(q => q.at <= t + 1e-6).pop(), sc = scenes.filter(q => q.from <= t + 1e-6).pop(), set = S.sets[sc.set], u = clamp((t - s.at) / (s.end - s.at)), k = .5 * u + .5 * u * u * (3 - 2 * u), hand = [sin(t * .9) * 2.2 + sin(t * 2.1) * .8, cos(t * 1.1) * 1.8];
    const cam = { x: lerp(s.cam[0], s.to[0], k) + hand[0] / s.cam[2], y: lerp(s.cam[1], s.to[1], k) + hand[1] / s.cam[2], z: lerp(s.cam[2], s.to[2], k) }, blur = s.focus * set.res / .55;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; const Lt = set.light[sc.light]; set.sky(g, W, H, Lt, cam, t);
    set.layers.forEach((ly, i) => paint(sc.set, i, ly, cam, blur * (ly.par < 1 ? 1.4 : 1)));
    view(cam, 1, () => { set.live && set.live(new Pen(g), t, sc.light); const st = who.map(n => [n, state(n, t)]).filter(([n]) => s.over !== n && s.ghost !== n && !(s.hide || sc.hide || []).includes(n) && place[n].some(p => p.at <= t + 1e-6)); for (const [n, q] of st) person(n, q, set); });
    if (set.over) { paint(sc.set, 'o', set.over, cam, 0); view(cam, 1, () => set.over.live && set.over.live(new Pen(g), t)); }
    if (set.front && cam.z < .7) paint(sc.set, 'f', set.front, cam, 9);
    if (s.over) shoulder(s.over, place[s.over].filter(p => p.at <= t + 1e-6).pop().face > 0 ? -1 : 1, t);
    if (set.relight) view(cam, 1, () => set.relight(new Pen(g), t, sc.light)); else if (sc.style !== 'pencil') GRADE[sc.light](); g.globalCompositeOperation = 'source-over';
    /* someone imagined: a pencil person sitting in the coloured world */
    if (s.ghost) { const k = sm(s.at + (s.ghostFrom || 0), s.at + (s.ghostFrom || 0) + 1.4, t); if (k > 0) { const back = off(), bg = back.getContext('2d'), keep = g; bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, W, H); g = bg; view(cam, 1, () => person(s.ghost, state(s.ghost, t), set)); g = keep; g.drawImage(S.pencil(back, t, { amount: k, ghost: true }), 0, 0); if (set.over) { paint(sc.set, 'o', set.over, cam, 0); view(cam, 1, () => set.over.live && set.over.live(new Pen(g), t)); } } }
    /* memories: the frame turns to pencil just before the cut, and colour floods back after it */
    const pen = q => q && q.style === 'pencil', si = scenes.indexOf(sc), prev = scenes[si - 1], nxt = scenes[si + 1]; let am = pen(sc) ? 1 : 0, wa = 0;
    if (!am && pen(nxt)) am = sm(sc.to - 1.1, sc.to - .1, t); if (!am && pen(prev)) am = 1 - sm(sc.from + .1, sc.from + 1.2, t);
    for (const [a, b] of [[prev, sc], [sc, nxt]]) if (a && b && (pen(a) || pen(b))) wa = max(wa, 1 - Math.abs(t - b.from) / .28);
    if (am > 0) g.drawImage(S.pencil(canvas, t, { amount: am, wash: clamp(wa) }), 0, 0);
    if (!pen(sc)) {
    const v = g.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, W * .64); v.addColorStop(0, 'rgba(20,5,25,0)'); v.addColorStop(1, 'rgba(20,5,25,.42)'); g.globalAlpha = 1 - am; g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    /* dissolve through black between scenes, fade at both ends */
    let dark = 0; scenes.forEach((q, i) => { if (i && !pen(q) && !pen(scenes[i - 1])) dark = max(dark, 1 - Math.abs(t - q.from) / .38); }); dark = max(dark, 1 - t / .7, sm(end - 1.3, end - .2, t)); if (dark > 0) { g.fillStyle = `rgba(8,4,8,${clamp(dark)})`; g.fillRect(0, 0, W, H); }
    g.fillStyle = '#080408'; g.fillRect(0, 0, W, BAR); g.fillRect(0, H - BAR, W, BAR); caption(t);
  };
  return { draw, end, shots, T };
};
})();
