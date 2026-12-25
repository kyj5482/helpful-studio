// W60: with 4+ guests every grid cell names the two cities the hour suits least and how many are asleep (before: always the first three, so a sleeping 4th guest was never named). 1-3 guests: all named, as before.
// Usage: node meet/manyguests.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ME = 'America/Los_Angeles';
const G = ['America/New_York', 'America/Sao_Paulo', 'Europe/London', 'Africa/Johannesburg', 'Asia/Kolkata', 'Asia/Seoul', 'Australia/Sydney', 'Pacific/Auckland'];
const TAG = { NY: G[0], SP: G[1], LON: G[2], JOH: G[3], KOL: G[4], SEO: G[5], SYD: G[6], AUC: G[7] };
// Independent of app.js: local minutes from Intl; asleep = outside 7:00-22:29, early/late = 7:00-7:59 and 21:00-22:29.
const mins = (ms, z) => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms).split(':'); return +h * 60 + +m; };
const fit = (ms, z) => { const m = mins(ms, z); return m >= 480 && m < 1260 ? 2 : (m >= 420 && m < 480) || (m >= 1260 && m < 1350) ? 1 : 0; };
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 390, 1000].flatMap(w => [3, 4, 8].map(async n => {
    const t = `${w}px ${n} guests `, gs = n === 3 ? [G[4], G[5], G[2]] : G.slice(0, n), c = await b.newContext({ timezoneId: ME, viewport: { width: w, height: 800 } }), p = await c.newPage(); p.setDefaultTimeout(12000); p.setDefaultNavigationTimeout(30000);
    p.on('pageerror', e => ok(false, t + 'page error ' + e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U + '#/?tz=' + ME + gs.map(z => '&g=' + z).join('')); await p.waitForSelector('.agrid .gp');
      const cells = await p.$$eval('.agrid .ac[data-k]', a => a.map(e => { const r = e.getBoundingClientRect(); return { k: e.dataset.k, f: +/\bf(\d)/.exec(e.className)[1], title: e.title, g: [...e.querySelectorAll('.gp')].map(x => x.textContent), over: Math.max(...[...e.querySelectorAll('.gp')].map(x => { const q = document.createRange(); q.selectNodeContents(x); const o = q.getBoundingClientRect(); return Math.max(r.left - o.left, o.right - r.right); })) }; }));
      const wrong = []; for (const x of cells) {
        const [d, m] = x.k.split('|'), ms = Date.parse(d + 'T00:00:00-08:00') + m * 6e4, f = gs.map(z => fit(ms, z)), asleep = f.filter(v => !v).length;
        const names = x.g.map(s => TAG[s.split(' ')[0]]).filter(Boolean), worst = [...f].sort().slice(0, 2).join(), shown = names.map(z => fit(ms, z)).sort().join();
        const good = n < 4 ? names.length === n && x.g.length === n : names.length === 2 && shown === worst && x.g[2] === (asleep ? asleep + ' asleep' : '+' + (n - 2));
        if (!good || x.f !== Math.min(...f) || (x.f < 2 && /for everyone/.test(x.title))) wrong.push(x.k + ' ' + x.g.join(' / '));
      }
      ok(cells.length >= 80 && !wrong.length, t + (n < 4 ? 'all named' : 'the least suited two are named, with the count') + ' in ' + cells.length + ' cells' + (wrong.length ? '; wrong ' + wrong.length + ': ' + wrong[0] : ''));
      const over = Math.max(...cells.map(x => x.over)); ok(over <= 1, t + 'text stays inside its cell (' + over.toFixed(1) + ' px over)');
      ok(/names the two cities it suits least/.test(await p.textContent('body')) === n > 3, t + 'the legend says so only with 4+ guests');
      const ph = await p.getAttribute('#title', 'placeholder'); ok(n > 3 ? ph.endsWith(` +${n - 3} meeting`) : !/\+/.test(ph), t + 'default name: ' + ph);
      if (S) await p.locator('.agrid').screenshot({ path: `${S}/manyguests-${w}-${n}.png` });
    } catch (e) { ok(false, t + 'stopped: ' + e.message.split('\n')[0]); }
    await c.close();
  })));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
