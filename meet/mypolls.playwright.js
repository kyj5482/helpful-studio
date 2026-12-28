// "Your polls on this device": hidden on first visit; organizer + answered polls listed (localStorage only), link opens poll, × removes from list only.
// Usage: node meet/mypolls.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  // Fixtures use slots on 2027-01-12…: the app hides passed times, so the page clock is pinned before them.
  { const nc = b.newContext.bind(b); b.newContext = async o => { const x = await nc(o); await x.clock.setFixedTime(new Date(process.env.HS_PAGE_NOW || '2026-12-22T12:00:00Z')); return x; }; }
  for (const [vw, vh, scheme] of [[1000, 1000, 'light'], [390, 844, 'dark']]) {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh }, colorScheme: scheme });
    const p = await c.newPage(); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base); await p.waitForSelector('text=Who are you meeting?');
    ok(!(await p.isVisible('.mypolls')), vw + 'px no list on first visit');
    const slots = ['2027-01-12T00:00:00.000Z', '2027-01-12T01:00:00.000Z'];
    await p.evaluate(s => { localStorage.setItem('meetMock', JSON.stringify({
      aaaaaaaaaaaa: { poll: { id: 'aaaaaaaaaaaa', title: 'Kickoff with Seoul team and a very long title that should truncate nicely', slots: s, duration: 30, finalSlot: null }, org: 'tok', votes: {} },
      bbbbbbbbbbbb: { poll: { id: 'bbbbbbbbbbbb', title: 'Book club', slots: s, duration: 60, finalSlot: s[0] }, org: 'zz', votes: { Jin: [s[0]] } } }));
      localStorage.setItem('org_aaaaaaaaaaaa', 'tok'); localStorage.setItem('name_bbbbbbbbbbbb', 'Jin'); }, slots);
    // visiting each poll records its title
    await p.goto(base + '#/p/aaaaaaaaaaaa'); await p.waitForSelector('text=Kickoff with Seoul');
    await p.goto(base + '#/p/bbbbbbbbbbbb'); await p.waitForSelector('text=Book club');
    await p.goto(base + '#/'); await p.waitForSelector('.mypolls');
    ok(/Your polls on this device \(2\)/.test(await p.textContent('.mypolls summary')), vw + 'px summary shows 2');
    await p.click('.mypolls summary');
    const t = await p.textContent('.mylist');
    ok(/Book club/.test(t) && /You answered · final time set/.test(t) && /You organize/.test(t), vw + 'px titles + roles listed');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow (' + sw + ')');
    await p.screenshot({ path: out + '/mypolls-' + vw + '.png' });
    await p.click('.mylist a:has-text("Book club")'); await p.waitForSelector('text=Book club'); ok(/#\/p\/bbbbbbbbbbbb$/.test(p.url()), vw + 'px link opens poll');
    await p.goto(base + '#/'); await p.waitForSelector('.mypolls'); await p.click('.mypolls summary');
    await p.click('button[aria-label^="Remove Book club"]');
    ok(/\(1\)/.test(await p.textContent('.mypolls summary')) && !/Book club/.test(await p.evaluate(() => [...document.querySelectorAll('.mylist a')].map(a => a.textContent).join())), vw + 'px × removes from list');
    ok(await p.evaluate(() => localStorage.getItem('name_bbbbbbbbbbbb') === 'Jin'), vw + 'px removal keeps vote name');
    // W109: one slip on × lost the poll for good, also for its organizer. Undo brings it back as it was; opening the link lists it again.
    const list = () => p.evaluate(() => [...document.querySelectorAll('.mylist a')].map(a => a.textContent)), undo = p.locator('.mylist button:has-text("Undo")');
    const org = 'button[aria-label^="Remove Kickoff"]', before = (await list()).find(x => /Kickoff/.test(x)) || ''; await p.click(org);
    ok(!(await list()).length && await undo.count() === 2 && /Removed: .*Kickoff/.test(await p.textContent('.mylist')), vw + 'px every removed poll offers Undo'); await p.screenshot({ path: out + '/mypolls-undo-' + vw + '.png' });
    ok(await p.evaluate(() => /^Undo/.test(document.activeElement.textContent)), vw + 'px focus moves to Undo');
    if (await undo.count()) await undo.last().press('Enter'); const back = (await list())[0] || '';
    ok(before && back === before && /\(1\)/.test(await p.textContent('.mypolls summary')), vw + 'px Undo puts the organizer poll back as it was');
    ok(await p.evaluate(() => /^Remove Kickoff/.test(document.activeElement.getAttribute('aria-label') || '')), vw + 'px focus back on ×');
    await p.reload(); await p.waitForSelector('.mypolls'); ok(!/Book club/.test(await p.textContent('.mypolls')), vw + 'px removal survives reload');
    await p.goto(base + '#/p/bbbbbbbbbbbb'); await p.waitForSelector('text=Book club'); await p.goto(base + '#/'); await p.waitForSelector('.mypolls');
    ok(/Book club/.test(await p.textContent('.mypolls')), vw + 'px opening its link lists a removed poll again');
    // 13 hours ago on the same day is 'today', 22 hours ago is 'yesterday' (page clock 12:00 UTC = 21:00 Seoul)
    for (const [h, word] of [[13, 'today'], [22, 'yesterday']]) { await p.evaluate(h => localStorage.setItem('myPolls', JSON.stringify([{ id: 'aaaaaaaaaaaa', title: 'Kickoff', org: true, ts: Date.now() - h * 36e5 }])), h); await p.reload(); await p.waitForSelector('.mypolls');
      ok(new RegExp('organize · ' + word).test(await p.textContent('.mypolls')), vw + 'px opened ' + h + ' h ago reads ' + word); }
    // organizer self-delete: two taps (arm, confirm), poll gone from mock + list, local keys cleared
    await p.goto(base + '#/p/aaaaaaaaaaaa'); await p.waitForSelector('text=Delete this poll');
    await p.click('.delpoll summary'); const db = p.locator('.delpoll button.sec');
    await db.click(); ok(/Tap again/.test(await db.textContent()) && await p.evaluate(() => !!JSON.parse(localStorage.getItem('meetMock')).aaaaaaaaaaaa), vw + 'px first delete tap only arms');
    await db.click(); await p.waitForSelector('text=Who are you meeting?');
    ok(await p.evaluate(() => !JSON.parse(localStorage.getItem('meetMock')).aaaaaaaaaaaa && !localStorage.getItem('org_aaaaaaaaaaaa')), vw + 'px second tap deletes poll + organizer token');
    ok(!(await p.isVisible('.mypolls')) || !/Kickoff/.test(await p.textContent('.mypolls')), vw + 'px deleted poll left the device list');
    ok(!errs.length, vw + 'px no page errors ' + errs.join('; '));
    await c.close();
  }
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
