// H23 /host/: the plan of ONE cleaner or ONE named month can be copied and printed. Before, the copy buttons always gave the next 30 days and the paper always had every cleaner.
// Usage: node meet/hostsome.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const k = (u, s, e) => ({ u, s, e, src: 'hand' });
const books = [k(1, '2027-03-10', '2027-03-14'), k(2, '2027-03-11', '2027-03-15'), k(3, '2027-03-28', '2027-04-02'), k(1, '2027-03-30', '2027-04-06'), k(2, '2027-04-05', '2027-04-09'), k(3, '2027-04-12', '2027-04-16'), k(1, '2027-04-16', '2027-04-20'), k(1, '2027-04-20', '2027-04-24'), k(2, '2027-04-20', '2027-04-28'), k(3, '2027-04-25', '2027-04-30'), k(1, '2027-04-29', '2027-05-03')];
const W0 = { units: [['Beach Loft', 2, 4, 'Ana'], ['Oak <b>Barn</b>', 1, 2, 'Ben'], ['Harbor House', 4, 8, 'Ana']].map(([name, beds, guests, cl], i) => ({ id: i + 1, name, beds, guests, cl })), books, tools: ['turn', 'clean'], tpl: {}, extra: [], done: {}, fixes: [], n: 10 };
(async () => { await Promise.all([390, 1000].map(async w => { const T = w + ' ', b = await chromium.launch(); try { // one browser per width: windows of one browser share the clipboard
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = [], reqs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.method() + ' ' + r.url() + (r.postData() || '')));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-11T20:00:00Z') }); // Thursday noon in Los Angeles
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; window.print = () => { window.printed = (window.printed || 0) + 1; }; window.texts = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.texts.push(t); } } }); }, JSON.stringify(W0));
  await p.goto(B + 'host/'); await p.waitForSelector('#aq');
  const ask = async q => { await p.fill('#aq', q); await p.click('[data-a=ask]'); await p.waitForFunction(q => { const x = document.querySelector('#log .qa'); return x?.querySelector('strong').textContent === q && !/One moment/.test(x.textContent); }, q); };
  const first = '#log .qa:first-child ', copied = async () => { const n = await p.evaluate(() => texts.length); await p.click(first + '[data-a=cpsome]'); await p.waitForFunction(n => texts.length > n, n); return p.evaluate(() => texts.at(-1)); };
  const paper = async shot => { const n = await p.evaluate(() => window.printed || 0); await p.click(first + '[data-a=prsome]'); await p.waitForFunction(n => window.printed > n, n); await p.emulateMedia({ media: 'print' }); if (shot) await p.screenshot({ path: `${S}/hostsome-print-${w}.png`, fullPage: true }); const t = (await p.innerText('body')).trim(); await p.evaluate(() => dispatchEvent(new Event('afterprint'))); await p.emulateMedia({ media: 'screen' }); return t; };
  await ask('What does Ana clean in April?');
  if (!await p.locator(first + '[data-a=cpsome]').count()) { ok(false, T + 'the answer about April can be copied and printed'); return; }
  await p.screenshot({ path: `${S}/hostsome-${w}.png` });
  ok(await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }, first + '[data-a=cpsome]'), T + 'the buttons are on the screen with the answer');
  const before = await p.evaluate(() => JSON.stringify([S.sent, S.by])), t = await copied(), L = t.split('\n');
  ok(L[0] === 'Cleanings for Ana, Thu, Apr 1 to Fri, Apr 30' && L.length === 7 && !/Barn|Mar|May 3 · /.test(t), T + 'one cleaner, one month: ' + L[0] + ' | ' + (L.length - 1));
  ok(L[1].startsWith('Fri, Apr 2 · Harbor House · checkout 11 AM') && /Apr 20 · Beach Loft · SAME DAY/.test(t), T + 'with hours and same-day changes: ' + L[1]);
  ok(await p.evaluate(() => JSON.stringify([S.sent, S.by])) === before, T + 'not counted as the plan the cleaner was sent');
  const a = await paper(true); ok(/^Cleanings for Ana/.test(a) && /Apr 1 to Fri, Apr 30 · 6 cleanings/.test(a) && (a.match(/checkout 11 AM/g) || []).length === 6 && !/Barn|Copy|Ask/.test(a), T + 'paper: only Ana, only April');
  ok(await p.locator('main').isVisible() && await p.innerText('#paper') === '' && /Host Kit/.test(await p.title()), T + 'after printing the page is as before');
  await ask('Who cleans in April?'); const all = await copied(); ok(all.startsWith('Cleanings, Thu, Apr 1') && all.split('\n').length === 9 && /Oak <b>Barn<\/b> .* · Ben/.test(all) && /Harbor House .* · Ana/.test(all), T + 'everyone in April, each line with its cleaner');
  const P = await paper(); ok(/Oak <b>Barn<\/b>/.test(P) && /8 cleanings/.test(P), T + 'a rental name is text on paper, never markup'); ok(/Mon, Apr 5 to Sun, Apr 11/i.test(P), T + 'a long list has a heading per week');
  // A booking added after the answer is in the copy: the cleaner gets what is true now.
  await p.evaluate(() => { S.books.push({ u: 2, s: '2027-04-10', e: '2027-04-13', src: 'hand' }); save(); }); ok(/Tue, Apr 13 · Oak/.test(await copied()), T + 'copied as the plan is now');
  await ask('Who cleans on Aug 3?'); ok(!await p.locator(first + '[data-a=cpsome]').count(), T + 'no cleaning, no button');
  await ask('Who cleans on Sunday?'); ok((await copied()).startsWith('Cleanings, Sun, Mar 14\n'), T + 'one day is one date');
  await p.click('#nav [href="#turn"]'); const hint = async () => /Who cleans next month/.test(await p.innerText('#k-turn')), few = await hint(); await p.evaluate(() => { for (let i = 16; i < 26; i += 2) S.books.push({ u: 1, s: '2027-03-' + i, e: '2027-03-' + (i + 2), src: 'hand' }); save(); draw(); });
  ok(!few && await hint(), T + 'a long turnover plan says where to get one month, a short one does not'); await p.screenshot({ path: `${S}/hostsome-turn-${w}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(reqs.every(r => r.startsWith('GET ')) && !reqs.some(r => /Ana|Barn/i.test(r)), T + 'nothing typed leaves the browser'); ok(!errs.length, T + 'no errors ' + errs.join(' | '));
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } finally { await b.close(); } })); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
