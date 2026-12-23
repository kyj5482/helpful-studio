// W39: the organizer can change the final time (one wrong tap used to be permanent); guests who saw the old time are told; the new .ics replaces the old event.
// Usage: node meet/retime.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright'), fs = require('fs');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'retime000001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(6000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.evaluate(([T, ID, KEY]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: KEY, votes: { Mina: [T[0], T[1]], Lee: [T[1]] } } })), [T, ID, KEY]);
      const open = async q => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (q || '')); await p.waitForSelector('.slot[data-s], .card.final'); };
      const role = r => p.evaluate(([r, ID, KEY]) => { for (const k of ['org_', 'fin_']) { const s = 'keep_' + r + k, other = 'keep_' + (r === 'org' ? 'guest' : 'org') + k, cur = localStorage.getItem(k + ID); cur === null ? localStorage.removeItem(other) : localStorage.setItem(other, cur); const v = localStorage.getItem(s); v === null ? localStorage.removeItem(k + ID) : localStorage.setItem(k + ID, v); } }, [r, ID, KEY]);
      const final = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].poll.finalSlot, ID);
      const setFinal = s => p.evaluate(([ID, s]) => { const m = JSON.parse(localStorage.getItem('meetMock')); m[ID].poll.finalSlot = s; localStorage.setItem('meetMock', JSON.stringify(m)); }, [ID, s]);
      const back = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      const flat = async sel => (await p.textContent(sel)).replace(/\u00a0/g, ' ');
      const ics = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.click('text=Download .ics')]); return fs.readFileSync(await d.path(), 'utf8'); };
      const change = p.getByRole('button', { name: 'Change the time' });
      // organizer taps the wrong time
      await open('?o=' + KEY); await p.locator('.best li', { hasText: "can't: Lee" }).getByRole('button').click(); await p.waitForSelector('.card.final');
      ok(await final() === T[0], w + ' first pick is set'); ok(!/It was/.test(await flat('.card.final')), w + ' first pick: no "changed" note'); const i1 = await ics();
      ok(await change.isVisible(), w + ' the organizer is offered a way to change the time');
      await change.click(); ok(await final() === T[0], w + ' opening the list changes nothing'); ok(await p.locator('.best button').count() === 1 && /final time now/.test(await flat('.best')), w + ' the current time is marked, the other can be picked');
      if (S) await p.screenshot({ path: S + '/retime-list-' + w + '.png', fullPage: true });
      await p.getByRole('button', { name: 'Keep the current time' }).click(); ok(await final() === T[0] && !(await p.locator('.best button').count()), w + ' keep = back to the final card, nothing changed');
      // a guest sees the first time, then the organizer changes it
      await role('guest'); await open(); ok(!(await change.count()), w + ' a guest cannot change the time'); ok(!/It was/.test(await flat('.card.final')), w + ' guest, first visit: no "changed" note');
      await role('org'); await open(); await change.click(); await p.locator('.best button').click(); await p.waitForFunction(() => /It was/.test(document.querySelector('.card.final')?.textContent)); ok(await final() === T[1], w + ' the new time is set');
      ok(/It was Tue, Jan 12/.test(await flat('.card.final')) && /[Tt]ell your guests/.test(await flat('.card.final')), w + ' organizer: old time shown, told to tell the guests');
      if (S) await p.screenshot({ path: S + '/retime-org-' + w + '.png', fullPage: true });
      await p.evaluate(() => { window.__t = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async () => { throw 1; }, writeText: async t => { window.__t = t; } } }); }); await p.getByRole('button', { name: 'Copy times for chat' }).click(); await p.waitForFunction(() => window.__t);
      ok(/^Kickoff.*\nNew time \(it was .*Jan 12.*\):\n/.test((await p.evaluate(() => window.__t)).replace(/\u00a0/g, ' ')), w + ' the chat text says the time is new');
      await p.clock.setFixedTime(new Date('2027-01-08T18:00:00Z')); const i2 = await ics(), f = (t, k) => (t.match(new RegExp('^' + k + ':(.*)$', 'm')) || [])[1]?.trim();
      ok(f(i1, 'UID') === f(i2, 'UID') && +f(i2, 'SEQUENCE') > +f(i1, 'SEQUENCE') && f(i2, 'DTSTART') === '20270113T170000Z', w + ' the new .ics updates the same event');
      await role('guest'); await open(); ok(/The time changed\. It was Tue, Jan 12/.test(await flat('.card.final')) && /calendar/.test(await flat('.card.final .moved')), w + ' guest who saw the old time is told, with the calendar step');
      if (S) await p.screenshot({ path: S + '/retime-guest-' + w + '.png', fullPage: true });
      await open(); ok(/It was Tue, Jan 12/.test(await flat('.card.final')), w + ' still there after a reload');
      await setFinal(T[2]); await back(); await p.waitForFunction(() => /Jan 14/.test(document.querySelector('.card.final b').textContent)).catch(() => {}); ok(/Jan 14/.test(await flat('.card.final b')) && /It was Wed, Jan 13/.test(await flat('.card.final')), w + ' an open guest tab updates on return');
      // changed on another device while the list is open
      await role('org'); await open(); await change.click(); await setFinal(T[1]); await p.locator('.best button').first().click(); await p.waitForTimeout(400); ok(await final() === T[1] && await p.locator('.card.final').isVisible(), w + ' changed elsewhere meanwhile: not overwritten, shown instead');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow');
    } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
