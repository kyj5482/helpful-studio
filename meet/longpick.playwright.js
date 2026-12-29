// W175: a marked block shorter than the meeting starts there and runs longer; when that reaches a guest's night, the form says so before the poll is made.
// Usage: node meet/longpick.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const NY = 'America/New_York', TK = 'Asia/Tokyo';
  await Promise.all([390, 1000].map(async w => {
    const open = async (tz, gs, d) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.clock.setFixedTime(new Date('2027-01-11T17:00:00Z')); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U + '#/?tz=' + tz + gs.map(g => '&g=' + g).join('') + '&d=' + d); await p.waitForSelector('#title'); return p; };
    const note = p => p.locator('.anote:visible', { hasText: 'runs into the night' }), text = async p => await note(p).count() ? note(p).locator('span').first().textContent() : '';
    const run = async (n, tz, gs, d, f) => { let p; try { p = await open(tz, gs, d); await f(p); ok(!p.errs.length, w + ' ' + n + ': no page errors ' + p.errs.join()); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } finally { await p?.context().close(); } };
    await run('New York with Tokyo, 3 hr', NY, [TK], 180, async p => {
      const six = p.locator('.ac.on[data-k$="|360"]'), t = await text(p); ok(await six.count() > 0, w + ' our own pre-selection marks 6 AM (8 PM in Tokyo)');
      ok(t === 'Where you marked less than 3 hr, the meeting runs into the night in Tokyo.', w + ' 3 hr: the night in Tokyo is named: ' + t); if (!t) return;
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
      await note(p).scrollIntoViewIfNeeded(); if (S) await p.screenshot({ path: S + '/longpick-' + w + '.png' });
      await p.locator('.ac.on').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
      if (await p.locator('.fcta.show').count()) { await p.click('.fcta'); await p.waitForTimeout(400); ok(await note(p).evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }) && !/#\/p\//.test(p.url()), w + ' the floating Create button shows the note first'); }
      await note(p).locator('button').click(); ok(!(await text(p)) && !(await six.count()) && await p.locator('.ac.on').count() > 0, w + ' one tap unmarks them, the evening hours stay');
      await p.click('button.big:has-text("Create poll")'); await p.waitForSelector('text=Your poll is ready');
      const sl = await p.evaluate(() => Object.values(JSON.parse(localStorage.meetMock))[0].poll.slots), h = z => new Set(sl.map(s => +new Date(+new Date(s) + z).toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo' }).slice(0, 2)));
      ok(sl.length > 0 && [...h(0), ...h(165 * 6e4)].every(x => x >= 7 && x < 22), w + ' no time in the poll starts or ends in the night in Tokyo: ' + [...h(0)]); });
    await run('length chosen on the form', NY, [TK], 60, async p => { ok(!(await text(p)), w + ' quiet: 1 hr'); await p.locator('.chipb', { hasText: /^2 hr$/ }).click(); ok(!(await text(p)), w + ' quiet: 2 hr ends at 10 PM in Tokyo'); for (let i = 0; i < 4; i++) await p.locator('button[aria-label^="Longer"]').click(); ok(/night in Tokyo/.test(await text(p)), w + ' the note comes when 3 hr is chosen'); });
    await run('London with Sydney, 3 hr', 'Europe/London', ['Australia/Sydney'], 180, async p => { ok(/night in Sydney\./.test(await text(p)) && !(await note(p).locator('button').count()), w + ' every time runs into the night: named, no button that would leave nothing'); });
    await run('two marked hours of 3', NY, [TK], 180, async p => { await p.locator('#hours button.sec', { hasText: /^Clear$/ }).click(); for (const h of [6, 7, 18, 19, 20]) await p.locator('[data-k="2027-01-12|' + h * 60 + '"]').click({ position: { x: 20, y: 14 } });
      ok(/night in Tokyo/.test(await text(p)), w + ' a 2-hour block is named too'); if (await note(p).count()) await note(p).locator('button').click(); ok((await p.locator('.ac.on').evaluateAll(x => x.map(e => +e.dataset.k.split('|')[1] / 60))).join() === '18,19,20', w + ' the whole short block goes, not only its first hour'); });
    for (const [tz, gs, d, why] of [[NY, ['Europe/London'], 180, 'the meeting fits in the marked hours'], [NY, [], 180, 'no guests'], ['America/Los_Angeles', ['Asia/Kolkata'], 180, 'runs longer, but ends before the night']]) await run(why, tz, gs, d, async p => ok(!(await text(p)), w + ' quiet: ' + why));
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
