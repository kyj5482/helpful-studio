// W90: Windows high contrast (forced colors) removes backgrounds and shadows. What is chosen must still look chosen and be readable, every button needs an edge,
// and the legend must not name colours that are gone. Usage: node meet/contrast.playwright.js [siteBase] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const T0 = Date.parse('2027-03-03T12:00:00Z'), slots = [21, 22, 23, 45].map(h => new Date(T0 + h * 36e5).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const look = els => { // for each element: its fill, whether something is painted over it, and the worst text contrast inside it
    const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; }, lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    return els.map(e => { const s = getComputedStyle(e), raw = rgb(s.backgroundColor), under = matchMedia('(prefers-color-scheme:dark)').matches ? 0 : 255, bg = raw.slice(0, 3).map(v => Math.round(v * raw[3] + under * (1 - raw[3]))), l = lum(bg); /* the emulated Highlight is 80% opaque: mix it with the page */ return { t: e.textContent.trim().slice(0, 20), bg: bg.join(), solid: s.backgroundImage === 'none', edge: parseFloat(s.borderTopWidth) > 0,
      cr: Math.min(...[e, ...e.querySelectorAll('span,small')].filter(x => x.textContent.trim()).map(x => { const k = lum(rgb(getComputedStyle(x).color)); return (Math.max(k, l) + .05) / (Math.min(k, l) + .05); })) }; });
  };
  const b = await chromium.launch();
  await Promise.all([[1000, 900, 'dark'], [390, 844, 'dark'], [1000, 900, 'light'], [390, 844, 'light']].map(async ([vw, vh, scheme]) => {
    const c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: vw, height: vh }, forcedColors: 'active', reducedMotion: 'reduce', /* a cell fades for 0.12 s: read it in between and the contrast is wrong */ colorScheme: scheme, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const T = vw + 'px ' + scheme + ' ', errs = []; let done = false; p.on('pageerror', e => errs.push(e.message));
    const chosen = async (on, off, m) => { await p.mouse.move(0, 0); const a = await p.locator(on).evaluateAll(look), z = await p.locator(off).evaluateAll(look);
      ok(a.length && z.length && a.every(x => x.solid && x.bg !== z[0].bg), T + m + ': chosen looks different' + (a[0] ? ' (' + a[0].bg + (a[0].solid ? '' : ' painted over') + ' / ' + z[0]?.bg + ')' : ' (none found)'));
      const w = [...a, ...z].filter(x => x.cr < 4.5); ok(!w.length, T + m + ': text readable' + (w[0] ? ' (' + w[0].t + ' ' + w[0].cr.toFixed(1) + ':1)' : '')); };
    const edges = async m => { const n = (await p.locator('button:visible:not(.band):not(.x):not(.cz .x)').evaluateAll(look)).filter(x => !x.edge); ok(!n.length, T + m + ': every button has an edge' + (n.length ? ' (' + n.length + ' without: ' + n.slice(0, 3).map(x => x.t).join(', ') + ')' : ''));
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + m + ': no horizontal overflow'); };
    const shot = async n => { if (out) await p.screenshot({ path: out + '/contrast-' + n + '-' + scheme + '-' + vw + '.png' }); };
    try {
      await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
        return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Budget', slots, duration: 60, finalSlot: done ? slots[1] : null, orgTz: 'America/New_York' }, votes: [{ name: 'Will', tz: 'Europe/London', slots: [slots[0]] }] }) }); });
      await p.clock.setFixedTime(new Date(T0));
      await p.goto(base + 'meet/#/p/' + ID); await p.locator('.slot').nth(1).click(); await chosen('.slot.mine', '.slot:not(.mine)', 'guest times'); await edges('guest');
      const lg = await p.locator('.vlg').innerText(); ok(!/green|blue/i.test(lg), T + 'the legend names no lost colour (' + lg.slice(0, 60) + ')'); await shot('guest');
      done = true; await p.goto('about:blank'); await p.goto(base + 'meet/#/p/' + ID); await p.locator('.card.final').waitFor(); const cb = await p.locator('.calrow > *').evaluateAll(look); // W188
      ok(cb.length === 3 && cb.every(x => x.edge && x.cr >= 4.5), T + 'final time: the 3 buttons have an edge and readable text (' + cb.map(x => x.cr.toFixed(1)) + ')'); await edges('final time'); await shot('final'); done = false;
      await p.goto('about:blank'); await p.goto(base + 'meet/'); await p.locator('.chipb', { hasText: '+ London' }).click(); await p.locator('.chipb', { hasText: 'Next 5 weekdays' }).click(); await p.locator('.ac.on').first().waitFor();
      await chosen('.ac.on', '.ac[data-k]:not(.on)', 'my hours'); await chosen('.cal button.sel', '.cal button:not(.sel):not(.past)', 'days'); await chosen('.seg button.on', '.seg button:not(.on)', 'time options'); await chosen('.chipb.on', '.chipb:not(.on):not(.added)', 'length');
      const kinds = await p.locator('.agrid').evaluate(g => ['f2', 'f1', 'f0'].map(k => { const e = g.querySelector('.ac.' + k + ':not(.on)'); return e && getComputedStyle(e).borderTopStyle; }).filter(Boolean)); ok(kinds.length > 1 && new Set(kinds).size === kinds.length, T + 'good, early and sleeping hours differ by edge (' + kinds + ')');
      await edges('organizer'); await p.locator('.agrid').scrollIntoViewIfNeeded(); await shot('organizer');
      await p.goto(base + 'meet/clock/#c=America/New_York,Europe/London'); await p.locator('#list .row').first().waitFor(); await chosen('#dstw button.on', '#dstw button:not(.on)', 'clock weekday'); await chosen('#cvz button.on', '#cvz button:not(.on)', 'clock city'); await edges('clock');
      ok(await p.locator('#list .bar').first().evaluate(e => getComputedStyle(e).backgroundImage !== 'none'), T + 'the day and night bar is still drawn'); await shot('clock');
      await p.goto(base + 'meet/dst/'); await p.locator('#zs button').first().waitFor(); await chosen('#days button.on', '#days button:not(.on)', 'clock-change weekday'); await edges('clock-change check'); await shot('dst');
      await p.goto(base + 'host/#all'); await p.click('#demo'); await p.locator('#k-fix').waitFor(); await chosen('#k-clean .chips [aria-pressed=true]', '#k-clean .chips [aria-pressed=false]', 'Host Kit rental'); await p.click('.tool[data-v=laundry]'); await chosen('.tool[aria-pressed=true]', '.tool[aria-pressed=false]', 'Host Kit tool'); await edges('Host Kit'); await p.locator('#k-clean').scrollIntoViewIfNeeded(); await shot('host');
      // W91: the main button of the pages people land on from a search (home, city pair, city, feedback); the guides' box has its own border.
      for (const [n, u, q] of [['home', '', '.cta'], ['pair', 'meet/time/new-york-and-london/', '.cta'], ['city', 'meet/time/city/cairo/', '.cta'], ['feedback', 'feedback/', '#nsend'], ['guide list', 'blog/', '.cta'], ['guide', 'blog/scheduling-meetings-with-africa/', '.gcta']]) {
        await p.goto(base + u); const e = await p.locator(q).evaluateAll(look); ok(e.length && e.every(x => x.edge), T + n + ': the main button has an edge' + (e.length ? '' : ' (none found)'));
        ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + n + ': no horizontal overflow'); await shot(n);
      }
    } catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
