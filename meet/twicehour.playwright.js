// W84: on the night the clocks go back, two different starts read '1:00 AM'. Each must carry its zone name; all other times stay short.
// Usage: node meet/twicehour.playwright.js [meetUrl] [shotDir]   (every API call is faked; the page clock is fixed)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const H = (d, hs) => hs.map(h => d + 'T' + h + ':00.000Z'), NY = H('2027-11-07', ['04:00', '05:00', '06:00', '07:00']);
  // zone, starts, what the grid must read, one-tap spans (60 min)
  const Z = [
    ['America/New_York', NY, ['12:00 AM', '1:00 AM EDT', '1:00 AM EST', '2:00 AM'], ['12:00 AM–1:00 AM EDT', '1:00 AM EDT–1:00 AM EST', '1:00 AM–2:00 AM EST', '2:00 AM–3:00 AM EST']],
    ['Europe/London', H('2027-10-31', ['00:00', '01:00', '02:00']), ['1:00 AM BST', '1:00 AM GMT', '2:00 AM'], ['1:00 AM BST–1:00 AM GMT', '1:00 AM–2:00 AM GMT']],
    ['Africa/Cairo', H('2027-10-28', ['19:00', '20:00', '21:00']), ['10:00 PM', '11:00 PM EEST', '11:00 PM EET'], ['10:00 PM–11:00 PM EEST', '11:00 PM EEST–11:00 PM EET', '11:00 PM–12:00 AM EET']],
    // no short zone name in the browser: the UTC offset tells them apart
    ['America/Santiago', H('2028-04-02', ['01:00', '02:00', '03:00']), ['10:00 PM', '11:00 PM GMT-3', '11:00 PM GMT-4'], ['10:00 PM–11:00 PM Santiago time', '11:00 PM GMT-3–11:00 PM GMT-4']],
    // Lord Howe goes back 30 minutes only
    ['Australia/Lord_Howe', H('2028-04-01', ['14:00', '14:30', '15:00', '15:30']), ['1:00 AM', '1:30 AM LHDT', '1:30 AM LHST', '2:00 AM'], []],
    // five days side by side: the narrowest columns on a phone
    ['America/Chicago', [...H('2027-11-05', ['15:00']), ...H('2027-11-06', ['15:00']), ...H('2027-11-07', ['06:00', '07:00']), ...H('2027-11-08', ['16:00']), ...H('2027-11-09', ['16:00'])], ['10:00 AM', '10:00 AM', '1:00 AM CDT', '1:00 AM CST', '10:00 AM', '10:00 AM'], []],
    ['Asia/Seoul', NY, ['1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'], ['1:00 PM–2:00 PM KST']],
  ];
  const flat = t => t.replace(/\s+/g, ' '), b = await chromium.launch();
  // Four pages at a time: 14 at once in one browser starved the screenshots in a full run (8 s timeouts, twice on 12-26).
  const jobs = [[1000, 900], [390, 844]].flatMap(([vw, vh]) => Z.map(([zone, slots, want, spans]) => async () => {
    const c = await b.newContext({ timezoneId: zone, viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const T = vw + 'px ' + zone + ': ', errs = [], puts = []; p.on('pageerror', e => errs.push(e.message));
    const votes = [{ name: 'Mina', tz: 'America/New_York', slots }, { name: 'Tom', tz: 'Asia/Seoul', slots: slots.slice(1, 3) }];
    await p.route('**/api/**', r => { const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' }); if (m === 'PUT') puts.push(q.postDataJSON());
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(m === 'PUT' ? { ok: true, key: 'k' } : { poll: { id: ID, title: 'Team call', slots, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes }) }); });
    try {
      await p.clock.setFixedTime(new Date('2027-10-20T12:00:00Z'));
      await p.goto(base + '#/p/' + ID); await p.locator('.slot').first().waitFor();
      const got = await p.$$eval('.slot', l => l.map(x => x.firstChild.data.replace(/\s+/g, ' ').replace(' 🌙', '').trim())), aria = (await p.$$eval('.slot', l => l.map(x => x.getAttribute('aria-label')))).map(flat);
      ok(got.join('|') === want.join('|'), T + 'grid reads ' + got.join(' | ')); ok(new Set(aria).size === aria.length && want.every((w, i) => aria[i].includes(w)), T + 'each button has its own spoken name');
      ok(await p.$$eval('.slot', l => l.every(x => x.scrollWidth <= x.clientWidth)), T + 'times fit in their buttons');
      if (zone === 'Asia/Seoul') { const g = (await p.locator('.best .gz').allInnerTexts()).map(flat).join(' / '); ok(/1:00 AM EDT/.test(g) && /1:00 AM EST/.test(g) && !/12:00 AM E|2:00 AM E/.test(g), T + 'best times name the New York hour (' + g + ')'); }
      if (out) await p.screenshot({ path: out + '/twicehour-' + zone.split('/')[1] + '-' + vw + '.png', fullPage: true, timeout: 30000 });
      for (let i = 0; i < spans.length; i++) { await p.goto('about:blank'); await p.goto(base + '#/p/' + ID + '?as=Hope&slot=' + i); const l = p.locator('#app .card li b').first(); await l.waitFor(); const t = flat(await l.innerText()); ok(t.endsWith(', ' + spans[i]), T + 'one-tap card ' + i + ': ' + t);
        if (out && i === 1) await p.screenshot({ path: out + '/twicehour-card-' + zone.split('/')[1] + '-' + vw + '.png', timeout: 30000 }); }
      if (spans.length) { await p.locator('#app .card button.big').first().click(); await p.locator('.card[role=status]').waitFor(); ok(puts.length === 1 && puts[0].slots.join() === slots[spans.length - 1], T + 'the tapped time is the one sent'); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  }));
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
