// W171: the final time of a meeting longer than an hour shows when it ends, in every city: on the card, in the chat text and in the calendar links.
// Usage: node meet/finalend.playwright.js [meetUrl] [shotDir]   (simulated API, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' }, b = await chromium.launch();
  const walk = async (n, w, me, fin, duration, zones, want, not) => {
    const c = await b.newContext({ timezoneId: me, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), t = w + 'px ' + n + ': '; p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
    try {
      await p.addInitScript(() => { window.copied = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { window.copied = s; }, write: async () => { throw new Error('no'); } } }); });
      await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS' || /\/api\/v\b/.test(q.url())) return r.fulfill({ status: 204, headers: cors });
        return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Workshop', slots: [fin], duration, finalSlot: fin, orgTz: 'America/Los_Angeles' }, votes: zones.map((tz, i) => ({ name: 'Guest ' + i, tz, slots: [fin] })) }) }); });
      await p.clock.setFixedTime(new Date(Date.parse(fin) - 4 * 864e5));
      await p.goto(U + '#/p/' + ID); const card = p.locator('.card.final'); await card.waitFor();
      const flat = s => s.replace(/[\u00a0\u202f]/g, ' '), txt = flat(await card.innerText()), cal = flat(new URL(await card.locator('a.calbtn').getAttribute('href')).searchParams.get('details'));
      await card.getByRole('button', { name: 'Copy times for chat' }).click(); await p.waitForFunction(() => window.copied); const chat = flat(await p.evaluate(() => window.copied));
      for (const x of want) for (const [k, v] of [['card', txt], ['chat text', chat], ['calendar text', cal]]) ok(v.includes(x), t + k + ' says ' + x);
      if (not) for (const v of [txt, chat, cal]) ok(!not.test(v), t + 'no end time for one hour');
      if (not && w >= 390) ok(await card.locator('.zl li', { hasText: 'Seoul' }).evaluate(l => l.getBoundingClientRect().height < 30), t + 'one line per city');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), t + 'no sideways overflow');
      ok(await p.evaluate(() => { const k = document.querySelector('.card.final'), edge = k.getBoundingClientRect().right - parseFloat(getComputedStyle(k).paddingRight); return [...k.querySelectorAll('.zl li')].every(li => { const g = document.createRange(); g.selectNodeContents(li); return [...g.getClientRects()].every(q => q.right <= edge + 1); }); }), t + 'every city row stays inside the card');
      if (S) await card.screenshot({ path: S + '/finalend-' + w + '-' + duration + '.png' });
    } catch (e) { ok(false, t + e.message.split('\n')[0]); } finally { await c.close(); }
  };
  await Promise.all([320, 390, 1000].flatMap(w => [
    walk('three hours, past midnight in London', w, 'Europe/London', '2027-01-12T23:00:00.000Z', 180, ['Europe/London', 'Asia/Kolkata', 'Asia/Seoul'], ['Tue, Jan 12, 11:00 PM–2:00 AM GMT', 'Tue, Jan 12, 3:00 PM–6:00 PM PST', 'Wed, Jan 13, 4:30 AM–7:30 AM IST', 'Wed, Jan 13, 8:00 AM–11:00 AM KST']),
    walk('one hour', w, 'Europe/London', '2027-01-12T17:00:00.000Z', 60, ['Asia/Seoul'], ['Tue, Jan 12, 5:00 PM GMT', 'Tue, Jan 12, 9:00 AM PST'], /\d [AP]M–/),
    walk('two hours over the clock change', w, 'America/Los_Angeles', '2027-11-07T08:00:00.000Z', 120, ['Asia/Seoul'], ['Sun, Nov 7, 1:00 AM PDT–2:00 AM PST', 'Sun, Nov 7, 5:00 PM–7:00 PM KST'])
  ]));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
