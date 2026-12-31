// W199: somebody sends a link to their world clock or daylight saving check, and the receiver makes a poll from it. A receiver whose own city is not in the list
// got the sender's first city as "Your time zone" (and that city was no guest). Now they organize on their own clock and every city of the link is a guest.
// Usage: node meet/sharedpoll.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), LS = '#c=America/Los_Angeles,Asia/Seoul', LA = 'Los Angeles', PA = 'Europe/Paris', C = 'meet/clock/', D = 'meet/dst/';
  const NINE = '#c=America/Los_Angeles,America/Denver,America/Chicago,America/New_York,Europe/London,Asia/Dubai,Asia/Kolkata,Asia/Tokyo,Australia/Sydney';
  // [page, button, reader's zone, organizer shown, guests, text on the button]
  const CASES = [[C + LS, '#mkpoll', PA, 'Paris', [LA, 'Seoul'], /with Los Angeles and Seoul/], [C + LS, '#mkpolltop', 'Asia/Tokyo', 'Tokyo', [LA, 'Seoul'], /with Los Angeles and Seoul/],
    [C + LS + '&n=Ann,Mina', '#mkpoll', PA, 'Paris', [LA, 'Seoul']], [C + '#c=Europe/Madrid,Asia/Seoul&k=Barcelona,', '#mkpoll', 'America/New_York', 'New York', ['Barcelona', 'Seoul'], /with Barcelona and Seoul/],
    [C + '#c=Asia/Seoul', '#mkpoll', PA, 'Paris', ['Seoul'], /with Seoul/], [C + LS, '#dstpoll', PA, 'Paris', [LA, 'Seoul']], [C + NINE, '#mkpoll', PA, 'Paris', 9, /these 9 cities/],
    [D + LS + '&d=1&t=540', '#poll', PA, 'Paris', [LA, 'Seoul'], /with Los Angeles and Seoul/], [D + NINE + '&d=1&t=540', '#poll', PA, 'Paris', 9, /your 9 cities/],
    // as before: a reader in one of the cities; a browser that hides its zone
    [C + LS, '#mkpoll', 'Asia/Seoul', 'Seoul', [LA], /these 2 cities/], [D + LS + '&d=1&t=540', '#poll', 'Asia/Seoul', 'Seoul', [LA], /with Los Angeles:/],
    [C + LS, '#mkpoll', 'UTC', LA, ['Seoul']], [D + LS + '&d=1&t=540', '#poll', 'UTC', LA, ['Seoul']]];
  const jobs = [390, 1000].flatMap(w => CASES.map((c, i) => [w, i, ...c]));
  const one = async ([w, i, path, btn, tz, org, want, say]) => {
    const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage(), m = `${w} ${path.slice(0, 48)} ${btn} opened in ${tz}: `;
    try {
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, m + 'page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.goto(B + path); await p.waitForSelector(path.startsWith(C) ? '#list .row' : '#tool:not([hidden])');
      if (say) { const t = (await p.textContent(btn)).trim(); ok(say.test(t), m + 'button says: ' + t); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + 'no sideways overflow');
      if (out && (i === 0 || i === 7)) await p.locator(btn).screenshot({ path: `${out}/sharedpoll-button${i}-${w}.png` });
      await p.click(btn); await p.waitForSelector('#hours');
      const mine = await p.locator('button:has-text("Change") b').first().innerText(), chips = (await p.locator('button.chipb[title="Remove"]').allInnerTexts()).map(t => t.split(' · ')[0]);
      ok(mine === org, m + 'your time zone = ' + mine); ok(typeof want === 'number' ? chips.length === want : chips.join() === want.join(), m + 'guests = ' + chips);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + 'form: no sideways overflow');
      if (i === 0) {
        if (out) await p.screenshot({ path: `${out}/sharedpoll-${w}.png`, fullPage: true });
        await p.reload(); await p.waitForSelector('#hours'); ok((await p.locator('button:has-text("Change") b').first().innerText()) === org && (await p.locator('button.chipb[title="Remove"]').count()) === 2, m + 'the same after a reload');
      }
    } catch (e) { ok(false, m + e.message.split('\n')[0]); }
    await x.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
