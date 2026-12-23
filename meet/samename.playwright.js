// W30: a guest who answers again on another device keeps their earlier picks, and 'mina' is not a second person next to 'Mina'.
// Usage: node meet/samename.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'samename0001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T22:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const open = async (votes, qs = '', own = '') => { await p.goto(U); await p.evaluate(([T, votes, ID, own]) => { localStorage.clear(); if (own) localStorage.setItem('name_' + ID, own); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: 'x', votes } })); }, [T, votes, ID, own]); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + qs); await p.waitForSelector('.slot[data-s]'); };
    const stored = () => p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes, ID);
    const show = v => JSON.stringify(Object.fromEntries(Object.entries(v).map(([k, a]) => [k, (a.slots || a).map(s => T.indexOf(s)).sort()])));
    const name = p.getByLabel('Your name'), save = p.locator('.bar button.big'), tap = i => p.locator('.slot[data-s="' + T[i] + '"]').click();
    const saved = () => p.waitForFunction(() => /Saved/.test(document.querySelector('.bar button.big').textContent)).catch(() => {});
    const step = async (m, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    await step('second device', async () => {
      await open({ Mina: [T[0], T[1]] }); await tap(2); await name.fill('Mina'); await save.click(); await p.waitForSelector('.dup:not([hidden])');
      const t = await p.locator('.dup:visible').innerText(); ok(/Mina already answered/.test(t) && /2 times/.test(t), w + ' says how many times are already saved (' + t + ')');
      if (S) await p.screenshot({ path: S + '/samename-' + w + '.png' });
      const box = await p.locator('.bar').boundingBox(); ok(box.height < 260, w + ' bar stays small (' + Math.round(box.height) + ' px)');
      await p.locator('.dup button').first().click(); ok(await p.locator('.slot.mine').count() === 3, w + ' earlier picks join the new one on the grid'); ok(show(await stored()) === '{"Mina":[0,1]}', w + ' nothing saved before Save');
      if (S) await p.screenshot({ path: S + '/samename-loaded-' + w + '.png' });
      await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[0,1,2]}', w + ' one answer with all three times ' + show(await stored())); });
    await step('replace', async () => { await open({ Mina: [T[0], T[1]] }); await tap(2); await name.fill('Mina'); await save.click(); await p.waitForSelector('.dup:not([hidden])'); await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[2]}', w + ' replacing still works ' + show(await stored())); });
    await step('case', async () => { await open({ Mina: [T[0]] }); await tap(2); await name.fill('mina'); await save.click(); await p.waitForTimeout(300); ok(show(await stored()) === '{"Mina":[0]}', w + ' "mina" is asked first, not added as a second person ' + show(await stored()));
      await p.locator('.dup button').first().click(); ok(await name.inputValue() === 'Mina', w + ' uses the spelling already in the poll'); await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[0,2]}', w + ' still one person ' + show(await stored())); });
    await step('email link', async () => { await open({ Mina: [T[0]] }, '?as=mina'); ok(await p.locator('.slot.mine').count() === 1, w + ' personal link "mina" finds the answer saved as "Mina"'); await tap(2); await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[0,2]}', w + ' personal link keeps one person ' + show(await stored())); });
    await step('own', async () => { await open({ Mina: [T[0]] }, '', 'Mina'); await tap(2); await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[0,2]}', w + ' same device: no question asked'); });
    await step('other', async () => { await open({ Mina: [T[0]] }); await tap(2); await name.fill('Mina K'); await save.click(); await saved(); ok(show(await stored()) === '{"Mina":[0],"Mina K":[2]}', w + ' another name is a new person'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
