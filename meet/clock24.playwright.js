// W98: a visitor whose browser uses the 24-hour clock (German here) reads 15:00 everywhere in the tools, never 3 PM; an American one still reads 3 PM.
// Usage: node meet/clock24.playwright.js [siteBase] [shotDir]   (mock API, nothing reaches the server; visits carry HSQA)
const { chromium } = require('playwright');
const B = (process.argv[2] || 'http://localhost:8765/').replace(/\/*$/, '/'), S = process.argv[3], U = B + 'meet/', ID = 'clock2400001', KEY = 'goodkey123456789';
const T = ['2027-01-12T15:00:00.000Z', '2027-01-13T23:00:00.000Z', '2027-01-14T15:30:00.000Z'];
const AMPM = /\d\s?[AP]M\b|\b\d{1,2}(:\d\d)?[ap]\b/g; // a cell's small guest times are '17h' (or '17:30') instead of '5p': a full 17:00 does not fit five days on a phone
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const UA = (await (await b.newPage()).evaluate(() => navigator.userAgent)) + ' HSQA';
  await Promise.all([['de-DE', 390], ['de-DE', 1000], ['en-US', 390]].map(async ([locale, w]) => {
    const h24 = locale === 'de-DE', n = locale + ' ' + w, c = await b.newContext({ locale, userAgent: UA, timezoneId: 'Europe/Berlin', viewport: { width: w, height: 844 } }), p = await c.newPage(), errs = [];
    p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T13:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.addInitScript(() => { window.COPIED = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.COPIED = t; }, write: async i => { window.COPIED = await (await i[0].getType('text/plain')).text(); } } }); });
    // every shown time in the tool, with its labels for screen readers and tooltips
    const look = async (what, sel, want) => {
      const t = await p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText + ' ' + [...e.querySelectorAll('[aria-label],[title]')].map(x => (x.getAttribute('aria-label') || '') + ' ' + (x.title || '')).join(' ')).join(' '), sel), hit = t.match(AMPM) || [];
      ok(h24 ? !hit.length : hit.length > 0, `${n} ${what}: ${h24 ? 'no AM/PM' : 'AM/PM kept'} (${hit.length}: ${[...new Set(hit)].slice(0, 5).join(', ')})`);
      for (const x of want[h24 ? 0 : 1]) ok(t.replace(/\u202f/g, ' ').includes(x), `${n} ${what}: shows ${x}`);
      ok(!await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), `${n} ${what}: no sideways scroll`);
      // a time cut off or spilling out of its cell
      const out = await p.evaluate(() => [...document.querySelectorAll('.ac,.slot,.al,.band')].filter(e => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.innerText).slice(0, 3)); ok(!out.length, `${n} ${what}: times fit their cells ${JSON.stringify(out)}`);
      if (S) await p.screenshot({ path: `${S}/clock24-${what.replace(/\W/g, '')}-${locale}-${w}.png`, fullPage: true }); };
    try {
      await p.goto(U); await p.click('text=+ Seoul'); await p.click('text=+ New York'); await p.waitForSelector('.ac.on'); await look('new poll', '#app', [['09:00', '17:00', 'SEO 17h', 'NY 0h'], ['9 AM', 'SEO 5p']]);
      await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
      const open = async (o, sel) => { await p.goto(U); await p.evaluate(([T, ID, KEY, o]) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Plan at 3 PM', slots: T, duration: 60, finalSlot: o.final ? T[0] : null, orgTz: 'America/New_York' }, org: KEY, votes: { Mina: [T[1]], Lee: [T[0], T[1]] } } })); if (o.org) localStorage.setItem('org_' + ID, KEY); }, [T, ID, KEY, o]); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector(sel); };
      const title = async () => { const e = p.locator('#app h1,#app h2').filter({ hasText: 'Plan at' }).first(); ok((await e.textContent()).includes('Plan at 3 PM'), n + ' a title someone typed is left alone'); await p.evaluate(() => { const w = document.createTreeWalker(document.querySelector('#app'), 4); let x; while ((x = w.nextNode())) x.data = x.data.replace(/Plan at 3 PM/g, 'Plan'); document.querySelectorAll('#app [title],#app [aria-label]').forEach(e => { for (const a of ['title', 'aria-label']) if (e.hasAttribute(a)) e.setAttribute(a, e.getAttribute(a).replace(/Plan at 3 PM/g, 'Plan')); }); }); };
      await open({}, '.slot[data-s]'); await title(); await look('guest', '#app', [['16:00', '00:00', '16:30'], ['4:00 PM', '12:00 AM']]);
      await open({ final: 1, org: 1 }, '.card.final'); await title(); await look('final', '.card.final', [['16:00', '10:00'], ['4:00 PM', '10:00 AM']]);
      await p.click('text=Copy times for chat'); await p.waitForFunction(() => window.COPIED); const t = (await p.evaluate(() => COPIED)).replace(/Plan at 3 PM/g, ''); ok(h24 ? !AMPM.test(t) && t.includes('16:00') : /4:00.PM/.test(t), n + ' chat text in the same clock'); AMPM.lastIndex = 0;
      await p.goto(U + 'clock/#c=Europe/Berlin,Asia/Seoul,America/New_York'); await p.waitForSelector('.row .time'); await p.click('#cvq button >> nth=2'); await look('clock', '#list,#cvt,#cvq', [['14:00', '22:00', '15:00', '08:00'], ['2:00', '3 PM']]);
      await p.goto(U + 'dst/#c=America/New_York,Europe/Berlin,Asia/Seoul&d=3&t=900'); await p.waitForSelector('#list li'); await look('dst', '#tool', [['15:00', '21:00'], ['3:00 PM', '9 PM']]);
    } catch (e) { ok(false, n + ' ' + e.message.split('\n')[0]); }
    ok(!errs.length, n + ' no page errors ' + errs.join(' | ')); await c.close();
  }));
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
