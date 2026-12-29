// W55: the time zone map must not trap a phone's scroll. A swipe up or down that starts on the map scrolls the page and never changes the zone; a tap or a sideways drag still picks one.
// Before: the bands had touch-action:none, so the page stood still and the swipe changed the visitor's time zone; a finger that rested during a drag ended the drag.
// Before, too: on phones the 27 columns were wider than the map (424 px on 324), so the eastern ones were cut off and a tap picked a zone up to 8 columns away.
// Also: calendar days by slow and slipping taps. Usage: node meet/mapswipe.playwright.js [meetUrl] [shotDir]   (nothing reaches the server)
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], D = devices['iPhone 13'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  try {
    const c = await b.newContext({ ...D, userAgent: D.userAgent + ' HSQA', timezoneId: 'America/Los_Angeles' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => ok(false, 'page error ' + e.message));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U); await p.waitForSelector('.agrid .ac[data-k]');
    const cdp = await c.newCDPSession(p), send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const swipe = async (at, { hold = 60, dx = 0, dy = 0, steps = 10, rest = 0 } = {}) => {
      await send('touchStart', [at]); await p.waitForTimeout(hold);
      for (let i = 1; (dx || dy) && i <= steps; i++) { await send('touchMove', [[at[0] + dx * i / steps, at[1] + dy * i / steps]]); await p.waitForTimeout(16); if (rest && i === steps / 2) await p.waitForTimeout(rest); }
      await send('touchEnd', []); await p.waitForTimeout(700); };
    const zone = () => p.locator('.tzbtn b').first().innerText(), y = () => p.evaluate(() => scrollY);
    await p.locator('.tzbtn').first().click(); await p.waitForSelector('.bands'); await p.waitForTimeout(200);
    await p.evaluate(() => document.activeElement?.blur());
    const spot = async utc => { await p.locator('.bands').evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); const r = await p.locator('.band').nth(utc + 12).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const home = await zone();
    for (const w of [320, 360, 390, 430, 390]) { await p.setViewportSize({ width: w, height: 664 }); await p.waitForTimeout(120);
      const off = await p.evaluate(() => { const g = document.querySelector('.bands'), R = g.getBoundingClientRect(), k = [...g.children]; return k.filter((e, i) => { const q = e.getBoundingClientRect(); return Math.floor((q.x + q.width / 2 - R.x) / R.width * k.length) !== i; }).length; });
      ok(off === 0, `${w} px: every column lies where a tap on it counts (${off} of 27 do not)`); }
    ok(await p.locator('.band.me .o').evaluate(e => getComputedStyle(e, '::after').visibility === 'visible'), 'the green dot for your device shows on a phone');
    for (const [name, o] of [['swipe up', { dy: -160 }], ['swipe down', { dy: 160 }], ['swipe up that drifts sideways', { dy: -160, dx: 30 }], ['swipe up after resting 0.9 s', { dy: -160, hold: 900 }]]) {
      const at = await spot(1), y0 = await y(); await swipe(at, o); const y1 = await y(), z = await zone();
      ok(Math.abs(y1 - y0) > 60, `${name} on the map scrolls the page (${Math.round(y1 - y0)} px)`); ok(z === home, `${name} on the map keeps the time zone (${home} -> ${z})`);
      const homeOff = /-07/.test(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',timeZoneName:'longOffset'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value) ? 7 : 8; // W176: LA is UTC−7 from March to November
      const sel = await p.locator('.band.sel').getAttribute('aria-label'); ok(z !== home || sel.includes('UTC−'+homeOff), `${name}: the map still marks the zone in use (${sel})`);
      if (z !== home) { await p.locator('button:has-text("Use my device")').click(); await p.locator('.tzbtn').first().click(); await p.waitForSelector('.bands'); await p.waitForTimeout(200); } }
    await swipe(await spot(9)); const tap = await zone(); ok(/Tokyo|Seoul/.test(tap), `a tap picks the column (${tap})`);
    await swipe(await spot(1), { hold: 900 }); const slow = await zone(); ok(slow !== tap && slow !== home, `a 0.9 s tap picks the column (${slow})`);
    { const a = await spot(1), z = await spot(9); await swipe(a, { dx: z[0] - a[0] }); const r = await zone(); ok(/Tokyo|Seoul/.test(r), `a sideways drag picks the column it ends on (${r})`); }
    { const a = await spot(9), z = await spot(1); await swipe(a, { dx: z[0] - a[0], rest: 800 }); const r = await zone(); ok(r === slow, `a sideways drag that rests half-way still picks the column it ends on (${r}, expected ${slow})`); }
    if (S) { await spot(1); await p.screenshot({ path: `${S}/mapswipe-390.png` }); }
    // the last days of a month can all be picked already (from 12-27 23:00 UTC, Paris): then use next month
    if (!await p.locator('.cal button:not(.past):not(.sel)').count()) await p.locator('[aria-label="Next month"]').first().click();
    const day = p.locator('.cal button:not(.past):not(.sel)').last(), label = await day.innerText(), it = p.locator('.cal button').filter({ hasText: new RegExp('^' + label + '$') }).last(), on = () => it.evaluate(e => e.classList.contains('sel'));
    for (const [name, o] of [['quick tap', {}], ['0.4 s tap', { hold: 400 }], ['0.9 s tap', { hold: 900 }], ['tap that slips 9 px', { dx: 9, steps: 3 }]]) { const was = await on(); await it.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(100); const r = await it.boundingBox(); await swipe([r.x + r.width / 2, r.y + r.height / 2], o); ok(await on() !== was, `calendar: ${name} flips the day`); }
    { const was = await on(), r = await it.boundingBox(); await swipe([r.x + r.width / 2, r.y + r.height / 2], { dy: -120 }); ok(await on() === was, 'calendar: a swipe flips nothing'); }
    await c.close();
    // a mouse still drags along the map on a computer
    const c2 = await b.newContext({ viewport: { width: 1000, height: 900 }, userAgent: 'Mozilla/5.0 HSQA', timezoneId: 'America/Los_Angeles' }), q = await c2.newPage(); q.setDefaultTimeout(8000);
    await q.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await q.goto(U); await q.locator('.tzbtn').first().click(); await q.waitForSelector('.bands'); await q.waitForTimeout(200); await q.locator('.bands').evaluate(e => e.scrollIntoView({ block: 'center' })); await q.waitForTimeout(150);
    const m = async u => { const r = await q.locator('.band').nth(u + 12).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }, a = await m(-5), z = await m(9);
    await q.mouse.move(...a); await q.mouse.down(); await q.mouse.move((a[0] + z[0]) / 2, a[1], { steps: 5 }); await q.waitForTimeout(700); await q.mouse.move(...z, { steps: 5 }); await q.mouse.up(); await q.waitForTimeout(600);
    const r = await q.locator('.tzbtn b').first().innerText(); ok(/Tokyo|Seoul/.test(r), `mouse drag with a pause picks the column it ends on (${r})`);
    if (S) await q.screenshot({ path: `${S}/mapswipe-1000.png` });
  } catch (e) { ok(false, 'stopped: ' + e.message.split('\n')[0]); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
