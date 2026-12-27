// W134: Overlap open in two tabs of one browser. Guest names typed in one organizer tab are never erased by the other, and 'Your polls' on the start page follows.
// Usage: node meet/twotabs.playwright.js [meetUrl] [shotDir]   (mock API in the browser, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T22:00:00.000Z'], P = 'twotabs00001', INV = 'textarea[aria-label^="Guest names"]';
  await Promise.all([390, 1000].map(async w => {
    const run = async (name, f) => {
      const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), t = (x, m) => ok(x, w + ' ' + name + ': ' + m);
      await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' })); await c.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      const open = async h => { const p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => t(false, 'page error ' + e.message)); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); await p.goto(U + h); await p.waitForSelector('#app h2'); return p; };
      try { const p = await open(''); await p.evaluate(([T, P]) => { localStorage.setItem('meetMock', JSON.stringify({ [P]: { poll: { id: P, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: 'x', votes: {} } })); localStorage.setItem('org_' + P, 'x'); }, [T, P]); await p.close(); await f(open, t); }
      catch (e) { t(false, e.message.split('\n')[0]); } await c.close(); };
    const until = (p, f, a) => p.waitForFunction(f, a, { timeout: 3000, polling: 50 }).then(() => true, () => false);
    const val = p => p.locator(INV).inputValue(), saved = p => p.evaluate(P => localStorage.getItem('guests_' + P), P);
    const names = async p => { await p.waitForSelector(INV, { state: 'attached' }); await p.locator(INV).evaluate(e => { e.closest('details').open = true; }); };
    const rows = p => p.$$eval('.mylist li', l => l.map(x => x.textContent)), list = p => p.locator('.mypolls details').evaluate(d => { d.open = true; });
    await run('guest names', async (open, t) => { const A = await open('#/p/' + P), B = await open('#/p/' + P); await names(A); await names(B);
      // a tab that only follows must not save: its older text would land on top of what is being typed in the other one
      await B.evaluate(P => { window.wrote = 0; const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'guests_' + P) window.wrote++; return f.call(this, k, v); }; }, P);
      await A.locator(INV).pressSequentially('Mina, Tom'); t(await until(B, s => /Tom/.test(document.querySelector(s).value), INV), 'the other tab shows them: ' + await val(B));
      t(await B.locator('button:has-text("Copy email for")').count() === 2, 'with a button for each'); t(await B.evaluate(() => window.wrote) === 0, 'and following saves nothing itself');
      await B.locator(INV).press('Control+End'); await B.locator(INV).pressSequentially(', Lee'); t(await saved(B) === 'Mina, Tom, Lee', 'a name added there keeps the first two: ' + await saved(B));
      t(await until(A, s => document.querySelector(s).value === 'Mina, Tom, Lee', INV), 'and comes back'); if (S) await A.screenshot({ path: S + '/twotabs-names-' + w + '.png', fullPage: true });
      await A.locator(INV).fill(''); t(await until(B, s => document.querySelector(s).value === '', INV) && await saved(B) === null, 'emptied in one = empty in both'); });
    await run('sleeping tab', async (open, t) => { const A = await open('#/p/' + P), B = await open('#/p/' + P); await names(A); await names(B);
      // a frozen tab hears no storage event: only its return to the front tells it
      await B.evaluate(() => addEventListener('storage', e => e.stopImmediatePropagation(), true));
      await A.locator(INV).fill('Mina'); await B.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); t(await until(B, s => document.querySelector(s).value === 'Mina', INV), 'has the names when it is opened again: ' + await val(B)); });
    await run('start page', async (open, t) => { const H = await open(''); await H.fill('#title', 'Half made'); t((await rows(H)).length === 1, 'one poll listed'); await list(H);
      const A = await open(''); await A.fill('#title', 'Budget'); await A.locator('button.big:has-text("Create poll")').click(); await A.waitForSelector(INV, { state: 'attached' });
      t(await until(H, () => /Budget/.test(document.querySelector('.mylist').textContent)), 'a poll made in the other tab appears: ' + (await rows(H)).join(' | ')); t(await H.inputValue('#title') === 'Half made', 'the form is untouched'); t(await H.locator('.mypolls details').evaluate(d => d.open), 'the list stays open');
      t(/\(2\)/.test(await H.textContent('.mypolls summary')), 'the count follows'); if (S) await H.screenshot({ path: S + '/twotabs-home-' + w + '.png' });
      // taken off here, then the poll gets its final time in the other tab: it is back, as it is now
      await H.locator('.mylist li', { hasText: 'Budget' }).locator('button').click(); t(/Removed: Budget/.test((await rows(H)).join()), 'removed here, with Undo');
      await A.reload(); await A.waitForSelector('.slot, .best, .orgdone, ' + INV, { state: 'attached' });
      t(await until(H, () => /You organize/.test([...document.querySelectorAll('.mylist li')].find(x => /Budget/.test(x.textContent))?.textContent || '')), 'opened again in the other tab: listed again'); });
    await run('first poll', async (open, t) => { const H = await open(''); await H.evaluate(() => localStorage.clear()); await H.reload(); await H.waitForSelector('#title'); t(await H.locator('.mypolls').count() === 0, 'no list yet');
      const A = await open(''); await A.fill('#title', 'Budget'); await A.locator('button.big:has-text("Create poll")').click(); t(await until(H, () => /Budget/.test(document.querySelector('.mylist')?.textContent)), 'the list appears'); 
      t(await H.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways overflow'); });
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
