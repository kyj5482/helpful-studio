// Budget test: a first-time organizer must finish creating a poll in under 120 s (simulated human timing).
// usage: python3 -m http.server 8765 (repo root) ; node meet/two-minute.playwright.js [baseUrl]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8765/meet/index.html';
const TEST_TAG = '[hs-test] '; // keep in sync with .github/workflows/kpi.yml
const TAP = 2.5, CHAR = 0.35, READ = 6; // seconds per tap / typed char / reading a section
(async () => {
  const b = await chromium.launch();
  const paths = {
    'fast (1 chip guest, defaults)': async (p, c) => { c.read(2); await c.tap('text=+ Seoul'); c.read(1); await c.tap('text=Create poll →'); },
    'typical (2 guests, name, trim a few cells)': async (p, c) => {
      c.read(2); await c.tap('text=+ Seoul'); await c.tap('text=+ London'); await c.type('#title', 'Project kickoff'); c.read(2);
      await c.tap('text=Next week (Mon–Fri)'); c.read(2);
      const cells = await p.$$('.ac.on'); for (const x of cells.slice(0, 3)) { await x.click(); c.n++; c.t += TAP; }
      await c.tap('text=Create poll →');
    },
    'slow (typed city, 30 min options, custom days)': async (p, c) => {
      c.read(3); await c.type('input[aria-label="Add guest time zone"]', 'tokyo'); await p.press('input[aria-label="Add guest time zone"]', 'Enter'); c.t += TAP; c.n++;
      await c.type('#title', 'Quarterly review with APAC team'); await c.tap('text=Every 30 min'); c.read(3);
      await c.tap('text=Next week (Mon–Fri)'); await c.tap('.cal button:not(.past) >> nth=20'); c.read(3); await c.tap('text=Create poll →');
    },
  };
  let fail = false;
  for (const [name, run] of Object.entries(paths)) {
    const ctx = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    if (BASE.includes('localhost')) await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    // LIVE runs create real polls: tag their title so kpi.yml can exclude test traffic.
    else await p.route('**/api/polls', r => { const q = r.request(); if (q.method() !== 'POST') return r.continue();
      try { const d = JSON.parse(q.postData() || '{}'); d.title = TEST_TAG + (d.title || ''); return r.continue({ postData: JSON.stringify(d) }); } catch (e) { return r.continue(); } });
    await p.goto(BASE);
    const c = { n: 0, t: 0, read: s => { c.t += s * READ / 2; },
      tap: async sel => { await p.click(sel); c.n++; c.t += TAP; }, type: async (sel, txt) => { await p.fill(sel, txt); c.n++; c.t += TAP + txt.length * CHAR; } };
    await run(p, c);
    await p.waitForSelector('text=Your poll is ready', { timeout: 20000 });
    const ok = c.t < 120; if (!ok) fail = true;
    console.log((ok ? 'PASS ' : 'FAIL ') + name + ': ' + c.n + ' actions, ~' + Math.round(c.t) + ' s simulated (budget 120 s)');
    await ctx.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
