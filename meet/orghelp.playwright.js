// W153: the organizer opens the plain poll link on another device (no key there): the page says how to manage the poll. The organizer's own browser and a poll that is over do not show it.
// Usage: node meet/orghelp.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'orghelp00001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const open = async (q, fin, now, votes) => {
      await p.clock.setFixedTime(new Date(now || '2027-01-08T17:00:00Z')); await p.goto('about:blank'); await p.goto(U);
      await p.evaluate(([T, ID, KEY, fin, votes]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: fin }, org: KEY, votes } })); }, [T, ID, KEY, fin || null, votes || { Mina: [T[0]], Lee: [T[0], T[1]] }]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + q); await p.waitForSelector('.pinfo'); };
    const box = p.locator('details.orghelp'), sum = box.locator('summary'), txt = box.locator('p');
    await open(''); ok(await box.count() === 1, w + ' no key here: the page asks “Did you make this poll?”');
    if (await box.count()) {
      ok(!(await txt.isVisible()), w + ' folded, so guests are not bothered'); ok((await sum.boundingBox()).height >= 44, w + ' easy to tap');
      await sum.click(); ok(await txt.isVisible() && /pick the final time.*browser where you made it.*Copy organizer link/.test(await txt.textContent()), w + ' a tap says how');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
      await box.scrollIntoViewIfNeeded(); if (S) await p.screenshot({ path: S + '/orghelp-' + w + '.png', fullPage: true });
    }
    await open('', null, null, {}); ok(await box.count() === 1, w + ' also before anyone replied');
    await open('', T[0]); ok(await box.count() === 1 && /change the final time/.test(await txt.textContent()), w + ' final time set: says how to change it');
    await open('?o=' + KEY); ok(await box.count() === 0 && await p.locator('text=Pick this time').first().isVisible(), w + ' organizer’s browser: buttons, no such line');
    ok(await p.locator('button', { hasText: 'Copy organizer link' }).count() === 1, w + ' the button named in the text exists');
    await open('?o=' + KEY, T[0]); ok(await p.locator('button', { hasText: 'Copy organizer link' }).count() === 1, w + ' … also after the final time is set');
    await open('', T[0], '2027-01-20T17:00:00Z'); ok(await box.count() === 0, w + ' meeting over: not shown');
    await open('', null, '2027-01-20T17:00:00Z'); ok(await box.count() === 0, w + ' all times passed: not shown');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
