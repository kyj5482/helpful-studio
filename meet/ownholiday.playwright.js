// W140: a guest answering a poll sees which days are a public holiday where they are, by the date in the zone shown; other guests see nothing extra.
// Usage: node meet/ownholiday.playwright.js [meetUrl] [shotDir]   (every API call is faked, the clock is fixed)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  // Los Angeles 4 PM + 5 PM on Feb 9, 10, 11, 2027 = Tokyo Feb 10, 11 (National Foundation Day), 12
  const slots = [10, 11, 12].flatMap(d => [0, 1].map(h => `2027-02-${d}T0${h}:00:00.000Z`));
  await Promise.all([390, 1000].map(async w => { try {
    const open = async (tz, q) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.clock.setFixedTime(new Date('2027-02-03T17:00:00Z'));
      await p.route('**/api/**', r => { const o = r.request().method() === 'OPTIONS'; return r.fulfill({ status: o ? 204 : 200, headers: cors, contentType: 'application/json', body: o || /\/api\/v\b/.test(r.request().url()) ? '' : JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null, orgTz: 'America/Los_Angeles' }, votes: [] }) }); });
      await p.goto(U + '#/p/' + ID + (q || '')); await p.locator('.slot').first().waitFor(); return p; };
    const end = async p => { ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!p.errs.length, w + ' no page errors ' + p.errs.join()); await p.context().close(); };
    const heads = p => p.locator('.col h3').allInnerTexts(), shot = async (p, n) => { if (S) { await p.waitForTimeout(600); await p.screenshot({ path: `${S}/ownholiday-${n}-${w}.png`, fullPage: true }); } };
    let p = await open('Asia/Tokyo'), h = await heads(p);
    ok(h.length === 3 && h.map(x => /holiday/.test(x)).join() === 'false,true,false' && /11/.test(h[1]), w + ' Tokyo guest: only Feb 11 is marked: ' + JSON.stringify(h));
    ok(/📅 = public holiday in Tokyo/.test(await p.locator('.vlg').innerText()), w + ' the line under the times says what the mark means');
    const al = await p.locator('.slot').evaluateAll(x => x.map(e => /public holiday in Tokyo/.test(e.getAttribute('aria-label')))); ok(al.join() === 'false,false,true,true,false,false', w + ' screen readers hear it on that day only: ' + al);
    const tops = await p.locator('.col').evaluateAll(x => x.map(e => Math.round(e.querySelector('.slot').getBoundingClientRect().top))); ok(new Set(tops).size === 1, w + ' first times stay on one line: ' + tops);
    await p.locator('.slot').nth(2).click(); ok(await p.locator('.slot.mine').count() === 1, w + ' a holiday time can still be picked'); await shot(p, 'grid'); await end(p);
    p = await open('Asia/Tokyo', '?as=Mina&slot=1,2'); const li = await p.locator('.card ul li').allInnerTexts(); ok(li.length === 2 && !/holiday/.test(li[0]) && /public holiday in Tokyo/.test(li[1]), w + ' one-tap card names the holiday: ' + JSON.stringify(li)); await shot(p, 'quick'); await end(p);
    p = await open('America/Los_Angeles'); h = await heads(p); ok(!/holiday/.test(h.join() + await p.locator('.vlg').innerText()) && !await p.locator('.hd').count(), w + ' Los Angeles guest, same poll: nothing extra: ' + JSON.stringify(h)); await end(p);
  } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
