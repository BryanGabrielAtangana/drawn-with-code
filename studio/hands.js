/* hands.js: every hand in the studio comes from here.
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
const K = [[-17.5, 44], [-6, 48], [6, 47], [17, 42]], B = [[20, 14, 11], [22, 16, 12], [20, 15, 11], [16, 11, 9]], FW = [[17, 15.5, 14, 11.5], [17.5, 16, 14.5, 12], [17, 15.5, 14, 11.5], [15, 13.5, 12, 10]];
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
  if (from && pose !== 'phone') { const e = [at[0] - sin(ang) * 20 * sc, at[1] + cos(ang) * 20 * sc], q = taper([from, at, e], [38 * sc, 37 * sc, 40 * sc]); p.stroke(q.s, 7 * sc, c.line, 1); p.fill(q.s, c.skin.base); }
  if (pose === 'phone') return phone(p, c, at, ang, flip, sc, from);
  const k = c.skin, D = POSE[pose] || POSE.relaxed, W0 = p.W, s0 = sc * 1.12, line = c.line, lw = 3.4 / s0; p.W = ([x, y]) => { x *= flip * s0; y *= s0; return W0([at[0] + x * cos(ang) - y * sin(ang), at[1] + x * sin(ang) + y * cos(ang)]); };
  const w = 3.6 * 2 * sc, out = s => p.stroke(s, w, line, 1), lit = q => p.stroke(q.M.slice(3, -2).map(m => [m[0] - m[2] * .3, m[1]]), 3.6 * sc, k.lit, 0, .55);
  const th = taper(D.th, [17, 21, 17, 13]);
  if (D.fold) {
    out(PALM); if (pose === 'thumb') { out(th.s); p.fill(th.s, k.base); } p.fill(PALM, k.base); p.glow(-2, 20, 24, 22, k.lit, .5);
    for (const i of [3, 2, 1, 0]) { const x = [-18, -6, 7, 18.5][i], q = taper([[x, 28], [x, 40], [x - .5, [58, 61, 59, 54][i]]], [14.5, 16, 14.5]); out(q.s); p.fill(q.s, k.base); p.clip(q.s, () => { p.fill([[x + 3, 20], [x + 12, 20], [x + 12, 80], [x + 3, 80]], k.shade, .5); p.glow(x - 2, 44, 6, 8, k.hi, .5); }); p.ink(O(`${x - 5},51 ${x},53 ${x + 5},51`), 2, { c: c.line2, al: .7 }); }
    p.fill(Z('-22,4 -24,30 0,34 22,30 21,4'), k.base); for (const x of [-10.2, 2.4, 14.6]) p.ink(O(`${x},36 ${x},29 ${x * .97},22`), 2.7, { a: 1, in: .01, b: .05, out: .9, c: line }); p.glow(-2, 18, 22, 14, k.lit, .5);
    if (pose !== 'thumb') { out(th.s); p.fill(th.s, k.base); p.fill(ell(-17, 9, 11, 13), k.base); } lit(th); nail(p, th, k, c, pose === 'thumb' ? 1 : .8);
  } else {
    const F = D.f.map((a, i) => taper(walk(K[i][0] * .92, K[i][1] - 12, [B[i][0] + 12, B[i][1], B[i][2]], a), FW[i])); out(PALM); out(THENAR); out(th.s); for (const i of [3, 2, 1, 0]) out(F[i].s);
    for (const i of [3, 2, 1, 0]) { const q = F[i]; p.stroke(q.s, w * .62, line, 1); p.fill(q.s, k.base); p.clip(q.s, () => p.stroke(q.M.slice(9).map(m => [m[0] + m[2] * .85, m[1]]), 6 * sc, k.shade, 0, .42)); lit({ M: q.M.slice(6) }); if (D.back) { nail(p, q, k, c, .9); const m = q.M[11]; p.ink(O(`${m[0] - 4},${m[1]} ${m[0]},${m[1] + 1.6} ${m[0] + 4},${m[1]}`), 1.7, { c: c.line2, al: .7 }); } else for (const j of [9, 16]) { const m = q.M[j]; p.ink(O(`${m[0] - 4.5},${m[1]} ${m[0]},${m[1] + 1.4} ${m[0] + 4.5},${m[1]}`), 1.6, { c: c.line2, al: .55 }); } }
    p.fill(PALM, k.base); p.fill(th.s, k.base); p.fill(THENAR, k.base);
    const root = i => { const y = [47, 48.5, 47][i], m = F[i].M.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a), x = m[0] + m[2] + .8; p.ink(O(`${x},${y + 2} ${x - .2},${y - 5} ${x * .97},${y - 13}`), 2.7, { a: 1, in: .01, b: .05, out: .9, c: line }); }; p.clip(PALM, () => { p.fill(Z('13,-20 17,10 18,30 20,50 34,50 34,-20'), k.shade, .38); p.glow(-6, 22, 18, 26, k.lit, .6); }); lit(th);
    if (D.palm) { p.glow(-22, 18, 12, 18, k.hi, .45); p.ink(O('-25,34 -10,31 -3,16 -4,-2'), 2.4, { c: c.line2, al: .8 }); p.ink(O('-22,37 -4,34 14,36 22,30'), 2, { c: c.line2, al: .65 }); } else { nail(p, th, k, c, .9); for (const i of [0, 1, 2]) root(i); }
    if (D.palm) for (const i of [0, 1, 2]) root(i);
  }
  p.W = W0;
};
/* a nail near the tip, seen from the back of the hand */
const nail = (p, q, k, c, sz) => { const e = q.M[q.M.length - 1], a = q.ang, r = e[2] * .62 * sz, n = Array.from({ length: 20 }, (_, i) => { const t = i / 20 * 2 * PI, x = cos(t) * r * 1.15, y = sin(t) * r * .82; return [e[0] + cos(a) * (x + 1) - sin(a) * y, e[1] + sin(a) * (x + 1) + cos(a) * y]; }); p.fill(n, S.mixc ? k.hi : k.hi, .6); p.stroke(n, 1.3, c.line2, 1, .6); };

