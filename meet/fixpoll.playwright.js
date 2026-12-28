// W135: the organizer sees a mistake right after creating the poll. 'Fix it' brings the whole form back (cities, name, length, days, marked hours); the first version can be deleted, but never when someone answered it.
// Usage: node meet/fixpoll.playwright.js [meetUrl] [shotDir]   (mock API in the browser, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, serviceWorkers: 'block' });
    await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' })); await c.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
    const run = async (name, f) => {
      const p = await c.newPage(), t = (x, m) => ok(x, w + ' ' + name + ': ' + m); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => t(false, 'page error ' + e.message));
      const db = () => p.evaluate(() => JSON.parse(localStorage.getItem('meetMock') || '{}')), id = () => p.evaluate(() => (location.hash.match(/p\/([a-z0-9]+)/) || [])[1]);
      const form = () => p.evaluate(() => ({ title: document.querySelector('#title').value, len: document.querySelector('.stval').textContent, on: [...document.querySelectorAll('.chipb.on')].map(e => e.textContent).join('|'), cells: [...document.querySelectorAll('.ac.on[data-k]')].map(e => e.dataset.k).sort().join() }));
      const create = async () => { const was = await id(); await p.locator('#app button.big:has-text("Create poll")').click(); await p.waitForFunction(o => { const m = location.hash.match(/p\/([a-z0-9]+)/); return m && m[1] !== o; }, was); await p.waitForSelector('.sharebtns'); return id(); };
      const fix = async () => { await p.locator('.fixrow button:has-text("Fix it")').click(); await p.waitForSelector('#title'); };
      try {
        await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); await p.goto(U + '#/?tz=America/Los_Angeles&g=Asia/Seoul&d=90&t=Kikoff'); await p.waitForSelector('#title');
        // hours marked by hand: one of the offered ones is taken off
        await p.locator('.ac.on[data-k]').first().click(); const before = await form(), first = await create(); t(before.cells.length > 0, 'the form had marked hours');
        await f({ p, t, db, form, create, fix, before, first }); t(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways overflow');
      } catch (e) { t(false, e.message.split('\n')[0]); } await p.close(); };
    await run('typo', async ({ p, t, db, form, create, fix, before, first }) => {
      if (S) await p.screenshot({ path: `${S}/fixpoll-share-${w}.png` });
      await fix(); let now = await form(); t(JSON.stringify(now) === JSON.stringify(before), 'name, length, cities and hours are back: ' + now.title + ', ' + now.len + ', ' + now.on);
      t(/Everything you entered is here/.test(await p.textContent('.linkcue')), 'the form says so'); if (S) await p.screenshot({ path: `${S}/fixpoll-form-${w}.png` });
      await p.fill('#title', 'Kickoff'); await p.reload(); await p.waitForSelector('#title'); now = await form(); t(now.title === 'Kickoff' && now.cells === before.cells, 'a reload in between loses nothing');
      const second = await create(), d = await db(); t(d[second].poll.title === 'Kickoff' && d[second].poll.slots.join() === d[first].poll.slots.join() && d[second].poll.duration === 90, 'corrected poll: new name, same times and length');
      t(/first version still has its own link/.test(await p.textContent('.oldver')), 'the first version is mentioned'); if (S) await p.screenshot({ path: `${S}/fixpoll-new-${w}.png` });
      const del = p.locator('.oldver button'); await del.click(); t(!!(await db())[first], 'one tap deletes nothing'); await del.click(); await p.waitForFunction(() => /is deleted/.test(document.querySelector('.oldver').textContent));
      const e = await db(); t(!e[first] && !!e[second], 'second tap deletes only the first version'); t(await p.evaluate(f => !localStorage.getItem('org_' + f) && !JSON.parse(localStorage.getItem('myPolls')).some(x => x.id === f), first), 'and this browser forgets it'); });
    await run('answered meanwhile', async ({ p, t, db, create, fix, first }) => { await fix(); await create();
      await p.evaluate(f => { const d = JSON.parse(localStorage.getItem('meetMock')); d[f].votes.Mina = [d[f].poll.slots[0]]; localStorage.setItem('meetMock', JSON.stringify(d)); }, first);
      const del = p.locator('.oldver button'); await del.click(); await del.click(); await p.waitForFunction(() => /already has an answer/.test(document.querySelector('.oldver').textContent));
      t(!!(await db())[first], 'an answered poll is kept'); t(/Mina/.test(await p.textContent('.oldver')) && (await p.getAttribute('.oldver a', 'href')).endsWith(first), 'says who answered and links to it'); if (S) await p.locator('.oldver').screenshot({ path: `${S}/fixpoll-kept-${w}.png` }); });
    await run('later', async ({ p, t, first }) => { const q = await c.newPage(); await q.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); await q.goto(U + '#/p/' + first); await q.waitForSelector('.fixrow'); t(await q.locator('.fixrow a:has-text("Make a new poll")').count() === 1, 'another tab offers a new poll with the same cities');
      await q.evaluate(f => { const d = JSON.parse(localStorage.getItem('meetMock')); d[f].votes.Mina = [d[f].poll.slots[0]]; localStorage.setItem('meetMock', JSON.stringify(d)); }, first); await q.reload(); await q.waitForSelector('.sharebtns', { state: 'attached' }); t(await q.locator('.fixrow').count() === 0, 'gone once someone answered'); await q.close(); });
    // W137: names typed under 'Personal emails' stayed with the first version, and deleting that version erased them.
    await run('guest names', async ({ p, t, db, create, fix, first }) => { const box = 'textarea[aria-label^="Guest names"]', links = () => p.locator('button:has-text("Copy email for")').allTextContents();
      await p.locator('summary:has-text("Personal emails per guest")').click(); await p.fill(box, 'Mina, Tom'); await fix(); const second = await create();
      t(await p.inputValue(box) === 'Mina, Tom' && await p.locator(box).isVisible(), 'the names are on the corrected poll, list open'); t((await links()).length === 2, 'one personal email per guest');
      t(p.url().includes(second), 'on the corrected poll'); if (S) await p.screenshot({ path: `${S}/fixpoll-names-${w}.png`, fullPage: true });
      const del = p.locator('.oldver button'); await del.click(); await del.click(); await p.waitForFunction(() => /is deleted/.test(document.querySelector('.oldver').textContent));
      await p.reload(); await p.waitForSelector('.sharebtns'); t(await p.inputValue(box) === 'Mina, Tom', 'still there after deleting the first version and a reload'); t(await p.evaluate(f => !localStorage.getItem('guests_' + f), first), 'the first version keeps none'); });
    await run('names, start over', async ({ p, t, create, fix }) => { const box = 'textarea[aria-label^="Guest names"]'; await p.locator('summary:has-text("Personal emails per guest")').click(); await p.fill(box, 'Mina'); await fix();
      await p.locator('.linkcue button:has-text("Start over")').click(); await p.waitForFunction(() => !document.querySelector('.linkcue')); await p.goto(U + '#/?tz=America/Los_Angeles&g=Asia/Seoul&d=60&t=Other'); await p.reload(); await p.waitForSelector('#title'); await create();
      t(await p.inputValue(box) === '', 'an unrelated new poll gets no names'); });
    await run('start over', async ({ p, t, fix, form }) => { await fix(); await p.locator('.linkcue button:has-text("Start over")').click(); await p.waitForFunction(() => !document.querySelector('.linkcue')); t((await form()).title === '', 'an empty form'); });
    await c.close();
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
