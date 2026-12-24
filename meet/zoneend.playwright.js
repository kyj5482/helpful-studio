// W57: (1) on phones the 'Time zone: …' message covered the ◀ ▶ buttons that caused it; (2) at the first/last zone ◀ ▶ did nothing, without a word;
// (3) the clock's poll button said 'these 9 cities' when 10–12 were on the clock (a poll takes 9).
// Usage: node meet/zoneend.playwright.js [meetUrl] [shotDir]   (create page and clock only, nothing reaches the server)
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], D = devices['iPhone 13'];
const Z = 'America/Los_Angeles,Asia/Seoul,Europe/London,America/New_York,Asia/Kolkata,Australia/Sydney,America/Sao_Paulo,Africa/Johannesburg,Asia/Kathmandu,Pacific/Auckland,America/St_Johns,Europe/Paris'.split(',');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 390, 1000].map(async w => {
    const touch = w < 1000, c = await b.newContext({ ...(touch ? D : {}), viewport: { width: w, height: touch ? 664 : 900 }, userAgent: (touch ? D.userAgent : 'Mozilla/5.0') + ' HSQA', timezoneId: 'America/Los_Angeles' }), p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => ok(false, `${w}: page error ${e.message}`));
    try {
      await p.goto(U); await p.waitForSelector('.agrid .ac[data-k]'); await p.locator('.tzbtn').first().click();
      const box = () => p.evaluate(() => { const r = document.getElementById('toast').getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, m: document.getElementById('toast').textContent, on: document.getElementById('toast').classList.contains('show'), h: innerHeight }; });
      for (const [name, dir, end] of [['Later zone', '▶', 'last'], ['Earlier zone', '◀', 'first']]) {
        const n = p.locator(`.tzpanel button:has-text("${name}")`);
        // put the button exactly where the message normally shows
        const place = async () => { const r = await n.boundingBox(); await p.evaluate(d => scrollBy({ top: d, behavior: 'instant' }), r.y + r.height / 2 - (await p.evaluate(() => innerHeight) - 118)); await p.waitForTimeout(100); };
        await place(); await (touch ? n.tap() : n.click()); await p.waitForTimeout(350);
        const r = await n.boundingBox(), t = await box(); ok(t.on && /^Time zone: /.test(t.m) && t.t >= 0 && (t.b <= r.y || t.t >= r.y + r.height || t.r <= r.x || t.l >= r.x + r.width), `${w}: the message does not cover ${dir} (${t.m})`);
        if (S) await p.screenshot({ timeout: 30000, path: `${S}/zoneend-${w}-${end}.png` });
        const i = await p.evaluate(async name => { const z = () => document.querySelector('.tzbtn').innerText.replace(/\d+:\d+/, ''); let last = '', i = 0; // presses inside the page: 80 s → a few on LIVE
          while (i++ < 30) { [...document.querySelectorAll('.tzpanel button')].find(b => b.textContent.includes(name)).click(); await new Promise(r => setTimeout(r, 30)); if (z() === last) break; last = z(); } return i; }, name); await p.waitForTimeout(250);
        const e = await box(); ok(i < 30 && e.on && e.m.includes(`the ${end} zone`), `${w}: at the ${end} zone the button says so (${e.m})`);
      }
      const label = async n => { await p.goto('about:blank'); await p.goto(U + 'clock/#c=' + Z.slice(0, n).join()); await p.waitForSelector('#list .row'); return p.locator('#mkpoll').innerText(); };
      const a = await label(9), d = await label(12); ok(/these 9 cities/.test(a) && /9 of your 12 cities/.test(d), `${w}: the clock's poll button tells how many cities go along (${a} | ${d})`);
    } catch (e) { ok(false, `${w}: stopped: ` + e.message.split('\n')[0]); }
    await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
