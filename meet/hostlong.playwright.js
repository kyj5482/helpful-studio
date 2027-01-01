// H22 /host/: a month of bookings. Before, the copy buttons stood under 30 cleanings (2,300 px down on a phone), typed bookings were in typing order, and the plan could not be printed by itself.
// Usage: node meet/hostlong.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const plus = (s, n) => new Date(Date.parse(s + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), books = [];
for (const [u, off, len] of [[1, 2, 3], [2, 3, 4], [3, 1, 5], [4, 4, 3]]) { let s = plus('2027-03-08', off); for (let i = 0; i < 10; i++) { const e = plus(s, len + i % 3 - 1); books.push({ u, s, e, src: 'hand' }); s = plus(e, i % 2); } }
const W0 = { units: [['Beach Loft', 2, 4, 'Ana'], ['Oak Barn', 1, 2, 'Ben'], ['Harbor House', 4, 8, 'Ana'], ['Garden Studio', 1, 2, 'Ben']].map(([name, beds, guests, cl], i) => ({ id: i + 1, name, beds, guests, cl })), books: books.reverse(), tools: ['turn', 'clean'], tpl: {}, extra: [], done: {}, fixes: [], n: 10 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = [], reqs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.method() + ' ' + r.url() + (r.postData() || '')));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-11T20:00:00Z') }); // Thursday noon in Los Angeles
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; }, JSON.stringify(W0));
  const seen = s => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, s);
  const typed = () => p.$$eval('#k-turn [data-a=edb]', L => L.map(e => e.dataset.u + ' ' + e.dataset.v)), sorted = L => L.every((x, i) => !i || L[i - 1] <= x);
  await p.goto(B + 'host/#turn'); await p.waitForSelector('#k-turn'); await p.screenshot({ path: `${S}/hostlong-${w}.png` });
  ok(await seen('#k-turn [data-a=cpturn][data-v="c:ana"]') && await seen('#k-turn [data-a=cpturn][data-v="c:ben"]'), T + 'both copy buttons are on the first screen');
  const H = await p.$$eval('#k-turn h3', L => L.map(e => e.textContent)); ok(H[0] === 'This week' && H[1] === 'Next week' && H[2] === 'Mon, Mar 22 to Sun, Mar 28' && H[5] === 'Add bookings', T + 'one heading per calendar week: ' + H.join(' | '));
  const wk = await p.$$eval('#k-turn h3 + ul', L => L.map(e => [...e.children].map(x => x.querySelector('strong').textContent))); ok(wk.length === 5 && wk.flat().length === 30 && wk[0].join() === 'Fri, Mar 12,Sat, Mar 13,Sun, Mar 14,Sun, Mar 14' && wk[1][0] === 'Mon, Mar 15', T + 'all 30 cleanings, each in its week: ' + wk.map(x => x.length));
  let L = await typed(); ok(L.length === 10 && L.every(x => x.startsWith('1 ')) && sorted(L), T + 'typed bookings: one rental, in date order: ' + L[0]);
  ok(/Typed bookings of Beach Loft, 10 of 40/.test(await p.innerText('#k-turn')), T + 'says that 30 more are saved');
  if (await p.locator('[data-a=tobook]').count()) { await p.click('[data-a=tobook]'); ok(await seen('#adb') && await p.evaluate(() => document.activeElement.id === 'adb' && (r => document.elementFromPoint(r.left + 8, r.top + 8).id === 'adb')(document.querySelector('#adb').getBoundingClientRect())), T + 'one tap to the bookings, heading not under the menu'); } else ok(false, T + 'a button leads to the bookings');
  await p.click('#k-turn [data-a=pu][data-v="2"]'); L = await typed(); ok(L.length === 10 && L.every(x => x.startsWith('2 ')) && sorted(L), T + 'another rental shows its own bookings');
  await p.fill('#bs', '2027-03-09'); await p.fill('#be', '2027-03-11'); await p.click('[data-a=addb]'); L = await typed(); ok(L[0] === '2 2027-03-09 2027-03-11', T + 'a new booking stands at its date: ' + L[0]);
  if (await p.locator('[data-a=prturn]').count()) {
    await p.evaluate(() => { window.print = () => { window.printed = (window.printed || 0) + 1; }; }); await p.click('[data-a=prturn]'); await p.waitForFunction(() => window.printed); await p.emulateMedia({ media: 'print' }); await p.screenshot({ path: `${S}/hostlong-print-${w}.png`, fullPage: true });
    const t = await p.innerText('body'); ok(/^Turnover plan/.test(t.trim()) && (t.match(/checkout 11 AM/g) || []).length === 31 && /Harbor House · .*· Ana/.test(t) && /Apr 10/.test(t) && !/Copy|Add bookings|Helpful/.test(t), T + 'paper: the plan only, every cleaning with its cleaner');
    await p.evaluate(() => dispatchEvent(new Event('afterprint'))); await p.emulateMedia({ media: 'screen' }); ok(await p.locator('main').isVisible() && await p.innerText('#paper') === '' && /Host Kit/.test(await p.title()), T + 'after printing the page is as before');
  } else ok(false, T + 'the plan can be printed');
  // Few bookings: nothing is grouped or hidden.
  await p.evaluate(() => { S.books = S.books.filter(b => b.s < '2027-03-13'); save(); draw(); }); ok(await p.locator('#k-turn h3:has-text("week")').count() === 0 && (await typed()).length === await p.evaluate(() => S.books.length), T + 'a short plan stays one list with all typed bookings');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(reqs.every(r => r.startsWith('GET ')) && !reqs.some(r => /Ana|Barn/i.test(r)), T + 'nothing typed leaves the browser'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
