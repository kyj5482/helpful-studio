// W53: a slow tap (finger rests for a second) or a tap that slips a little must still mark a time cell, on the organizer's grid and the guest's grid. Scrolling must still mark nothing.
// Before: a touch longer than 0.6 s, or one that slid 8 px or more, was dropped without a word; on a resize grip a slipping tap did nothing either.
// Uses the real clock (a frozen page clock would hide the 0.6 s limit). Usage: node meet/slowtap.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'slowtap00001', D = devices['iPhone 13'];
const day0 = Math.floor(Date.now() / 864e5) + 9, sl = [0, 1, 2].flatMap(d => [16, 17, 18, 19, 20, 21, 22].map(h => new Date((day0 + d) * 864e5 + h * 36e5).toISOString()));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const run = async who => {
    const c = await b.newContext({ ...D, userAgent: D.userAgent + ' HSQA', timezoneId: 'America/Los_Angeles' }), p = await c.newPage(); p.setDefaultTimeout(6000);
    try {
      p.on('pageerror', e => ok(false, `${who} page error ${e.message}`));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.waitForSelector('.agrid .ac[data-k]');
      const org = who === 'organizer', sel = org ? '.agrid .ac[data-k]' : '.slot', cls = org ? 'on' : 'mine';
      if (org) await p.locator('button:has-text("Clear")').last().click();
      else { await p.evaluate(([ID, sl]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Planning call', slots: sl, duration: 60, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: {} } })), [ID, sl]); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector(sel); }
      await p.waitForTimeout(300);
      const cdp = await c.newCDPSession(p), send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
      const marked = () => p.locator(`${sel}.${cls}`).count(), cell = p.locator(sel).nth(org ? 12 : 4), on = () => cell.evaluate((e, k) => e.classList.contains(k), cls);
      const mid = async (l = cell) => { await cell.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(80); const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
      const touch = async (at, { hold = 60, dx = 0, dy = 0, steps = 4 } = {}) => { await send('touchStart', [at]); await p.waitForTimeout(hold); for (let i = 1; (dx || dy) && i <= steps; i++) { await send('touchMove', [[at[0] + dx * i / steps, at[1] + dy * i / steps]]); await p.waitForTimeout(16); } await send('touchEnd', []); await p.waitForTimeout(120); };
      for (const [name, o] of [['quick tap', {}], ['0.9 s tap', { hold: 900 }], ['1.5 s tap', { hold: 1500 }], ['tap that slips 11 px down', { dy: 11 }], ['tap that slips 11 px sideways', { dx: 11 }], ['0.9 s tap that slips 10 px', { hold: 900, dx: 7, dy: 7 }]])
        for (const want of [true, false]) { const was = await on(); if (was === want) { await touch(await mid()); } await touch(await mid(), o); ok(await on() === want, `${who}: ${name} ${want ? 'marks' : 'unmarks'} the cell`); }
      if (await on()) await touch(await mid());
      const n0 = await marked();
      for (const [name, o] of [['swipe up', { dy: -160, steps: 10 }], ['short swipe (30 px)', { dy: -30 }], ['swipe after resting 0.9 s', { hold: 900, dy: -160, steps: 10 }], ['sideways swipe', { dx: -120, steps: 8 }]]) { await touch(await mid(), o); ok(await marked() === n0, `${who}: ${name} marks nothing`); }
      { const [x, y] = await mid(); await send('touchStart', [[x, y]]); await send('touchStart', [[x, y], [x, y + 90]]); await p.waitForTimeout(60); await send('touchEnd', []); await p.waitForTimeout(300); ok(await marked() === n0, `${who}: two fingers mark nothing`); }
      if (org) { // the grip lies over the cell's edge: a slipping tap there is a tap too, a drag still resizes
        for (const e of ['top', 'bot']) { if (!await on()) await touch(await mid()); await touch(await mid(cell.locator('.rh.' + e)), { dx: 11 }); ok(!await on(), `${who}: tap that slips 11 px on the ${e} grip unmarks the cell`); }
        if (!await on()) await touch(await mid()); await touch(await mid(cell.locator('.rh.bot')), { dy: 60, steps: 10 }); const n = await marked(); ok(await on() && n > n0 + 1, `${who}: dragging the grip still makes the block longer (${n - n0} cells)`);
        const g = await mid(cell); await touch(g); }
      if (S) await p.screenshot({ path: `${S}/slowtap-${who}.png` });
    } catch (e) { ok(false, who + ' stopped: ' + e.message.split('\n')[0]); }
    await c.close();
  };
  await Promise.all(['organizer', 'guest'].map(run)); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
