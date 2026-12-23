// W42: under a final time, 'Best times so far' no longer competes with it: the other times are folded, named as not chosen, and never repeat the final one.
// Usage: node meet/others.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'others000001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-12T22:30:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(6000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U);
      const put = (finalSlot, votes) => p.evaluate(([T, ID, KEY, finalSlot, votes]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 30, finalSlot }, org: KEY, votes } })); }, [T, ID, KEY, finalSlot, votes]);
      const open = async q => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (q || '')); await p.waitForSelector('.slot[data-s], .card.final'); };
      const page = async () => (await p.textContent('#app, main')).replace(/\u00a0/g, ' ');
      const alts = p.locator('details.alts'), sum = alts.locator('summary');
      // the final time is NOT the one with most votes
      const V = { Mina: [T[0], T[2]], Lee: [T[2]], Tom: [T[1], T[2]] };
      for (const [who, q] of [['organizer', '?o=' + KEY], ['guest', '']]) {
        await put(T[0], V); await open(q); const m = w + ' ' + who + ': ';
        ok(await p.getByRole('button', { name: 'Change the time' }).count() === (q ? 1 : 0), m + 'opened in the right role');
        ok(!/Best times so far/.test(await page()), m + 'no "Best times so far" under a final time');
        ok(await alts.count() === 1 && !(await alts.evaluate(d => d.open)), m + 'the other times are folded');
        if (S) await p.screenshot({ path: S + '/others-' + who + '-' + w + '.png', fullPage: true });
        if (!(await alts.count())) continue;
        await sum.focus(); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('details.alts').open);
        const li = (await alts.locator('li').allTextContents()).map(t => t.replace(/\u00a0/g, ' '));
        ok(li.length === 2 && /Jan 13/.test(li[0]) && !li.some(t => /2:00 ?PM/.test(t)), m + 'keyboard opens it; most votes first, the final time is not repeated');
        ok(/Not chosen\. The final time is Tue, Jan 12/.test((await alts.textContent()).replace(/\u00a0/g, ' ')), m + 'says they were not chosen and names the final time');
        ok(!(await alts.locator('button').count()), m + 'no pick buttons');
        if (S) await p.screenshot({ path: S + '/others-open-' + who + '-' + w + '.png', fullPage: true });
        ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + 'no sideways overflow');
      }
      await put(T[2], { Mina: [T[2]], Lee: [T[2]] }); await open(); ok(!(await alts.count()) && !/Best times so far/.test(await page()), w + ' no other yes: no empty card');
      await put(T[0], V); await p.clock.setFixedTime(new Date('2027-01-12T23:30:00Z')); await open(); ok(!(await alts.count()) && !/Best times so far/.test(await page()), w + ' after the meeting: other times are not offered');
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); await put(null, V); await open('?o=' + KEY); ok(/Best times so far/.test(await page()) && await p.locator('.best li').count() === 3, w + ' no final time yet: the list is as before');
      await p.locator('.best button').first().click(); await p.waitForSelector('.card.final'); ok(!/Best times so far/.test(await page()) && await alts.locator('li').count() === 2, w + ' picking a time folds the rest at once');
    } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
