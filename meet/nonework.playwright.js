// W35: 'none work' answers. Guest: the bar says what was saved. Organizer: told that nobody can make it, with a next step. Also: 'Pick this time' buttons line up under long names.
// Usage: node meet/nonework.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', ID = 'nonework0001', T = [];
  for (let d = 12; d < 20; d++) for (let h = 15; h < 21; h++) T.push(`2027-01-${d}T${h}:00:00.000Z`); // 48 times over 8 days
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, Z = 'America/New_York';
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: Z, viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); let votes = [];
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers: cors });
      if (q.method() === 'PUT') { const s = JSON.parse(q.postData()); votes = [...votes.filter(v => v.name !== s.name), { name: s.name, tz: s.tz, slots: s.slots }]; return send({ ok: true, key: 'k' }); }
      return send({ poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null, orgTz: Z }, votes }); });
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const open = async (h = '') => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + h); await p.waitForSelector('.slot[data-s]'); };
    const save = p.locator('.bar button.big'), slot = p.locator('.slot').nth(20), shot = n => S && p.screenshot({ path: `${S}/nonework-${n}-${w}.png`, fullPage: true });
    await step('guest', async () => {
      await open(); await p.getByLabel('Your name').fill('Mina'); await save.click(); await save.click(); await p.waitForSelector('.bar .saved');
      ok(/None work/.test(await save.innerText()), w + ' guest: the bar says that "none work" was saved (' + await save.innerText() + ')'); await shot('guest');
      await open(); ok(/None work/.test(await save.innerText()), w + ' guest: still says so when they come back');
      await slot.click(); await save.click(); await p.waitForFunction(() => document.querySelector('.bar .saved')?.textContent === 'Saved ✓'); ok(votes.length === 1 && votes[0].slots[0] === T[20], w + ' guest: a time picked later replaces "none work"');
      await slot.click(); await save.click(); await save.click(); await p.waitForSelector('.bar .saved'); ok(votes.length === 1 && !votes[0].slots.length, w + ' guest: can take it back again');
      ok(await p.locator('text=Offer other days or hours').count() === 0, w + ' guest: no organizer advice');
    });
    await step('organizer', async () => {
      await p.evaluate(() => localStorage.clear()); await open('?o=KEY'); const card = p.locator('.card').first();
      ok(/None of these times work for Mina/.test(await card.innerText()), w + ' organizer: told that nothing works for Mina'); ok(await card.locator('a', { hasText: 'Make a new poll' }).isVisible(), w + ' organizer: next step is on the first card'); await shot('org');
      votes = ['Mina', 'Bartholomew Featherstonehaugh-Cholmondeley', 'Alexandria Konstantinopoulou'].map((n, i) => ({ name: n, tz: Z, slots: i ? T.slice(i * 2, 20) : [] })); await open();
      ok(await p.locator('text=None of these times').count() === 0, w + ' organizer: gone once one guest can make a time');
      const a = await p.$$eval('.best li', l => l.map(e => { const k = e.querySelector('button').getBoundingClientRect(), r = document.createRange(); r.setStart(e, 0); r.setEndBefore(e.querySelector('button')); return [Math.round(k.left - e.getBoundingClientRect().left), Math.round(k.top - r.getBoundingClientRect().bottom)]; }));
      ok(a.length === 5 && a.every(x => x[0] === a[0][0] && x[1] >= 0), w + ' "Pick this time" buttons line up on their own line ' + JSON.stringify(a)); await shot('buttons');
    });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
