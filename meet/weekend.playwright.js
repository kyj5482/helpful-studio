// W110: a marked hour that is Saturday or Sunday for a guest is named under the grid, with one tap to unmark. The organizer's own weekend, Fri–Sat countries and same-day guests stay quiet.
// Usage: node meet/weekend.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const open = async (now, tz, gs) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: w, height: 844 } }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(8000);
      await p.clock.setFixedTime(new Date(now)); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U + '#/?tz=' + tz + gs.map(g => '&g=' + g).join('')); await p.waitForSelector('#title'); return p; };
    const note = p => p.locator('.anote:visible', { hasText: 'Some marked times fall on' }), text = async p => await note(p).count() ? (await note(p).locator('span').first().textContent()) : '', days = p => p.locator('.agrid .ah[data-d]').evaluateAll(x => x.map(e => e.dataset.d));
    const MON = '2027-01-11T17:00:00Z', LA = 'America/Los_Angeles'; // Monday 9 AM in LA → next 5 weekdays = Jan 12–15 + Mon 18
    let p = await open(MON, LA, ['Asia/Seoul', 'Pacific/Auckland']);
    const t = await text(p); ok(t === 'Some marked times fall on Saturday in Seoul, Auckland', w + ' LA with Seoul + Auckland: Friday is named as their Saturday: ' + t);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    if (S && t) { await note(p).scrollIntoViewIfNeeded(); await p.screenshot({ path: S + '/weekend-' + w + '.png' }); }
    // the floating Create button (what a phone user presses) stops at the note once, then the real button is on screen
    if (t) { await p.locator('#hours h2').scrollIntoViewIfNeeded(); await p.locator('.ac.on').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.click('.fcta'); await p.waitForTimeout(400); ok(await note(p).evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }) && !/#\/p\//.test(p.url()), w + ' the floating Create button shows the note first');
      await note(p).locator('button').click(); }
    ok(!(await text(p)) && (await days(p)).join() === '2027-01-12,2027-01-13,2027-01-14,2027-01-15,2027-01-18' && !(await p.locator('.ac.on[data-k^="2027-01-15"]').count()), w + ' one tap unmarks them, and only them');
    ok(await p.locator('.miss:visible', { hasText: 'No time is marked on Fri, Jan 15' }).count() === 1, w + ' the Friday left empty is named');
    ok(await p.evaluate(() => document.activeElement.textContent === 'Create poll →'), w + ' focus goes on to Create');
    await p.click('button.big:has-text("Create poll")'); await p.waitForSelector('text=Your poll is ready');
    const sl = await p.evaluate(() => Object.values(JSON.parse(localStorage.meetMock))[0].poll.slots), wd = sl.map(s => new Date(s).toLocaleDateString('en-US', { timeZone: 'Asia/Seoul', weekday: 'short' }));
    ok(sl.length > 0 && !wd.some(d => /Sat|Sun/.test(d)), w + ' the poll offers no weekend time in Seoul: ' + [...new Set(wd)]); ok(!p.errs.length, w + ' no page errors ' + p.errs.join()); await p.context().close();
    // Seoul organizer, Monday morning = Sunday in Honolulu
    p = await open('2027-01-07T01:00:00Z', 'Asia/Seoul', ['Pacific/Honolulu']); const h = await text(p); ok(/Sunday in Honolulu/.test(h) && !/Saturday/.test(h), w + ' Seoul with Honolulu: Monday is named as their Sunday: ' + h); await p.context().close();
    for (const [gs, why] of [[['America/New_York', 'Europe/London'], 'same weekday everywhere'], [['Asia/Riyadh'], 'a Fri–Sat country is not judged'], [[], 'no guests']]) { p = await open(MON, LA, gs); ok(!(await text(p)), w + ' quiet: ' + why); await p.context().close(); }
    // the organizer picks a Saturday on purpose
    p = await open(MON, LA, ['America/New_York']); await p.click('button[aria-label="Clear all days"]'); await p.click('.cal button:text-is("16")'); ok((await days(p)).join() === '2027-01-16' && !(await text(p)), w + ' quiet: the organizer chose a Saturday'); await p.context().close();
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
