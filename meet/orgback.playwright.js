// W29: an organizer who comes back after someone replied sees the best times (with 'Pick this time') before the share card.
// Usage: node meet/orgback.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T22:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const put = (votes, org) => p.evaluate(([T, votes, org]) => { localStorage.setItem('meetMock', JSON.stringify({ orgback00001: { poll: { id: 'orgback00001', title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: 'x', votes } })); org ? localStorage.setItem('org_orgback00001', 'x') : localStorage.removeItem('org_orgback00001'); }, [T, votes, org]);
    const open = async (votes, org) => { await p.goto(U); await put(votes, org); await p.goto('about:blank'); await p.goto(U + '#/p/orgback00001'); await p.waitForSelector('.slot[data-s]'); };
    const heads = () => p.$$eval('.card > h2', a => a.map(x => x.textContent)); const at = (h, re) => h.findIndex(x => re.test(x));
    await open({}, true); let h = await heads(); ok(/No answers yet/.test(h[0]), w + ' back with no replies: share card first, not called new (W157) (' + h[0] + ')');
    // a reply arrives while the tab is in the background
    await put({ Mina: [T[0]] }, true); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForSelector('.best li', { timeout: 5000 }).catch(() => {});
    h = await heads(); ok(/Best times/.test(h[0]), w + ' back to the tab after a reply: best times first (' + h[0] + ')');
    await open({ Mina: [T[0], T[1]], Lee: [T[0]] }, true); h = await heads();
    ok(/Best times/.test(h[0]) && at(h, /Share it with more guests/) === 1, w + ' reopened with replies: best times, then share (' + h.join(' | ') + ')');
    const y = await p.locator('text=Pick this time').first().evaluate(e => e.getBoundingClientRect().bottom); ok(y < 844, w + ' "Pick this time" is on the first screen (bottom at ' + Math.round(y) + ' px of 844)');
    ok(/everyone who replied \(2\)/.test(await p.textContent('.best li')), w + ' "everyone who replied", not "everyone"'); ok(/Kickoff/.test(await p.textContent('.card')), w + ' first card names the poll'); ok(await p.locator('.best').count() === 1, w + ' best times shown once');
    if (S) await p.screenshot({ path: S + '/orgback-' + w + '.png', fullPage: true });
    await p.locator('text=Pick this time').first().click(); await p.waitForSelector('.card.final'); h = await heads(); ok(at(h, /Final time/) >= 0 && at(h, /Best times/) < 0 && !(await p.locator('.card.final').evaluate(f => [...document.querySelectorAll('.best')].some(b => f.compareDocumentPosition(b) & 2))), w + ' picking works; no list above the final time, none called best (W42)');
    await open({ Mina: [T[0]] }, false); h = await heads(); ok(at(h, /Tap every time/) >= 0 && at(h, /Tap every time/) < at(h, /Best times/), w + ' guests still answer first');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
