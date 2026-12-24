// W23: a copy button may say 'Copied' only when something was copied; when copying is blocked the link is shown. The email's 8 times cover the days.
// Usage: node meet/copy.playwright.js [meetUrl] [shotDir]   (local-only polls, no API; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  // One width after the other: 8 pages at once made clicks time out when the whole suite runs (12-24).
  for (const [w, h] of [[1000, 900], [390, 844]]) await Promise.all(['works', 'missing', 'denied', 'blocked'].map(async mode => {
    const tag = w + 'px clipboard ' + mode + ': ', c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: w, height: h } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.addInitScript(m => {
        window.hsState = () => ({ got: window.got, man: document.querySelector('.mancopy')?.value || '', sel: document.activeElement?.className === 'mancopy' && document.activeElement.selectionEnd - document.activeElement.selectionStart, said: /Copied ✓/.test(document.querySelector('#app, main, body').innerText) });
        window.got = null; const no = () => Promise.reject(new Error('denied'));
        const read = async it => { window.got = { plain: await (await it[0].getType('text/plain')).text(), html: await (await it[0].getType('text/html')).text() }; };
        Object.defineProperty(navigator, 'clipboard', { value: m === 'missing' ? undefined : m === 'works' ? { writeText: async t => { window.got = { plain: t }; }, write: read } : { writeText: no, write: no } });
        if (m === 'blocked') document.execCommand = () => false;
        addEventListener('copy', e => { window.got = { plain: e.clipboardData.getData('text/plain'), html: e.clipboardData.getData('text/html') }; });
      }, mode);
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(base); await p.click('text=+ Seoul'); await p.click('text=Every 30 min'); await p.click('text=Create poll →'); await p.waitForSelector('text=Your poll is ready');
      const link = (await p.evaluate(() => location.href)).split('?')[0], tail = link.slice(link.indexOf('#'));
      const state = () => window.hsState(); // functions only: a string predicate needs eval, which the page's CSP blocks
      // Wait for the outcome itself (copied + said so, or the link shown), not a fixed 250 ms: on a busy machine 'Copied ✓' came later (12-24, FAIL on LIVE and locally, PASS alone).
      // 12-24: the 'Copied ✓' of the button before must be gone first (it ended the wait, then vanished before the state was read); the state that ended the wait is the one judged.
      const press = async sel => { if (mode !== 'blocked') await p.waitForFunction(() => !window.hsState().said, null, { timeout: 6000 }); await p.evaluate(() => { window.got = null; }); await p.click(sel); return p.waitForFunction(() => { const s = window.hsState(); return (s.man ? s.sel : s.got && s.said) && s; }, null, { timeout: 4000 }).then(h => h.jsonValue(), () => p.evaluate(state)); };
      const check = (n, r, want, html) => mode === 'blocked' ? ok(!r.said && r.man.includes(want) && r.sel === r.man.length, tag + n + ' does not claim success, shows the text selected (' + JSON.stringify([r.said, r.man.slice(-40), r.sel]) + ')')
        : ok(!!r.got && r.got.plain.includes(want) && (!html || /Works for me/.test(r.got.html || '')) && r.said && !r.man, tag + n + ' really copies (' + JSON.stringify(r.got && r.got.plain.slice(-40)) + ')');
      check('guest link', await press('button:has-text("Copy guest link")'), tail);
      if (mode === 'blocked') await p.screenshot({ path: out + '/copy-blocked-' + w + '.png' });
      await p.waitForTimeout(1500); check('email', await press('button:has-text("Copy email snippet")'), tail, true);
      await p.waitForTimeout(1500); check('organizer link', await press('button:has-text("Copy organizer link")'), '?o=');
      await p.click('summary:has-text("Personal emails")'); await p.fill('textarea[aria-label^="Guest names"]', 'Mina');
      await p.waitForTimeout(1500); check('email for one guest', await press('button:has-text("Copy email for Mina")'), '?as=Mina', true);
      if (mode === 'works') {
        const mail = await p.$eval('details textarea', t => t.value), grid = await p.$$eval('.days .col', x => x.map(d => [...d.querySelectorAll('.slot')].map(s => s.dataset.s))), all = grid.flat();
        const idx = [...mail.matchAll(/slot=(\d+)/g)].map(m => +m[1]), per = grid.map(d => idx.filter(i => d.includes(all[i])).length);
        ok(all.length > 8 && idx.length === 8 && new Set(idx).size === 8, tag + 'email has 8 different times of ' + all.length);
        ok(Math.max(...per) - Math.min(...per) <= 1, tag + 'they cover every day evenly (' + per + ')');
        ok(mail.includes('all ' + all.length + ' options') && (await p.innerText('body')).includes('8 of your ' + all.length + ' times'), tag + 'email and page say there are more');
      }
      ok(!errs.length, tag + 'no page errors ' + errs.join(' | '));
    } catch (e) { ok(false, tag + e.message.split('\n')[0]); }
    await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
