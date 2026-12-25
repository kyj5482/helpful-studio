// W70: a guest's unsaved name and times survive a reload (phones drop background tabs), in this tab only; they go on save / Start over and never undo a newer saved answer.
// Pre-fix LIVE = FAIL: the typed name and the picks were lost.
// Usage: node meet/guestdraft.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'guestdraft0001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const T = []; for (let d = 0; d < 3; d++) for (const h of [18, 19, 22]) T.push(new Date(Date.UTC(2027, 0, 11 + d, h)).toISOString());
    const jobs = [], visit = async (m, f) => { const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); const errs = []; p.on('pageerror', e => errs.push(e.message));
      try { await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
        const seed = (votes, ls = {}, final = null) => p.evaluate(([T, ID, votes, ls, final]) => { Object.entries(ls).forEach(([k, v]) => localStorage.setItem(k + '_' + ID, v)); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: final, orgTz: 'America/Los_Angeles' }, org: 'x', votes: Object.fromEntries(Object.entries(votes).map(([n, a]) => [n, a.map(i => T[i])])) } })); }, [T, ID, votes, ls, final]);
        const ready = () => p.waitForSelector('.pinfo'), cue = p.locator('.linkcue', { hasText: 'unsaved answer' }), nm = p.getByLabel('Your name'), save = p.locator('.bar button.big');
        const go = async (qs = '') => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + qs); await ready(); }, reload = async () => { await p.reload(); await ready(); };
        const st = () => p.evaluate(() => ({ name: document.querySelector('.bar input')?.value, on: [...document.querySelectorAll('.slot')].map((x, i) => x.classList.contains('mine') ? i : -1).filter(i => i >= 0).join(), btn: document.querySelector('.bar button.big')?.textContent }));
        const votes = () => p.evaluate(([ID, T]) => { const v = JSON.parse(localStorage.getItem('meetMock'))[ID].votes; return JSON.stringify(Object.fromEntries(Object.entries(v).map(([n, x]) => [n, (Array.isArray(x) ? x : x.slots).map(s => T.indexOf(s)).sort()]))); }, [ID, T]);
        const saved = () => p.waitForFunction(() => /Saved/.test(document.querySelector('.bar button.big').textContent));
        const is = (s, name, on, t) => ok(s.name === name && s.on === on, w + ' ' + t + ' ' + JSON.stringify(s)), slot = i => p.locator('.slot').nth(i).click();
        await p.goto(U); await f({ p, seed, go, reload, st, votes, saved, is, slot, cue, nm, save }); ok(!errs.length, w + ' ' + m + ': no page errors ' + errs.join('; '));
      } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } await c.close(); };

    jobs.push(() => visit('new guest', async ({ p, seed, go, reload, st, votes, saved, is, slot, cue, nm, save }) => {
      await seed({}); await go(); await reload(); ok(!(await cue.count()), w + ' nothing entered: a reload shows no note');
      await nm.fill('Ann'); await slot(1); await slot(4); await reload(); is(await st(), 'Ann', '1,4', 'name and times survive a reload'); ok(await cue.count() === 1, w + ' the page says so'); ok(await votes() === '{}', w + ' nothing was sent');
      if (S) await p.screenshot({ path: S + '/guestdraft-' + w + '.png' });
      await reload(); is(await st(), 'Ann', '1,4', 'also after a second reload');
      await slot(4); await save.click(); await saved(); ok(await votes() === '{"Ann":[1]}' && !(await cue.count()), w + ' Save sends the kept answer and the note goes ' + await votes());
      await reload(); is(await st(), 'Ann', '1', 'after saving, a reload shows the saved answer'); ok(!(await cue.count()) && await p.evaluate(() => !Object.keys(sessionStorage).some(k => k.startsWith('draft:p/'))), w + ' … and nothing unsaved is left');
      await slot(5); await reload(); const s = await st(); is(s, 'Ann', '1,5', 'a change to a saved answer survives'); ok(/Save 2/.test(s.btn), w + ' … and still has to be saved: ' + s.btn);
      await p.getByRole('button', { name: 'Start over' }).click(); await cue.waitFor({ state: 'detached' }); await ready2(p); is(await st(), 'Ann', '1', 'Start over = the saved answer'); await reload(); ok(!(await cue.count()), w + ' … also after a reload');
      // The same answer changed on another device meanwhile: the older unsaved copy must not come back over it.
      await slot(5); await p.goto('about:blank'); await p.goto(U + 'privacy/'); await seed({ Ann: [7] }); await go(); is(await st(), 'Ann', '7', 'a newer saved answer wins over the unsaved copy'); }));
    const ready2 = p => p.waitForSelector('.slot');
    jobs.push(() => visit('personal link', async ({ p, seed, go, reload, st, votes, saved, is, slot, cue, nm, save }) => {
      await seed({}); await go('?slot=1&as=Mina'); await reload(); ok(await p.getByText('One tap to answer').count() === 1 && !(await cue.count()), w + ' one-tap card untouched: a reload shows it again, no note');
      await p.click('text=Not Mina?'); await nm.fill('Bob'); await slot(4); await reload(); is(await st(), 'Bob', '1,4', 'after Not Mina? the other guest’s name and times survive'); ok(await p.getByText('One tap to answer').count() === 0, w + ' … and Mina’s card stays away');
      await go('?as=Tom'); is(await st(), 'Tom', '', 'another personal link of the poll starts clean'); await go('?slot=1&as=Mina'); is(await st(), 'Bob', '1,4', 'the first link still has the unsaved answer');
      await save.click(); await saved(); ok(await votes() === '{"Bob":[1,4]}', w + ' saved as Bob only ' + await votes()); }));
    jobs.push(() => visit('forwarded link', async ({ p, seed, go, reload, st, is, slot, nm }) => {
      await seed({ Mina: [2, 5] }); await go('?as=Mina'); await nm.fill('Bob'); is(await st(), 'Bob', '', 'Mina’s times leave when Bob types his name'); await slot(5); await reload(); is(await st(), 'Bob', '5', 'Bob’s own pick survives, Mina’s stay away');
      await nm.fill('Bobby'); is(await st(), 'Bobby', '5', 'typing on does not remove his pick'); await nm.fill('Mina'); is(await st(), 'Mina', '2,5', 'Mina’s name brings her times back'); }));
    jobs.push(() => visit('second person', async ({ seed, go, reload, st, votes, saved, is, slot, nm, save }) => {
      await seed({ Ann: [0] }, { name: 'Ann' }); await go('?as=Tom'); await slot(3); await reload(); is(await st(), 'Tom', '3', 'a second person on this device keeps the pick'); await save.click(); await saved(); ok(await votes() === '{"Ann":[0],"Tom":[3]}', w + ' both answers are there ' + await votes()); }));
    jobs.push(() => visit('closed', async ({ p, seed, go, st, slot, nm, cue }) => {
      await seed({}); await go(); await nm.fill('Ann'); await slot(1); await slot(8); await p.clock.setFixedTime(new Date('2027-01-11T23:30:00Z')); await p.reload(); await p.waitForSelector('.pinfo');
      ok((await st()).name === 'Ann' && await p.locator('.slot.mine').count() === 1, w + ' a kept time that has passed is dropped');
      await seed({}, {}, T[8]); await p.reload(); await p.waitForSelector('.card.final'); ok(!(await cue.count()), w + ' final time set meanwhile: no note, final card shown'); }));
    jobs.push(() => visit('damaged', async ({ p, seed, go, st }) => { await seed({});
      for (const v of ['{', '[]', 'null', '{"name":1}', '{"name":"x","own":"[]"}', '{"name":"x","own":"[]","mine":["a"],"theirs":5}']) { await p.goto(U + 'privacy/'); await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), ['draft:p/' + ID + '||', v]); await go(); const s = await st(); ok(s.name === '' && s.on === '', w + ' damaged entry ' + v + ' = plain poll'); } }));
    await Promise.all(jobs.map(j => j()));
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
