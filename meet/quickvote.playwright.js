// Quick vote: personal email link (?slot=i&as=Name) shows a one-tap confirm card; nothing saved until tap; merges with earlier votes.
// Usage: node meet/quickvote.playwright.js [baseUrl] [shotDir]   (mock API via config override)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  for (const [vw, vh] of [[1000, 1100], [390, 844]]) {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh }, ...(vw < 500 ? { isMobile: true, hasTouch: true } : {}) }); const p = await c.newPage();
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    const slots = ['2027-01-12T00:00:00.000Z', '2027-01-12T01:00:00.000Z', '2027-01-13T00:00:00.000Z'];
    await p.evaluate(s => localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 30, finalSlot: null }, org: 'x', votes: { Mina: [s[2]] } } })), slots);
    await p.goto(base + '#/p/abcdefabcdef?slot=1&as=Mina'); await p.waitForSelector('text=One tap to answer');
    const before = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Mina);
    ok(before.length === 1, vw + 'px nothing saved before tap');
    ok(!(await p.$('.card.own')), vw + 'px no "make your own" link before answering');
    ok(/Mina, does this work/.test(await p.textContent('body')), vw + 'px greets guest by name');
    await p.screenshot({ path: out + '/quick-' + vw + '.png' });
    await p.click('text=Yes, save'); await p.waitForSelector('text=✓ Saved, Mina');
    const after = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Mina);
    ok(after.length === 2 && after.includes(slots[1]) && after.includes(slots[2]), vw + 'px one tap saved + merged with earlier vote');
    const own = await p.$eval('.card.own a', a => ({ href: a.getAttribute('href'), t: a.textContent })).catch(() => null);
    ok(own && /\?ref=invite$/.test(own.href) && !/#/.test(own.href) && /Make your own poll/.test(own.t), vw + 'px after answering: "Make your own poll" link (ref=invite, no poll id) ' + (own && own.href));
    const tb = await p.evaluate(() => { const t = document.getElementById('toast'), r = t.getBoundingClientRect(), lh = parseFloat(getComputedStyle(t).lineHeight) || 20; return { txt: t.textContent, lines: Math.round((r.height - 22) / lh), l: r.left, r: r.right }; }); ok(/Saved ✓ Thanks, Mina/.test(tb.txt) && tb.lines <= 1 && tb.l >= 0 && tb.r <= vw, vw + 'px save toast on one line inside viewport (' + JSON.stringify(tb) + ')');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow (' + sw + ')');
    await p.screenshot({ path: out + '/quick-done-' + vw + '.png' });
    const tip = /with a mouse/.test(await p.textContent('body')); ok(vw < 500 ? !tip : tip, vw + 'px mouse-drag tip only on hover devices (' + tip + ')');
    await p.goto(base + '#/p/abcdefabcdef?slot=0&as=Tom'); await p.waitForSelector('text=One tap to answer');
    await p.click('text=Pick other times'); ok(!(await p.$('text=One tap to answer')), vw + 'px "Pick other times" dismisses card');
    ok(!errs.length, vw + 'px no page errors ' + errs.join('|'));
    await c.close();
  }
  await b.close(); console.log(fail ? 'QUICKVOTE FAIL' : 'QUICKVOTE PASS'); process.exit(fail ? 1 : 0);
})();
