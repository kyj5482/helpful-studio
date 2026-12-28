// A poll lives for days: times that have already passed must not be offered to guests, recommended to the organizer or put in emails.
// Usage: node meet/past.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, now = Math.floor(Date.now() / H) * H, at = h => new Date(now + h * H).toISOString();
  const S = [at(-26), at(-25), at(-1), at(22), at(23), at(46)], ID = 'pastpoll0001'; // 3 gone, 3 to come
  const b = await chromium.launch();
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(6000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(base);
    const open = async (o, hash = '') => { await p.evaluate(([id, o]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [id]: { poll: { id, title: 'Kickoff', slots: o.slots, duration: 60, finalSlot: o.fin || null }, org: 'tok', votes: o.votes || {} } })); if (o.org) localStorage.setItem('org_' + id, 'tok'); if (o.me) localStorage.setItem('name_' + id, o.me); }, [ID, o]);
      await p.goto('about:blank'); await p.goto(base + '#/p/' + ID + hash); await p.waitForSelector('text=Kickoff'); };
    const seen = () => p.$$eval('.slot', a => a.map(x => x.dataset.s)), votes = n => p.evaluate(([i, n]) => { const v = JSON.parse(localStorage.getItem('meetMock'))[i].votes[n]; return (v && v.slots) || v || null; }, [ID, n]);
    const shot = n => p.screenshot({ path: out + '/past-' + n + '-' + vw + '.png', fullPage: true });
    await step('guest grid', async () => { await open({ slots: S }); ok(JSON.stringify(await seen()) === JSON.stringify(S.slice(3)), vw + 'px guest is offered only times still to come');
      ok(/3 earlier times have passed/.test(await p.innerText('#app')), vw + 'px says how many times are gone'); await shot('guest');
      await p.click('.slot >> nth=0'); await p.fill('input[aria-label="Your name"]', 'Ann'); await p.click('.bar button.big'); await p.waitForSelector('.bar button.saved'); ok(JSON.stringify(await votes('Ann')) === JSON.stringify([S[3]]), vw + 'px guest can still answer'); });
    await step('returning guest', async () => { await open({ slots: S, votes: { Ann: [S[0], S[4]] }, me: 'Ann' }); ok((await p.innerText('.bar button.big')) === 'Saved ✓', vw + 'px an old pick that has passed does not look like an unsaved change'); });
    await step('email link', async () => { await open({ slots: S }, '?as=Bo&slot=0'); ok(!(await p.isVisible('text=Yes, save')), vw + 'px one-tap card is not shown for a time that has passed'); ok(await p.isVisible('text=The time in your link has already passed'), vw + 'px one-tap guest is told why'); await shot('link');
      await open({ slots: S }, '?as=Bo&slot=4'); await p.click('text=Yes, save'); await p.waitForSelector('text=Saved, Bo'); ok(JSON.stringify(await votes('Bo')) === JSON.stringify([S[4]]), vw + 'px one-tap link to a coming time still saves that time'); });
    await step('organizer', async () => { await open({ slots: S, votes: { Ann: [S[0], S[1], S[4]], Bo: [S[0], S[1]] }, org: true }); const n = await p.locator('ol.best li').count(); ok(n === 1, vw + 'px best times leave out passed ones (' + n + ' listed)');
      const html = await p.inputValue('details:has(> summary:text-is("Preview email HTML")) textarea'), idx = [...html.matchAll(/slot=(\d+)/g)].map(m => +m[1]); ok(JSON.stringify(idx) === '[3,4,5]', vw + 'px email offers only coming times, links keep their numbers (' + idx + ')'); await shot('org');
      await p.click('button:has-text("Pick this time")'); await p.waitForSelector('.card.final'); ok(true, vw + 'px organizer can pick a coming time'); });
    await step('time passes while the tab is open', async () => { await open({ slots: S, votes: { Ann: [S[3]] }, org: true }); await p.evaluate(t => { const r = Date.now; Date.now = () => r() + t; }, 23 * H); await p.click('button:has-text("Pick this time")'); await p.waitForTimeout(400);
      ok(!(await p.isVisible('.card.final')), vw + 'px a time that passed while the page was open cannot be picked'); });
    await step('all gone', async () => { await open({ slots: S.slice(0, 3), votes: { Ann: [S[0]] } }); ok(await p.isVisible('text=All times in this poll have passed') && !(await p.isVisible('.bar button.big')) && !(await seen()).length, vw + 'px guest: all passed is said plainly, no dead Save button'); await shot('allgone');
      await open({ slots: S.slice(0, 3), votes: { Ann: [S[0]] }, org: true }); ok(await p.isVisible('a:has-text("Make a new poll")') && !(await p.isVisible('text=Your poll is ready')), vw + 'px organizer: offered a new poll, not "share it"'); await shot('allgone-org'); });
    await step('final time in the past', async () => { await open({ slots: S, votes: { Ann: [S[0]] }, fin: S[0] }); ok(await p.isVisible('.card.final') && /This meeting is over[^]*Said yes:\s*Ann/.test(await p.innerText('.card.final')), vw + 'px a finished meeting still shows its final card'); });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
