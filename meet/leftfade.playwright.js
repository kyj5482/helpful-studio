// W67: a guest's day strip scrolled sideways: a day cut by the LEFT edge fades (only the part still showing); a day that is wholly visible is never dimmed.
// Usage: node meet/leftfade.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'leftfade00001';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([[320, 'light'], [390, 'light'], [390, 'dark'], [1000, 'light']].map(async ([w, colorScheme]) => { const tag = w + ' ' + colorScheme + ' ';
    try {
      const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, colorScheme }), p = await c.newPage(); p.setDefaultTimeout(15000); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      const T = []; for (let d = 0; d < 10; d++) for (const h of [18, 19, 22]) T.push(new Date(Date.UTC(2027, 0, 11 + d, h)).toISOString());
      await p.goto(U); await p.evaluate(([T, ID]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null, orgTz: 'America/Los_Angeles' }, org: 'x', votes: {} } })), [T, ID]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s]');
      // Wait for the scroll event itself: on a busy machine 250 ms was too short and the last position's mask was read (12-30).
      // Scroll to x (snap off, so the strip stops exactly there), then read the mask and the day under the left edge.
      const at = async x => { await p.evaluate(async x => { const g = document.querySelector('.days'), was = g.scrollLeft; g.style.scrollSnapType = 'none'; const seen = new Promise(r => { g.addEventListener('scroll', r, { once: true }); setTimeout(r, 5000); }); g.scrollLeft = x === 'col' ? g.children[2].offsetLeft - g.children[0].offsetLeft : x === 'end' ? g.scrollWidth : x; if (g.scrollLeft !== was) await seen; }, x); await p.waitForTimeout(250);
        return p.evaluate(() => { const g = document.querySelector('.days'), L = g.getBoundingClientRect().left, s = getComputedStyle(g), m = s.maskImage || s.webkitMaskImage, rs = [...g.children].map(c => c.getBoundingClientRect()), k = rs.find(r => r.left < L - 4 && r.right > L);
          const px = (m.match(/^linear-gradient\(90deg, rgba\(0, 0, 0, 0\)[^,]*, rgb\(0, 0, 0\) ([\d.]+)px/) || [])[1]; return { fade: +(px || 0), left: k ? Math.round(k.right - L) : 0, x: Math.round(g.scrollLeft), max: g.scrollWidth - g.clientWidth, w: g.clientWidth, right: g.classList.contains('more') }; }); };
      const s0 = await at(0); ok(s0.fade === 0 && s0.right, tag + 'start: no fade on the left, more days on the right ' + JSON.stringify(s0));
      const s1 = await at(60); ok(s1.left > 0 && s1.fade > 0 && s1.fade <= s1.left + 1 && s1.right, tag + 'a cut day fades on the left, no wider than what shows ' + JSON.stringify(s1));
      if (S) { await p.locator('.days').scrollIntoViewIfNeeded(); await p.screenshot({ path: S + '/leftfade-' + w + colorScheme + '.png' }); }
      const s2 = await at(110); ok(s2.left > 0 && s2.fade > 0 && s2.fade <= s2.left + 1, tag + 'only a sliver left: the next, whole day is not dimmed ' + JSON.stringify(s2));
      const s3 = await at('col'); ok(s3.left === 0 && s3.fade === 0, tag + 'a day starting at the edge is not dimmed ' + JSON.stringify(s3));
      const s4 = await at('end'); ok(!s4.right && (s4.left ? s4.fade > 0 && s4.fade <= s4.left + 1 : s4.fade === 0), tag + 'end: no fade on the right ' + JSON.stringify(s4));
      ok(!errs.length, tag + 'no page errors ' + errs.join()); await c.close();
    } catch (e) { ok(false, tag + e.message.split('\n')[0]); } }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
