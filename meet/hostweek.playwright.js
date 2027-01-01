// H12 /host/: one week of use. The cleaner gets the copied plan (with hours) and the checklist; a repair is added, planned and copied, also at a rental without a free day.
// Usage: node meet/hostweek.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const day = n => new Date(Date.UTC(2027, 2, 12 + n)).toISOString().slice(0, 10);
const cal = L => ({ name: 'listing.ics', mimeType: 'text/calendar', buffer: Buffer.from('BEGIN:VCALENDAR\r\nPRODID:-//Airbnb Inc//Hosting Calendar 1.0//EN\r\n' + L.map(([s, e]) => `BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:${day(s).replace(/-/g, '')}\r\nDTEND;VALUE=DATE:${day(e).replace(/-/g, '')}\r\nSUMMARY:Reserved\r\nEND:VEVENT\r\n`).join('') + 'END:VCALENDAR\r\n') });
// Beach Loft: free on Mar 20 and 21. Oak Barn: a guest leaves and the next one comes every fourth day, for five months.
const beach = cal([[2, 5], [5, 7], [10, 13]]), oak = cal(Array.from({ length: 38 }, (_, i) => [i * 4 - 1, i * 4 + 3]));
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', permissions: ['clipboard-read', 'clipboard-write'], userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-12T20:00:00Z') }); // Fri noon in Los Angeles
  const press = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const txt = async s => (await p.innerText(s)).replace(/\s+/g, ' '), nav = async h => { await press(`#nav a[href="#${h}"]`); await p.waitForSelector(`#nav a[href="#${h}"][aria-current]`); }, shot = n => p.screenshot({ path: `${S}/hostweek-${w}-${n}.png` }), msg = re => p.waitForFunction(r => new RegExp(r).test(document.querySelector('#msg').textContent), re.source, { timeout: 3000 }).then(() => true, () => false);
  // the clipboard of two windows in one browser is shared: take the copied text where the page hands it over
  await p.addInitScript(() => { navigator.clipboard.writeText = async t => { window.__c = t; }; }); const copied = async s => { await p.evaluate(() => { window.__c = ''; }); await press(s); await p.waitForFunction(() => window.__c); return p.evaluate(() => window.__c); };
  await p.goto(B + 'host/'); await p.waitForSelector('#addu'); await press('#addu'); await p.keyboard.type('Beach Loft'); await press('#addu'); await p.keyboard.type('Oak Barn');
  await p.fill('input[data-u="2"][data-f=out]', '10:30'); await p.fill('input[data-u="2"][data-f=in]', '16:00'); await press('#book');
  for (const [i, f, n] of [[0, beach, 3], [1, oak, 38]]) { await p.locator('#k-turn input[type=file]').nth(i).setInputFiles(f); ok(await msg(new RegExp('^' + n + ' bookings read')), T + n + ' bookings read'); }
  let t = await txt('#k-turn'); ok(/Wed, Mar 17 · Beach Loft Same day 11 AM to 3 PM/.test(t), T + 'plan: the hours of a same-day cleaning: ' + t.slice(0, 260)); await shot('plan');
  t = await copied('[data-a=cpturn]'); const L = t.split('\n');
  ok(L.includes('Wed, Mar 17 · Beach Loft · SAME DAY: checkout 11 AM, the next guest arrives at 3 PM'), T + 'cleaner: same day with hours: ' + L.find(x => /Mar 17/.test(x)));
  ok(L.includes('Mon, Mar 15 · Oak Barn · SAME DAY: checkout 10:30 AM, the next guest arrives at 4 PM'), T + 'cleaner: the hours of this rental: ' + L.find(x => /Oak/.test(x)));
  ok(L.includes('Fri, Mar 19 · Beach Loft · checkout 11 AM, next guest Mon, Mar 22'), T + 'cleaner: a day with time: ' + L.find(x => /Mar 19 · Beach/.test(x))); ok(L.some(x => /Mar 25 · Beach Loft · checkout 11 AM, no next booking yet/.test(x)), T + 'cleaner: last stay');
  await nav('clean'); t = await copied('[data-a=cpclean]'); ok(/^Beach Loft\n- Open windows/.test(t) && /- Make 1 bed with/.test(t), T + 'checklist copied');
  await nav('tools'); await press('[data-a=tool][data-v=fix]'); await nav('fix'); ok(!await p.locator('[data-a=cpfix]').count(), T + 'nothing to repair: no copy button'); await p.fill('#fx', 'Shower drips'); await press('[data-a=addf]');
  await press('#k-fix [data-a=pu] >> nth=1'); await p.fill('#fx', 'Loose door handle'); await press('[data-a=addf]'); t = await txt('#k-fix');
  ok(/Shower drips Next day without a booking: Fri, Mar 12/.test(t), T + 'a free day is found: ' + t.slice(0, 200)); ok(/Loose door handle No free day in the next 120 days\. Between guests: Mon, Mar 15, 10:30 AM to 4 PM/.test(t), T + 'no free day: the next hours between guests: ' + t.slice(60, 360)); await shot('fix');
  t = await copied('[data-a=cpfix]'); ok(t === 'Repairs\nBeach Loft · Shower drips · free on Fri, Mar 12\nOak Barn · Loose door handle · Mon, Mar 15, 10:30 AM to 4 PM, between guests', T + 'repairs copied: ' + t);
  // Monday after the cleaning: the past plan is gone, the gap moves on
  await p.clock.setSystemTime(new Date('2027-03-16T17:00:00Z')); await p.evaluate(() => dispatchEvent(new Event('focus'))); t = await txt('#k-fix'); ok(/Between guests: Fri, Mar 19, 10:30 AM/.test(t) && /Shower drips Next day without a booking: Sat, Mar 20/.test(t), T + 'four days later: both dates moved on: ' + t.slice(60, 360));
  await press('[data-a=delf]'); ok(!/Shower/.test(await txt('#k-fix')), T + 'repair done'); await nav('today'); ok(/1 open repair/.test(await txt('#home')), T + 'Today counts the one left'); await shot('today');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
