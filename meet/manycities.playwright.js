// W206: several cities typed or pasted at once ('London, Tokyo') in the three city boxes (poll form, clock, daylight saving checker). It used to say 'No city found'.
// Usage: node meet/manycities.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const open = async path => {
      const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: 'America/Los_Angeles', locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage();
      p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' })); await p.goto(B + path); return p; };
    const G = '[aria-label="Add guest time zone"]', shut = p => p.context().close();
    const rows = async (p, q, r, s) => { await p.fill(q, s); return (await p.locator(r + ' li').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()).join(' || '); };
    const chips = p => p.locator('.chipb.on[title="Remove"]').allInnerTexts().then(a => a.map(x => x.replace(/( · .*)? ✕$/, '')).join());
    try {
      let p = await open('meet/'); await p.waitForSelector(G); const r = s => rows(p, G, '#gres', s); await p.focus(G); await p.waitForFunction(() => window.cityMany);
      for (const [s, want] of [
        ['London, Tokyo', 'Add London and Tokyo'], ['London; Tokyo', 'Add London and Tokyo'], ['London and Tokyo', 'Add London and Tokyo'], ['London / Seoul', 'Add London and Seoul'], ['London & Seoul', 'Add London and Seoul'],
        ['London, Tokyo, and Berlin', 'Add London, Tokyo and Berlin'], ['London Tokyo', 'Add London and Tokyo'], ['New York London', 'Add New York and London'], ['런던, 도쿄', 'Add London and Tokyo'], ['서울、런던', 'Add Seoul and London'],
        ['Paris, France, Seoul, Korea', 'Add Paris and Seoul'], ['KST, CET', null], ['Boston, LA, London', 'Add Boston and London'], ['Seoul, Korea, London', 'Add Seoul and London'], ['London, NYC', 'Add London and New York'], ['London and Korea', 'Add London and Seoul'], ['Japan, London', 'Add Tokyo and London'], ['London, Tokyo, Ber', 'Add London and Tokyo || Not found: Ber'], ['London, Atlantis, Tokyo', 'Add London and Tokyo || Not found: Atlantis'],
        ['Los Angeles, London', 'Add London'], ['London, London, Tokyo', 'Add London and Tokyo'], ['London, Seoul, UTC+5', 'Add London and Seoul || Not found: UTC+5'],
      ]) { const g = await r(s); ok(want === null ? /^Add .+ and .+/.test(g) : g === want, w + ` poll form: '${s}' → ${g}`); }
      for (const s of ['Paris, Texas', 'Paris Texas', 'Paris, TX', 'London, Germany', 'Seoul, Paris, Texas', 'Atlantis', 'Atlantis, Mordor', 'London, Atlantis', 'Vancouver, WA', 'Vancouver, Washington', 'Atlantis, Bolivia', 'London Atlantis', ', ,']) { const g = await r(s); ok(!/Add /.test(g), w + ` poll form: '${s}' adds nothing: ${g}`); }
      for (const [s, first] of [['Paris, France', 'Paris France'], ['Portland, Maine', 'Portland ME'], ['Boston, MA', 'Boston'], ['New York', 'New York']]) { const g = await r(s); ok(g.startsWith(first) && !/Add /.test(g), w + ` poll form: one place stays one place: '${s}' → ${g.slice(0, 40)}`); }
      { const x = await open('meet/'); await x.route('**/many.js', async o => { await new Promise(d => setTimeout(d, 700)); await o.continue(); }); await x.fill(G, 'London, Tokyo'); ok(await x.locator('#gres [role=option]', { hasText: 'Add London and Tokyo' }).waitFor().then(() => 1, () => 0), w + ' slow network: the offer comes when the file is there'); await shut(x); }
      await r('London, Tokyo, Atlantis'); await p.locator('#gres').scrollIntoViewIfNeeded(); if (out) await p.screenshot({ path: `${out}/manycities-${w}.png` });
      ok(await p.locator('#gres [role=option]').evaluate(e => e.getBoundingClientRect().height) >= 44, w + ' poll form: the row is tall enough to tap');
      await p.press(G, 'Enter'); ok(await chips(p) === 'London,Tokyo', w + ' Enter adds both: ' + await chips(p));
      ok(await p.inputValue(G) === 'Atlantis' && /No city found/.test(await p.innerText('#gres')), w + ' what was not found stays in the box');
      await r('Tokyo, London'); ok(/already in your list/.test(await p.innerText('#gres')), w + ' both already there: says so'); await p.press(G, 'Enter'); ok(await chips(p) === 'London,Tokyo', w + ' and Enter changes nothing');
      await r('Munich, Seoul'); await p.locator('#gres [role=option]').click(); ok(await chips(p) === 'London,Tokyo,Munich,Seoul' && await p.inputValue(G) === '', w + ' a tap adds them, by the name typed: ' + await chips(p));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); await shut(p);

      p = await open('meet/clock/#c=America/Los_Angeles,Europe/London'); await p.waitForSelector('#list .row');
      ok(await rows(p, '#q', '#res', 'Tokyo, Munich, Atlantis') === 'Not found: Atlantis || Add Tokyo and Munich', w + ' clock: offers both'); if (out) await p.screenshot({ path: `${out}/manycities-clock-${w}.png`, fullPage: true });
      await p.press('#q', 'Enter'); let l = await p.innerText('#list'); ok(/Tokyo/.test(l) && /Munich/.test(l) && await p.locator('#list .row').count() === 4 && await p.inputValue('#q') === 'Atlantis', w + ' clock: both added, by name');
      await p.fill('#q', 'Seoul, Sydney, Dubai, Denver, Chicago, New York, Honolulu, Cairo, Moscow'); await p.locator('#res [role=option]').click();
      ok(await p.locator('#list .row').count() === 12 && await p.inputValue('#q') === 'Moscow' && /12 cities is the maximum/.test(await p.innerText('#res')), w + ' clock: stops at 12, the rest stays in the box: ' + await p.inputValue('#q')); await shut(p);

      p = await open('meet/dst/#c=America/Los_Angeles,Europe/London&d=3&t=540'); await p.waitForSelector('#tool:not([hidden])');
      ok(await rows(p, '#q', '#res', 'Tokyo and Munich') === 'Add Tokyo and Munich', w + ' checker: offers both'); await p.press('#q', 'Enter'); l = await p.innerText('#zs');
      ok(/Tokyo/.test(l) && /Munich/.test(l) && await p.locator('#zs .cz').count() === 4, w + ' checker: both added'); ok(/Tokyo|4 cities|3 cities/.test(await p.innerText('#poll')), w + ' checker: they go along to the poll: ' + await p.innerText('#poll'));
      await p.fill('#q', 'Seoul, Sydney, Dubai, Denver, Chicago, Cairo'); await p.locator('#res [role=option]').click(); ok(await p.locator('#zs .cz').count() === 9 && await p.inputValue('#q') === 'Cairo', w + ' checker: stops at 9'); await shut(p);
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); }
  }));
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
