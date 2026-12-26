// W102: a browser that hides or cannot tell the time zone. 'Etc/Unknown' or no zone at all: the poll, the clock and the daylight saving checker must still draw (as UTC).
// A masked zone (UTC, Reykjavik) is not called the reader's own without a word: a line under it says how to pick the real one, and goes once they do.
// Before: an empty poll page, a clock without cities; masked zones showed foreign hours as 'auto-detected'.
// Usage: node meet/hiddenzone.playwright.js [siteBase] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const B = (process.argv[2] || 'http://localhost:8765/').replace(/\/*$/, '/'), S = process.argv[3], ID = 'hiddenzone01';
const d0 = Math.floor(Date.now() / 864e5) + 9, sl = [0, 1].flatMap(d => [16, 17, 18].map(h => new Date((d0 + d) * 864e5 + h * 36e5).toISOString()));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  // [shown as, zone the browser runs in, value it reports instead, is the note due?]
  const run = async ([n, zone, fake, note], w) => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, userAgent: 'Mozilla/5.0 HSQA', timezoneId: zone }), p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000);
    const N = `${w} px ${n}`; let errs = []; p.on('pageerror', e => errs.push(e.message)); const clean = m => { ok(!errs.length, `${N}: ${m}: no page error ${errs.join()}`); errs = []; };
    if (fake) await p.addInitScript(f => { const o = Intl.DateTimeFormat.prototype.resolvedOptions; Intl.DateTimeFormat.prototype.resolvedOptions = function () { const r = o.call(this); r.timeZone = f === 'none' ? undefined : f; return r; }; }, fake);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const seen = (s, m) => p.waitForSelector(s, { timeout: 6000 }).then(() => ok(true, `${N}: ${m}`), () => ok(false, `${N}: ${m}`)), hint = p.locator('.tzhid');
    try {
      await p.goto(B + 'meet/'); await seen('.agrid .ac[data-k]', 'new poll page draws'); clean('new poll');
      ok(await hint.isVisible() === note, `${N}: new poll: note ${note ? 'shown' : 'not shown'}`);
      await p.evaluate(([ID, sl]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Planning call', slots: sl, duration: 60, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: {} } })), [ID, sl]);
      await p.goto('about:blank'); await p.goto(B + 'meet/#/p/' + ID); await seen('.slot[data-s]', 'poll draws for a guest'); clean('poll');
      ok(await hint.isVisible() === note, `${N}: poll: note ${note ? 'shown' : 'not shown'}`);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${N}: no sideways overflow`);
      if (S && note) await p.screenshot({ timeout: 30000, path: `${S}/hiddenzone-${n.replace(/\W/g, '')}-${w}.png` });
      if (note && await p.locator('.tzbtn').count()) {
        const t0 = await p.locator('.slot').first().innerText(); await p.locator('.tzbtn').click(); await p.getByLabel('Search time zones').fill('chicago'); await p.locator('#zres li').first().click();
        ok(/Chicago/.test(await p.locator('.tzbtn b').innerText()) && !(await hint.isVisible()) && await p.locator('.slot').first().innerText() !== t0, `${N}: after picking Chicago the times follow and the note is gone`);
        await p.locator('.slot').first().click(); await p.getByPlaceholder(/name/i).first().fill('Ana'); await p.locator('button.big', { hasText: 'Save' }).first().click();
        await p.waitForFunction(ID => JSON.parse(localStorage.getItem('meetMock'))[ID].votes.Ana?.length === 1, ID, { timeout: 5000 }).then(() => ok(true, `${N}: the answer is saved`), () => ok(false, `${N}: the answer is saved`));
      }
      await p.goto(B + 'meet/clock/'); await seen('.row', 'clock lists its cities'); clean('clock');
      await p.goto(B + 'meet/dst/'); await p.waitForTimeout(400); ok(/Every Wed at/.test(await p.locator('main').innerText()), `${N}: daylight saving checker answers`); clean('daylight saving checker');
    } catch (e) { ok(false, `${N}: stopped: ` + e.message.split('\n')[0]); }
    await c.close();
  };
  const K = [['unknown', 'UTC', 'Etc/Unknown', true], ['no zone', 'UTC', 'none', true], ['UTC', 'UTC', '', true], ['Reykjavik', 'Atlantic/Reykjavik', '', true], ['Seoul', 'Asia/Seoul', '', false], ['London', 'Europe/London', '', false]];
  await Promise.all([K.slice(0, 3), K.slice(3)].map(async g => { for (const k of g) await run(k, 390); })); await Promise.all([run(K[0], 1000), run(K[3], 1000)]);
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
