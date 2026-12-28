// W147: setting or changing the final time, deleting the poll, deleting the first version of a corrected poll and a guest's 'Remove my answer' failed with a
// 2-second message only. The reason stays until the next press, and says 'not' only when that is certain (a lost reply may still have worked).
// Usage: node meet/orgfail.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn', OLD = 'abcdefghjkmp'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const H = 36e5, t0 = Math.ceil(Date.now() / (24 * H)) * 24 * H, slots = [33, 34, 35].map(h => new Date(t0 + h * H).toISOString());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const ACT = { set: ['The final time was not set', 'the final time was set'], change: ['The final time was not changed', 'the final time was changed'], del: ['The poll was not deleted', 'the poll was deleted'],
    old: ['The first version was not deleted', 'the first version was deleted'], remove: ['Your answer was not removed', 'your answer was removed'] };
  const b = await chromium.launch();
  const one = async (vw, vh, act, kind) => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); let mode = 'ok', fin = act === 'change' ? slots[0] : null, votes = act === 'old' ? [] : [{ name: 'Ann', tz: 'Europe/London', slots }], dead = false;
    const send = (r, o, s = 200) => r.fulfill({ status: s, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), u = q.url(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(u)) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (m === 'GET') return mode === 'read' ? r.abort() : dead && act !== 'old' ? send(r, { error: 'Poll not found' }, 404) : send(r, { poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot: fin, orgTz: 'Europe/London' }, votes });
      if (mode === 'busy') return send(r, { error: 'Too many requests, please wait a minute' }, 429);
      if (/delete$/.test(u)) { if (dead) return send(r, { error: 'Poll not found' }, 404); dead = true; } else if (/finalize$/.test(u)) fin = q.postDataJSON().slot; else votes = []; // it worked …
      return mode === 'lost' ? r.abort() : send(r, { ok: true }); }); // … also when the reply is lost
    const T = vw + 'px ' + act + ' ' + kind + ': ', [no, maybe] = ACT[act], note = p.locator(/set|change/.test(act) ? '.news' : '.whynot');
    await p.addInitScript(([id, old, act]) => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1);
      if (act === 'remove') { localStorage.setItem('name_' + id, 'Ann'); localStorage.setItem('vkey_' + id, 'k'); } if (act === 'old') { sessionStorage.setItem('old:' + id, old); localStorage.setItem('org_' + old, 'p'.repeat(16)); } }, [ID, OLD, act]);
    try {
      await p.goto(base + '#/p/' + ID + (act === 'remove' ? '' : '?o=' + 'o'.repeat(16))); await p.locator('.pinfo').waitFor();
      if (act === 'change') await p.getByRole('button', { name: /different time|Change/i }).first().click();
      if (act === 'del') await p.locator('.delpoll summary').click();
      const btn = /set|change/.test(act) ? p.locator('.best button').first() : p.locator(act === 'del' ? '.delpoll button.sec' : act === 'old' ? '.oldver button' : '.rmv button');
      if (!/set|change/.test(act)) await btn.click(); // first tap arms it
      mode = kind; await btn.click(); await p.waitForTimeout(2600); // the short message is gone after 1.8 s
      const t = await note.count() ? (await note.first().innerText()).trim() : '', sure = kind !== 'lost';
      ok(t.startsWith(sure ? no + '. ' : 'We can’t tell if ' + maybe + '. ') && /\.$/.test(t), T + 'the page still says what happened (' + (t || 'nothing') + ')');
      const r = t && await note.first().boundingBox(); ok(r && r.y >= 0 && r.y + r.height <= vh && r.x >= 0 && r.x + r.width <= vw, T + 'the reason is on the screen');
      ok(await btn.isEnabled(), T + 'the button can be pressed again'); if (out) await p.screenshot({ path: out + '/orgfail-' + act + '-' + kind + '-' + vw + '.png' });
      if (act === 'del' && kind === 'lost') { mode = 'busy'; await btn.click(); await p.waitForTimeout(400); ok(/^We can’t tell/.test(await note.innerText().catch(() => '')), T + 'a refusal after a lost reply does not turn into "not deleted"'); }
      if (act === 'set' && kind === 'lost') { mode = 'read'; await btn.click(); await p.waitForTimeout(400); ok(/^We can’t tell/.test(await note.innerText().catch(() => '')), T + 'a failed check after a lost reply does not turn into "not set"'); }
      mode = 'ok'; await btn.click();
      if (act === 'del') await p.waitForFunction(() => location.hash === '#/'); else if (act === 'old') await p.getByText('The first version is deleted').waitFor(); else if (act === 'remove') await p.locator('.rmv').waitFor({ state: 'detached' }); else await p.locator('.card.final').waitFor();
      ok(!await note.count(), T + 'a press that works takes the reason away');
    } catch (e) { ok(false, T + e.message.split('\n')[0]); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), T + 'no sideways overflow'); ok(!errs.length, T + 'no page errors ' + errs.join()); await c.close();
  };
  for (const [vw, vh] of [[1000, 900], [390, 844]]) await Promise.all([...Object.keys(ACT).flatMap(a => ['busy', 'lost'].map(k => one(vw, vh, a, k))), one(vw, vh, 'set', 'read')]);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
