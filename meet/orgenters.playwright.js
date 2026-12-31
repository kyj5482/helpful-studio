// W211: guests answer by email or phone and the organizer types their answers in, one after the other. Each guest keeps an own answer; the last guest's times do not slip into the next one's.
// Usage: node meet/orgenters.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'orgenters001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T17:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    p.setDefaultTimeout(8000); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const open = async org => { await p.goto('about:blank'); await p.goto(U); await p.evaluate(([T, ID, KEY]) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: KEY, votes: {} } })); }, [T, ID, KEY]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (org ? '?o=' + KEY : '')); await p.waitForSelector('.slot[data-s]'); };
    const votes = () => p.evaluate(([ID, T]) => JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('meetMock'))[ID].votes).sort().map(([k, v]) => [k, (v.slots || v).map(s => T.indexOf(s)).sort()]))), [ID, T]);
    const name = p.getByLabel('Your name'), save = p.locator('.bar button.big'), fix = p.locator('.bar .fix'), marks = () => p.locator('.slot.mine').count();
    const tap = i => p.click('.slot[data-s="' + T[i] + '"]'), store = async () => { await save.click(); await p.waitForSelector('.bar button.saved'); };
    const is = async (want, m) => { const v = await votes(); ok(v === want, w + ' ' + m + ' ' + v); };
    const step = async (m, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    await step('three guests', async () => {
      await open(1); await tap(0); await name.fill('Mina'); await store(); await name.fill('Lee');
      ok(/Mina’s answer stays saved\. Now mark this guest’s times/.test(await fix.innerText()), w + ' a new name: the bar says the first answer stays'); ok(await marks() === 0, w + ' … and her times left the grid');
      ok(!/Fix my name/.test(await save.innerText()), w + ' the main button does not offer to rename');
      await p.waitForTimeout(500); if (S) await p.screenshot({ path: S + '/orgenters-' + w + '.png' });
      const x = await p.locator('.bar').boundingBox(); ok(x.x >= 0 && x.x + x.width <= w && x.y + x.height <= 845, w + ' the bar fits the screen');
      await tap(1); await store(); await is('{"Lee":[1],"Mina":[0]}', 'two guests, two answers');
      await name.fill('Ana'); await save.click(); await save.click(); await p.waitForSelector('.bar button.saved'); await is('{"Ana":[],"Lee":[1],"Mina":[0]}', 'a guest who can make none'); });
    await step('marks first', async () => { await open(1); await tap(0); await name.fill('Mina'); await store(); await tap(1); await name.fill('Lee'); ok(await marks() === 2, w + ' times changed before the name: nothing is taken away'); await store(); await is('{"Lee":[0,1],"Mina":[0]}', 'both answers'); });
    await step('typo', async () => { await open(1); await tap(0); await name.fill('Mnia'); await store(); await name.fill('Mina'); await fix.locator('button').click(); await p.waitForSelector('.bar button.saved'); await is('{"Mina":[0]}', 'only the name fixed: one answer, same times'); });
    await step('back', async () => { await open(1); await tap(0); await name.fill('Mina'); await store(); await name.fill('Lee'); await name.fill('Mina'); ok(await marks() === 1 && /Saved/.test(await save.innerText()), w + ' the old name again: her times are back'); });
    await step('reload', async () => { await open(1); await tap(0); await name.fill('Mina'); await store(); await p.reload(); await p.waitForSelector('.slot.mine'); await name.fill('Lee'); await tap(2); await store(); await is('{"Lee":[2],"Mina":[0]}', 'also after a reload'); });
    await step('guest', async () => { await open(0); await tap(0); await name.fill('Mnia'); await store(); await name.fill('Mina'); ok(await marks() === 1 && /Fix my name/.test(await save.innerText()), w + ' a guest: the main button still fixes a typo'); await store(); await is('{"Mina":[0]}', 'guest: one answer'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
