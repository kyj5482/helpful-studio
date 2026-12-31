// W212: a poll for later today. Hours that are over on every picked day are not drawn: the first row is the next hour, not nine '—' rows on a phone.
// Usage: node meet/todayonly.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const day = n => p.locator('.cal button:not(.past)', { hasText: new RegExp('^' + n + '$') }).click(), rows = () => p.locator('.agrid .al').allInnerTexts(), dead = () => p.locator('.agrid .ac.x').count();
    const open = async now => { await p.clock.setFixedTime(new Date(now)); await p.goto('about:blank'); await p.goto(U); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.goto('about:blank'); await p.goto(U); await p.click('text=+ New York'); await p.click('.dsum button'); await day(8); };
    const step = async (m, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    await step('afternoon', async () => {
      await open('2027-01-08T22:20:00Z'); let r = await rows(); // Friday 2:20 PM
      ok(r[0] === '3 PM' && r.at(-1) === '10 PM' && await dead() === 0, w + ' only today: rows start at the next hour (' + r[0] + ' to ' + r.at(-1) + ', ' + await dead() + ' dead)');
      if (S) await p.screenshot({ path: S + '/todayonly-' + w + '.png', fullPage: true });
      const five = p.locator('.ac[data-k="2027-01-08|1020"]'); await five.click(); ok(await p.locator('.ac.on').count() === 3 && /\bon\b/.test(await five.getAttribute('class')), w + ' a tap still marks the tapped hour');
      await day(9); r = await rows(); ok(r[0] === '6 AM' && await dead() === 9, w + ' tomorrow added: the morning is back for it'); ok(await p.locator('.ac.on[data-k^="2027-01-08"]').count() === 3, w + ' … and the marks on today stay');
      await day(9); r = await rows(); ok(r[0] === '3 PM', w + ' tomorrow off again');
      await p.getByRole('button', { name: 'Show all 24 hours' }).click(); r = await rows(); ok(r[0] === '3 PM' && r.at(-1) === '11 PM', w + ' all 24 hours: also from the next hour');
      await p.locator('button', { hasText: /^Create poll →$/ }).last().click(); await p.waitForSelector('.slot[data-s]'); const s = await p.$$eval('.slot[data-s]', a => a.map(x => x.dataset.s.slice(5, 16)).join()); ok(s === '01-08T23:00,01-09T00:00,01-09T01:00', w + ' the poll offers what was marked (' + s + ')'); });
    await step('late evening', async () => { await open('2027-01-09T06:20:00Z'); // Friday 10:20 PM
      ok((await rows()).length === 1 && /No time is left on Fri, Jan 8/.test(await p.locator('.miss:visible').first().innerText()), w + ' nothing left today: one row, then the reason'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
