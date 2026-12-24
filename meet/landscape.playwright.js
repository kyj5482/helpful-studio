// W51: a phone held sideways, and a real (not instant) press on the floating 'Create poll' button.
// Before: button:active replaced the pill's centring transform, so it jumped 118 px while pressed and a press on its left half created nothing; sideways, a guest's first screen showed no time at all.
// Usage: node meet/landscape.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'landscape001';
const sl = [12, 13, 14].flatMap(d => [16, 17, 18, 19, 20].map(h => `2027-01-${d}T${h}:00:00.000Z`));
const T = new Date('2027-01-08T17:00:00Z');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const open = async (w, h, touch) => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => ok(false, `${w}x${h} page error ${e.message}`)); await p.clock.setFixedTime(T);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.goto(U); await p.waitForSelector('#hours h2'); return p;
  };
  const press = async ([w, h, touch, at]) => {
    const n = `${w}x${h} press at ${at * 100}%`, p = await open(w, h, touch);
    try {
      await p.locator('#hours h2').evaluate(e => e.scrollIntoView()); await p.waitForSelector('.fcta.show'); await p.waitForTimeout(300);
      const x0 = await p.locator('.fcta').boundingBox(); if (S && at === .3) await p.screenshot({ path: `${S}/landscape-${w}-create.png` });
      await p.mouse.move(x0.x + x0.width * at, x0.y + x0.height / 2); await p.mouse.down(); await p.waitForTimeout(400);
      const x1 = await p.locator('.fcta').boundingBox(); await p.mouse.up();
      const made = await p.waitForFunction(() => /#\/p\//.test(location.hash), null, { timeout: 4000 }).then(() => true, () => false);
      ok(Math.abs(x1.x - x0.x) < 6, `${n}: the button stays in place (moved ${Math.round(x1.x - x0.x)} px)`); ok(made, n + ': the poll is created');
    } catch (e) { ok(false, n + ' stopped: ' + e.message.split('\n')[0]); }
    await p.context().close();
  };
  const guest = async ([w, h]) => {
    const n = `${w}x${h} guest`, side = w > h, p = await open(w, h, true);
    try {
      await p.evaluate(([ID, sl]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Quarterly planning call', slots: sl, duration: 60, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: { Mina: [sl[0]] } } })), [ID, sl]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.bar input'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const bar = document.querySelector('.bar').getBoundingClientRect(), s = document.querySelector('.slot').getBoundingClientRect(), i = document.querySelector('.bar input').getBoundingClientRect(), v = [...document.querySelectorAll('.bar button')].find(e => e.offsetWidth).getBoundingClientRect(); return { bar: Math.round(innerHeight - bar.top), seen: Math.round(bar.top - s.bottom), tap: Math.min(i.height, v.height), wide: document.documentElement.scrollWidth - innerWidth }; });
      if (S) await p.screenshot({ path: `${S}/landscape-${w}-guest.png` });
      if (side) { ok(r.seen >= 0, `${n}: the first times are on the first screen (${r.seen} px above the bar)`); ok(r.bar <= 60, `${n}: the bar takes ${r.bar} px`); }
      ok(r.tap >= 44 && r.wide <= 0, `${n}: name box and Save are ${r.tap} px high, no sideways overflow`);
      await p.locator('.tzbtn').tap(); await p.waitForSelector('.tzpanel'); await p.waitForTimeout(200);
      ok(await p.evaluate(() => { const a = document.querySelector('.tzpanel').getBoundingClientRect(), c = document.querySelector('.tzpanel').closest('.card').getBoundingClientRect(); return a.width > c.width * .8 && a.right <= c.right && document.documentElement.scrollWidth <= innerWidth; }), n + ': the open zone picker uses the whole card');
      if (S) await p.screenshot({ path: `${S}/landscape-${w}-zone.png` });
      await p.locator('.tzbtn').tap(); await p.locator('.slot').nth(1).tap(); await p.locator('.bar input').fill('Tom'); await p.locator('.bar button:visible', { hasText: 'Save' }).tap();
      ok(await p.waitForFunction(() => /Saved/.test(document.querySelector('.bar').textContent), null, { timeout: 4000 }).then(() => true, () => false), n + ': the answer is saved');
    } catch (e) { ok(false, n + ' stopped: ' + e.message.split('\n')[0]); }
    await p.context().close();
  };
  // Two at a time: enough to finish in a few seconds without starving the other tests.
  const jobs = [...[[390, 740, true], [844, 390, true], [1000, 800, false]].flatMap(v => [.1, .3, .5, .9].map(at => () => press([...v, at]))), ...[[844, 390], [667, 375], [390, 740]].map(v => () => guest(v))];
  await Promise.all([0, 1].map(async () => { while (jobs.length) await jobs.shift()(); }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
