// W78: a slow answer for a page the visitor already left must not replace the page they are on now. Also: a name that ends in '.' survives its personal link; glued punctuation does not.
// Usage: node meet/leave.playwright.js [meetUrl] [shotDir]   (every API call is faked; nothing reaches the real server)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3] || 'shots', A = 'leaveaaa0001', B = 'leavebbb0002'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / H) * H, slots = [30, 31, 32].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch(), names = { [A]: 'Alpha call', [B]: 'Bravo call' };
  await Promise.all([[1000, 900], [390, 844]].map(async ([vw, vh]) => {
    const step = async (what, f) => {
      const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => errs.push(e.message));
      const held = {}, hold = {}; // hold[id] = keep the answer back until free(id)
      const free = id => { hold[id] = false; (held[id] || []).splice(0).forEach(go => go()); };
      try {
        await p.route('**/api/**', async r => { const q = r.request(), path = new URL(q.url()).pathname, id = path.split('/')[3] || 'new', send = (status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
          if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
          if (hold[id]) await new Promise(go => (held[id] = held[id] || []).push(go));
          if (id === 'new' && path === '/api/polls') return send(200, { id: B, orgToken: 'abcdefgh23456789' });
          return names[id] ? send(200, { poll: { id, title: names[id], slots, duration: 60, finalSlot: null, orgTz: 'Asia/Seoul' }, votes: [] }) : send(404, { error: 'Poll not found or expired' }); });
        const has = id => p.waitForFunction(t => document.querySelector('#app').innerText.includes(t), names[id]);
        const waiting = async id => { for (let i = 0; i < 160 && !(held[id] || []).length; i++) await p.waitForTimeout(50); if (!(held[id] || []).length) throw new Error('no request for ' + id); };
        const settle = () => p.waitForTimeout(700); // long enough for a late answer to be drawn
        await f({ p, hold, free, has, waiting, settle, text: () => p.innerText('#app'), bars: () => p.locator('body > .bar').count() });
      } catch (e) { ok(false, vw + 'px ' + what + ': ' + e.message.split('\n')[0]); }
      ok(!errs.length, vw + 'px ' + what + ': no page errors ' + errs.join('|')); await c.close();
    };
    await Promise.all([
      step('Back while a poll loads', async ({ p, hold, free, waiting, settle, text, bars }) => {
        await p.goto(base); await p.waitForSelector('#hero'); hold[A] = true; await p.evaluate(h => { location.hash = h; }, '#/p/' + A); await waiting(A);
        await p.goBack(); await p.waitForSelector('#hero', { state: 'visible' }); await p.waitForSelector('.cal, .calendar, input'); free(A); await settle();
        const t = await text(); await p.screenshot({ path: out + '/leave-back-' + vw + '.png' });
        ok(!t.includes(names[A]) && await p.locator('#app input').count() > 0, vw + 'px Back: the form stays when the late poll arrives'); ok(await bars() === 0, vw + 'px Back: no Save bar over the form'); }),
      step('another poll opened while one loads', async ({ p, hold, free, has, waiting, settle, text, bars }) => {
        hold[A] = true; await p.goto(base + '#/p/' + A); await waiting(A); await p.evaluate(h => { location.hash = h; }, '#/p/' + B); await has(B); free(A); await settle();
        const t = await text(); await p.screenshot({ path: out + '/leave-other-' + vw + '.png' });
        ok(t.includes(names[B]) && !t.includes(names[A]), vw + 'px other poll: the one in the address stays'); ok(await bars() === 1, vw + 'px other poll: one Save bar (' + await bars() + ')'); }),
      step('a missing poll answered late', async ({ p, hold, free, has, waiting, settle, text }) => {
        hold.leavezzz0003 = true; await p.goto(base + '#/p/leavezzz0003'); await waiting('leavezzz0003'); await p.evaluate(h => { location.hash = h; }, '#/p/' + B); await has(B); free('leavezzz0003'); await settle();
        ok(!/not found/.test(await text()), vw + 'px late "not found" does not replace a good poll'); }),
      step('left while Creating…', async ({ p, hold, free, has, waiting, settle, text }) => {
        await p.goto(base + '#/?tz=Europe/London&g=Asia/Seoul'); hold.new = true; await p.click('button:has-text("Create poll")'); await waiting('new'); await p.evaluate(h => { location.hash = h; }, '#/p/' + A); await has(A); free('new'); await settle();
        ok((await text()).includes(names[A]) && (await p.evaluate(() => location.hash)).includes(A), vw + 'px a poll created late does not pull the visitor away'); ok(/Your poll is ready/.test(await p.innerText('#toast')), vw + 'px it says where the new poll is');
        ok(await p.evaluate(id => !!localStorage.getItem('org_' + id) && localStorage.getItem('myPolls').includes(id), B), vw + 'px the new poll and its key are kept'); }),
      step('left while Deleting…', async ({ p, hold, free, has, waiting, settle, text }) => {
        await p.goto(base + '#/p/' + A + '?o=abcdefgh23456789'); await has(A); const d = p.locator('button:has-text("Delete")').last(); await d.evaluate(x => { const q = x.closest('details'); if (q) q.open = true; }); await d.click(); hold[A] = true; await p.click('button:has-text("Tap again to delete")'); await waiting(A);
        await p.evaluate(h => { location.hash = h; }, '#/p/' + B); await has(B); free(A); await settle(); ok((await text()).includes(names[B]) && (await p.evaluate(() => location.hash)).includes(B), vw + 'px a late delete does not pull the visitor away'); }),
      step('same poll, normal way', async ({ p, has, bars }) => { await p.goto(base + '#/p/' + A); await has(A); ok(await bars() === 1, vw + 'px the plain link still opens with one Save bar'); }),
      ...[['?as=Mina.', 'Mina'], ['?slot=1&as=Mina).', 'Mina'], ['?as=Sam%20Jr%2E', 'Sam Jr.'], ['?as=J.%20Lee', 'J. Lee'], ['?as=Bo%20%28PM%29.', 'Bo (PM)']].map(([qs, want]) => step('name in ' + qs, async ({ p, has }) => {
        await p.goto(base + '#/p/' + A + qs); await has(A); const got = await p.evaluate(() => [...document.querySelectorAll('#app input, .bar input')].map(i => i.value).filter(Boolean).join('|')); ok(got.split('|').includes(want), vw + 'px ' + qs + ' → "' + want + '" (got "' + got + '")'); })),
    ]);
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
