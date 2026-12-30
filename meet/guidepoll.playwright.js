// W195: the poll button in a guide carries one stand-in city per region. A reader who lives in one of the regions got that region's stand-in as a guest
// (New York reader of the US + Australia guide: Los Angeles + Sydney). Now it is left out, and the form says how to add it. Real button in the real guide, then the form.
// Usage: node meet/guidepoll.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), US_EU = 'scheduling-between-the-us-and-europe', US_AU = 'scheduling-between-the-us-and-australia-new-zealand', AM_AS = 'scheduling-between-the-americas-and-asia', THREE = 'find-a-meeting-time-for-three-time-zones';
  const NY = 'America/New_York', LA = 'America/Los_Angeles', LON = 'Europe/London', SYD = 'Australia/Sydney', TYO = 'Asia/Tokyo', KOL = 'Asia/Kolkata';
  // [guide or form address, reader's zone, guests expected, city offered in the note]
  const CASES = [[US_AU, NY, [SYD], 'Los Angeles'], [US_AU, 'Pacific/Auckland', [LA], 'Sydney'], [US_AU, 'Pacific/Honolulu', [LA, SYD]], [US_EU, 'Europe/Paris', [NY], 'London'], [US_EU, 'America/Chicago', [LON], 'New York'],
    [US_EU, NY, [LON]], [US_EU, KOL, [NY, LON]], [US_EU, 'UTC', [NY, LON]], [AM_AS, 'Asia/Seoul', [NY], 'Tokyo'], [AM_AS, 'Asia/Dubai', [NY, TYO]], [THREE, 'Europe/Berlin', [NY, KOL], 'London'],
    ['scheduling-meetings-with-the-middle-east', 'Asia/Riyadh', ['Asia/Dubai']], ['scheduling-with-half-hour-and-45-minute-time-zones', 'Asia/Tokyo', [KOL]],
    ['#/?g=' + NY + '&g=' + LON, 'Europe/Paris', [NY, LON]], ['?ref=guide#/?tz=Europe/Paris&g=' + NY + '&g=' + LON, 'Europe/Paris', [NY, LON]]];
  const jobs = [390, 1000].flatMap(w => CASES.map(c => [w, ...c]));
  const one = async ([w, from, tz, want, near]) => {
    const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage(), m = `${w} ${from.slice(0, 48)} read in ${tz}: `;
    try {
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, m + 'page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      if (/^[#?]/.test(from)) await p.goto(B + 'meet/' + from); else { await p.goto(B + 'blog/' + from + '/'); await p.locator('.gcta a').click(); }
      await p.waitForSelector('#hours'); const cue = await p.locator('.linkcue').innerText(), chips = (await p.locator('button.chipb[title="Remove"]').allInnerTexts()).join();
      const city = z => z.split('/')[1].replace('_', ' '), wanted = want.map(city), dropped = near ? [near] : [];
      ok(cue.includes('✓ ' + wanted.join(' + ') + ' added.') && wanted.every(c => chips.includes(c)) && !dropped.some(c => chips.includes(c)), m + 'guests = ' + wanted + ' | ' + cue.split('\n')[0]);
      ok(near ? cue.includes('Meeting someone in ' + near + ' too? Add them below.') : !/Meeting someone/.test(cue), m + (near ? near + ' is offered' : 'nothing left out, no note'));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + 'no sideways overflow');
      if (near && from === US_EU && tz === 'Europe/Paris') {
        if (out) await p.screenshot({ path: `${out}/guidepoll-${w}.png`, fullPage: true });
        await p.getByRole('button', { name: '+ London' }).click(); ok((await p.locator('button.chipb[title="Remove"]').count()) === 2, m + 'one tap adds London');
        await p.reload(); await p.waitForSelector('#hours'); ok((await p.locator('button.chipb[title="Remove"]').count()) === 2, m + 'and it is still a guest after a reload');
      }
    } catch (e) { ok(false, m + e.message.split('\n')[0]); }
    await x.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
