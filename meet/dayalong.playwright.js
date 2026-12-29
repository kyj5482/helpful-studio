// W167: a day picked in a converter goes along to the poll form. The world clock's converter and the Korean calculator both led to a form with the next
// 5 weekdays, so the chosen day was lost. It travels as a moment (UTC minutes): the form shows the ORGANIZER's date. No day chosen, or a day that is over = as before.
// Usage: node meet/dayalong.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const w of [390, 1000]) {
    const open = async (path, tz, wait) => {
      const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: tz, locale: 'en-US', serviceWorkers: 'block' }), p = await x.newPage();
      p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.clock.install({ time: new Date('2027-01-12T18:00:00Z') });// Tue Jan 12: 1 PM New York, 3 AM Wed Seoul
      await p.goto(B + path); await p.waitForSelector(wait); return p;
    };
    const days = async p => { await p.waitForSelector('#hours'); return (await p.locator('.dsum').first().innerText()).replace(/\s+/g, ' ').replace(/ ?Clear.*/, ''); };
    const clock = (h, tz) => open('meet/clock/' + h, tz, '#list .row'), form = (h, tz) => open('meet/' + h, tz, '#hours'), ko = tz => open('meet/korea-time/', tz, '#tool:not([hidden])');
    const is = async (p, want, m) => { let d; try { d = await days(p); } catch (e) { d = e.message.split('\n')[0]; } ok(d === want, w + ' ' + m + ': ' + d); return p; };
    const FIVE = '5 days · Wed Jan 13 – Tue Jan 19', shut = p => p.context().close(), NY = 'America/New_York';
    try {
      let p = await clock('#c=America/New_York,Asia/Seoul', NY);
      await p.click('#cvgo'); ok(!/on=/.test(await p.getAttribute('#mkpoll', 'href')), w + ' clock: time converted, no day chosen: nothing extra in the link');
      for (let i = 0; i < 9; i++) await p.click('#cvdp');
      ok(/Jan 21/.test(await p.textContent('#cvd')), w + ' clock: converter on ' + await p.textContent('#cvd'));
      await p.click('#mkpoll'); await is(p, '1 day · Thu Jan 21', 'clock → form');
      ok(await p.locator('.cal .sel').count() === 1 && await p.locator('.ac.on, .ac[aria-pressed=true]').count() > 0, w + ' that day is marked in the calendar and has hours');
      if (out) await p.screenshot({ path: `${out}/dayalong-${w}.png`, fullPage: true });
      await p.goBack(); await p.waitForSelector('#list .row'); await shut(p);

      p = await clock('#c=America/New_York,Asia/Seoul', NY); await p.click('#cvgo'); for (let i = 0; i < 9; i++) await p.click('#cvdp'); await p.click('#cvx');
      ok(!/on=/.test(await p.getAttribute('#mkpoll', 'href')), w + ' clock: back to now = the day no longer goes along'); await shut(p);
      p = await clock('#c=America/New_York,Asia/Seoul&at=2027-02-03T09:00,Asia/Seoul', NY); await p.click('#mkpoll'); await is(p, '1 day · Tue Feb 2', 'a clock link with a time (Wed 9 AM in Seoul) → New York date'); await shut(p);
      p = await clock('', NY); await p.click('#cvgo'); for (let i = 0; i < 9; i++) await p.click('#cvdp'); await p.click('#mkpoll'); await is(p, '1 day · Thu Jan 21', 'example cities only: the day goes along');
      ok(!await p.locator('.linkcue').count(), w + ' and no guest does'); await shut(p);

      p = await ko(NY); ok(!/on=/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: no day chosen, nothing extra'); await p.click('#tq button[data-m="900"]');
      ok(!/on=/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: only a time of day, nothing extra');
      const d0 = await p.textContent('#d'); for (let i = 0; i < 8; i++) await p.click('#dp'); await p.click('#tq button[data-m="540"]');
      const d1 = await p.textContent('#d'); await p.click('#poll'); await is(p, '1 day · Wed Jan 20', 'Korean page ' + d0 + ' → ' + d1 + ' 9 AM in Seoul = the evening before in New York'); await shut(p);
      p = await ko('Asia/Seoul'); for (let i = 0; i < 8; i++) await p.click('#dp'); await p.click('#poll'); await is(p, '1 day · Thu Jan 21', 'Korean page, organizer in Seoul'); await shut(p);
      p = await ko(NY); await p.click('#dp'); await p.click('#now'); ok(!/on=/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: "now" drops the day'); await shut(p);

      for (const [v, m] of [['1', 'a day long over'], ['abc', 'no number'], ['99999999999', 'a day far away'], ['', 'empty'], ['-5', 'negative']]) { p = await form('#/?tz=America/New_York&g=Asia/Seoul&on=' + v, NY); await is(p, FIVE, 'on=' + v + ' (' + m + ') = the next 5 weekdays'); await shut(p); }
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); }
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
