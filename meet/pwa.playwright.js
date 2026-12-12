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
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(fails ? `PWA: ${fails} FAIL` : 'PWA: all PASS'); process.exit(fails ? 1 : 0);
})();
