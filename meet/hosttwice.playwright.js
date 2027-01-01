// H15 /host/: two changes on one day, and a rental removed after its plan was copied. Nobody knows which of the texts copied today was really sent, so the newest one names every change; the cleanings of a removed rental are named as cancelled.
// Usage: node meet/hosttwice.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const bk = (u, s, e) => ({ u, s: '2027-03-' + s, e: '2027-03-' + e, src: 'hand' }), W0 = { units: [{ id: 1, name: 'Beach Loft', beds: 2, guests: 4 }, { id: 2, name: 'Oak Barn', beds: 1, guests: 2 }],
  books: [bk(1, '09', '12'), bk(2, '14', '18')], tools: ['turn', 'clean', 'zone'], tpl: {}, extra: [], done: {}, fixes: [], n: 3 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-10T20:00:00Z') });
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.clip = t; } } }); }, JSON.stringify(W0));
  await p.goto(B + 'host/#turn'); await p.waitForSelector('[data-a=cpturn]');
  const press = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const copied = async () => { await p.evaluate(() => { window.clip = ''; }); await press('[data-a=cpturn]'); return p.evaluate(() => window.clip); }, head = t => /^Changed/.test(t) ? t.split('\n\n')[0].split('\n') : [];
  const move = async (from, to) => { await press(`#k-turn [data-a=edb][data-v="${from}"]`); await p.fill('#be', to); await press('[data-a=addb]'); }, turn = () => p.innerText('#k-turn'), day = async d => { await p.clock.setSystemTime(new Date(d + 'T20:00:00Z')); await p.evaluate(() => dispatchEvent(new Event('focus'))); };
  const has = (L, ...R) => L.length === R.length + 1 && R.every(r => L.some(l => r.test(l))), gone = (d, n) => new RegExp('^- No cleaning any more: \\w+, Mar ' + d + ' · ' + n + '$'), add = (d, n) => new RegExp('^- New: \\w+, Mar ' + d + ' · ' + n);

  let t = await copied(); ok(!head(t).length, T + 'first plan: no changes named'); await day('2027-03-11');
  await move('2027-03-09 2027-03-12', '2027-03-13'); t = await copied(); ok(has(head(t), gone(12, 'Beach Loft'), add(13, 'Beach Loft')), T + 'one stay moved: ' + head(t).join(' '));
  await move('2027-03-14 2027-03-18', '2027-03-19'); ok(/since you copied it on Wed, Mar 10/.test(await turn()), T + 'the page names the day of the plan the cleaner surely has'); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${S}/hosttwice-${w}-second.png` });
  t = await copied(); ok(/the plan of Wed, Mar 10:/.test(t) && has(head(t), gone(12, 'Beach Loft'), add(13, 'Beach Loft'), gone(18, 'Oak Barn'), add(19, 'Oak Barn')), T + 'the second text of the day names both moves: ' + head(t).join(' '));
  ok(await copied() === t, T + 'copied twice: same text'); await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(!await p.locator('[data-chg]').count(), T + 'nothing new: quiet'); ok(await copied() === t, T + 'same text after a reload');

  // the same stay moves again, then back to its first dates: the day named in an earlier text of today is called off
  await move('2027-03-09 2027-03-13', '2027-03-15'); t = await copied(); ok(has(head(t), gone(12, 'Beach Loft'), gone(13, 'Beach Loft'), add(15, 'Beach Loft'), gone(18, 'Oak Barn'), add(19, 'Oak Barn')), T + 'moved twice: both old days are called off');
  await move('2027-03-09 2027-03-15', '2027-03-12'); t = await copied(); ok(has(head(t), gone(13, 'Beach Loft'), gone(15, 'Beach Loft'), add(12, 'Beach Loft'), gone(18, 'Oak Barn'), add(19, 'Oak Barn')), T + 'moved back: the first day is on again: ' + head(t).join(' '));

  // next day: only what is new since the last text
  await day('2027-03-12'); ok(!await p.locator('[data-chg]').count(), T + 'next day: quiet'); t = await copied(); ok(!head(t).length, T + 'next day: yesterday is not told again');

  // a rental is removed: its cleanings are called off by name
  await press('#nav a[href="#rentals"]'); await press('[data-a=delu][data-u="2"]'); await press('[data-a=delu][data-u="2"]'); t = await turn().catch(() => ''); ok(/Plan changed/.test(t) && /No cleaning any more: Fri, Mar 19 · Oak Barn/.test(t), T + 'rental removed: the plan opens and names it'); ok(/Copy the new plan/.test(await p.innerText('#msg')), T + 'message');
  await p.screenshot({ path: `${S}/hosttwice-${w}-removed.png` }); await p.reload(); await p.goto(B + 'host/#turn'); await p.waitForSelector('[data-a=cpturn]'); t = await copied(); ok(has(head(t), gone(19, 'Oak Barn')) && !/Oak Barn/.test(t.split('\n\n')[1]), T + 'the text names it, also after a reload: ' + head(t).join(' '));

  // the last one goes too: there is still a text to send
  await press('#nav a[href="#rentals"]'); await press('[data-a=delu][data-u="1"]'); await press('[data-a=delu][data-u="1"]'); await p.screenshot({ path: `${S}/hosttwice-${w}-none.png` }); t = await p.locator('[data-a=cpturn]').isVisible() ? await copied() : ''; ok(has(head(t), gone(19, 'Oak Barn'), gone(12, 'Beach Loft')) && /\nNone$/.test(t), T + 'no rental left: ' + head(t).join(' '));

  // names and earlier plans go along in a file; a new rental never gets the number of a removed one; damaged parts stay out; a plan saved before H15 still works
  const s = await p.evaluate(async () => { await new Promise((y, n) => { const e = document.createElement('script'); e.src = 'file.js'; e.onload = y; e.onerror = n; document.head.append(e); }); const o = JSON.parse(localStorage.hs_host), x = clean(o);
    const y = clean({ ...o, sent: { d: '2027-03-12', L: ['7 2027-03-19 11:00 ', '8 2027-03-19 11:00 '], n: { 7: 'Old', 8: 5 }, p: [null, 4, { d: 'x', L: [] }, { d: '2027-03-11', L: 'no' }] } }); return [JSON.stringify(x.sent) === JSON.stringify(o.sent), x.n, y.sent]; });
  ok(s[0], T + 'file: the plans and names are kept'); ok(s[1] === 3, T + 'file: next number ' + s[1]); ok(s[2].L.length === 1 && s[2].n[7] === 'Old' && !s[2].n[8] && s[2].p.length === 1 && !s[2].p[0].L.length, T + 'file: damaged parts left out');
  await p.evaluate(d => { localStorage.hs_host = JSON.stringify({ ...JSON.parse(d), sent: { d: '2027-03-12', c: '', L: ['1 2027-03-13 11:00 '] } }); }, JSON.stringify(W0)); await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(/No cleaning any more: Sat, Mar 13 · Beach Loft/.test(await turn()), T + 'a plan saved by the older page is read');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
