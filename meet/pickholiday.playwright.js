// W144: the organizer picking a final time, and everyone who sees it, is told when it falls on a public holiday for someone in the poll, by that person's own date.
// Usage: node meet/pickholiday.playwright.js [meetUrl] [shotDir]   (every API call is faked, the clock is fixed)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn', KEY = 'k'.repeat(24);
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  // Los Angeles 4 PM on Feb 9, 10, 11 and 15, 2027 = Tokyo Feb 10, 11 (National Foundation Day), 12, 16. Feb 15 = Presidents' Day in Los Angeles, a normal day in Tokyo.
  const slots = ['10', '11', '12', '16'].map(d => `2027-02-${d}T00:00:00.000Z`), LA = 'America/Los_Angeles', TK = 'Asia/Tokyo';
  await Promise.all([390, 1000].map(async w => { try {
    const open = async (tz, finalSlot, hash, now) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.clock.setFixedTime(new Date(now || '2027-02-03T17:00:00Z'));
      await p.route('**/api/**', r => { const o = r.request().method() === 'OPTIONS'; return r.fulfill({ status: o ? 204 : 200, headers: cors, contentType: 'application/json', body: o || /\/api\/v\b/.test(r.request().url()) ? '' : JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot, orgTz: LA }, votes: [{ name: 'Mina', tz: TK, slots }] }) }); });
      await p.goto(U + '#/p/' + ID + (hash || '')); await p.locator(finalSlot ? '.card.final' : '.best li').first().waitFor(); return p; };
    const end = async p => { ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!p.errs.length, w + ' no page errors ' + p.errs.join()); await p.context().close(); };
    const shot = async (p, n) => { if (S) { await p.waitForTimeout(600); await p.screenshot({ path: `${S}/pickholiday-${n}-${w}.png`, fullPage: true }); } };
    const hol = async l => ((await l.innerText()).replace(/\u00a0/g, ' ').match(/Public holiday in [^\n]*/) || [''])[0];
    let p = await open(LA, null, '?o=' + KEY), li = p.locator('.best li'), t = []; for (let i = 0; i < await li.count(); i++) t.push(await hol(li.nth(i)));
    ok(t.join('|') === '|Public holiday in Tokyo||Public holiday in Los Angeles', w + ' best times: each city by its own date: ' + JSON.stringify(t));
    ok(await li.locator('button').count() === 4, w + ' every time can still be picked'); await shot(p, 'best'); await end(p);
    p = await open(LA, slots[1], '?o=' + KEY); let f = await hol(p.locator('.card.final')); ok(f === 'Public holiday in Tokyo', w + ' final card, organizer: ' + f); await shot(p, 'final'); await end(p);
    p = await open(TK, slots[1]); f = await hol(p.locator('.card.final')); ok(f === 'Public holiday in Tokyo', w + ' final card, guest: ' + f); await end(p);
    p = await open(LA, slots[0], '?o=' + KEY); f = await hol(p.locator('.card.final')); ok(!f, w + ' a normal day: nothing extra ' + f); await end(p);
    p = await open(LA, slots[1], '?o=' + KEY, '2027-02-12T17:00:00Z'); f = await hol(p.locator('.card.final')); ok(!f, w + ' after the meeting: nothing extra ' + f); await end(p);
  } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
