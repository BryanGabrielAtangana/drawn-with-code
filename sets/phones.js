/* phones: James owns two, and they must never be confused.
   clean  = slim, slate blue, three cameras. His mother, his pastor, the church.
   hidden = old, black, thick borders, a round button, a cracked corner. It lives in the drawer.
   S.oldPhone(p, screen) draws the front of the hidden one, 660 x 1250, centred on 0,0; screen() paints inside x -290..290, y -500..470. */
(() => {
const S = window.Studio, { ell } = S;
S.oldPhone = (p, screen) => { const g = p.g, rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  rr(-330, -640, 660, 1250, 96); g.fillStyle = '#0b0b0d'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#4a4a52'; g.stroke(); p.stroke([[-70, -572], [70, -572]], 13, '#2a2a30'); p.fill(ell(-128, -572, 10), '#1c1c26'); p.fill(ell(0, 540, 48), '#131316'); p.stroke(ell(0, 540, 48), 5, '#4a4a52', 1);
  g.save(); g.beginPath(); g.rect(-290, -500, 580, 970); g.clip(); g.fillStyle = '#06070c'; g.fillRect(-290, -500, 580, 970); screen && screen(); p.fill([[-290, -500], [40, -500], [-290, 60]], '#ffffff', .045); g.restore();
  /* the crack, from the top right corner */ g.save(); rr(-330, -640, 660, 1250, 96); g.clip(); const C = [[[330, -560], [236, -520], [196, -440], [120, -404]], [[236, -520], [170, -548], [120, -640]], [[196, -440], [232, -372], [214, -300]], [[196, -440], [140, -470], [60, -462]], [[232, -372], [330, -340]], [[214, -300], [262, -236]]]; for (const q of C) { p.stroke(q.map(v => [v[0] + 3, v[1] + 3]), 5, '#000', 0, .6); p.stroke(q, 2.6, '#cfd6e6', 0, .75); } p.fill([[236, -520], [196, -440], [140, -470], [170, -548]], '#ffffff', .07); g.restore(); };
})();
