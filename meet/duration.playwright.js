// Duration label: a 75-min poll must read "1 hr 15 min" (same as the stepper) in the poll header and the final-time card.
// Usage: node meet/duration.playwright.js [baseUrl] [shotDir]   (mock API via config override; never writes to the live API)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const [vw, vh] of [[1000, 1100], [390, 844]]) {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh } }); const p = await c.newPage();
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base); await p.click('text=+ Seoul');
    const longer = p.getByRole('button', { name: 'Longer by 15 minutes' });
    const val = async () => (await p.textContent('.stval')).trim();
    for (let i = 0; i < 8 && (await val()) !== '1 hr 15 min'; i++) await longer.click();
    ok((await val()) === '1 hr 15 min', vw + ' stepper shows 1 hr 15 min');
    await p.click('text=Create poll →'); await p.waitForSelector('.card h2');
    const hl = p.locator('.card .hint', { hasText: / (person has|people have) replied$/ }).first(); await hl.waitFor(); const hint = await hl.textContent();
    ok(/^1 hr 15 min · /.test(hint.trim()) && !/75 min/.test(hint), vw + ' poll header: "' + hint.trim().slice(0, 40) + '"');
    await p.screenshot({ path: out + '/duration-poll-' + vw + '.png' });
    // organizer: vote one slot, then pick it as the final time
    const slot = await p.$('[data-s]'); if (slot) { await slot.click(); await p.fill('input[placeholder="Your name"]', 'Ana'); const sv = await p.$('text=/^Save /'); if (sv) { await sv.click(); await p.waitForTimeout(400); } }
    const pick = await p.$('text=Pick this time');
    if (pick) { await pick.click(); await p.waitForSelector('.card.final'); await p.waitForTimeout(900); const f = await p.textContent('.card.final p');
      // 12-13 distribution: after 'Pick this time' the final card must be on screen (phone: it was ~900px above the tapped button, off screen)
      const ft = await p.$eval('.card.final', e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), innerHeight]; }); ok(ft[0] >= -2 && ft[0] < ft[1] / 2, vw + ' final card scrolled into view after Pick (top ' + ft[0] + 'px)');
      const bw = await p.$$eval('.card.final .calrow > *', es => es.map(e => Math.round(e.getBoundingClientRect().width))); ok(bw.length === 3 && Math.max(...bw) - Math.min(...bw) <= 2, vw + ' final card buttons equal width (copy + .ics + Google) ' + JSON.stringify(bw));
      // 12-13 product: share card no longer sits above the final card — collapsed <details> below it, guest link still reachable
      const od = await p.evaluate(() => { const d = document.querySelector('details.orgdone'), f = document.querySelector('.card.final'); return { has: !!d, closed: d && !d.open, below: !!(d && f && (f.compareDocumentPosition(d) & 4)), readyH2: [...document.querySelectorAll('h2')].some(h => /Your poll is ready/.test(h.textContent)) }; });
      ok(od.has && od.closed && od.below && !od.readyH2, vw + ' after Pick: share card collapsed below final card ' + JSON.stringify(od));
      await p.click('details.orgdone summary'); ok(await p.isVisible('details.orgdone >> text=Copy guest link') && await p.isVisible('details.orgdone .delpoll summary'), vw + ' collapsed card opens: guest link + delete still there');
      ok(/\(1 hr 15 min\)/.test(f) && !/75 min/.test(f), vw + ' final card: "' + f.trim().slice(0, 60) + '"');
      await p.screenshot({ path: out + '/duration-final-' + vw + '.png', fullPage: true });
      // calendar exports carry everyone's local times + the poll link (12-11 distribution: viral loop + attendees can re-check)
      const g = await p.getAttribute('.calbtn', 'href'); ok(/&details=[^&]*Poll%3A%20http[^&]*%23%2Fp%2F/.test(g), vw + ' Google Calendar details has poll link');
      const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Download .ics')]); const ics = require('fs').readFileSync(await dl.path(), 'utf8');
      ok(/^DESCRIPTION:.*Los Angeles/m.test(ics) && /^URL:http.*#\/p\//m.test(ics) && ics.split('\r\n').every(l => Buffer.byteLength(l) <= 75), vw + ' .ics has DESCRIPTION + URL, lines folded ≤75');
      const zh = await p.textContent('.card.final .hint'); const rows = await p.$$eval('.card.final .zl li', ls => ls.map(l => l.textContent)); ok(/^(For everyone else|In other zones):/.test(zh) && rows.length >= 1 && !rows.some(r => /Los Angeles/.test(r)), vw + ' final hint: other-zone rows, own zone (LA) skipped ' + JSON.stringify(rows.slice(0, 2)));
      ok(rows.some(r => /Seoul/.test(r)) && !rows.some(r => /Kolkata|Tokyo/.test(r)), vw + ' final zones = organizer guest cities (Seoul), not generic fallback ' + JSON.stringify(rows));
    } else ok(false, vw + ' Pick this time button found');
    const ow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); ok(!ow, vw + ' no horizontal overflow');
    ok(!errs.length, vw + ' no page errors ' + errs.join('; '));
    await c.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
