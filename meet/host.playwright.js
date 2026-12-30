// H1 /host/: Host Kit beta (founder idea 12-29). Calendar files, same-day turnovers, tool picker, copy texts, storage, nothing sent, no overflow.
// Usage: node meet/host.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const ev = (s, e, t) => `BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:${s}\r\nDTEND;VALUE=DATE:${e}\r\nSUMMARY:${t}\r\nEND:VEVENT\r\n`;
const ics = (id, ...x) => ({ name: 'a.ics', mimeType: 'text/calendar', buffer: Buffer.from(`BEGIN:VCALENDAR\r\nPRODID:-//${id}//EN\r\n${x.join('')}END:VCALENDAR\r\n`) });
(async () => { await Promise.all([390, 1000].map(async w => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', permissions: ['clipboard-read', 'clipboard-write'] }), sent = [];
  await c.route('**/api/v?**', r => { sent.push(r.request().url()); r.fulfill({ status: 204, body: '' }); });
  const p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const reqs = []; p.on('request', r => reqs.push(r.method() + ' ' + r.url()));
  await p.clock.install({ time: new Date('2027-01-12T20:00:00Z') });
  const r = await p.goto(B + 'host/'); ok(r.status() === 200, w + ' page 200'); if (r.status() !== 200) { await b.close(); return; }
  const kit = () => p.innerText('#kit'), fits = async m => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways scroll: ' + m);
  const clip = () => p.evaluate(() => navigator.clipboard.readText()), btn = (q, t) => p.click(`${q} button:text-is("${t}")`);
  await p.waitForSelector('#app:not([hidden])'); await p.screenshot({ path: `${S}/host-empty-${w}.png`, fullPage: true });
  // the example fills all tools and is not kept
  await btn('#app', 'Show me an example'); ok(await p.locator('#kit section').count() === 5 && /Same day/.test(await kit()), w + ' example shows 5 tools'); await fits('example');
  await p.screenshot({ path: `${S}/host-example-${w}.png`, fullPage: true }); ok(await p.evaluate(() => localStorage.getItem('hs_host')) === null, w + ' example is not saved'); ok(/Changes here are not saved/.test(await p.innerText('#units')), w + ' example says it is not saved'); await btn('#app', 'Clear the example');
  // two own rentals
  await btn('#app', 'Add a rental'); await p.keyboard.type('Loft <b>A</b>'); await btn('#app', 'Add a rental'); await p.keyboard.type('Studio B'); await p.click('[aria-label="More beds at Studio B"], [aria-label="More beds at Rental 2"]');
  ok(/Loft <b>A<\/b>/.test(await kit()) && /Studio B/.test(await kit()), w + ' names shown as typed');
  const F = i => p.locator('#k-turn input[type=file]').nth(i);
  await F(0).setInputFiles(ics('Airbnb Inc', ev('20270110', '20270115', 'Reserved'), ev('20270115', '20270118', 'Reserved'), ev('20270120', '20270125', 'Airbnb (Not available)'), ev('20270101', '20270105', 'Reserved')));
  await p.waitForFunction(() => /cleanings/.test(document.getElementById('kit').innerText)); let t = await kit();
  ok(/2 cleanings in the next 30 days, 1 same-day/.test(t) && /Fri, Jan 15 · .*Same day/.test(t) && /Mon, Jan 18 .*no next booking yet/.test(t) && !/Jan 25/.test(t), w + ' turnover plan: same day marked, blocked and past days left out');
  await F(0).setInputFiles(ics('Airbnb Inc', ev('20270110', '20270116', 'Reserved'))); await p.waitForFunction(() => /1 cleaning in/.test(document.getElementById('kit').innerText)); ok(/Sat, Jan 16/.test(await kit()) && !/Jan 15/.test(await kit()), w + ' a new file from the same site replaces the old dates');
  await F(0).setInputFiles(ics('Vrbo', ev('20270114', '20270117', 'Reserved - Jane Doe'))); await p.waitForFunction(() => /overlap/.test(document.getElementById('kit').innerText)); ok(!/Jane/.test(await p.innerText('body') + await p.evaluate(() => localStorage.getItem('hs_host'))), w + ' double booking across two sites is flagged, guest name dropped');
  await F(1).setInputFiles(ics('x', ev('20270113', '20270114', 'CLOSED - Not available'))); await p.waitForFunction(() => /3 cleanings/.test(document.getElementById('kit').innerText)); ok(true, w + ' Booking.com style stays are counted');
  await F(1).setInputFiles({ name: 'a.ics', mimeType: 'text/calendar', buffer: Buffer.from('hello') }); await p.waitForSelector('#msg:text("No bookings found")'); ok(/3 cleanings/.test(await kit()), w + ' a wrong file changes nothing');
  await btn('#kit', 'Copy for your cleaner'); await p.waitForSelector('#msg:text-is("Copied")'); ok(/^Cleanings, next 30 days\nThu, Jan 14 · Studio B · no next booking yet\n/.test(await clip()), w + ' cleaner text: ' + JSON.stringify(await clip()));
  // typed booking
  await btn('#k-turn', 'Studio B'); await p.fill('#bs', '2027-01-20'); await p.fill('#be', '2027-01-19'); await btn('#kit', 'Add booking'); ok(/after check-in/.test(await p.innerText('#msg')), w + ' wrong dates are explained'); await p.fill('#be', '2027-01-22'); await btn('#kit', 'Add booking'); ok(/Fri, Jan 22 · Studio B/.test(await kit()), w + ' typed booking');
  // H2: a mistake in a typed booking, dates kept while choosing the rental, linked calendars, cancellations
  await btn('#kit', 'Remove'); ok(!/Jan 22/.test(await kit()) && /3 cleanings/.test(await kit()), w + ' one typed booking can be removed, the rest stays');
  await p.fill('#bs', '2027-01-20'); await p.fill('#be', '2027-01-22'); await btn('#k-turn', 'Loft <b>A</b>'); ok(await p.inputValue('#bs') === '2027-01-20' && await p.inputValue('#be') === '2027-01-22', w + ' typed dates stay when a rental is chosen'); await btn('#k-turn', 'Studio B'); await btn('#kit', 'Add booking'); ok(await p.inputValue('#bs') === '', w + ' the fields are empty after adding');
  await p.fill('#bs', '2027-01-02'); await p.fill('#be', '2027-01-05'); await btn('#kit', 'Add booking'); ok(/already over/.test(await p.innerText('#msg')), w + ' a past stay is refused with a reason'); await p.fill('#bs', ''); await p.fill('#be', '');
  const before = await p.evaluate(() => localStorage.getItem('hs_host'));
  await F(1).setInputFiles(ics('Airbnb Inc', ev('20270113', '20270114', 'Reserved'))); await p.waitForFunction(() => /Same dates in two calendars/.test(document.getElementById('kit').innerText)); t = await kit(); ok(!/overlap[^]*Studio B: Wed, Jan 13\. Check/.test(t) && /4 cleanings/.test(t), w + ' a stay copied between linked sites counts once and is no overlap');
  await F(1).setInputFiles(ics('Airbnb Inc', ev('20270213', '20270214', 'Airbnb (Not available)'))); await p.waitForSelector('#msg:text("earlier ones from this site were removed")'); ok(await p.evaluate(() => localStorage.getItem('hs_host')) === before, w + ' a file without stays removes the cancelled ones of that site only');
  // picking tools builds the kit
  ok(await p.locator('#k-laundry').count() === 0, w + ' tools not picked are not shown'); for (const x of ['laundry', 'guest', 'fix']) await p.click(`.tool[data-v=${x}]`); await p.click('.tool[data-v=clean]'); ok(await p.locator('#kit section').count() === 4 && await p.locator('#k-clean').count() === 0, w + ' the kit follows the picker'); await p.click('.tool[data-v=clean]');
  ok(/6 sheet sets, 8 bath towels/.test(await p.innerText('#k-laundry')), w + ' laundry: ' + (await p.innerText('#k-laundry p')));
  await btn('#k-clean', 'Studio B'); ok(/Make 2 beds/.test(await p.innerText('#k-clean')), w + ' checklist follows the beds'); await p.check('#k-clean label:has-text("Take photos") input'); await p.fill('#ex', 'Water plants'); await btn('#kit', 'Add step'); ok(await p.isChecked('#k-clean label:has-text("Take photos") input'), w + ' ticks stay when the page is drawn again'); await btn('#kit', 'Copy checklist'); await p.waitForFunction(async () => /Water plants/.test(await navigator.clipboard.readText())); ok(/^Studio B\n- Open/.test(await clip()), w + ' checklist copied');
  await p.fill('#tx', 'Hi, {rental} is ready'); await btn('#k-guest', 'Copy for Studio B'); await p.waitForFunction(async () => /ready/.test(await navigator.clipboard.readText())); ok(await clip() === 'Hi, Studio B is ready', w + ' message copied with the name');
  await p.fill('#fx', 'Shower drips'); await btn('#kit', 'Add repair'); ok(/Next day without a booking: Tue, Jan 12/.test(await p.innerText('#k-fix')), w + ' repair: ' + (await p.innerText('#k-fix li'))); await fits('full kit'); ok((await p.locator('#k-fix .li button').boundingBox()).height < 50, w + ' Done stays on one line');
  await p.screenshot({ path: `${S}/host-kit-${w}.png`, fullPage: true });
  await p.fill('#fx', 'Lamp broken'); await btn('#k-fix', 'Loft <b>A</b>'); ok(await p.inputValue('#fx') === 'Lamp broken', w + ' a typed repair stays when a rental is chosen'); await p.fill('#fx', '');
  const q = await c.newPage(); q.setDefaultTimeout(8000); await q.goto(B + 'host/'); await q.waitForSelector('#k-fix'); await q.fill('#fx', 'Second tab'); await q.click('#k-fix button:text-is("Add repair")'); await p.waitForFunction(() => /Second tab/.test(document.getElementById('kit').innerText), null, { timeout: 5000 }).catch(() => { }); await p.click('[aria-label="More guests at Studio B"]'); ok(/Second tab/.test(await p.evaluate(() => localStorage.getItem('hs_host'))), w + ' two tabs do not wipe each other'); await q.close();
  await p.reload(); await p.waitForSelector('#k-fix'); t = await kit(); ok(/Shower drips/.test(t) && /Loft/.test(t) && await p.inputValue('#tx') === 'Hi, {rental} is ready', w + ' kept after a reload');
  await p.click('#wipe'); ok(await p.locator('#kit section').count() === 5, w + ' delete asks first'); await p.click('#wipe'); ok(await p.evaluate(() => localStorage.getItem('hs_host')) === null && /Add a rental/.test(await kit()), w + ' delete removes everything');
  ok(reqs.every(q => q.startsWith('GET ')) && sent.length && sent.every(u => /\/api\/v\?p=host(&r=\w+)?$/.test(u)) && !reqs.some(q => /Loft|Studio|Shower/.test(q)), w + ' nothing typed or opened leaves the browser'); ok(!errs.length, w + ' no errors ' + errs.join(' | ')); await b.close();
})); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
