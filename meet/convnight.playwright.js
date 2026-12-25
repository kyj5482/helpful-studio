// W85: the world clock's converter on a clock-change night. A time that comes twice must offer both; a time that is skipped must say so and
// show the moment after the jump, the same way in every zone; ordinary times stay without a note.
// Usage: node meet/convnight.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  // zone, now (the night's own date in that zone), minutes after midnight to convert, wanted note, wanted times 'zone|Seoul' (first, second), offsets
  const Z = [
    ['America/New_York', '2027-11-07T17:00:00Z', 90, /^1:30 AM happens twice in New York that day/, ['1:30AM|2:30PM', '1:30AM|3:30PM'], ['UTC−4', 'UTC−5']],
    ['America/New_York', '2027-03-14T16:00:00Z', 150, /^2:30 AM does not exist in New York that day.*Showing 3:30 AM instead\.$/, ['3:30AM|4:30PM']],
    ['Europe/Berlin', '2027-10-31T11:00:00Z', 150, /^2:30 AM happens twice in Berlin/, ['2:30AM|9:30AM', '2:30AM|10:30AM'], ['UTC+2', 'UTC+1']],
    ['Europe/Berlin', '2027-03-28T10:00:00Z', 150, /^2:30 AM does not exist in Berlin.*Showing 3:30 AM instead\.$/, ['3:30AM|10:30AM']],
    ['Africa/Cairo', '2027-04-30T09:00:00Z', 0, /^12:00 AM does not exist in Cairo.*Showing 1:00 AM instead\.$/, ['1:00AM|7:00AM']],
    ['Australia/Lord_Howe', '2027-10-03T01:00:00Z', 120, /^2:00 AM does not exist in .*Showing 2:30 AM instead\.$/, ['2:30AM|12:30AM']],
    ['America/New_York', '2027-11-07T17:00:00Z', 120, null, ['2:00AM|4:00PM']],
    ['America/New_York', '2027-11-07T17:00:00Z', 30, null, ['12:30AM|1:30PM']],
    ['Asia/Kolkata', '2027-11-07T06:30:00Z', 90, null, ['1:30AM|5:00AM']],
  ];
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => { for (const [z, now, min, note, rows, utc] of Z) {
    const x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }), p = await x.newPage(), errs = [], tag = w + ' ' + z + ' ' + min + ': ';
    p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    p.on('pageerror', e => errs.push(e.message)); await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
    try {
      await p.clock.setFixedTime(new Date(now)); await p.goto(base + '#c=' + z + ',Asia/Seoul'); await p.waitForSelector('#list .row');
      await p.click('#cvq button[data-h="9"]'); for (let i = 0; i < (540 - min) / 30; i++) await p.click('#cvtm');
      const read = () => p.$$eval('#list .row .time', l => l.map(e => e.textContent.replace(/\s/g, '')).join('|'));
      const txt = () => p.evaluate(() => { const e = document.getElementById('cvn'); return e && e.getClientRects().length ? document.getElementById('cvnt').textContent : ''; });
      ok(await txt() === '', tag + 'no note before Convert');
      await p.click('#cvgo'); ok(await read() === rows[0], tag + 'rows ' + await read()); const t = await txt();
      ok(note ? note.test(t) : t === '', tag + 'note "' + t + '"');
      if (note) ok(await p.waitForFunction(() => { const e = document.getElementById('cvn'), r = e && e.getBoundingClientRect(); return r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }, null, { timeout: 4000 }).then(() => true, () => false), tag + 'note scrolls into view');
      const btn = p.locator('#cvn2 button:visible'); ok(await btn.count() === (utc ? 2 : 0), tag + (utc ? 'both offered' : 'no choice offered'));
      if (utc && await btn.count() === 2) {
        const bt = await btn.allTextContents(); ok(bt[0].includes('(' + utc[0] + ')') && bt[1].includes('(' + utc[1] + ')'), tag + bt.join(' / '));
        await btn.nth(1).click(); ok(await read() === rows[1] && await btn.nth(1).getAttribute('aria-pressed') === 'true', tag + 'second: ' + await read());
        ok(await p.evaluate(() => document.activeElement.id) === 'cvn_b', tag + 'focus stays on the choice');
        if (out) await p.locator('#conv').screenshot({ path: out + '/convnight-twice-' + w + '-' + z.replace('/', '_') + '.png' });
        await btn.nth(0).click(); ok(await read() === rows[0], tag + 'back to the first');
      } else if (note && out) await p.locator('#conv').screenshot({ path: out + '/convnight-skip-' + w + '-' + z.replace('/', '_') + '.png' });
      if (note) {
        ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + 'no sideways scroll');
        
        await p.click('#cvx'); ok(await txt() === '', tag + 'gone after Back to now');
        await p.click('#cvgo'); await p.click('#cvz button[data-z="Asia/Seoul"]'); ok(await txt() === '', tag + 'gone for a city without the change');
      }
      ok(!errs.length, tag + 'no page errors ' + errs);
    } catch (e) { ok(false, tag + e.message.split('\n')[0]); }
    await x.close();
  } }));// both widths side by side
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
