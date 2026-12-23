// W27: the hours an organizer marks are when they are free, so every offered start must leave room for the whole meeting.
// Usage: node meet/fits.playwright.js [meetUrl] [shotDir]   (the create request is caught and never reaches the API)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const run = async (name, w, steps, want, note) => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); let body = null; const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-11T17:00:00Z')); // Mon 9 AM in LA; Next 5 weekdays = Jan 12–15 + 18, no clock change
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='https://overlap-api.helpfulstudio.workers.dev';", contentType: 'text/javascript' }));
    await p.route('**/api/**', r => { if (r.request().method() === 'POST' && /\/api\/polls$/.test(r.request().url())) body = JSON.parse(r.request().postData()); return r.abort(); });
    await p.goto(U); await steps(p); const sum = await p.locator('.card:has(> .big) > .hint').textContent();
    if (S) await p.screenshot({ path: S + '/fits-' + name.replace(/\W+/g, '-') + '-' + w + '.png', fullPage: true });
    await p.locator('.card > .big', { hasText: 'Create poll' }).click(); for (let i = 0; i < 50 && !body; i++) await p.waitForTimeout(50);
    const got = (body ? body.slots : []).map(x => new Date(x).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', day: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).replace(/^(\d+), /, '$1 '));
    const day = got.filter(x => x.startsWith('12 ')).map(x => x.slice(3)); const exp = want.day || null;
    ok(exp ? day.join() === exp.join() : got.join() === want.all.join(), w + ' ' + name + ': ' + (exp ? day : got).join(' '));
    ok(sum.startsWith(got.length + ' time option'), w + ' ' + name + ': the number shown is the number sent (' + got.length + ')');
    ok(note ? note.test(sum) : !/ends within|runs longer/.test(sum), w + ' ' + name + ': note "' + sum.split('time. ')[1] + '"'); ok(!errs.length, w + ' ' + name + ': no page errors ' + errs.join());
    await c.close(); };
  const H = (a, z, s = 60) => Array.from({ length: (z - a) * 60 / s + 1 }, (_, i) => a * 60 + i * s).map(t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
  const chip = (p, t) => p.locator('.chipb', { hasText: new RegExp('^' + t + '$') }).click(), cell = (p, d, h) => p.locator('[data-k="2027-01-' + d + '|' + h * 60 + '"]').click({ position: { x: 20, y: 14 } });
  const clear = p => p.locator('#hours button.sec', { hasText: /^Clear$/ }).click();
  await Promise.all([390, 1000].flatMap(w => [
    () => run('default 1 hr', w, async () => {}, { day: H(9, 16) }),
    () => run('2 hr', w, p => chip(p, '2 hr'), { day: H(9, 15) }, /Each 2 hr meeting ends within the hours you marked/),
    () => run('1 hr every 30 min', w, p => p.click('text=Every 30 min'), { day: H(9, 16, 30) }, /Each 1 hr meeting ends within/),
    () => run('one tapped hour 2 hr', w, async p => { await chip(p, '2 hr'); await clear(p); await cell(p, 12, 14); }, { all: ['12 14:00'] }, /marked less than 2 hr, the meeting starts there and runs longer/),
    () => run('two blocks 2 hr', w, async p => { await chip(p, '2 hr'); await clear(p); for (const h of [9, 10, 11, 15, 16]) await cell(p, 12, h); }, { all: ['12 09:00', '12 10:00', '12 15:00'] }, /ends within/),
    () => run('past midnight 2 hr', w, async p => { await chip(p, '2 hr'); await clear(p); await p.click('text=Show all 24 hours'); for (const [d, h] of [[12, 22], [12, 23], [13, 0]]) await cell(p, d, h); }, { all: ['12 22:00', '12 23:00'] }, /ends within/),
  ]).map(f => f()));
  // Marking a cell recounts the options: first version took 38 ms per cell and would have made dragging lag (0.8 ms before W27).
  { const p = await (await b.newContext({ viewport: { width: 1000, height: 900 } })).newPage(); await p.goto(U); await p.click('text=Every 30 min'); await p.click('text=Show all 24 hours');
    const ms = await p.evaluate(() => { const c = [...document.querySelectorAll('.ac[data-k]:not(.on)')].slice(0, 100), t = performance.now(); c.forEach(b => { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); dispatchEvent(new PointerEvent('pointerup')); }); return (performance.now() - t) / c.length; });
    ok(ms < 12, 'marking a cell stays quick: ' + ms.toFixed(1) + ' ms'); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
