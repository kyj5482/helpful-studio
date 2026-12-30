// W194: a first visit to /meet/dst/ shows example cities the visitor never chose (as the world clock does, W161/W162). The poll link there carried all of
// them as guests. Now only cities that were added, or the one the meeting is set in, go along, and the link names them. Taking a city out, or a link with cities = all are carried.
// Usage: node meet/dstexample.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const open = async (path, tz = 'America/Los_Angeles') => {
      const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage();
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.goto(B + path); await p.waitForSelector(path.startsWith('meet/clock') ? '#list .row' : '#tool:not([hidden])'); return p;
    };
    const go = async p => { const h = await p.getAttribute('#poll', 'href'), q = new URLSearchParams(h.split('#/?')[1] || ''); return { h, t: (await p.textContent('#poll')).trim(), s: (q.get('tz') || '') + '>' + q.getAll('g').join() }; };
    const add = async (p, c) => { await p.fill('#q', c); await p.press('#q', 'Enter'); }, city = (p, c) => p.locator('#zs .cz button:not(.x)', { hasText: c }), shut = p => p.context().close();
    const PLAIN = 'Find a better time: make a free poll →', LA = 'America/Los_Angeles';
    try {
      let p = await open('meet/dst/'), g = await go(p);
      ok(await p.locator('#zs .cz').count() === 4 && g.h === '../?ref=dst' && g.t === PLAIN, w + ' first visit: 4 cities on show, none in the poll link: ' + g.h);
      await p.click('#days button:nth-child(5)'); await p.click('#tq button[data-m="900"]'); g = await go(p);
      ok(/#c=/.test(p.url()) && g.h === '../?ref=dst', w + ' a day and a time chosen: still no guests');
      await p.reload(); await p.waitForSelector('#tool:not([hidden])'); g = await go(p); ok(g.h === '../?ref=dst' && await p.locator('#days .on').innerText() === 'Thu', w + ' the same after a reload');
      const url = p.url(); await p.click('#poll'); await p.waitForSelector('#hours');
      ok(!await p.locator('.linkcue').count() && /ref=dst/.test(p.url()), w + ' the form opens without a guest');
      if (out) await p.screenshot({ path: `${out}/dstexample-form-${w}.png`, fullPage: true });
      await p.goBack(); await p.waitForSelector('#tool:not([hidden])'); g = await go(p); ok(g.h === '../?ref=dst' && await p.locator('#days .on').innerText() === 'Thu', w + ' and after Back');
      await add(p, 'Tokyo'); g = await go(p); ok(g.s === LA + '>Asia/Tokyo' && g.t === 'Find a better time with Tokyo: make a free poll →', w + ' only the added city goes along, by name: ' + g.t);
      await p.reload(); await p.waitForSelector('#tool:not([hidden])'); g = await go(p); ok(g.s === LA + '>Asia/Tokyo', w + ' the same after a reload');
      if (out) await p.screenshot({ path: `${out}/dstexample-${w}.png`, fullPage: true });
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
      await city(p, 'London').click(); g = await go(p); ok(g.s === 'Europe/London>' + LA + ',Asia/Tokyo' && /with London and Tokyo:/.test(g.t), w + ' meeting set in London: London goes along: ' + g.t);
      await city(p, 'Los Angeles').click(); g = await go(p); ok(g.s === LA + '>Asia/Tokyo', w + ' set back: it does not');
      await p.getByRole('button', { name: 'Remove New York' }).click(); g = await go(p); ok(g.s === LA + '>Europe/London,Asia/Seoul,Asia/Tokyo' && /with your 3 cities:/.test(g.t), w + ' a city taken out = the list is the visitor’s own: ' + g.t);
      await p.reload(); await p.waitForSelector('#tool:not([hidden])'); g = await go(p); ok(g.s === LA + '>Europe/London,Asia/Seoul,Asia/Tokyo', w + ' the same after a reload'); await shut(p);

      p = await open(url.slice(url.indexOf('meet/dst/'))); g = await go(p); ok(g.s === LA + '>America/New_York,Europe/London,Asia/Seoul', w + ' somebody’s link: all its cities go along: ' + g.s); await shut(p);
      p = await open('meet/dst/#c=x&d=1'); g = await go(p); ok(g.h === '../?ref=dst', w + ' a broken link = the example, no guests'); await shut(p);

      p = await open('meet/clock/'); await p.click('#dstmore'); await p.waitForSelector('#tool:not([hidden])'); g = await go(p);
      ok(await p.locator('#zs .cz').count() === 4 && g.h === '../?ref=dst' && !/[&#]x=/.test(p.url()), w + ' world clock’s example → checker: no guests either, clean address: ' + g.h); await shut(p);
      p = await open('meet/clock/'); await add(p, 'Tokyo'); await p.waitForFunction(() => document.querySelectorAll('#list .row').length === 5); await p.click('#dstmore'); await p.waitForSelector('#tool:not([hidden])'); g = await go(p);
      ok(g.s === LA + '>Asia/Tokyo', w + ' city added on the clock → checker: only that one: ' + g.s); await shut(p);
      p = await open('meet/clock/#c=America/Los_Angeles,Europe/London'); await p.click('#dstmore'); await p.waitForSelector('#tool:not([hidden])'); g = await go(p); ok(g.s === LA + '>Europe/London', w + ' a clock link with cities → checker: carried as before'); await shut(p);
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); }
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
