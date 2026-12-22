/* body.js: the jointed figure. Drawn facing left; the stage mirrors it to face right.
   Body space shares the head's units. The ground is at y = 1545 and the middle of the stance at x = 66. */
(() => {
const S = window.Studio, { O, Z, ell, ik, sm, lerp, clamp, same } = S, { sin, cos, PI, min, max, hypot, atan2 } = Math;
const GROUND = 1545, MID = 66, STRIDE = 150, SIT = 410, CYCLE = 545;

/* one bent limb: a → b → c with widths, a shadow on the side away from the light, and ink on both edges */
const path = (a, b, c, wd, n = 14) => {
  const pts = [], k = .34, p = [lerp(b[0], a[0], k), lerp(b[1], a[1], k)], q = [lerp(b[0], c[0], k), lerp(b[1], c[1], k)];
  for (let i = 0; i < n; i++) pts.push([lerp(a[0], p[0], i / n), lerp(a[1], p[1], i / n), lerp(wd[0], wd[1], i / n * .8)]);
  for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1], lerp(lerp(wd[0], wd[1], .8), lerp(wd[1], wd[2], .2), t)]); }
  for (let i = 0; i <= n; i++) pts.push([lerp(q[0], c[0], i / n), lerp(q[1], c[1], i / n), lerp(wd[1], wd[2], .2 + .8 * i / n)]);
  const L = [], R = [], M = []; pts.forEach((v, i) => { const A = pts[max(0, i - 1)], B = pts[min(pts.length - 1, i + 1)]; let dx = B[0] - A[0], dy = B[1] - A[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const h = v[2] / 2; L.push([v[0] - dy * h, v[1] + dx * h]); R.push([v[0] + dy * h, v[1] - dx * h]); M.push([v[0], v[1]]); });
  return { L, R, M };
};
const limb = (p, a, b, c, wd, col, o = {}) => {
  const { L, R, M } = path(a, b, c, wd), s = [...L, ...[...R].reverse()], dark = L.reduce((t, v, i) => t + v[0] - R[i][0], 0) > 0 ? L : R, sh = dark.map((v, i) => { const k = o.cap ? 1 - .88 * sm(0, 9, i) : .12; return [lerp(M[i][0], v[0], k), lerp(M[i][1], v[1], k)]; });
  let cap = []; if (o.cap) { const r = wd[0] / 2, t = atan2(R[0][1] - a[1], R[0][0] - a[0]), u = atan2(L[0][1] - a[1], L[0][0] - a[0]); let d = u - t; const back = atan2(a[1] - b[1], a[0] - b[0]); while (d < 0) d += 2 * PI; const mid = t + d / 2; if (cos(mid - back) < 0) d -= 2 * PI; for (let i = 1; i < 12; i++) cap.push([a[0] + cos(t + d * i / 12) * r, a[1] + sin(t + d * i / 12) * r]); s.push(...cap); }
  p.fill(s, col[0]); p.clip(s, () => { p.shadow([...dark, ...sh.reverse()], col[1], col[3] || col[1], 6); if (o.dim) p.fill(s, col[1], .55); });
  /* on a tight bend the inner edge folds over itself: keep only the part that is really the outline */
  const edge = E => { const k = E.filter(v => { for (let j = 0; j < M.length; j++) if (hypot(v[0] - M[j][0], v[1] - M[j][1]) < hypot(L[j][0] - M[j][0], L[j][1] - M[j][1]) * .93) return false; return true; }); return k.length > 12 ? k : E; }, eL = edge(L), eR = edge(R);
  const out = o.cap && (L[0][0] - R[0][0]) * o.cap > 0, lead = cap.length ? (out ? cap.slice(4) : [...cap].reverse().slice(4)) : [];
  p.ink(o.cap && out ? [...lead, ...eL] : o.cap ? eL.slice(9) : eL, o.w || 5, { in: .06, out: .06, a: o.cap ? .1 : .5, b: .7, c: col[2] }); p.ink(o.cap && !out ? [...lead, ...eR] : o.cap ? eR.slice(9) : eR, o.w || 5, { in: .06, out: .06, a: o.cap ? .1 : .5, b: .7, c: col[2] });
  if (o.end) p.ink([L[L.length - 1], R[R.length - 1]], 4, { a: .8, b: .8, c: col[2] });
  if (o.folds) { const i = 20, d = dark === L ? R : L; p.ink([d[i], M[i + 1]], 3.4, { a: .8, c: col[2] }); p.ink([d[i + 5], M[i + 7]], 3, { a: .8, c: col[2] }); }
  return { L, R };
};

