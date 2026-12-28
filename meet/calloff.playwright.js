// W154: the organizer calls the meeting off: a ready message for the guests, by the final time and next to Delete (we notify nobody). Guests and a meeting that is over do not see it.
// Usage: node meet/calloff.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'calloff00001', KEY = 'goodkey123456789';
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
      await p.evaluate(([T, ID, KEY, fin, votes]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: fin, orgTz: 'America/Los_Angeles' }, org: KEY, votes } })); localStorage.setItem('zones_' + ID, JSON.stringify(['Asia/Tokyo'])); }, [T, ID, KEY, fin || null, votes || { Mina: [T[0]], Lee: [T[0], T[1]] }]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + q); await p.waitForSelector('.pinfo'); };
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const card = p.locator('.card.final .calloff'), del = p.locator('.delpoll .calloff');
    await step('final time set', async () => { await open('?o=' + KEY, T[0]); ok(await card.count() === 1, w + ' final time set: the card offers a cancellation message');
      await card.locator('button').click(); await p.waitForFunction(() => window.copied); const t = await p.evaluate(() => window.copied);
      ok(/^“Kickoff” is cancelled\. It was planned for:\n/.test(t) && /Los Angeles: Tue, Jan 12, 3:00 PM PST/.test(t) && /Tokyo: Wed, Jan 13, 8:00 AM JST/.test(t) && /calendar, please remove it\.$/.test(t), w + ' the message names the meeting and each city’s time: ' + JSON.stringify(t));
      ok(!/#\/p\//.test(t) && !t.includes(KEY), w + ' no poll link and no private key in it');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); if (S) await p.screenshot({ path: S + '/calloff-' + w + '.png', fullPage: true }); });
    await step('delete', async () => { await p.click('.orgdone > summary'); await p.click('.delpoll > summary'); ok(/Guests are not told/.test(await del.innerText()), w + ' Delete says that nobody is told'); await del.scrollIntoViewIfNeeded(); if (S) await p.screenshot({ path: S + '/calloff-del-' + w + '.png' });
      ok(await p.evaluate(i => !!JSON.parse(localStorage.getItem('meetMock'))[i], ID), w + ' copying deletes nothing'); });
    await step('no final time', async () => { await open('?o=' + KEY); await p.click('.delpoll > summary'); await del.locator('button').click(); await p.waitForFunction(() => window.copied); ok(/^“Kickoff” will not take place, so you don’t need to answer/.test(await p.evaluate(() => window.copied)), w + ' before a final time: another text'); });
    await step('copy blocked', async () => { await open('?o=' + KEY, T[0]); await p.evaluate(() => sessionStorage.setItem('noCopy', '1')); await card.locator('button').click(); await p.waitForFunction(() => !document.querySelector('.card.final .calloff textarea').hidden); ok(/is cancelled/.test(await card.locator('textarea').inputValue()), w + ' copying blocked: the text is shown'); await p.evaluate(() => sessionStorage.removeItem('noCopy')); });
    await step('others', async () => { await open('', T[0]); ok(await p.locator('.calloff').count() === 0 && await p.locator('.nocome button').count() === 1, w + ' a guest sees only the message for the organizer');
      await open('?o=' + KEY, T[0], '2027-01-20T17:00:00Z'); ok(await p.locator('.calloff').count() === 0, w + ' meeting over: not shown'); });
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
