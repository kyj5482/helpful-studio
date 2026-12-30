// W95: paper and PDF. Browsers drop backgrounds there, so buttons, shaded times and day/night bars must be kept on purpose; fixed bars must not cover text;
// the dark theme must stay on the screen. Usage: node meet/print.playwright.js [siteBase] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const T0 = Date.parse('2027-03-03T12:00:00Z'), slots = [21, 22, 23, 45].map(h => new Date(T0 + h * 36e5).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all(['light', 'dark'].map(async scheme => {
    const c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: 1000, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000);
    const errs = []; let done = false; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (!/\/api\/polls\//.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Budget', slots, duration: 60, finalSlot: done ? slots[0] : null, orgTz: 'America/New_York' }, votes: [{ name: 'Will', tz: 'Europe/London', slots: [slots[0]] }] }) }); });
    await p.clock.setFixedTime(new Date(T0));
    for (const [n, u, ready, kept] of [['poll', 'meet/#/p/' + ID, '.slot', '.slot,.logo'], ['final time', 'meet/#/p/' + ID, '.card.final', '.calrow > *,.logo'], ['clock', 'meet/clock/#c=America/New_York,Europe/London', '#list .row', '#list .bar,button,.cta'], ['clock-change check', 'meet/dst/', '#zs button', 'button,.cta'],
      ['pair', 'meet/time/new-york-and-london/', '.cta', '.cta'], ['city', 'meet/time/city/cairo/', '.cta', '.cta'], ['pair list', 'meet/time/', 'main', ''], ['home', '', '.cta', '.cta'], ['feedback', 'feedback/', '#nsend', '#nsend'], ['host kit', 'host/', '#demo', 'button,.beta'], ['guide', 'blog/scheduling-meetings-with-africa/', 'main', '']]) {
      const T = scheme + ' ' + n + ': ';
      try {
        await p.emulateMedia({ media: 'screen' }); done = n === 'final time'; await p.goto('about:blank'); await p.goto(base + u); await p.locator(ready).first().waitFor(); if (n === 'poll') await p.locator('.slot').nth(1).click();
        await p.emulateMedia({ media: 'print' });
        if (kept) { const k = await p.locator(kept).evaluateAll(els => els.map(e => getComputedStyle(e).printColorAdjust)); ok(k.length && k.every(x => x === 'exact'), T + 'fills are kept on paper (' + k.filter(x => x === 'exact').length + '/' + k.length + ')'); }
        const ink = await p.evaluate(() => Math.max(...getComputedStyle(document.body).color.match(/[\d.]+/g).slice(0, 3).map(Number))); ok(ink < 110, T + 'text prints dark (' + ink + ')');
        const fixed = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && e.getClientRects().length).map(e => e.className)); ok(!fixed.length, T + 'nothing floats over the text ' + fixed.join());
        if (n === 'pair') ok(await p.locator('table').evaluateAll(t => t.length > 1 && t.every(e => getComputedStyle(e).breakInside === 'avoid')), T + 'an hour table is not split over two pages');
        if (out && scheme === 'light') await p.pdf({ path: out + '/print-' + n.replace(/ /g, '-') + '.pdf', format: 'Letter' });
      } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    }
    ok(!errs.length, scheme + ' no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
