// CSP regression: /meet/, /meet/clock/, /meet/privacy/, /meet/time/ index + pair + hub pages carry a strict <meta> CSP (GitHub Pages cannot send headers);
// Home, guide index, feedback and meeting guides allow only GoatCounter (gc.zgo.at script + helpfulstudio.goatcounter.com beacon).
// pages must work with zero CSP violations, and an injected inline script must be blocked.
// Usage: node meet/csp.playwright.js [siteBase]  (default LIVE)
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  for (const path of ['meet/', 'meet/clock/', 'meet/dst/', 'meet/korea-time/', 'host/', 'meet/privacy/', 'meet/time/', 'meet/time/los-angeles-and-seoul/', 'meet/time/city/london/', 'blog/scheduling-meetings-with-africa/', 'blog/find-a-meeting-time-for-three-time-zones/', '', 'blog/', 'feedback/']) {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    const bad = []; p.on('console', m => { if (/Content.Security.Policy|Refused to/i.test(m.text())) bad.push(m.text().slice(0, 120)); });
    p.on('pageerror', e => bad.push('pageerror ' + e.message.slice(0, 120)));
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const cm = p.locator('meta[http-equiv="Content-Security-Policy"]'); const csp = (await cm.count()) ? await cm.getAttribute('content') : null;
    const gc = path === '' || path.startsWith('blog/') || path === 'feedback/';
    ok(csp && (gc ? /script-src 'self' https:\/\/gc\.zgo\.at(;|$)/ : /script-src 'self'(;|$)/).test(csp) && /object-src 'none'/.test(csp), path + ' has strict CSP meta');
    if (path === 'meet/') { await p.click('text=+ Seoul'); ok(await p.isVisible('text=Create poll →'), path + ' app runs (chip → Create poll)'); }
    if (path === 'meet/clock/') ok((await p.locator('.time').count()) > 0, path + ' clock rows render');
    if (path.startsWith('meet/time/') || (path.startsWith('blog/') && path !== 'blog/')) ok((await p.locator('script[type="application/ld+json"]').count()) > 0 || path === 'meet/time/', path + ' JSON-LD still present');
    const ran = await p.evaluate(() => { window.__x = 0; const s = document.createElement('script'); s.textContent = 'window.__x=1'; document.body.append(s); return new Promise(r => setTimeout(() => r(window.__x), 100)); });
    ok(ran === 0, (path || 'home') + ' injected inline script blocked');
    ok(bad.filter(t => !/__x|inline/.test(t)).length === 0, path + ' no CSP violations/errors in normal use ' + bad.filter(t => !/__x|inline/.test(t)).join(' | '));
  }
  await b.close(); console.log(fail ? 'CSP FAIL' : 'CSP PASS'); process.exit(fail ? 1 : 0);
})();
