// W74: an unsent note on /feedback/ survives a reload, in this tab only; it goes when sent or erased. Pre-fix LIVE = FAIL: the text was lost.
// Usage: node meet/notedraft.playwright.js [siteBase] [shotdir]   (API mocked, nothing is stored)
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', SHOT = process.argv[3] || require('os').tmpdir();
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, TXT = 'Please add Busan\nand "Jeju" <b>too</b>';
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const tag = ` (${w})`, c = await b.newContext({ viewport: { width: w, height: 844 }, userAgent: 'Mozilla/5.0 Chrome/140 HSQA' });
    try {
      const p = await c.newPage(), errs = []; p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push(e.message));
      let mode = 'ok', held = null; const sent = [];
      await c.route('**/api/note', r => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H }); sent.push(JSON.parse(r.request().postData()).text); if (mode === 'off') return r.abort('internetdisconnected'); if (mode === 'hold') { held = r; return; } return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: H }); });
      const val = () => p.inputValue('#nt'), status = () => p.textContent('#nstatus'), reload = () => p.reload({ waitUntil: 'load' });
      await p.goto(BASE + 'feedback/', { waitUntil: 'load' }); await reload();
      ok(await val() === '' && await status() === '', 'nothing typed: a reload shows no message' + tag);
      await p.fill('#nt', TXT); await reload();
      ok(await val() === TXT, 'the note survives a reload: ' + JSON.stringify(await val()) + tag);
      ok(/unsent note is still here/.test(await status()), 'the page says so: ' + await status() + tag);
      ok(await p.textContent('#ncount') === TXT.length + ' / 280', 'the counter fits: ' + await p.textContent('#ncount') + tag);
      ok(sent.length === 0, 'nothing was sent' + tag);
      await p.screenshot({ path: `${SHOT}/notedraft-${w}.png` });
      const q = await c.newPage(); await q.goto(BASE + 'feedback/', { waitUntil: 'load' }); ok(await q.inputValue('#nt') === '', 'another tab does not get it' + tag); await q.close();
      await p.fill('#nt', ''); await reload(); ok(await val() === '' && await status() === '', 'erased: stays erased' + tag);
      mode = 'off'; await p.fill('#nt', 'Offline note'); await p.click('#nsend'); await p.waitForSelector('#nstatus.bad'); await reload();
      ok(await val() === 'Offline note' && /unsent/.test(await status()), 'a failed send survives a reload: ' + await status() + tag);
      mode = 'hold'; await p.click('#nsend'); for (let i = 0; i < 50 && !held; i++) await new Promise(r => setTimeout(r, 100)); await reload();
      ok(await val() === 'Offline note' && /may have been sent/.test(await status()), 'reloaded while sending, claims neither: ' + await status() + tag);
      mode = 'ok'; await p.click('#nsend'); await p.waitForFunction(() => /Thank you/.test(document.getElementById('nstatus').textContent)); await reload();
      ok(await val() === '' && await status() === '', 'sent: gone after a reload' + tag);
      ok(!errs.length, 'no page errors ' + errs.join('; ') + tag);
    } catch (e) { ok(false, e.message.split('\n')[0] + tag); }
    await c.close();
  }));
  await b.close(); console.log(fail ? `NOTEDRAFT FAIL (${fail})` : 'NOTEDRAFT PASS'); process.exit(fail ? 1 : 0);
})();
