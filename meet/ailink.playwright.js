// W202: llms.txt tells AI assistants how to write a link to a ready poll ('?ref=ai#/?g=<zone>&g=<zone>'). A link written a little differently lost its guests without a word, or showed 'america/new_york' as a name.
// Now the usual slips are read, the address is put in the normal form, and a place that cannot be read is said. Links in the normal form (all our own) must stay exactly as they are.
// Usage: node meet/ailink.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), NL = 'New York,London', A = '?ref=ai#/?g=America/New_York&g=Europe/London', one = /One place in your link could not be read\. Add it below\./, two = /2 places in your link could not be read\. Add them below\./;
  // [link, guests, address after (default: the normal form of the two), note]
  const CASES = [[A, NL, A], ['?ref=ai#/?g=America%2FNew_York&g=Europe%2FLondon', NL, '?ref=ai#/?g=America%2FNew_York&g=Europe%2FLondon'], ['?ref=pair#/?g=Asia/Kolkata&k=Mumbai', 'Mumbai', '?ref=pair#/?g=Asia/Kolkata&k=Mumbai'],
    ['?ref=ai#/?g=Asia/Calcutta', 'Kolkata', '?ref=ai#/?g=Asia/Calcutta'], ['?ref=clock#/?tz=Europe/Paris&g=America/New_York&d=45', 'New York', '?ref=clock#/?tz=Europe/Paris&g=America/New_York&d=45'],
    ['?ref=ai&g=America/New_York&g=Europe/London', NL], ['?g=America/New_York&g=Europe/London&ref=ai', NL], ['?ref=ai#g=America/New_York&g=Europe/London', NL], ['?ref=ai%23/?g=America/New_York&g=Europe/London', NL], ['?ref=ai#/?g=America/New_York&amp;g=Europe/London', NL],
    ['?ref=ai#/?g=America/New_York,Europe/London', NL], ['?ref=ai#/?g=america/new_york&g=europe/london', NL], ['?ref=ai#/?g=America/New%20York&g=Europe/London.', NL], ['?ref=ai#/?g=<America/New_York>&g=<Europe/London>', NL],
    ['?ref=ai#/?g=New_York&g=London', NL], ['?ref=ai#/?g=New York,London', NL], ['?ref=ai#/?g=EST&g=GB', NL], ['?ref=ai#/?g=US/Eastern&g=London', NL],
    ['?ref=ai#/?g=Boston,MA&g=Europe/Munich', 'Boston,Munich', '?ref=ai#/?g=America/New_York&g=Europe/Berlin&k=Boston&k=Munich'], ['?ref=ai&g=London&d=45', 'London', '?ref=ai#/?d=45&g=Europe/London'],
    ['?ref=ai#/?g=Europe/London&g=Xyzzy', 'London', '?ref=ai#/?g=Europe/London', one], ['?ref=ai#/?g=UTC-5&g=UTC%2B1', '', '?ref=ai#/?', two]];
  const jobs = CASES.map((c, i) => [i % 2 ? 390 : 1000, ...c]).concat([[390, ...CASES[5]], [1000, ...CASES[20]]]);
  const run = async ([w, link, want, addr = A, note]) => {
    const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage(), m = `${w} ${link}: `;
    try {
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, m + 'page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      const see = async () => { await p.waitForSelector('#hours'); return p.evaluate(() => ({ chips: [...document.querySelectorAll('button.chipb[title="Remove"]')].map(e => e.innerText.split(' · ')[0]).join(), at: location.search + location.hash, cue: document.querySelector('.linkcue')?.innerText || '', wide: document.documentElement.scrollWidth > innerWidth })); };
      await p.goto(B + 'meet/' + link); let s = await see();
      ok(s.chips === want, m + 'guests = ' + (s.chips || 'none')); ok(s.at === addr, m + 'address = ' + s.at);
      ok(note ? note.test(s.cue) : !/could not be read/.test(s.cue), m + (note ? 'says what could not be read' : 'no false warning')); ok(!s.wide, m + 'no sideways overflow');
      if (out && note) await p.screenshot({ path: `${out}/ailink-${w}-${want || 'none'}.png` });
      await p.reload(); s = await see(); ok(s.chips === want, m + 'the same after a reload');
    } catch (e) { ok(false, m + e.message.split('\n')[0]); }
    await x.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await run(jobs.shift()); }));
  // Every zone our own pages can put in a link is known to the form, so the normal path never rewrites it.
  const p = await b.newPage(); await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' })); await p.goto(B + 'meet/clock/'); const zones = await p.evaluate(() => CITIES.map(c => c[0])); await p.goto(B + 'meet/');
  const miss = await p.evaluate(l => l.filter(z => !ZINFO[CANON[z] || z]), zones); ok(zones.length > 50 && !miss.length, `all ${zones.length} clock cities have a zone the form knows ${miss}`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
