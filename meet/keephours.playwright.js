// W45: hours the organizer marked by hand survive adding/removing a guest, a zone change and other days; a day added later gets the nearest marked day's hours.
// Pre-fix LIVE = FAIL: an added day looked picked but had no hours (guests were never offered it); a guest or zone change refilled 9a–5p over the marks.
// Usage: node meet/keephours.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const btn = (name, exact) => p.getByRole('button', { name, exact: !!exact }), day = n => p.locator('.cal button', { hasText: new RegExp('^' + n + '$') }).click();
    const on = () => p.$$eval('.ac.on', a => a.map(x => x.dataset.k.slice(8)).sort().join(' ')), toast = () => p.textContent('#toast');
    const is = async (want, m) => { const t = await on(); ok(t === want, w + ' ' + m + ' (' + t.slice(0, 70) + ')'); };
    const cell = k => p.locator('.ac[data-k="2027-01-' + k + '"]').click();
    await p.goto(U); await p.waitForSelector('.ac[data-k]');
    ok(await p.locator('.ac.on').count() === 40, w + ' untouched form: 5 days of 9a–5p');
    await day(18); ok(await p.locator('.ac.on').count() === 48, w + ' untouched form: an added day is filled too'); await day(18);
    await btn('Clear', true).click(); await day(18); await is('', 'after Clear an added day stays blank'); await day(18);
    await cell('11|600'); await cell('15|660'); await cell('15|720');
    await day(18); await is('11|600 15|660 15|720 18|660 18|720', 'an added day gets the nearest marked day\'s hours'); ok(/new day got the hours/.test(await toast()), w + ' and the page says so (' + await toast() + ')');
    if (S) await p.locator('.agrid').screenshot({ path: S + '/keephours-' + w + '.png' });
    await day(18); await is('11|600 15|660 15|720', 'taking the day off again leaves the others'); 
    await btn('+ Seoul').click(); await is('11|600 15|660 15|720', 'adding a guest keeps the marks'); ok(/Kept the hours you marked/.test(await toast()), w + ' and says so (' + await toast() + ')');
    if (S) await p.screenshot({ path: S + '/keephours-guest-' + w + '.png', fullPage: true });
    await btn(/^Seoul.*✕$/).click(); await is('11|600 15|660 15|720', 'removing a guest keeps the marks');
    await p.locator('.tzbtn').click(); await p.keyboard.type('denver'); await p.keyboard.press('Enter'); await is('11|600 15|660 15|720', 'changing my zone keeps the marks');
    await day(12); await day(13); await day(14); await day(11); await day(15); ok(await p.locator('.ac.on').count() === 0, w + ' no days, no hours');
    await day(12); ok(await p.locator('.ac.on').count() === 8, w + ' starting over from no days fills 9a–5p again');
    await cell('12|540'); await btn('Next week (Mon–Fri)').click(); ok(await p.locator('.ac.on').count() === 35, w + ' other days picked by a shortcut follow the marks (' + await p.locator('.ac.on').count() + ' of 35)');
    await p.locator('.autosel').click(); const n = await p.locator('.ac.on').count(); await btn('+ Seoul').click(); const two = await on(); await p.locator('.autosel').click();
    ok(n === 40 && two === await on() && two, w + ' after the Select button a new guest is taken into account again');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