/* hands: a palm and five fingers. Outlines first, then fills, so the hand reads as one shape. */
const HAND = {
  relaxed: [[-17, .10, 26, -.25, 20], [-6, .06, 30, -.28, 22], [6, .02, 29, -.3, 21], [17, -.02, 25, -.32, 18], [-22, .75, 20, .2, 17]],
  open: [[-19, .30, 28, .28, 23], [-7, .10, 32, .08, 26], [6, -.08, 31, -.08, 24], [18, -.30, 26, -.30, 20], [-24, 1.05, 23, .85, 21]],
  fist: [[-17, .1, 15, -2.6, 12], [-6, .06, 17, -2.6, 13], [6, 0, 17, -2.6, 13], [17, -.05, 15, -2.6, 12], [-22, .5, 20, -.9, 17]],
  thumb: [[-17, .1, 15, -2.6, 12], [-6, .06, 17, -2.6, 13], [6, 0, 17, -2.6, 13], [17, -.05, 15, -2.6, 12], [-22, 1.45, 24, 1.7, 22]]
};
const hand = (p, k, at, ang, pose, flip = 1, sc = 1) => {
  const r = (x, y) => { x *= flip * sc; y *= sc; return [at[0] + x * cos(ang) - y * sin(ang), at[1] + x * sin(ang) + y * cos(ang)]; }, F = HAND[pose].map(([x, a, l, b, m], i) => { const y = i === 4 ? 16 : 46, q = [x - sin(-a) * -l * -1, y + cos(a) * l]; q[0] = x - sin(a) * l; return [r(x, y), r(q[0], q[1]), r(q[0] - sin(b) * m, q[1] + cos(b) * m)]; });
  const palm = Z('-15,-14 -26,14 -26,44 -10,56 12,56 26,44 24,12 15,-14').map(q => r(q[0], q[1])), wd = i => (i === 4 ? 17 : 15.5) * sc;
  p.stroke(palm, 6, k.line, 1); F.forEach((f, i) => p.stroke(f, wd(i) + 6.5, k.line)); p.fill(palm, k.skin.base); F.forEach((f, i) => p.stroke(f, wd(i), k.skin.base)); 
  p.glow(...r(-6, 26), 24 * sc, 24 * sc, k.skin.hi, .35);
  for (const i of [0, 1, 2]) { const a = F[i], b = F[i + 1], m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; p.ink([m(a[0], b[0]), m(a[1], b[1])], 2.6, { in: .5, b: .8, c: k.line2 }); }
};

