// W203: copy buttons on the clock, the daylight saving checker, the Korean calculator and Host Kit when the browser refuses the clipboard (browsers inside chat apps).
// Usage: node meet/chatcopy.playwright.js [siteBase] [shotDir]   (beacons are answered here, nothing reaches the server)
const { chromium } = require('playwright'), B = process.argv[2] || 'http://localhost:8765/', S = process.argv[3];
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const PAGES = [
  ['clock', 'meet/clock/#c=Asia/Seoul,Europe/London', '#share', /clock\/#c=Asia\/Seoul,Europe\/London/, /Copied ✓/],
  ['dst link', 'meet/dst/', '#cpl', /^https?:\/\/.+\/meet\/dst\/#/, /Copied ✓/],
  ['dst dates', 'meet/dst/', '#cpd', /\nCheck: https?:\/\//, /Copied ✓/],
  ['korea', 'meet/korea-time/', '#cp', /^한국: .+\n.+: .+/, /복사했어요 ✓/],
  ['host', 'host/#all', '[data-a=cpclean]', /\n- .+/, /Copied/]];
(async () => {
  const b = await chromium.launch();
  // Five pages at a time: more made clicks time out when the whole suite runs.
  for (const w of [390, 1000]) for (const mode of ['oldcommand', 'blocked']) {
    await Promise.all(PAGES.map(async ([n, path, btn, want, said]) => {
      const tag = w + ' ' + mode + ' ' + n + ': ', c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000);
      const errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' }));
      await p.addInitScript(m => {
        window.got = null; Object.defineProperty(navigator, 'clipboard', { value: m === 'blocked' ? { writeText: () => Promise.reject(new Error('denied')) } : undefined });
        if (m === 'blocked') document.execCommand = () => false;
        addEventListener('copy', e => { window.got = e.clipboardData.getData('text/plain'); });
      }, mode);
      try {
        await p.goto(B + path);
        if (n === 'host') await p.click('[data-a=demo]');
        await p.click(btn);
        if (mode === 'oldcommand') {
          await p.waitForFunction(() => window.got, null, { timeout: 3000 }).catch(() => {});
          const got = await p.evaluate(() => window.got) || ''; ok(want.test(got), tag + 'really copied ' + JSON.stringify(got.slice(0, 50)));
          await p.waitForFunction(s => new RegExp(s).test(document.body.innerText), said.source, { timeout: 1500 }).then(() => ok(true, tag + 'says so'), () => ok(false, tag + 'says so'));
          ok(await p.locator('.mancopy').count() === 0, tag + 'no text field left');
        } else {
          await p.waitForSelector('.mancopy', { timeout: 3000 }).catch(() => {});
          const r = await p.evaluate(() => { const t = document.querySelector('.mancopy'); if (!t) return null; const q = t.getBoundingClientRect(); return { v: t.value, sel: t.selectionEnd - t.selectionStart, on: document.activeElement === t, seen: q.top >= 0 && q.bottom <= innerHeight, wide: document.documentElement.scrollWidth > innerWidth }; });
          ok(r && want.test(r.v) && r.on && r.sel === r.v.length, tag + 'the text is shown, selected'); ok(r && r.seen && !r.wide, tag + 'in view, no sideways overflow');
          ok(!said.test(await p.innerText(btn + ' >> xpath=..')), tag + 'does not claim success');
          if (S) await p.screenshot({ path: S + '/chatcopy-' + n.replace(' ', '') + '-' + w + '.png' });
          await p.click(btn); await p.waitForTimeout(150); ok(await p.locator('.mancopy').count() === 1, tag + 'pressed again: still one field');
          await p.click('.mancopy'); ok(await p.locator('.mancopy').count() === 1, tag + 'pressing the text keeps it');
          await p.click('h1'); ok(await p.locator('.mancopy').count() === 0, tag + 'pressing elsewhere takes it away');
        }
      } catch (e) { ok(false, tag + e.message.split('\n')[0]); }
      ok(!errs.length, tag + 'no page errors ' + errs.join(' | ')); await c.close();
    }));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
