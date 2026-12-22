/* head.js: a three-quarter anime head facing left. The flat drawing sits on a dome, so it can turn.
   Shapes shared by every character live here; a character file overrides what makes it a person. */
(() => {
const S = window.Studio, { O, Z, mix, ell, sm, lerp, clamp, rnd } = S, { sin, cos, PI, abs, min, max, sqrt, exp, hypot, floor } = Math;
const EX = ['smile', 'worry', 'joy', 'surprise'];
const LID = {
  upN: [O('-6,17 8,-3 36,-17 64,-15 87,3'), O('-6,15 8,-6 36,-19 64,-14 86,7'), O('-4,19 14,-1 38,-9 62,-2 82,17'), O('-6,14 8,-13 36,-28 66,-23 87,0'), O('-5,20 14,27 38,30 62,26 85,14')],
  loN: [O('-6,17 10,29 34,34 60,30 87,3'), O('-6,15 10,29 34,34 60,31 86,7'), O('-4,19 14,-1 38,-9 62,-2 82,17'), O('-6,14 10,31 34,37 62,32 87,0'), O('-5,20 14,27 38,30 62,26 85,14')],
  upF: [O('-67,17 -74,0 -87,-14 -101,-14 -112,0'), O('-67,15 -74,-4 -87,-17 -101,-13 -112,4'), O('-68,20 -77,2 -90,-7 -102,-1 -111,16'), O('-67,15 -74,-11 -87,-25 -101,-23 -112,-3'), O('-67,20 -77,27 -90,29 -102,25 -112,13')],
  loF: [O('-67,17 -76,29 -89,33 -102,28 -112,0'), O('-67,15 -76,29 -89,33 -102,28 -112,4'), O('-68,20 -77,2 -90,-7 -102,-1 -111,16'), O('-67,15 -76,31 -89,36 -102,31 -112,-3'), O('-67,20 -77,27 -90,29 -102,25 -112,13')]
};
const BROW = {
  N: [Z('-6,-45! -4,-57 22,-70 56,-75 98,-54! 56,-62 22,-57'), Z('-4,-64! -3,-76 24,-81 58,-76 95,-50! 57,-64 25,-69'), Z('-4,-58! 0,-70 28,-86 60,-86 96,-64! 58,-74 26,-73'), Z('-6,-66! -2,-78 26,-94 58,-96 96,-76! 58,-84 26,-81')],
  F: [Z('-57,-47! -58,-58 -76,-71 -94,-71 -113,-56! -94,-61 -76,-59'), Z('-58,-64! -59,-75 -77,-79 -95,-73 -113,-51! -95,-62 -77,-68'), Z('-59,-59! -60,-70 -78,-84 -95,-83 -113,-66! -95,-72 -78,-72'), Z('-58,-67! -59,-79 -77,-93 -94,-93 -113,-78! -94,-82 -77,-81')]
};
const BASE = {
  face: '-105,-120 -119,-84 -120,-44 -111,-13 -116,20 -112,56 -98,94 -74,132 -50,157 -28,166 -4,161 38,138 78,104 101,68 110,24 116,-60 86,-140 -10,-150',
  faceL: '-113,-112 -121,-82 -120,-44 -111,-13 -116,20 -112,56 -98,94 -74,132 -50,157 -28,166 -4,161 38,138 78,104 101,68 109,38',
  side: '84,-120 76,-64 84,-30 78,16 60,46! 70,54 58,86 26,118 -8,142 -34,154 -30,176 60,160 124,100 130,-60',
  neck: '16,120 24,176 18,226 0,262 20,290 70,310 120,290 140,250 124,200 116,60',
  neckS: '6,132 34,140 74,108 112,60 130,180 148,256 116,250 74,240 44,224 18,214',
};
const noseS = Z('-46,-6 -50,24 -54,50 -50,62! -40,64 -30,60 -36,40 -40,14'), under = Z('-62,66! -56,78 -40,83 -26,80 -34,92 -50,92'),
  ear = Z('102,-14 108,-34 126,-42 143,-30 146,-4 137,26 122,46 110,44 104,20'), earI = Z('112,-14 122,-28 135,-22 136,-2 128,20 118,26 120,6'), earA = O('112,-20 124,-31 137,-22 138,0 128,24'), earB = O('113,0 121,-6 124,6 117,18'),
  filler = Z('70,-70 138,-60 130,20 114,48 108,84 60,110');
const build = c => { const s = {}; for (const k in BASE) s[k] = (k === 'faceL' ? O : Z)((c.shape && c.shape[k]) || BASE[k]); return s; };

const dome = (x, y) => 128 * sqrt(max(0, 1 - ((x + 4) / 124) ** 2)) * sqrt(max(0, 1 - ((y + 15) / 235) ** 2));
/* place(point) puts a head-space point on the body: neck joint at (70,190) */
const mapper = (h, place) => ({
  face: e => ([x, y]) => { const z = dome(x, y) + e; return place([x * cos(h.yaw) + z * sin(h.yaw), y * cos(h.pitch) + z * sin(h.pitch)]); },
  flat: e => ([x, y]) => place([x + e * sin(h.yaw), y + e * sin(h.pitch)])
});

const eye = (p, c, h0, F, near) => {
  const h = c.eye.rest ? { ...h0, lid: Math.max(h0.lid, c.eye.rest * (1 - (h0.ex.surprise || 0)) * (1 - (h0.ex.joy || 0))) } : h0;
  const g = near ? 'N' : 'F', wt = [...EX.map(k => (h.ex[k] || 0) * (1 - h.lid)), h.lid], up = mix(LID['up' + g], wt), lo = mix(LID['lo' + g], wt), open = (1 - h.lid) * (1 - (h.ex.joy || 0)), s = up.concat([...lo].reverse());
  const cx = near ? 37 : -89, cy = 8, rx = (near ? 22.5 : 15.5) * (c.eye.size || 1), ry = 27.5 * (c.eye.size || 1), LASH = c.lash || '#1e0a09';
  p.W = F.face(-4); p.soft(up.map(q => [q[0], q[1] - 9]).concat([...up].reverse()), c.eye.shadow || c.skin.shade, .5 * open, 5);
  if (open > .1) {
    p.fill(s, p.lin(cx, cy - 24, cx, cy + 34, '#c9b3b8', '#fdf6f0', '#fffaf5'));
    p.clip(s, () => {
      const x = cx + h.gaze[0] * (near ? 11 : 7), y = cy + h.gaze[1] * 7, k = 1 - .12 * (h.ex.surprise || 0), X = rx * k, Y = ry * k;
      p.glow(near ? -4 : -68, 18, 12, 10, '#c2584a', .5); p.fill(ell(x, y, X + 1.5, Y + 1.5), '#1c0908'); p.fill(ell(x, y, X - 1.6, Y - 1.8), p.lin(x, y - Y, x, y + Y, [0, c.eye.iris[0]], [.34, c.eye.iris[1]], [.66, c.eye.iris[2]], [1, c.eye.iris[3]]));
      p.clip(ell(x, y, X, Y), () => {
        for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI + rnd(i) * .12, r0 = .42 + rnd(i + 4) * .08, r1 = .72 + rnd(i + 9) * .2; p.stroke([[x + cos(a) * X * r0, y + sin(a) * Y * r0], [x + cos(a) * X * r1, y + sin(a) * Y * r1]], 1, sin(a) > 0 ? c.eye.iris[3] : c.eye.iris[2], 0, .55); }
        p.glow(x, y + Y * .66, X * .95, Y * .55, c.eye.glow, .8); p.fill(ell(x, y + 1, X * .43, Y * .45), '#120405'); p.glow(x - X * .1, y - Y * .62, X * .8, Y * .36, '#7fb6d8', .5);
      });
      p.fill(up.concat(up.map(q => [q[0] + 1, q[1] + (near ? 9.5 : 8)]).reverse()), '#2a0d18', .4);
      p.fill(ell(x - X * .36, y - Y * .42, X * .33, Y * .25), '#fff'); p.fill(ell(x + X * .42, y + Y * .4, X * .15, Y * .115), '#fff', .92);
    });
    p.ink(lo.slice(floor(lo.length * .22)), 2.1, { in: .7, out: .1, b: .4, c: c.line2 });
  }
  const q = max(h.lid, h.ex.joy || 0), e = up[up.length - 1], fem = c.lashes || 0;
  p.ink(up.map(v => [v[0], v[1] - 1.5]), lerp(near ? 8.5 : 7, 5.4, q) + fem, { in: .62, out: .12, a: .18, b: .2, c: LASH });
  if (near) p.ink([[e[0] - 12, e[1] - 9], [e[0] - 2, e[1] - 5], [e[0] + 7 + fem * 4, e[1] - 8 - fem * 4]], 4, { in: .3, a: .6, c: LASH });
  if (fem) for (const t of near ? [.72, .86] : [.8, .95]) { const v = up[floor(t * (up.length - 1))], d = near ? 1 : -1; p.ink([v, [v[0] + 5 * d, v[1] - 6], [v[0] + 11 * d, v[1] - 9]], 3.6, { in: .1, a: .9, c: LASH }); }
  if (open > .1) p.ink(up.slice(6, 36).map((v, i) => [v[0], v[1] - 9.5 - 2 * sin(i / 29 * PI)]), 1.9, { c: c.line2 });
};

/* mouth: w width, o open, r round, s smile. Speech and expression share these four numbers. */
const mouth = (p, c, h, F) => {
  p.W = F.face(5); const m = h.mouth, w = m.w * (1 - .42 * m.r), n = 40, xl = -46 - 31 * w, xr = -46 + 50 * w, yl = 106 - m.s * 5 + m.o * 2, yr = 105 - m.s * 11 + m.o * 2, up = [], lo = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(xl, xr, t), b = lerp(yl, yr, t) + (m.s * 5) * sin(PI * t), k = sin(PI * t); up.push([x, b - k ** .8 * m.o * lerp(2, 9, m.r)]); lo.push([x, b + .6 * k + k ** lerp(.62, .8, m.r) * m.o * 29]); }
  const L = c.lips, top = up.map((q, i) => { const t = i / n; return [q[0], q[1] - L.top * sin(t * PI) ** .7 * (1 - .35 * exp(-(((t - .42) / .09) ** 2)))]; }), bot = lo.map((q, i) => [q[0], q[1] + L.low * sin(i / n * PI) ** .8]);
  p.fill(top.concat([...up].reverse()), L.dark, .8); p.fill(lo.concat([...bot].reverse()), L.light, .8); p.glow(-48, lo[18][1] + L.low * .5, 15 * w + 3, 3.4, L.hi, .7);
  if (m.o > .04) {
    const s = up.concat([...lo].reverse()); p.fill(s, '#4a0d14');
    p.clip(s, () => { const y = lo[20][1]; p.glow(-44, y + 2, 34, 15 * m.o + 2, '#e8736a', 1); const th = min(12, 26 * m.o) * (1 - .75 * m.r) + 9 * (m.f || 0); p.fill(up.concat(up.map((q, i) => [q[0], q[1] + th * sin(i / n * PI) ** .35]).reverse()), '#fffaf3'); p.fill(up.concat(up.map(q => [q[0], q[1] + 2.5]).reverse()), '#8d6a78', .35); });
    p.ink(lo, 2.4, { in: .15, out: .15, c: c.line2 });
  }
  p.ink(up, 3.4, { in: .14, out: .22, a: .35, b: .35, c: c.line });
  const q = up[n]; if (m.r < .5) p.ink([[q[0] - 1, q[1] - 5], [q[0] + 5, q[1] + 1], [q[0] + 4, q[1] + 8]], 2.4, { c: c.line2, al: clamp(1 - m.r * 2, .02, 1) });
  const y = bot[18][1]; p.soft(Z(`-60,${y + 5} -46,${y + 8} -28,${y + 4} -46,${y + 11}`), c.skin.shade, .5 * clamp(1.3 - m.o * 1.5, .001, 1), 4);
};

