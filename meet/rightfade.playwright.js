// W68: guest strip (.days) and organizer hours grid (.agridwrap): the right fade covers only the day cut by the edge; a wholly visible day is never dimmed.
// Usage: node meet/rightfade.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'rightfade0001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([[320, 'light'], [390, 'light'], [1000, 'light'], [1000, 'dark']].map(async ([w, colorScheme]) => { const tag = w + ' ' + colorScheme + ' ';
    try {
      const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, colorScheme }), p = await c.newPage(); p.setDefaultTimeout(15000); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      // Computed width of the right fade in px (from 'calc(100% - Npx)' or 'N%'), against the day under the right edge, at several places.
      const read = async (box, cols, who) => { let cut = 0, clean = 0; for (const x of [0, 30, 60, 90, 120, 'col', 'end']) {
        await p.evaluate(([box, cols, x]) => { const g = document.querySelector(box), k = document.querySelectorAll(cols); g.style.scrollSnapType = 'none';
          if (x === 'col') { const R = g.getBoundingClientRect().right, n = [...k].find(e => e.getBoundingClientRect().right > R + 1); if (n) g.scrollLeft += n.getBoundingClientRect().right - R + 1; } else g.scrollLeft = x === 'end' ? g.scrollWidth : x; }, [box, cols, x]); await p.waitForTimeout(200);
        const get = () => p.evaluate(([box, cols]) => { const g = document.querySelector(box), R = g.getBoundingClientRect().right, st = getComputedStyle(g), m = st.maskImage || st.webkitMaskImage, k = [...document.querySelectorAll(cols)].map(e => e.getBoundingClientRect()).find(r => r.left < R && r.right > R + 4);
          const px = m.match(/calc\(100% - ([\d.]+)px\)/), pc = m.match(/rgb\(0, 0, 0\) ([\d.]+)%/), more = g.scrollWidth - g.clientWidth - g.scrollLeft > 4;
          return { fade: m === 'none' ? 0 : px ? +px[1] : pc ? Math.round(g.clientWidth * (100 - pc[1]) / 100) : 0, shows: k ? Math.round(R - k.left) : 0, more, w: g.clientWidth }; }, [box, cols]);
        // On a busy machine the scroll handler can be late: wait for the right result (max 3 s), never a fixed time.
        const good = s => s.more && s.shows ? s.fade > 0 && s.fade <= s.shows + 1 && s.fade <= s.w * .12 + 1 : s.fade === 0;
        let s = await get(); for (let i = 0; i < 28 && !good(s); i++) { await p.waitForTimeout(100); s = await get(); }
        if (s.more && s.shows) cut++; else clean++;
        ok(good(s), tag + who + ' at ' + x + ': ' + JSON.stringify(s)); }
        ok(cut && clean, tag + who + ': saw a cut day (' + cut + ') and a clean edge (' + clean + ')'); };
      const T = []; for (let d = 0; d < 10; d++) for (const h of [18, 19, 22]) T.push(new Date(Date.UTC(2027, 0, 11 + d, h)).toISOString());
      await p.goto(U); await p.evaluate(([T, ID]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null, orgTz: 'America/Los_Angeles' }, org: 'x', votes: {} } })), [T, ID]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s]'); await read('.days', '.days > .col', 'guest');
      const shot = async (sel, n) => { if (!S) return; await p.evaluate(sel => { document.querySelector(sel).scrollLeft = 0; }, sel); await p.waitForTimeout(200); await p.locator(sel).scrollIntoViewIfNeeded(); await p.screenshot({ path: S + '/rightfade-' + n + '-' + w + colorScheme + '.png' }); };
      await shot('.days', 'guest');
      await p.goto('about:blank'); await p.goto(U); await p.getByRole('button', { name: 'Next 5 weekdays' }).click(); await p.waitForSelector('.agridwrap');
      for (const d of [18, 19, 20, 21, 22, 25, 26]) await p.locator('.cal button', { hasText: new RegExp('^' + d + '$') }).click();
      await p.waitForTimeout(250); await read('.agridwrap', '.agridwrap .ah[data-d]', 'organizer'); await shot('.agridwrap', 'org');
      ok(!errs.length, tag + 'no page errors ' + errs.join()); await c.close();
    } catch (e) { ok(false, tag + e.message.split('\n')[0]); } }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
