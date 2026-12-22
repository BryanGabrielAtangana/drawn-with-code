/* draw.js: curves, tapered ink lines, painted shading. Everything is drawn through these. */
(() => {
const S = window.Studio = window.Studio || { cast: {}, sets: {} };
const { sin, cos, PI, abs, min, max, hypot, floor } = Math;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rnd = n => { const x = sin(n * 127.1 + 3.7) * 43758.5453; return x - floor(x); };

/* points are written "x,y x,y! ..." where ! marks a sharp corner */
const parse = s => s.trim().split(/\s+/).map(q => { const k = q.endsWith('!'), [x, y] = q.replace('!', '').split(',').map(Number); return { x, y, k }; });
const smooth = (p, closed, per = 10) => {
  const n = p.length, o = [], G = i => closed ? p[(i + n) % n] : p[max(0, min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = G(i), c = G(i + 1), a = b.k ? b : G(i - 1), d = c.k ? c : G(i + 2);
    for (let j = 0; j < per; j++) {
      const t = j / per, u = t * t, v = u * t, f = (A, B, C, D) => .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * u + (3 * B - A - 3 * C + D) * v);
      o.push([f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y)]);
    }
  }
  if (!closed) o.push([p[n - 1].x, p[n - 1].y]);
  return o;
};
const O = s => smooth(parse(s), false), Z = s => smooth(parse(s), true);
const mix = (sets, w) => sets[0].map((_, i) => { let x = 0, y = 0; for (let k = 0; k < sets.length; k++) { x += sets[k][i][0] * w[k]; y += sets[k][i][1] * w[k]; } return [x, y]; });
const ell = (x, y, a, b = a, n = 36) => Array.from({ length: n }, (_, i) => [x + cos(i / n * 2 * PI) * a, y + sin(i / n * 2 * PI) * b]);
const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;
const same = p => p;

class Pen {
  constructor(g) { this.g = g; this.W = same; this.line = '#34130f'; }
  trace(p) { const g = this.g; g.beginPath(); for (let i = 0; i < p.length; i++) { const q = this.W(p[i]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } }
  fill(p, c, a = 1) { this.trace(p); const g = this.g; g.closePath(); g.globalAlpha = a; g.fillStyle = c; g.fill(); g.globalAlpha = 1; }
  lin(x0, y0, x1, y1, ...cs) { const a = this.W([x0, y0]), b = this.W([x1, y1]), q = this.g.createLinearGradient(a[0], a[1], b[0], b[1]); cs.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (cs.length - 1), c)); return q; }
  glow(x, y, rx, ry, c, a, rot = 0) { const g = this.g, [X, Y] = this.W([x, y]); g.save(); g.translate(X, Y); g.rotate(rot); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgba(c, a)); q.addColorStop(.45, rgba(c, a * .62)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  clip(p, fn) { const g = this.g; g.save(); this.trace(p); g.closePath(); g.clip(); fn(); g.restore(); }
  /* crisp shadow whose border glows warmer, like light through skin or cloth */
  shadow(p, c, edge, w = 8, a = 1) { const g = this.g; this.trace(p); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = edge; for (const [k, b] of [[2.4, .13], [1.5, .2], [.8, .34]]) { g.globalAlpha = b * a; g.lineWidth = w * k * 2; g.stroke(); } g.globalAlpha = a; g.fillStyle = c; g.fill(); g.globalAlpha = 1; }
  soft(p, c, a, w) { const g = this.g; this.trace(p); g.closePath(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = c; for (let i = 5; i >= 0; i--) { g.globalAlpha = a / 6; g.lineWidth = max(.01, w * i / 2.5); if (i) g.stroke(); g.fill(); } g.globalAlpha = 1; }
  stroke(p, w, c, closed, a = 1) { const g = this.g; this.trace(p); if (closed) g.closePath(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; }
  ink(p, w, o = {}) {
    const g = this.g, q = p.map(this.W), n = q.length; if (o.closed) q.push(q[0]); const m = q.length, L = [], R = [];
    for (let i = 0; i < m; i++) {
      const a = o.closed ? q[(i - 1 + n) % n] : q[max(0, i - 1)], b = o.closed ? q[(i + 1) % n] : q[min(m - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l;
      const t = i / (m - 1), k = o.closed ? .8 + .4 * (dx * -.35 + dy * .75) : max(o.a ?? .05, min(1, t / (o.in || .4))) ** .85 * max(o.b ?? .05, min(1, (1 - t) / (o.out || .4))) ** .85, h = max(.25, w * k / 2);
      L.push([q[i][0] - dy * h, q[i][1] + dx * h]); R.unshift([q[i][0] + dy * h, q[i][1] - dx * h]);
    }
    g.beginPath(); [...L, ...R].forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.globalAlpha = o.al || 1; g.fillStyle = o.c || this.line; g.fill(); g.globalAlpha = 1;
  }
}
/* two-bone joint solver: from a to c with bone lengths l1, l2; returns the elbow or knee and the reached end */
const ik = (a, c, l1, l2, side) => { let dx = c[0] - a[0], dy = c[1] - a[1], d = hypot(dx, dy) || 1; const D = min(d, (l1 + l2) * .998); dx /= d; dy /= d; const e = [a[0] + dx * D, a[1] + dy * D], k = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), h = l1 * Math.sqrt(1 - k * k); return [[a[0] + dx * l1 * k - dy * h * side, a[1] + dy * l1 * k + dx * h * side], e]; };
Object.assign(S, { lerp, clamp, sm, rnd, O, Z, mix, ell, rgba, same, Pen, ik });
})();
