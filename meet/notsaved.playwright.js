// W146: a guest's answer the server did not take (poll full, too many requests, server fault, lost reply): the reason stays on the page
// until a save works, says 'not saved' only when that is certain, and the picks are kept. It used to be a 2-second message only.
// Usage: node meet/notsaved.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / (24 * H)) * 24 * H, slots = [33, 34, 35].map(h => new Date(t0 + h * H).toISOString()); // 09:00-11:00 UTC the day after tomorrow, at any hour of the run
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const KIND = { full: [400, 'This poll has reached its 60-person limit', /^Your answer was not saved\. This poll has reached its 60-person limit\.$/], busy: [429, 'Too many requests, please wait a minute', /^Your answer was not saved\. Too many requests, please wait a minute\.$/],
    down: [503, 'Our server had a problem. Please try again in a few minutes.', /^We can’t tell if your answer was saved\. Our server had a problem\./], lost: [0, '', /^We can’t tell if your answer was saved\. No connection/] };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].flatMap(([vw, vh]) => Object.keys(KIND).flatMap(kind => ['grid', 'quick'].map(async how => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let bad = true, votes = [{ name: 'Ann', tz: 'Europe/London', slots: [slots[1]] }]; const [status, error, want] = KIND[kind];
    const send = (r, o, s = 200) => r.fulfill({ status: s, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (q.method() === 'PUT') { if (bad) return status ? send(r, { error }, status) : r.abort(); const d = q.postDataJSON(); votes = [votes[0], { name: d.name, tz: d.tz, slots: d.slots }]; return send(r, { ok: true, renamed: false, key: 'k' }); }
      return send(r, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null, orgTz: 'Europe/London' }, votes }); });
    const T = vw + 'px ' + kind + ' ' + how + ': ', note = p.locator('.bar .unsaved'), save = p.locator('.bar button.big'), yes = p.getByRole('button', { name: 'Yes, save' });
    try {
      await p.goto(base + '#/p/' + ID + (how === 'quick' ? '?slot=0&as=Zoe' : '')); await p.locator('.slot').first().waitFor();
      if (how === 'grid') { await p.locator('.slot').first().click(); await p.fill('input[aria-label="Your name"]', 'Zoe'); await save.click(); } else await yes.click();
      await p.waitForTimeout(3000); // the short message is gone after 1.8 s
      const t = await note.isVisible() ? (await note.innerText()).trim() : ''; ok(want.test(t), T + 'the page still says what happened (' + (t || 'nothing') + ')');
      const r = t && await note.boundingBox(); ok(r && r.y >= 0 && r.y + r.height <= vh && r.x >= 0 && r.x + r.width <= vw, T + 'the reason is on the screen');
      ok(await p.locator('.slot.mine').count() === 1 && /Save 1 time/.test(await save.innerText()), T + 'the pick is kept and can be sent again');
      if (out) await p.screenshot({ path: out + '/notsaved-' + kind + '-' + how + '-' + vw + '.png' });
      bad = false; await (how === 'grid' ? save : yes).click(); await p.locator('.bar button.saved').waitFor();
      ok(!await note.isVisible() && votes.length === 2, T + 'a save that works takes the reason away');
      await p.locator('.slot').nth(2).click(); ok(!await note.isVisible(), T + 'and it does not come back with the next change');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways overflow'); ok(!errs.length, T + 'no page errors ' + errs.join()); await c.close();
  }))));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
