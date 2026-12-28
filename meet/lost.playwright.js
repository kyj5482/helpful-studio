// A lost connection or a server error must not read as "poll not found", must offer a retry, and must not lose a guest's picks.
// Usage: node meet/lost.playwright.js [meetUrl] [shotDir]   (every API call is faked; nothing reaches the real server)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / H) * H, slots = [30, 31, 32].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(6000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let mode = 'ok', votes = [];
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: typeof o === 'string' ? o : JSON.stringify(o) });
    await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (mode === 'offline') return r.abort(); if (mode === '500') return send(r, 500, '<html>error</html>'); if (mode === '200html') return send(r, 200, '<html>hotel wifi login</html>');
      if (mode === '429') return send(r, 429, { error: 'Too many requests, please wait a minute' }); if (mode === '404') return send(r, 404, { error: 'Poll not found or expired' });
      if (q.method() === 'PUT') { const v = q.postDataJSON(); votes = [{ name: v.name, tz: v.tz, slots: v.slots }]; return send(r, 200, { ok: true }); }
      return send(r, 200, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes }); });
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    const open = async m => { mode = m; await p.goto('about:blank'); await p.goto(base + '#/p/' + ID); await p.waitForFunction(() => { const a = document.querySelector('#app'); return a && a.innerText.trim() && !a.querySelector('.skel'); }); return p.innerText('#app'); };
    for (const m of ['offline', '500', '429', '200html']) await step(m, async () => { const t = await open(m);
      ok(!/not found|expired|Failed to fetch|Request failed/i.test(t) && /couldn.t load/.test(t), vw + 'px ' + m + ': not called a missing poll');
      if (m === 'offline') { ok(/No connection/.test(t), vw + 'px offline is said in plain words'); await p.screenshot({ path: out + '/lost-' + vw + '.png' }); }
      if (m === '429') ok(/wait a minute/.test(t), vw + 'px 429 keeps the server\'s reason');
      mode = 'ok'; await p.click('button:has-text("Try again")'); await p.waitForSelector('text=Kickoff'); ok(true, vw + 'px ' + m + ': Try again opens the poll'); });
    await step('back online', async () => { await open('offline'); mode = 'ok'; await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForSelector('text=Kickoff'); ok(true, vw + 'px the poll opens by itself when the connection returns'); });
    await step('404', async () => { const t = await open('404'); ok(/not found or expired/.test(t) && (t.match(/not found or expired/g) || []).length === 1 && !(await p.isVisible('button:has-text("Try again")')) && await p.isVisible('a:has-text("Make a new poll")'), vw + 'px a missing poll is still said once, with a way on'); ok(/organizer may have deleted it/.test(t) && /ask the organizer if it is still on/i.test(t), vw + 'px W155: it says the poll may have been deleted and what to do about a meeting in the calendar'); await p.screenshot({ path: out + '/gone-' + vw + '.png' }); });
    await step('save', async () => { await open('ok'); await p.click('.slot >> nth=1'); await p.fill('input[aria-label="Your name"]', 'Ann'); mode = 'offline'; await p.click('.bar button.big'); await p.waitForSelector('text=No connection'); ok(!votes.length, vw + 'px failed save says why');
      mode = 'ok'; await p.click('.bar button.big'); await p.waitForSelector('.bar button.saved'); ok(votes.length === 1 && votes[0].slots.join() === slots[1], vw + 'px picks and name survive a failed save; the second tap saves them'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
