// H17 /host/: two cleaners. Each one gets only their own rentals, and only the changes of their own rentals; a rental that goes to the other cleaner is taken off one plan and is new in the other.
// Usage: node meet/hostcrew.playwright.js [siteBase] [shotdir]   (view beacon mocked)
const { chromium } = require('playwright'); const B = process.argv[2] || 'https://kyj5482.github.io/helpful-studio/', S = process.argv[3] || require('os').tmpdir();
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const W0 = { units: [['Beach Loft', 2, 4], ['Oak Barn', 1, 2], ['City House', 3, 6]].map(([name, beds, guests], i) => ({ id: i + 1, name, beds, guests })), books: [[1, '12', '15'], [2, '14', '18'], [3, '13', '16']].map(([u, s, e]) => ({ u, s: '2027-03-' + s, e: '2027-03-' + e, src: 'hand' })), tools: ['turn', 'clean'], tpl: {}, extra: [], done: {}, fixes: [], n: 4 };
(async () => { const b = await chromium.launch(); await Promise.all([390, 1000].map(async w => { const T = w + ' '; try {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, locale: 'en-US', timezoneId: 'America/Los_Angeles', userAgent: 'Mozilla/5.0 Chrome HSQA' }), p = await c.newPage(), errs = [], reqs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.method() + ' ' + r.url() + (r.postData() || '')));
  await c.route('**/api/v?**', r => r.fulfill({ status: 204, body: '' })); await p.clock.install({ time: new Date('2027-03-10T20:00:00Z') });
  await p.addInitScript(d => { if (!localStorage.hs_host) localStorage.hs_host = d; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.clip = t; } } }); }, JSON.stringify(W0));
  const press = async l => { if (typeof l === 'string') l = p.locator(l).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(100); };
  const go = async v => { await press(`#nav a[href="#${v}"]`); await p.waitForTimeout(50); }, turn = () => p.innerText('#k-turn'), names = () => p.locator('[data-a=cpturn]').allInnerTexts(), msg = () => p.innerText('#msg');
  const copied = async who => { await p.evaluate(() => { window.clip = ''; }); await press(p.getByRole('button', { name: 'Copy for ' + who, exact: true })); return p.evaluate(() => window.clip); }, head = t => /^Changed/.test(t) ? t.split('\n\n')[0].split('\n') : [];
  const has = (L, ...R) => L.length === R.length + 1 && R.every(r => L.some(l => r.test(l))), day = async d => { await p.clock.setSystemTime(new Date(d + 'T20:00:00Z')); await p.evaluate(() => dispatchEvent(new Event('focus'))); };
  const cl = async (u, v) => { await p.fill(`input[data-u="${u}"][data-f=cl]`, v); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200); };

  // one cleaner as before, and the way to a second one
  await p.goto(B + 'host/#turn'); await p.waitForSelector('[data-a=cpturn]'); ok((await names()).join() === 'Copy for your cleaner', T + 'no names: one plan, as before'); await copied('your cleaner'); await day('2027-03-11');
  await p.getByRole('link', { name: 'Name them under Rentals' }).click({ delay: 150 }); /* wrapped on a phone: the middle of its box can be beside the words */ ok(await p.waitForSelector('#v-units', { state: 'visible' }).then(() => true, () => false), T + 'the plan leads to the names');
  // one name: the old cleaner must hear that the rental is no longer theirs
  await cl(1, 'Ana'); ok(/plan for rentals without a cleaner changed/i.test(await msg()), T + 'first name: message: ' + await msg()); await p.screenshot({ path: `${S}/hostcrew-${w}-names.png`, fullPage: true });
  await go('turn'); ok((await names()).join() === 'Copy for Ana,Copy for rentals without a cleaner', T + 'two plans: ' + await names()); ok(/No cleaning any more: Mon, Mar 15 · Beach Loft/.test(await turn()), T + 'the rest: Beach Loft is gone');
  // all named
  await go('rentals'); await cl(2, 'Ben'); await cl(3, ' ana '); await go('turn'); ok((await names()).join() === 'Copy for Ana,Copy for Ben', T + 'same name written differently = one cleaner: ' + await names());
  ok(!/Plan changed/.test(await turn()), T + 'the plan everyone had counts: nothing changed'); ok(/Oak Barn · Ben/.test(await turn()) && /City House · Ana/.test(await turn()), T + 'the list names the cleaner');
  let a = await copied('Ana'), n = await copied('Ben'); ok(/^Cleanings for Ana, next 30 days\n/.test(a) && /Beach Loft/.test(a) && /City House/.test(a) && !/Oak Barn/.test(a), T + 'Ana: only her rentals: ' + a.replace(/\n/g, ' | ')); ok(/^Cleanings for Ben/.test(n) && /Oak Barn/.test(n) && !/Loft|House/.test(n), T + 'Ben: only his rental');
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${S}/hostcrew-${w}-plan.png`, fullPage: true });

  // a change at one rental concerns one cleaner
  await day('2027-03-12'); await press('[data-a=edb][data-u="2"]'); await p.fill('#be', '2027-03-19'); await press('#k-turn [data-a=addb]');
  ok(/Copy it again for Ben/.test(await turn()) && !/again for Ana/.test(await turn()), T + 'Ben’s rental changed: only Ben'); await go('today'); ok(/Copy it again for Ben/.test(await p.innerText('#home')), T + 'Today names Ben'); await go('turn');
  a = await copied('Ana'); ok(!head(a).length, T + 'Ana: no changes'); ok(/Copy it again for Ben/.test(await turn()), T + 'copying for Ana does not settle Ben');
  n = await copied('Ben'); ok(has(head(n), /No cleaning any more: Thu, Mar 18 · Oak Barn/, /New: Fri, Mar 19 · Oak Barn/), T + 'Ben: ' + head(n).join(' ')); ok(await copied('Ben') === n, T + 'copied twice: same text');
  // a rental moves from Ana to Ben
  await day('2027-03-13'); await go('rentals'); await cl(3, 'Ben'); ok(/plan for (Ana and Ben|Ben and Ana) changed/.test(await msg()), T + 'moved: both are named: ' + await msg()); await go('turn'); await p.screenshot({ path: `${S}/hostcrew-${w}-moved.png`, fullPage: true });
  a = await copied('Ana'); n = await copied('Ben'); ok(has(head(a), /No cleaning any more: Tue, Mar 16 · City House/), T + 'Ana: ' + head(a).join(' ')); ok(has(head(n), /New: Tue, Mar 16 · City House/), T + 'Ben: ' + head(n).join(' '));
  // a third one who never had a plan gets a plain one
  await day('2027-03-14'); await go('rentals'); await cl(3, 'Cleo'); await go('turn'); a = await copied('Cleo'); ok(/^Cleanings for Cleo/.test(a), T + 'new cleaner: plain plan'); await copied('Ben');
  await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(!/Plan changed/.test(await turn()), T + 'all copied: quiet after a reload');
  // the only rental of a cleaner is removed: she still hears of it
  await day('2027-03-15'); await go('rentals'); for (let i = 0; i < 2; i++) await press('[data-a=delu][data-u="3"]'); ok(/Copy the new plan for Cleo/.test(await msg()), T + 'removed: ' + await msg());
  const keep = await p.evaluate(async () => { await new Promise((y, n) => { const e = document.createElement('script'); e.src = 'file.js'; e.onload = y; e.onerror = n; document.head.append(e); }); const o = JSON.parse(localStorage.hs_host), x = clean(o), y = clean({ ...o, by: { __proto__: null, 'c:x': { w: 5, d: '2027-03-12', L: [] }, x: o.by['c:ben'], 'c:y': null, 'c:z': { w: 'Z', d: 'no' } } }); return [JSON.stringify([x.by, x.units]) === JSON.stringify([o.by, o.units]), !Object.keys(y.by).length, x.n > 3]; }); ok(keep.every(Boolean), T + 'plans and names go along in a saved file, damaged ones do not ' + keep);
  a = await copied('Cleo'); ok(has(head(a), /No cleaning any more: Tue, Mar 16 · City House/) && /\nNone$/.test(a), T + 'Cleo: ' + a.replace(/\n/g, ' | ')); await p.reload(); await p.waitForSelector('[data-a=cpturn]'); ok(!(await names()).includes('Copy for Cleo'), T + 'told once, then gone');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways scroll'); ok(reqs.every(r => r.startsWith('GET ')) && !reqs.some(r => /Ana|Cleo|Barn/.test(r)), T + 'nothing typed leaves the browser'); ok(!errs.length, T + 'no errors ' + errs.join(' | ')); await c.close();
} catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); } })); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
