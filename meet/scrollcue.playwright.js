// Voter strip scroll cue: when poll days overflow sideways (390px), right-edge fade + 'N more days — swipe sideways →'; at end '← Swipe back'; no cue when days fit.
// Usage: node meet/scrollcue.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || require('os').tmpdir(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  // Fixtures use slots on 2027-01-12…: the app hides passed times, so the page clock is pinned before them.
  { const nc = b.newContext.bind(b); b.newContext = async o => { const x = await nc(o); await x.clock.setFixedTime(new Date(process.env.HS_PAGE_NOW || '2026-12-22T12:00:00Z')); return x; }; }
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
      // 12-15: cue sat BELOW the strip → on a 390px phone the fixed 'Save my times' bar covered it on first view. Must sit above the strip, inside the viewport, clear of the bar.
      const pos = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), h = r(document.querySelector('.vhint')), g = r(document.querySelector('.days')), b = document.querySelector('.bar'); return { hb: Math.round(h.bottom), gt: Math.round(g.top), bt: b ? Math.round(r(b).top) : innerHeight }; });
      ok(pos.hb <= pos.gt + 1 && pos.hb <= pos.bt, tag + ' cue above the strip and not under the save bar ' + JSON.stringify(pos));
      await p.screenshot({ path: out + '/cue-' + vw + (dark ? 'd' : '') + '.png' });
      await p.evaluate(() => { const g = document.querySelector('.days'); g.scrollLeft = g.scrollWidth; }); await p.waitForTimeout(200);
      const s2 = await st(); ok(!s2.more && /back/.test(s2.t), tag + ' at end: no fade, "' + s2.t + '"');
    } else ok(!s1.more && !s1.shown, tag + ' no overflow → no cue');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, tag + ' no page h-scroll ' + sw);
    ok(!errs.length, tag + ' no errors ' + errs.join('|')); await c.close();
  }
  // Organizer 'When can YOU meet?' grid: same live cue on .agridwrap (5 days fit at 390 → no cue; 8 days → 'N more days', end → 'back').
  for (const [vw, vh, dark] of [[390, 844, 0], [390, 844, 1], [1000, 900, 0]]) {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh }, colorScheme: dark ? 'dark' : 'light' }); const p = await c.newPage();
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const tag = 'organizer ' + vw + 'px' + (dark ? ' dark' : '');
    await p.goto(base); await p.getByRole('button', { name: 'Next 5 weekdays' }).click(); await p.waitForSelector('.agridwrap'); await p.waitForTimeout(250);
    const st = () => p.evaluate(() => { const g = document.querySelector('.agridwrap'), h = document.querySelector('.swipehint'); return { over: g.scrollWidth > g.clientWidth + 4, more: g.classList.contains('more'), shown: getComputedStyle(h).display !== 'none', t: h.textContent }; });
    // 'Which days?' card: quick chips on ONE line (no orphan 'Clear days' chip), summary '5 days · Mon … – Fri …' on one line + Clear link; Clear empties, chip refills.
    const ds = () => p.evaluate(() => { const r = document.querySelector('.dayq'), d = document.querySelector('.dsum'), sp = d && d.querySelector('span'), tops = r ? [...r.children].map(x => Math.round(x.getBoundingClientRect().top)) : [];
      return { chips: r ? r.children.length : 0, oneRow: new Set(tops).size === 1, t: d ? d.textContent : '', oneLine: !!sp && sp.getClientRects().length === 1 && sp.getBoundingClientRect().height < 30 && sp.scrollWidth <= sp.clientWidth + 1 }; });
    // Card 2: space above 'Time options' must match space above 'Length' (stacked at 390 the row gap doubled it, 12-14).
    const sp2 = await p.evaluate(() => { const ls = [...document.querySelectorAll('label')], gapAbove = t => { const l = ls.find(x => x.textContent.trim() === t); const prev = l.parentElement.previousElementSibling || l.parentElement.parentElement.previousElementSibling; return Math.round(l.getBoundingClientRect().top - prev.getBoundingClientRect().bottom); }; return { len: gapAbove('Length'), opt: gapAbove('Time options'), stacked: ls.find(x => x.textContent.trim() === 'Time options').getBoundingClientRect().top > ls.find(x => x.textContent.trim() === 'Length').getBoundingClientRect().top + 5 }; });
    if (sp2.stacked) ok(Math.abs(sp2.opt - sp2.len) <= 10, tag + ' card 2 even spacing above Time options (' + sp2.opt + 'px vs Length ' + sp2.len + 'px)'); else ok(true, tag + ' card 2 Length/Time options side by side');
    const d0 = await ds(); ok(d0.chips === 2 && d0.oneRow, tag + ' day chips on one row (' + d0.chips + ')');
    ok(/^5 days · \w{3} \w{3} \d+ – \w{3} \w{3} \d+Clear$/.test(d0.t) && d0.oneLine, tag + ' days summary one line: "' + d0.t + '"');
    await p.getByRole('button', { name: 'Clear all days' }).click(); const d1 = await ds(); ok(/^No days picked/.test(d1.t) && !(await p.$('.ac')), tag + ' Clear empties days + grid');
    await p.getByRole('button', { name: 'Next 5 weekdays' }).click(); await p.waitForSelector('.agridwrap'); await p.waitForTimeout(200);
    const s0 = await st(); ok(s0.over ? (s0.more && s0.shown) : (!s0.more && !s0.shown), tag + ' 5 days: ' + (s0.over ? 'cue "' + s0.t + '"' : 'fits, no cue'));
    // Block range labels ('9 AM–5 PM') may wrap only after the dash — never '9 AM–5' / 'PM' inside a narrow 390px cell.
    const rl = await p.evaluate(() => [...document.querySelectorAll('.ac.on .rl')].map(r => ({ t: r.textContent, ok: r.querySelectorAll('.nw').length === 2 && [...r.querySelectorAll('.nw')].every(n => n.getClientRects().length === 1) })));
    ok(rl.length && rl.every(r => r.ok), tag + ' range labels never split inside a time (' + rl.length + ' labels, e.g. "' + (rl[0] || {}).t + '")');
    await p.getByRole('button', { name: 'Next month' }).click(); for (let i = 0; i < 3; i++) await p.locator('.cal button:not(.past):not(.sel)').nth(8).click();
    await p.waitForTimeout(300); const s1 = await st();
    if (s1.over) { ok(s1.more && s1.shown && /more day/.test(s1.t), tag + ' 8 days cue: ' + s1.t); await p.locator('.swipehint').scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/orgcue-' + vw + (dark ? 'd' : '') + '.png' });
      await p.evaluate(() => { const g = document.querySelector('.agridwrap'); g.scrollLeft = g.scrollWidth; }); await p.waitForTimeout(200);
      const s2 = await st(); ok(!s2.more && /back/.test(s2.t), tag + ' at end: no fade, "' + s2.t + '"');
    } else ok(!s1.more && !s1.shown, tag + ' 8 days fit → no cue');
    if (vw === 390) ok(s1.over, tag + ' 8 days overflow at 390 (cue exercised)');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, tag + ' no page h-scroll ' + sw);
    ok(!errs.length, tag + ' no errors ' + errs.join('|')); await c.close();
  }
  await b.close(); console.log(fail ? 'SCROLLCUE FAIL' : 'SCROLLCUE PASS'); process.exit(fail ? 1 : 0);
})();
