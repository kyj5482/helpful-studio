// W104: a strip of days wider than the screen can be moved with ‹ › (guest poll and organizer grid): a plain mouse has no swipe, and dragging marks times.
// Usage: node meet/daypager.playwright.js [meetUrl] [shotDir]   (page clock pinned, API faked; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const API = 'https://overlap-api.helpfulstudio.workers.dev', ID = 'daypager0001', T = [], H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  for (const d of [5, 6, 7, 8, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22]) for (let i = 0; i < 15 && T.length < 200; i++) T.push(new Date(Date.UTC(2027, 0, d, 17) + i * 18e5).toISOString()); // 200 times over 14 days
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 }, hasTouch: w < 500, isMobile: w < 500, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(15000);
    const errs = []; let put; p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-04T17:00:00Z'));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers: H });
      if (q.method() === 'PUT') { put = q.postDataJSON(); return send({ ok: true, key: 'k' }); }
      return send({ poll: { id: ID, title: 'Quarterly planning', slots: T, duration: 60, finalSlot: null, orgTz: 'America/Los_Angeles' }, votes: put ? [{ name: put.name, tz: put.tz, slots: put.slots }] : [] }); });
    const step = async (n, f) => { try { await f(); } catch (e) { ok(false, w + ' ' + n + ': ' + e.message.split('\n')[0]); } };
    const L = p.getByRole('button', { name: 'Later days' }), E = p.getByRole('button', { name: 'Earlier days' }), off = async x => await x.getAttribute('aria-disabled') === 'true';
    // The button can turn off between our look and the press (a late scroll event); Playwright then waits for it for ever. That is the end of the strip, not a failure (12-26, W113).
    const press = async x => { try { await x.click({ timeout: 3000 }); } catch (e) { if (!(await off(x))) throw e; } };
    // days completely in view, by index; the organizer grid has a fixed hour column on the left
    const view = (box, head) => p.evaluate(([box, head]) => { const g = document.querySelector(box), r = g.getBoundingClientRect(), hs = [...g.querySelectorAll(head)], lead = head === 'h3' ? 0 : g.querySelector('.agrid, div').firstChild.offsetWidth; return hs.map((h, i) => [i, h.getBoundingClientRect()]).filter(([, b]) => b.left >= r.left + lead - 2 && b.right <= r.right + 2).map(x => x[0]); }, [box, head]);
    const walk = async (n, box, head, days) => {
      const seen = new Set(await view(box, head)); ok(await off(E) && !(await off(L)), w + ' ' + n + ': starts at the first day, only › is active'); let k = 0;
      while (!(await off(L)) && k++ < 20) { await press(L); await p.waitForTimeout(120); (await view(box, head)).forEach(i => seen.add(i)); }
      ok(seen.size === days, w + ' ' + n + ': › shows every day in full (' + seen.size + '/' + days + ', ' + k + ' presses)'); ok(await L.evaluate(e => e === document.activeElement), w + ' ' + n + ': the focus stays on › at the last day');
      const back = new Set(await view(box, head)); for (k = 0; !(await off(E)) && k < 20; k++) { await press(E); await p.waitForTimeout(120); (await view(box, head)).forEach(i => back.add(i)); }
      ok(back.size === days && await off(E), w + ' ' + n + ': ‹ goes back over every day (' + back.size + '/' + days + ')');
      const s = await L.boundingBox(); ok(s.width >= 44 && s.height >= 44, w + ' ' + n + ': buttons are at least 44 px');
    };
    await step('guest', async () => {
      await p.goto(U + '#/p/' + ID); await p.waitForSelector('.slot[data-s]'); await p.waitForTimeout(200);
      if (S) await p.screenshot({ path: `${S}/daypager-guest-${w}.png` });
      await walk('guest', '.days', 'h3', 14); ok(await p.locator('.slot.mine').count() === 0, w + ' guest: moving marks nothing');
      while (!(await off(L))) { await press(L); await p.waitForTimeout(120); } if (S) await p.screenshot({ path: `${S}/daypager-end-${w}.png` });
      await p.locator('.slot').last().click(); await p.getByLabel('Your name').fill('Mina'); await p.locator('.bar button.big').click(); await p.waitForSelector('.bar .saved'); ok(put && put.slots.join() === T[199], w + ' guest: a time on the last day is saved');
    });
    await step('organizer', async () => {
      await p.goto('about:blank'); await p.goto(U + '#/?tz=America/Los_Angeles&d=60'); await p.waitForSelector('#title'); await p.click('[aria-label="Clear all days"]');
      const D = Array.from({ length: 20 }, (_, i) => String(i + 6)); for (const d of D) await p.locator('.cal button').getByText(d, { exact: true }).click(); await p.waitForTimeout(200);
      if (S) { await p.locator('.pgrow').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 300)); await p.waitForTimeout(150); await p.screenshot({ path: `${S}/daypager-org-${w}.png` }); }
      const on = await p.locator('.ac.on').count(); await walk('organizer', '.agridwrap', '.ah[data-d]', 20); ok(await p.locator('.ac.on').count() === on, w + ' organizer: moving changes no marks');
    });
    await step('fits', async () => { await p.click('[aria-label="Clear all days"]'); await p.locator('.cal button').getByText('6', { exact: true }).click(); await p.waitForTimeout(200); ok(await L.count() === 0 || !(await L.isVisible()), w + ' one day: no buttons'); });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
