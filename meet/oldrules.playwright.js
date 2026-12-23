// A browser without the 2026 clock-rule updates (tz 2026b–f) must still show the right times for Vancouver, Calgary, Winnipeg, Yellowknife, Havana, Casablanca (W26).
// Old rules are simulated: the page's Intl.DateTimeFormat treats those zones as their pre-2026 twins. The browser's own (current) data is the oracle.
// Usage: node meet/oldrules.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const clock = new URL('clock/', base).href, API = 'https://overlap-api.helpfulstudio.workers.dev', ID = 'oldrulespoll1', SLOT = '2027-01-20T17:00:00.000Z';
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const old = () => { const N = window.__N = Intl.DateTimeFormat, T = { 'America/Vancouver': 'America/Los_Angeles', 'America/Edmonton': 'America/Denver', 'America/Yellowknife': 'America/Denver', 'America/Inuvik': 'America/Denver', 'America/Winnipeg': 'America/Chicago', 'America/Havana': 'America/New_York', 'Africa/Casablanca': 'Etc/GMT-1', 'Africa/El_Aaiun': 'Etc/GMT-1' };
    const F = function (l, o) { return new N(l, o && T[o.timeZone] ? { ...o, timeZone: T[o.timeZone] } : o); }; F.prototype = N.prototype; F.supportedLocalesOf = N.supportedLocalesOf; Intl.DateTimeFormat = F; };
  const b = await chromium.launch();
  const open = async (tz, vw, stale, url) => { const c = await b.newContext({ timezoneId: tz, viewport: { width: vw, height: 900 } }), p = await c.newPage(); p.setDefaultTimeout(8000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    if (stale) { await p.clock.setFixedTime(new Date('2027-01-11T17:00:00Z')); await p.addInitScript(old); } // the fake clock replaces Intl too
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => r.request().url().includes('/api/polls/') && r.request().method() !== 'OPTIONS' ? r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots: [SLOT], duration: 60, finalSlot: SLOT, orgTz: 'America/Los_Angeles' }, votes: [{ name: 'Ann', tz: 'America/Vancouver', slots: [SLOT] }] }) }) : r.fulfill({ status: 204, headers: cors }));
    await p.goto(url); return p; };
  const note = p => p.locator('.zold').allInnerTexts().then(a => a.join(' | '));
  const step = async (n, f) => { try { await f(); } catch (e) { ok(false, n + ': ' + e.message.split('\n')[0]); } };
  const jobs = [];
  for (const url of [base, clock]) jobs.push(step('sweep ' + url, async () => { const p = await open('America/Los_Angeles', 1000, true, url);
    const bad = await p.evaluate(() => { const Z = ['America/Vancouver', 'America/Edmonton', 'America/Yellowknife', 'America/Inuvik', 'America/Winnipeg', 'America/Havana', 'Africa/Casablanca', 'Africa/El_Aaiun', 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'Europe/London', 'Asia/Seoul'], o = { hourCycle: 'h23', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }, r = {};
      // every 90 minutes across both 2027 switches; stops before March 2028, when Havana springs forward an hour before its New York stand-in
      for (const timeZone of Z) { const a = new Intl.DateTimeFormat('en-US', { ...o, timeZone }), n = new window.__N('en-US', { ...o, timeZone }); for (let t = Date.UTC(2026, 10, 1); t < Date.UTC(2028, 2, 1); t += 18e5 * 3) { const parts = a.formatToParts(new Date(t)).map(x => x.value).join(''); if (a.format(new Date(t)) !== n.format(new Date(t)) || parts !== n.format(new Date(t))) r[timeZone] = (r[timeZone] || 0) + 1; } } return r; });
    ok(!Object.keys(bad).length, 'old rules, ' + url.replace(/.*helpful-studio/, '') + ': every zone matches the current data, Nov 2026 to Feb 2028 (wrong: ' + JSON.stringify(bad) + ')'); ok(!(await note(p)), 'visitor in Los Angeles: no note'); ok(!p.errs.length, 'no page errors ' + p.errs); }));
  for (const vw of [390, 1000]) {
    jobs.push(step('poll ' + vw, async () => { const p = await open('America/Vancouver', vw, true, base + '#/p/' + ID); await p.waitForSelector('.card.final'); const t = await p.locator('.card.final').innerText();
      ok(/10:00 AM/.test(t) && /Los Angeles[^\n]*\n?[^\n]*9:00 AM/.test(t), vw + 'px Vancouver visitor: final time is 10:00 AM, Los Angeles 9:00 AM (' + t.replace(/\s+/g, ' ').slice(0, 220) + ')'); const n = await note(p); ok(/Vancouver/.test(n), vw + 'px note names Vancouver (' + n + ')');
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, vw + 'px no sideways scroll'); await p.screenshot({ path: out + '/oldrules-poll-' + vw + '.png' }); }));
    jobs.push(step('clock ' + vw, async () => { const p = await open('Africa/Casablanca', vw, true, clock + '#c=Africa/Casablanca,America/Vancouver,America/Los_Angeles,America/Havana'); await p.waitForSelector('#list .row'); const r = (await p.locator('#list .row').allInnerTexts()).map(x => x.replace(/\s+/g, ' '));
      ok(/ 5:00 ?PM/.test(r[0]) && / 10:00 ?AM/.test(r[1]) && / 9:00 ?AM/.test(r[2]) && / 1:00 ?PM/.test(r[3]), vw + 'px clock rows (' + r.join(' | ') + ')'); ok(/Casablanca/.test(await note(p)), vw + 'px clock note names Casablanca'); await p.screenshot({ path: out + '/oldrules-clock-' + vw + '.png' }); }));
  }
  for (const url of [base, clock]) jobs.push(step('current ' + url, async () => { const p = await open('America/Vancouver', 390, false, url); await p.waitForSelector('h1'); ok(!(await note(p)) && await p.evaluate(() => /native code/.test(Function.prototype.toString.call(Intl.DateTimeFormat))), 'up-to-date browser: nothing replaced, no note'); }));
  await Promise.all(jobs); await b.close(); console.log(fail ? fail + ' FAILED' : 'old rules: all passed'); process.exit(fail ? 1 : 0);
})();
