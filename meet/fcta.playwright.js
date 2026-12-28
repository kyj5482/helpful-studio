// Floating 'Create poll' pill + no past times. usage: node meet/fcta.playwright.js [meetBase]   (mocks POST /api/polls; creates nothing)
// 12-20: clock deep-link visitor tapped a day + hour, never reached the real Create button ~2 screens below the grid (390px).
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/meet/').replace(/index\.html$/, '');
// At the end of a month the first days offered can lie in the next one, so the calendar opens there (12-28): go back to the month of today.
const toToday = async p => { await p.waitForSelector('.cal button'); if (!await p.locator('.cal button.today').count()) await p.click('.calhead button[aria-label="Previous month"]'); await p.waitForSelector('.cal button.today'); };
(async () => {
  const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  for (const w of [390, 1000]) {
    const ctx = await b.newContext({ timezoneId: 'America/Los_Angeles', locale: 'en-US', viewport: { width: w, height: w < 500 ? 844 : 800 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36 HSQA' });
    const p = await ctx.newPage(); let posted = null;
    if (BASE.includes('localhost')) await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='https://overlap-api.helpfulstudio.workers.dev';", contentType: 'text/javascript' }));
    await p.route('**/api/polls', r => { if (r.request().method() !== 'POST') return r.continue(); posted = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"abc123","orgToken":"t"}' }); });
    await p.goto(BASE + '?ref=clock#/?tz=America%2FLos_Angeles&g=Europe%2FLondon&g=America%2FChicago');
    await p.waitForSelector('#hours .ac');
    ok(!(await p.isVisible('.fcta')), w + ': pill hidden at top of page');
    await p.click('.linkcue button'); await p.waitForTimeout(900);
    ok(await p.isVisible('.fcta'), w + ': pill visible while the grid is on screen');
    const t = (await p.textContent('.fcta')).trim(); ok(/^Create poll · \d+ times? →$/.test(t), w + ': pill label "' + t + '"');
    await p.locator('button.big', { hasText: 'Create poll' }).scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    ok(!(await p.isVisible('.fcta')), w + ': pill hidden when the real Create button is on screen');
    await p.click('.linkcue button'); await p.waitForTimeout(900);
    await p.click('.fcta'); await p.waitForTimeout(1500);
    ok(posted && posted.slots && posted.slots.length > 0, w + ': pill tap creates the poll (' + (posted ? posted.slots.length : 0) + ' slots)');
    ok(posted && posted.slots.every(s => Date.parse(s) > Date.now() - 60000), w + ': no past slot sent');
    ok(/#\/p\/abc123/.test(p.url()) && !(await p.isVisible('.fcta')), w + ': went to the poll, pill gone');
    await ctx.close();
  }
  // past times: today's already-passed hours are '—' and never offered (pick today on the calendar)
  const ctx = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: 1000, height: 800 }, userAgent: 'Mozilla/5.0 Chrome/131 HSQA' }); const p = await ctx.newPage();
  if (BASE.includes('localhost')) await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
  await p.goto(BASE); await toToday(p); await p.click('.cal button.today'); await p.waitForTimeout(400);
  const h = new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', hour12: false }) | 0;
  const past = await p.$$eval('#hours .ac[data-k]', (els, d) => els.filter(e => e.dataset.k.startsWith(d)).map(e => +e.dataset.k.split('|')[1]), new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' }));
  ok(past.every(t => t / 60 >= h), 'Seoul today: no selectable cell before ' + h + ':00 (min ' + (past.length ? Math.min(...past) / 60 : '-') + ')');
  // 12-20 P1: calendar 'today/past' follow the chosen zone, not the browser date (LA browser, organizer zone Kiritimati UTC+14)
  { const c2 = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 Chrome/131 HSQA' }); const q = await c2.newPage();
    if (BASE.includes('localhost')) await q.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await q.goto(BASE + '#/?tz=Pacific%2FKiritimati'); await toToday(q);
    const kd = new Date().toLocaleDateString('en-CA', { timeZone: 'Pacific/Kiritimati' }), ld = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
    ok((await q.textContent('.cal button.today')).trim() === String(+kd.slice(8)), 'calendar today = Kiritimati date ' + kd + ' (browser ' + ld + ')');
    if (ld < kd && ld.slice(0, 7) === kd.slice(0, 7)) { const lb = q.locator('.cal button', { hasText: new RegExp('^' + (+ld.slice(8)) + '$') }).first(); ok(await lb.isDisabled() && /past/.test(await lb.getAttribute('class')), 'browser-today ' + ld + ' is past+disabled in Kiritimati'); }
    await c2.close(); }
  await b.close(); console.log(fail ? `FCTA TEST FAIL (${fail})` : 'FCTA TEST PASS'); process.exit(fail ? 1 : 0);
})();
