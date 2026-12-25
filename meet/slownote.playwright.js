// The note box on /feedback/ on a slow, stalled or missing network (API mocked, nothing is stored): node meet/slownote.playwright.js [siteBase] [shotdir]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', SHOT = process.argv[3] || require('os').tmpdir();
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, userAgent: 'Mozilla/5.0 Chrome/140 HSQA' });
    const p = await c.newPage(), tag = ` (${w})`; await p.clock.install();
    let mode = 'hold', held = []; const sent = [];
    await p.route('**/api/note', r => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H }); sent.push(JSON.parse(r.request().postData()).text); if (mode === 'off') return r.abort('internetdisconnected'); if (mode === 'ok') return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: H }); held.push(r); });
    const free = () => held.shift().fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: H }).catch(() => {});
    const status = () => p.textContent('#nstatus'), val = () => p.inputValue('#nt');
    const settled = () => p.waitForFunction(() => !document.getElementById('nsend').disabled, null, { timeout: 5000 }).then(() => true, () => false);
    const arrived = async n => { for (let i = 0; i < 50 && sent.length < n; i++) await new Promise(r => setTimeout(r, 100)); };
    await p.goto(BASE + 'feedback/', { waitUntil: 'load' });
    // 1. words typed while the note is on its way are not thrown away
    await p.fill('#nt', 'Please add Busan'); await p.click('#nsend'); await arrived(1);
    ok(await p.textContent('#nsend') === 'Sending…', 'says it is working' + tag);
    await p.fill('#nt', 'Please add Busan and Jeju'); await free(); await settled();
    ok(await val() === 'Please add Busan and Jeju', 'words typed during Sending… are kept: "' + await val() + '"' + tag);
    ok(/sent/i.test(await status()) && /not sent yet/i.test(await status()), 'says which part was sent: ' + await status() + tag);
    await p.screenshot({ path: `${SHOT}/slownote-typed-${w}.png` });
    // 2. a server that never answers: the button comes back, the old message is gone meanwhile
    await p.fill('#nt', 'Second note'); await p.click('#nsend'); await arrived(2);
    ok((await status()).trim() === '', 'no old message next to Sending…: "' + await status() + '"' + tag);
    await p.clock.runFor(21000);
    ok(await settled(), 'stalled server: the button works again after 20 s' + tag);
    ok(/too long/i.test(await status()) && await val() === 'Second note', 'the reason is shown, the text is kept: ' + await status() + tag);
    await p.screenshot({ path: `${SHOT}/slownote-stalled-${w}.png` });
    // 3. no network: plain words, not the browser's own error
    mode = 'off'; if (await p.isDisabled('#nsend')) { await p.reload(); await p.fill('#nt', 'Second note'); }
    await p.click('#nsend'); await settled();
    ok(/reach the server|connection/i.test(await status()) && !/failed to fetch/i.test(await status()), 'offline: ' + await status() + tag);
    ok(await val() === 'Second note', 'offline: text kept' + tag);
    // 4. and then it goes through
    mode = 'ok'; await p.click('#nsend'); await p.waitForSelector('#nstatus.ok', { timeout: 5000 }).catch(() => {});
    ok(/Thank you/.test(await status()) && await val() === '', 'a retry is sent and clears the box' + tag);
    await c.close();
  }));
  await b.close(); console.log(fail ? `SLOWNOTE FAIL (${fail})` : 'SLOWNOTE PASS'); process.exit(fail ? 1 : 0);
})();