const lens = (cx, cy, a, b) => Array.from({ length: 64 }, (_, i) => { const t = i / 64 * 2 * PI, c = cos(t), s = sin(t); return [cx + Math.sign(c) * abs(c) ** (s < 0 ? .8 : .95) * a * (s > 0 ? 1 - .1 * s : 1), cy + Math.sign(s) * abs(s) ** (s < 0 ? .62 : .92) * b]; });
const LN = lens(37, 9, 61, 46), LF = lens(-91, 9, 36, 45), BR = O('-56,0 -41,-9 -24,-1'), TE = O('97,-4 108,-7 122,-10');
const glasses = (p, c, h, F) => {
  p.W = F.face(2); for (const L of [LF, LN]) p.stroke(L.map(q => [q[0] + 3, q[1] + 6]), 5, c.skin.deep, 1, .3);
  p.W = F.face(17); const fr = (s, cl) => { p.stroke(s, 7.4, '#4a1f12', cl); p.stroke(s, 4, p.lin(-120, -50, 110, 60, '#ffe9a6', '#e9ae3f', '#fff0b8', '#c4801f', '#ffd672'), cl); };
  for (const [s, n] of [[LF, 0], [LN, 1]]) { p.clip(s, () => { p.fill(s, '#cfeaf5', .05); const x = (n ? 26 : -98) + h.yaw * 150, f = n ? 1 : .65; for (const [o, b] of [[8, 13], [28, 4]]) p.fill([[x + (o + 30) * f, -44], [x + (o + 30 + b) * f, -44], [x + (o + b - 26) * f, 62], [x + (o - 26) * f, 62]], '#ffffff', .15); }); fr(s, 1); }
  fr(BR); fr(TE);
};

