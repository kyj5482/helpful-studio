// W197: a pair page's poll button carries '?tz=A&g=B'. A reader who lives in neither city got city A as "Your time zone" and marked "my hours" on a clock that is not theirs.
// Now they organize from their own clock and both cities are guests; a city on the very same clock is offered instead. Real button in the real pair page, then the form.
// Usage: node meet/pairpoll.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const LS = 'los-angeles-and-seoul', NL = 'new-york-and-london', LM = 'los-angeles-and-mumbai', b = await chromium.launch();
  // [pair page, reader's zone, organizer shown, guests, city offered in the note]
  const CASES = [[LS, 'Europe/Paris', 'Paris', ['Los Angeles', 'Seoul']], [LS, 'America/Chicago', 'Chicago', ['Los Angeles', 'Seoul']], [LS, 'Asia/Tokyo', 'Tokyo', ['Los Angeles'], 'Seoul'],
    [NL, 'America/Toronto', 'Toronto', ['London'], 'New York'], [NL, 'Asia/Dubai', 'Dubai', ['New York', 'London']], [LM, 'Asia/Colombo', 'Colombo', ['Los Angeles'], 'Mumbai'], [LM, 'Europe/Berlin', 'Berlin', ['Los Angeles', 'Mumbai']],
    [LS, 'America/Los_Angeles', 'Los Angeles', ['Seoul']], [LS, 'Asia/Seoul', 'Seoul', ['Los Angeles']], [LS, 'UTC', 'Los Angeles', ['Seoul']]]; // the last three are as before: a reader in one of the cities, a browser that hides its zone
  const jobs = [390, 1000].flatMap(w => CASES.map(c => [w, ...c]));
  const one = async ([w, page, tz, org, want, near]) => {
    const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage(), m = `${w} ${page} read in ${tz}: `;
    try {
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, m + 'page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.goto(B + 'meet/time/' + page + '/');
      // The page's own address, on the site under test (pair pages link relatively).
      await p.locator('a.cta').first().click(); await p.waitForSelector('#hours');
      const mine = await p.locator('button:has-text("Change") b').first().innerText(), chips = (await p.locator('button.chipb[title="Remove"]').allInnerTexts()).map(t => t.split(' · ')[0]), cue = await p.locator('.linkcue').innerText();
      ok(mine === org, m + 'your time zone = ' + mine); ok(chips.join() === want.join(), m + 'guests = ' + chips);
      ok(near ? cue.includes('Meeting someone in ' + near + ' too? Add them below.') : !/Meeting someone/.test(cue), m + (near ? near + ' is offered' : 'nothing left out, no note'));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + 'no sideways overflow');
      if (tz === 'Europe/Paris') {
        if (out) await p.screenshot({ path: `${out}/pairpoll-${w}.png`, fullPage: true });
        await p.reload(); await p.waitForSelector('#hours'); ok((await p.locator('button:has-text("Change") b').first().innerText()) === org && (await p.locator('button.chipb[title="Remove"]').count()) === 2, m + 'the same after a reload');
      }
    } catch (e) { ok(false, m + e.message.split('\n')[0]); }
    await x.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
