// W128: a guest takes their answer back (W116) while the organizer has the poll open: the list follows on return to the tab,
// and a pick that counted on that guest stops once and says who is gone. A renamed guest is not a guest who left.
// Usage: node meet/withdrawn.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / (24 * H)) * 24 * H, slots = [33, 34, 35].map(h => new Date(t0 + h * H).toISOString()); // 09:00-11:00 UTC: day in both cities at any hour of the run
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const A = (name, ...i) => ({ name, tz: 'Europe/London', slots: i.map(k => slots[k]) });
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['pick', 'rename', 'other', 'tab', 'last'].map(async kind => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000);
    const errs = [], picks = []; p.on('pageerror', e => errs.push(e.message)); let fin = null, votes = kind === 'last' ? [A('Mina', 0)] : [A('Ann', 1, 2), A('Mina', 0, 1)];
    const send = (r, o) => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), u = q.url(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(u)) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (/finalize$/.test(u)) { fin = q.postDataJSON().slot; picks.push(fin); return send(r, { ok: true, closes: new Date(t0 + 900 * H).toISOString() }); }
      return send(r, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: fin, orgTz: 'Europe/London' }, votes }); });
    const T = vw + 'px ' + kind + ': ', best = () => p.locator('.best').innerText();
    const back = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    try {
      await p.goto(base + '#/p/' + ID + '?o=' + 'o'.repeat(16)); await p.locator('.best button').first().waitFor();
      const at = k => p.locator('.best li').nth(k).locator('button');
      const row = async n => { const t = await p.locator('.best li').allInnerTexts(); return t.findIndex(x => n.test(x)); };
      if (kind === 'pick') { // row 0 = the time both can make
        votes = [votes[0]]; await at(0).click(); await p.locator('.news').waitFor(); const t = await p.locator('.news').innerText();
        ok(!picks.length, T + 'nothing is set on an answer that is gone'); ok(/Mina/.test(t) && !/Ann/.test(t) && /Nothing is set yet/.test(t), T + 'says who is gone (' + t + ')'); ok(!/Mina/.test(await best()), T + 'the list no longer counts the guest');
        if (out) await p.screenshot({ path: out + '/withdrawn-' + vw + '.png' });
        await at(0).click(); await p.locator('.card.final').waitFor(); ok(picks.length === 1, T + 'the second press sets the time');
      } else if (kind === 'rename') { votes = [votes[0], { ...votes[1], name: 'Mina K' }]; await at(0).click(); await p.locator('.card.final').waitFor(); ok(picks.length === 1, T + 'a fixed name does not stop the pick');
      } else if (kind === 'other') { const k = await row(/Mina/); votes = [votes[0]]; await at(k).click(); await p.locator('.card.final').waitFor(); ok(picks.length === 1, T + 'a guest who could not come anyway does not stop the pick');
      } else if (kind === 'tab') { votes = [votes[0]]; await back(); await p.waitForFunction(() => !/Mina/.test(document.querySelector('.best').innerText)).catch(() => {}); ok(!/Mina/.test(await best()), T + 'back on the tab: the list has forgotten the guest');
      } else { votes = []; await at(0).click(); await p.waitForTimeout(700); ok(!picks.length, T + 'the only guest left: nothing is set'); ok(/Mina/.test(await p.locator('.news').innerText({ timeout: 1500 }).catch(() => '')), T + 'and the page says so');
        if (out) await p.screenshot({ path: out + '/withdrawn-last-' + vw + '.png' }); }
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways overflow'); ok(!errs.length, T + 'no page errors ' + errs.join()); await c.close();
  })));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
