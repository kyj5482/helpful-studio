// W52: world clock, ordinary (held) presses and keyboard use while the list redraws itself.
// Before: the list was rebuilt every 15 s and when a name box lost focus, so a button being pressed (or focused with the keyboard) was thrown away and nothing happened.
// Usage: node meet/clockpress.playwright.js [siteBase] [shotDir]   (no API calls needed)
const { chromium } = require('playwright');
const U = (process.argv[2] || 'http://localhost:8765/') + 'meet/clock/', S = process.argv[3];
const HASH = '#c=America/Los_Angeles,Asia/Seoul,Europe/London,America/New_York';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const ua = await (async () => { const p = await b.newPage(), u = await p.evaluate(() => navigator.userAgent); await p.close(); return u + ' HSQA'; })();
  const run = async (w, name, fn) => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, userAgent: ua }), p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => ok(false, `${w} ${name}: page error ${e.message}`));
    try {
      await p.clock.install({ time: new Date('2027-01-08T17:00:50Z') }); await p.goto(U + HASH); await p.waitForSelector('#list .nm'); await p.clock.runFor(50);
      const row = t => p.locator('#list .row', { hasText: t }), rows = () => p.locator('#list .row').count();
      const press = async (l, during) => { await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await during(); await p.mouse.up(); await p.clock.runFor(500); };
      const focus = () => p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').slice(0, 60));
      await fn({ p, row, rows, press, focus, tick: () => p.clock.runFor(16000), hold: () => p.clock.runFor(300), say: (v, m) => ok(v, `${w} ${m}`) });
    } catch (e) { ok(false, `${w} ${name} stopped: ${e.message.split('\n')[0]}`); }
    await c.close();
  };
  const cases = {
    async refresh({ row, rows, press, tick, say, p }) {
      await press(row('London').locator('.rm'), tick); say(await rows() === 3 && !(await row('London').count()), '✕ held while the minute changes: the city is removed');
      await press(row('Seoul').locator('.nm'), async () => { await p.clock.runFor(61000); }); say(await p.locator('#list .nmi').count() === 1, '+ Name held while the minute changes: the name box opens');
    },
    async edit({ p, row, rows, press, hold, say }) {
      await row('Seoul').locator('.nm').click(); await p.clock.runFor(50); await p.keyboard.type('Mina');
      if (S) await p.screenshot({ path: `${S}/clockpress-${await p.evaluate(() => innerWidth)}-edit.png` });
      await press(row('New York').locator('.rm'), hold); say(await rows() === 3 && !(await row('New York').count()), 'while a name is typed, ✕ on another city works'); say(await row('Mina').count() === 1, 'and the typed name is kept');
      await row('Mina').locator('.nm').click(); await p.clock.runFor(50); await press(row('London').locator('.nm'), hold); await p.clock.runFor(50); await p.keyboard.type('Tom'); await p.keyboard.press('Enter'); await p.clock.runFor(50);
      say(await row('Tom · London').count() === 1 && await row('Mina · Seoul').count() === 1, 'from one name box straight to the next: both names kept');
      if (S) await p.screenshot({ path: `${S}/clockpress-${await p.evaluate(() => innerWidth)}-names.png` });
    },
    async keys({ p, row, rows, focus, say }) {
      await row('London').locator('.rm').focus(); await p.clock.runFor(61000); say(await focus() === 'Remove London', `keyboard place survives the refresh (${await focus()})`);
      say(/10:01|9:0[12]/.test(await row('Los Angeles').locator('.time').textContent()), 'the time still moves on by itself');
      await p.keyboard.press('Enter'); await p.clock.runFor(50); say(await rows() === 3 && /^Remove /.test(await focus()), `after removing a city the place is the next ✕ (${await focus()})`);
      await row('Seoul').locator('.nm').focus(); await p.keyboard.press('Enter'); await p.clock.runFor(50); await p.keyboard.type('Mina'); await p.keyboard.press('Tab'); await p.clock.runFor(50);
      say(await row('Mina').count() === 1 && /^(Remove|Edit|Add) ?/.test(await focus()), `Tab out of a name box keeps the place (${await focus()})`);
      await row('Mina').locator('.nm').focus(); await p.keyboard.press('Enter'); await p.clock.runFor(50); await p.keyboard.press('Enter'); await p.clock.runFor(50); say(/^Edit the name for Seoul/.test(await focus()), `Enter in a name box returns to its button (${await focus()})`);
      const chip = p.locator('#cvz button', { hasText: 'Seoul' }); await chip.focus(); await p.keyboard.press('Enter'); await p.clock.runFor(50); say(await focus() === 'Seoul' && await chip.getAttribute('aria-pressed') === 'true', `choosing a city in the converter keeps the place (${await focus()})`);
    }
  };
  const jobs = [390, 1000].flatMap(w => Object.entries(cases).map(([n, f]) => () => run(w, n, f)));
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
