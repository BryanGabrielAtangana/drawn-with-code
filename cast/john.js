/* John: very short coiled hair, gold glasses, blue jacket, red scarf. Friendly and quick to smile. */
(() => {
const S = window.Studio, { O, Z, sm, rnd, lerp } = S, { sin, cos, abs, exp, hypot } = Math;
const H = Z('-113,-112! -114,-140 -94,-174 -54,-197 -4,-207 54,-199 106,-172 139,-124 148,-70 143,-26! 134,-44 116,-46 105,-32 101,-14 98,0! 87,-3! 88,-26 80,-52 71,-64! 66,-108! 20,-114 -44,-113 -88,-107');
const inside = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) k = !k; } return k; };
const co = []; for (let j = 0; j < 27; j++) for (let i = 0; i < 44; i++) { const x = -130 + i * 6.6 + (j & 1) * 3.3 + (rnd(i * 31 + j) - .5) * 5, y = -222 + j * 8 + (rnd(i * 17 + j * 7) - .5) * 5; if (inside(H, x, y) && inside(H, x, y - 4)) co.push({ x, y, a: rnd(i + j * 50) * 6.3, r: 2.3 + rnd(i * 3 + j) * 1.7, f: sm(-104, -28, y) * sm(56, 84, x), l: exp(-(((x + 40 + (y + 160) * .5) / 60) ** 2) - (((y + 162) / 21) ** 2)) }); }
const bump = H.map((p, i) => { const n = hypot(p[0] - 10, p[1] + 70) || 1, k = p[1] < -125 ? rnd(i) * 1.9 + sin(i * 2.1) : 0; return [p[0] + (p[0] - 10) / n * k, p[1] + (p[1] + 70) / n * k]; });
const SETS = [[c => c.f < .3, 1.3, '#0e070a', .75, .9, 1.2], [c => c.f >= .3, 1.2, '#170b0d', .6, 0, 0], [c => c.f < .3 && c.l < .18, 1.05, '#5a434e', .55, 0, 0], [c => c.l >= .18 && c.l < .5, 1.25, '#93707c', .75, 0, 0], [c => c.l >= .5, 1.5, '#c9a2ac', .9, 0, 0]].map(s => [co.filter(s[0]), ...s.slice(1)]);
const nape = Z('104,-50 140,-60 148,-56 147,-10 141,24 132,46 118,50');
const J = ['#2f7f9e', '#1d5673', '#0f2f45', '#5b6fb0'], JL = '#0f2f45';
const jacket = Z('14,226! -30,244 -62,284 -62,420 -54,560 -62,716! 60,732 182,716! 176,560 192,420 206,290 178,250 134,222! 70,300!'), tee = Z('4,240! 60,300 128,232! 118,420 96,720! 20,720! 14,420'), side = Z('150,240 158,400 146,560 154,740 220,740 230,300 190,240'), hood = Z('126,196 158,190 196,220 206,262 170,290 118,284 96,262');
S.cast.john = {
  name: 'John', colour: '#7fd0e8', voice: 'am_puck', height: 1, line: '#34130f', line2: '#4a1c15', glasses: true,
  skin: { base: '#96593a', lit: '#bd7c50', hi: '#e3a574', low: '#87492f', shade: '#64322a', deep: '#43201f', edge: '#a53c1e', blush: '#b8402c', cool: '#6b5a86' },
  eye: { iris: ['#2c0d0a', '#5c2010', '#b3581b', '#f7b54a'], glow: '#ffe09a' }, brow: { c: '#22110f' }, lips: { top: 7, low: 9, dark: '#6e2f27', light: '#a4583f', hi: '#f3b894' },
  hair: {
    cast: Z('-124,-124 -112,-108 -70,-104 -10,-107 44,-104 70,-98 78,-66 84,-44 96,-30 120,-60 80,-150 -60,-160'),
    nape(p, c, h, F) { p.W = F.flat(-22); p.fill(nape, '#2a1a20'); },
    front(p, c, h, F) {
      const a = F.face(4), b = F.flat(4), g = p.g; p.W = q => { const f = a(q), e = b(q), k = sm(-150, -112, q[1]) * sm(110, 60, q[0]); return [lerp(e[0], f[0], k), lerp(e[1], f[1], k)]; };
      p.fill(bump, p.lin(-60, -200, 120, 0, '#3a2730', '#1d1218', [.72, '#1f1318'], [1, '#4a2a22'])); p.clip(bump, () => { p.glow(-40, -162, 86, 32, '#8b6a86', .42); p.glow(118, -20, 34, 60, c.skin.shade, .7); p.glow(148, -90, 18, 70, '#5f7fae', .4); });
      for (const [set, w, col, al, dx, dy] of SETS) { g.beginPath(); for (const q of set) for (let i = 0; i < 5; i++) { const t = q.a + i * .95, v = p.W([q.x + cos(t) * q.r + dx, q.y + sin(t) * q.r + dy]); i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); } g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = col; g.globalAlpha = al; g.stroke(); g.globalAlpha = 1; }
      p.ink(bump, 3.4, { closed: 1, c: '#150a0c' });
    }
  },
  outfit: {
    sleeve: J, sleeveFar: ['#256782', '#174861', JL], arm: [86, 74, 62], cuff: ['#1d5673', JL], leg: ['#4b4a5e', '#302f44', '#17162a', '#6a4a6a'], legFar: ['#3b3a4e', '#28273a', '#17162a'], legW: [116, 92, 74], shoe: ['#fbf6ee', '#c9c4d6', '#f0573f', '#2b2238'],
    torso(p, c, st, neck) {
      p.line = JL; p.fill(hood, '#256782'); p.ink(hood, 4.4, { closed: 1 }); p.fill(jacket, p.lin(-60, 240, 200, 720, '#3a93b3', J[0], '#276e8b')); p.fill(tee, p.lin(0, 240, 80, 700, '#fffdf6', '#e9e6f0')); p.clip(tee, () => p.shadow(Z('0,230 40,330 120,330 150,240 140,740 84,740 96,480 70,380 10,340'), '#b9bbdd', '#d8b6c9', 6)); neck(); p.line = JL;
      p.clip(jacket, () => { p.shadow(side, J[1], J[3], 7, .95); });
      p.ink(O('8,240 20,420 26,718'), 5); p.ink(O('130,226 120,420 100,724'), 5); p.stroke(O('16,250 28,420 34,712'), 2.4, '#9fd3e4', 0, .8); p.ink(jacket, 5, { closed: 1 }); p.ink(O('-58,690 60,706 178,690'), 3); p.ink(O('150,560 164,600 158,640'), 3.4); p.ink(O('-46,560 -20,580 -16,630'), 3.2);
    },
    over(p, c, st) {
      const R = '#4c0a14', s = st.sway * 16, a = Z(`40,300 26,350 ${10 + s},410 ${-6 + s},440! ${34 + s},452 60,380 62,310`), b = Z(`54,304 66,360 ${80 + s},420 ${92 + s},446! ${50 + s},456 42,370 46,310`), w = Z('-18,214 6,250 44,280 84,278 122,250 144,204 156,232 140,276 94,314 38,316 -8,284 -30,240'), k = Z('28,282 54,274 76,286 74,312 52,324 30,312');
      for (const q of [a, b]) { p.fill(q, p.lin(40, 300, 60, 450, '#c4212b', '#f0493c')); p.ink(q, 3.6, { closed: 1, c: R }); } p.fill(w, p.lin(-30, 214, 150, 310, '#f4513f', '#df2f32', '#c0202f')); p.clip(w, () => p.shadow(Z('38,302 90,294 130,260 148,220 162,232 140,280 94,316 38,320'), '#97142a', '#ff5a3a', 5)); p.ink(w, 3.8, { closed: 1, c: R }); p.ink(O('0,250 28,280 44,288'), 2.4, { c: R }); p.ink(O('134,246 104,278 76,288'), 2.4, { c: R }); p.fill(k, p.lin(36, 276, 66, 324, '#fb6550', '#c0202f')); p.ink(k, 3.4, { closed: 1, c: R });
    }
  }
};
})();
