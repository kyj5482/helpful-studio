// W69: a half-made poll survives a reload (phones drop background tabs), in this tab only; it goes on create / Start over.
// Pre-fix LIVE = FAIL: every choice was lost.
// Usage: node meet/draft.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => { try {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(10000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    let now = new Date('2027-01-08T17:00:00Z'); await p.clock.setFixedTime(now);
    await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const ready = () => p.waitForSelector('.ac[data-k]'), btn = (n, exact) => p.getByRole('button', { name: n, exact }), cue = p.locator('.linkcue', { hasText: 'unfinished poll' });
    const state = () => p.evaluate(() => ({ title: document.getElementById('title').value, days: [...document.querySelectorAll('.cal .sel')].map(x => x.textContent).join(), len: document.querySelector('.stval').textContent, on: [...document.querySelectorAll('.ac.on')].map(x => x.dataset.k).sort().join(), guests: [...document.querySelectorAll('.chipb.on[title=Remove]')].map(x => x.textContent).join(), sum: document.querySelector('.dsum').textContent, seg: [...document.querySelectorAll('.seg .on')].map(x => x.textContent).join() }));
    const reload = async () => { await p.reload(); await ready(); };
    await p.goto(U); await ready(); const first = await state();
    await reload(); ok(!(await cue.count()) && JSON.stringify(await state()) === JSON.stringify(first), w + ' nothing changed: a reload shows the plain form, no note');
    await btn('+ Seoul').click(); await p.fill('#title', 'Kickoff'); await btn('Longer by 15 minutes').click(); await btn('Every 30 min').click();
    await p.locator('.cal button', { hasText: /^20$/ }).click(); const auto = await state();
    await reload(); const a2 = await state(); ok(JSON.stringify(a2) === JSON.stringify(auto), w + ' guests, name, length, step and days survive a reload' + (JSON.stringify(a2) === JSON.stringify(auto) ? '' : ' ' + JSON.stringify([auto, a2])));
    ok(await cue.count() === 1, w + ' the form says the unfinished poll is still here');
    const cell = p.locator('.ac.on[data-k="2027-01-12|900"], .ac[data-k="2027-01-12|900"]').first(); await cell.click(); const hand = await state(); ok(hand.on !== auto.on, w + ' an hour is changed by hand');
    await reload(); ok((await state()).on === hand.on, w + ' hours marked by hand survive a reload');
    if (S) await p.locator('.linkcue').evaluate(x => x.scrollIntoView({ block: 'center' })), await p.screenshot({ path: S + '/draft-' + w + '.png' });
    // Another address (a city-pair link) starts its own form; going back brings the draft again.
    await p.evaluate(() => { location.hash = '#/?tz=America/Los_Angeles&g=Europe/London'; }); await p.waitForFunction(() => /London/.test(document.querySelector('.linkcue')?.textContent || '')); await ready();
    ok(!(await cue.count()) && (await state()).title === '', w + ' a link with its own cities is not overwritten by the draft');
    await p.goBack(); await p.waitForFunction(() => document.getElementById('title')?.value === 'Kickoff').then(() => ok(true, w + ' Back brings the draft again'), () => ok(false, w + ' Back brings the draft again'));
    // Days that are over by the time the tab is opened again are dropped, with their hours.
    await p.clock.setFixedTime(new Date('2027-01-13T17:00:00Z')); await reload(); const late = await state();
    ok(late.title === 'Kickoff' && !/2027-01-1[012]\|/.test(late.on) && late.on !== '' && !/11|12/.test(late.days), w + ' days already over are dropped (' + late.days + ')');
    await btn('Start over').click(); await p.waitForFunction(() => document.getElementById('title')?.value === ''); await ready();
    ok(!(await cue.count()) && (await state()).guests === '', w + ' Start over = a plain form'); await reload(); ok((await state()).title === '' && !(await cue.count()), w + ' … also after a reload');
    // A created poll leaves no draft behind.
    await p.fill('#title', 'Second'); await reload(); ok((await state()).title === 'Second', w + ' a name alone is kept');
    await p.locator('button.big', { hasText: 'Create poll' }).first().click(); await p.waitForFunction(() => /#\/p\//.test(location.hash)); await p.reload(); await p.goto(U + '?x=1'); await ready();
    ok((await state()).title === '' && await p.evaluate(() => sessionStorage.getItem('draft:')) === null, w + ' creating the poll clears the draft');
    // A damaged entry must never break the page.
    await p.goto('about:blank'); await p.goto(U); await ready(); await p.fill('#title', 'x');
    for (const v of ['{', '[]', '{"tz":"Nope/Zone","guests":[]}', '{"tz":"Asia/Seoul","guests":["Bad/Zone"]}', '{"tz":"Asia/Seoul","guests":["Asia/Tokyo"]}']) {
      await c.addInitScript(v => { sessionStorage.setItem('draft:', v); }, v); await p.reload(); const good = await ready().then(() => true, () => false);
      ok(good && await p.locator('.chipb.on[title=Remove]').count() === 0, w + ' damaged entry ' + v.slice(0, 48) + ' = plain form'); }
    ok(!errs.length, w + ' no page errors ' + errs.join('; ')); await c.close();
  } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