S.head = {
  EX, build, mapper,
  /* back: whatever hangs behind the body, such as long hair */
  back(p, c, h, F) { if (c.hair.back) c.hair.back(p, c, h, F); },
  neck(p, c, sh, W) { p.W = W; p.line = c.line; const k = c.skin; p.fill(sh.neck, p.lin(10, 150, 120, 260, k.base, k.base, k.shade)); p.clip(sh.neck, () => { p.glow(40, 262, 46, 30, k.lit, .7); p.shadow(sh.neckS, k.shade, k.edge, 8); p.glow(100, 130, 50, 80, k.deep, .55); }); p.ink(O('20,166 24,196 18,228 0,262'), 3.6); p.ink(O('115,64 117,140 122,190 138,240'), 3.6); p.ink(O('86,150 70,196 44,246'), 2.2); },
  front(p, c, h, F, sh) {
    const k = c.skin; p.line = c.line; p.W = F.flat(-8); p.fill(filler, k.shade); if (c.hair.nape) c.hair.nape(p, c, h, F);
    if (!c.hideEar) { p.W = F.flat(-16); p.fill(ear, p.lin(104, -40, 140, 46, k.base, k.shade)); p.clip(ear, () => { p.glow(128, -6, 26, 40, k.blush, .5); p.shadow(earI, k.deep, k.edge, 3, .75); }); p.ink(ear, 3.6, { closed: 1 }); p.ink(earA, 2.2); p.ink(earB, 2); }
    p.W = F.face(0); p.fill(sh.face, p.lin(-110, -110, 90, 150, k.lit, k.base, k.low));
    p.clip(sh.face, () => {
      const j = h.blush || 0; p.glow(-46, -72, 74, 46, k.hi, .6); p.glow(-6, 46, 60, 34, k.lit, .7); p.glow(-96, 42, 26, 34, k.hi, .45); p.glow(-40, 144, 34, 20, k.lit, .8);
      p.glow(22, 60, 48, 24, k.blush, .3 + .3 * j); p.glow(-98, 58, 24, 20, k.blush, .26 + .3 * j); p.glow(-54, 58, 22, 20, k.blush, .3);
      p.shadow(sh.side, k.shade, k.edge, 8); p.clip(sh.side, () => { p.glow(100, -20, 40, 90, k.deep, .5); p.glow(62, 136, 60, 16, k.cool, .5, -.7); });
      if (c.hair.cast) p.shadow(c.hair.cast, k.shade, k.edge, 5, .9);
      p.soft(noseS, k.shade, c.noseSoft ?? .5, 7); p.glow(-50, 20, 8, 46, k.hi, .5, .08); p.shadow(under, k.shade, k.edge, 4, .8);
      const rim = sh.faceL.slice(0, floor(sh.faceL.length * .62)); for (const [w, a] of [[16, .1], [10, .15], [5, .28]]) p.stroke(rim, w, '#ffdcb0', 0, a);
    });
    if (c.beard) p.clip(sh.face, () => { p.W = F.face(1); c.beard(p, c, h, F); }); p.W = F.face(0);
    p.ink(sh.faceL, 4.2, { in: .1, out: .2, a: .35 });
    eye(p, c, h, F, 0); eye(p, c, h, F, 1);
    const ns = c.nose || 1, N = s => O(s).map(q => [-52 + (q[0] + 52) * ns, 66 + (q[1] - 66) * ns]);
    p.W = F.face(15); p.ink(N('-60,48 -65,58 -62,67 -54,72'), 2.8, { in: .5 }); p.W = F.face(9); p.ink(N('-54,73 -48,70 -42,74'), 3.3); p.ink(N('-33,57 -26,65 -29,75 -36,77'), 2.7 * ns); p.W = F.face(16); p.glow(-54, 54, 11 * ns, 8 * ns, k.hi, .7); p.glow(-56, 52, 3.4, 2.6, '#fff3e0', .65);
    mouth(p, c, h, F);
    p.W = F.face(3); const wt = EX.map(e => h.ex[e] || 0), thin = c.brow.thin || 0;
    for (const b of [BROW.F, BROW.N]) { let s = mix(b, wt).map(q => [q[0], q[1] - h.brow * 9]); if (thin) { const m = s.length, top = i => s[(m - i) % m]; s = s.map((q, i) => i < m / 7 || (i > m * .54 && i < m * .6) ? q : [q[0], q[1] + (i < m * .57 ? thin : 0)]); } p.fill(s, c.brow.c); p.ink(s, 1.5, { closed: 1, c: c.brow.c }); }
    c.hair.front(p, c, h, F);
    if (c.glasses) glasses(p, c, h, F);
  }
};
})();
