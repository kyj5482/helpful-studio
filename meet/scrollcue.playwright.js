// Voter strip scroll cue: when poll days overflow sideways (390px), right-edge fade + 'N more days — swipe sideways →'; at end '← Swipe back'; no cue when days fit.
// Usage: node meet/scrollcue.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || require('os').tmpdir(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const [vw, vh, nd, dark] of [[390, 844, 5, 0], [390, 844, 5, 1], [1000, 900, 5, 0], [390, 844, 2, 0]]) {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh }, colorScheme: dark ? 'dark' : 'light' }); const p = await c.newPage();
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    const slots = []; for (let d = 0; d < nd; d++) for (let h = 0; h < 3; h++) slots.push(new Date(Date.UTC(2027, 0, 12 + d, h)).toISOString());
    await p.evaluate(s => localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 30, finalSlot: null }, org: 'x', votes: { Mina: [s[2]] } } })), slots);
    await p.goto(base + '#/p/abcdefabcdef'); await p.waitForSelector('.days .slot'); await p.waitForTimeout(300);
    const st = () => p.evaluate(() => { const g = document.querySelector('.days'), h = document.querySelector('.vhint'); return { over: g.scrollWidth > g.clientWidth + 4, more: g.classList.contains('more'), shown: getComputedStyle(h).display !== 'none', t: h.textContent }; });
    const s1 = await st(); const tag = vw + 'px ' + nd + 'd' + (dark ? ' dark' : '');
    if (s1.over) { ok(s1.more && s1.shown && /more day/.test(s1.t), tag + ' cue shown: ' + s1.t);
      await p.screenshot({ path: out + '/cue-' + vw + (dark ? 'd' : '') + '.png' });
      await p.evaluate(() => { const g = document.querySelector('.days'); g.scrollLeft = g.scrollWidth; }); await p.waitForTimeout(200);
      const s2 = await st(); ok(!s2.more && /back/.test(s2.t), tag + ' at end: no fade, "' + s2.t + '"');
    } else ok(!s1.more && !s1.shown, tag + ' no overflow → no cue');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, tag + ' no page h-scroll ' + sw);
    ok(!errs.length, tag + ' no errors ' + errs.join('|')); await c.close();
  }
  await b.close(); console.log(fail ? 'SCROLLCUE FAIL' : 'SCROLLCUE PASS'); process.exit(fail ? 1 : 0);
})();
