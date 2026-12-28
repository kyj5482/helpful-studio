// W141: 'Create poll' pressed again after the reply got lost must not make a second poll (the first one could not be deleted by anyone for 30 days).
// The page talks to our real Worker code with a real SQL database, both inside this test: nothing reaches the server.
// Usage: node --no-warnings meet/onepoll.playwright.js [meetUrl] [shotDir]
const { chromium } = require('playwright'), { DatabaseSync } = require('node:sqlite'), fs = require('fs'), path = require('path');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], API = path.join(__dirname, '../meet-api/');
(async () => {
  const worker = (await import('file://' + API + 'worker.js')).default, b = await chromium.launch(); let bad = 0, ip = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  await Promise.all([390, 1000].flatMap(w => ['lost reply', 'reload while creating', 'copied tab', 'fix it, nothing changed', 'same poll on purpose'].map(async kind => {
    const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(API + 'schema.sql', 'utf8')); const t = (x, m) => ok(x, w + ' ' + kind + ': ' + m);
    const stmt = (q, a = []) => ({ bind: (...v) => stmt(q, v), first: async () => db.prepare(q).get(...a) ?? null, all: async () => ({ results: db.prepare(q).all(...a) }), run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }) });
    const DB = { prepare: q => stmt(q), batch: async l => { const r = []; for (const s of l) r.push(await s.run()); return r; } }, polls = () => db.prepare('SELECT id,title FROM polls').all();
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' }); let lose = false;
    await c.route('**/api/**', async r => { const q = r.request(), u = new URL(q.url()); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (u.pathname === '/api/v') return r.fulfill({ status: 200, headers: cors, body: '' });
      const a = await worker.fetch(new Request(q.url(), { method: q.method(), body: q.postData() || undefined, headers: { 'CF-Connecting-IP': '16.1.0.' + ++ip } }), { DB }); // the server did its work …
      if (lose && q.method() === 'POST') return lose === 'hang' ? undefined : r.abort('connectionreset'); // … and the answer never arrives
      return r.fulfill({ status: a.status, headers: cors, contentType: 'application/json', body: await a.text() }).catch(() => {}); });
    const open = async () => { const p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => t(false, 'page error ' + e.message)); return p; };
    const ready = p => p.waitForSelector('.ac[data-k]'), go = p => p.locator('#app button.big', { hasText: 'Create poll' }), here = async p => { await p.waitForSelector('.sharebtns'); return p.evaluate(() => location.hash.match(/p\/([a-z0-9]+)/)[1]); };
    try {
      const p = await open(); await p.goto(U); await ready(p); if (kind !== 'reload while creating') await p.fill('#title', 'Kickoff'); // reload: an untouched form, which has no draft by itself
      if (kind === 'lost reply') {
        lose = true; await go(p).click(); await p.waitForFunction(() => /No connection/.test(document.querySelector('#app').innerText)); t(polls().length === 1, 'the server has the poll, the page does not know');
        if (S) await p.screenshot({ path: `${S}/onepoll-lost-${w}.png` }); lose = false; await go(p).click(); const id = await here(p); t(polls().length === 1 && polls()[0].id === id, 'pressed again: still one poll (' + polls().length + ')');
        if (S) await p.screenshot({ path: `${S}/onepoll-ready-${w}.png` });
        const key = await p.evaluate(i => localStorage.getItem('org_' + i), id), d = await worker.fetch(new Request('https://x/api/polls/' + id + '/delete', { method: 'POST', body: JSON.stringify({ orgToken: key }) }), { DB }); t(d.status === 200 && !polls().length, 'its organizer key works: deleted, nothing left behind'); }
      if (kind === 'reload while creating') {
        lose = 'hang'; await go(p).click(); for (let i = 0; i < 50 && !polls().length; i++) await p.waitForTimeout(100); lose = false; await p.reload(); await ready(p); await go(p).click(); await here(p); t(polls().length === 1, 'reloaded and pressed again: one poll (' + polls().length + ')'); }
      if (kind === 'copied tab') {
        await p.reload(); await ready(p); const copy = await p.evaluate(() => ({ ...sessionStorage })), q = await open(); await q.addInitScript(o => { if (!sessionStorage.length) for (const k in o) sessionStorage.setItem(k, o[k]); }, copy);
        await q.goto(U); await ready(q); t(await q.inputValue('#title') === 'Kickoff', 'the copy has the same form'); await go(p).click(); const one = await here(p); await go(q).click(); t(await here(q) === one && polls().length === 1, 'created in both tabs: one poll (' + polls().length + ')'); }
      if (kind === 'fix it, nothing changed') {
        await go(p).click(); const one = await here(p); await p.locator('.fixrow button', { hasText: 'Fix it' }).click(); await p.waitForSelector('#title'); await ready(p); await go(p).click(); await p.waitForFunction(o => /p\/[a-z0-9]/.test(location.hash) && !location.hash.includes(o), one); await p.waitForSelector('.oldver button');
        t(polls().length === 2, 'the corrected poll is a poll of its own'); const del = p.locator('.oldver button'); await del.click(); await del.click(); await p.waitForFunction(() => /is deleted/.test(document.querySelector('.oldver').textContent)); t(polls().length === 1 && polls()[0].id !== one, 'deleting the first version leaves the new one'); }
      if (kind === 'same poll on purpose') { await go(p).click(); const one = await here(p); await p.goto('about:blank'); await p.goto(U); await ready(p); await p.fill('#title', 'Kickoff'); await go(p).click(); t(await here(p) !== one && polls().length === 2, 'a new form is a new poll, also with the same name and times'); }
    } catch (e) { t(false, e.message.split('\n')[0]); } await c.close(); })));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
