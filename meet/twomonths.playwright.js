// W152 12-28: at the end of a month the days filled in fall in two months; the calendar names the picked days it does not show. usage: node meet/twomonths.playwright.js [meetBase] [shotdir]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  await Promise.all([390, 1000].map(async w => {
    const open = async t => { const c = await b.newContext({ timezoneId: 'America/Los_Angeles', locale: 'en-US', viewport: { width: w, height: 844 }, userAgent: 'Mozilla/5.0 Chrome/131 HSQA' }), p = await c.newPage(); p.setDefaultTimeout(8000);
      await p.clock.setFixedTime(new Date(t)); await p.route('**/api/**', r => r.abort()); await p.goto(BASE); await p.waitForSelector('.cal button.sel'); return p; };
    const month = p => p.textContent('.calhead b'), sel = p => p.locator('.cal button.sel').count(), more = p => p.locator('.calmore').allTextContents();
    let p = await open('2026-12-30T17:00:00Z'); // Wed Dec 30, 9 AM: the days filled in reach into January
    const jan = await sel(p), txt = await more(p), dec = +(txt[0] || '').replace(/\D/g, '');
    ok(await month(p) === 'January 2027' && txt.length === 1 && /^\+ [1-9] more picked in December$/.test(txt[0]), w + ': January says what is picked in December ' + JSON.stringify(txt));
    if (S) await p.locator('.calhead').locator('..').screenshot({ path: S + '/twomonths-' + w + '.png' });
    if (txt.length) {
      await p.focus('.calmore'); await p.keyboard.press('Enter');
      ok(await month(p) === 'December 2026' && await sel(p) === dec, w + ': the button shows exactly those days (' + dec + ')');
      ok((await more(p))[0] === '+ ' + jan + ' more picked in January' && await p.evaluate(() => document.activeElement.className.includes('calmore')), w + ': and names January back, focus stays');
      const box = await p.locator('.calmore').boundingBox(); ok(box.height >= 40 && box.x + box.width <= w, w + ': finger size, inside the page (' + Math.round(box.height) + 'px)');
      while (await sel(p)) await p.locator('.cal button.sel').first().click();
      await p.click('.calhead button[aria-label="Next month"]'); ok(!(await more(p)).length, w + ': nothing left in December, no line');
    } else ok(false, w + ': no button to press');
    await p.context().close();
    p = await open('2026-12-09T17:00:00Z'); ok(!(await more(p)).length, w + ': mid-month: no line'); await p.context().close();
  }));
  await b.close(); console.log(fail ? `TWOMONTHS FAIL (${fail})` : 'TWOMONTHS PASS'); process.exit(fail ? 1 : 0);
})();
