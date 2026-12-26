// W103: more than 200 times (three weeks of half-hour starts) is said while the organizer picks, with the limit and a one-tap way out.
// Usage: node meet/toomany.playwright.js [meetUrl] [shotDir]   (page clock pinned, API faked; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', b = await chromium.launch();
  const WORK = [5, 6, 7, 8, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22, 25].map(String), ALL = Array.from({ length: 27 }, (_, i) => String(i + 5));
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    const errs = [], sent = []; await p.addInitScript(() => { try { sessionStorage.clear(); } catch {} }); p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-04T17:00:00Z'));
    const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    await p.route(API + '/**', r => { if (r.request().method() === 'POST' && r.request().url().endsWith('/api/polls')) { sent.push(r.request().postDataJSON()); return r.fulfill({ status: 503, headers: H, json: { error: 'test stop' } }); } return r.fulfill({ status: 204, headers: H }); });
    const open = async (q, days) => { await p.goto('about:blank'); await p.goto(U + '#/?tz=America/Los_Angeles&d=60' + q); await p.waitForSelector('#title');
      await p.click('[aria-label="Clear all days"]'); for (const d of days) await p.locator('.cal button').getByText(d, { exact: true }).click(); };
    const note = () => p.evaluate(() => { const e = document.querySelector('.many'); return e && !e.hidden ? e.textContent : ''; }), hourly = () => p.locator('.many button');
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    await step('half hours', async () => {
      await open('&s=30', WORK.slice(0, 13)); ok(await note() === '', w + ' 13 days = 195 times: no note');
      for (const d of WORK.slice(13)) await p.locator('.cal button').getByText(d, { exact: true }).click(); const t = await note();
      ok(/225 times are marked, but a poll can hold 200\. Unmark at least 25/.test(t), w + ' 15 days = 225 times: said before Create, with the limit (' + t + ')');
      await p.locator('button.big').click(); ok(!sent.length && /Too many times for one poll/.test(await p.locator('.err').textContent()), w + ' Create points to the note, nothing is sent');
      if (S) { await p.locator('.many').scrollIntoViewIfNeeded(); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/toomany-${w}.png` }); }
      await p.locator('#hours h2').evaluate(e => e.scrollIntoView()); await p.waitForSelector('.fcta.show'); await p.locator('.fcta').click(); await p.waitForTimeout(300);
      ok(!sent.length && await p.evaluate(() => { const r = document.querySelector('.many').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), w + ' the floating Create button shows the note');
      await hourly().click(); ok(await note() === '' && /120 time options/.test(await p.locator('button.big').locator('..').textContent()), w + ' full hours only: 120 times, note gone');
      ok(await p.locator('.err').textContent() === '', w + ' the old error is gone too');
      ok(await p.evaluate(() => document.activeElement.classList.contains('big')), w + ' focus goes to Create');
      await p.locator('button.big').click(); await p.waitForTimeout(200); ok(sent.length === 1 && sent[0].slots.length === 120, w + ' Create sends 120 times');
    });
    await step('hand-marked', async () => {
      await open('&s=30', WORK); await p.locator('.ac[data-k="2027-01-05|1020"]').click(); ok(/226 times/.test(await note()), w + ' one more hand-marked start: 226');
      await hourly().click(); ok(await note() === '', w + ' hand-marked hours are converted, note gone');
    });
    await step('full hours', async () => {
      await open('', ALL); const t = await note(); ok(/216 times are marked/.test(t) && !/full hours/.test(t) && !(await hourly().count()), w + ' 27 days of full hours: note without the full-hours way out (' + t + ')');
      await p.locator('.cal button').getByText('31', { exact: true }).click(); await p.locator('.cal button').getByText('30', { exact: true }).click(); ok(await note() === '', w + ' two days fewer = 200: note gone');
    });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
