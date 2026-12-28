// W82: guests read the poll through the browser's translate. It swaps every text node for <font><font>new words</font></font>, but leaves translate="no" alone.
// Simulated here: every word it may touch becomes 'zz'. Names and the poll title must survive, and answering, picking and deleting must still work.
// Not Google's own translate: only its page changes. Usage: node meet/translate.playwright.js [meetUrl] [shotDir]   (every API call is faked)
const { chromium } = require('playwright');
const translate = () => {
  const skip = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'FONT', 'TITLE', 'NOSCRIPT']);
  const one = t => { const p = t.parentNode; if (!p || skip.has(p.nodeName) || !t.data.trim() || p.closest('svg, [translate="no"]')) return; const a = document.createElement('font'), b = document.createElement('font'); a.append(b); b.textContent = t.data.replace(/\p{L}+/gu, 'zz'); p.replaceChild(a, t); };
  const all = r => { if (r.nodeType === 3) return one(r); if (r.nodeType !== 1) return; const w = document.createTreeWalker(r, 4), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(one); };
  new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? all(m.target) : m.addedNodes.forEach(all))).observe(document, { childList: true, subtree: true, characterData: true });
};
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/', out = process.argv[3], ID = 'abcdefghjkmn'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const T0 = Date.parse('2027-03-03T12:00:00Z'), slots = [21, 22, 23].map(h => new Date(T0 + h * 36e5).toISOString()), title = 'Budget Review';
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const b = await chromium.launch();
  await Promise.all([[1000, 900], [390, 844]].flatMap(([vw, vh]) => ['card', 'dup', 'guest', 'org'].map(async kind => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const errs = []; p.on('pageerror', e => errs.push(e.message)); const puts = [], picks = []; let dels = 0, final = null, votes = [{ name: 'Will', tz: 'Europe/London', slots: [slots[0], slots[1]] }, { name: 'Grace', tz: 'Europe/London', slots: [slots[0]] }];
    const send = (r, status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    await p.route('**/api/**', async r => { const q = r.request(), m = q.method(), u = q.url(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (/\/api\/v\b/.test(u)) return r.fulfill({ status: 200, headers: cors, body: '' });
      if (m === 'PUT') { const v = q.postDataJSON(); puts.push(v); votes = [...votes.filter(x => x.name !== v.name), { name: v.name, tz: v.tz, slots: v.slots }]; return send(r, 200, { ok: true, key: 'k' }); }
      if (/finalize$/.test(u)) { final = q.postDataJSON().slot; picks.push(final); return send(r, 200, { ok: true }); }
      if (/delete$/.test(u)) { dels++; return send(r, 200, { ok: true }); }
      return send(r, 200, { poll: { id: ID, title, slots, duration: 60, finalSlot: final, orgTz: 'Europe/London' }, votes }); });
    const T = vw + 'px ' + kind + ': ', text = async (sel = '#app') => (await p.locator(sel).allInnerTexts()).join(' ').replace(/\s+/g, ' '), slot = i => p.locator('.slot[data-s="' + slots[i] + '"]'), save = p.locator('.bar button.big'), nm = p.locator('.bar input');
    const keeps = async (sel, words, m) => { const t = await text(sel); ok(words.every(w => t.includes(w)), T + m + (words.every(w => t.includes(w)) ? '' : ' (' + t.slice(0, 120) + ')')); };
    try {
      await p.clock.setFixedTime(new Date(T0)); await p.addInitScript(translate);
      await p.goto(base + '#/p/' + ID + (kind === 'card' ? '?as=Hope&slot=0' : kind === 'org' ? '?o=' + 'o'.repeat(16) : '')); await p.locator('.slot').first().waitFor();
      ok(/zz/.test(await text()), T + 'the page is translated'); await keeps('.pinfo h2', [title], 'the title stays as written');
      if (kind === 'card') { await keeps('#app .card >> nth=0', ['Hope'], 'the one-tap card keeps the name'); await keeps('.notme', ['Hope'], 'so does the Not … button'); await p.locator('#app .card button.big').click(); await p.locator('.card[role=status]').waitFor(); await keeps('.card[role=status] h2', ['Hope'], 'Saved keeps the name'); ok(await p.locator('.card[role=status] h2 span[translate=no]').evaluate(x => getComputedStyle(x.parentNode).display === 'inline' || !/flex|grid/.test(getComputedStyle(x.parentNode).display)), T + 'no gap before the name'); ok(puts.length === 1 && puts[0].name === 'Hope', T + 'one answer sent under the real name'); }
      if (kind === 'dup') { await nm.fill('grace'); await slot(2).click(); await save.click(); await p.locator('.dup:visible').waitFor(); await keeps('.dup:visible', ['Grace'], 'the same-name question keeps the name'); ok(!puts.length, T + 'nothing sent yet'); await nm.fill('Joy'); await save.click(); await p.locator('.bar button.saved').waitFor(); await nm.fill('Joyce'); await keeps('.fix:visible', ['Joy'], 'the fix-my-name line keeps the name'); }
      if (kind === 'guest') { await keeps('#app', ['Will', 'Grace'], 'who replied, who can’t: real names'); await nm.fill('Hope'); await slot(1).click(); await save.click(); await p.locator('.bar button.saved').waitFor(); ok(puts[0].name === 'Hope' && puts[0].slots.join() === slots[1], T + 'the picked time is sent'); await keeps('#app', ['Will', 'Grace', 'Hope'], 'the new reply is listed'); }
      if (kind === 'org') { const d = p.locator('details', { has: p.locator('textarea[aria-label^="Guest names"]') }).last(); if (!await d.evaluate(x => x.open)) await d.locator('summary').click(); await p.locator('textarea[aria-label^="Guest names"]').fill('Will, Hope'); await keeps('button.sec.replied', ['Will'], 'the email button keeps the name'); await keeps('.unlisted', ['Grace'], 'a reply not on the list keeps the name');
        if (out) await p.screenshot({ path: out + '/translate-list-' + vw + '.png', fullPage: true });
        votes.push({ name: 'Mark', tz: 'Europe/London', slots: [slots[1]] }); await p.locator('.best button').first().click(); await p.locator('.news').waitFor(); await keeps('.news', ['Mark'], 'the new-answer warning keeps the name'); await p.locator('.best button').first().click(); await p.locator('.card.final').waitFor(); ok(picks.length === 1, T + 'the final time is set once'); await keeps('.card.final', ['Will, Grace', 'Mark'], 'the final card keeps who can and can’t'); }
      if (out) await p.screenshot({ path: out + '/translate-' + kind + '-' + vw + '.png' });
      if (kind === 'org') { const del = p.locator('.delpoll'); await p.locator('details.orgdone > summary').click(); await del.locator('summary').click(); await del.locator('button.sec').click(); ok(dels === 0, T + 'delete asks first'); await del.locator('button.sec').click(); await p.locator('.pinfo').waitFor({ state: 'detached' }); ok(dels === 1, T + 'delete works'); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
    } catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  })));
  // W83: the world clock: names typed for a city, in the list and in the clock-change card.
  for (const [vw, vh] of [[1000, 900], [390, 844]]) {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    const T = vw + 'px clock: ', errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.route('**/api/**', r => r.fulfill({ status: 200, headers: cors, body: '' })); await p.addInitScript(translate);
      await p.goto(base + 'clock/#c=Europe/London,America/New_York&n=Will,Grace'); await p.locator('#list .row').first().waitFor();
      const list = await p.locator('#list .city').allInnerTexts(); ok(/^Will · zz/.test(list[0]) && /^Grace · zz/.test(list[1]), T + 'the list keeps the names, the rest is translated (' + list.join(' | ').replace(/\n/g, ' ') + ')');
      await p.locator('#dstw button').nth(3).click(); const d = (await p.locator('#dstl li').allInnerTexts()).join(' '); ok(/Grace/.test(d) && /zz/.test(d), T + 'the clock-change card keeps the name (' + d.slice(0, 80) + ')');
      await p.locator('#list button.nm').first().click(); await p.locator('#list input.nmi').fill('Mark'); await p.keyboard.press('Enter'); await p.waitForFunction(() => location.hash.includes('n=Mark')); ok(/^Mark/.test((await p.locator('#list .city').allInnerTexts())[0]), T + 'a changed name is kept too');
      ok(await p.evaluate(() => document.documentElement.scrollWidth) <= vw, T + 'no horizontal overflow');
      if (out) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: out + '/translate-clock-' + vw + '.png' }); }
    } catch (e) { ok(false, T + e.message.split('\n').slice(0, 3).join(' ')); }
    ok(!errs.length, T + 'no page errors ' + errs.join('|')); await c.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
