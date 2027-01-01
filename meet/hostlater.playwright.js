// H16 /host/: the plan changes from elsewhere after the cleaner got it: a newer calendar file (a moved and a cancelled stay), other hours, a rental renamed (the cleaner knows the old name), a cancelled stay that a linked calendar still has.
// Usage: node meet/hostlater.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const ics = (site, ...L) => 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//' + site + '//EN\r\n' + L.map(([s, e]) => `BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:202703${s}\r\nDTEND;VALUE=DATE:202703${e}\r\nSUMMARY:Reserved\r\nEND:VEVENT\r\n`).join('') + 'END:VCALENDAR\r\n';
const W0 = { units: [{ id: 1, name: 'Beach Loft', beds: 2, guests: 4 }, { id: 2, name: 'Oak Barn', beds: 1, guests: 2 }], books: [{ u: 2, s: '2027-03-14', e: '2027-03-18', src: 'hand' }], tools: ['turn', 'clean', 'zone'], tpl: {}, extra: [], done: {}, fixes: [], n: 3 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-10T20:00:00Z') });
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.clip = t; } } }); }, JSON.stringify(W0));
  await p.goto(B + 'host/#turn'); await p.waitForSelector('[data-a=cpturn]');
  const press = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const copied = async () => { await p.evaluate(() => { window.clip = ''; }); await press('[data-a=cpturn]'); return p.evaluate(() => window.clip); }, head = t => /^Changed/.test(t) ? t.split('\n\n')[0].split('\n') : [];
  const msg = () => p.innerText('#msg'), hush = () => p.evaluate(() => { document.getElementById('msg').textContent = ''; });
  const file = async (u, t) => { await hush(); await p.setInputFiles(`#k-turn input[type=file][data-u="${u}"]`, { name: 'listing.ics', mimeType: 'text/calendar', buffer: Buffer.from(t) }); await p.waitForFunction(() => document.getElementById('msg').textContent); return msg(); };
  const has = (L, ...R) => L.length === R.length + 1 && R.every(r => L.some(l => r.test(l))), turn = () => p.innerText('#k-turn'), day = async d => { await p.clock.setSystemTime(new Date(d + 'T20:00:00Z')); await p.evaluate(() => dispatchEvent(new Event('focus'))); };
  const leave = async () => { await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200); };

  // a newer file: one stay moved, one cancelled
  let m = await file(1, ics('Site A', ['12', '15'], ['20', '23'])); ok(/2 bookings read/.test(m) && !/cleaner/.test(m), T + 'no plan copied yet: nothing about the cleaner'); await copied(); await day('2027-03-11');
  m = await file(1, ics('Site A', ['12', '16'])); ok(/1 booking read/.test(m) && /plan for your cleaner changed/i.test(m), T + 'newer file: the message says that the plan changed: ' + m);
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${S}/hostlater-${w}-file.png` });
  let t = await copied(); ok(has(head(t), /No cleaning any more: Mon, Mar 15 · Beach Loft/, /New: Tue, Mar 16 · Beach Loft/, /No cleaning any more: Tue, Mar 23 · Beach Loft/), T + 'moved and cancelled stay are named: ' + head(t).join(' '));
  m = await file(1, ics('Site A', ['12', '16'])); ok(!/cleaner/.test(m), T + 'same file again: quiet');

  // other hours on the page with everything: the plan below follows, and a message says so
  await day('2027-03-12'); await p.goto(B + 'host/#all'); await p.waitForSelector('[data-a=cpturn]'); await hush(); await p.fill('input[data-u="1"][data-f=out]', '10:00'); await leave();
  ok(/Changed: Tue, Mar 16 · Beach Loft · checkout 10 AM/.test(await turn()), T + 'all on one page: the plan shows the new hour'); ok(/plan for your cleaner changed/i.test(await msg()), T + 'hour changed: message');
  await hush(); await p.focus('input[data-u="1"][data-f=out]'); await leave(); ok(!await msg(), T + 'field left without a change: no message');

  // renamed: the cleaner knows the old name
  await p.goto(B + 'host/#rentals'); await hush(); await p.fill('input[data-u="2"][data-f=name]', 'Harbor House'); await leave(); ok(/plan for your cleaner changed/i.test(await msg()), T + 'renamed: message');
  await p.screenshot({ path: `${S}/hostlater-${w}-rename.png` }); await press('#nav a[href="#turn"]'); ok(/New name: Oak Barn is now Harbor House/.test(await turn()), T + 'renamed: the plan says so'); await p.screenshot({ path: `${S}/hostlater-${w}-plan.png` });
  t = await copied(); ok(has(head(t), /New name: Oak Barn is now Harbor House/, /Changed: Tue, Mar 16 · Beach Loft/), T + 'the text names old and new name: ' + head(t).join(' ')); ok(await copied() === t, T + 'copied twice: same text'); await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(await copied() === t, T + 'same text after a reload');
  const keep = await p.evaluate(async () => { await new Promise((y, n) => { const e = document.createElement('script'); e.src = 'file.js'; e.onload = y; e.onerror = n; document.head.append(e); }); const o = JSON.parse(localStorage.hs_host); return JSON.stringify(clean(o).sent) === JSON.stringify(o.sent); }); ok(keep, T + 'names go along in a saved file');
  await day('2027-03-13'); t = await copied(); ok(!head(t).length, T + 'next day: not told again');

  // linked calendars: cancelled on one site, the older file of the other site still has the stay
  await file(1, ics('Site A', ['12', '16'], ['24', '27'])); await file(1, ics('Site B', ['12', '16'], ['24', '27'])); m = await file(1, ics('Site A', ['12', '16']));
  ok(/Sat, Mar 27|Wed, Mar 24/.test(m) && /another calendar/.test(m), T + 'cancelled on one site only: ' + m); await p.screenshot({ path: `${S}/hostlater-${w}-linked.png` }); m = await file(1, ics('Site B', ['12', '16'])); ok(!/another calendar/.test(m), T + 'both files new: quiet');
  // no stays left in the file, still the other calendar
  await file(1, ics('Site A', ['24', '27'])); await file(1, ics('Site B', ['24', '27'])); m = await file(1, ics('Site A')); ok(/No bookings in this file/.test(m) && /another calendar/.test(m), T + 'empty file: ' + m);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
