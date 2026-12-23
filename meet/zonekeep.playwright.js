// W34: a zone picked under 'Times shown in' (or 'Your time zone' when creating) stays with that poll after a reload, is sent with the answer, and shows on the final card.
// Usage: node meet/zonekeep.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', ID = 'zonekeep0001', T = ['2027-01-12T17:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    let st, sent, made; const reset = () => { st = { fin: null, votes: [{ name: 'Lee', tz: 'Asia/Seoul', slots: [T[0]] }], slots: T, orgTz: 'America/New_York' }; sent = made = null; };
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => { const q = r.request(), u = q.url(), send = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !u.includes('/api/polls')) return r.fulfill({ status: 204, headers: cors });
      if (q.method() === 'PUT') { sent = JSON.parse(q.postData()); st.votes = [...st.votes.filter(v => v.name !== sent.name), { name: sent.name, tz: sent.tz, slots: sent.slots }]; return send({ ok: true, key: 'k' }); }
      if (q.method() === 'POST' && u.endsWith('/api/polls')) { made = JSON.parse(q.postData()); st = { fin: null, votes: [], slots: made.slots, orgTz: made.tz }; return send({ id: ID, orgToken: 'tok' }); }
      return send({ poll: { id: ID, title: 'Kickoff', slots: st.slots, duration: 60, finalSlot: st.fin, orgTz: st.orgTz }, votes: st.votes }); });
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const open = async () => { await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s], .card.final'); };
    const zone = async q => { await p.locator('.tzbtn').first().click(); await p.getByLabel('Search time zones').fill(q); await p.keyboard.press('Enter'); };
    const btn = () => p.locator('.tzbtn').first().innerText(), slot = () => p.locator('.slot').first().innerText();
    await p.goto(U); reset();
    await step('guest', async () => {
      await open(); await p.locator('.slot').first().click(); await zone('Barcelona');
      ok(/^6:00 PM/.test(await slot()) && await p.locator('.slot.mine').count() === 1, w + ' changing the zone re-labels times and keeps the pick');
      ok(await p.locator('.tzn', { hasText: 'Barcelona' }).count() === 1, w + ' the guest is told the organizer sees this zone');
      if (S) await p.screenshot({ path: S + '/zonekeep-guest-' + w + '.png', fullPage: true });
      await p.getByLabel('Your name').fill('Mina'); await p.locator('.bar button.big').click(); await p.waitForSelector('.bar .saved');
      ok(sent.tz === 'Europe/Madrid', w + ' the picked zone is sent with the answer (' + sent.tz + ')');
      await open(); ok(/Barcelona/.test(await btn()) && /^6:00 PM/.test(await slot()), w + ' after a reload: still Barcelona, 6:00 PM (' + (await btn()).split('\n')[0] + ')');
      ok(await p.locator('.bar .saved').count() === 1, w + ' after a reload: still marked as saved');
      st.fin = T[0]; await open(); ok(/6:00 PM/.test(await p.locator('.card.final b').first().innerText()), w + ' the final time is shown in the picked zone');
      if (S) await p.screenshot({ path: S + '/zonekeep-final-' + w + '.png', fullPage: true });
    });
    await step('back to device zone', async () => {
      reset(); await open(); await p.locator('.tzbtn').first().click(); await p.locator('text=Use my device time zone').click();
      ok(await p.locator('.tzn').count() === 0, w + ' device zone: no extra note'); await open(); ok(/New York/.test(await btn()) && /^12:00 PM/.test(await slot()), w + ' device zone is back after a reload');
      await p.evaluate(ID => localStorage.setItem('tz_' + ID, 'Not/AZone|x'), ID); await open(); ok(/New York/.test(await btn()), w + ' a broken stored zone falls back to the device zone');
      await p.locator('.slot').first().click(); await p.getByLabel('Your name').fill('Ana'); await p.locator('.bar button.big').click(); await p.waitForSelector('.bar .saved'); ok(sent.tz === 'America/New_York', w + ' device zone is sent when nothing was picked');
    });
    await step('organizer', async () => {
      await p.evaluate(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(U); await p.click('text=+ Seoul'); await zone('London'); await p.click('text=Create poll →'); await p.waitForSelector('.slot[data-s]');
      ok(made.tz === 'Europe/London' && /London/.test(await btn()), w + ' a poll made in London time opens in London time (' + (await btn()).split('\n')[0] + ')');
      const mail = await p.locator('details textarea[readonly]').first().inputValue(); ok(/London/.test(mail) && /Seoul/.test(mail) && !/New York/.test(mail), w + ' the invite e-mail lists London and Seoul, not the device zone');
    });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
