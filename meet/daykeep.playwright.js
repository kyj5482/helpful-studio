// W64: on a phone a poll with 3+ days scrolls sideways. A marked time must be wholly visible after 'Not Mina?' / 'Pick other times',
// and a redraw (Save, zone change) must not jump back to the first day.
// Usage: node meet/daykeep.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'daykeep000001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const open = async (n, qs, saved) => { const T = []; for (let d = 0; d < n; d++) for (const h of [18, 19, 22]) T.push(new Date(Date.UTC(2027, 0, 11 + d, h)).toISOString());
      await p.goto(U); await p.evaluate(([T, ID, saved]) => { localStorage.clear(); sessionStorage.clear(); if (saved) localStorage.setItem('name_' + ID, 'Ann'); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null, orgTz: 'America/Los_Angeles' }, org: 'x', votes: saved ? { Ann: saved.map(i => T[i]) } : {} } })); }, [T, ID, saved]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + qs); await p.waitForSelector('.slot[data-s]'); return T; };
    // Wholly visible = inside the strip (a whole day is never faded: rightfade/leftfade guard that).
    const st = i => p.evaluate(i => { const g = document.querySelector('.days'), x = g.querySelectorAll('.slot')[i], r = x.getBoundingClientRect(), v = g.getBoundingClientRect();
      return { in: r.left >= v.left - 2 && r.right <= v.right + 2, x: Math.round(g.scrollLeft), over: g.scrollWidth > g.clientWidth + 4, mine: x.classList.contains('mine'), hint: document.querySelector('.vhint').textContent }; }, i);
    const settle = () => p.waitForTimeout(500);
    const step = async (m, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    for (const [n, i] of [[3, 7], [5, 7], [7, 19]]) for (const btn of ['Not Mina?', 'Pick other times']) await step(btn, async () => {
      await open(n, '?slot=' + i + '&as=Mina'); await p.click('text=' + btn); await settle(); const s = await st(i);
      ok(s.mine && s.in, w + ' ' + n + ' days, ' + btn + ': the marked time is wholly visible ' + JSON.stringify(s));
      if (s.x > 4 && /more day/.test(s.hint)) ok(/left or right/.test(s.hint), w + ' the hint counts the days on both sides: ' + s.hint);
      if (S && btn[0] === 'N') await p.screenshot({ path: S + '/daykeep-' + n + '-' + w + '.png' }); });
    await step('first day', async () => { await open(5, '?slot=1&as=Mina'); await p.click('text=Not Mina?'); await settle(); ok((await st(1)).x === 0, w + ' a marked time on the first day: nothing moves'); });
    await step('save', async () => {
      await open(5, ''); await p.getByLabel('Your name').fill('Ann'); await p.evaluate(() => { const g = document.querySelector('.days'); g.scrollLeft = g.scrollWidth; }); await settle(); const a = await st(13);
      await p.locator('.slot').nth(13).click(); await p.locator('.bar button.big').click(); await p.waitForFunction(() => /Saved/.test(document.querySelector('.bar button.big').textContent)); await settle(); const z = await st(13);
      ok(z.mine && z.in && Math.abs(z.x - a.x) <= 2 && (w === 1000 || a.x > 50), w + ' after Save the last day is still in view ' + a.x + ' → ' + z.x); });
    // W66: coming back to a saved answer: the saved time is on the screen; day 1 stays when a saved time is already visible there.
    for (const [qs, how] of [['', 'same browser'], ['?as=Ann', 'personal link']]) for (const [n, i] of [[5, 13], [7, 19]]) await step('back', async () => {
      await open(n, qs, [i]); await settle(); const s = await st(i), y = await p.evaluate(() => scrollY);
      ok(s.mine && s.in && y === 0, w + ' ' + n + ' days, back by ' + how + ': the saved time is visible, page not moved down ' + JSON.stringify(s));
      if (s.x > 4) ok(/left or right|(Swipe|Scroll) back/.test(s.hint), w + ' the hint tells of the earlier days: ' + s.hint);
      if (S && n === 5 && !qs) { await p.locator('.days').scrollIntoViewIfNeeded(); await p.screenshot({ path: S + '/back-' + w + '.png' }); } });
    await step('back day 1', async () => { await open(5, '', [1, 13]); await settle(); ok((await st(1)).x === 0, w + ' back with a saved time on the first day too: nothing moves'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways page overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
