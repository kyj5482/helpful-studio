// W116: a guest who answered can take the answer back with two taps, also after the final time; only in the browser that holds the proof.
// Usage: node meet/remove.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), NAME = 'input[aria-label="Your name"]', SAVE = '.bar button.big', RM = '.rmv button';
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(base); await p.click('text=+ London'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
    const id = (/#\/p\/([a-z0-9]+)/.exec(p.url()) || [])[1];
    const names = () => p.evaluate(i => Object.keys(JSON.parse(localStorage.getItem('meetMock'))[i].votes).sort().join(','), id);
    const kept = () => p.evaluate(i => ['name', 'vkey', 'was'].map(k => localStorage.getItem(k + '_' + i) || '').join(''), id);
    const open = async (votes, hash = '') => { await p.evaluate(([i, v]) => { const d = JSON.parse(localStorage.getItem('meetMock')); if (v) { d[i].votes = v; d[i].poll.finalSlot = null; } localStorage.setItem('meetMock', JSON.stringify(d)); for (const k of ['org', 'name', 'vkey', 'was']) if (v || k === 'org') localStorage.removeItem(k + '_' + i); }, [id, votes]); await p.goto('about:blank'); await p.goto(base + '#/p/' + id + hash); await p.waitForSelector('.pinfo'); };
    const answer = async n => { await p.click('.slot >> nth=1'); await p.fill(NAME, n); await p.click(SAVE); await p.waitForSelector('.bar button.saved'); };
    const gone = () => p.waitForFunction(() => !document.querySelector('.rmv'));
    await step('open poll', async () => { await open({ Bo: [] }); ok(!(await p.isVisible(RM)), vw + 'px no button before an answer'); await answer('Mina');
      await p.locator(RM).scrollIntoViewIfNeeded(); ok(/Mina/.test(await p.innerText('.rmv')), vw + 'px after Save the page names the answer'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/remove-' + vw + '.png' });
      const r = await p.locator(RM).boundingBox(), bar = await p.locator('.bar').boundingBox(); ok(r.height >= 32 && (vw > 600 || r.y + r.height <= bar.y), vw + 'px the button is tall enough and not under the save bar');
      await p.click(RM); ok((await names()) === 'Bo,Mina' && /Tap again/.test(await p.innerText(RM)), vw + 'px one tap removes nothing');
      await p.click(RM); await gone(); ok((await names()) === 'Bo' && !(await kept()), vw + 'px two taps: Mina is gone, Bo stays, nothing about Mina is left in the browser (' + await names() + ')');
      ok(!(await p.locator('.slot.mine').count()) && !(await p.inputValue(NAME)) && !/Your unsaved answer|Mina/.test(await p.innerText('#app')), vw + 'px the page is a fresh poll'); await p.screenshot({ path: out + '/removed-' + vw + '.png' });
      await p.reload(); await p.waitForSelector('.pinfo'); ok(!/Your unsaved answer/.test(await p.innerText('#app')) && !(await p.inputValue(NAME)), vw + 'px …also after a reload'); await answer('Mina'); ok((await names()) === 'Bo,Mina', vw + 'px answering again works'); });
    await step('final time set', async () => { await open({}); await answer('Mina'); await p.evaluate(i => { const d = JSON.parse(localStorage.getItem('meetMock')); d[i].poll.finalSlot = d[i].poll.slots[1]; localStorage.setItem('meetMock', JSON.stringify(d)); }, id);
      await open(null); await p.waitForSelector('.card.final'); await p.locator(RM).scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/remove-final-' + vw + '.png' }); await p.click(RM); await p.click(RM); await gone(); ok((await names()) === '' && await p.isVisible('.card.final'), vw + 'px works after the final time'); });
    await step('no proof', async () => { await open({ Mina: [] }, '?as=Mina'); ok(!(await p.isVisible(RM)), vw + 'px knowing a name shows no button'); });
    await step('changed elsewhere', async () => { await open({}); await answer('Mina'); await p.evaluate(i => localStorage.setItem('vkey_' + i, 'old'), id); await open(null); await p.click(RM); await p.click(RM); await p.waitForSelector('text=Not your answer'); ok((await names()) === 'Mina' && await p.isEnabled(RM), vw + 'px refused by the server: says so, answer stays'); });
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= vw, vw + 'px no horizontal overflow'); ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