/* holding a phone, seen from outside: the back of the phone, four fingers wrapped across it, the thumb coming round the other edge.
   Drawn upright with the wrist at 0,0 and the phone above it. */
const soft4 = (q, r) => { const o = []; q.forEach((b, i) => { const a = q[(i + 3) % 4], d = q[(i + 1) % 4], m = (t, l = hypot(t[0] - b[0], t[1] - b[1])) => [b[0] + (t[0] - b[0]) / l * min(r, l * .48), b[1] + (t[1] - b[1]) / l * min(r, l * .48)], s = m(a), e = m(d); for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); } }); return o; };
const phone = (p, c, at, ang, flip, sc, from) => {
  const k = c.skin, ln = c.line, u = sc * 1.05, W0 = p.W, a = ang - PI; p.W = ([x, y]) => { x *= flip * u; y *= u; return W0([at[0] + x * cos(a) - y * sin(a), at[1] + x * sin(a) + y * cos(a)]); };
  const lw = 6.6 * sc, ol = s => p.stroke(s, lw, ln, 1);
  /* thumb, mostly behind the phone */ const th = taper([[-14, -36], [-38, -62], [-46, -96], [-38, -124]], [30, 24, 20, 16]); ol(th.s); p.fill(th.s, k.base); p.clip(th.s, () => p.glow(-46, -92, 9, 30, k.hi, .5));
  /* phone: dark back, camera, thin edge lit by the screen on his side */
  const body = soft4([[-39, -224], [42, -214], [44, -45], [-37, -53]], 11), side = soft4([[-32, -224], [52, -213], [53, -45], [-30, -53]], 11);
  p.stroke(body, 7 * sc, '#06070c', 1); p.stroke(side, 7 * sc, '#06070c', 1); p.fill(side, p.lin(40, -214, 48, -50, '#e8f4ff', '#9cc6f5')); p.fill(body, p.lin(-38, -220, 40, -50, '#4a5270', '#2b3046', '#1d2132')); p.clip(body, () => p.fill([[-38, -222], [-8, -222], [-38, -150]], '#8e9abf', .28));
  p.fill(soft4([[-32, -215], [-3, -211], [-3, -177], [-32, -180]], 8), '#141826'); for (const [x, y] of [[-23.5, -203], [-11.5, -201.5], [-23.5, -188]]) { p.fill(ell(x, y, 5), '#07090f'); p.stroke(ell(x, y, 5), 1.3, '#7f8bb0', 1); p.fill(ell(x - 1.4, y - 1.4, 1.4), '#cfe0ff'); }
  /* back of the hand and wrist, in front of the phone */
  const palm = Z('-18,-12 -32,-34 -42,-62 -40,-98 -30,-116 -8,-112 14,-84 22,-50 24,-26 10,-8'); ol(palm); const loc = p.W, inv = loc([-7, -27]), wr = from && taper([from, [lerp(at[0], inv[0], .12), lerp(at[1], inv[1], .12)], inv], [40 * sc, 41 * sc, 43 * sc]); if (wr) { p.W = W0; p.stroke(wr.s, lw, ln, 1); p.W = loc; } const F = [[-104, 0], [-84.5, 3], [-65.5, 0], [-48, -9]].map(([y, e], i) => taper([[-24 + i * 2, y + 8], [2, y - 1], [30 + e, y - 3], [50 + e, y + 1]], [[19, 20, 18.5, 16], [19, 20.5, 19, 16.5], [18, 19.5, 18, 15.5], [16, 17, 15.5, 13.5]][i]));
  for (const q of [...F].reverse()) ol(q.s); p.fill(palm, k.base);
  for (const q of [...F].reverse()) { p.soft(q.s.map(v => [v[0] + 1, v[1] + 5]), '#0a0610', .22, 5); p.stroke(q.s, lw * .55, ln, 1); p.fill(q.s, p.lin(-20, 0, 54, 0, k.base, k.base, k.low)); p.clip(q.s, () => { p.stroke(q.M.slice(5).map(m => [m[0], m[1] + m[2] * .85]), 5.5 * sc, k.shade, 0, .5); p.stroke(q.M.slice(5, -4).map(m => [m[0], m[1] - m[2] * .45]), 3.4 * sc, k.lit, 0, .7); }); for (const j of [8, 9.6, 17]) { const m = q.M[Math.round(j)]; p.ink(O(`${m[0] - .5},${m[1] - 6} ${m[0] + 1.6},${m[1]} ${m[0] - .5},${m[1] + 5}`), 1.8, { c: c.line2, al: .7 }); } }
  /* fingers melt into the back of the hand at the knuckles */
  if (wr) { p.W = W0; p.fill(wr.s, k.base); p.W = loc; } p.fill(Z('-17,-13 -31,-34 -40,-62 -38,-96 -29,-112 -19,-108 -13,-84 -9,-60 -2,-38 18,-28 14,-14 0,-6'), k.base); p.clip(palm, () => { p.glow(-26, -66, 14, 34, k.lit, .7); }); for (const [x, y] of [[-12, -86], [-9, -67], [-3, -50]]) p.ink(O(`${x + 5},${y - 1} ${x - 3},${y + 1} ${x - 10},${y + 5}`), 2.7, { a: 1, in: .01, b: .05, out: .9, c: ln });
  p.W = W0;
};

