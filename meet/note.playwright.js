// E5 anonymous note box on /feedback/ (API mocked — nothing is stored): node meet/note.playwright.js [siteBase] [shotdir]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', SHOT = process.argv[3] || require('os').tmpdir();
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, scheme] of [[390, 'light'], [1000, 'dark']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 844 }, colorScheme: scheme })).newPage();
    const bad = []; p.on('console', m => { if (/Content.Security.Policy|Refused/i.test(m.text())) bad.push(m.text().slice(0, 120)); }); p.on('pageerror', e => bad.push(e.message));
    const sent = []; await p.route('**/api/note', r => { sent.push(JSON.parse(r.request().postData())); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: { 'Access-Control-Allow-Origin': '*' } }); });
    await p.goto(BASE + 'feedback/?from=clock', { waitUntil: 'networkidle' });
    const tag = ` (${w} ${scheme})`;
    ok(await p.isVisible('textarea#nt') && await p.getAttribute('textarea#nt', 'maxlength') === '280', 'textarea visible, maxlength 280' + tag);
    ok(await p.isVisible('text=published in our public GitHub repo'), 'public-repo notice visible' + tag);
    ok(await p.$eval('input[name=website]', e => e.getBoundingClientRect().right <= 0), 'honeypot off-screen' + tag);
    // W184: dark like every other page; the hint must not promise that names are removed (cleanNote cannot spot them).
    const lum = await p.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).reduce((a, b) => a + +b, 0)); ok(scheme === 'dark' ? lum < 150 : lum > 600, 'page colours follow the device' + tag);
    ok(/phone numbers are removed automatically; names are not/.test(await p.textContent('#nthint')), 'says what is removed and that names are not' + tag);
    await p.click('#nsend'); ok(/few words/.test(await p.textContent('#nstatus')) && sent.length === 0, 'empty submit -> inline error, nothing sent' + tag);
    await p.fill('#nt', 'Please add Busan to the clock'); ok((await p.textContent('#ncount')) === '29 / 280', 'live counter' + tag);
    await p.click('#nsend'); await p.waitForSelector('#nstatus.ok', { timeout: 5000 }).catch(() => {});
    ok(sent.length === 1 && sent[0].page === 'clock' && sent[0].text === 'Please add Busan to the clock' && sent[0].website === '', 'sends {page:clock,text,empty honeypot}' + tag);
    ok(/Thank you/.test(await p.textContent('#nstatus')) && (await p.inputValue('#nt')) === '', 'thank-you shown, box cleared' + tag);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll' + tag);
    const bh = await p.$eval('#nsend', e => e.getBoundingClientRect().height); ok(bh >= 44, 'send button ≥44px tall' + tag);
    ok(bad.length === 0, 'no CSP violations/errors ' + bad.join(' | ') + tag);
    await p.screenshot({ path: `${SHOT}/note-${w}-${scheme}.png`, fullPage: true });
    if (w === 390) {
      await p.unroute('**/api/note'); await p.route('**/api/note', r => r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"The note box is full for today — please try again tomorrow"}', headers: { 'Access-Control-Allow-Origin': '*' } }));
      await p.fill('#nt', 'again'); await p.click('#nsend'); await p.waitForSelector('#nstatus.bad', { timeout: 5000 }).catch(() => {});
      ok(/full for today/.test(await p.textContent('#nstatus')) && (await p.inputValue('#nt')) === 'again', 'server error shown, text kept');
    }
  }
  const p = await b.newPage(); await p.goto(BASE + 'meet/', { waitUntil: 'domcontentloaded' });
  ok(await p.locator('footer a[href="../feedback/?from=meet"]').count() === 1, '/meet/ footer links the note box');
  await p.goto(BASE + 'meet/clock/', { waitUntil: 'domcontentloaded' });
  ok(await p.locator('a[href="../../feedback/?from=clock"]').count() === 1, 'clock links the note box');
  // W184: a note from these pages arrives with its page, with an example that fits, so host notes can be told apart.
  for (const [u, from, want] of [['host/', 'host', /Host Kit/], ['meet/dst/', 'dst', /clock change/], ['meet/korea-time/', 'ko', /도시/]]) {
    await p.goto(BASE + u, { waitUntil: 'load' }); const l = p.locator(`a[href$="feedback/?from=${from}"]`).first(); ok(await l.count() === 1 && await p.locator('a[href$="feedback/"]').count() === 0, u + ' links the note box with its name');
    if (!await l.count()) continue;
    const sent = []; await p.route('**/api/note', r => { sent.push(JSON.parse(r.request().postData())); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: { 'Access-Control-Allow-Origin': '*' } }); });
    await p.goto(BASE + 'feedback/?from=' + from, { waitUntil: 'load' }); ok(want.test(await p.getAttribute('#nt', 'placeholder')), from + ': fitting example');
    await p.fill('#nt', 'hello there'); await p.click('#nsend'); await p.waitForSelector('#nstatus.ok', { timeout: 5000 }).catch(() => {}); ok(sent.length === 1 && sent[0].page === from, from + ': sent with its page'); await p.unroute('**/api/note');
  }
  await b.close(); console.log(fail ? `NOTE FAIL (${fail})` : 'NOTE PASS'); process.exit(fail ? 1 : 0);
})();
