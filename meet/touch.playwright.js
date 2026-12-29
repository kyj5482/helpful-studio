// Touch regression for the organizer availability grid (real touch events via CDP, iPhone-sized).
// Checks: tap toggles a selected single cell OFF and an empty cell ON; tapping near a block edge still toggles;
// dragging a block's bottom grip by finger extends it; a vertical finger swipe over cells changes nothing.
// Usage: node meet/touch.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:8765/meet/index.html', OUT = process.argv[3] || '.';
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices['iPhone 13'], userAgent: devices['iPhone 13'].userAgent + ' HSQA', timezoneId: 'America/Los_Angeles' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
  await p.goto(URL); await p.waitForSelector('.agrid .ac[data-k]');
  const cdp = await c.newCDPSession(p); let fails = 0;
  const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
  { const t0 = await p.$eval('.autosel', e => e.textContent); ok(/Reset to 9a/.test(t0) && !/everyone/.test(t0), 'no-guest auto button is honest (no "everyone"): ' + t0);
    await p.click('button:has-text("+ London")'); await p.waitForTimeout(300); const t1 = await p.$eval('.autosel', e => e.textContent); ok(/everyone/.test(t1), 'auto button relabels after a guest is added: ' + t1);
    await p.reload(); await p.waitForSelector('.agrid .ac[data-k]'); }
  const touch = async (pts) => { // pts: [[x,y],...] first = start, last = end
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
    for (const [x, y] of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await p.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(80); };
  { const tz = await p.$eval('.tzbtn', e => { const s = e.querySelector('small'), b = e.querySelector('b'); const sr = s.getBoundingClientRect(), br = b.getBoundingClientRect(); return { lines: Math.round(sr.height / parseFloat(getComputedStyle(s).lineHeight || 16)), below: sr.top >= br.bottom - 1, txt: s.textContent }; });
    ok(tz.below && tz.lines <= 1 && !/·\s*$/.test(tz.txt), 'your-time-zone card: abbr · UTC · time on one line under the city (no dangling ·) ' + JSON.stringify(tz)); }
  { const bd = await p.$eval('.tzbtn', e => { const b = e.querySelector('b'), g = e.querySelector('.badge'); if (!g) return null; const br = b.getBoundingClientRect(), gr = g.getBoundingClientRect(); return { same: Math.abs((gr.top + gr.bottom) / 2 - (br.top + br.bottom) / 2) < 8, name: e.textContent.includes('auto-detected') }; });
    ok(bd && bd.same && bd.name, 'your-time-zone card: auto-detected badge stays on the city line at 390 (Los Angeles), full text kept for screen readers ' + JSON.stringify(bd)); }
  const isOn = k => p.$eval(`.ac[data-k="${k}"]`, e => e.classList.contains('on'));
  const box = async k => { await p.locator(`.ac[data-k="${k}"]`).scrollIntoViewIfNeeded(); return p.locator(`.ac[data-k="${k}"]`).boundingBox(); };
  await p.locator('button:has-text("Clear")').last().click();
  const keys = await p.$$eval('.agrid .ac[data-k]', a => a.map(e => e.dataset.k)); const d0 = keys[0].split('|')[0];
  const col = keys.filter(k => k.startsWith(d0 + '|')); const mid = Math.floor(col.length / 2);
  // 1) tap empty cell centre -> ON (single-cell block)
  let bb = await box(col[mid]); await touch([[bb.x + bb.width / 2, bb.y + bb.height / 2]]);
  ok(await isOn(col[mid]), 'tap empty cell centre turns it on');
  // 2) tap same single-cell block centre again -> OFF (grips must not swallow the tap)
  bb = await box(col[mid]); await touch([[bb.x + bb.width / 2, bb.y + bb.height / 2]]);
  ok(!(await isOn(col[mid])), 'tap selected single cell centre turns it off');
  // 3) build a 3-cell block, tap the top cell 30% down (near the top grip) -> toggles
  for (const i of [mid, mid + 1, mid + 2]) { bb = await box(col[i]); await touch([[bb.x + bb.width / 2, bb.y + bb.height / 2]]); }
  ok((await isOn(col[mid])) && (await isOn(col[mid + 2])), '3 taps build a 3-cell block');
  bb = await box(col[mid]); await touch([[bb.x + bb.width * 0.25, bb.y + bb.height * 0.35]]);
  ok(!(await isOn(col[mid])), 'tap block top cell off-centre (near grip) toggles it off');
  bb = await box(col[mid]); await touch([[bb.x + bb.width / 2, bb.y + bb.height / 2]]); // back on
  // 4) drag the bottom grip down two rows by finger -> block extends to mid+4
  const g = await p.locator(`.ac[data-k="${col[mid + 2]}"] .rh.bot`).boundingBox(); const tgt = await box(col[mid + 4]);
  const gx = g.x + g.width / 2, gy = g.y + g.height / 2; const steps = [];
  for (let i = 0; i <= 8; i++) steps.push([gx, gy + (tgt.y + tgt.height / 2 - gy) * i / 8]);
  await touch(steps); await p.screenshot({ path: OUT + '/touch-grip.png' });
  ok(await isOn(col[mid + 4]), 'finger drag on bottom grip extends the block 2 rows');
  // 5) vertical swipe across unselected cells -> no change
  const before = await p.$$eval('.ac.on', a => a.length); const s = await box(col[1]);
  const sw = []; for (let i = 0; i <= 8; i++) sw.push([s.x + s.width / 2, s.y + s.height / 2 + i * 25]);
  await touch(sw); ok((await p.$$eval('.ac.on', a => a.length)) === before, 'vertical finger swipe over cells selects nothing');
  const gh = await p.$eval('.ghelp', e => e.textContent).catch(() => '');
  ok(/^Tap a time/.test(gh) && !/mouse|Click|Teams/i.test(gh), 'organizer grid hint is touch-only wording: ' + gh.slice(0, 50));
  const sm = await p.evaluate(() => document.body.innerText.match(/\d+ time options? selected across [^\n]*/)?.[0] || '');
  ok(!sm || !/\(s\)/.test(sm), 'selection summary pluralizes days: ' + sm);
  { // guest-time labels inside narrow 'fit' cells (≤5 days at phone width) must not be clipped: one guest per line
    await p.goto(URL.split('#')[0] + '?ref=clock#/?tz=America/Los_Angeles&g=Europe/London&g=Asia/Seoul&g=Asia/Kolkata'); await p.waitForTimeout(400); await p.reload(); await p.waitForSelector('.agrid.fit .ac[data-k]');
    const cl = await p.$$eval('.agrid.fit .ac[data-k]', a => { let bad = 0, n = 0, eg = ''; for (const c of a) { const cr = c.getBoundingClientRect(); for (const i of c.querySelectorAll('.gp')) { n++; const rg = document.createRange(); rg.selectNodeContents(i); const r = rg.getBoundingClientRect(); if (r.left < cr.left - 0.5 || r.right > cr.right + 0.5 || r.bottom > cr.bottom + 0.5) { bad++; eg = eg || i.textContent + ' ' + Math.round(r.width) + '/' + Math.round(cr.width); } } } return { n, bad, eg, txt: a[0]?.textContent }; });
    ok(cl.n > 0 && cl.bad === 0 && /LON .* · SEO .* · KOL /.test(cl.txt), '390 fit grid: guest-time labels stay inside cells, one per line (text keeps \' · \') ' + JSON.stringify(cl));

    // 12-14 15:25: every hour has someone asleep → pre-select only the hours with the fewest asleep (was: whole 6a–11p range) + calm note, and the top grip must not cover the first guest line
    const af = await p.evaluate(() => { const all = document.querySelectorAll('.agrid .ac[data-k]').length, on = document.querySelectorAll('.agrid .ac.on[data-k]').length; const h = document.querySelector('.agrid .rh.top'); let ov = -1; if (h) { const g = h.parentElement.querySelector('.gp'); ov = g ? Math.round(h.getBoundingClientRect().bottom - g.getBoundingClientRect().top) : -1; } const ks = [...document.querySelectorAll('.agrid .ac.on[data-k]')].map(c => c.dataset.k.split('|')[1]).filter((v, i, a) => a.indexOf(v) === i); const er = [...document.querySelectorAll('p.err')].map(e => e.textContent.trim()).filter(Boolean); return { ks, er, all, on, note: !!document.querySelector('.anote'), ov }; });
    ok(af.on > 0 && af.on <= af.all / 2 && af.note && !af.er.length && af.ov <= 0, 'all-night case: small pre-selection, calm .anote (no red .err), top grip clear of labels ' + JSON.stringify(af));
    // 12-15 05:40: the auto-select button must not promise '9a–5p' when it selects other hours (far-apart guests → fewest-asleep hours)
    // W176: in Californian summer time 6 AM there is 10 PM in Seoul, so nobody is asleep and the other label is the right one
    const day = await p.$eval('.agrid .ac[data-k]', e => e.dataset.k.split('|')[0]), summer = /-07/.test(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',timeZoneName:'longOffset'}).formatToParts(new Date(day + 'T20:00:00Z')).find(x=>x.type==='timeZoneName').value);
    const al = await p.$eval('button.autosel', b => b.textContent);
    ok(!/9a/.test(al) && (summer ? /closest hours/ : /fewest asleep/).test(al), 'all-night case: auto-select label matches what it selects (no 9a–5p): ' + al); }
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close(); console.log(fails ? 'TOUCH FAIL' : 'TOUCH PASS'); process.exit(fails ? 1 : 0);
})();
