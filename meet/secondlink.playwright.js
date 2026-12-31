// W210: a guest opens a second one-tap link from the same email. It adds a time; the card says so before and after, and taking the first off works.
// Usage: node meet/secondlink.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'secondlink01';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T17:00:00.000Z', '2027-01-12T18:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    p.setDefaultTimeout(8000); await p.clock.setFixedTime(new Date('2027-01-08T12:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U); await p.evaluate(([T, ID]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: 'x', votes: {} } })), [T, ID]);
    const open = async i => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + '?slot=' + i + '&as=Mina'); await p.waitForSelector('text=Yes, save'); };
    const card = async () => (await p.locator('.card').first().textContent()).replace(/\s+/g, ' '), yes = async () => { await p.click('text=Yes, save'); await p.waitForSelector('text=✓ Saved, Mina'); };
    const votes = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes.Mina, ID);
    await open(0); ok(!/already said yes/.test(await card()), w + ' first link: nothing said about other times');
    await yes(); ok(!/in all/.test(await card()) && /just close this page/.test(await card()), w + ' first yes: the plain message');
    await open(2); ok(/You already said yes to 1 other time\. It stays too, unless you take it off below\./.test(await card()), w + ' second link: says the first yes stays, before the tap');
    if (S) await p.screenshot({ path: S + '/secondlink-ask-' + w + '.png' });
    await yes(); ok(/You said yes to 2 times in all/.test(await card()), w + ' second yes: says how many times in all');
    if (S) await p.screenshot({ path: S + '/secondlink-done-' + w + '.png' });
    await open(3); ok(/yes to 2 other times\. They stay too, unless you take them off below\./.test(await card()), w + ' third link: plural');
    // Switching days: take the earlier times off, then say yes to this one.
    for (const s of [T[0], T[2]]) await p.click('.slot[data-s="' + s + '"]');
    await yes(); ok(JSON.stringify(await votes()) === JSON.stringify([T[3]]), w + ' earlier times taken off below, then yes: only the new time is saved ' + JSON.stringify(await votes()));
    ok(!/in all/.test(await card()), w + ' one time left: the plain message again');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
