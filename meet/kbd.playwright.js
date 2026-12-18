// Keyboard path for the guest city search (12-18 QA): ArrowDown/Up move the highlight (aria-selected + aria-activedescendant),
// Enter adds the HIGHLIGHTED city (before: only the first result, arrows did nothing), Escape closes the list. Pre-fix LIVE = FAIL.
// Usage: node meet/kbd.playwright.js [meetUrl]   (no API calls; works vs LIVE /meet/)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/'; let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(); const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: 1000, height: 900 }, userAgent: 'Mozilla/5.0 HSQA' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base); const gin = p.locator('input[aria-label="Add guest time zone"]'); await gin.waitFor();
  await gin.fill('san'); await p.waitForTimeout(150);
  const opts = await p.$$eval('#gres li[role=option]', l => l.map(e => e.querySelector('b').textContent));
  ok(opts.length >= 2, 'search "san" lists ≥2 options: ' + opts.slice(0, 4).join(', '));
  ok(await gin.getAttribute('aria-expanded') === 'true' && await gin.getAttribute('role') === 'combobox', 'input is an expanded combobox');
  await gin.press('ArrowDown'); await p.waitForTimeout(80);
  const st = await p.evaluate(() => { const s = document.querySelector('#gres li[aria-selected=true]'); return { sel: s && s.querySelector('b').textContent, ad: document.querySelector('input[aria-label="Add guest time zone"]').getAttribute('aria-activedescendant'), id: s && s.id }; });
  ok(st.sel === opts[1] && st.ad === st.id, 'ArrowDown highlights 2nd option + activedescendant ' + JSON.stringify(st));
  await gin.press('Enter'); await p.waitForTimeout(150);
  const chips = await p.$$eval('.chipb.on', l => l.map(e => e.textContent));
  ok(chips.some(t => t.includes(opts[1])) && !chips.some(t => t.includes(opts[0])), 'Enter adds the highlighted city (' + opts[1] + '): ' + chips.join(' | '));
  ok(await gin.inputValue() === '' && await gin.getAttribute('aria-expanded') === 'false', 'input cleared + collapsed after add');
  await gin.fill('tok'); await p.waitForTimeout(100); await gin.press('Escape'); await p.waitForTimeout(80);
  ok(!(await p.isVisible('#gres')), 'Escape closes the list');
  await gin.fill('par'); await p.waitForTimeout(100); await gin.press('ArrowUp'); await p.waitForTimeout(50);
  const wrap = await p.evaluate(() => { const l = [...document.querySelectorAll('#gres li[role=option]')]; return l.findIndex(e => e.getAttribute('aria-selected') === 'true') === l.length - 1; });
  ok(wrap, 'ArrowUp from first wraps to last');
  ok(!errs.length, 'no page errors ' + errs.join('; '));
  await b.close(); process.exit(fail);
})();
