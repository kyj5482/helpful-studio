// W24: a guest who saved as 'Tmo' and corrects the name to 'Tom' must end up as ONE answer; a second person on the same device must still get their own.
// Usage: node meet/rename.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), NAME = 'input[aria-label="Your name"]', SAVE = '.bar button.big', FIX = '.bar .fix';
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(base); await p.click('text=+ London'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
    const id = (/#\/p\/([a-z0-9]+)/.exec(p.url()) || [])[1];
    const names = () => p.evaluate(i => Object.keys(JSON.parse(localStorage.getItem('meetMock'))[i].votes).sort().join(','), id);
    const open = async (hash = '', votes = {}) => { await p.evaluate(([i, v]) => { const d = JSON.parse(localStorage.getItem('meetMock')); if (v) d[i].votes = v; localStorage.setItem('meetMock', JSON.stringify(d)); for (const k of ['org', 'name', 'vkey', 'was']) if (v || k === 'org') localStorage.removeItem(k + '_' + i); }, [id, votes]); await p.goto('about:blank'); await p.goto(base + '#/p/' + id + hash); await p.waitForSelector(NAME); };
    const saved = () => p.waitForSelector('.bar button.saved'), answer = async n => { await p.click('.slot >> nth=1'); await p.fill(NAME, n); await p.click(SAVE); await saved(); };
    await step('typo', async () => { await open(); await answer('Tmo'); ok(!(await p.isVisible(FIX)), vw + 'px no question while the name is unchanged');
      await p.fill(NAME, 'Tom'); const asked = await p.isVisible(FIX); ok(asked && /Tmo/.test(await p.innerText(FIX)), vw + 'px changing the name says what happens to Tmo'); await p.screenshot({ path: out + '/rename-' + vw + '.png' });
      const box = await p.locator('.bar').boundingBox(); ok(box.x >= 0 && box.x + box.width <= vw && box.y + box.height <= vh, vw + 'px the bar fits the screen');
      await p.click(SAVE); await saved(); ok((await names()) === 'Tom', vw + 'px one person = one answer (' + await names() + ')'); });
    await step('reload', async () => { await open('', null); ok((await p.inputValue(NAME)) === 'Tom' && (await p.locator('.slot.mine').count()) === 1, vw + 'px fixed name and picks are there after a reload'); });
    await step('second person', async () => { await open(); await answer('Ann'); await p.fill(NAME, 'Bob'); await p.click(FIX + ' button', { timeout: 2000 }); await saved(); ok((await names()) === 'Ann,Bob', vw + 'px a second person on the same device keeps both answers'); });
    await step('second person, no picks', async () => { await open(); await answer('Ann'); await p.click('.slot >> nth=1'); await p.fill(NAME, 'Bob'); await p.click(FIX + ' button', { timeout: 2000 }); await p.click(SAVE); await saved(); ok((await names()) === 'Ann,Bob', vw + 'px …also when Bob can make none (two taps)'); });
    await step('fixed name taken', async () => { await open('', { Tom: [] }); await answer('Tmo'); await p.fill(NAME, 'Tom'); await p.click(SAVE); await p.waitForSelector('.bar .dup:not(.fix):visible'); ok((await names()) === 'Tmo,Tom' && !(await p.isVisible(FIX)), vw + 'px name already used: asked first, nothing changed, one message'); await p.screenshot({ path: out + '/rename-taken-' + vw + '.png' });
      await p.click(SAVE); await saved(); ok((await names()) === 'Tom', vw + 'px second tap: one answer'); });
    await step('email link', async () => { await open('?as=Tmo&slot=1'); await p.click('text=Yes, save'); await saved(); await p.fill(NAME, 'Tom'); await p.click(SAVE); await saved(); ok((await names()) === 'Tom' && /Saved, Tom/.test(await p.innerText('#app')), vw + 'px one-tap answer: name fixed');
      await open('?as=Tmo&slot=2', null); await p.click('text=Yes, save'); await saved(); ok((await names()) === 'Tom', vw + 'px the same email link later does not bring Tmo back (' + await names() + ')'); });
    // W25: the organizer invited 'Tmo', who answered as 'Tom': say so, and correcting the list settles it.
    await step('organizer list', async () => { const U = '.unlisted', L = 'textarea[aria-label^="Guest names"]', reply = async (list, votes, me = '') => { await p.evaluate(([i, l, v, m]) => { const d = JSON.parse(localStorage.getItem('meetMock')); d[i].votes = v; localStorage.setItem('meetMock', JSON.stringify(d)); localStorage.setItem('org_' + i, d[i].org); localStorage.setItem('guests_' + i, l); m ? localStorage.setItem('name_' + i, m) : localStorage.removeItem('name_' + i); }, [id, list, votes, me]); await p.goto('about:blank'); await p.goto(base + '#/p/' + id); await p.waitForSelector(L); };
      await reply('Tmo\nAnn', { Tom: [], Ann: [] }); const said = await p.isVisible(U) ? await p.innerText(U) : ''; ok(/: Tom\./.test(said), vw + 'px organizer sees that Tom replied but is not on the list (' + said + ')');
      await p.locator(L).scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/unlisted-' + vw + '.png' });
      await p.fill(L, 'Tom\nAnn'); ok(!(await p.isVisible(U)) && await p.isVisible('text=2 of 2 replied'), vw + 'px correcting the list: 2 of 2 replied, note gone');
      await reply('tom\nBo', { Tom: [] }); ok(!(await p.isVisible(U)), vw + 'px no note when every reply is on the list');
      await reply('Bo', { Jin: [] }, 'Jin'); ok(!(await p.isVisible(U)), vw + 'px the organizer\'s own answer is not listed'); });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
