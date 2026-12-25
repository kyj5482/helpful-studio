// W89: world clock rows. The small text may wrap only BETWEEN its parts ('−7 h', 'Sat, Jan 9' stay whole, no line starts with '·'), '+ Name' starts at the same
// left edge as the city in every row, and no row is taller than it was before W89 (sum of the rows).
// Usage: node meet/clockrows.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked)
const { chromium } = require('playwright');
const Z = ['Asia/Seoul', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'America/Los_Angeles', 'America/Argentina/Buenos_Aires', 'Asia/Ho_Chi_Minh', 'Asia/Kathmandu', 'America/Vancouver'];
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const w of [320, 390, 1000]) for (const named of [false, true]) {
    const n = w + (named ? ' names' : ''), x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
    try {
      await x.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await x.addInitScript(([z, m]) => { localStorage.setItem('clockZones', JSON.stringify(z)); if (m) localStorage.setItem('clockNames', '{"America/New_York":"Mina","Asia/Kolkata":"Bartholomew Longname"}'); }, [Z, named]);
      const p = await x.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, n + ' page error ' + e.message));
      await p.clock.setFixedTime(new Date('2027-01-10T01:07:00Z')); await p.goto(base); await p.waitForSelector('#list .row');
      const r = await p.evaluate(() => [...document.querySelectorAll('#list .row')].map(e => {
        // every visual line of the small text, read character by character
        const s = e.querySelector('.city small'), lines = []; let top = null;
        const tw = document.createTreeWalker(s, 4); let t; while (t = tw.nextNode()) for (let i = 0; i < t.length; i++) { const g = document.createRange(); g.setStart(t, i); g.setEnd(t, i + 1); const q = g.getClientRects()[0]; if (!q || !q.width) continue; if (top === null || Math.abs(q.top - top) > 6) { lines.push(''); top = q.top; } lines[lines.length - 1] += t.data[i]; }
        const c = e.querySelector('.city'), nm = e.querySelector('.nm'), g = document.createRange(); g.selectNodeContents(nm);
        return { z: e.dataset.z, all: s.textContent.trim(), lines: lines.map(l => l.trim()), h: Math.round(e.getBoundingClientRect().height), dx: Math.round(g.getBoundingClientRect().left - c.getBoundingClientRect().left), nh: nm.getBoundingClientRect().height, x: (() => { const k = e.querySelector('.rm'), g = document.createRange(); g.selectNodeContents(k); return Math.round(e.querySelector('.time').getBoundingClientRect().right - g.getBoundingClientRect().right); })() };
      }));
      for (const e of r) console.log('     ', n, JSON.stringify(e));
      const bad = r.filter(e => e.lines.some(l => /^·|^h\b|^\d+$|[+−]$/.test(l)) || e.all.split(' · ').some(q => !e.lines.some(l => l.includes(q))));
      ok(!bad.length, n + ' small text: parts whole, no line starts with "·"' + bad.map(e => ' | ' + e.z + ': ' + e.lines.join(' / ')).join(''));
      ok(r.every(e => Math.abs(e.dx - r[0].dx) <= 1) && Math.abs(r[0].dx) <= 1, n + ' name button in line with the city: ' + r.map(e => e.dx));
      ok(r.every(e => e.nh >= 32), n + ' name button at least 32 px high');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' no sideways scroll');
      ok(r.every(e => e.x <= 2 && e.x >= -2), n + ' ✕ ends where the time ends: ' + r.map(e => e.x));
      const H = r.reduce((a, e) => a + e.h, 0), max = { 320: 1466, 390: 1293, 1000: 1043 }[w] + (named ? 49 : 0); ok(H <= max, n + ' all rows together ' + H + ' px, before W89 ' + max);
      if (out) await p.locator('#list').screenshot({ path: out + '/clockrows-' + w + (named ? '-names' : '') + '.png' });
      if (out) { await p.locator('#list .nm').first().click(); await p.locator('#list .row').first().screenshot({ path: out + '/clockrows-edit-' + w + '.png' }); }
    } catch (e) { ok(false, n + ' ' + e.message.split('\n')[0]); }
    await x.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
