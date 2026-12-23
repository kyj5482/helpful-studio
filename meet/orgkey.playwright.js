// W32: organizer on a second device. The private link works; a cut-off link says so, is forgotten, and does not block the full link later.
// Usage: node meet/orgkey.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'orgkey000001', KEY = 'goodkey123456789', CUT = 'goodkey1';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const reset = async () => { await p.goto('about:blank'); await p.goto(U); await p.evaluate(([T, ID, KEY]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: KEY, votes: { Mina: [T[0]], Lee: [T[1]], Ana: [T[2], T[0]] } } })); }, [T, ID, KEY]); };
    const open = async q => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (q || '')); await p.waitForSelector('.slot[data-s], .card.final'); };
    const saved = () => p.evaluate(ID => localStorage.getItem('org_' + ID), ID), final = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID]?.poll.finalSlot, ID);
    const pick = () => p.locator('text=Pick this time').first(), note = () => p.locator('text=That organizer link did not work');
    await reset(); await open('?o=' + KEY); ok(await pick().isVisible() && !p.url().includes('o='), w + ' full link on a new device: can pick; key left the address bar');
    ok(/2\/3 · can't: Lee/.test(await p.textContent('.best li')), w + ' split answers: best time first, names who cannot');
    await reset(); await open('?o=' + CUT); await pick().click(); await note().waitFor({ timeout: 4000 }).catch(() => {});
    ok(await note().isVisible(), w + ' cut-off link: the page says why picking failed'); ok(!(await final()), w + ' nothing was set'); ok(!(await saved()), w + ' the refused key is forgotten');
    ok(!(await pick().count()) && !/organize/.test(await p.evaluate(() => localStorage.getItem('myPolls') || '')) && !(await p.evaluate(ID => (localStorage.getItem('myPolls') || '').includes(ID), ID)), w + ' no organizer buttons, not listed as your poll');
    if (S) await p.screenshot({ path: S + '/orgkey-' + w + '.png' });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    await open('?o=' + KEY); ok(await saved() === KEY, w + ' the full link afterwards is remembered'); ok(!(await note().count()), w + ' old message gone');
    await open('?o=' + CUT); await pick().click(); await p.locator('text=has another key').waitFor({ timeout: 4000 }).catch(() => {}); ok(await saved() === KEY && await pick().count() > 0, w + ' a bad link does not replace the good saved key');
    await pick().click(); await p.waitForSelector('.card.final', { timeout: 4000 }).catch(() => {}); ok(await final() === T[0], w + ' trying again sets the time');
    // stuck from before this fix: bad key saved, then the full link opened and used
    await reset(); await p.evaluate(([ID, CUT]) => localStorage.setItem('org_' + ID, CUT), [ID, CUT]); await open('?o=' + KEY); await pick().click(); await p.waitForSelector('.card.final', { timeout: 4000 }).catch(() => {});
    ok(await saved() === KEY, w + ' a key that worked replaces a bad saved one'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
