// W56: on a poll page (guest and organizer) the time zone picker must stay open while someone steps through zones, as it does when creating a poll.
// Before: every ◀ ▶ press or map tap closed it, so 'then tap a city' was impossible, and a second tap on the same spot landed on the time grid and changed an answer without a word. An organizer's picker also closed when a new answer came in on returning to the tab.
// Usage: node meet/guestzone.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'guestzone001', D = devices['iPhone 13'];
const day0 = Math.floor(Date.now() / 864e5) + 9, sl = [0, 1, 2].flatMap(d => [16, 17, 18, 19, 20, 21, 22].map(h => new Date((day0 + d) * 864e5 + h * 36e5).toISOString()));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const run = async (w, org) => {
    const touch = w < 1000, n = `${w} px ${org ? 'organizer' : 'guest'}`;
    const c = await b.newContext({ ...(touch ? D : {}), viewport: { width: w, height: touch ? 664 : 900 }, userAgent: (touch ? D.userAgent : 'Mozilla/5.0') + ' HSQA', timezoneId: 'America/Los_Angeles' }), p = await c.newPage(); p.setDefaultTimeout(15000);
    try {
      p.on('pageerror', e => ok(false, `${n}: page error ${e.message}`));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.waitForSelector('.agrid .ac[data-k]');
      await p.evaluate(([ID, sl]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Planning call', slots: sl, duration: 60, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: {} } })), [ID, sl]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (org ? '?o=goodkey123456789' : '')); await p.waitForSelector('.slot');
      const hit = l => touch ? l.tap() : l.click(), wait = () => p.waitForTimeout(180);
      await hit(p.locator('.slot').nth(1)); await hit(p.locator('.slot').nth(8)); await wait();
      const zone = () => p.locator('.tzbtn b').first().innerText(), open = () => p.locator('.tzpanel').count(), mine = () => p.locator('.slot.mine').evaluateAll(l => l.map(e => e.dataset.s).join());
      const m0 = await mine(), t0 = await p.locator('.slot').first().innerText();
      await hit(p.locator('.tzbtn').first()); await wait();
      const later = p.locator('.tzpanel button:has-text("Later zone")'); if (w !== 390 || org) await later.evaluate(e => e.scrollIntoView({ block: 'center' })); await wait(); // 390 guest: no scrolling, there the time grid slid under the thumb
      // three presses on one spot, as a thumb does it
      const r = await later.boundingBox(), at = [r.x + r.width / 2, r.y + r.height / 2], seen = [], kept = [];
      for (let i = 0; i < 3; i++) { await (touch ? p.touchscreen.tap(...at) : p.mouse.click(...at)); await wait(); seen.push(await zone()); kept.push(await mine() === m0); }
      ok(seen.join() === 'Denver,Chicago,New York', `${n}: three presses on 'Later zone' move three zones (${seen.join(' > ')})`);
      ok(await open() === 1, `${n}: the picker stays open`); ok(m0 && kept.every(Boolean), `${n}: the marked times are untouched after each press`);
      ok(await p.locator('.slot').first().innerText() !== t0, `${n}: the time grid follows the zone`);
      ok(await p.evaluate(() => /Later zone/.test(document.activeElement.textContent) && document.activeElement.tagName === 'BUTTON'), `${n}: focus stays on 'Later zone'`);
      if (S) await p.screenshot({ timeout: 30000, path: `${S}/guestzone-${w}${org ? '-org' : ''}.png` });
      if (await open()) {
        const g = await p.locator('.band').nth(9 + 12).boundingBox(); await (touch ? p.touchscreen.tap(g.x + g.width / 2, g.y + 40) : p.mouse.click(g.x + g.width / 2, g.y + 40)); await wait();
        const chip = p.locator('.tzpanel .chipb:not(.on)').first(); ok(await chip.count() === 1, `${n}: after a map tap the cities of that column are there to tap`);
        if (await chip.count()) { const name = (await chip.innerText()).replace(/ \(UTC.*/, ''); await hit(chip); await wait(); ok(await zone() === name, `${n}: then tapping a city picks it (${name})`); }
        // an organizer coming back to the tab gets new answers, which redraws the poll
        if (org) { await p.evaluate(([ID, s]) => { const m = JSON.parse(localStorage.getItem('meetMock')); m[ID].votes.Mina = [s]; localStorage.setItem('meetMock', JSON.stringify(m)); document.dispatchEvent(new Event('visibilitychange')); }, [ID, sl[1]]);
          await p.waitForFunction(() => /1 person has/.test(document.querySelector('.pinfo')?.textContent), null, { timeout: 4000 }); ok(await open() === 1, `${n}: the picker stays open when a new answer comes in`); }
        const inp = p.getByLabel('Search time zones'); await hit(inp); await inp.fill('barcel');
        await hit(p.locator('#zres li').first()); await wait(); ok(/Barcelona/.test(await zone()) && await open() === 0, `${n}: a city from the search list is picked and the picker closes (${await zone()})`);
        ok(await mine() === m0, `${n}: the marked times are still untouched`);
      }
    } catch (e) { ok(false, `${n}: stopped: ` + e.message.split('\n')[0]); }
    await c.close();
  };
  await Promise.all([run(320, false), run(390, false), run(390, true), run(1000, false)]);
  await b.close(); process.exit(bad ? 1 : 0);
})();
