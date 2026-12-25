// W75: chat and mail apps glue the text around a link to it ('…abc.', '…abc)', '…abc에서'). The poll must open, not the empty 'make a poll' form.
// Usage: node meet/gluedlink.playwright.js [meetUrl] [shotDir]   (every API call is faked; nothing reaches the real server)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', ID = 'gluedlink001', KEY = 'abcdefgh23456789'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / H) * H, slots = [30, 31, 32].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].map(async ([vw, vh]) => {
    const errs = [];
    // A clean browser context per link: nothing saved by one case can help the next.
    const open = async (hash, f) => {
      const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message));
      try {
        await p.route('**/api/**', r => { const q = r.request(), path = new URL(q.url()).pathname, send = (status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
          if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
          if (path === '/api/polls/' + ID) return send(200, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes: [{ name: 'Ann', tz: 'Europe/London', slots: [slots[0]] }] });
          return send(404, { error: 'Poll not found or expired' }); });
        await p.goto(base + hash); await p.waitForFunction(() => { const a = document.querySelector('#app'); return a && a.innerText.trim() && !a.querySelector('.skel'); });
        await f(p);
      } catch (e) { ok(false, vw + 'px ' + hash + ': ' + e.message.split('\n')[0]); }
      await c.close();
    };
    const at = p => p.evaluate(() => location.hash), sees = async p => /Kickoff/.test(await p.innerText('#app'));
    await open('#/p/' + ID, async p => ok(await sees(p) && await at(p) === '#/p/' + ID, vw + 'px the plain link opens the poll'));
    for (const tail of ['.', ')', ',', '/', '>', '%20', '에서', '”.']) await open('#/p/' + ID + tail, async p => {
      ok(await sees(p), vw + 'px link + "' + tail + '" opens the poll'); ok(await at(p) === '#/p/' + ID, vw + 'px link + "' + tail + '": the address is clean again');
      if (tail === ')') await p.screenshot({ path: out + '/glued-' + vw + '.png' }); });
    await open('#/p/' + ID + '?as=Mina&slot=1)', async p => ok(await p.locator('text=Mina, does this work for you?').count() > 0, vw + 'px one-tap link + ")" keeps its time'));
    await open('#/p/' + ID + '?o=' + KEY + '.', async p => { ok(await p.evaluate(id => localStorage.getItem('org_' + id), ID) === KEY, vw + 'px organizer link + "." keeps the right key'); ok(!(await at(p)).includes(KEY), vw + 'px the key is out of the address'); });
    for (const bad of ['', '.', '?as=Mina']) await open('#/p/' + bad, async p => { ok(/not found or expired/.test(await p.innerText('#app')) && await p.isVisible('a:has-text("Make a new poll")'), vw + 'px a link with no poll id ("#/p/' + bad + '") says so'); if (!bad) await p.screenshot({ path: out + '/noid-' + vw + '.png' }); });
    await open('#/p/zzzzzz.', async p => ok(/not found or expired/.test(await p.innerText('#app')), vw + 'px a cut-off id is still a missing poll'));
    await open('', async p => ok(!/not found/.test(await p.innerText('#app')) && await p.isVisible('#hero'), vw + 'px the start page is unchanged'));
    ok(!errs.length, vw + 'px no page errors ' + errs.join('|'));
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
