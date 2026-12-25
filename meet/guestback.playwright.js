// W81: a guest's tab left open while the organizer sets the final time, others reply, or the poll is deleted: coming back to the tab shows it.
// Nothing is sent by itself and unsaved picks stay. Usage: node meet/guestback.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const T0 = Date.parse('2027-03-03T12:00:00Z'), slots = [2, 3, 24, 25].map(h => new Date(T0 + h * 36e5).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  const jobs = [[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['saved', 'unsaved', 'change', 'card', 'replies', 'typing', 'own', 'deleted', 'race'].map(kind => async () => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let votes = [{ name: 'Lee', tz: 'Asia/Seoul', slots: [slots[2]] }], final = null, gone = false, puts = 0, gets = 0, hold = null;
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (gone) return send(r, 404, { error: 'Poll not found' });
      if (m === 'PUT') { puts++; const v = q.postDataJSON(); votes = [...votes.filter(x => x.name !== v.name), { name: v.name, tz: v.tz, slots: v.slots }]; return send(r, 200, { ok: true, key: 'k' + puts }); }
      gets++; const body = JSON.parse(JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: final, orgTz: 'Asia/Seoul' }, votes })); if (hold) { const h = hold; hold = null; await h; } return send(r, 200, body); });
    const T = vw + 'px ' + kind + ': ', save = p.locator('.bar button.big'), slot = i => p.locator('.slot[data-s="' + slots[i] + '"]'), nm = p.locator('input[aria-label="Your name"]'), text = async () => (await p.innerText('body')).replace(/\u00a0/g, ' ');
    const comeBack = async () => { const g = gets; await p.evaluate(() => { for (const v of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); } }); await p.waitForTimeout(600); return gets - g; };
    const answer = async () => { await slot(0).click(); await nm.fill('Ann'); await save.click(); await p.locator('.bar button.saved').waitFor(); };
    const isFinal = async () => await p.locator('.card.final').count() === 1 && !await p.locator('.slot').count() && !await save.isVisible();
    const shot = () => out ? p.screenshot({ path: out + '/guestback-' + kind + '-' + vw + '.png' }) : null;
    try {
      await p.clock.setFixedTime(new Date(T0)); await p.goto(base + '#/p/' + ID + (kind === 'card' ? '?as=Ann&slot=0' : '')); await p.locator('.slot').first().waitFor();
      if (kind === 'saved') { await answer(); final = slots[0]; await comeBack(); ok(await isFinal(), T + 'the final time is shown on return'); ok(!/was not added/.test(await text()), T + 'a saved answer is not called lost'); ok(await p.evaluate(() => document.activeElement?.textContent.includes('Final time')), T + 'focus is on the final time'); }
      if (kind === 'unsaved') { await slot(1).click(); await nm.fill('Ann'); final = slots[2]; await comeBack(); ok(await isFinal(), T + 'the final time is shown on return'); ok(/so your answer was not added/.test(await text()), T + 'the guest is told the picks were not saved'); }
      if (kind === 'change') { await answer(); await slot(1).click(); final = slots[0]; await comeBack(); ok(await isFinal(), T + 'the final time is shown on return'); ok(/so your latest change was not added/.test(await text()), T + 'only the change is called lost'); }
      if (kind === 'card') { final = slots[2]; await comeBack(); ok(await isFinal() && !await p.locator('button', { hasText: 'Yes, save' }).count(), T + 'the one-tap card gives way to the final time'); }
      if (kind === 'replies') { await slot(1).click(); votes.push({ name: 'Mina', tz: 'Asia/Seoul', slots: [slots[2]] }); await comeBack(); ok(/2 yes/.test(await slot(2).innerText()) && /Replied: Lee, Mina/.test(await text()), T + 'the new reply is counted'); ok(await slot(1).getAttribute('aria-pressed') === 'true', T + 'an unsaved pick stays marked'); }
      if (kind === 'typing') { await slot(1).click(); await nm.fill('An'); votes.push({ name: 'Mina', tz: 'Asia/Seoul', slots: [slots[2]] }); await comeBack(); await p.keyboard.type('n'); ok(await nm.inputValue() === 'Ann', T + 'the name box keeps the cursor (' + await nm.inputValue() + ')'); }
      if (kind === 'own') { await answer(); votes = votes.map(v => v.name === 'Ann' ? { ...v, slots: [slots[1], slots[2]] } : v); await comeBack(); const on = await p.locator('.slot[aria-pressed="true"]').evaluateAll(a => a.map(x => x.dataset.s)); ok(on.join() === [slots[1], slots[2]].join() && await p.locator('.bar button.saved').count() === 1, T + 'Saved stands next to the times the organizer has (' + on.length + ')'); }
      if (kind === 'deleted') { await slot(1).click(); gone = true; await comeBack(); const t = await text(); ok(/This poll was deleted/.test(t) && /Your answer was not saved/.test(t), T + 'a deleted poll says so on return'); }
      if (kind === 'race') { let go; hold = new Promise(r => { go = r; }); await slot(1).click(); await nm.fill('Ann'); const n = await comeBack(); await save.click(); await p.locator('.bar button.saved').waitFor(); go(); await p.waitForTimeout(400); ok(n === 1, T + 'coming back reads the poll once (' + n + ')'); ok(await p.locator('.bar button.saved').count() === 1 && /Replied: .*Ann/.test(await text()), T + 'a slow old read does not undo a save'); }
      await shot(); ok(puts === (['saved', 'change', 'own', 'race'].includes(kind) ? 1 : 0), T + 'nothing was sent by itself'); ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  }));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; j = jobs.shift();) await j(); }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
