// W101: when our script does not start (JavaScript off, or a script file fails to load) every tool page says so in plain words,
// and a normal visit never sees that message. API faked, nothing is stored.
// Usage: node meet/noscript.playwright.js [siteBase] [shotdir]   (default LIVE)
const { chromium } = require('playwright');
const B = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/'), S = process.argv[3];
const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 HSQA';
const PAGES = [['meet/#/p/abcdefgh12', 'poll', /app\.js/, /does not mean the poll is gone/], ['meet/', 'meet', /app\.js/, /needs JavaScript/],
  ['meet/clock/', 'clock', /clock\/app\.js/, /needs JavaScript/], ['meet/dst/', 'dst', /dst\/app\.js/, /needs JavaScript/], ['meet/korea-time/', 'ko', /korea-time\/app\.js/, /JavaScript가 필요/], ['host/', 'host', /host\/app\.js/, /needs JavaScript/], ['feedback/', 'feedback', /note\.js/, /needs JavaScript/]];
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  const one = async ([u, n, file, words], mode, w, reduced) => {
    const c = await b.newContext({ javaScriptEnabled: mode !== 'off', viewport: { width: w, height: 844 }, userAgent: UA, serviceWorkers: 'block', reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const p = await c.newPage(), at = `${n} ${w} ${mode}${reduced ? ' reduced-motion' : ''}`;
    p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    await p.route(/workers\.dev|goatcounter|gc\.zgo/, r => r.abort());
    if (mode === 'fail') await p.route(file, r => r.abort());
    await p.goto(B + u, { waitUntil: 'load' });
    const box = p.locator('.nostart');
    if (mode === 'normal') {
      await p.waitForTimeout(7000);
      ok(await box.count() === 0, at + ': the message is gone on a normal visit');
      if (n === 'feedback') ok(await p.locator('#nsend').isEnabled(), at + ': the note can be sent');
    } else {
      const seen = await box.waitFor({ state: 'visible', timeout: mode === 'off' ? 3000 : 12000 }).then(() => true, () => false);
      ok(seen && words.test(await box.innerText()), at + ': says what is wrong');
      if (n === 'feedback') ok(await p.locator('#nsend').isDisabled(), at + ': Send is off, so the note cannot end up in the address');
      if (mode === 'off') ok(await p.locator('body').evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + ': no sideways scroll');
      if (S) await p.screenshot({ path: `${S}/noscript-${n}-${w}-${mode}.png` });
    }
    await c.close();
  };
  const jobs = [];
  for (const g of PAGES) { for (const w of [390, 1000]) jobs.push([g, 'off', w]); jobs.push([g, 'fail', 390], [g, 'normal', 390]); }
  jobs.push([PAGES[0], 'fail', 1000, true]);
  // Four pages at a time: most of the time is waiting for the 6 s timer.
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); await one(...j).catch(e => ok(false, `${j[0][1]} ${j[1]} ${e.message.split('\n')[0]}`)); } }));
  await b.close(); console.log(bad ? 'NOSCRIPT FAIL ' + bad : 'NOSCRIPT PASS'); process.exit(bad ? 1 : 0);
})();