/* gestures give a target for one hand. t is time since the gesture started. */
const REST = { near: { p: [214, 668], a: .1, pose: 'relaxed' }, far: { p: [-78, 662], a: .12, pose: 'relaxed' } };
const GEST = {
  wave: t => ({ near: { p: [300 + 16 * sin(t * 11), 128], a: PI + .28 * sin(t * 11), pose: 'open', el: 1 } }),
  farewell: t => ({ near: { p: [310 + 22 * sin(t * 9.5), 40], a: PI + .32 * sin(t * 9.5), pose: 'open', el: 1 } }),
  back: t => ({ near: { p: [292 + 8 * sin(t * 7), 404 - 5 * sin(t * 7)], a: PI - .15, pose: 'thumb', flip: -1, el: 1 } }),
  table: t => ({ near: { p: [62, 498], a: PI * .56, pose: 'relaxed', flip: -1 }, far: { p: [-214, 500], a: PI * .56, pose: 'relaxed', flip: -1, front: 1 } }),
  offer: t => ({ far: { p: [-236, 452 + 9 * sin(t * 5)], a: PI * .62, pose: 'open', flip: -1 } }),
  both: t => ({ far: { p: [-232, 430 + 10 * sin(t * 6)], a: PI * .68, pose: 'open', flip: -1 }, near: { p: [96, 500 + 8 * sin(t * 6 + .6)], a: PI * .62, pose: 'open', flip: -1 } }),
  chest: () => ({ near: { p: [66, 428], a: PI * .62, pose: 'relaxed', flip: -1 } }),
  watch: () => ({ far: { p: [104, 470], a: -PI * .54, pose: 'fist', front: 1, watch: 1, el: 1 } }),
  thumbsup: t => ({ far: { p: [-214, 408 + 7 * sin(t * 6)], a: PI * .5, pose: 'thumb', flip: 1 } })
};
const foot = u => { u = ((u % 1) + 1) % 1; if (u < .55) { const k = u / .55; return { x: lerp(-STRIDE, STRIDE, k), y: 0, r: k < .14 ? .3 * (1 - k / .14) : -.5 * sm(.72, 1, k) }; } const k = (u - .55) / .45; return { x: lerp(STRIDE, -STRIDE, k * k * (3 - 2 * k)), y: -78 * sin(PI * k) ** 1.1, r: lerp(-.5, .3, sm(0, .8, k)) }; };

