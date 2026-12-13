// E4 funnel step tallies: each organizer step (cards 1-2 / 3 / 4, poll created) sends exactly ONE /api/v?p=meet_s* hit per tab session, only after a real interaction, with no URL/ID.
// Mocks the API (counts and creates nothing). usage: node meet/steps.playwright.js [meetUrl]   e.g. https://kyj5482.github.io/helpful-studio/meet/
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/meet/';
(async () => {
  const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const ctx = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const hits = [];
  await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='https://overlap-api.helpfulstudio.workers.dev';", contentType: 'text/javascript' }));
  await p.route('**/api/v?**', r => { const u = new URL(r.request().url()); hits.push(u.search); return r.fulfill({ status: 200, contentType: 'image/gif', body: '' }); });
  await p.route('**/api/polls**', r => r.request().method() === 'POST' ? r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"abcdefghjkmn","orgToken":"x"}' }) : r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"mock"}' }));
  const steps = () => hits.filter(h => /meet_/.test(h)).map(h => new URLSearchParams(h).get('p'));
  await p.goto(BASE + '?ref=guide'); await p.waitForTimeout(500);
  ok(hits.length === 1 && /p=meet&r=guide$/.test(hits[0]) && !steps().length, 'load: only the page view, no step yet (' + hits.join(' ') + ')');
  await p.click('text=+ Seoul'); await p.click('text=✓ Seoul'); await p.fill('#title', 'Kickoff'); await p.waitForTimeout(200);
  ok(steps().join() === 'meet_s2', 'cards 1-2 → meet_s2 once (' + steps() + ')');
  await p.click('text=Next week (Mon–Fri)'); await p.click('text=Next week (Mon–Fri)'); await p.waitForTimeout(200);
  ok(steps().join() === 'meet_s2,meet_s3', 'days card → meet_s3 once (' + steps() + ')');
  const cells = await p.$$('.ac.on'); await cells[0].click(); await cells[1].click(); await p.waitForTimeout(200);
  ok(steps().join() === 'meet_s2,meet_s3,meet_s4', 'hours card → meet_s4 once (' + steps() + ')');
  await p.click('text=Create poll →'); await p.waitForTimeout(600);
  ok(steps().join() === 'meet_s2,meet_s3,meet_s4,meet_share', 'poll created → meet_share (' + steps() + ')');
  ok(hits.filter(h => /meet_/.test(h)).every(h => /^\?p=meet_(s[234]|share)&r=guide$/.test(h)), 'step hits carry only p + ref word');
  await p.goto(BASE + '?ref=guide'); await p.waitForTimeout(400); await p.click('text=+ London').catch(() => {}); await p.waitForTimeout(200);
  ok(steps().length === 4, 'same tab session: reload + interaction sends no repeat step (' + steps() + ')');
  await ctx.close(); await b.close(); console.log(fail ? `STEPS TEST FAIL (${fail})` : 'STEPS TEST PASS'); process.exit(fail ? 1 : 0);
})();