/* ---- close-up grip: right hand holding a phone, seen by the person holding it ---- */
S.grip = (p, c, w, h, screen, sleeve = ['#2b2f3d', '#090a10', '#f3eee6']) => {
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
  /* the thumb rises from its muscle and lies along the other edge */
  const T = Z('452,640 474,520 456,400 418,290 380,200 348,140 312,118 278,128 262,164 270,218 298,290 322,380 332,480 334,580 330,680 390,760'), o = O('440,664 470,560 468,450 440,350 404,254 374,184 344,134 310,116 276,130 262,166 272,224 300,296 324,384 334,484 336,590');
  p.soft(Z('300,560 306,390 262,270 236,170 262,110 300,220 340,400'), '#050308', .4, 16); p.stroke(o, 24, ln, 0); p.fill(T, p.lin(270, 160, 440, 460, k.lit, k.base, k.base)); p.clip(T, () => { p.soft(Z('440,100 386,170 424,280 452,400 452,540 430,680 400,800 560,800 560,100'), k.shade, .6, 14); p.glow(318, 280, 34, 120, k.hi, .4, -.3); });
  p.soft(Z('352,600 340,680 372,740 420,690 440,620'), k.base, 1, 16); for (const q of ['298,288 330,270 366,274', '306,310 336,294 372,298', '332,452 372,434 416,438']) p.ink(O(q), 6, { c: c.line2, al: .7 });
  const n = Z('276,150 296,130 322,134 344,162 352,194 332,214 304,214 284,190'); p.fill(n, p.lin(280, 138, 350, 214, '#d9a283', '#b1735a')); p.stroke(n, 4.5, c.line2, 1, .8); p.stroke(O('290,156 304,144 320,147'), 6, '#fff3e6', 0, .6); p.W = W0;
};
})();
