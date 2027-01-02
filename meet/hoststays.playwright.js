// H24 /host/: Guest times with 20 stays. Before, the page ended with 'Showing the next 15 of 20 stays': the last five could not be opened there, and one rental's guests were spread over five phone screens.
// Usage: node meet/hoststays.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const C = [['Asia/Seoul', 'Seoul'], ['Europe/London', 'London'], ['America/New_York', 'New York']], day = n => new Date(Date.UTC(2027, 2, 10 + n, 12)).toISOString().slice(0, 10), books = [];
for (let u = 1; u <= 4; u++) for (let k = 0; k < 5; k++) books.push({ u, s: day(u % 3 + k * 6), e: day(4 + u % 3 + k * 6), src: 'hand', ...(k % 2 ? {} : { g: C[(u + k) % 3][0], gn: C[(u + k) % 3][1] }) });
const W0 = { units: ['Beach Loft', 'Oak Barn', 'Harbor House', 'Pine Cabin', 'Empty Nest'].map((name, i) => ({ id: i + 1, name, beds: 1, guests: 2, z: 'America/Los_Angeles', zn: 'Los Angeles' })), books, tools: ['turn', 'zone'], tpl: {}, extra: [], done: {}, fixes: [], n: 10 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = [], reqs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.method() + ' ' + r.url() + (r.postData() || '')));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-11T20:00:00Z') }); // Thursday noon in Los Angeles
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; }, JSON.stringify(W0));
  const press = async s => { await p.locator(s).scrollIntoViewIfNeeded(); const r = await p.locator(s).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); };
  const rows = () => p.$$eval('#k-zone [data-a=openc]', L => L.map(e => e.dataset.u + ' ' + e.dataset.v)), txt = () => p.innerText('#k-zone');
  await p.goto(B + 'host/#zone'); await p.waitForFunction(() => /Now .* in /.test(document.querySelector('#k-zone')?.textContent || '')); await p.screenshot({ path: `${S}/hoststays-${w}.png`, fullPage: true });
  let L = await rows(); ok(L.length === 15 && /15 of 20 shown/.test(await txt()), T + 'the next 15 of 20 stays first: ' + L.length);
  const H = await p.$$eval('#k-zone h3', L => L.map(e => e.textContent)); ok(H[0] === 'This week' && H[1] === 'Next week' && H[2] === 'Mon, Mar 22 to Sun, Mar 28', T + 'one heading per week: ' + H.join(' | '));
  ok(/^This week\s+Harbor House · Wed, Mar 10/m.test(await txt()), T + 'a stay that began yesterday stands in this week');
  if (await p.locator('[data-a=mz]').count()) {
    await press('[data-a=mz]'); L = await rows(); ok(L.length === 20 && new Set(L).size === 20 && !await p.locator('[data-a=mz]').count(), T + 'one tap shows all 20, each once');
    ok(await p.evaluate(() => document.activeElement === document.querySelectorAll('#k-zone [data-a=openc]')[15]), T + 'the keyboard goes on at the first new stay');
  } else ok(false, T + 'the other five stays can be reached');
  if (await p.locator('[data-a=pz]').count()) {
    await press('[data-a=pz][data-v="2"]'); L = await rows(); ok(L.length === 5 && L.every(x => x.startsWith('2 ')), T + 'one rental: only its five stays'); ok(await p.evaluate(() => scrollY + document.querySelector('#k-zone').getBoundingClientRect().height) < (w === 390 ? 1700 : 1500), T + 'and the page is short'); await p.screenshot({ path: `${S}/hoststays-one-${w}.png` });
    const last = L[4].slice(2); await press(`#k-zone [data-a=openc][data-v="${last}"]`);
    await p.fill('#cq', 'madrid'); await press('#cr button >> nth=0'); ok(await p.evaluate(v => S.books.find(b => b.u === 2 && b.s + ' ' + b.e === v).gn, last) === 'Madrid' && (await rows()).length === 5, T + 'a city for the last stay is saved, still one rental');
    await press('[data-a=pz][data-v="5"]'); ok(/No stays at Empty Nest yet/.test(await txt()), T + 'a rental without stays says so');
    await press('[data-a=pz][data-v="0"]'); ok((await rows()).length === 15, T + 'All rentals again');
    await press('[data-a=pz][data-v="2"]'); await p.evaluate(() => { S.units = S.units.filter(u => u.id !== 2); S.books = S.books.filter(b => b.u !== 2); save(); draw(); }); ok((await rows()).length === 15 && await p.getAttribute('[data-a=pz][data-v="0"]', 'aria-pressed') === 'true', T + 'the chosen rental was removed: back to all');
  } else ok(false, T + 'one rental can be chosen');
  // Few stays: one plain list, no extra controls.
  await p.evaluate(() => { S.books = S.books.slice(0, 5); save(); draw(); }); ok((await rows()).length === 5 && !await p.locator('#k-zone h3, [data-a=pz], [data-a=mz]').count(), T + 'five stays stay one plain list');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(reqs.every(r => r.startsWith('GET ')) && !reqs.some(r => /Barn|Nest|madrid/i.test(r)), T + 'nothing typed leaves the browser'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
