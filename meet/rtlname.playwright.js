// W94: Hebrew or Arabic names and titles keep their own reading order and do not reorder the English words, numbers and names around them.
// Positions are measured on screen, letter by letter, not read from the text. Usage: node meet/rtlname.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'rtlname00001', KEY = 'goodkey123456789';
const TITLE = 'פגישת צוות Q1 ינואר', A = 'נועה', B = 'דנה', T = ['2027-01-12T15:00:00.000Z', '2027-01-13T16:00:00.000Z', '2027-01-14T15:00:00.000Z'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultNavigationTimeout(30000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.addInitScript(() => { window.COPIED = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.COPIED = t; }, write: async i => { window.COPIED = await (await i[0].getType('text/plain')).text(); } } });
      // left edge of the first letter of `word` inside the first element matching `sel` that contains it
      window.at = (sel, word, len = word.length) => { for (const e of document.querySelectorAll(sel)) { if (!e.textContent.includes(word)) continue; const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) { const i = n.data.indexOf(word); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + len); const q = r.getBoundingClientRect(); return { x: q.x, y: Math.round(q.y) }; } } } return null; };
      // the same measure for plain text, as a chat window (left to right) would show it
      window.plain = (text, words) => { const d = document.createElement('div'); d.style.cssText = 'white-space:pre;position:absolute;top:0;left:0'; d.className = 'plainbox'; d.textContent = text; document.body.append(d); const r = words.map(x => window.at('.plainbox', x, x === '1 hr' ? 1 : x.length)); d.remove(); return r; }; });
    const open = async (hash, sel, o = {}) => { await p.goto(U); await p.evaluate(([T, ID, KEY, TITLE, A, B, o]) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: TITLE, slots: T, duration: 60, finalSlot: o.final ? T[0] : null, orgTz: 'Asia/Jerusalem' }, org: KEY, votes: { [A]: [T[1]], [B]: [T[1]], Lee: [T[0], T[1]] } } }));
        if (o.org) localStorage.setItem('org_' + ID, KEY); if (o.list) localStorage.setItem('myPolls', JSON.stringify([{ id: ID, title: TITLE, org: true, ts: 1 }])); }, [T, ID, KEY, TITLE, A, B, o]);
      await p.goto('about:blank'); await p.goto(U + hash); await p.waitForSelector(sel); await p.evaluate(() => document.querySelectorAll('#app details').forEach(d => { d.open = true; })); };
    const P = '#/p/' + ID, before = (a, z) => !!a && !!z && (a.y < z.y - 8 || Math.abs(a.y - z.y) <= 8 && a.x < z.x);
    // Hebrew reads right to left: the title's first word stands to the right of the Latin 'Q1' in its middle
    const title = async (sel, what) => { const [f, n] = await p.evaluate(([s]) => [at(s, 'פגישת'), at(s, 'Q1')], [sel]); ok(before(n, f), `${w} ${what}: the Hebrew title reads right to left`); };
    // the list order (first name first) is the left-to-right order on screen
    const list = async (sel, what) => { const [x, y] = await p.evaluate(([s, A, B]) => [at(s, A), at(s, B)], [sel, A, B]); ok(before(x, y), `${w} ${what}: two Hebrew names keep their order`); };
    const shot = n => S && p.screenshot({ path: `${S}/rtlname-${n}-${w}.png`, fullPage: true });
    await open(P, '.slot[data-s]'); await title('.pinfo h2', 'guest'); await list('#app p.hint', 'replied'); await list('ol.best li', 'can\'t make it'); await shot('guest');
    await p.fill('input[aria-label="Your name"]', A); ok(await p.evaluate(() => getComputedStyle(document.querySelector('input[aria-label="Your name"]')).direction) === 'rtl', w + ' the name field follows the letters typed'); await p.fill('input[aria-label="Your name"]', 'Mina'); ok(await p.evaluate(() => getComputedStyle(document.querySelector('input[aria-label="Your name"]')).direction) === 'ltr', w + ' English stays left to right');
    await open(P, '.slot[data-s]', { org: 1 }); await p.click('text=Copy email snippet'); await p.waitForFunction(() => window.COPIED);
    let r = await p.evaluate(() => plain(COPIED, ['פגישת', 'Q1', '1 hr', 'hr)'])); ok(before(r[1], r[0]) && before(r[0], r[2]) && before(r[2], r[3]), w + ' copied email: title in order, then (1 hr) in one piece'); await shot('organizer');
    await open('', 'text=polls on this device', { list: 1 }); await title('.mylist a', 'your polls');
    await open(P, '.card.final', { final: 1, org: 1 }); await list('.card.final p.cant', 'final card, can\'t make it'); await p.click('text=Copy times for chat'); await p.waitForFunction(() => window.COPIED);
    r = await p.evaluate(() => plain(COPIED, ['פגישת', 'Q1', '1 hr', 'hr)'])); ok(before(r[1], r[0]) && before(r[0], r[2]) && before(r[2], r[3]), w + ' copied chat text: title in order, then (1 hr) in one piece'); await shot('final');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
