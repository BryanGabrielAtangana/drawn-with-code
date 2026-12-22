/* James, 19: worship leader and student. Always tidy, easy smile. When the door closes, the smile goes. */
(() => {
const S = window.Studio, { O, Z, sm, rnd, lerp, ell } = S, { sin, cos, PI } = Math;
const K = '#120a0d', H1 = '#2b1b1f', H2 = '#4a3034', H3 = '#8a6468';
/* faded sides, short twists on top */
const side = Z('-112,-108! -116,-136 -98,-166 -58,-186 -4,-194 54,-188 104,-164 136,-122 146,-70 142,-26! 134,-44 116,-46 105,-32 101,-14 98,0! 87,-3! 88,-26 80,-54 71,-68! 66,-108! 20,-113 -44,-112 -88,-107');
const nape = Z('104,-50 140,-60 146,-56 145,-10 140,22 131,44 118,48');
const tw = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) { const u = (i + (r % 2) * .5) / 11.5, x = lerp(-100, 112 - r * 3, u), top = -196 + 34 * ((x - 4) / 108) ** 2, y = lerp(top + 2, -118 - 8 * sin(u * PI), r / 4.6), j = rnd(i * 7 + r * 31), a = lerp(-2.25, -.75, u) + (j - .5) * .6 + (r > 2 ? (u < .75 ? 3.5 - u : .4) : 0), l = 27 + j * 13; tw.push({ x, y, a: r > 3 ? lerp(2.3, 1.5, u) + (j - .5) * .5 : a, l: r > 3 ? 22 + j * 9 : l, r }); }
tw.sort((a, b) => a.r - b.r);
const N = ['#2f4468', '#1c2b49', '#0e172b', '#5a5f9e'], L = '#0e172b';
const knit = Z('12,226! -32,246 -64,286 -62,420 -54,560 -60,688! -48,722 176,722 186,688! 178,560 192,420 206,290 178,250 134,222! 70,276!'), dark = Z('150,240 158,400 146,560 154,740 220,740 230,300 190,240'), rib = Z('-60,682! -52,728! 180,728! 187,682! 62,696'), colF = Z('10,216 -16,234 -4,286 44,304! 58,272 30,250'), colN = Z('134,210 156,228 142,284 82,306! 62,272 104,250'), crew = Z('-8,262 36,304 74,312 118,298 152,258 158,276 122,316 74,330 30,320 -14,280');
S.cast.james = {
  name: 'James', colour: '#9db8f2', voice: 'am_liam', height: 1.0, line: '#2c110f', line2: '#421a15',
  shape: { face: '-105,-120 -118,-84 -119,-44 -110,-13 -116,20 -113,54 -101,92 -78,128 -53,151 -30,160 -5,155 37,133 78,100 101,64 110,22 116,-60 86,-140 -10,-150', faceL: '-112,-112 -120,-82 -119,-44 -110,-13 -116,20 -113,54 -101,92 -78,128 -53,151 -30,160 -5,155 37,133 78,100 101,64 109,36' },
  skin: { base: '#7c4730', lit: '#a5683f', hi: '#d2925f', low: '#6e3c29', shade: '#50271f', deep: '#351717', edge: '#96361c', blush: '#a53a2a', cool: '#5c5390' },
  eye: { iris: ['#1c0907', '#3f170e', '#7d3d1b', '#d08a3e'], glow: '#f3c27a', size: .98, rest: .13 }, brow: { c: '#170b0c' }, lips: { top: 8, low: 10, dark: '#5c2822', light: '#964d3c', hi: '#e4a083' },
  hair: {
    cast: Z('-124,-124 -112,-100 -84,-96 -50,-102 -10,-98 34,-101 66,-94 78,-62 84,-42 96,-30 120,-60 80,-150 -60,-160'),
    nape(p, c, h, F) { p.W = F.flat(-22); p.fill(nape, '#241519'); },
    front(p, c, h, F) {
      const a = F.face(6), b = F.flat(4); p.W = q => { const f = a(q), e = b(q), k = sm(-150, -112, q[1]) * sm(110, 60, q[0]); return [lerp(e[0], f[0], k), lerp(e[1], f[1], k)]; };
      p.fill(side, p.lin(60, -150, 124, 0, K, K, '#2a181a', c.skin.shade)); p.clip(side, () => { for (let i = 0; i < 330; i++) { const x = 66 + rnd(i) * 84, y = -130 + rnd(i + 900) * 130; p.fill(ell(x, y, 1.1, 1.1, 6), '#0c0608', .55); } p.glow(148, -80, 16, 70, '#5f7fae', .35); }); p.ink(side, 3.2, { closed: 1, c: K });
      for (const t of tw) { const e = [t.x + cos(t.a) * t.l, t.y + sin(t.a) * t.l], m = [t.x + cos(t.a + .28) * t.l * .55, t.y + sin(t.a + .28) * t.l * .55], q = [[t.x, t.y], m, e], lit = Math.exp(-(((t.x + 30) / 62) ** 2)) * (t.r < 3 ? 1 : .35); p.stroke(q, 17, K); p.stroke(q, 12.5, H1); p.stroke(q.map(v => [v[0] - 2, v[1] - 1.8]), 5, lit > .4 ? H2 : '#38242a', 0, .9);
        for (let i = 1; i < 4; i++) { const u = i / 4, x = lerp(t.x, e[0], u), y = lerp(t.y, e[1], u), n = t.a + 1.1; p.stroke([[x - cos(n) * 5, y - sin(n) * 5], [x + cos(n) * 5, y + sin(n) * 5]], 1.7, K, 0, .8); if (lit > .3) p.stroke([[x - cos(n) * 4 - 1.5, y - sin(n) * 4 - 1.5], [x, y - 1.5]], 1.7, H3, 0, lit * .9); } }
    }
  },
  outfit: {
    sleeve: N, sleeveFar: ['#263858', '#17243f', L], arm: [86, 74, 60], cuff: ['#f4f1f6', L], leg: ['#8d8578', '#665f58', '#2b2624', '#a07a6a'], legFar: ['#776f64', '#57514b', '#2b2624'], legW: [112, 88, 70], shoe: ['#fbf8f2', '#cbc7d8', '#e4e0ea', '#262033'],
    torso(p, c, s, neck) {
      p.line = L; p.fill(knit, p.lin(-60, 240, 200, 720, '#3d5680', N[0], '#253757')); neck(); p.line = L; p.clip(knit, () => { p.shadow(dark, N[1], N[3], 8, .95); for (let y = 360; y < 690; y += 44) p.stroke(O(`-60,${y} 60,${y + 8} 190,${y - 2}`), 1.6, '#182541', 0, .35); });
      p.fill(crew, '#22335a'); p.ink(crew, 3.4, { closed: 1 }); for (const q of [colF, colN]) { p.fill(q, p.lin(0, 210, 60, 310, '#ffffff', '#dcdcec')); p.ink(q, 3.8, { closed: 1, c: '#3a3a5c' }); } p.fill(rib, '#22335a'); for (let x = -48; x < 184; x += 12) p.stroke([[x, 694], [x + 1, 724]], 2, L, 0, .5); p.ink(rib, 3.4, { closed: 1 });
      p.ink(knit, 5, { closed: 1 }); p.ink(O('150,540 164,586 156,636'), 3.4); p.ink(O('-46,548 -20,574 -16,626'), 3.2);
    }
  }
};
/* Sunday, on stage: spotless white overshirt, black tee, black trousers. What everyone sees. */
const W = ['#f3eee6', '#c9c1cf', '#4a4258', '#f0b878'], WL = '#3a3348';
const shirt = Z('12,226! -32,246 -64,286 -64,420 -58,560 -66,752! -10,768 34,758! 30,560 24,420 14,300!'), shirtN = Z('134,222! 178,250 208,290 194,420 180,560 190,752! 140,770 92,758! 96,560 104,420 122,296!'), tee = Z('4,240! 66,300 132,232! 134,420 112,742! 14,742! 10,420'), dk = Z('152,240 162,400 150,560 158,770 232,770 234,300 190,240'), dk2 = Z('-2,280 6,420 14,560 18,770 60,770 40,420 20,280'), lF = Z('10,214 -20,236 -14,292 34,346! 44,300 26,256'), lN = Z('136,210 164,232 154,294 104,350! 96,302 114,258'), pk = Z('126,398! 172,392! 170,452 149,466 127,456!');
S.cast.james.outfits = { stage: {
  sleeve: W, sleeveFar: ['#ddd6d6', '#b3aabd', WL], arm: [90, 78, 64], cuff: ['#fffaf0', WL], leg: ['#34313f', '#201d2a', '#0c0a12', '#7a5a4a'], legFar: ['#282531', '#191620', '#0c0a12'], legW: [110, 84, 66], shoe: ['#fbf8f2', '#cbc7d8', '#e4e0ea', '#262033'],
  torso(p, c, s, neck) {
    p.line = '#0c0a12'; p.fill(tee, p.lin(0, 240, 60, 740, '#2f2b3a', '#1b1824')); neck(); p.line = '#0c0a12'; p.fill(Z('10,254! 30,292 68,312 108,290 130,244! 126,300 72,336 20,304'), '#24202e'); p.ink(O('12,256 34,292 68,308 104,288 128,246'), 3.4, { c: '#0c0a12' }); p.ink(O('20,304 72,336 126,300'), 2, { c: '#0c0a12', al: .6 }); p.stroke(O('58,360 66,480 56,620'), 3, '#4c475c', 0, .5);
    for (const [q, d] of [[shirt, dk2], [shirtN, dk]]) { p.fill(q, p.lin(-60, 240, 200, 740, '#fffaf0', W[0], '#e2dadb')); p.clip(q, () => p.shadow(d, W[1], W[3], 8, .85)); p.ink(q, 4.6, { closed: 1, c: WL }); }
    p.ink(O('0,310 10,430 16,560 20,752'), 2.4, { c: WL, al: .5 }); p.ink(O('136,310 118,430 110,560 106,754'), 2.4, { c: WL, al: .5 }); for (const y of [410, 500, 590, 680]) { p.fill(ell(112 - (y - 410) * .03, y, 6), '#b9a78c'); p.ink(ell(112 - (y - 410) * .03, y, 6), 1.8, { closed: 1, c: WL }); }
    p.fill(pk, '#f3eee6', .8); p.ink(pk, 2.8, { closed: 1, c: WL }); p.ink(O('127,414 172,408'), 2, { c: WL }); p.ink(O('-46,548 -22,574 -18,626'), 2.8, { c: WL }); p.ink(O('160,560 172,600 166,644'), 2.8, { c: WL });
    for (const q of [lF, lN]) { p.fill(q, p.lin(0, 210, 70, 340, '#ffffff', '#ded6de')); p.ink(q, 3.8, { closed: 1, c: WL }); }
  }
} };
/* Sunday evening: a dark coat over the white. The shine is covered. */
const D = ['#2b2f3d', '#1a1d28', '#090a10', '#6a6a86'], DL = '#090a10', st = S.cast.james.outfits.stage;
const cL = Z('0,222! -40,246 -74,288 -76,420 -70,560 -82,770! -40,792 8,786! 14,560 6,420 -4,310!'), cR = Z('142,220! 186,250 218,292 204,420 192,560 208,770! 170,792 118,786! 122,560 130,420 140,310!'), dF = Z('-30,280 -40,420 -30,560 -34,790 14,790 14,560 6,420 0,300'), dN = Z('160,240 170,400 160,560 168,790 240,790 240,300 200,240'), pF = Z('4,214 -36,238 -46,322 -30,340! -34,362! 14,440! 16,340 10,268'), pN = Z('138,210 180,236 190,322 170,340! 172,362! 122,444! 120,340 130,262');
S.cast.james.outfits.coat = { ...st, sleeve: D, sleeveFar: ['#232633', '#151720', DL], arm: [98, 86, 74], cuff: ['#f3eee6', DL],
  torso(p, c, s, neck) { st.torso(p, c, s, neck); for (const [q, d] of [[cL, dF], [cR, dN]]) { p.fill(q, p.lin(-70, 240, 210, 780, '#3b4053', D[0], '#22252f')); p.clip(q, () => p.shadow(d, D[1], D[3], 8, .85)); p.ink(q, 5, { closed: 1, c: DL }); } for (const q of [pF, pN]) { p.fill(q, p.lin(0, 210, 60, 440, '#434960', '#2a2e3c')); p.ink(q, 4, { closed: 1, c: DL }); } for (const y of [500, 600, 700]) { p.fill(ell(142, y, 9), '#11131b'); p.stroke(ell(142, y, 9), 2, '#5a5f78', 1); } p.ink(O('150,620 176,612 196,616'), 3.6, { c: DL }); p.ink(O('-66,620 -44,614 -16,622'), 3.4, { c: DL }); }
};
})();
