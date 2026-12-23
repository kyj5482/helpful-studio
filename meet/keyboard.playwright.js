// W43: the whole poll without a pointer. Pre-fix LIVE = FAIL: Space/Enter/click() did nothing on either time grid, and focus fell to the page top after each step.
// Usage: node meet/keyboard.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'kbdfinal0001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const foc = () => p.evaluate(() => { const a = document.activeElement; return a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim(); });
    const tabTo = async re => { for (let i = 0; i < 400; i++) { await p.keyboard.press('Tab'); if (re.test(await foc())) return true; } return false; };
    const key = async k => { await p.keyboard.press(k); await p.waitForTimeout(250); };
    // organizer: create
    await p.goto(U); await p.waitForSelector('.ac[data-k]');
    const day = p.locator('.cal button:not([disabled])').nth(6), dn = await day.textContent(), was = await day.getAttribute('aria-pressed'); await day.focus(); await key('Space');
    ok(await foc() === 'BUTTON ' + dn && await p.evaluate(() => document.activeElement.getAttribute('aria-pressed')) !== was, w + ' calendar: Space flips the day and focus stays on it');
    const cell = p.locator('.ac.on').first(), k = await cell.getAttribute('data-k'), at = () => p.getAttribute('[data-k="' + k + '"]', 'aria-pressed'); await cell.focus();
    ok(/^BUTTON \w+day, \w+ \d+, \d+(:\d\d)? [AP]M$/.test(await foc()), w + ' hours grid: a cell says its day and time (' + (await foc()).slice(0, 50) + ')');
    await key('Space'); const a1 = await at(); await key('Enter'); ok(a1 === 'false' && await at() === 'true', w + ' hours grid: Space unmarks, Enter marks');
    await p.locator('[data-k="' + k + '"]').evaluate(e => e.click()); ok(await at() === 'false', w + ' hours grid: a click without a pointer (screen reader) works');
    const m = p.locator('.ac.on').nth(3), mk = await m.getAttribute('data-k'); await m.click(); ok(await p.getAttribute('[data-k="' + mk + '"]', 'aria-pressed') === 'false', w + ' hours grid: one mouse click still flips once');
    await p.getByRole('button', { name: 'Clear', exact: true }).focus(); await key('Enter'); ok(await foc() === 'BUTTON Clear', w + ' Clear keeps focus');
    // guest: answer
    const open = async q => { await p.goto('about:blank'); await p.goto(U); await p.evaluate(([T, ID, KEY]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: KEY, votes: { Mina: [T[0]], Lee: [T[1], T[0]] } } })); }, [T, ID, KEY]); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + q); await p.waitForSelector('.slot[data-s]'); };
    const votes = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes, ID), final = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].poll.finalSlot, ID);
    await open(''); ok(await tabTo(/Tue, Jan 12, 2:00 PM, 2 yes/), w + ' guest: a time says its day and how many said yes');
    const s0 = () => p.getAttribute('.slot[data-s="' + T[0] + '"]', 'aria-pressed');
    await key('Space'); ok(await s0() === 'true', w + ' guest: Space picks a time'); await key('Enter'); ok(await s0() === 'false', w + ' guest: Enter unpicks it'); await key('Space');
    const m2 = p.locator('.slot[data-s="' + T[1] + '"]'); await m2.click(); ok(await m2.getAttribute('aria-pressed') === 'true', w + ' guest: one mouse click picks once'); await m2.click(); await p.waitForTimeout(900);
    await p.focus('input[aria-label="Your name"]'); await p.keyboard.type('Ana'); await key('Enter'); await p.waitForSelector('.big.saved').catch(() => {});
    const an = (await votes()).Ana; ok(JSON.stringify(an && (an.slots || an)) === JSON.stringify([T[0]]), w + ' guest: the picked time is saved, not "none work" (' + JSON.stringify(an) + ')');
    ok(/^BUTTON Saved/.test(await foc()), w + ' guest: focus is on Saved after Enter (' + (await foc()).slice(0, 30) + ')');
    if (S) await p.screenshot({ path: S + '/keyboard-guest-' + w + '.png' });
    // organizer: final time
    const onFinal = async t => ok(/^H2 ✅ Final time/.test(await foc()), w + ' ' + t + ': focus is on the final card (' + (await foc()).slice(0, 30) + ')');
    await open('?o=' + KEY); ok(await tabTo(/Pick this time: \w+, Jan 12/), w + ' organizer: the pick button names its time'); await key('Enter'); await p.waitForSelector('.card.final'); await p.waitForTimeout(300);
    ok(await final() === T[0], w + ' organizer: Enter sets the final time'); await onFinal('after picking');
    if (S) await p.screenshot({ path: S + '/keyboard-final-' + w + '.png' });
    ok(await tabTo(/Change the time/), w + ' Change the time is reachable'); await key('Enter'); await tabTo(/Keep the current/); await key('Enter'); await onFinal('after keeping');
    await tabTo(/Change the time/); await key('Enter'); await p.keyboard.press('Shift+Tab'); await tabTo(/Pick this time: \w+, Jan 13/); await key('Enter'); await p.waitForTimeout(300); ok(await final() === T[1], w + ' organizer: Enter changes the final time'); await onFinal('after changing');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
