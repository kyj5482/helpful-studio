// W178: the vote buttons show the start only. For a meeting over an hour the page must say so, with the end of one example, and a screen reader hears the end on each button.
// Usage: node meet/startnote.playwright.js [meetUrl] [shotDir]   (simulated API, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' }, b = await chromium.launch();
  const flat = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
  // A = Wed 4 PM London, 11 AM New York; B = an hour later; LATE = Wed 11 PM London (ends on Thursday).
  const A = '2027-01-13T16:00:00.000Z', B = '2027-01-13T17:00:00.000Z', LATE = '2027-01-13T23:00:00.000Z';
  const walk = async (w, me, duration, slots, now, f) => {
    const t = w + 'px ' + me + ' ' + duration + ' min: ', c = await b.newContext({ timezoneId: me, viewport: { width: w, height: 844 }, serviceWorkers: 'block' });
    try {
      const p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS' || /\/api\/v\b/.test(q.url())) return r.fulfill({ status: 204, headers: cors });
        return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Workshop', slots, duration, finalSlot: null, orgTz: 'America/Los_Angeles' }, votes: [] }) }); });
      await p.clock.setFixedTime(new Date(now)); await p.goto(U + '#/p/' + ID); await p.locator('.slot').first().waitFor();
      const n = p.locator('.startn'), text = await n.count() ? flat(await n.innerText()) : '', label = flat(await p.locator('.slot').first().getAttribute('aria-label'));
      await f(t, text, label, p);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.startn')].every(k => { const g = document.createRange(); g.selectNodeContents(k); const e = k.closest('.card').getBoundingClientRect().right; return [...g.getClientRects()].every(q => q.right <= e); })), t + 'nothing runs out of the page or card');
      if (S && duration > 60) await p.screenshot({ path: S + '/startnote-' + w + '-' + duration + '.png' });
    } catch (e) { ok(false, t + e.message.split('\n')[0]); } finally { await c.close(); }
  };
  const E = '2027-01-10T12:00:00Z', jobs = [];
  for (const w of [320, 390, 1000]) jobs.push(
    walk(w, 'Europe/London', 180, [A, B, LATE], E, async (t, n, l) => { ok(/These are start times\. The meeting lasts 3 hr: 4:00 PM means 4:00 PM–7:00 PM/.test(n), t + 'the note says start, length and end (' + n + ')'); ok(/4:00 PM–7:00 PM/.test(l), t + 'button label has the end (' + l + ')'); }),
    walk(w, 'America/New_York', 90, [A, B], E, async (t, n) => ok(/lasts 1 hr 30 min: 11:00 AM means 11:00 AM–12:30 PM/.test(n), t + 'in the guest\'s own zone (' + n + ')')),
    walk(w, 'Europe/London', 180, [A, B, LATE], '2027-01-13T18:00:00Z', async (t, n) => ok(/11:00 PM means 11:00 PM–2:00 AM/.test(n), t + 'the example is a time still to come (' + n + ')')),
    walk(w, 'Europe/London', 60, [A, B], E, async (t, n, l) => ok(!n && !/–/.test(l), t + 'no note, label as before')));
  await Promise.all(jobs); await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
