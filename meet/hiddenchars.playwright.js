// W119: a name pasted with characters nobody can see is the same guest; a blank-looking name is refused; the organizer's pasted list matches the replies.
// Usage: node meet/hiddenchars.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch(), NAME = 'input[aria-label="Your name"]', SAVE = '.bar button.big', LIST = 'textarea[aria-label^="Guest names"]';
  await Promise.all([[1000, 1000], [390, 844]].map(async ([vw, vh]) => {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const step = async (n, f) => { try { await f(); } catch (e) { ok(false, vw + 'px ' + n + ': ' + e.message.split('\n')[0]); } };
    await p.goto(base); await p.click('text=+ London'); await p.fill('#title', 'Team\u200b sync\u202e'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
    const id = (/#\/p\/([a-z0-9]+)/.exec(p.url()) || [])[1], org = await p.evaluate(i => localStorage.getItem('org_' + i), id);
    const db = () => p.evaluate(i => { const d = JSON.parse(localStorage.getItem('meetMock'))[i]; return { title: d.poll.title, names: Object.keys(d.votes) }; }, id);
    // one tab, as another person: forget who this browser is, then open the link
    const open = async (hash, asOrg) => { await p.goto('about:blank'); await p.goto(base); /* leaving the poll writes a draft: clear it from the start page */ await p.evaluate(([i, o]) => { for (const k of ['org', 'name', 'vkey', 'was']) localStorage.removeItem(k + '_' + i); if (o) localStorage.setItem('org_' + i, o); sessionStorage.clear(); }, [id, asOrg ? org : '']); await p.goto('about:blank'); await p.goto(base + '#/p/' + id + hash); await p.waitForSelector('.pinfo'); };
    ok((await db()).title === 'Team sync', vw + 'px poll name is clean ' + JSON.stringify((await db()).title));
    await step('blank', async () => { await open(''); await p.click('.slot >> nth=1'); await p.fill(NAME, '\u200b\u3164'); await p.click(SAVE); await p.waitForSelector('text=Enter your name first', { timeout: 3000 }); ok(!(await db()).names.length, vw + 'px a blank-looking name is asked for again'); });
    await step('save', async () => { await open(''); await p.click('.slot >> nth=1'); await p.fill(NAME, 'Mina\u200b'); await p.click(SAVE); await p.waitForSelector('.bar button.saved'); ok((await db()).names.join() === 'Mina', vw + 'px saved as plain Mina ' + JSON.stringify((await db()).names));
      await p.reload(); await p.waitForSelector('.rmv button'); ok(true, vw + 'px after a reload the page still knows the answer is theirs'); });
    await step('second', async () => { await open('', false); await p.click('.slot >> nth=2'); await p.fill(NAME, 'Mi\u200bna'); await p.click(SAVE); await p.waitForSelector('text=already answered this poll', { timeout: 3000 }); ok((await db()).names.length === 1, vw + 'px the same-looking name is asked about, not added twice'); });
    await step('personal link', async () => { await open('?as=' + encodeURIComponent('Mina\u200b')); ok((await p.inputValue(NAME)) === 'Mina' && await p.locator('.slot.mine').count() === 1, vw + 'px a personal link with a hidden character finds the answer'); });
    await step('list', async () => { await open('', true); await p.waitForSelector(LIST, { state: 'attached' }); await p.evaluate(s => { for (let e = document.querySelector(s); e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; }, LIST);
      await p.fill(LIST, '\u200bMina\u200b, Tom'); ok(/1 of 2 replied/.test(await p.innerText('#app')), vw + 'px a list pasted from a chat: Mina is marked as replied'); await p.locator(LIST).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({ path: out + '/hiddenchars-' + vw + '.png' }); });
    ok(!errs.length, vw + 'px no page errors ' + errs.join('|')); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
