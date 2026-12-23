// W37: 'Make a new poll' on an existing poll keeps its name, length and guest cities (it used to open an empty form).
// Usage: node meet/again.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', ID = 'again0000001', Z = 'America/New_York';
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  const T = [15, 16, 17].map(h => `2027-01-12T${h}:00:00.000Z`), b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: Z, viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let poll, votes, sent;
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers: cors });
      if (q.method() === 'POST') { sent = JSON.parse(q.postData()); return send({ id: 'again0000002', orgToken: 'K2' }); }
      return send({ poll: { id: ID, slots: T, finalSlot: null, orgTz: Z, ...poll }, votes }); });
    // Each case: open the poll as its organizer, follow the link, return what the new form holds.
    const walk = async (now, pl, vs, zones, shot) => { poll = pl; votes = vs; await p.clock.setFixedTime(new Date(now)); await p.goto('about:blank'); await p.goto(U); await p.evaluate(([i, z]) => { localStorage.clear(); if (z) localStorage.setItem('zones_' + i, JSON.stringify(z)); }, [ID, zones]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + '?o=KEY'); const a = p.locator('a:has-text("Make a new poll")').first(); await a.scrollIntoViewIfNeeded(); await a.click(); await p.waitForSelector('#title');
      if (S) await p.screenshot({ path: `${S}/again-${shot}-${w}.png` });
      return p.evaluate(() => ({ title: document.querySelector('#title').value, ph: document.querySelector('#title').placeholder, len: document.querySelector('.stval').textContent, on: [...document.querySelectorAll('.chipb.on')].map(e => e.textContent).join('|'), y: scrollY })); };
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    await step('none work', async () => {
      const r = await walk('2027-01-08T17:00:00Z', { title: 'Kickoff & plan', duration: 45 }, [{ name: 'Mina', tz: 'Asia/Seoul', slots: [] }], [Z, 'Asia/Seoul', 'Europe/London'], 'none');
      ok(r.title === 'Kickoff & plan', w + ' none work: name kept (' + r.title + ')'); ok(/45/.test(r.len), w + ' none work: length kept (' + r.len + ')');
      ok(/Seoul/.test(r.on) && /London/.test(r.on), w + ' none work: guest cities kept (' + r.on + ')'); ok(r.y < 300, w + ' none work: the form opens at the top (' + r.y + ')');
      await p.locator('#app button:has-text("Create poll")').click(); await p.waitForFunction(() => location.hash.includes('again0000002'));
      ok(sent.title === 'Kickoff & plan' && sent.duration === 45 && sent.tz === Z && sent.slots.every(s => Date.parse(s) > Date.parse('2027-01-08T17:00:00Z')), w + ' none work: the new poll is sent with them and only new times');
    });
    await step('all passed', async () => {
      const r = await walk('2027-02-01T17:00:00Z', { title: 'New York · Seoul meeting', duration: 90 }, [{ name: 'Mina', tz: 'Asia/Seoul', slots: [T[0]] }, { name: 'Me', tz: Z, slots: [T[0]] }], null, 'passed');
      ok(/Seoul/.test(r.on) && !/New York/.test(r.on), w + ' all passed, other device: cities come from the replies, own city left out (' + r.on + ')');
      ok(r.title === '' && /New York · Seoul meeting/.test(r.ph), w + ' all passed: an automatic name is made again, not frozen (' + r.ph + ')'); ok(/1.*30|90/.test(r.len), w + ' all passed: length kept (' + r.len + ')');
    });
    // W47: 'Every 30 min' is carried over too, judged on the organizer's own clock (10:00 in India is :30 in UTC, still hourly).
    const seg = () => p.locator('.seg button.on').textContent();
    await step('half hours', async () => { // slots per case: the two widths run side by side, so T must not change
      await walk('2027-02-01T17:00:00Z', { title: 'Half', duration: 30, slots: ['2027-01-12T15:00:00.000Z', '2027-01-12T15:30:00.000Z'] }, [], [Z, 'Asia/Seoul'], 'half');
      ok(await seg() === 'Every 30 min' && await p.locator('.ac[data-k$="|570"]').count() > 0, w + ' half hours: Every 30 min kept, grid has 9:30');
      await walk('2027-02-01T17:00:00Z', { title: 'India', duration: 60, orgTz: 'Asia/Kolkata', slots: ['2027-01-12T04:30:00.000Z', '2027-01-12T05:30:00.000Z'] }, [], ['Asia/Kolkata', 'Asia/Seoul'], 'india');
      ok(await seg() === 'Every hour', w + ' half hours: hourly times in India stay hourly'); });
    await step('bad values', async () => { await p.goto('about:blank'); await p.goto(U + '#/?tz=Nope/Zone&d=7&g=x&t=%3Cimg%20src%3Dx%3E'); await p.waitForSelector('#title');
      ok(/^1 h/.test(await p.textContent('.stval')) && await p.inputValue('#title') === '<img src=x>' && !await p.locator('#app img').count(), w + ' a hand-edited link: bad length ignored, name stays plain text'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
