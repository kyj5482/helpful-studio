// W156: some guests replied, others did not: the organizer can copy a reminder for the group. No names and no private key in it; guests, a poll without answers and a poll with a final time do not show it.
// Usage: node meet/reminder.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'reminder0001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T23:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    // Copying is recorded, or refused as in some in-app browsers.
    await p.addInitScript(() => { window.copied = ''; const no = () => sessionStorage.getItem('noCopy');
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { if (no()) throw new Error('no'); window.copied = t; }, write: async () => { throw new Error('no'); } } });
      const ex = document.execCommand.bind(document); document.execCommand = (n, ...a) => n === 'copy' && no() ? false : ex(n, ...a); });
    const open = async (q, fin, now, votes) => {
      await p.clock.setFixedTime(new Date(now || '2027-01-08T17:00:00Z')); await p.goto('about:blank'); await p.goto(U);
      await p.evaluate(([T, ID, KEY, fin, votes]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: fin, orgTz: 'America/Los_Angeles' }, org: KEY, votes } })); }, [T, ID, KEY, fin || null, votes || { Mina: [T[0]], Lee: [T[0], T[1]] }]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + q); await p.waitForSelector('.pinfo'); };
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const r = p.locator('.remind');
    await step('some replied', async () => { await open('?o=' + KEY); ok(await r.count() === 1, w + ' some replied: a reminder is offered'); await r.locator('button').click(); await p.waitForFunction(() => window.copied);
      const t = await p.evaluate(() => window.copied); ok(/^Reminder: “Kickoff” \(/.test(t) && t.includes('#/p/' + ID + '\n'), w + ' it names the meeting and has the guest link: ' + JSON.stringify(t)); ok(!t.includes(KEY) && !/Mina|Lee/.test(t), w + ' no private key and no guest names in it');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); if (S) await p.screenshot({ path: S + '/reminder-' + w + '.png' }); });
    await step('copy blocked', async () => { await open('?o=' + KEY); await p.evaluate(() => sessionStorage.setItem('noCopy', '1')); await r.locator('button').click(); await p.waitForFunction(() => !document.querySelector('.remind textarea').hidden); ok(/^Reminder/.test(await r.locator('textarea').inputValue()), w + ' copying blocked: the text is shown'); await p.evaluate(() => sessionStorage.removeItem('noCopy')); });
    // W157: nobody answered. The tab that made the poll holds 'form:<id>' and keeps 'Your poll is ready'; anywhere else the organizer has come back.
    await step('nobody replied', async () => { const h = () => p.locator('.card > h2').first().textContent(); await open('?o=' + KEY, null, null, {}); ok(await h() === 'No answers yet' && await r.count() === 1, w + ' back, nobody replied: says so and offers a reminder (' + await h() + ')');
      if (S) await p.screenshot({ path: S + '/reminder-none-' + w + '.png' }); await r.locator('button').click(); await p.waitForFunction(() => window.copied); const t = await p.evaluate(() => window.copied); ok(/still needs your answer\. Please tap the times/.test(t) && t.includes('#/p/' + ID + '\n') && !t.includes(KEY), w + ' its text asks everyone, without the private key: ' + JSON.stringify(t));
      await p.evaluate(i => sessionStorage.setItem('form:' + i, JSON.stringify({ made: Date.now() })), ID); await p.reload(); await p.waitForSelector('.pinfo'); ok(/Your poll is ready/.test(await h()) && await r.count() === 0, w + ' the tab that just made it: still "ready", no reminder');
      // W158: the same tab, left open. Coming back within the hour changes nothing; two days later (or after a reload then) it says what happened.
      const back = async iso => { await p.clock.setFixedTime(new Date(iso)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(400); };
      await back('2027-01-08T17:30:00Z'); ok(/Your poll is ready/.test(await h()), w + ' that tab 30 minutes later: still "ready"');
      await back('2027-01-10T17:00:00Z'); ok(await h() === 'No answers yet' && await r.count() === 1, w + ' that tab two days later: says so and offers a reminder (' + await h() + ')'); ok(await p.locator('.fixrow button').count() === 1, w + ' "Fix it" is still there');
      if (S) await p.screenshot({ path: S + '/reminder-open-' + w + '.png' }); await p.reload(); await p.waitForSelector('.pinfo'); ok(await h() === 'No answers yet', w + ' that tab reloaded two days later: the same'); await p.evaluate(() => sessionStorage.clear());
      await open('', null, null, {}); ok(await r.count() === 0, w + ' nobody replied: a guest sees no reminder'); });
    await step('not shown', async () => { await open(''); ok(await r.count() === 0, w + ' a guest does not see it'); await open('?o=' + KEY, T[0]); ok(await r.count() === 0, w + ' final time set: not shown'); await open('?o=' + KEY, null, '2027-01-20T17:00:00Z'); ok(await r.count() === 0, w + ' all times passed: not shown');
      await open('?o=' + KEY, null, null, { Mina: [] }); ok(await r.count() === 0, w + ' no time works for anyone who replied: a new poll is offered instead'); });
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
