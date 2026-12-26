// W108 guard: on a phone (360, 390, 412) every column of a city hub table is on the screen and no time or gap breaks in the middle ('9:30 / AM').
// Usage: node meet/hubphone.playwright.js [siteBase] [shotdir]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const B = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/'), S = process.argv[3];
const pairs = JSON.parse(fs.readFileSync(path.join(__dirname, 'time/pages.json'))), hubs = [...new Set(pairs.flatMap(p => p.split('-and-')))].sort();
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile HSQA' })).newPage(); let bad = 0, times = 0;
  p.setDefaultNavigationTimeout(30000);
  for (const h of hubs) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(`${B}meet/time/city/${h}/`, { waitUntil: 'load' });
    for (const w of [360, 390, 412, 1000]) {
      await p.setViewportSize({ width: w, height: 844 });
      const r = await p.evaluate(() => {
        const box = document.querySelector('.w'), out = { cut: box.scrollWidth - box.clientWidth, t: 0, split: [], size: parseFloat(getComputedStyle(box.querySelector('td')).fontSize) };
        for (const td of box.querySelectorAll('td')) { const x = td.firstChild; if (x.nodeType !== 3) continue;
          for (const m of x.data.matchAll(/\d+(:\d\d)?\s[AP]M|[+−]?\d+(:\d\d)?\sh\b/g)) { out.t++; const g = document.createRange(); g.setStart(x, m.index); g.setEnd(x, m.index + m[0].length);
            if (new Set([...g.getClientRects()].map(q => Math.round(q.top))).size > 1) out.split.push(m[0]); } }
        return out; });
      times += r.t;
      if (r.cut > 0 || r.split.length || !r.t || r.size < 13) { bad++; console.log(`FAIL  ${h} at ${w}: ${r.cut}px of the table off the screen, ${r.split.length} of ${r.t} times split (${r.split.slice(0, 2)}), ${r.size}px text`); }
      if (S && h === 'mumbai' && w !== 412) await p.screenshot({ path: `${S}/hub-${w}.png`, fullPage: w === 390 });
    }
  }
  await b.close(); console.log(`${bad ? 'FAIL' : 'PASS'}  hubphone: ${hubs.length} hubs, ${times} times, ${bad} wrong`); process.exit(bad ? 1 : 0);
})();
