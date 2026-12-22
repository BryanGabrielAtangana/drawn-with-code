/* Renders storyboard stills. usage: node tools/stills.js OUT_DIR page:n[:Name:o] ...   (Name and o move that person's mouth) */
const { chromium } = require('playwright'), path = require('path'), root = path.resolve(__dirname, '..');
(async () => { const b = await chromium.launch(), out = process.argv[2]; const jobs = process.argv.slice(3); let bad = 0;
  await Promise.all([0, 1].map(async w => { for (let i = w; i < jobs.length; i += 2) { const [pg, n, who, o] = jobs[i].split(':'), p = await b.newPage({ viewport: { width: 2400, height: 1350 } }); p.on('pageerror', e => { bad++; console.log('ERR', jobs[i], e.message); });
    if (who) await p.addInitScript(([who, o]) => { window.TALK = { who, m: { o: +o, r: .1 } }; }, [who, o]);
    await p.goto('file://' + root + '/designs/' + pg + '.html?n=' + n); await p.waitForFunction('window.ready', { timeout: 20000 }).catch(() => { bad++; console.log('not ready', jobs[i]); });
    await p.screenshot({ path: `${out}/${jobs[i].replace(/:/g, '-')}.jpg`, type: 'jpeg', quality: 93 }); await p.close(); } }));
  await b.close(); process.exit(bad ? 1 : 0); })();
