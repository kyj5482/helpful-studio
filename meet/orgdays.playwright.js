// W65: the organizer's hours grid with 6+ days scrolls sideways; a change of guests, step, hours or days must not throw it back to the first day.
// Pre-fix LIVE = FAIL: every one of these jumped to day 1.
// Usage: node meet/orgdays.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U); await p.waitForSelector('.ac[data-k]');
    const day = n => p.locator('.cal button', { hasText: new RegExp('^' + n + '$') }).click();
    // Left edge of a day's column inside the strip, found by any of its cells (works on old and new markup).
    const at = d => p.evaluate(d => { const g = document.querySelector('.agridwrap'), x = g.querySelector('.ac[data-k^="2027-01-' + d + '|"]'); return { x: Math.round(x.getBoundingClientRect().left - g.getBoundingClientRect().left), s: Math.round(g.scrollLeft), w: g.clientWidth, hint: (document.querySelector('.swipehint') || document.querySelector('.agridwrap').previousElementSibling).textContent }; }, d);
    const settle = () => p.waitForTimeout(200);
    for (const d of [18, 19, 20, 21, 22]) await day(d);
    ok((await at(11)).s === 0, w + ' a new grid starts at the first day');
    // Put Wed 20 at the same place (just after the hour column) before every step.
    const step = async (m, f, far) => { try {
      await p.evaluate(far => { const g = document.querySelector('.agridwrap'); if (far) { g.scrollLeft = g.scrollWidth; return; } g.scrollLeft = 0; const x = g.querySelector('.ac[data-k^="2027-01-15|"]'), y = g.querySelector('.ac[data-k^="2027-01-12|"]'); g.scrollLeft = x.getBoundingClientRect().left - y.getBoundingClientRect().left; }, far); await settle();
      const ref = far ? 22 : 18, a = await at(ref); await f(); await settle(); const z = await at(ref);
      ok(a.s > 50 && Math.abs(a.x - z.x) <= 2, w + ' ' + m + ': Jan ' + ref + ' stays in place (' + a.x + ' → ' + z.x + ')'); return z; } catch (e) { ok(false, w + ' ' + m + ': ' + e.message.split('\n')[0]); } };
    const btn = n => p.getByRole('button', { name: n });
    const z = await step('adding a guest', () => btn('+ Seoul').click());
    if (z) ok(/left or right/.test(z.hint) && !/swipe|scroll sideways/.test(z.hint.replace(/: (swipe|scroll) left or right/, '')), w + ' the hint says days are hidden on both sides (' + z.hint + ')');
    // The corner above the hour column covers the header of a day that is scrolled away, and the hint counts that day as hidden.
    const cov = await p.evaluate(() => { const g = document.querySelector('.agridwrap'), v = g.getBoundingClientRect(), h = [...g.querySelectorAll('.ah')], cor = h[0].getBoundingClientRect(), R = v.right, L = cor.right; const mids = h.slice(1).map(x => { const r = x.getBoundingClientRect(); return r.left + r.width / 2; });
      return { corner: Math.abs(cor.left - v.left) <= 1, hidden: mids.filter(x => x < L || x > R).length, gap: getComputedStyle(g.querySelector('.al')).boxShadow !== 'none' }; });
    ok(cov.corner && cov.gap, w + ' a hidden day does not show above or between the hours ' + JSON.stringify(cov)); if (z) ok(+(z.hint.match(/\d+/) || [0])[0] === cov.hidden, w + ' the hint counts every hidden day: ' + z.hint);
    if (S) await p.locator('.agridwrap').screenshot({ path: S + '/orgdays-' + w + '.png' });
    await step('Every 30 min', () => btn(/Every 30 min/).click());
    await step('Show all 24 hours', () => btn(/Show all 24/).click());
    await step('Select', () => p.locator('.autosel').click());
    await step('last day in view, 6a–11p', () => btn(/Show 6a–11p/).click(), true);
    await step('adding a later day', () => day(25));
    await step('removing an earlier day', () => day(11));
    // Several days to the left of the view go at once.
    await step('removing two earlier days', async () => { await day(12); await day(13); });
    await p.evaluate(() => { const g = document.querySelector('.agridwrap'); g.scrollLeft = g.scrollWidth; }); await day(22); await day(25); await day(21); await settle();
    ok(await p.locator('.agridwrap .ac[data-k]').count() > 0, w + ' fewer days: the grid is still drawn');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways page overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
