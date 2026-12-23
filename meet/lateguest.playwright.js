// W40: a guest who opens the poll after the final time is set: told that answers are closed, warned when it is night for them, and given a message for the organizer.
// Usage: node meet/lateguest.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'lateguest001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(6000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.evaluate(([T, ID, KEY]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: T[1], orgTz: 'America/Los_Angeles' }, org: KEY, votes: { Mina: [T[0], T[1]], Lee: [T[0]] } } })), [T, ID, KEY]);
      const open = async q => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (q || '')); await p.waitForSelector('.card.final'); };
      const flat = async () => (await p.innerText('.card.final')).replace(/\u00a0/g, ' ');
      const btn = p.getByRole('button', { name: 'Copy a message for the organizer' });
      await open(); let t = await flat();
      ok(/takes no more answers/.test(t), w + ' new guest is told that answers are closed'); ok(/2:00 AM KST \(1 hr\) 🌙 night for you/.test(t), w + ' night in the guest\'s own zone is flagged');
      ok(await btn.isVisible() && !(await p.locator('.nocome textarea').isVisible()), w + ' one button, no open box'); if (S) await p.screenshot({ path: S + '/lateguest-' + w + '.png', fullPage: true });
      await p.evaluate(() => { window.__t = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async () => { throw 1; }, writeText: async t => { window.__t = t; } } }); });
      await btn.click(); await p.waitForFunction(() => window.__t); t = (await p.evaluate(() => window.__t)).replace(/\u00a0/g, ' ');
      ok(/Kickoff.*Wed, Jan 13.*9:00 AM PST \(Thu, Jan 14.*2:00 AM KST for me\)/.test(t) && t.endsWith('#/p/' + ID), w + ' message has the organizer\'s time, the guest\'s time and the guest link: ' + t.split('\n')[0]);
      await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); document.execCommand = () => false; });
      await btn.click(); await p.waitForSelector('.nocome textarea', { state: 'visible' }); ok(/Kickoff/.test(await p.inputValue('.nocome textarea')) && /blocks copying/.test(await p.textContent('#toast')), w + ' copy blocked: the message is shown to copy by hand'); if (S) await p.screenshot({ path: S + '/lateguest-box-' + w + '.png', fullPage: true });
      await open('?as=Ana&slot=0'); ok(/takes no more answers/.test(await flat()), w + ' personal one-tap link: told too');
      await open('?as=Lee'); ok(!/takes no more answers/.test(await flat()) && await btn.isVisible(), w + ' a guest who answered only gets the message button');
      await open('?o=' + KEY); ok(!(await btn.count()), w + ' the organizer does not see it'); await p.evaluate(ID => localStorage.removeItem('org_' + ID), ID);
      await p.clock.setFixedTime(new Date('2027-01-15T17:00:00Z')); await open(); ok(!(await btn.count()) && !/night for you/.test(await flat()), w + ' gone once the meeting has passed');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
