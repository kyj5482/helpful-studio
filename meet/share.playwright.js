// Sharing safety: the organizer's address bar must be the plain guest link (no ?o= key), and a 2nd guest with the same name must not silently replace the first answer.
// Usage: node meet/share.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }); await c.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await c.newPage(); p.setDefaultTimeout(8000); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(base); await p.click('text=+ London'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
    const id = (/#\/p\/([a-z0-9]+)/.exec(p.url()) || [])[1];
    ok(new RegExp('#/p/' + id + '$').test(p.url()), vw + 'px address bar after create is the plain guest link');
    await p.reload(); ok(await p.waitForSelector('text=Your poll is ready').then(() => true, () => false), vw + 'px reload keeps organizer controls');
    await step('private organizer link', async () => {
      let l = ''; // both widths run at once and share one clipboard → copy again if the other one's link landed in between
      for (let i = 0; i < 5 && !l.includes('#/p/' + id); i++) { await p.click('button:has-text("Copy organizer link")'); l = await p.evaluate(() => navigator.clipboard.readText()); }
      ok(l.includes('#/p/' + id + '?o='), vw + 'px organizer link is still available on purpose');
      await p.evaluate(i => localStorage.removeItem('org_' + i), id); await p.goto('about:blank'); await p.goto(base + l.slice(l.indexOf('#'))); await p.waitForSelector('text=Your poll is ready');
      ok(!/[?&]o=/.test(p.url()), vw + 'px opening the organizer link on another device works and drops the key from the address bar'); });
    await p.screenshot({ path: out + '/share-' + vw + '.png' });
    // Tom answered elsewhere; a different Tom opens the plain guest link.
    const first = await p.evaluate(i => { const d = JSON.parse(localStorage.getItem('meetMock')); const s = d[i].poll.slots; d[i].votes = { Tom: [s[0]] }; localStorage.setItem('meetMock', JSON.stringify(d)); localStorage.removeItem('org_' + i); localStorage.removeItem('name_' + i); return s[0]; }, id);
    const tom = n => p.evaluate(([i, n]) => { const v = JSON.parse(localStorage.getItem('meetMock'))[i].votes[n]; return JSON.stringify((v && v.slots) || v || null); }, [id, n]);
    await p.goto('about:blank'); await p.goto(base + '#/p/' + id); await p.click('.slot >> nth=1'); await p.fill('input[aria-label="Your name"]', 'Tom'); await p.click('.bar button.big'); await p.waitForTimeout(500);
    ok((await tom('Tom')) === JSON.stringify([first]), vw + 'px a second "Tom" does not overwrite the first Tom');
    await step('same-name notice', async () => { ok(await p.isVisible('.bar .dup'), vw + 'px same-name notice is shown'); await p.screenshot({ path: out + '/share-dup-' + vw + '.png' });
      await p.fill('input[aria-label="Your name"]', 'Tom K'); ok(!(await p.isVisible('.bar .dup')), vw + 'px notice goes away when the name changes');
      await p.click('.bar button.big'); await p.waitForSelector('.bar button.saved'); ok((await tom('Tom K')) !== 'null' && (await tom('Tom')) === JSON.stringify([first]), vw + 'px "Tom K" saves next to Tom');
      await p.click('.slot >> nth=2'); await p.click('.bar button.big'); await p.waitForSelector('.bar button.saved'); ok(!(await p.isVisible('.bar .dup')), vw + 'px editing your own answer never asks');
      await p.evaluate(i => localStorage.removeItem('name_' + i), id); await p.reload(); await p.click('.slot >> nth=1'); await p.fill('input[aria-label="Your name"]', 'Tom'); await p.click('.bar button.big'); await p.waitForSelector('.bar .dup'); await p.click('.bar button.big'); await p.waitForSelector('.bar button.saved');
      ok((await tom('Tom')) !== JSON.stringify([first]), vw + 'px the same Tom on a new device can replace on a second tap'); });
    // 12-22 QA: the organizer sets the final time while a guest still has the poll open → Save must show that time and say the answer was not saved.
    for (const [kind, hash, name] of [['open grid', '', 'Late Ann'], ['one-tap email card', '?as=Late%20Bo&slot=1', 'Late Bo']]) await step('late save, ' + kind, async () => {
      await p.evaluate(i => { const d = JSON.parse(localStorage.getItem('meetMock')); d[i].poll.finalSlot = null; localStorage.setItem('meetMock', JSON.stringify(d)); localStorage.removeItem('name_' + i); }, id);
      await p.goto('about:blank'); await p.goto(base + '#/p/' + id + hash);
      if (hash) await p.waitForSelector('text=Yes, save'); else { await p.click('.slot >> nth=1'); await p.fill('input[aria-label="Your name"]', name); }
      await p.evaluate(i => { const d = JSON.parse(localStorage.getItem('meetMock')); d[i].poll.finalSlot = d[i].poll.slots[0]; localStorage.setItem('meetMock', JSON.stringify(d)); }, id);
      await p.click(hash ? 'text=Yes, save' : '.bar button.big'); const card = await p.waitForSelector('.card.final').then(() => true, () => false);
      ok(card && await p.isVisible('.card.final .late'), vw + 'px ' + kind + ': late guest sees the final time and that the answer was not saved');
      ok((await tom(name)) === 'null' && !(await p.isVisible('.bar button.big')) && !(await p.isVisible('text=Yes, save')), vw + 'px ' + kind + ': nothing saved, no dead Save button'); await p.waitForTimeout(600); await p.screenshot({ path: out + '/share-late-' + (hash ? 'quick-' : '') + vw + '.png' }); });
    // 12-22 W12: the organizer's page is left open while answers arrive → picking a time must use the current answers, not the ones loaded with the page.
    const db = f => p.evaluate(([i, src]) => { const d = JSON.parse(localStorage.getItem('meetMock')); (0, eval)('(' + src + ')')(d[i]); localStorage.setItem('meetMock', JSON.stringify(d)); }, [id, f.toString()]);
    const fin = () => p.evaluate(i => JSON.parse(localStorage.getItem('meetMock'))[i].poll.finalSlot, id), pick = 'button:has-text("Pick this time")';
    const openOrg = async () => { await db(x => { x.poll.finalSlot = null; x.votes = { Ann: [x.poll.slots[0]] }; }); await p.evaluate(i => localStorage.setItem('org_' + i, JSON.parse(localStorage.getItem('meetMock'))[i].org), id); await p.goto('about:blank'); await p.goto(base + '#/p/' + id); await p.waitForSelector(pick); };
    await step('new answer that cannot make it', async () => { await openOrg(); await db(x => { x.votes.Ben = [x.poll.slots[1]]; }); await p.click(pick); await p.waitForTimeout(500);
      ok((await fin()) === null && await p.isVisible('.newans') && /Ben/.test(await p.innerText('.newans')), vw + 'px a new "can\'t" answer stops the pick and is named'); await p.screenshot({ path: out + '/share-newans-' + vw + '.png' });
      await p.click(pick); await p.waitForSelector('.card.final'); ok((await fin()) !== null && /Can't make it: (Ann|Ben)/.test(await p.innerText('.card.final')), vw + 'px second tap sets the time with the current list'); });
    await step('new answer that can make it', async () => { await openOrg(); await db(x => { x.votes.Cy = [x.poll.slots[0]]; }); await p.click(pick); await p.waitForSelector('.card.final');
      ok(/Can make it:\s*Ann, Cy/.test(await p.innerText('.card.final')), vw + 'px a new "yes" is on the final card without an extra tap'); });
    await step('final time set on another device', async () => { await openOrg(); await db(x => { x.poll.finalSlot = x.poll.slots[2]; }); await p.click(pick); await p.waitForSelector('.card.final');
      ok((await fin()) === (await p.evaluate(i => JSON.parse(localStorage.getItem('meetMock'))[i].poll.slots[2], id)), vw + 'px a time already set on another device is not overwritten'); });
    await step('coming back to the tab', async () => { await openOrg(); await db(x => { x.votes.Dee = [x.poll.slots[0]]; }); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(500);
      ok(/Replied: Ann, Dee/.test(await p.innerText('#app')), vw + 'px returning to the tab shows new answers'); });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow (' + sw + ')'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
