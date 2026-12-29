// PWA check: manifest valid + icons load, service worker installs, page still opens OFFLINE, and while online the SW never answers requests.
// Usage: node meet/pwa.playwright.js [meetUrl]   (default LIVE; local: http://localhost:8765/meet/)
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/meet/';
(async () => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0, { waitUntil: 'load' });
  const man = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); if (!l) return null; const m = await (await fetch(l.href)).json();
    const icons = await Promise.all(m.icons.map(async i => { const r = await fetch(new URL(i.src, l.href)); return r.ok && /image\/png/.test(r.headers.get('content-type')); })); return { m, icons }; });
  ok(man && man.m.short_name === 'Overlap' && man.m.display === 'standalone' && man.m.start_url, 'manifest linked + valid');
  ok(man && man.icons.length >= 2 && man.icons.every(Boolean), 'manifest icons load as PNG (192 + 512)');
  ok(await p.evaluate(() => !!document.querySelector('meta[name=theme-color]')), 'theme-color meta');
  const ready = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 10000))]));
  ok(ready, 'service worker active');
  await p.reload({ waitUntil: 'load' }); // now controlled
  const viaSW = []; p.on('response', r => { if (r.fromServiceWorker()) viaSW.push(r.url()); });
  await p.reload({ waitUntil: 'load' });
  ok(viaSW.length === 0, 'online: SW passes every request through (' + viaSW.length + ' served by SW)');
  await p.waitForTimeout(800); // let 'refresh' message finish caching
  await ctx.setOffline(true);
  let offlineOk = false; try { await p.reload({ waitUntil: 'load', timeout: 15000 }); offlineOk = await p.locator('#app').evaluate(e => e.innerText.trim().length > 20); } catch (e) { console.log('  offline reload error: ' + e.message.split('\n')[0]); }
  ok(offlineOk, 'offline: /meet/ shell still opens with the app rendered');
  let clockOff = false; try { await p.goto(URL0 + 'clock/', { waitUntil: 'load', timeout: 15000 }); clockOff = await p.locator('#list .row').count() >= 2; } catch (e) { console.log('  offline clock error: ' + e.message.split('\n')[0]); }
  ok(clockOff, 'offline: /meet/clock/ still opens with cities rendered');
  let dstOff = false; try { await p.goto(URL0 + 'dst/', { waitUntil: 'load', timeout: 15000 }); dstOff = await p.evaluate(() => !document.querySelector('#tool').hidden && /\d/.test(document.querySelector('#t').textContent)); } catch (e) { console.log('  offline dst error: ' + e.message.split('\n')[0]); }
  ok(dstOff, 'offline: /meet/dst/ still opens');
  await ctx.setOffline(false);
  await p.goto('about:blank'); await p.goto(URL0 + 'clock/#c=Asia/Seoul,America/Los_Angeles,Europe/London', { waitUntil: 'load' });
  const cm = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); return l ? (await (await fetch(l.href)).json()).short_name : null; });
  ok(cm === 'World Clock', 'clock has its own manifest (' + cm + ')');
  const href = await p.locator('#mkpoll').getAttribute('href');
  ok(/\?ref=clock#\/\?tz=Asia%2FSeoul&g=America%2FLos_Angeles&g=Europe%2FLondon$/.test(href), 'clock "Make a poll" deep link carries cities: ' + href);
  const top = await p.locator('#mkpolltop').evaluate(e => ({ href: e.getAttribute('href'), txt: e.innerText, bottom: e.getBoundingClientRect().bottom, vh: innerHeight }));
  ok(top.href === href && /3 cities/.test(top.txt), 'clock top poll pill mirrors the deep link (' + top.txt.trim() + ')');
  ok(top.bottom > 0 && top.bottom <= top.vh, 'clock top poll pill is above the fold (bottom ' + Math.round(top.bottom) + ' / ' + top.vh + ')');
  await p.click('#mkpoll'); await p.waitForTimeout(1500);
  const guests = await p.evaluate(() => document.body.innerText);
  ok(/Los Angeles/.test(guests) && /London/.test(guests), 'deep link opens /meet/ with the clock cities as guests');
  // Hub pages link clock/#add=<zone>: merges into the saved clock (set above) instead of replacing it.
  await p.goto('about:blank'); await p.goto(URL0 + 'clock/#add=Asia/Tokyo', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const merged = await p.evaluate(() => decodeURIComponent(location.hash));
  ok(/Asia\/Tokyo/.test(merged) && /Asia\/Seoul/.test(merged) && /Europe\/London/.test(merged), 'clock #add merges a city into saved cities: ' + merged);
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  // W114: a visitor who only ever opens the daylight saving checker (from search) can also open it offline.
  for (const w of [390, 1000]) { const c3 = await b.newContext({ viewport: { width: w, height: 844 } }), q = await c3.newPage(); await q.goto(URL0 + 'dst/', { waitUntil: 'load' });
    const sw = await q.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 10000))])); let same = false;
    if (sw) { await q.reload({ waitUntil: 'load' }); await q.waitForTimeout(800); const was = await q.innerText('#tool'); await c3.setOffline(true); try { await q.reload({ waitUntil: 'load', timeout: 15000 }); same = await q.innerText('#tool') === was; } catch {} if (process.argv[3]) await q.screenshot({ path: process.argv[3] + '/dstoff-' + w + '.png' }); }
    ok(sw && same, w + ' dst alone: opens offline with the same answer'); await c3.close(); }
  // New visitor in LA (fresh storage, example cities + one of their own, W162): own zone comes first and is the poll organizer zone — never every visitor = Seoul organizer.
  { const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/Los_Angeles' }); const q = await c2.newPage();
    await q.goto(URL0 + 'clock/', { waitUntil: 'load' }); await q.fill('#q', 'Tokyo'); await q.press('#q', 'Enter'); await q.waitForFunction(() => /Tokyo/.test(document.getElementById('mkpolltop').href)); const h = await q.getAttribute('#mkpolltop', 'href'); // W161 + W162: example cities are not carried, the added one is
    ok(/#\/\?tz=America%2FLos_Angeles&g=Asia%2FTokyo$/.test(h || ''), 'clock: LA browser organizes from LA, only the added Tokyo is a guest: ' + h); await c2.close(); }
  await b.close(); console.log(fails ? `PWA: ${fails} FAIL` : 'PWA: all PASS'); process.exit(fails ? 1 : 0);
})();
