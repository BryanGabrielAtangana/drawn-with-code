/* The Sunday band: background people. All in dark clothes, so the white on James is the only white on stage.
   Load after john, james, david and maya: it borrows their faces' building blocks, never their looks. */
(() => {
const S = window.Studio, { O, Z, sm, rnd, lerp, ell } = S, { sin, cos, PI } = Math, C = S.cast;
const K = '#120a10';
const blend = (p, F, l = 6) => { const a = F.face(l), b = F.flat(4); p.W = q => { const f = a(q), e = b(q), k = sm(-160, -115, q[1]) * sm(120, 70, q[0]); return [lerp(e[0], f[0], k), lerp(e[1], f[1], k)]; }; };
const line = Z('-108,-100! -120,-140 -100,-182 -50,-206 6,-212 66,-202 118,-168 144,-114 148,-52 140,0! 130,-40 116,-46 106,-28 101,-6 97,16! 88,14! 88,-22 82,-58 70,-96! 30,-122 -24,-132 -74,-124!'),
  hc = Z('-124,-108 -100,-104 -70,-112 -24,-117 30,-107 64,-84 80,-50 86,-20 96,14 120,20 120,-150 -60,-170'), nape = Z('104,-50 140,-60 148,-54 148,-6 143,30 133,52 120,50');
const curls = []; for (let i = 0; i < 230; i++) { const a = rnd(i) * 2 * PI, r = Math.sqrt(rnd(i + 300)); curls.push([14 + cos(a) * r * 172, -120 + sin(a) * r * 150, rnd(i + 700)]); }
const puff = Array.from({ length: 34 }, (_, i) => { const a = PI * .86 + i / 33 * PI * 1.32; return [16 + cos(a) * 178, -112 + sin(a) * 158, 34 + rnd(i) * 10]; });
const HAIR = {
  afro: { cast: hc, back(p, c, h, F) { p.W = F.flat(-20); for (const q of puff) p.fill(ell(q[0], q[1], q[2] + 4), K); p.fill(ell(16, -110, 184, 164), '#24161b'); for (const q of puff) p.fill(ell(q[0], q[1], q[2]), '#24161b'); p.fill(Z('90,-60 190,-60 186,40 140,80 96,60'), '#24161b'); },
    front(p, c, h, F) { blend(p, F); p.fill(Z('-116,-98! -150,-150 -120,-226 -40,-262 60,-262 150,-214 186,-120 172,-20 140,20! 130,-40 116,-46 106,-28 101,-6 97,16! 88,14! 88,-22 82,-58 70,-94! 30,-116 -24,-126 -74,-120!'), p.lin(-80, -240, 140, 0, '#4a2f33', '#2a1a1f', '#1d1217')); for (const [x, y, r] of curls) if (y < -128 || x > 104) p.ink(O(`${x - 9},${y} ${x},${y - 9} ${x + 9},${y} ${x + 3},${y + 7}`), 2.4, { c: r > .7 ? '#7a5658' : '#120a10', al: .75 }); } },
  bun: { cast: hc, back(p, c, h, F) { p.W = F.flat(-16); const b = ell(96, -226, 66, 60); p.fill(b, '#3a231c'); p.ink(b, 4, { closed: 1, c: K }); for (const q of ['50,-240 96,-270 140,-240', '46,-214 96,-244 148,-214', '60,-190 100,-214 140,-190']) p.ink(O(q), 2.8, { c: '#6e4632' }); p.W = F.flat(-22); p.fill(nape, '#2c1a16'); },
    front(p, c, h, F) { blend(p, F); p.fill(line, p.lin(-60, -200, 130, 0, '#5a3828', '#3c241c', '#281713')); for (const q of ['-86,-124 -40,-176 50,-206', '-40,-130 10,-170 80,-194', '20,-122 60,-154 104,-176', '74,-90 96,-120 122,-150', '96,-30 116,-80 130,-128']) p.ink(O(q), 2.8, { c: '#8a5a40', al: .8 }); p.ink(line, 4, { closed: 1, c: K }); } },
  braids: { cast: hc, back(p, c, h, F) { const f = F.flat(-24); p.W = q => { const k = sm(-20, 380, q[1]); return f([q[0] + k * k * 8 * sin(h.time * 1.6 + q[1] * .01), q[1]]); }; for (let i = 0; i < 9; i++) { const x = 62 + i * 15, e = 330 + rnd(i) * 40, q = O(`${x},-80 ${x + 8 + i * 2},100 ${x + 6 + i * 3},${e}`); p.stroke(q, 21, K); p.stroke(q, 15, i % 2 ? '#2e1b20' : '#3a2227'); for (let y = -40; y < e; y += 17) p.stroke([[x - 2 + (y + 80) * .03, y], [x + 12 + (y + 80) * .03, y + 7]], 2, K, 0, .7); p.fill(ell(x + 6 + i * 3, e, 9, 11), i % 3 ? '#c79a4a' : '#e8d8b0'); } },
    front(p, c, h, F) { blend(p, F); p.fill(line, p.lin(-60, -200, 130, 0, '#3a2328', '#281820', '#1a1015')); for (let i = 0; i < 9; i++) { const x = -88 + i * 20; p.ink(O(`${x},${-126 + (i > 5 ? (i - 5) * 9 : 0)} ${x + 26},-168 ${x + 62},${-200 + i * 5}`), 3.4, { c: i % 2 ? '#64444a' : K }); } p.ink(line, 4, { closed: 1, c: K }); } },
  beanie: { cast: hc, nape(p, c, h, F) { p.W = F.flat(-22); p.fill(nape, '#3a241c'); },
    front(p, c, h, F) { blend(p, F); const b = Z('-120,-112! -132,-170 -96,-232 -10,-262 80,-244 142,-184 154,-96! 60,-124 -30,-134'), r = Z('-126,-96! -124,-142 -20,-160 70,-150 158,-112! 158,-62 70,-104 -20,-112!'); p.fill(Z('88,-60 140,-70 146,-20 130,-36 112,-40 100,0 88,10'), '#3a241c'); p.fill(b, p.lin(-60, -250, 140, -60, '#8a3f3a', '#6b2c33', '#451c28')); for (let i = 0; i < 8; i++) p.ink(O(`${-96 + i * 32},-140 ${-70 + i * 26},-200 ${-24 + i * 12},-254`), 2.4, { c: '#3a1420', al: .6 }); p.ink(b, 4, { closed: 1, c: K }); p.fill(r, '#7a343a'); p.ink(r, 4, { closed: 1, c: K }); for (let i = 0; i < 17; i++) p.stroke([[-112 + i * 16, -146 + Math.abs(i - 7) * 1.5], [-110 + i * 16, -108 + Math.max(0, i - 8) * 4]], 2, '#3a1420', 0, .6); } }
};
const body = Z('12,228! -32,248 -62,288 -60,420 -52,560 -58,736! 60,748 182,736! 174,560 190,420 204,290 178,252 134,224! 70,286!'), sh = Z('150,240 158,400 146,560 154,760 230,760 232,300 190,240');
const wear = (a, b, c, rim, over) => ({ sleeve: [a, b, '#0c0a12', rim], sleeveFar: [b, b, '#0c0a12'], arm: [84, 72, 58], cuff: null, leg: ['#33303f', '#211e2b', '#0c0a12', rim], legFar: ['#272431', '#191620', '#0c0a12'], legW: [108, 86, 68], shoe: ['#3b3444', '#292330', '#7d7686', '#0c0a12'],
  torso(p, k, s, neck) { p.line = '#0c0a12'; p.fill(body, p.lin(-60, 240, 200, 740, c, a, b)); neck(); p.line = '#0c0a12'; p.clip(body, () => p.shadow(sh, b, rim, 8, .9)); p.fill(Z('8,232! 30,276 70,298 108,276 134,226! 126,292 72,320 18,292'), b); p.ink(O('8,234 32,276 70,298 106,276 134,228'), 3.4); p.ink(body, 5, { closed: 1 }); p.ink(O('148,540 162,586 154,636'), 3.2); }, over });
/* bass guitar, slung low, neck towards the light */
const bass = p => { const L = '#140a10', b = Z('196,508 236,560 232,650 172,694 96,676 40,694 -2,640 6,590 -28,528 20,520 66,560 120,548 150,500'); p.stroke(O('4,250 90,420 204,560'), 24, '#1b1420'); p.stroke(O('4,250 90,420 204,560'), 16, '#4a3340');
  p.fill([[30, 574], [24, 606], [-372, 420], [-364, 392]], '#3b2219'); p.stroke([[30, 574], [24, 606], [-372, 420], [-364, 392]], 4, L, 1); for (let i = 1; i < 10; i++) { const k = i / 10, x = lerp(20, -366, k), y = lerp(572, 394, k); p.stroke([[x, y], [x - 6, y + 27]], 2.4, '#b9a88a'); } const hd = Z('-364,386! -470,330 -486,352 -452,386! -374,428!'); p.fill(hd, '#7a2430'); p.stroke(hd, 4, L, 1); for (let i = 0; i < 4; i++) p.fill(ell(-392 - i * 22, 372 - i * 12, 6), '#d8d2dc');
  p.fill(b, p.lin(-20, 500, 220, 690, '#c8434a', '#96283a', '#5e1828')); p.ink(b, 5, { closed: 1, c: L }); p.fill(Z('60,580 140,588 168,640 110,662 50,634'), '#efe6da', .9); for (const x of [84, 120]) p.fill([[x, 588], [x + 14, 592], [x + 4, 650], [x - 10, 646]], '#1d1620'); for (let i = 0; i < 4; i++) p.stroke([[168, 640 - i * 6], [-370, 416 - i * 6]], 1.6, '#e8e2ee', 0, .8); };
Object.assign(S.body.GEST, {
  bass: t => ({ far: { p: [-214 + 14 * sin(t * 1.3), 474 + 7 * sin(t * 1.3)], a: PI * .8, pose: 'fist', front: 1 }, near: { p: [116, 590 + 5 * sin(t * 7.6)], a: PI * .56, pose: 'relaxed', flip: -1 } }),
  keys: t => ({ far: { p: [-196 + 14 * sin(t * 1.9), 560 + 8 * sin(t * 5.1)], a: .25, pose: 'relaxed', front: 2 }, near: { p: [40 + 18 * sin(t * 1.4), 566 + 8 * sin(t * 5.1 + 2)], a: .2, pose: 'relaxed' } }),
  drum: t => ({ far: { p: [-176, 470 + 34 * Math.max(0, sin(t * 7.6))], a: PI * .6, pose: 'fist', front: 2 }, near: { p: [262, 480 + 34 * Math.max(0, sin(t * 7.6 + PI))], a: -PI * .6, pose: 'fist' } }),
  lift: t => ({ near: { p: [318 + 8 * sin(t * 1.2), 180], a: PI + .12, pose: 'open', el: 1 } })
});
const one = (from, hair, outfit, o = {}) => ({ ...from, name: '', outfit, hair, glasses: false, beard: null, ...o });
S.hairs = HAIR; S.wear = wear;
S.band = {
  singer1: one(C.john, HAIR.afro, wear('#4a2f52', '#30203c', '#5e3e66', '#b06a5a'), { shape: C.maya.shape, nose: .84, noseSoft: .3, handSize: .9, height: .93 }),
  singer2: one(C.maya, HAIR.bun, wear('#27424c', '#182c36', '#335662', '#a8705a'), { height: .92, hideEar: false }),
  keys: one(C.james, HAIR.braids, wear('#33364e', '#212338', '#444868', '#a06a5a'), { shape: C.maya.shape, nose: .84, noseSoft: .3, handSize: .9, height: .94, hideEar: true }),
  bass: one(C.peter, HAIR.beanie, wear('#35333f', '#22202b', '#474452', '#a8705a', bass), { height: 1 }),
  drums: one(C.john, C.john.hair, wear('#2f3644', '#1e2330', '#3f4859', '#a06a5a'), { glasses: false })
};
})();