S.body = {
  GROUND, MID, SIT, CYCLE, GEST,
  draw(p, c, sh, st) {
    const g = p.g, w = st.walk, ph = st.phase, bob = w * (-10 - 12 * cos(ph * 4 * PI + .5)) + st.breath * 2, lean = st.lean - w * .035;
    /* torso bends about the hips */
    const HX = MID, HY = 700, tw = ([x, y]) => { const k = lean * clamp((HY - y) / 420, 0, 1.25), dx = x - HX, dy = y - HY; return [HX + dx * cos(k) - dy * sin(k), HY + dx * sin(k) + dy * cos(k) + bob - (y < 460 ? st.breath * 2.5 : 0)]; };
    const nk = tw([72, 214]), hr = st.head.roll + lean * .6, hc = cos(hr), hs = sin(hr), place = ([x, y]) => { const dx = x - 72, dy = y - 190; return [nk[0] + dx * hc - dy * hs, nk[1] + 14 + dx * hs + dy * hc]; };
    const F = S.head.mapper(st.head, place);
    /* arms */
    const sw = sin(ph * 2 * PI), arm = side => { const near = side === 'near', s = tw(near ? [186, 296] : [-40, 292]), R0 = REST[side], sg = near ? 1 : -1; let P = [R0.p[0] + w * (sg * sw * 120), R0.p[1] - w * (18 + 30 * Math.abs(sw))], A = R0.a + w * sg * sw * -.45, m = { pose: R0.pose, flip: 1 };
      P = tw(P); let live = 0, el = 0; for (const q of st.gest) { const G = GEST[q.name](q.t)[side]; if (!G || q.k <= 0) continue; const T = tw(G.p), k = q.k; P = [lerp(P[0], T[0], k) + (near ? 60 : -70) * sin(PI * k) * .5, lerp(P[1], T[1], k)]; let d = G.a - A; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; if (near && d < 0 && G.a > 2) d += 2 * PI * 0; A += d * k; if (k > .45) m = G; live = k; el = lerp(el, G.el ? 1 : 0, k); }
      const [e1, h] = ik(s, P, 204, 200, -1), [e2] = ik(s, P, 204, 200, 1), e = [lerp(e1[0], e2[0], el), lerp(e1[1], e2[1], el)]; return { s, e, h, A, m, near, live }; };
    const near = arm('near'), far = arm('far');
    const drawArm = a => { const o = c.outfit, col = a.near ? o.sleeve : o.sleeveFar, dx = a.h[0] - a.e[0], dy = a.h[1] - a.e[1], cu = [lerp(a.e[0], a.h[0], .9), lerp(a.e[1], a.h[1], .9)];
      hand(p, c, a.h, a.A, a.m.pose, a.m.flip || 1, c.handSize || 1);
      if (a.m.watch) { const w0 = [lerp(a.e[0], a.h[0], .97), lerp(a.e[1], a.h[1], .97)], l = hypot(dx, dy), n = [-dy / l, dx / l]; p.stroke([[w0[0] - n[0] * 19, w0[1] - n[1] * 19], [w0[0] + n[0] * 19, w0[1] + n[1] * 19]], 14, '#3a1d18'); p.fill(ell(w0[0], w0[1], 15), '#f0c05a'); p.fill(ell(w0[0], w0[1], 11), '#fffdf2'); p.ink(ell(w0[0], w0[1], 15), 2.6, { closed: 1 }); }
      limb(p, a.s, a.e, cu, [o.arm[0], o.arm[1], o.arm[2]], col, { folds: a.live < .3, end: 1, cap: a.near ? 1 : -1 });
      const q = path(a.s, a.e, cu, [o.arm[0], o.arm[1], o.arm[2]]), n = q.L.length - 1; if (o.cuff) { const i = n - 4; const s = [q.L[i], q.L[n], q.R[n], q.R[i]]; p.fill(s, o.cuff[0]); p.stroke(s, 3.4, o.cuff[1], 1); } };
    /* legs */
    const leg = nr => { const f = foot(ph + (nr ? 0 : .5)), sx = nr ? 112 : 18, hip = [nr ? 104 : 32, 702 + bob], fx = lerp(sx, MID + (nr ? 12 : -8) + f.x, w), fy = lerp(0, f.y, w), r = f.r * w, an = [fx, GROUND - 52 + fy - max(0, -r) * 60], [k, e] = st.sit ? ik(hip, [hip[0] - 285 + (nr ? 0 : 26), GROUND - 52 - SIT], 300, 386, 1) : ik(hip, an, 398, 397, 1), o = c.outfit; return () => {
      const col = nr ? o.leg : o.legFar, bt = o.boot; S.shoe(p, c, e, r, nr); limb(p, hip, k, [e[0], e[1] + (bt ? -120 : -2)].map((v, i) => bt ? lerp(k[i], e[i], .72) : v), o.legW, col, { end: 1 }); if (bt) limb(p, [lerp(k[0], e[0], .62), lerp(k[1], e[1], .62)], [lerp(k[0], e[0], .8), lerp(k[1], e[1], .8)], [e[0], e[1] + 6], [o.legW[1] + 6, o.legW[2] + 10, o.legW[2] + 4], nr ? o.boot : o.bootFar, {}); }; };
    g.save(); g.translate(-MID, -GROUND + (st.sit ? SIT : 0)); p.W = same;
    if (!far.m.front) drawArm(far); S.head.back(p, c, st.head, F); p.W = same; leg(0)(); leg(1)();
    const tk = Object.assign({}, st, { sway: st.sway + w * sw * .5 }); p.W = tw; c.outfit.torso(p, c, tk, () => { S.head.neck(p, c, sh, tw); p.W = tw; });
    S.head.front(p, c, st.head, F, sh); p.W = tw; if (c.outfit.over) c.outfit.over(p, c, tk); p.W = same; p.line = c.line; if (far.m.front) drawArm(far); drawArm(near); g.restore();
  }
};
S.shoe = (p, c, a, r, near) => { const o = c.outfit, R = s => Z(s).map(([x, y]) => [a[0] + x * cos(r) - y * sin(r), a[1] + x * sin(r) + y * cos(r)]), up = R('34,-28 42,10 44,40! -122,40! -130,16 -100,-4 -56,-12 -32,-30'), so = R('46,34! 46,52! -128,52! -136,38 -126,34!'); p.fill(up, near ? o.shoe[0] : o.shoe[1]); p.clip(up, () => p.shadow(R('-20,6 40,-10 50,60 -120,60 -60,30'), o.shoe[1], o.shoe[1], 4)); p.ink(up, 4.6, { closed: 1, c: o.shoe[3] }); p.fill(so, o.shoe[2]); p.ink(so, 4, { closed: 1, c: o.shoe[3] }); };
S.limb = limb;
})();
