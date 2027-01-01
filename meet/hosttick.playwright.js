// H13 /host/: two rentals cleaned in one week, with ticks. Ticks belong to one cleaning: they stay until the next checkout day, then the list starts empty.
// Usage: node meet/hosttick.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
// Beach Loft: checkouts Fri Mar 12 and Tue Mar 16. Oak Barn: checkouts Sat Mar 13 and Sat Mar 20. No 'on' = ticks saved before H13.
const bk = (u, s, e) => ({ u, s: '2027-03-' + s, e: '2027-03-' + e, src: 'hand' }), W0 = { units: [{ id: 1, name: 'Beach Loft', beds: 2, guests: 4 }, { id: 2, name: 'Oak Barn', beds: 1, guests: 2 }], books: [bk(1, '09', '12'), bk(1, '12', '16'), bk(2, '10', '13'), bk(2, '15', '20')], tools: ['turn', 'clean'], tpl: {}, extra: [], done: {}, fixes: [], n: 3 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const open = async (data, when) => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(); p.errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => p.errs.push(e.message));
    await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date(when) }); await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; }, JSON.stringify(data)); await p.goto(B + 'host/#clean'); await p.waitForSelector('#k-clean input[type=checkbox]'); return p; };
  const press = async (p, s) => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const n = p => p.locator('#k-clean input[type=checkbox]:checked').count(), note = async p => await p.locator('#tk').count() ? p.innerText('#tk') : '(no note)', rental = (p, i) => press(p, `#k-clean [data-a=pu] >> nth=${i}`), tick = async (p, L) => { for (const i of L) await press(p, `#k-clean .ck >> nth=${i}`); };
  const at = async (p, t, load) => { await p.clock.setSystemTime(new Date(t)); if (load) { await p.reload(); await p.waitForSelector('#k-clean input[type=checkbox]'); } else { await p.evaluate(() => dispatchEvent(new Event('focus'))); await p.waitForTimeout(100); } };

  const p = await open(W0, '2027-03-12T20:00:00Z'); // Fri noon in Los Angeles
  ok(await note(p) === 'Ticks clear by themselves on the next checkout day, Tue, Mar 16.', T + 'nothing ticked: ' + await note(p));
  await tick(p, [0, 1, 2]); ok(await n(p) === 3, T + 'three steps ticked on the checkout day'); ok(/^3 of 9 ticked, last on Fri, Mar 12\. .*Tue, Mar 16\.$/.test(await note(p)), T + 'note follows the tick: ' + await note(p)); await p.screenshot({ path: `${S}/hosttick-${w}-fri.png` });
  await at(p, '2027-03-13T20:00:00Z', true); ok(await n(p) === 3, T + 'next day, page opened again: a late cleaning keeps its ticks'); await tick(p, [3]);
  await rental(p, 1); ok(await n(p) === 0, T + 'the other rental has its own list'); await tick(p, [0, 1]); ok(/^2 of 9 ticked, last on Sat, Mar 13\. .*Sat, Mar 20\.$/.test(await note(p)), T + 'Oak Barn: ' + await note(p));
  // the tab stays open until Tuesday: Beach Loft has its next checkout, Oak Barn has not
  await at(p, '2027-03-16T20:00:00Z'); ok(await n(p) === 2, T + 'Tuesday: Oak Barn keeps its ticks'); await rental(p, 0); ok(await n(p) === 0, T + 'Tuesday: Beach Loft starts empty'); ok(/^Ticks clear .*No later checkout is saved yet\.$/.test(await note(p)), T + 'no later checkout: ' + await note(p)); await p.screenshot({ path: `${S}/hosttick-${w}-tue.png` });
  await tick(p, [0]); await press(p, '[data-a=untick]'); await press(p, '[data-a=untick]'); ok(await n(p) === 0 && !/ticked, last/.test(await note(p)), T + 'Untick all'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(!p.errs.length, T + 'no errors ' + p.errs.join(' | ')); await p.context().close();

  // opened only after the stay is over: it leaves the plan, but still clears the ticks, also after the next reload
  const late = { ...W0, done: { 1: ['Vacuum and mop the floors'], 2: ['Vacuum and mop the floors'] }, on: { 1: '2027-03-12', 2: '2027-03-13' } };
  const q = await open(late, '2027-03-18T20:00:00Z'); ok(await n(q) === 0, T + 'two days after the checkout: empty'); await rental(q, 1); ok(await n(q) === 1, T + 'the other rental is untouched'); await at(q, '2027-03-18T21:00:00Z', true); ok(await n(q) === 0, T + 'still empty after a reload');
  // the same workspace from a file, on another device
  const file = d => ({ name: 'host-kit.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'host-kit', v: 1, saved: '2027-03-13T20:00:00Z', data: d })) });
  const load = async d => { await press(q, '#nav a[href="#file"]'); await q.setInputFiles('#wf', file(d)); await q.waitForSelector('[data-a=usefile]'); await press(q, '[data-a=usefile]'); await q.waitForFunction(() => /^Opened/.test(document.querySelector('#msg').textContent)); return q.evaluate(() => JSON.parse(localStorage.hs_host)); };
  let s = await load(late); ok(!s.done[1] && s.done[2]?.length === 1 && s.on?.[2] === '2027-03-13', T + 'file: ticks of the finished cleaning stay out, the others keep their day: ' + JSON.stringify([s.done, s.on]));
  s = await load({ ...late, on: { 1: 'x', 2: '2031-01-01' } }); ok(s.on?.[1] === '2027-03-18' && s.on?.[2] === '2027-03-18', T + 'file: a damaged or later day becomes today: ' + JSON.stringify(s.on)); ok(!q.errs.length, T + 'no errors ' + q.errs.join(' | ')); await q.context().close();

  // ticks saved before H13 carry no day: never cleared at once, only from the next checkout day on
  const o = await open({ ...W0, done: { 1: ['Vacuum and mop the floors'] } }, '2027-03-15T20:00:00Z'); ok(await n(o) === 1 && /^1 of 9 ticked/.test(await note(o)), T + 'older ticks stay: ' + await note(o)); await at(o, '2027-03-16T20:00:00Z'); ok(await n(o) === 0, T + 'and clear on the checkout day');
  // ticked by a sentence, then Undo
  await press(o, '#nav a[href="#today"]'); await o.fill('#aq', 'tick laundry at Beach Loft'); await press(o, '[data-a=ask]'); await o.waitForSelector('[data-a=undo]'); s = await o.evaluate(() => JSON.parse(localStorage.hs_host)); ok(s.done[1]?.length === 1 && s.on?.[1] === '2027-03-16', T + 'a typed tick has its day'); await press(o, '[data-a=undo]'); s = await o.evaluate(() => JSON.parse(localStorage.hs_host)); ok(!s.done[1]?.length, T + 'Undo'); ok(!o.errs.length, T + 'no errors ' + o.errs.join(' | ')); await o.context().close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
