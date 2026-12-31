// W214: the organizer opens a guest's personal or one-tap link in the browser that made the poll: the page says whose link it is and that saving answers for that guest.
// Usage: node meet/trylink.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'trylink00001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T17:00:00.000Z', '2027-01-12T18:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    p.setDefaultTimeout(8000); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const reset = async (org, final) => { await p.goto('about:blank'); await p.goto(U); await p.evaluate(([T, ID, KEY, org, final]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: final ? T[0] : null }, org: KEY, votes: {} } })); if (org) localStorage.setItem('org_' + ID, KEY); }, [T, ID, KEY, org, final]); };
    const open = async (q, sel) => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + q); await p.waitForSelector(sel || '.slot[data-s]'); };
    const note = p.locator('.trial'), text = async () => await note.count() ? (await note.innerText()).replace(/\s+/g, ' ') : '';
    await reset(true); await open(''); ok(!await note.count(), w + ' plain link: no note');
    await open('?as=Mina'); ok(/link for \W?Mina\W/.test(await text()) && /Saving here answers for them/.test(await text()) && /private window/.test(await text()), w + ' personal link: whose link, what saving does, how to see their page: ' + await text());
    await open('?slot=0&as=Mina'); ok(/Mina/.test(await text()), w + ' one-tap link: the same note');
    ok(await p.evaluate(() => { const n = document.querySelector('.trial'); return !!n && scrollY === 0 && n.getBoundingClientRect().bottom < 400; }), w + ' the note is on the first screen, above the organizer panel');
    if (S && await note.count()) { await p.screenshot({ path: S + '/trylink-' + w + '.png' }); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    // Typing in a guest's emailed answer through that link still works, and the note goes once it is saved.
    await p.click('text=Save 1 time'); await p.waitForSelector('text=You answered as'); ok(!await note.count(), w + ' after saving: the note is gone');
    ok(JSON.stringify(await p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes.Mina, ID)) === JSON.stringify([T[0]]), w + ' the answer is saved for Mina');
    await reset(true, true); await open('?as=Mina', '.card.final'); ok(!await note.count(), w + ' final time set: no note');
    await reset(false); await open('?slot=0&as=Mina'); ok(!await note.count() && await p.locator('button', { hasText: 'Yes, save' }).isVisible(), w + ' the guest: the one-tap card, no note');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
