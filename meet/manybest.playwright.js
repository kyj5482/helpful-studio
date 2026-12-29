// W105: 'Best times so far' is the only place to pick a final time. It stopped at 5 silently, so with many ties the organizer could not reach the rest.
// Usage: node meet/manybest.playwright.js [meetUrl] [shotDir]   (page clock pinned, API faked; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, T = [];
  for (const d of [5, 6, 7, 8, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22]) for (let i = 0; i < 15 && T.length < 200; i++) T.push(new Date(Date.UTC(2027, 0, d, 17) + i * 18e5).toISOString()); // 200 times over 14 days
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, hasTouch: w < 500, isMobile: w < 500, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(15000);
    const errs = []; let votes = [], final = null, id = ''; p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-04T17:00:00Z'));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers: H });
      if (q.url().endsWith('/finalize')) { final = q.postDataJSON().slot; return send({ ok: true }); }
      return send({ poll: { id, title: 'Quarterly planning', slots: T, duration: 60, finalSlot: final, orgTz: 'America/Los_Angeles' }, votes }); });
    const open = async (n, v, org) => { id = n; votes = v; final = null; await p.goto('about:blank'); await p.goto(U + '#/p/' + id + (org ? '?o=key' : '')); await p.waitForSelector('.best li'); };
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const li = p.locator('.best li'), more = p.locator('.bmore button'), v = (name, slots) => ({ name, tz: 'America/New_York', slots });
    await step('all tied', async () => {
      await open('manybest0001', [v('Mina', T), v('Joon', T)], true); ok(await li.count() === 5, w + ' starts with 5 times');
      ok(/200 times are tied for the most yes votes/.test(await p.locator('.bmore').textContent()), w + ' says how many are tied'); ok((await more.boundingBox()).height >= 44, w + ' button is at least 44 px');
      if (S) { await p.locator('.bmore').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${S}/manybest-${w}.png` }); }
      await more.click(); ok(await li.count() === 15, w + ' one press: 15 times'); ok(await li.nth(5).locator('button').evaluate(e => e === document.activeElement), w + ' focus goes to the first new time');
      let k = 1; while (await more.count() && k++ < 25) await more.click(); ok(await li.count() === 200 && k === 20, w + ' every time can be reached (' + await li.count() + ', ' + k + ' presses)');
      await li.last().locator('button').click(); await p.waitForSelector('.final'); ok(final === T[199], w + ' the last time can be picked');
      await p.locator('.alts summary').click(); ok(await p.locator('.alts .bmore').count() === 0 && await li.count() === 199, w + ' the other times keep the opened length');
    });
    await step('few ties', async () => {
      await open('manybest0002', [v('Mina', T.slice(0, 7)), v('Joon', T.slice(3, 5))], true); ok(/Showing 5 of 7 times with a yes/.test(await p.locator('.bmore').textContent()) && await more.textContent() === 'Show 2 more times', w + ' 7 times: ' + await p.locator('.bmore').textContent());
      ok(/everyone who replied \(2\)/.test(await li.first().textContent()), w + ' most votes still first'); await more.click(); ok(await li.count() === 7 && !(await more.count()), w + ' then all 7, no button');
    });
    await step('five', async () => { await open('manybest0003', [v('Mina', T.slice(0, 5))], true); ok(await li.count() === 5 && !(await more.count()), w + ' 5 times: no button'); });
    await step('guest', async () => { await open('manybest0004', [v('Mina', T.slice(0, 6))], false); ok(await more.textContent() === 'Show 1 more time', w + ' guest: one more time'); await more.click(); ok(await li.count() === 6 && await li.nth(5).evaluate(e => e === document.activeElement), w + ' guest: focus on the new line'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
