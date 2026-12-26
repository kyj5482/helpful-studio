// W92 12-26: every guide shows who wrote it and when, says the same in its Article data (date published, date updated, picture),
// and no table cell separates a number from its unit ('(3' / 'h)', '28' / 'Mar'). 390 + 1000 px, no sideways overflow.
// Usage: node meet/guides.playwright.js [siteBase]   exit 1 on failure
const { chromium } = require('playwright');
const B = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/');
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
  const c = await b.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140 HSQA', viewport: { width: 390, height: 844 } });
  const p = await c.newPage(); p.setDefaultNavigationTimeout(30000);
  await p.goto(B + 'blog/', { waitUntil: 'domcontentloaded' });
  const list = await p.$$eval('main ul a', a => a.map(x => x.getAttribute('href')).filter(h => /^[a-z0-9-]+\/$/.test(h)));
  const queue = [...list], work = async p => { let s; while ((s = queue.shift())) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(B + 'blog/' + s, { waitUntil: 'domcontentloaded' }); n++;
    const r = await p.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(x => JSON.parse(x.textContent)).find(x => x['@type'] === 'Article') || {};
      const by = document.querySelector('h1 + .by');
      return { pub: ld.datePublished, mod: ld.dateModified, img: [].concat(ld.image || [])[0], by: by && by.innerText,
        times: by ? [...by.querySelectorAll('time')].map(t => [t.dateTime, t.textContent]) : [], alt: !!document.querySelector('meta[property="og:image:alt"]') };
    });
    const long = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
    if (!r.pub || !r.mod || r.pub > r.mod || r.pub < '2026-12-06') fail(s, 'dates in the Article data', r.pub, r.mod);
    if (!r.img) fail(s, 'no picture in the Article data');
    if (!r.alt) fail(s, 'no og:image:alt');
    const want = r.pub === r.mod ? [r.pub] : [r.pub, r.mod];
    if (!r.by || JSON.stringify(r.times) !== JSON.stringify(want.map(d => [d, long(d)]))) fail(s, 'line under the title', r.by);
    for (const w of [390, 1000]) {
      await p.setViewportSize({ width: w, height: 844 });
      const t = await p.evaluate(() => {
        const out = [], re = /\d[ \u00a0](?:h|min|hours?|AM|PM|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;
        for (const td of document.querySelectorAll('td,th')) {
          const k = document.createTreeWalker(td, NodeFilter.SHOW_TEXT); let x;
          while ((x = k.nextNode())) for (const m of x.data.matchAll(re)) {
            const top = i => { const g = document.createRange(); g.setStart(x, i); g.setEnd(x, i + 1); return g.getBoundingClientRect().top; };
            if (Math.abs(top(m.index) - top(m.index + 2)) > 4) out.push(td.innerText.trim());
          }
        }
        const box = [...document.querySelectorAll('.tw')].map(e => e.scrollWidth - e.clientWidth).filter(d => d > 1);
        return { out, box, over: document.documentElement.scrollWidth - innerWidth };
      });
      if (t.out.length) fail(s, w, 'split in', t.out.length, 'places, e.g.', JSON.stringify(t.out[0]));
      if (t.box.length) fail(s, w, 'table wider than the text, px hidden:', t.box.join(' '));
      if (t.over > 0) fail(s, w, 'page is', t.over, 'px too wide');
    }
  } };
  const pages = [p]; while (pages.length < 4) { const q = await c.newPage(); q.setDefaultNavigationTimeout(30000); pages.push(q); }
  await Promise.all(pages.map(work));
  if (n < 20) fail('only', n, 'guides found');
  await b.close(); console.log(`${bad ? 'FAIL' : 'PASS'} guides: ${n} guides, ${bad} failures`); process.exit(bad ? 1 : 0);
})();
