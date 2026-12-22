/* James's mother: proud, warm, a little too close to the phone. Load after james and maya. */
(() => {
const S = window.Studio, { O, Z, ell, sm, lerp, rnd } = S, J = S.cast.james, M = S.cast.maya, K = '#140a10', T = ['#1f7f86', '#135860', '#0a3038'];
const wrap = Z('-118,-88! -142,-140 -136,-206 -84,-258 10,-280 108,-256 166,-190 172,-104 146,-30! 122,-48 98,-60 72,-98! 30,-120 -30,-128 -82,-116!'), band = Z('-124,-86! -138,-138 -60,-172 40,-168 128,-126 168,-70! 146,-24 120,-48 74,-98 30,-120 -30,-128 -82,-116!'),
  knotA = Z('-20,-250 -70,-318 -20,-352 40,-318 44,-262'), knotB = Z('20,-256 30,-330 96,-346 122,-300 76,-248'), knot = Z('-14,-280 20,-300 56,-284 52,-244 18,-232 -14,-246');
const leaf = (p, x, y, a, s, c) => { const u = Math.cos(a) * s, v = Math.sin(a) * s; p.fill(Z(`${x - u},${y - v}! ${x - v * .42},${y + u * .42} ${x + u},${y + v}! ${x + v * .42},${y - u * .42}`), c); };
const cloth = (p, x0, y0, x1, y1, n, k = 1) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(i * 3 + 1)), y = lerp(y0, y1, rnd(i * 5 + 2)), a = rnd(i * 7) * 6.3; leaf(p, x, y, a, 17 * k, '#f2a93b'); p.fill(ell(x + 20 * k * Math.cos(a + 1.6), y + 20 * k * Math.sin(a + 1.6), 5 * k), '#f7e3b2'); } };
const blouse = Z('8,228! -40,250 -76,296 -74,420 -66,560 -76,760! 60,772 202,760! 188,560 204,420 220,296 184,252 138,224! 118,300 72,344 28,304!'), sh = Z('150,240 164,400 152,560 160,770 250,770 246,300 200,240');
S.cast.mother = {
  ...J, name: 'Mum', colour: '#f7bd6a', voice: 'af_bella', height: .92, shape: { ...M.shape, face: '-106,-120 -120,-84 -121,-44 -113,-13 -119,20 -117,56 -104,94 -80,128 -54,149 -32,156 -6,152 38,130 80,96 104,60 112,20 116,-60 86,-140 -10,-150', faceL: '-114,-112 -121,-82 -121,-44 -113,-13 -119,20 -117,56 -104,94 -80,128 -54,149 -32,156 -6,152 38,130 80,96 104,60 111,34' },
  nose: .92, noseSoft: .4, handSize: .9, lashes: .8, lash: '#1c0c0e', skin: { ...J.skin, base: '#875038', lit: '#b0714a', hi: '#dca06c', low: '#784431' }, eye: { ...J.eye, size: .96, rest: .16 }, brow: { c: '#241214', thin: 4 }, lips: { top: 7, low: 9.5, dark: '#8a2f38', light: '#b8525a', hi: '#f0a8a0' },
  /* the lines of someone who has smiled a lot */
  beard(p) { for (const q of ['-92,54 -102,74 -98,98', '16,58 34,78 32,106', '84,16 96,24 104,36', '82,24 90,34 94,46']) p.ink(O(q), 2.6, { c: '#5a2a20', al: .55 }); p.glow(-96, 44, 20, 20, '#e0705a', .3); p.glow(30, 48, 34, 24, '#e0705a', .3); },
  hair: { cast: Z('-124,-104 -84,-96 -30,-106 32,-98 70,-76 88,-40 100,-10 120,20 120,-150 -60,-170'),
    front(p, c, h, F) { const a = F.face(8), b = F.flat(6); p.W = q => { const f = a(q), e = b(q), k = sm(-190, -110, q[1]) * sm(120, 60, q[0]); return [lerp(e[0], f[0], k), lerp(e[1], f[1], k)]; };
      for (const q of [knotA, knotB]) { p.fill(q, p.lin(0, -350, 60, -240, T[0], T[1])); p.clip(q, () => cloth(p, -70, -350, 120, -250, 14, .8)); p.ink(q, 4, { closed: 1, c: T[2] }); }
      p.fill(wrap, p.lin(-80, -270, 150, -30, '#2c98a0', T[0], T[1])); p.clip(wrap, () => { cloth(p, -140, -280, 170, -30, 46); p.glow(-50, -210, 90, 40, '#8fe0dc', .3); p.glow(150, -110, 50, 110, T[2], .6); for (const q of ['-130,-190 -40,-232 20,-262', '160,-150 100,-216 40,-256', '-134,-150 -20,-206 26,-250', '150,-60 120,-160 46,-244']) p.ink(O(q), 4, { c: T[2] }); });
      p.ink(wrap, 4.4, { closed: 1, c: T[2] }); p.fill(band, p.lin(-120, -160, 160, -40, '#f2a93b', '#d9822b')); p.clip(band, () => { for (let i = 0; i < 12; i++) p.stroke([[-140 + i * 28, -190], [-124 + i * 28, -20]], 5, '#a8481f', 0, .5); }); p.ink(band, 4, { closed: 1, c: K }); p.fill(knot, p.lin(-10, -300, 50, -232, '#2c98a0', T[1])); p.ink(knot, 4, { closed: 1, c: T[2] });
      p.W = F.flat(-16); p.stroke(ell(132, 66, 17, 20), 6, '#6a4210', 1); p.stroke(ell(132, 66, 17, 20), 3.6, '#ffd672', 1); } },
  outfit: { ...J.outfit, sleeve: ['#1f7f86', '#135860', T[2], '#e0904a'], sleeveFar: ['#196b72', '#0f4850', T[2]], cuff: ['#f2a93b', T[2]], arm: [100, 92, 80],
    torso(p, c, s, neck) { p.line = T[2]; p.fill(blouse, p.lin(-60, 240, 200, 760, '#2c98a0', T[0], T[1])); neck(); p.clip(blouse, () => { cloth(p, -80, 250, 220, 760, 60, 1.2); p.shadow(sh, T[1], '#e0904a', 8, .6); }); p.stroke(O('10,240 34,302 72,336 114,298 138,236'), 15, T[2]); p.stroke(O('10,240 34,302 72,336 114,298 138,236'), 9, '#f2a93b'); p.ink(blouse, 5, { closed: 1, c: T[2] }); p.stroke(O('24,262 50,300 76,308 102,292 124,254'), 3, '#ffd672'); p.fill(ell(76, 314, 8), '#ffd672'); } }
};
})();
