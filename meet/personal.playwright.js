// W62: a guest's personal link (?as=Name): opened again after a yes, forwarded to someone else, or opened where another guest already answered.
// Usage: node meet/personal.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'personal00001';
const T = ['2027-01-12T18:00:00.000Z', '2027-01-12T22:00:00.000Z', '2027-01-13T22:00:00.000Z', '2027-01-14T22:00:00.000Z'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const go = async qs => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + qs); await p.waitForSelector('.slot[data-s]'); };
    const open = async (votes, qs) => { await p.goto(U); await p.evaluate(([T, votes, ID]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: 'x', votes } })); }, [T, votes, ID]); await go(qs); };
    const stored = async () => JSON.stringify(Object.fromEntries(Object.entries(await p.evaluate(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes, ID)).map(([k, a]) => [k, (a.slots || a).map(s => T.indexOf(s)).sort()])));
    const name = p.getByLabel('Your name'), save = p.locator('.bar button.big'), tap = i => p.locator('.slot[data-s="' + T[i] + '"]').click(), mine = () => p.locator('.slot.mine').count();
    const saved = () => p.waitForFunction(() => /Saved/.test(document.querySelector('.bar button.big').textContent)).catch(() => {}), text = () => p.locator('#app').innerText();
    const step = async (m, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    await step('again', async () => {
      await open({ Mina: [T[1]] }, '?slot=3&as=Mina'); ok(/One tap to answer/.test(await text()), w + ' a new time is still asked'); await p.click('text=Yes, save'); await p.waitForSelector('text=✓ Saved, Mina');
      await p.reload(); await p.waitForSelector('.slot[data-s]'); const t = await text(); ok(/Already saved, Mina/.test(t) && /Thu, Jan 14, 2:00/.test(t) && !/Nothing is saved/.test(t), w + ' reload: says it is saved, does not ask again');
      ok(/Saved ✓/.test(await save.innerText()), w + ' reload: the bar says Saved'); if (S) await p.screenshot({ path: S + '/personal-again-' + w + '.png' });
      await tap(3); await save.click(); await saved(); ok(await stored() === '{"Mina":[1]}', w + ' the yes can be taken back ' + await stored()); });
    await step('forwarded', async () => {
      await open({ Mina: [T[1], T[2]] }, '?as=Mina'); ok(await mine() === 2, w + ' Mina on another device sees her times'); await name.fill('Bob'); ok(await mine() === 0, w + ' another name: her times leave the grid');
      ok(/Mina’s times/.test(await p.locator('#toast').innerText()), w + ' and the page says why'); await p.waitForTimeout(400); ok(await p.locator('.slot[data-s="' + T[2] + '"]').evaluate(e => getComputedStyle(e).borderTopColor) === await p.locator('.slot[data-s="' + T[0] + '"]').evaluate(e => getComputedStyle(e).borderTopColor), w + ' the cells no longer look picked'); if (S) await p.screenshot({ path: S + '/personal-forward-' + w + '.png' });
      await name.fill('Mina'); ok(await mine() === 2 && /Saved ✓/.test(await save.innerText()), w + ' her name again: her times are back'); await name.fill('Bob'); await tap(0); await save.click(); await saved();
      ok(await stored() === '{"Mina":[1,2],"Bob":[0]}', w + ' Bob saves only his own time ' + await stored()); });
    await step('forwarded, own picks', async () => { await open({ Mina: [T[1]] }, '?as=Mina'); await tap(0); await name.fill('Bob'); ok(await mine() === 1, w + ' a time tapped before typing the name stays'); });
    await step('shared device', async () => {
      await open({}, '?as=Mina'); await tap(0); await save.click(); await saved(); await go('?as=Bob'); ok(!/Fix my name/.test(await save.innerText()), w + ' Bob’s link where Mina answered: no "Fix my name"');
      await tap(1); await save.click(); await saved(); ok(await stored() === '{"Mina":[0],"Bob":[1]}', w + ' both answers are kept ' + await stored());
      await name.fill('Bobby'); ok(/Fix my name/.test(await save.innerText()), w + ' fixing a typed name still works'); await save.click(); await saved(); ok(await stored() === '{"Mina":[0],"Bobby":[1]}', w + ' one answer after the fix ' + await stored()); });
    // W63: a one-tap card forwarded to someone else.
    const not = async () => { await p.click('text=Not Mina?'); ok(await name.inputValue() === '' && await name.evaluate(e => e === document.activeElement) && !/One tap to answer|Already saved/.test(await text()), w + ' Not Mina?: the card goes, the empty name box has the focus'); };
    await step('not mina', async () => {
      await open({ Mina: [T[1]] }, '?slot=3&as=Mina'); const k = await p.locator('.notme').boundingBox(); ok(k.height >= 24, w + ' the button is big enough to tap ' + k.height); if (S) await p.screenshot({ path: S + '/personal-notmina-' + w + '.png' });
      await not(); if (S) await p.screenshot({ path: S + '/personal-notmina2-' + w + '.png' }); ok(await mine() === 1 && /Save 1 time/.test(await save.innerText()), w + ' only the time in the link stays marked'); await name.fill('Bob'); ok(await mine() === 1, w + ' and typing a name keeps it'); await save.click(); await saved();
      ok(await stored() === '{"Mina":[1],"Bob":[3]}', w + ' Bob answers as Bob ' + await stored()); await p.reload(); await p.waitForSelector('.slot[data-s]'); ok(/Already saved, Bob/.test(await text()), w + ' opened again: it knows Bob'); });
    await step('not mina, same browser', async () => {
      await open({}, '?slot=3&as=Mina'); await p.click('text=Yes, save'); await p.waitForSelector('text=✓ Saved, Mina'); await p.reload(); await p.waitForSelector('text=Already saved, Mina'); await not(); await name.fill('Bob'); ok(/Save 1 time/.test(await save.innerText()), w + ' no "Fix my name" after Not Mina?'); await save.click(); await saved();
      ok(await stored() === '{"Mina":[3],"Bob":[3]}', w + ' both answers are kept ' + await stored()); await p.reload(); await p.waitForSelector('.slot[data-s]'); ok(/Already saved, Mina/.test(await text()), w + ' her link still opens as hers'); });
    await step('name typed, then Yes', async () => { await open({ Mina: [T[1]] }, '?slot=3&as=Mina'); await name.fill('Bob'); await p.click('text=Yes, save'); await saved(); ok(await stored() === '{"Mina":[1],"Bob":[3]}', w + ' Yes saves under the typed name ' + await stored()); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
