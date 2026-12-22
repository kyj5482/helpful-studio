// A poll page stops opening 30 days after the last activity: say the date when a meeting is later than that, and only then (W22).
// Usage: node meet/closes.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const D = 864e5, H = 36e5, now = Math.floor(Date.now() / H) * H, at = d => new Date(now + d * D + H).toISOString(), ID = 'closespoll01', API = 'https://overlap-api.helpfulstudio.workers.dev';
  const day = iso => new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/London', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(iso));
  const b = await chromium.launch();
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(5000);
    let st; // the faked server's one poll; idle = days since the last activity
    const closes = () => new Date(now + (30 - st.idle) * D).toISOString(), cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }), extra = () => st.old ? {} : { closes: closes() };
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (!q.url().includes('/api/polls/')) return r.fulfill({ status: 204, headers: cors }); // view beacon
      if (q.url().endsWith('/finalize')) { st.fin = JSON.parse(q.postData()).slot; st.idle = 0; return send({ ok: true, ...extra() }); }
      return send({ poll: { id: ID, title: 'Kickoff', slots: st.slots, duration: 60, finalSlot: st.fin || null, orgTz: 'Europe/London', ...extra() }, votes: [{ name: 'Ann', tz: 'Asia/Seoul', slots: st.slots }] }); });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    const open = async (s, org) => { st = { idle: 0, ...s }; await p.evaluate(([id, o]) => { localStorage.clear(); if (o) localStorage.setItem('org_' + id, 'tok'); }, [ID, org]); await p.goto('about:blank'); await p.goto(base + '#/p/' + ID); await p.waitForSelector('text=Kickoff'); };
    const note = async () => (await p.locator('.closes').allInnerTexts()).join(' | ');
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    const shot = n => p.screenshot({ path: out + '/closes-' + n + '-' + vw + '.png', fullPage: true });
    await step('share card, far date', async () => { await open({ slots: [at(10), at(40)] }, true); const t = await note(); ok(t.includes('closes on ' + day(closes())) && /30 more days/.test(t), vw + 'px organizer: 40 days ahead shows the closing date (' + t + ')'); await shot('org'); });
    await step('share card, near dates', async () => { await open({ slots: [at(5), at(10)] }, true); ok(!(await note()), vw + 'px organizer: 10 days ahead shows nothing'); });
    await step('quiet poll', async () => { await open({ slots: [at(10)], idle: 25 }, true); ok((await note()).includes(day(closes())), vw + 'px organizer: 10 days ahead but quiet for 25 days shows the date'); });
    await step('picking moves the date', async () => { await open({ slots: [at(10)], idle: 25 }, true); await p.click('button:has-text("Pick this time")'); await p.waitForSelector('.card.final'); ok(!(await note()), vw + 'px after picking, the page outlives the meeting: note gone (' + await note() + ')'); });
    await step('picking a far time', async () => { await open({ slots: [at(40)], idle: 5 }, true); await p.click('button:has-text("Pick this time")'); await p.waitForSelector('.card.final'); const t = await note(); ok(t.includes(day(closes()) + ', before the meeting'), vw + 'px organizer: final card has the new closing date (' + t + ')'); });
    await step('guest', async () => { await open({ slots: [at(40)] }); ok(!(await note()), vw + 'px guest: no note while the poll is open');
      await open({ slots: [at(40)], fin: at(40) }); ok((await note()).includes('before the meeting. Add it to your calendar now'), vw + 'px guest: final card says to save the meeting'); await shot('final');
      await open({ slots: [at(10)], fin: at(10) }); ok(!(await note()), vw + 'px guest: near final time shows nothing'); });
    await step('old API', async () => { await open({ slots: [at(40)], old: true }, true); ok(!(await note()), vw + 'px API without a closing date: nothing shown'); });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
