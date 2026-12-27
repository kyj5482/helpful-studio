// W117: Korean/Japanese/Chinese typing. Enter (or an arrow) that only finishes a word being composed must not pick a city or leave half a word behind; the next Enter picks.
// Usage: node meet/ime.playwright.js [siteBase] [shotDir]   (real composition events through the browser's own input protocol; no server polls)
const { chromium } = require('playwright');
(async () => {
  const B = process.argv[2] || 'http://localhost:8765/', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 HSQA';
  await Promise.all([[1000, 900], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ locale: 'ko-KR', timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh }, userAgent: UA });
    await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const run = async (n, path, prep, sel, state) => { const p = await c.newPage(); p.setDefaultTimeout(10000); const t = vw + 'px ' + n + ': '; try {
      await p.goto(B + path); await prep(p); await p.click(sel); const d = await c.newCDPSession(p), s0 = await state(p);
      const key = async composing => { const k = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: composing ? 229 : 13 }; await d.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...k }); if (composing) await d.send('Input.insertText', { text: '서울' }); await d.send('Input.dispatchKeyEvent', { type: 'keyUp', ...k }); };
      for (const x of ['ㅅ', '서', '서우', '서울']) await d.send('Input.imeSetComposition', { text: x, selectionStart: x.length, selectionEnd: x.length });
      await p.waitForFunction(s => document.querySelector(s).value === '서울', sel); ok(!/Seoul/.test(s0), t + 'Seoul is not there at the start');
      await key(true); await p.waitForTimeout(150); const v = await p.locator(sel).inputValue().catch(() => '(box closed)'); ok(await state(p) === s0 && v === '서울', t + 'Enter that finishes the word picks nothing, the word stays (' + v + ')');
      await p.screenshot({ path: out + '/ime-' + n.replace(/\W+/g, '-') + '-' + vw + '.png' });
      if (await state(p) === s0) await key(false); await p.waitForTimeout(150); const left = await p.locator(sel).inputValue().catch(() => ''); ok(/Seoul/.test(await state(p)) && !left, t + 'the next Enter picks Seoul and empties the box (' + left + ')');
    } catch (e) { ok(false, t + e.message.split('\n')[0]); } await p.close(); };
    const txt = s => p => p.locator(s).allInnerTexts().then(a => a.join('|')), none = async () => {};
    await run('guest picker', 'meet/', none, 'input[aria-label="Add guest time zone"]', txt('.chipb.on'));
    await run('own zone picker', 'meet/', p => p.click('.tzbtn'), 'input[aria-label="Search time zones"]', txt('.tzbtn'));
    await run('clock', 'meet/clock/#c=America/Los_Angeles,Europe/London', none, '#q', txt('#list'));
    await run('daylight saving page', 'meet/dst/#c=America/Los_Angeles,Europe/London', none, '#q', txt('#zs'));
    await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
