// H14 /host/: plans change. A guest stays one night longer or cancels after the cleaner got the plan: the dates are changed in place (the guest's city stays), and the page and the next copied text name what changed.
// Usage: node meet/hostmove.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const bk = (u, s, e, x) => ({ u, s: '2027-03-' + s, e: '2027-03-' + e, src: 'hand', ...x }), W0 = { units: [{ id: 1, name: 'Beach Loft', beds: 2, guests: 4, z: 'America/Los_Angeles', zn: 'Los Angeles' }, { id: 2, name: 'Oak Barn', beds: 1, guests: 2 }],
  books: [bk(1, '09', '12', { g: 'Asia/Seoul', gn: 'Seoul' }), bk(1, '13', '16'), bk(2, '14', '18')], tools: ['turn', 'clean', 'zone'], tpl: {}, extra: [], done: {}, fixes: [], n: 3 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-10T20:00:00Z') });
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.clip = t; } } }); }, JSON.stringify(W0));
  await p.goto(B + 'host/#turn'); await p.waitForSelector('[data-a=cpturn]');
  const press = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const txt = s => p.innerText(s), data = () => p.evaluate(() => JSON.parse(localStorage.hs_host)), copied = async () => { await p.evaluate(() => { window.clip = ''; }); await press('[data-a=cpturn]'); return p.evaluate(() => window.clip); }, row = (a, v) => `#k-turn [data-a=${a}][data-v="${v}"]`;
  let t = await copied(); ok(/^Cleanings, next 30 days\n/.test(t) && !/Changed/.test(t), T + 'first plan: no changes named'); ok(!await p.locator('[data-chg]').count(), T + 'nothing marked');

  // one night longer: now a same-day change
  ok(/Guest from Seoul/.test(await txt('#k-turn')), T + 'the list names the guest city'); await press(row('edb', '2027-03-09 2027-03-12'));
  ok(await p.inputValue('#bs') === '2027-03-09' && await p.inputValue('#be') === '2027-03-12', T + 'both dates are filled in'); await p.screenshot({ path: `${S}/hostmove-${w}-edit.png` });
  await p.fill('#be', '2027-03-13'); await press('[data-a=addb]'); let s = await data(), m = s.books.find(x => x.e === '2027-03-13');
  ok(s.books.length === 3 && m?.s === '2027-03-09' && m.gn === 'Seoul' && m.g === 'Asia/Seoul', T + 'same booking, new dates, city kept: ' + JSON.stringify(m)); ok(/^Dates changed: .+ to .+\. Guest still from Seoul/.test(await txt('#msg')), T + 'message');
  ok(await p.inputValue('#be') === '' && /Add booking/.test(await txt('[data-a=addb]')), T + 'the form is for a new booking again');
  t = await txt('#k-turn'); ok(/Plan changed since you copied it on Wed, Mar 10/.test(t) && /No cleaning any more: Fri, Mar 12 · Beach Loft/.test(t) && /New: Sat, Mar 13 · Beach Loft · SAME DAY/.test(t), T + 'the page names both changes'); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${S}/hostmove-${w}-changed.png` });
  await press('#nav a[href="#today"]'); ok(/Plan changed/.test(await txt('#home')), T + 'Today says so too'); await press('#nav a[href="#turn"]');
  t = await copied(); ok(/^Changed since the plan of Wed, Mar 10:\n- No cleaning any more: Fri, Mar 12 · Beach Loft\n- New: Sat, Mar 13 [^\n]+\n\nCleanings, next 30 days\n/.test(t), T + 'the copied text starts with them: ' + t.split('\n').slice(0, 3).join(' | ')); ok(await copied() === t, T + 'copied twice: same text');
  await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(!await p.locator('[data-chg]').count(), T + 'told once, quiet after that');

  // keep the old dates, wrong dates, other view
  await press(row('edb', '2027-03-14 2027-03-18')); await press('[data-a=noed]'); ok(await p.inputValue('#be') === '' && (await data()).books.some(x => x.e === '2027-03-18'), T + 'Keep the old dates');
  await press(row('edb', '2027-03-14 2027-03-18')); await p.fill('#be', '2027-03-14'); await press('[data-a=addb]'); ok(/must be after/.test(await txt('#msg')) && (await data()).books.some(x => x.e === '2027-03-18'), T + 'wrong dates change nothing');
  await press('#nav a[href="#rentals"]'); await press('#nav a[href="#turn"]'); ok(await p.inputValue('#be') === '' && !await p.locator('#edh').count(), T + 'leaving the view ends the change');

  // a guest cancels: one tap asks, the second removes; the next day the cleaner's text says it
  await p.clock.setSystemTime(new Date('2027-03-11T20:00:00Z')); await p.evaluate(() => dispatchEvent(new Event('focus'))); await press(row('delb', '2027-03-14 2027-03-18')); ok((await data()).books.length === 3, T + 'one tap on Remove asks first'); await press(row('delb', '2027-03-14 2027-03-18')); ok((await data()).books.length === 2, T + 'the second tap removes');
  t = await copied(); ok(/^Changed since the plan of Wed, Mar 10:\n- No cleaning any more: Thu, Mar 18 · Oak Barn\n\n/.test(t), T + 'the cancelled cleaning is named: ' + t.split('\n')[1]);
  for (const v of ['2027-03-09 2027-03-13', '2027-03-13 2027-03-16']) { await press(row('delb', v)); await press(row('delb', v)); } t = await copied(); ok(/Sat, Mar 13 · Beach Loft/.test(t) && /Tue, Mar 16/.test(t) && /\nNone$/.test(t), T + 'everything cancelled: there is still a text to send');

  // the question box does not answer 'cancel' with a list of stays
  await press('#nav a[href="#today"]'); await p.fill('#aq', 'cancel the booking at Beach Loft'); await press('[data-a=ask]'); await p.waitForFunction(() => { const e = document.querySelector('#log .qa'); return e && !e.textContent.includes('One moment'); }); ok(/Use Change or Remove/.test(await txt('#log')), T + 'typed cancel: where to do it');
  // the last plan goes along in a file, a damaged one is left out
  s = await p.evaluate(async () => { await new Promise((y, n) => { const e = document.createElement('script'); e.src = 'file.js'; e.onload = y; e.onerror = n; document.head.append(e); }); const o = JSON.parse(localStorage.hs_host); return [clean({ ...o, sent: { d: '2027-03-10', c: '', L: ['1 2027-03-12 11:00 ', '9 2027-03-12 11:00 ', 'x', 5] } }).sent, clean({ ...o, sent: { d: '2031-01-01', L: [] } }).sent, clean({ ...o, sent: 'x' }).sent]; });
  ok(s[0]?.L.length === 1 && s[0].d === '2027-03-10' && !s[1] && !s[2], T + 'file: ' + JSON.stringify(s)); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
