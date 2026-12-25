// A tab left open while an offered time passes (a phone tab opened again the next day). The server drops passed times from an answer without a word,
// so a guest whose only pick had passed read 'Saved ✓' while the organizer got 'none work'. Usage: node meet/lapsed.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, T0 = Date.parse('2027-03-03T12:00:00Z'), slots = [2, 3, 24, 25].map(h => new Date(T0 + h * H).toISOString()); // Wed 2 PM, 3 PM, Thu 12 PM, 1 PM in London
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  const jobs = [[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['only', 'some', 'yes', 'yesback', 'back', 'reload', 'all', 'form'].map(kind => async () => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let now = T0, votes = [], puts = 0; const sl = kind === 'all' ? slots.slice(0, 2) : slots;
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (m === 'PUT') { puts++; const v = q.postDataJSON(), old = votes.find(x => x.name === v.name); // as worker.js: passed times are left out, stored ones stay
        const s = v.slots.filter(x => Date.parse(x) > now); if (old) s.push(...old.slots.filter(x => Date.parse(x) <= now && !s.includes(x))); votes = [...votes.filter(x => x !== old), { name: v.name, tz: v.tz, slots: s }]; return send(r, 200, { ok: true, key: 'k' + puts }); }
      return send(r, 200, { poll: { id: ID, title: 'Kickoff', slots: sl, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes }); });
    // The tab goes to the background and comes back `h` hours later.
    const later = async (h, back) => { now = T0 + h * H; await p.clock.setFixedTime(new Date(now)); if (back) await p.evaluate(() => { for (const v of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); } }); };
    const T = vw + 'px ' + kind + ': ', save = p.locator('.bar button.big'), slot = i => p.locator('.slot[data-s="' + slots[i] + '"]'), text = () => p.innerText('body'), shot = () => p.screenshot({ path: out + '/lapsed-' + kind + '-' + vw + '.png' });
    const settled = () => p.waitForFunction(() => { const x = document.querySelector('.bar button.big'); return x && !x.disabled && !/Saving/.test(x.textContent); });
    const has = re => p.waitForFunction(s => new RegExp(s).test(document.body.innerText), re, { timeout: 3000 }).then(() => true, () => false);
    try {
      await p.clock.setFixedTime(new Date(T0));
      if (kind === 'form') {
        await p.goto(base + '#/'); await p.locator('.ac[data-k]').first().waitFor(); const n0 = await p.locator('.ac.on').count(), l0 = await p.locator('button.big', { hasText: 'Create poll' }).count();
        await later(23.5, true); // Thu 11:30 AM: 9, 10 and 11 AM of the first day are over
        const n1 = await p.locator('.ac.on').count(); ok(l0 > 0 && n1 === n0 - 3, T + 'marked hours that are over leave the grid (' + n0 + ' → ' + n1 + ')'); ok(await p.locator('.cal .today').innerText() === '4', T + 'the calendar moved on to the new day'); await p.locator('#hours').scrollIntoViewIfNeeded(); await shot();
      } else {
        await p.goto(base + '#/p/' + ID + (kind.startsWith('yes') ? '?as=Ann&slot=0' : '')); await p.locator('.slot').first().waitFor();
        if (kind === 'only' || kind === 'all') { await slot(0).click(); await p.fill('input[aria-label="Your name"]', 'Ann'); await later(4); await save.click(); if (kind === 'only') await settled(); else await p.waitForTimeout(500);
          ok(!votes.length, T + 'no empty answer goes to the organizer (' + JSON.stringify(votes.map(v => v.slots.length)) + ')'); ok(await has('already passed|have passed'), T + 'the guest is told the time has passed'); ok(!/Saved ✓/.test(await text()), T + 'nothing claims to be saved'); await shot();
          if (kind === 'only') { ok(!await slot(0).count() && await slot(2).count() === 1, T + 'only coming times are left'); await slot(2).click(); await save.click(); await p.locator('.bar button.saved').waitFor(); ok(votes[0].slots.join() === slots[2], T + 'another time can be saved'); } }
        if (kind === 'some') { await slot(0).click(); await slot(2).click(); await p.fill('input[aria-label="Your name"]', 'Ann'); await later(4); await save.click(); await p.locator('.bar button.saved').waitFor();
          ok(votes[0].slots.join() === slots[2], T + 'the coming time is saved'); ok(await has('1 time had already passed'), T + 'the guest is told one time was left out'); await shot(); }
        if (kind === 'yes') { await p.locator('button', { hasText: 'Yes, save' }).waitFor(); await later(4); await p.click('button:has-text("Yes, save")'); await p.waitForTimeout(500);
          ok(!votes.length, T + 'a late Yes does not send an empty answer'); ok(!/Saved, Ann/.test(await text()), T + 'the card does not say saved'); ok(await has('The time in your link has already passed'), T + 'the guest is told why'); await shot(); }
        if (kind === 'yesback') { await p.locator('button', { hasText: 'Yes, save' }).waitFor(); await later(4, true); ok(!await p.locator('button', { hasText: 'Yes, save' }).count(), T + 'the one-tap card for a passed time is gone on return'); }
        if (kind === 'back') { await slot(0).click(); await slot(2).click(); await p.fill('input[aria-label="Your name"]', 'Ann'); await save.click(); await p.locator('.bar button.saved').waitFor(); await later(4, true);
          ok(!await slot(0).count() && !await slot(1).count(), T + 'passed times are gone on return'); ok(await p.locator('.bar button.saved').count() === 1, T + 'the saved answer still reads as saved (' + await save.innerText() + ')'); ok(puts === 1, T + 'nothing was sent by itself'); }
        if (kind === 'reload') { await slot(0).click(); await p.fill('input[aria-label="Your name"]', 'Ann'); await save.click(); await p.locator('.bar button.saved').waitFor(); await later(4); await p.reload(); await p.locator('.slot').first().waitFor();
          ok(!/None work/.test(await save.innerText()), T + 'a guest who said yes to a passed time is not shown as "None work" (' + await save.innerText() + ')'); }
      }
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  }));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; j = jobs.shift();) await j(); })); // four pages at a time
  await b.close(); process.exit(fail ? 1 : 0);
})();
