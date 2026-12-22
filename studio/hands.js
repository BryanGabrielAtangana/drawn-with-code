/* hands.js: every hand in the studio comes from here. For a close-up drawn large, set S.hand.thin (about .5) so the lines stay fine.
   Small hands: S.hand(p, cast, wrist, angle, pose, flip, size). The wrist is the origin and the fingers point to +y before turning; the thumb is on the -x side.
   Close-ups: S.grip(p, cast, w, h, screen, sleeve) holds a phone of size w × h centred on 0,0, at true finger-to-phone proportions. */
(() => {
const S = window.Studio, { O, Z, ell, lerp } = S, { sin, cos, PI, hypot, max, min } = Math;
/* a finger: a smooth tapered shape through its joints, round at the tip */
const taper = (J, W) => {
  const M = []; for (let i = 0; i < J.length - 1; i++) { const a = J[max(0, i - 1)], b = J[i], c = J[i + 1], d = J[min(J.length - 1, i + 2)], n = 8; for (let k = 0; k < n + (i === J.length - 2 ? 1 : 0); k++) { const t = k / n, q = v => .5 * (2 * b[v] + (c[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * t * t + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * t ** 3); M.push([q(0), q(1), lerp(W[i], W[i + 1], t) / 2]); } }
  const L = [], R = []; let ang = 0; M.forEach((m, i) => { const a = M[max(0, i - 1)], b = M[min(M.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1; ang = Math.atan2(dy, dx); L.push([m[0] - dy / l * m[2], m[1] + dx / l * m[2]]); R.push([m[0] + dy / l * m[2], m[1] - dx / l * m[2]]); });
  const e = M[M.length - 1], cap = []; for (let i = 1; i < 10; i++) { const t = ang + PI / 2 - i / 10 * PI; cap.push([e[0] + cos(t) * e[2], e[1] + sin(t) * e[2]]); }
  return { s: [...L, ...cap, ...R.reverse()], M, ang };
};
const walk = (x, y, ls, as) => { const J = [[x, y]]; ls.forEach((l, i) => { x -= sin(as[i]) * l; y += cos(as[i]) * l; J.push([x, y]); }); return J; };
/* fingers in order index, middle, ring, little: knuckle, bone lengths, then the bend at each joint */
const K = [[-18.5, 44], [-6.2, 48], [6.4, 47], [18, 42]], B = [[21, 15, 12], [23, 17, 13], [21, 16, 12], [16, 12, 10]], FW = [[13.2, 12.4, 11.2, 9.4], [13.6, 12.8, 11.6, 9.8], [13.2, 12.4, 11.2, 9.4], [11.8, 11, 10, 8.6]];
const POSE = {
  relaxed: { f: [[.10, -.12, -.34], [.05, -.2, -.44], [0, -.26, -.5], [-.05, -.3, -.55]], th: [[-9, 3], [-26, 28], [-28, 47], [-22, 60]], back: 1 },
  open: { f: [[.26, .24, .2], [.07, .05, .03], [-.12, -.12, -.1], [-.34, -.32, -.26]], th: [[-13, 12], [-32, 26], [-48, 36], [-61, 41]], palm: 1 },
  rest: { f: [[.12, .16, .1], [.04, .06, .02], [-.04, -.02, -.04], [-.14, -.12, -.12]], th: [[-9, 3], [-29, 26], [-34, 44], [-32, 58]], back: 1 },
  fist: { fold: 1, th: [[-16, 13], [-28, 30], [-20, 48], [0, 53]] },
  thumb: { fold: 1, th: [[-14, 24], [-32, 20], [-48, 14], [-63, 11]] }
};
const PALM = Z('-16,-14 -20,2 -26,24 -25,42 -12,48 8,49 23,42 25,28 22,6 16,-14'), THENAR = Z('-15,0 -26,14 -31,28 -24,36 -8,30 -6,8');
S.hand = (p, c, at, ang, pose, flip = 1, sc = 1, from) => {
  /* the wrist: one piece of skin that runs from inside the sleeve into the palm, so the hand always belongs to the arm */
  if (from && pose !== 'phone') { const e = [at[0] - sin(ang) * 20 * sc, at[1] + cos(ang) * 20 * sc], q = taper([from, at, e], [38 * sc, 37 * sc, 40 * sc]); p.stroke(q.s, 5.2 * sc * (S.hand.thin || 1), c.line, 1); p.fill(q.s, c.skin.base); }
  if (pose === 'phone') return phone(p, c, at, ang, flip, sc, from);
  if (pose === 'none') return; if (pose === 'clasp') return clasp(p, c, at, ang, flip, sc);
  const k = c.skin, D = POSE[pose] || POSE.relaxed, W0 = p.W, s0 = sc * 1.12, line = c.line, lw = 3.4 / s0; p.W = ([x, y]) => { x *= flip * s0; y *= s0; return W0([at[0] + x * cos(ang) - y * sin(ang), at[1] + x * sin(ang) + y * cos(ang)]); };
  const T = S.hand.thin || 1, w = 2.6 * 2 * sc * T, out = s => p.stroke(s, w, line, 1), lit = q => p.stroke(q.M.slice(4, -4).map(m => [m[0] - m[2] * .34, m[1]]), 2.4 * sc, k.lit, 0, .5);
  const th = taper(D.th, [15, 18, 14.5, 11]);
  if (D.fold) {
    out(PALM); if (pose === 'thumb') { out(th.s); p.fill(th.s, k.base); } p.fill(PALM, k.base); p.glow(-2, 20, 24, 22, k.lit, .5);
    for (const i of [3, 2, 1, 0]) { const x = [-18, -6, 6.4, 18][i], q = taper([[x, 28], [x, 40], [x - .5, [58, 61, 59, 54][i]]], [12.6, 13.4, 12.2]); out(q.s); p.fill(q.s, k.base); p.clip(q.s, () => { p.fill([[x + 3, 20], [x + 12, 20], [x + 12, 80], [x + 3, 80]], k.shade, .5); p.glow(x - 2, 44, 6, 8, k.hi, .5); }); p.ink(O(`${x - 5},51 ${x},53 ${x + 5},51`), 2, { c: c.line2, al: .7 }); }
    p.fill(Z('-22,4 -24,30 0,34 22,30 21,4'), k.base); for (const x of [-10.2, 2.4, 14.6]) p.ink(O(`${x},36 ${x},29 ${x * .97},22`), 2.7 * T, { a: 1, in: .01, b: .05, out: .9, c: line }); p.glow(-2, 18, 22, 14, k.lit, .5);
    if (pose !== 'thumb') { out(th.s); p.fill(th.s, k.base); p.fill(ell(-17, 9, 11, 13), k.base); } lit(th); nail(p, th, k, c, pose === 'thumb' ? 1 : .8);
  } else {
    const F = D.f.map((a, i) => taper(walk(K[i][0] * .92, K[i][1] - 12, [B[i][0] + 12, B[i][1], B[i][2]], a), FW[i])); out(PALM); out(THENAR); out(th.s); for (const i of [3, 2, 1, 0]) out(F[i].s);
    for (const i of [3, 2, 1, 0]) { const q = F[i]; p.stroke(q.s, w * .62, line, 1); p.fill(q.s, k.base); p.clip(q.s, () => p.stroke(q.M.slice(9).map(m => [m[0] + m[2] * .85, m[1]]), 4.4 * sc, k.shade, 0, .5)); lit({ M: q.M.slice(6) }); if (D.back) { nail(p, q, k, c, .9); const m = q.M[11]; p.ink(O(`${m[0] - 4},${m[1]} ${m[0]},${m[1] + 1.6} ${m[0] + 4},${m[1]}`), 1.7 * T, { c: c.line2, al: .7 }); } else for (const j of [9, 16]) { const m = q.M[j]; p.ink(O(`${m[0] - 4.5},${m[1]} ${m[0]},${m[1] + 1.4} ${m[0] + 4.5},${m[1]}`), 1.6 * T, { c: c.line2, al: .55 }); } }
    p.fill(PALM, k.base); p.fill(th.s, k.base); p.fill(THENAR, k.base);
    const root = i => { const y = [47, 48.5, 47][i], m = F[i].M.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a), x = m[0] + m[2] + .8; p.ink(O(`${x},${y + 2} ${x - .2},${y - 5} ${x * .97},${y - 13}`), 2.7 * T, { a: 1, in: .01, b: .05, out: .9, c: line }); }; p.clip(PALM, () => { p.fill(Z('13,-20 17,10 18,30 20,50 34,50 34,-20'), k.shade, .38); p.glow(-6, 22, 18, 26, k.lit, .6); }); lit(th);
    if (D.palm) { p.glow(-22, 18, 12, 18, k.hi, .45); p.ink(O('-25,34 -10,31 -3,16 -4,-2'), 2.4, { c: c.line2, al: .8 }); p.ink(O('-22,37 -4,34 14,36 22,30'), 2, { c: c.line2, al: .65 }); } else { nail(p, th, k, c, .9); for (const i of [0, 1, 2]) root(i); }
    if (D.palm) for (const i of [0, 1, 2]) root(i);
  }
  p.W = W0;
};
/* a nail near the tip, seen from the back of the hand */
const nail = (p, q, k, c, sz) => { const e = q.M[q.M.length - 1], a = q.ang, r = e[2] * .62 * sz, n = Array.from({ length: 20 }, (_, i) => { const t = i / 20 * 2 * PI, x = cos(t) * r * 1.15, y = sin(t) * r * .82; return [e[0] + cos(a) * (x + 1) - sin(a) * y, e[1] + sin(a) * (x + 1) + cos(a) * y]; }); p.fill(n, S.mixc ? k.hi : k.hi, .6); p.stroke(n, 1.3 * (S.hand.thin || 1), c.line2, 1, .6); };

/* two hands folded in prayer, fingers interlocked, seen from the near side. The near arm draws it; give the far arm the pose 'none'.
   We see the back of the near hand, its fingers going over, and the far fingertips coming between them to rest on it. */
const clasp = (p, c, at, ang, flip, sc) => {
  const k = c.skin, s0 = sc * 1.22, W0 = p.W, th = S.hand.thin || 1, w = 5.2 * sc * th; p.W = ([x, y]) => { x *= flip * s0; y *= s0; return W0([at[0] + x * cos(ang) - y * sin(ang), at[1] + x * sin(ang) + y * cos(ang)]); };
  const out = s => p.stroke(s, w, c.line, 1), far = Z('-20,-4 -31,18 -34,42 -27,62 -6,72 16,68 27,54 28,30 18,0'); out(far); p.fill(far, k.low);
  const ft = taper([[-16, 66], [-31, 56], [-39, 38], [-37, 20]], [17, 16.5, 14.5, 11]); out(ft.s); p.fill(ft.s, k.base); nail(p, ft, k, c, .9);
  out(PALM); const N = [-18, -6, 6.4, 18].map((x, i) => taper([[x, 30], [x, 47], [x * .96, [61, 65, 63, 57][i]]], [12.8, 13.6, 12.4])); for (const q of N) out(q.s); p.fill(PALM, k.base);
  for (const q of [...N].reverse()) { p.stroke(q.s, w * .62, c.line, 1); p.fill(q.s, k.base); p.clip(q.s, () => { const m = q.M[q.M.length - 1]; p.glow(m[0], m[1] + 5, 13, 11, k.shade, .9); }); }
  p.fill(Z('-23,4 -25,34 -12,43 8,44 22,38 24,26 21,4'), k.base); p.glow(-4, 18, 20, 20, k.lit, .6); p.clip(PALM, () => p.fill(Z('13,-20 17,10 18,30 20,50 34,50 34,-20'), k.shade, .35));
  const T = [-12.2, .2, 12.4].map((x, i) => taper([[x, 60], [x + .3, 46], [x + .4, [27, 25, 29][i]]], [10.6, 11.4, 9.4])); for (const q of T) { p.soft(q.s.map(v => [v[0] + 1.6, v[1] - 1]), k.deep, .5, 3); p.stroke(q.s.slice(5, -5), w * .8, c.line, 0); p.fill(q.s, k.base); p.clip(q.s, () => p.stroke(q.M.map(m => [m[0] + m[2] * .85, m[1]]), 4 * sc, k.shade, 0, .5)); nail(p, q, k, c, .95); }
  const nt = taper([[-8, 2], [-25, 16], [-31, 32], [-27, 47]], [15, 17, 14.5, 11]); p.stroke(nt.s.slice(8, -8), w, c.line, 0); p.fill(nt.s, k.base); p.fill(ell(-10, 8, 10, 11), k.base); nail(p, nt, k, c, .9); p.stroke(nt.M.slice(8, -5).map(m => [m[0] - m[2] * .34, m[1]]), 2.4 * sc, k.lit, 0, .5);
  p.W = W0;
};
/* holding a phone, seen from outside: the back of the phone, four fingers wrapped across it, the thumb coming round the other edge.
   Drawn upright with the wrist at 0,0 and the phone above it. */
const soft4 = (q, r) => { const o = []; q.forEach((b, i) => { const a = q[(i + 3) % 4], d = q[(i + 1) % 4], m = (t, l = hypot(t[0] - b[0], t[1] - b[1])) => [b[0] + (t[0] - b[0]) / l * min(r, l * .48), b[1] + (t[1] - b[1]) / l * min(r, l * .48)], s = m(a), e = m(d); for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); } }); return o; };
const phone = (p, c, at, ang, flip, sc, from) => {
  /* Anatomy of the hold: the wrist sits under the far bottom corner, the back of the hand lies on the lower back of the phone,
     the four fingers fan up across it and curl round the near edge. The thumb is on the screen side and never shows. */
  const k = c.skin, ln = c.line, u = sc * 1.1, W0 = p.W, a = ang - PI, loc = p.W = ([x, y]) => { x = (x + 22) * flip * u; y = (y + 8) * u; return W0([at[0] + x * cos(a) - y * sin(a), at[1] + x * sin(a) + y * cos(a)]); };
  const lw = 2.3 * sc, out = s => p.stroke(s, lw * 2, ln, 1), edge = (q, f) => q.M.map((m, i) => { const A = q.M[max(0, i - 1)], B = q.M[min(q.M.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = hypot(dx, dy) || 1; return [m[0] - dy / l * m[2] * f, m[1] + dx / l * m[2] * f]; });
  /* the thumb is on the screen side, hidden by the phone from here */
  /* phone: dark back, camera, thin edge lit by the screen on his side */
  const body = soft4([[-39, -224], [42, -214], [44, -45], [-37, -53]], 11), side = soft4([[-32, -224], [52, -213], [53, -45], [-30, -53]], 11);
  p.stroke(body, 6 * sc, '#06070c', 1); p.stroke(side, 6 * sc, '#06070c', 1); p.fill(side, p.lin(40, -214, 48, -50, '#e8f4ff', '#9cc6f5')); p.fill(body, p.lin(-38, -220, 40, -50, ...(c.phone === 'hidden' ? ['#26262b', '#141417', '#0b0b0d'] : ['#4a5270', '#2b3046', '#1d2132']))); p.clip(body, () => p.fill([[-38, -222], [-8, -222], [-38, -150]], '#8e9abf', .28));
  if (c.phone === 'hidden') { p.fill(ell(-20, -200, 9), '#050507'); p.stroke(ell(-20, -200, 9), 1.8, '#5a5a62', 1); p.fill(ell(-3, -198, 3), '#cfc8a8'); for (const q of [[[41, -190], [22, -196], [14, -212]], [[22, -196], [16, -182], [26, -170]], [[30, -193], [30, -212]]]) p.stroke(q, 1.6, '#8a8a94', 0, .8); }
  else {p.fill(soft4([[-32, -215], [-3, -211], [-3, -177], [-32, -180]], 8), '#141826'); for (const [x, y] of [[-23.5, -203], [-11.5, -201.5], [-23.5, -188]]) { p.fill(ell(x, y, 5), '#07090f'); p.stroke(ell(x, y, 5), 1.3, '#7f8bb0', 1); p.fill(ell(x - 1.4, y - 1.4, 1.4), '#cfe0ff'); } }
  /* the hand */
  const dors = Z('-39,-16 -36,-42 -27,-68 -19,-82 -8,-84 4,-78 18,-70 30,-60 36,-49 27,-31 9,-9 -5,5'),
    F = [[[-13, -78], [12, -103], [33, -118], [47, -121], 14.6, 13.6, 12.2, 10.6], [[2, -71], [27, -92], [43, -102], [50, -102], 15, 14, 12.6, 11], [[17, -63], [36, -78], [46, -83], [51, -81], 14, 13.2, 12, 10.6], [[30, -54], [42, -62], [50, -62], 0, 12.4, 11.6, 10]].map(f => { const J = f.filter(Array.isArray); return taper(J, f.slice(J.length + (J.length < 4 ? 1 : 0))); });
  const wr = from && (() => { const e = loc([-17, -36]); return taper([from, [lerp(from[0], at[0], .86), lerp(from[1], at[1], .86)], e], [40 * sc, 40 * sc, 46 * sc]); })();
  /* its shadow on the phone */ p.clip(body, () => { for (const s of [dors, ...F.map(q => q.s)]) p.soft(s.map(v => [v[0] + 2.5, v[1] + 6]), '#04050a', .3, 5); });
  if (wr) { p.W = W0; p.stroke(wr.s, lw * 2, ln, 1); p.W = loc; } out(dors); if (wr) { p.W = W0; p.fill(wr.s, k.base); p.W = loc; } p.fill(dors, k.base);
  for (const q of [...F].reverse()) { out(q.s); p.fill(q.s, k.base); }
  /* fingers grow out of the hand: no line where they join */ F.forEach(q => { const m = q.M[0], n = q.M[3]; p.stroke([[m[0] - (n[0] - m[0]) * .8, m[1] - (n[1] - m[1]) * .8], [n[0], n[1]]], (m[2] * 2 - lw * 1.3) * u, k.base); });
  /* light and shade */
  p.clip(dors, () => { p.soft(Z('40,-52 28,-32 10,-8 -6,8 30,10 50,-30'), k.shade, .55, 9); p.glow(-18, -56, 16, 26, k.lit, .75); });
  F.forEach((q, i) => p.clip(q.s, () => { p.stroke(edge(q, .78).slice(4), 5 * sc, k.shade, 0, .6); const n = q.M.length; p.stroke(q.M.slice(n - 5).map(m => [m[0], m[1]]), 16 * sc, k.shade, 0, .35); p.stroke(edge(q, -.5).slice(6, n - 8), 2.2 * sc, k.lit, 0, .5); }));
  /* joints: a small crease across the top of each finger */
  F.forEach((q, i) => { const cr = (j, w, al) => p.ink([edge(q, -.96)[j], edge(q, -.4)[j], edge(q, .12)[j]], w, { c: c.line2, al, in: .15, out: .7 }); cr(8, 1.9, .7); if (i < 3) cr(16, 1.6, .5); });
  /* the webs between the fingers */ for (let i = 0; i < 3; i++) { const A = F[i].M[2], B = F[i + 1].M[2], C = F[i].M[7], D = F[i + 1].M[6]; p.ink([[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], [(C[0] + D[0]) / 2 - 1, (C[1] + D[1]) / 2 + 1]], 2.2, { a: .05, in: .6, b: 1, out: .01, c: ln }); }
  p.W = W0;
};

/* ---- close-up grip: right hand holding a phone, seen by the person holding it ---- */
S.grip = (p, c, w, h, screen, sleeve = ['#2b2f3d', '#090a10', '#f3eee6'], press) => {
  const k = c.skin, u = w / 660, W0 = p.W, R = w / 2 / u, ln = c.line; p.W = ([x, y]) => W0([x * u, y * u]);
  const wrist = Z('-150,660 -150,860 -150,1140! 300,1140! 306,960 350,780 300,620'), palm = Z('-300,70 -372,150 -384,300 -376,450 -352,580 -300,690 -214,810 -60,900 200,890 352,800 440,660 470,500 440,360 330,260 0,120');
  p.stroke(wrist, 18, ln, 1); p.stroke(palm, 18, ln, 1); p.fill(wrist, k.base); p.fill(palm, k.base); p.clip(palm, () => { p.glow(-10, 640, 380, 90, k.deep, .6); p.glow(-352, 330, 60, 300, k.deep, .45); p.soft(Z('470,400 440,560 420,680 330,800 180,900 480,920 560,500'), k.shade, .55, 24); p.glow(-180, 760, 110, 70, k.lit, .35); p.ink(O('250,640 214,720 176,800 164,880'), 8, { c: c.line2, al: .7 }); p.ink(O('-330,600 -210,664 -70,690'), 6, { c: c.line2, al: .55 }); });
  /* cuff of the coat, with a line of white shirt */ const cuff = Z('-250,960! 60,1000 372,944! 390,1010! 60,1070 -258,1030!'), coat = Z('-282,1006! 60,1052 410,986! 480,1400! -330,1400!'); p.fill(cuff, sleeve[2]); p.ink(cuff, 9, { closed: 1, c: sleeve[1] }); p.fill(coat, sleeve[0]); p.ink(coat, 10, { closed: 1, c: sleeve[1] });
  p.W = W0; screen(); p.W = ([x, y]) => W0([x * u, y * u]);
  /* four fingers come round from behind and close on the edge */
  const F = [[128, 118, 74, -.2], [244, 122, 86, -.15], [360, 118, 80, -.1], [468, 102, 60, -.04]];
  for (const [y, t, r, a] of [...F].reverse()) { const cs = cos(a), sn = sin(a), m = s => Z(s).map(([x, v]) => { v *= t / 128; x = x > 0 ? x * r / 100 : x; return [-R + x * cs - v * sn, y + x * sn + v * cs]; });
    const f = m('-30,-60 -66,-44 -84,-6 -74,36 -40,62 20,60 72,52 104,26 108,-6 92,-38 52,-56 8,-62'), sh = m('10,72 80,70 124,34 128,-4 100,-46 60,-20 20,20'); p.soft(sh, '#050308', .4, 14); p.stroke(f, 15, ln, 1); p.fill(f, p.lin(-R - 70, y - 50, -R + 60, y + 60, k.lit, k.base, k.low));
    p.clip(f, () => { p.fill(m('-90,70 -60,34 10,34 80,32 120,0 130,80'), k.shade, .55); p.glow(-R - 20, y - 30, 60, 22, k.hi, .4); }); p.ink(m('-34,-46 -24,-4 -34,40').slice(0, 26), 6, { c: c.line2, al: .75 }); p.ink(m('-14,-44 -5,-6 -13,34').slice(0, 26), 4.5, { c: c.line2, al: .5 });
    const n = m('38,-38 72,-34 94,-16 96,8 78,26 40,28 30,8 30,-20'); p.fill(n, p.lin(-R + 30, y - 30, -R + 100, y + 30, '#d9a283', '#b1735a')); p.stroke(n, 4.5, c.line2, 1, .8); p.stroke(m('46,-26 70,-24 82,-14').slice(2, 16), 6, '#fff3e6', 0, .6); }
  /* press: the thumb leaves the edge and comes down over a point on the screen */
  if (press) { const [tx, ty] = press, q = taper([[336, 730], [396, 580], [366, 430], [tx + 108, ty + 96], [tx + 44, ty + 40]], [120, 156, 140, 118, 92]), M = q.M, e = M[M.length - 1], a = q.ang, sh = q.s.map(v => [v[0] - 26, v[1] + 34]);
    p.clip([[-R, -700], [R, -700], [R, 610], [-R, 610]], () => p.soft(sh, '#020308', .5, 22)); p.stroke(q.s.slice(9, -9), 15, ln, 0); p.fill(q.s, p.lin(tx, ty, 470, 640, k.base, k.base, k.low)); p.clip(q.s, () => { p.stroke(M.map((m, i) => { const A = M[max(0, i - 1)], B = M[min(M.length - 1, i + 1)], l = hypot(B[0] - A[0], B[1] - A[1]) || 1; return [m[0] - (B[1] - A[1]) / l * m[2] * -.9, m[1] + (B[0] - A[0]) / l * m[2] * -.9]; }), 60, k.shade, 0, .6); p.glow(e[0] - 20, e[1] - 16, 90, 70, '#9cc4ff', .5); });
    p.soft(Z('330,640 300,720 330,770 400,730 420,650'), k.base, 1, 14); const rot = ([x, y]) => [e[0] + x * cos(a) - y * sin(a), e[1] + x * sin(a) + y * cos(a)], n = Z('-74,-30 -40,-37 -6,-33 14,-16 16,8 0,26 -36,32 -72,27').map(rot); p.fill(n, p.lin(e[0] - 60, e[1] - 40, e[0] + 20, e[1] + 30, '#e0ad90', '#b97f66')); p.stroke(n, 4.5, c.line2, 1, .8); p.stroke(O('-64,-20 -40,-27 -12,-23').map(rot), 6, '#fff3e6', 0, .6);
    for (const j of [15, 16.6, 24]) { const m = M[Math.round(j)], d = M[Math.round(j) + 1], l = hypot(d[0] - m[0], d[1] - m[1]), x = (d[1] - m[1]) / l, y = -(d[0] - m[0]) / l; p.ink([[m[0] + x * m[2] * .8, m[1] + y * m[2] * .8], [m[0] + x * m[2] * .2 - y * 6, m[1] + y * m[2] * .2 + x * 6], [m[0] - x * m[2] * .3, m[1] - y * m[2] * .3]], 6, { c: c.line2, al: .65 }); } p.W = W0; return; }
  /* the thumb rises from its muscle and lies along the other edge */
  const T = Z('452,640 474,520 456,400 418,290 380,200 348,140 312,118 278,128 262,164 270,218 298,290 322,380 332,480 334,580 330,680 390,760'), o = O('440,664 470,560 468,450 440,350 404,254 374,184 344,134 310,116 276,130 262,166 272,224 300,296 324,384 334,484 336,590');
  p.soft(Z('300,560 306,390 262,270 236,170 262,110 300,220 340,400'), '#050308', .4, 16); p.stroke(o, 24, ln, 0); p.fill(T, p.lin(270, 160, 440, 460, k.lit, k.base, k.base)); p.clip(T, () => { p.soft(Z('440,100 386,170 424,280 452,400 452,540 430,680 400,800 560,800 560,100'), k.shade, .6, 14); p.glow(318, 280, 34, 120, k.hi, .4, -.3); });
  p.soft(Z('352,600 340,680 372,740 420,690 440,620'), k.base, 1, 16); for (const q of ['298,288 330,270 366,274', '306,310 336,294 372,298', '332,452 372,434 416,438']) p.ink(O(q), 6, { c: c.line2, al: .7 });
  const n = Z('276,150 296,130 322,134 344,162 352,194 332,214 304,214 284,190'); p.fill(n, p.lin(280, 138, 350, 214, '#d9a283', '#b1735a')); p.stroke(n, 4.5, c.line2, 1, .8); p.stroke(O('290,156 304,144 320,147'), 6, '#fff3e6', 0, .6); p.W = W0;
};
})();
