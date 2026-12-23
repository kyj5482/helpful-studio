// W47: a picked day that offers guests nothing is said out loud (today with only the evening left; a day that is already over).
// Usage: node meet/emptyday.playwright.js [meetUrl] [shotDir]   (page clock pinned, API faked; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    const errs = []; let posts = 0; p.on('pageerror', e => errs.push(e.message));
    await p.route(API + '/**', r => { if (r.request().method() === 'POST' && r.request().url().includes('/api/polls')) posts++; return r.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } }); });
    const open = async (now, days) => { await p.clock.setFixedTime(new Date(now)); await p.goto('about:blank'); await p.goto(U + '#/?tz=America/New_York&g=America/Chicago'); await p.waitForSelector('#title');
      await p.click('[aria-label="Clear all days"]'); for (const d of days) await p.locator('.cal button').getByText(d, { exact: true }).click(); };
    const note = () => p.evaluate(() => { const e = document.querySelector('.miss'); return e && !e.hidden ? e.textContent : ''; });
    const shot = async n => { if (S) { await p.locator('button.big').evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/emptyday-${n}-${w}.png` }); } };
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    await step('today, 5:30 PM', async () => {
      await open('2027-01-13T22:30:00Z', ['14']); ok(await note() === '', w + ' a day with hours: no note');
      await p.locator('.cal button').getByText('13', { exact: true }).click(); const t = await note(); await shot('evening');
      ok(/No time is marked on Wed, Jan 13, so guests will not see that day/.test(t) && !/Jan 14/.test(t), w + ' today with only the evening left: the note names it (' + t + ')');
      await p.locator('#hours h2').evaluate(e => e.scrollIntoView()); await p.waitForSelector('.fcta.show'); await p.locator('.fcta').click(); await p.waitForTimeout(300);
      ok(posts === 0 && await p.evaluate(() => { const r = document.querySelector('.miss').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), w + ' the floating Create button shows the note first');
      await p.locator('.ac[data-k="2027-01-13|1140"]').click(); ok(await note() === '', w + ' marking 7 PM today clears the note');
      await p.locator('#hours button').getByText('Clear', { exact: true }).click(); ok(await note() === '', w + ' everything cleared by hand: only the usual hint');
    });
    await step('today, 10:30 PM', async () => {
      await open('2027-01-14T03:30:00Z', ['13']); const t = await note(); await shot('over');
      ok(/No time is left on Wed, Jan 13 between 6a and 11p\. Pick a later day/.test(t), w + ' a day that is over: says so (' + t + ')');
      ok(!/Tap the times/.test(await p.locator('button.big').locator('..').textContent()), w + ' a day that is over: not told to tap times that are not there');
      await p.locator('button.big').click(); ok(/No time is left on Wed, Jan 13/.test(await p.locator('.err').textContent()) && posts === 0, w + ' Create poll gives the same reason, nothing is sent');
      await p.locator('#hours button').getByText('Show all 24 hours').click(); ok(await p.locator('.ac[data-k="2027-01-13|1380"]').count() === 1, w + ' all 24 hours still offers 11 PM');
    });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
