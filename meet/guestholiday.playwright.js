// W139: a guest's day off is judged by the guest's own date. Monday evening in Los Angeles is Tuesday in Tokyo, so Tokyo's Monday holiday is no reason to skip it, and Wednesday evening can be Tokyo's Thursday holiday.
// Usage: node meet/guestholiday.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], LA = 'America/Los_Angeles';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => { try {
    // opens the form with exactly these days picked
    const open = async (now, tz, gs, days) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: w, height: 844 } }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.clock.setFixedTime(new Date(now)); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U + '#/?tz=' + tz + gs.map(g => '&g=' + g).join('')); await p.waitForSelector('#title');
      await p.click('button[aria-label="Clear all days"]'); for (const d of days) await p.click(`.cal button:text-is("${d}")`); return p; };
    const day = async p => await p.locator('.holn').isVisible() ? p.locator('.holn span').first().textContent() : '';
    const note = p => p.locator('.anote:visible', { hasText: 'Some marked times fall on' }), part = async p => await note(p).count() ? note(p).locator('span').first().textContent() : '';
    const picked = p => p.locator('.agrid .ah[data-d]').evaluateAll(x => x.map(e => e.dataset.d).join()), end = async p => { ok(!p.errs.length, w + ' no page errors ' + p.errs.join()); await p.context().close(); };
    // Tokyo: Mon Jan 11 and Thu Feb 11, 2027 are holidays
    let p = await open('2027-01-06T17:00:00Z', LA, ['Asia/Tokyo'], [11]); ok(await p.locator('.ac.on').count() > 0 && !await day(p) && !await part(p), w + ' LA Monday Jan 11 is Tuesday in Tokyo: no warning: ' + await day(p)); await end(p);
    p = await open('2027-02-03T17:00:00Z', LA, ['Asia/Tokyo'], [9, 10, 11]); let t = await day(p); ok(t === '📅 Feb 10 (Feb 11 in Tokyo, a day off) is a local holiday for some guests.', w + ' LA Wednesday evening is the Thursday holiday: ' + t);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); if (S) { await p.locator('.holn').scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await p.screenshot({ path: `${S}/guestholiday-day-${w}.png` }); }
    await p.locator('.holn button').click(); ok(await picked(p) === '2027-02-09,2027-02-11' && !await day(p), w + ' Skip takes off that day only: ' + await picked(p)); await end(p);
    // same date on both sides still works
    p = await open('2027-01-06T10:00:00Z', 'Europe/London', ['Asia/Tokyo'], [11]); t = await day(p); ok(/^📅 Jan 11 \(day off in Tokyo\)/.test(t), w + ' London with Tokyo, same date: ' + t); await end(p);
    // New Year's Day by the guest's date
    p = await open('2026-12-28T17:00:00Z', LA, ['Asia/Seoul'], [31]); t = await day(p); ok(/Dec 31 \(Jan 1 in Seoul, a day off\)/.test(t), w + " New Year's Eve in LA is New Year's Day in Seoul: " + t); await end(p);
    // Christmas is a working day in Tokyo, not in Seoul
    p = await open('2026-12-21T17:00:00Z', LA, ['Asia/Tokyo', 'Asia/Seoul'], [24]); t = await day(p); ok(/Dec 24 \(Dec 25 in Seoul, a day off\)/.test(t), w + ' Christmas Eve in LA: Seoul only: ' + t); await end(p);
    // part of the day only: mark the whole of Wed Feb 10, of which the evening is Tokyo's holiday
    p = await open('2027-02-03T17:00:00Z', LA, ['Asia/Tokyo'], [10]); const off = p.locator('.ac[data-k="2027-02-10|360"]'); await off.focus(); await p.keyboard.press('Enter'); if (!await p.locator('.ac.on[data-k="2027-02-10|360"]').count()) await p.keyboard.press('Space');
    ok(await p.locator('.ac.on[data-k="2027-02-10|360"]').count() === 1 && !(await day(p)), w + ' 6 AM (still Wednesday 11 PM in Tokyo) is marked too: the day itself is not to be skipped: ' + await day(p));
    t = await part(p); ok(t === 'Some marked times fall on a day off (Feb 11) in Tokyo', w + ' but the evening is named: ' + t); if (S) { await note(p).scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await p.screenshot({ path: `${S}/guestholiday-part-${w}.png` }); }
    await note(p).locator('button').click(); ok((await p.locator('.ac.on').evaluateAll(x => x.map(e => e.dataset.k).join())) === '2027-02-10|360' && !await part(p) && !await day(p), w + ' one tap unmarks the evening only'); await end(p);
  } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
