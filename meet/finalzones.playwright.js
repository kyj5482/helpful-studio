// W49: the final card's other-zone list lines up: every time starts at the same x, also next to a long label; nothing overflows.
// Usage: node meet/finalzones.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'finalzone001', T = '2027-01-12T22:00:00.000Z';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 375, 390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.evaluate(([T, ID]) => {
        localStorage.setItem('zones_' + ID, JSON.stringify(['America/Argentina/Buenos_Aires', 'Asia/Seoul', 'Europe/London', 'Asia/Ho_Chi_Minh']));
        localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: [T], duration: 60, finalSlot: T, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: { Mina: [T] } } }));
      }, [T, ID]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.card.final .zl li');
      const r = await p.evaluate(() => [...document.querySelectorAll('.card.final .zl li')].map(li => {
        const lab = li.querySelector('.zc'), g = document.createRange(); g.setStartAfter(lab); g.setEndAfter(li.lastChild);
        const q = [...g.getClientRects()].filter(x => x.width > 6), l = lab.getBoundingClientRect();
        return { t: li.textContent, x: Math.round(Math.min(...q.map(x => x.left))), first: Math.round(q[0].left), labR: Math.round(l.right), labT: Math.round(l.top), top: Math.round(q[0].top), lines: new Set(q.map(x => Math.round(x.top / 12))).size };
      }));
      ok(r.length === 5 && r.some(x => /New York \(organizer\)/.test(x.t)) && r.some(x => /🌙/.test(x.t)), w + ' five zones, with the organizer label and a night mark');
      ok(Math.max(...r.map(x => x.first)) - Math.min(...r.map(x => x.x)) <= 1, w + ' all times start in one column: ' + r.map(x => x.first + '/' + x.x).join(' '));
      ok(r.every(x => x.first >= x.labR && Math.abs(x.top - x.labT) <= 6), w + ' each time sits beside its city');
      if (w >= 375) ok(r.every(x => x.lines === 1), w + ' every time stays on one line');
      ok(r.every(x => / \S/.test(x.t) && !/\w{3}(Mon|Tue|Wed|Thu)/.test(x.t)), w + ' label and time stay separate words (copy, screen reader)');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.zl').getBoundingClientRect().right <= document.querySelector('.calrow').getBoundingClientRect().right + 1), w + ' no sideways overflow');
      if (S) await p.locator('.card.final').screenshot({ path: S + '/finalzones-' + w + '.png' });
    } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
