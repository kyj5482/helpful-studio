// Slow network for the organizer: while a final time or a delete is on its way the page says so and a second press sends nothing more;
// a server that never answers gives the button back with a reason; when only the reply was lost, the next press ends in the right place.
// Usage: node meet/slowfinal.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / (24 * H)) * 24 * H /* 09:00-11:00 UTC: day for both cities at any hour of the run, else the ranking (cities asleep) changes */, slots = [33, 34, 35].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['pick', 'pickhang', 'del', 'delhang'].map(async kind => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let fin = null, gone = false, hold = null, lost = false; const picks = []; let dels = 0;
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), m = q.method(), u = q.url(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(u)) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (/finalize$/.test(u)) { const s = q.postDataJSON().slot; picks.push(s); if (hold) await hold; fin = s; return lost ? undefined : send(r, 200, { ok: true, closes: new Date(t0 + 900 * H).toISOString() }); }
      if (/delete$/.test(u)) { dels++; if (gone) return send(r, 404, { error: 'Poll not found' }); if (hold) await hold; gone = true; return lost ? undefined : send(r, 200, { ok: true }); }
      if (gone) return send(r, 404, { error: 'Poll not found' });
      return send(r, 200, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: fin, orgTz: 'Europe/London' }, votes: [{ name: 'Ann', tz: 'Asia/Seoul', slots }] }); });
    const T = vw + 'px ' + kind + ': ', toast = re => p.waitForFunction(s => new RegExp(s).test(document.body.innerText), re, { timeout: 3000 }).then(() => true, () => false);
    try {
      if (/hang/.test(kind)) await p.clock.install();
      await p.goto(base + '#/p/' + ID + '?o=' + 'o'.repeat(16)); const best = p.locator('.best button'); await best.first().waitFor(); let free;
      if (kind === 'pick') {
        hold = new Promise(f => { free = f; }); await best.nth(0).click(); ok(await toast('Setting…'), T + 'the pressed button says it is working'); await p.screenshot({ path: out + '/slowfinal-pick-' + vw + '.png' });
        await best.nth(1).evaluate(x => x.click()); await p.waitForTimeout(400); free(); await p.locator('.card.final').waitFor(); await p.waitForTimeout(300);
        ok(picks.length === 1 && fin === slots[0], T + 'a second pick during the wait sends nothing (' + picks.length + ' sent)');
      } else if (kind === 'pickhang') {
        lost = true; await best.nth(0).click(); await p.waitForTimeout(300); await p.clock.runFor(21000); ok(await toast('taking too long'), T + 'the page says why nothing happened');
        ok(await best.first().isEnabled() && await best.first().innerText() === 'Pick this time', T + 'the button comes back'); lost = false; await best.first().click();
        await p.locator('.card.final').waitFor(); ok(await toast('Final time set ✓'), T + 'the same pick again is a success, not "already set"');
      } else {
        const del = p.locator('.delpoll button.sec'); await p.locator('.delpoll summary').click(); await del.click();
        if (kind === 'del') { hold = new Promise(f => { free = f; }); await del.click(); ok(await toast('Deleting…'), T + 'the button says it is working'); await p.screenshot({ path: out + '/slowfinal-del-' + vw + '.png' }); await del.click(); await p.waitForTimeout(300); free(); }
        else { lost = true; await del.click(); await p.waitForTimeout(300); await p.clock.runFor(21000); ok(await toast('taking too long'), T + 'the page says why nothing happened'); ok(/Tap again/.test(await del.innerText()), T + 'the button comes back'); lost = false; await del.click(); }
        await p.waitForFunction(() => location.hash === '#/', null, { timeout: 3000 }).catch(() => {});
        ok(await p.evaluate(() => location.hash === '#/' && !/was deleted/.test(document.body.innerText)), T + 'it ends on the start page, not on "deleted in another tab"'); ok(dels === (kind === 'del' ? 1 : 2), T + dels + ' delete request(s)');
        ok(!await p.evaluate(id => localStorage.getItem('org_' + id), ID), T + 'the organizer key is forgotten');
      }
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  })));
  await b.close(); process.exit(fail ? 1 : 0);
})();
