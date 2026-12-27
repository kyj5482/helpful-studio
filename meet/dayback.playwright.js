// W123: a calendar day tapped off by mistake and on again keeps the hours the organizer had marked on it.
// Pre-fix LIVE = FAIL: the day came back with another day's hours, with 9a–5p (it was the only day), or with none.
// Usage: node meet/dayback.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const btn = (name, exact) => p.getByRole('button', { name, exact: !!exact }), day = n => p.locator('.cal button', { hasText: new RegExp('^' + n + '$') }).click();
    const is = async (want, m) => { const t = await p.$$eval('.ac.on', a => a.map(x => x.dataset.k.slice(8)).sort().join(' ')); ok(t === want, w + ' ' + m + ' (' + (t.slice(0, 70) || 'none') + ')'); };
    const cell = k => p.locator('.ac[data-k="2027-01-' + k + '"]').click(), wipe = () => p.locator('#hours').getByRole('button', { name: 'Clear', exact: true }).click(), fresh = async () => { await p.evaluate(() => sessionStorage.clear()); await p.goto('about:blank'); await p.goto(U); await p.waitForSelector('.ac[data-k]'); await wipe(); };
    await p.goto(U); await fresh();
    await cell('11|600'); await cell('12|840'); await cell('12|900'); await day(12); await is('11|600', 'a day taken off'); await day(12); await is('11|600 12|840 12|900', 'on again: its own hours are back');
    if (S) await p.locator('#hours').screenshot({ path: S + '/dayback-' + w + '.png' });
    await day(18); await is('11|600 12|840 12|900 18|840 18|900', 'a new day still follows the nearest marked day'); await day(18);
    await btn('Clear all days').click(); await is('', 'all days cleared'); await btn('Next 5 weekdays').click();
    ok(/11\|600 12\|840 12\|900/.test(await p.$$eval('.ac.on', a => a.map(x => x.dataset.k.slice(8)).sort().join(' '))), w + ' the same days picked again: the marked hours are back');
    await fresh(); await cell('12|840'); await day(12); await day(12); await is('12|840', 'the only marked day comes back with its hour');
    await day(12); await wipe(); await day(12); await is('', 'after Clear in the grid nothing comes back');
    await cell('12|840'); await day(12); await btn('Every 30 min').click(); await day(12); await is('', 'after a change of time options no half-sized mark comes back');
    await fresh(); await btn('Show all 24 hours').click(); await cell('12|120'); await cell('12|840'); await day(12); await btn(/^Show 6a/).click(); await day(12); await is('12|840', 'an hour outside the hours shown does not come back unseen');
    ok(/^1 time option /.test(await p.textContent('.hint:not([hidden]) >> text=/time option/')), w + ' the count says 1 time');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
