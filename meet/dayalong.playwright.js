// W167: a day picked in a converter goes along to the poll form. The world clock's converter and the Korean calculator both led to a form with the next
// 5 weekdays, so the chosen day was lost. It travels as a moment (UTC minutes): the form shows the ORGANIZER's date. No day chosen, or a day that is over = as before.
// Usage: node meet/dayalong.playwright.js [siteBase] [shotDir]   (API mocked, nothing reaches the server)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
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
      ok(/on=\d+&h=2$/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: only a time of day: sent as such');
      const d0 = await p.textContent('#d'); for (let i = 0; i < 8; i++) await p.click('#dp'); await p.click('#tq button[data-m="540"]');
      const d1 = await p.textContent('#d'); await p.click('#poll'); await is(p, '1 day · Wed Jan 20', 'Korean page ' + d0 + ' → ' + d1 + ' 9 AM in Seoul = the evening before in New York'); await shut(p);
      p = await ko('Asia/Seoul'); for (let i = 0; i < 8; i++) await p.click('#dp'); await p.click('#poll'); await is(p, '1 day · Thu Jan 21', 'Korean page, organizer in Seoul'); await shut(p);
      p = await ko(NY); await p.click('#dp'); await p.click('#now'); ok(!/on=/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: "now" drops the day'); await shut(p);

      // W191: a time of day that was chosen too is marked in the grid, with the reason; one that was not chosen is not.
      const LA = 'America/Los_Angeles', marks = p => p.$$eval('.ac.on', x => x.map(b => b.dataset.k.replace('2027-', ''))), said = p => p.locator('.anote', { hasText: 'you chose it in the converter' }), T8 = '01-21|480';
      p = await clock('#c=America/Los_Angeles,Europe/London', LA); await p.click('#cvgo'); for (let i = 0; i < 9; i++) await p.click('#cvdp');
      ok(!/h=1/.test(await p.getAttribute('#mkpoll', 'href')), w + ' clock: a day only: the hour on screen is not called chosen');
      for (let i = 0; i < 4; i++) await p.click('#cvtm'); const cvt = await p.textContent('#cvt'); await p.click('#mkpoll'); await p.waitForSelector('.ac.on'); let m0 = await marks(p);
      ok(/8:00/.test(cvt) && m0.includes(T8) && m0.length > 1 && /^8 AM is marked/.test(await said(p).innerText()), w + ' clock: ' + cvt + ' in LA is marked next to the suggested hours: ' + m0);
      if (out) await p.screenshot({ path: `${out}/houralong-${w}.png`, fullPage: true });
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
      await p.click('.autosel'); m0 = await marks(p); ok(m0.length && !m0.includes(T8) && !await said(p).count(), w + ' Select what suits everyone: only the suggested hours, note gone'); await shut(p);
      const at = t => Date.parse(t) / 6e4, L = '#/?tz=America/Los_Angeles&g=';
      p = await form(L + 'Europe/London&h=1&on=' + at('2027-01-21T20:00Z'), LA); ok((await marks(p)).includes('01-21|720') === !await said(p).count(), w + ' noon: note only when the hour was not suggested anyway'); await shut(p);
      p = await form(L + 'Asia/Kolkata&h=1&on=' + at('2027-01-21T15:30Z'), LA); m0 = await marks(p); ok(m0.includes('01-21|450'), w + ' 9 PM in India = 7:30 AM in LA: half hours are shown and 7:30 is marked'); await shut(p);
// W193: a night hour opens all 24 hours; a quarter hour is explained
      const wide = p => p.getByRole('button', { name: 'Show 6a–11p only' }).count();
      p = await form(L + 'Europe/London&h=1&on=' + at('2027-01-21T13:00Z'), LA); m0 = await marks(p); ok(m0.includes('01-21|300') && m0.length > 1 && await wide(p) === 1 && /^5 AM is marked/.test(await said(p).innerText()), w + ' 5 AM in LA = 1 PM in London: 24 hours open, marked with the reason: ' + m0);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' night hour: no sideways overflow');
      if (out) { await p.locator('#hours').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/nightalong-${w}.png`, fullPage: true }); }
      await p.click('.autosel'); m0 = await marks(p); ok(m0.length && !m0.includes('01-21|300') && !await said(p).count(), w + ' night hour: Select drops it'); await shut(p);
      p = await form(L + 'Asia/Seoul&h=1&on=' + at('2027-01-22T07:00Z'), LA); m0 = await marks(p); ok(m0.includes('01-21|1380') && await wide(p) === 1, w + ' 4 PM in Seoul = 11 PM in LA: marked: ' + m0);
      await p.getByRole('button', { name: 'Show 6a–11p only' }).click(); m0 = await marks(p); ok(m0.length && !m0.includes('01-21|1380') && await wide(p) === 0, w + ' back to 6a–11p: the night hour is unmarked'); await shut(p);
      p = await form(L + 'Asia/Kolkata&h=1&on=' + at('2027-01-21T12:30Z'), LA); m0 = await marks(p); ok(m0.includes('01-21|270'), w + ' 6 PM in India = 4:30 AM in LA: marked: ' + m0); await shut(p);
      p = await form(L + 'Europe/London&h=1&on=' + at('2027-01-21T16:00Z'), LA); ok(await wide(p) === 0, w + ' a daytime hour: the grid stays 6a–11p'); await shut(p);
      p = await form(L + 'Asia/Kathmandu&h=1&on=' + at('2027-01-22T03:15Z'), LA); m0 = await marks(p); ok(m0.length && /^You chose 7:15 PM in the converter\. It is not marked/.test(await p.locator('.anote', { hasText: 'You chose' }).innerText()), w + ' 9 AM in Nepal = 7:15 PM in LA: not a start time, said so'); if (out) await p.screenshot({ path: `${out}/quarteralong-${w}.png`, fullPage: true }); await shut(p);
      p = await form(L + 'Europe/London&h=1&on=1', LA); await is(p, FIVE, 'h=1 with a day long over = the next 5 weekdays'); ok(!await said(p).count(), w + ' and no note'); await shut(p);
      p = await ko(LA); for (let i = 0; i < 8; i++) await p.click('#dp'); ok(!/h=1/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: a day only, no hour'); await p.click('#tq button[data-m="540"]');
      ok(/h=1/.test(await p.getAttribute('#poll', 'href')), w + ' Korean page: 9 AM chosen'); await p.click('#poll'); await p.waitForSelector('.ac.on'); m0 = await marks(p); ok(m0.includes('01-20|960'), w + ' 9 AM in Seoul = 4 PM the day before in LA, marked: ' + m0); await shut(p);

      // W198: only a time was chosen: the usual 5 weekdays stay, the hour is marked on each of them, also when it is over for today.
      const each = (m, t) => m.filter(k => k.endsWith('|' + t)).length;
      p = await clock('#c=America/Los_Angeles,Europe/London', LA); await p.click('#cvgo'); for (let i = 0; i < 4; i++) await p.click('#cvtm'); const h2 = await p.getAttribute('#mkpoll', 'href'); await p.click('#mkpoll'); await is(p, FIVE, 'clock, only 8 AM chosen (' + h2.replace(/.*&on/, 'on') + ')'); m0 = await marks(p);
      ok(each(m0, 480) === 5 && m0.length > 5 && await said(p).count() === 1 && /^8 AM is marked/.test(await said(p).innerText()), w + ' 8 AM is marked on all 5 days with the reason: ' + m0); if (out) await p.screenshot({ path: `${out}/timealong-${w}.png`, fullPage: true });
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' only a time: no sideways overflow'); await p.click('.autosel'); m0 = await marks(p); ok(m0.length && each(m0, 480) === 0 && !await said(p).count(), w + ' only a time: Select drops it'); await shut(p);
      p = await clock('#c=America/Los_Angeles,Europe/London', LA); await p.click('#cvgo'); await p.click('#cvtm'); await p.click('#cvx'); ok(!/on=/.test(await p.getAttribute('#mkpoll', 'href')), w + ' clock: back to now = the time no longer goes along'); await shut(p);
      p = await ko(LA); await p.click('#tq button[data-m="540"]'); await p.click('#poll'); await is(p, FIVE, 'Korean page, only 9 AM in Seoul chosen'); m0 = await marks(p); ok(each(m0, 960) === 5, w + ' = 4 PM in LA, marked on all 5 days: ' + m0); await shut(p);
      p = await form(L + 'Europe/London&h=2&on=' + at('2027-01-12T13:00Z'), LA); m0 = await marks(p); ok(each(m0, 300) === 5 && await wide(p) === 1, w + ' only 5 AM: 24 hours open, marked on all 5 days'); await shut(p);
      p = await form(L + 'Asia/Kathmandu&h=2&on=' + at('2027-01-12T03:15Z'), LA); ok(/^You chose 7:15 PM in the converter\. It is not marked/.test(await p.locator('.anote', { hasText: 'You chose' }).innerText()), w + ' only a quarter hour: explained'); await shut(p);
      p = await form(L + 'Europe/London&h=2', LA); await is(p, FIVE, 'h=2 without a moment'); ok(!await said(p).count(), w + ' and no note'); await shut(p);

      for (const [v, m] of [['1', 'a day long over'], ['abc', 'no number'], ['99999999999', 'a day far away'], ['', 'empty'], ['-5', 'negative']]) { p = await form('#/?tz=America/New_York&g=Asia/Seoul&on=' + v, NY); await is(p, FIVE, 'on=' + v + ' (' + m + ') = the next 5 weekdays'); await shut(p); }
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); }
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
