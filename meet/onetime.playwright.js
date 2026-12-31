// W215: a poll that offers ONE time asks one question, and a guest who cannot make it sees how to say so before pressing anything.
// Usage: node meet/onetime.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'onetime00001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-13T00:00:00.000Z', '2027-01-13T01:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    p.setDefaultTimeout(8000); let now = '2027-01-08T17:00:00Z';
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const open = async (slots, org) => { await p.clock.setFixedTime(new Date(now)); await p.goto('about:blank'); await p.goto(U); await p.evaluate(([slots, ID, org]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null }, org: 'k', votes: {} } })); if (org) localStorage.setItem('org_' + ID, 'k'); }, [slots, ID, org]); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s]'); };
    const card = async () => (await p.locator('.card', { has: p.locator('.slot[data-s]') }).innerText()).replace(/\s+/g, ' ');
    const votes = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes, ID);
    await open([T[0]]); let t = await card();
    ok(/Does this time work for you\?/.test(t) && !/every time/.test(t), w + ' one time: the heading asks about that time');
    ok(!/several/.test(t), w + ' one time: no tip about dragging across several');
    ok(/Can.t make it\? Save without picking any/.test(t), w + ' one time: how to say no is on the page');
    ok(await p.evaluate(() => { const h = [...document.querySelectorAll('.none')][0]; return !!h && h.getBoundingClientRect().bottom < document.querySelector('.bar').getBoundingClientRect().top; }).catch(() => false), w + ' that line is on the first screen, above the Save bar');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    if (S) await p.screenshot({ path: S + '/onetime-' + w + '.png' });
    // Doing what the line says stores a 'no' for that guest.
    await p.locator('input[placeholder*="name" i]').last().fill('Mina'); await p.click('text=Save my times'); const arm = await p.locator('.bar button.big').innerText(); ok(/^Can.t make it · tap to save$/.test(arm), w + ' one time: the button says "Can’t make it" (' + arm + ')');
    ok(await p.locator('text=tell the organizer you can’t make it').count() === 1, w + ' one time: the message says the same');
    if (S) await p.screenshot({ path: S + '/onetime-arm-' + w + '.png' });
    await p.locator('.bar button.big').click(); await p.waitForSelector('text=You answered as'); const done = await p.locator('.bar button.big').innerText(); ok(/^Saved ✓ Can.t make it$/.test(done), w + ' one time: saved as "Can’t make it" (' + done + ')');
    ok(JSON.stringify((await votes()).Mina) === '[]', w + ' following the line saves a no');
    await open(T); t = await card(); ok(/Tap every time that works for you/.test(t) && /None work\? Save without picking/.test(t), w + ' two times: the usual heading, and how to say none work');
    now = '2027-01-13T00:30:00Z'; await open(T); ok(/Does this time work for you\?/.test(await card()), w + ' two times, one already passed: asks about the one left');
    now = '2027-01-08T17:00:00Z';
    for (const [slots, names, want] of [[[T[0]], ['Mina'], /This time does not work for Mina\./], [[T[0]], ['Mina', 'Lee'], /This time does not work for anyone who replied \(2\)\./], [T, ['Mina'], /None of these times work for Mina\./]]) {
      await open(slots, true); await p.evaluate(([ID, names]) => { const m = JSON.parse(localStorage.getItem('meetMock')); names.forEach(n => m[ID].votes[n] = []); localStorage.setItem('meetMock', JSON.stringify(m)); }, [ID, names]);
      await p.reload(); await p.waitForSelector('.nofit').catch(() => {}); const f = (await p.locator('.nofit').allInnerTexts()).join(' ').replace(/\s+/g, ' '); ok(want.test(f), w + ' organizer, ' + slots.length + ' time(s), ' + names.length + ' no: ' + f);
      if (S && names.length === 1 && !slots[1]) await p.screenshot({ path: S + '/onetime-org-' + w + '.png' });
    }
    await open([T[0]], true); ok(!/without picking/.test(await card()), w + ' the organizer is not told how to decline');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
