// Slow network: a time tapped (or a name changed) while 'Saving…' is on must not be shown as saved, a save whose re-read fails is still a save,
// and a server that never answers must give the button back with a reason. Usage: node meet/slowsave.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / H) * H, slots = [30, 31, 32].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['tap', 'reread', 'hang', 'create'].map(async kind => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let votes = [], hold = null, hang = false, puts = 0, failGet = false;
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(q.url())) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (m !== 'GET' && hang) return; // never answered
      if (m === 'PUT') { puts++; const v = q.postDataJSON(); if (hold) await hold; votes = [{ name: v.name, tz: v.tz, slots: v.slots }]; return send(r, 200, { ok: true, key: 'k' + puts }); }
      if (m === 'POST') return send(r, 200, { id: ID, orgToken: 'o'.repeat(16) });
      if (failGet && puts) return r.abort();
      return send(r, 200, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes }); });
    const T = vw + 'px ' + kind + ': ';
    try {
      if (kind === 'hang' || kind === 'create') await p.clock.install();
      await p.goto(base + (kind === 'create' ? '#/' : '#/p/' + ID)); const save = p.locator('.bar button.big');
      if (kind === 'create') { hang = true; const go = p.locator('button.big', { hasText: 'Create poll' }).last(); await go.waitFor(); await go.click(); const busy = p.locator('button.big', { hasText: 'Creating' }); await busy.waitFor();
        await p.clock.runFor(31000); await busy.waitFor({ state: 'detached', timeout: 3000 }).catch(() => {}); ok(!await busy.count(), T + 'the button comes back when the server never answers'); ok(/taking too long/.test(await p.innerText('#app')), T + 'the page says why');
        await p.screenshot({ path: out + '/slowsave-create-' + vw + '.png' }); hang = false; await p.locator('button.big', { hasText: 'Create poll' }).last().click({ timeout: 3000 }); await p.waitForFunction(() => location.hash.startsWith('#/p/')); ok(true, T + 'the second press creates the poll');
      } else {
        await p.locator('.slot').nth(1).click(); await p.fill('input[aria-label="Your name"]', 'Ann');
        if (kind === 'tap') { let free; hold = new Promise(f => { free = f; }); await save.click(); await p.waitForFunction(() => /Saving/.test(document.querySelector('.bar button.big').textContent));
          await p.locator('.slot').nth(2).click(); free(); await p.waitForFunction(() => !document.querySelector('.bar button.big').disabled); hold = null;
          ok(votes[0].slots.length === 1, T + 'only the first time was sent'); ok(!await p.locator('.bar button.saved').count(), T + 'the late time is not called saved (button: ' + (await save.innerText()) + ')');
          await p.screenshot({ path: out + '/slowsave-tap-' + vw + '.png' }); await save.click(); await p.locator('.bar button.saved').waitFor(); ok(votes[0].slots.length === 2, T + 'a second Save sends both times'); }
        if (kind === 'reread') { failGet = true; votes = []; await p.evaluate(id => localStorage.setItem('name_' + id, 'Ann'), ID); await save.click(); await p.waitForFunction(() => !document.querySelector('.bar button.big').disabled);
          ok(votes.length === 1 && await p.locator('.bar button.saved').count() === 1, T + 'the answer reached the server, so the page says saved'); }
        if (kind === 'hang') { hang = true; await save.click(); await p.waitForFunction(() => document.querySelector('.bar button.big').disabled); await p.clock.runFor(31000); await p.waitForFunction(() => !document.querySelector('.bar button.big').disabled, null, { timeout: 3000 }).catch(() => {});
          ok(await save.isEnabled(), T + 'the button comes back when the server never answers'); ok(await p.locator('.slot.mine').count() === 1, T + 'the marked time is still there');
          hang = false; await save.click({ timeout: 3000 }); await p.locator('.bar button.saved').waitFor(); ok(votes.length === 1, T + 'the second press saves it'); }
      }
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  })));
  await b.close(); process.exit(fail ? 1 : 0);
})();
