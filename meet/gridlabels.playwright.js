// W222: on phones the small guest times in the hours grid stay inside their own cell ('KOL We 10:30a' ran into the next day at 390-430 px).
// Usage: node meet/gridlabels.playwright.js [meetUrl] [shotDir]   (nothing is created; the API is off). The text is measured, not its line box; columns are 3-4 px apart, so 1.2 px over the edge still leaves a gap.
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
const LA = 'America/Los_Angeles', CASES = [['Pacific/Auckland', 'Pacific/Honolulu'], [LA, 'Asia/Seoul'], [LA, 'Asia/Kolkata'], [LA, 'Asia/Kolkata,Asia/Seoul'], ['Europe/London', 'Asia/Kathmandu']];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all(CASES.map(async ([z, g]) => {
    const c = await b.newContext({ timezoneId: z, viewport: { width: 390, height: 844 }, hasTouch: true }), p = await c.newPage();
    await p.clock.setFixedTime(new Date('2027-01-08T20:00:00Z')); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U + '#/?g=' + g); await p.waitForSelector('.ac[data-k] .gp'); await p.evaluate(() => document.fonts.ready.then(() => 0));
    for (const w of [360, 375, 390, 412, 430]) { await p.setViewportSize({ width: w, height: 844 }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const r = await p.evaluate(() => { let n = 0, worst = -99, text = ''; for (const s of document.querySelectorAll('.ac[data-k] .gp')) { const t = document.createRange(); t.selectNodeContents(s); const a = t.getBoundingClientRect(), q = s.closest('.ac').getBoundingClientRect(), d = Math.max(a.right - q.right, q.left - a.left); n++; if (d > worst) { worst = d; text = s.textContent; } } return { n, worst, text }; });
      ok(r.n >= 60 && r.worst <= 1.2, `${w} ${z.split('/')[1]} with ${g}: every label stays in its cell (${r.n} labels, worst ${r.worst.toFixed(1)} px: ${r.text})`);
      if (S && w === 390) await p.locator('.agridwrap').screenshot({ path: `${S}/gridlabels-${g.split('/')[1]}.png` }); }
    await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
