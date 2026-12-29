// W161: a first visit to the world clock shows example cities the visitor never chose. 'Make a free poll' there must open an empty guest list, not one with
// three strangers' cities (and a grid where someone is always asleep). W162: a city added on top (search box or a hub page's #add=) goes along alone, and the button names it;
// a named example city goes along too. Taking an example city out, or coming with a list in the link = the whole list is carried.
// Usage: node meet/clockexample.playwright.js [meetUrl] [shotDir]   (beacons and API blocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const w of [390, 1000]) for (const tz of ['America/New_York', 'Europe/Berlin']) {
    const n = w + ' ' + tz.split('/')[1] + ': ', cities = tz === 'Europe/Berlin' ? 5 : 4;
    const open = async hash => {
      const x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage();
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, n + 'page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.goto(base + 'clock/' + hash); await p.waitForSelector('#list .row'); return p;
    };
    const btns = p => p.evaluate(() => ['mkpolltop', 'mkpoll'].map(i => { const e = document.getElementById(i); return { h: e.getAttribute('href'), t: e.innerText.replace(/\s+/g, ' ').trim() }; }));
    const guests = p => p.locator('#app .card').first().locator('.chip, button').evaluateAll(l => l.filter(e => /✕/.test(e.textContent)).length);
    try {
      let p = await open(''), l = await btns(p);
      ok(await p.locator('#list .row').count() === cities, n + 'first visit still shows ' + cities + ' example cities');
      ok(l.every(x => x.h === '../?ref=clock' && !/cities/.test(x.t)), n + 'both poll buttons are plain on the example list (' + l.map(x => x.t).join(' | ') + ')');
      await p.reload(); await p.waitForSelector('#list .row');
      ok((await btns(p)).every(x => x.h === '../?ref=clock'), n + 'still plain after a reload');
      if (out) await p.screenshot({ path: `${out}/clockexample-clock-${w}.png` });
      await p.click('#mkpolltop'); await p.waitForSelector('#hours');
      ok(await guests(p) === 0 && !await p.locator('.linkcue').count(), n + 'the poll opens without any guest city');
      ok(/ref=clock/.test(p.url()), n + 'the visit is still counted as coming from the clock');
      if (out) await p.screenshot({ path: `${out}/clockexample-poll-${w}.png` });
      await p.context().close();

      // W162
      const add = async (p, c) => { const k = await p.locator('#list .row').count(); await p.fill('#q', c); await p.press('#q', 'Enter'); await p.waitForFunction(k => document.querySelectorAll('#list .row').length === k, k + 1); };
      const gs = h => (h.split('#/?')[1] ? new URLSearchParams(h.split('#/?')[1]).getAll('g') : []).join();
      const dst = p => p.locator('#dstpoll').getAttribute('href');
      p = await open(''); ok(await dst(p) === '../?ref=dst', n + 'the daylight saving card carries no example city either (' + await dst(p) + ')');
      await add(p, 'Tokyo'); l = await btns(p);
      ok(l.every(x => gs(x.h) === 'Asia/Tokyo' && /with Tokyo( →)?$/.test(x.t)), n + 'only the added city goes along, by name (' + l.map(x => x.t).join(' | ') + ')');
      ok(gs(await dst(p)) === 'Asia/Tokyo', n + 'same on the daylight saving card');
      await p.reload(); await p.waitForSelector('#list .row');
      ok((await btns(p)).every(x => gs(x.h) === 'Asia/Tokyo'), n + 'same after a reload');
      if (out) await p.screenshot({ path: `${out}/clockexample-added-${w}.png` });
      await add(p, 'Mumbai'); l = await btns(p);
      ok(l.every(x => /with Tokyo and Mumbai/.test(x.t)) && await p.evaluate(() => document.documentElement.scrollWidth) <= w, n + 'two added cities are both named, no overflow (' + l[0].t + ')');
      await add(p, 'Sydney'); l = await btns(p);
      ok(l.every(x => /with your 3 cities/.test(x.t) && gs(x.h).split(',').length === 3), n + 'three added cities are counted (' + l[0].t + ')');
      await p.click('#mkpolltop'); await p.waitForSelector('.linkcue');
      ok(await guests(p) === 3, n + 'and the poll has exactly those guests (' + await guests(p) + ')');
      if (out) await p.screenshot({ path: `${out}/clockexample-added-poll-${w}.png` });
      await p.context().close();

      p = await open(''); const seoul = p.locator('.row[data-z="Asia/Seoul"]'); await seoul.locator('.nm').click(); await p.fill('.nmi', 'Mina'); await p.press('.nmi', 'Enter');
      l = await btns(p); ok(l.every(x => gs(x.h) === 'Asia/Seoul' && /with Seoul/.test(x.t)), n + 'an example city with a name is a guest (' + l[0].t + ')');
      await p.locator('.row[data-z="Asia/Seoul"] .rm').click(); await add(p, 'Tokyo'); l = await btns(p);
      ok(l.every(x => x.t.includes('these ' + cities + ' cities') && gs(x.h).split(',').length === cities - 1), n + 'an example city taken out = the whole list is theirs (' + l[0].t + ')');
      await p.context().close();

      p = await open('#add=Asia/Tokyo'); l = await btns(p);
      ok(await p.locator('#list .row').count() === cities + 1 && l.every(x => gs(x.h) === 'Asia/Tokyo'), n + "first visit from a city page carries that page's city only (" + l[0].t + ')');
      await p.context().close();

      const ex = [...new Set([tz, 'Asia/Seoul', 'America/Los_Angeles', 'America/New_York', 'Europe/London'])];
      p = await open('#c=' + ex.join());
      ok((await btns(p)).every(x => x.t.includes(cities + ' cities')), n + "the same cities in somebody's link are carried");
      await p.context().close();
    } catch (e) { ok(false, n + e.message.split('\n')[0]); }
  }
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
