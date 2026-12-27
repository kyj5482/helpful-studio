// W126: the world outline behind the time zone map (land.js) is fetched only when somebody opens the map, not with every page.
// Checks: not fetched on load (organizer and poll link) · drawn after opening, 390 + 1000 · one fetch for many redraws · blocked once = the columns still work, next opening draws it · opens offline too.
// Usage: node meet/lazymap.playwright.js [meetUrl] [shotDir]   (nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const open = async (w, hash = '', sw = 'block') => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: 'America/Los_Angeles', serviceWorkers: sw }), p = await c.newPage(); p.setDefaultTimeout(10000);
    const got = []; p.on('request', r => { if (/\/land\.js/.test(r.url())) got.push(r.url()); }); p.on('pageerror', e => ok(false, 'page error ' + e.message));
    if (sw === 'block') await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U + hash, { waitUntil: 'load' }); return { c, p, got }; };
  const drawn = p => p.waitForFunction(() => { const e = document.querySelector('.zmap path.land'); return !!e && e.getBBox().width > 300; }, null, { timeout: 6000 }).then(() => true, () => false);
  try {
    for (const w of [390, 1000]) {
      const { c, p, got } = await open(w); await p.waitForSelector('.tzbtn'); await p.waitForTimeout(500);
      ok(got.length === 0, `${w}: the outline is not fetched with the page (${got.length})`);
      await p.locator('.tzbtn').first().click(); ok(await drawn(p), `${w}: opening the map draws the outline`);
      if (S) { await p.locator('.zmap').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: `${S}/lazymap-${w}.png` }); }
      await p.locator('button:has-text("Later zone")').first().click(); ok(await drawn(p), `${w}: still drawn after picking another zone`);
      await p.locator('.tzbtn').first().click(); await p.locator('.tzbtn').first().click(); ok(await drawn(p), `${w}: drawn again after closing and opening`);
      ok(got.length === 1, `${w}: fetched once (${got.length})`); await c.close(); }
    { const { c, p, got } = await open(390, '#/p/abcdefghij'); await p.waitForTimeout(800); ok(got.length === 0, `poll link: the outline is not fetched (${got.length})`); await c.close(); }
    { const { c, p } = await open(390); let cut = true; await p.route('**/land.js', r => cut ? r.abort() : r.continue());
      const btn = p.locator('.tzbtn').first(), zone = () => btn.locator('b').first().innerText(); const was = await zone();
      await btn.click(); await p.waitForSelector('.bands'); await p.waitForTimeout(300);
      await p.locator('button:has-text("Later zone")').first().click(); ok(await zone() !== was, `outline blocked: the map still picks a zone (${was} -> ${await zone()})`);
      cut = false; await btn.click(); await btn.click(); ok(await drawn(p), 'outline blocked once: the next opening draws it'); await c.close(); }
    { const { c, p } = await open(390, '', 'allow'); const sw = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 10000))]));
      await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(1000); await c.setOffline(true); await p.reload({ waitUntil: 'load' });
      await p.locator('.tzbtn').first().click(); ok(sw && await drawn(p), 'offline: the map opens with its outline'); await c.close(); }
  } catch (e) { ok(false, e.message.split('\n')[0]); }
  await b.close(); console.log(bad ? `lazymap: ${bad} FAIL` : 'lazymap: all PASS'); process.exit(bad ? 1 : 0);
})();
