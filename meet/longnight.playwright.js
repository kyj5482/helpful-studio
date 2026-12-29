// W172: a meeting longer than an hour gets the night mark when any part of it is night, not only its start; the best-times list shows when it ends.
// Usage: node meet/longnight.playwright.js [meetUrl] [shotDir]   (simulated API, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' }, b = await chromium.launch();
  const flat = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
  // EVE = Wed 8 PM London = 3 PM New York = Thu 1:30 AM Kolkata; DAY = Thu 4 PM London = 11 AM New York.
  const EVE = '2027-01-13T20:00:00.000Z', DAY = '2027-01-14T16:00:00.000Z';
  const open = async (w, me, duration, zones, finalSlot, hash = '') => {
    const c = await b.newContext({ timezoneId: me, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
    await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS' || /\/api\/v\b/.test(q.url())) return r.fulfill({ status: 204, headers: cors });
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Workshop', slots: [EVE, DAY], duration, finalSlot, orgTz: 'America/Los_Angeles' }, votes: zones.map((tz, i) => ({ name: 'Guest ' + i, tz, slots: [EVE, DAY] })) }) }); });
    await p.clock.setFixedTime(new Date('2027-01-10T12:00:00Z')); await p.goto(U + '#/p/' + ID + hash); return { c, p };
  };
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.best li, .card.final')].every(k => { const g = document.createRange(), e = k.closest('.card').getBoundingClientRect().right; g.selectNodeContents(k); return [...g.getClientRects()].every(q => q.right <= e); }));
  const walk = async w => {
    let x; const t = w + 'px ', run = async (n, f) => { try { await f(); } catch (e) { ok(false, t + n + ': ' + e.message.split('\n')[0]); } finally { await x?.c.close(); x = null; } };
    await run('vote page, 3 hours', async () => {
      x = await open(w, 'Europe/London', 180, ['Europe/London', 'America/New_York'], null); const p = x.p; await p.locator('.best li').first().waitFor();
      const li = (await p.locator('.best li').allInnerTexts()).map(flat);
      ok(/^Thu, Jan 14, 4:00 PM–7:00 PM GMT/.test(li[0]), t + '3 hr: equal votes, the time without a night comes first (' + li[0].slice(0, 45) + ')');
      ok(li.some(l => /Wed, Jan 13, 8:00 PM–11:00 PM GMT/.test(l) && /New York 3:00 PM–6:00 PM(?! 🌙)/.test(l)), t + '3 hr: best times show the end here and in New York');
      const s = p.locator(`.slot[data-s="${EVE}"]`), d = p.locator(`.slot[data-s="${DAY}"]`);
      ok(/🌙/.test(await s.innerText()) && /runs into your night/.test(await s.getAttribute('aria-label')), t + '3 hr: the 8 PM button is marked, also for screen readers');
      ok(!/🌙/.test(await d.innerText()), t + '3 hr: the 4 PM button is not marked');
      ok(/all or part is night for you/.test(flat(await p.locator('.vlg').innerText())), t + '3 hr: the legend says all or part');
      ok(await wide(p), t + '3 hr: nothing runs out of the page or card'); if (S) await p.screenshot({ path: S + '/longnight-' + w + '-vote.png', fullPage: true }); });
    await run('vote page, 1 hour', async () => {
      x = await open(w, 'Europe/London', 60, ['Europe/London', 'America/New_York'], null); const p = x.p; await p.locator('.best li').first().waitFor();
      ok(!/🌙|–\d/.test(flat(await p.locator('#app, main').first().innerText())), t + '1 hr: 8 PM has no night mark and no end time, as before'); });
    await run('one-tap card', async () => {
      x = await open(w, 'Europe/London', 180, [], null, '?slot=0&as=Lee'); const k = x.p.locator('.card', { hasText: 'One tap to answer' }).first(); await k.waitFor();
      ok(/8:00 PM–11:00 PM GMT 🌙 runs into your night/.test(flat(await k.innerText())), t + 'one-tap card: runs into your night'); });
    await run('final card', async () => {
      x = await open(w, 'Europe/London', 180, ['Europe/London', 'America/New_York', 'Asia/Kolkata'], EVE); const p = x.p, k = p.locator('.card.final'); await k.waitFor(); const v = flat(await k.innerText());
      ok(/8:00 PM–11:00 PM GMT \(3 hr\) 🌙 runs into your night/.test(v), t + 'final card: runs into your night');
      ok(/4:30 AM IST 🌙/.test(v) && !/6:00 PM EST 🌙/.test(v), t + 'final card: Kolkata marked, New York not');
      ok(await wide(p), t + 'final card: nothing runs out'); if (S) await k.screenshot({ path: S + '/longnight-' + w + '-final.png' }); });
  };
  await Promise.all([320, 390, 1000].map(walk)); await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
