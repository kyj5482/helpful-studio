// W33: the poll is deleted while a guest (or a second organizer tab) has it open; and browsers that block site storage.
// Usage: node meet/gone.playwright.js [meetUrl] [shotDir]   (API answers are faked in the page; nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'gonepoll0001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
  const see = (p, t) => p.locator('text=' + t).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  const page = async (w, blocked) => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), st = { gone: false, final: null, votes: [{ name: 'Lee', slots: [T[1]] }], errs: [] };
    p.on('pageerror', e => st.errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    if (blocked) await p.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } }); });
    await p.route(/overlap-api|\/api\/polls/, async r => {
      const q = r.request(), h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, j = (o, s = 200) => r.fulfill({ status: s, headers: h, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); const u = new URL(q.url()).pathname, d = q.postDataJSON?.() || {};
      if (!u.startsWith('/api/polls')) return j({});
      if (u === '/api/polls') { st.made = d; return j({ id: ID, orgToken: KEY }); }
      if (st.gone) return j({ error: 'Poll not found or expired' }, 404);
      if (u.endsWith('/votes')) { st.votes = st.votes.filter(v => v.name !== d.name).concat({ name: d.name, slots: d.slots }); return j({ ok: true, key: 'k1' }); }
      if (u.endsWith('/finalize')) { if (d.orgToken !== KEY) return j({ error: 'Not the organizer' }, 403); st.final = d.slot; return j({ ok: true }); }
      return j({ poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: st.final, orgTz: 'America/Los_Angeles' }, votes: st.votes });
    });
    return { c, p, st };
  };
  const slot = p => p.locator('.slot[data-s]').first().click(), save = p => p.locator('.bar button.big').click();
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await Promise.all([390, 1000].map(async w => {
    { // guest saves after the poll was deleted
      const { c, p, st } = await page(w); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s]'); await slot(p); await p.fill('.bar input', 'Mina'); await save(p); await see(p, 'Saved ✓'); st.gone = true;
      await p.locator('.slot[data-s]').nth(2).click(); await save(p);
      ok(await see(p, 'This poll was deleted'), w + ' guest saving into a deleted poll is told so on the page'); ok(await p.locator('text=was not saved').count() > 0, w + ' ... and that the answer was not saved');
      ok(!(await p.locator('.slot[data-s], .bar').count()), w + ' ... the dead grid and Save bar are gone'); ok(await wide(p), w + ' no sideways overflow'); if (S) await p.screenshot({ path: S + '/gone-guest-' + w + '.png' });
      await p.goto('about:blank'); await p.goto(U); await p.waitForSelector('#title'); ok(!(await p.locator('.mypolls').count()), w + ' ... and it left "your polls on this device"'); ok(!st.errs.length, w + ' no page errors ' + st.errs.join()); await c.close(); }
    { // one-tap email answer, then a second organizer tab
      const { c, p, st } = await page(w); await p.goto(U + '#/p/' + ID + '?slot=0&as=Mina'); await p.waitForSelector('text=Yes, save'); st.gone = true; await p.click('text=Yes, save'); ok(await see(p, 'This poll was deleted'), w + ' one-tap answer: same message'); await c.close();
      const o = await page(w); await o.p.goto(U + '#/p/' + ID + '?o=' + KEY); await o.p.waitForSelector('text=Pick this time'); o.st.gone = true; await o.p.locator('text=Pick this time').first().click(); ok(await see(o.p, 'This poll was deleted'), w + ' organizer tab: picking a time in a deleted poll says so');
      ok(!(await o.p.locator('text=was not saved').count()), w + ' ... without talking about an answer'); await o.c.close(); }
    { // storage blocked: guest and organizer
      const { c, p, st } = await page(w, true); await p.goto(U + '#/p/' + ID); ok(await p.waitForSelector('.slot[data-s]', { timeout: 5000 }).then(() => true, () => false), w + ' storage blocked: the poll opens');
      if (await p.locator('.slot[data-s]').count()) { await slot(p); await p.fill('.bar input', 'Mina'); await save(p); ok(await see(p, 'Saved ✓') && st.votes.some(v => v.name === 'Mina'), w + ' storage blocked: a guest can answer'); } else ok(false, w + ' storage blocked: a guest can answer');
      if (S) await p.screenshot({ path: S + '/gone-nostore-' + w + '.png' }); ok(!st.errs.length, w + ' storage blocked: no page errors ' + st.errs.join()); await c.close();
      const o = await page(w, true); await o.p.goto(U + '#/p/' + ID + '?o=' + KEY); const pk = o.p.locator('text=Pick this time').first(); if (await pk.waitFor({ timeout: 5000 }).then(() => true, () => false)) await pk.click(); await o.p.waitForSelector('.card.final', { timeout: 4000 }).catch(() => {}); ok(!!o.st.final, w + ' storage blocked: the organizer link can pick the time'); await o.c.close();
      const n = await page(w, true); n.st.votes = []; await n.p.goto(U); await n.p.click('text=+ Seoul'); await n.p.locator('button.big', { hasText: 'Create poll' }).last().click(); ok(await see(n.p, 'Your poll is ready'), w + ' storage blocked: creating a poll reaches the share card');
      ok(n.p.url().includes('o=' + KEY) && await n.p.locator('text=does not keep site data').count() > 0, w + ' ... the organizer key stays in the address and the page says why'); if (S) await n.p.screenshot({ path: S + '/gone-orgnostore-' + w + '.png', fullPage: true }); ok(!n.st.errs.length, w + ' ... no page errors ' + n.st.errs.join()); await n.c.close(); }
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
