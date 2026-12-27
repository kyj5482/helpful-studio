// W38: the organizer's guest list takes 'Mina, Tom' on one line (what the placeholder shows) as TWO guests, each with an own link that opens with the right name.
// Usage: node meet/guestlist.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), L = 'textarea[aria-label^="Guest names"]';
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(15000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.addInitScript(() => { if (navigator.clipboard) navigator.clipboard.writeText = async t => { window.__clip = t; }; });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.goto(base); await p.click('text=+ London'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
      const id = (/#\/p\/([a-z0-9]+)/.exec(p.url()) || [])[1];
      await p.click('text=Personal emails per guest');
      const guests = async t => { await p.fill(L, t); return (await p.locator('button:has-text("Copy email for")').allInnerTexts()).map(x => x.replace(/^.*Copy email for /, '')).join('|'); };
      const is = async (t, want) => { const got = await guests(t); ok(got === want, vw + 'px ' + JSON.stringify(t) + ' → ' + got); };
      await is('Mina\nTom', 'Mina|Tom'); await is('Mina; Tom、지민', 'Mina|Tom|지민'); await is('Mina\nmina, Tom,', 'Mina|Tom');
      await is('Mina Kim <mina@example.com>, Tom <tom@example.com>', 'Mina Kim|Tom'); await is(' , ;\n', ''); await is('Mina, Tom', 'Mina|Tom');
      // W130: pasted from an email's To line, a sheet or a list. Pre-fix LIVE: 'Kim, Mina <…>; Lee, Tom <…>' = 4 guests; a bare address went into the link and would show to every guest.
      for (const [t, want] of [['Kim, Mina <mina@example.com>; Lee, Tom <tom@example.com>', 'Mina Kim|Tom Lee'], ['"Kim, Mina" <mina@example.com>, "Lee, Tom" <tom@example.com>', 'Mina Kim|Tom Lee'], ['Kim, Mina <mina@example.com>', 'Mina Kim'],
        ['To: mina@example.com, tom.lee+x@example.com', 'Mina|Tom Lee'], ['Mina, tom@example.com', 'Mina|Tom'], ['Mina\tmina@example.com\n1. Tom (tom@example.com)\n- Ana [mailto:ana@example.com]', 'Mina|Tom|Ana'], ['Lee, PhD <l@example.com>', 'Lee'],
        ['<sam@example.com>; <sam@example.org>; sam@example.com', 'Sam|Sam 2'], ['Mina, Tom, Ana <a@example.com>', 'Mina|Tom|Ana'], ['Mina "MJ" Kim, Jean-Luc, O\'Neil, Mina@HR', 'Mina "MJ" Kim|Jean-Luc|O\'Neil|Mina@HR'], ['김민아 <mina@example.com>, 이준', '김민아|이준'], ['3D Tom, To, Al-Amin', '3D Tom|To|Al-Amin']]) await is(t, want);
      await guests('Kim, Mina <mina@example.com>; tom@example.com'); await p.click('text=Copy all personal links'); const c1 = await p.evaluate(() => window.__clip || '');
      ok(c1.split('\n').length === 2 && !/@|%40|example/.test(c1.replaceAll(base, '')), vw + 'px no address in a personal link'); await p.locator(L).scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/guestpaste-' + vw + '.png' });
      await guests('Mina, Tom');
      await p.click('text=Copy all personal links'); const clip = await p.evaluate(() => window.__clip || '');
      ok(/^Mina: \S+\?as=Mina\nTom: \S+\?as=Tom$/.test(clip), vw + 'px one link per guest');
      await p.locator(L).scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/guestlist-' + vw + '.png' });
      const back = async votes => { await p.evaluate(([i, v]) => { const d = JSON.parse(localStorage.getItem('meetMock')); d[i].votes = v; localStorage.setItem('meetMock', JSON.stringify(d)); }, [id, votes]); await p.goto('about:blank'); await p.goto(base + '#/p/' + id); await p.waitForSelector(L); };
      await back({ Tom: [] }); ok(await p.isVisible('text=1 of 2 replied') && !(await p.isVisible('.unlisted')), vw + 'px after Tom replies: 1 of 2 replied, list kept');
      await back({ 'Lee, Sam': [] }); await is('Lee, Sam\nMina', 'Lee, Sam|Mina'); ok(!(await p.isVisible('.unlisted')), vw + 'px a reply whose name has a comma can be matched');
      await p.goto('about:blank'); await p.goto(base); await p.evaluate(i => localStorage.removeItem('org_' + i), id);
      await p.goto('about:blank'); await p.goto(((clip.match(/Tom: (\S+)/) || [])[1] || base).replace(/^.*(?=#)/, base)); ok((await p.inputValue('input[aria-label="Your name"]')) === 'Tom', vw + 'px Tom\'s link knows the name');
    } catch (e) { ok(false, vw + 'px ' + e.message.split('\n')[0]); }
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
