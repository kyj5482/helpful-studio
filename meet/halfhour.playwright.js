// W44: half-hour starts keep the hours the organizer marked, creating a poll lands on the share card, and focus survives the form's own redraws.
// Pre-fix LIVE = FAIL: 'Every 30 min' swapped 2 marked hours for 60 cells; the new poll opened scrolled to the bottom (only when the answer is instant); focus fell to the page top.
// Usage: node meet/halfhour.playwright.js [meetUrl] [shotDir]   (mock API; the slow-server part is faked in the browser; nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], API = 'https://overlap-api.helpfulstudio.workers.dev';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].flatMap(w => [0, 500].map(async delay => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const L = w + (delay ? ' slow server' : ''); let poll, sent;
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + (delay ? API : '') + "';", contentType: 'text/javascript' }));
    if (delay) await p.route(API + '/**', async r => { const q = r.request(), headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers });
      await new Promise(f => setTimeout(f, delay)); let o;
      if (q.method() === 'POST') { sent = JSON.parse(q.postData()); poll = { id: 'halfhour0001', title: sent.title, slots: sent.slots, duration: sent.duration, finalSlot: null, orgTz: sent.tz }; o = { id: poll.id, orgToken: 'goodkey123456789' }; } else o = { poll, votes: [] };
      return r.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(o) }); });
    const foc = () => p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'BODY' : (a.getAttribute('aria-label') || a.textContent || '').trim(); });
    const key = async k => { await p.keyboard.press(k); await p.waitForTimeout(80); }, btn = (name, exact) => p.getByRole('button', { name, exact: !!exact });
    const on = () => p.$$eval('.ac.on', a => a.map(x => x.dataset.k.slice(8)).join(' ')), toast = () => p.textContent('#toast');
    await p.goto(U); await p.waitForSelector('.ac[data-k]');
    if (!delay) {
      const f = async (re, m) => { const t = await foc(); ok(re.test(t), L + ' focus after ' + m + ' (' + t.slice(0, 40) + ')'); };
      await p.focus('input[aria-label="Add guest time zone"]'); for (const t of ['seoul', 'london']) { await p.keyboard.type(t); await key('Enter'); }
      await btn(/Seoul.*✕/).focus(); await key('Enter'); await f(/^London.*✕$/, 'removing a guest'); await key('Enter'); await f(/^\+ /, 'removing the last guest');
      await p.focus('.tzbtn'); await key('Enter'); await p.waitForFunction(() => document.activeElement.tagName === 'INPUT'); await p.keyboard.type('united'); await key('ArrowDown');
      ok(await p.evaluate(() => { const i = document.activeElement, o = document.getElementById(i.getAttribute('aria-activedescendant')); return !!o && o === i.closest('.tzpanel').querySelector('li:nth-child(2)') && o.classList.contains('hl') && o.getAttribute('aria-selected') === 'true'; }), L + ' zone search: the arrow keys tell a screen reader which city is chosen');
      await key('Control+A'); await p.keyboard.type('denver'); await key('Enter'); await f(/Denver/, 'picking a zone');
      await key('Enter'); await btn('Later zone ▶').focus(); await key('Enter'); await f(/^Later zone/, 'Later zone'); await key('Enter'); await p.focus('.tzbtn'); await key('Enter');
      await p.focus('.dsum button'); await key('Enter'); await f(/^Next 5 weekdays$/, 'clearing the days'); await key('Enter');
    }
    await btn('Clear', true).click(); await p.locator('.ac[data-k$="|600"]').nth(0).click(); await p.locator('.ac[data-k$="|660"]').nth(1).click();
    ok(await on() === '11|600 12|660', L + ' two hours marked (' + await on() + ')');
    await btn('Every 30 min').click(); ok(await on() === '11|600 11|630 12|660 12|690', L + ' Every 30 min keeps them as halves (' + (await on()).slice(0, 60) + ')');
    await btn('Every 30 min').click(); ok(await p.locator('.ac.on').count() === 4, L + ' tapping it again changes nothing');
    await btn('Every hour').click(); ok(await on() === '11|600 12|660', L + ' Every hour turns them back (' + (await on()).slice(0, 60) + ')');
    await btn('Every 30 min').click(); await p.locator('.ac[data-k="2027-01-12|690"]').click(); await btn('Every hour').click();
    ok(await on() === '11|600' && /Removed 1 half hour\./.test(await toast()), L + ' a lone half hour is dropped and said so (' + await toast() + ')');
    await btn('Every 30 min').click(); await btn('Show all 24 hours').click(); await p.locator('.ac[data-k$="|120"]').first().click(); await btn('Show 6a–11p only').click();
    ok(await on() === '11|600 11|630' && /Unmarked 1 time outside/.test(await toast()) && /^1 time option /.test(await p.locator('.card').last().locator('p').first().textContent()), L + ' a hidden 2 AM is not sent');
    await p.locator('button.big').scrollIntoViewIfNeeded(); await p.locator('button.big').click(); await p.waitForSelector('text=Your poll is ready'); await p.waitForTimeout(200);
    const at = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find(x => /Your poll is ready/.test(x.textContent)).getBoundingClientRect(); return [Math.round(scrollY), Math.round(h.top)]; });
    ok(at[0] === 0 && at[1] > 0 && at[1] < 844, L + ' the new poll opens at the top, share card in view (scroll ' + at + ')'); ok(/Your poll is ready/.test(await foc()), L + ' focus is on the share card (' + (await foc()).slice(0, 40) + ')');
    if (delay) ok(JSON.stringify(sent.slots) === '["2027-01-11T18:00:00.000Z"]', L + ' sends exactly the marked start (' + sent.slots + ')');
    if (S) await p.screenshot({ path: S + '/halfhour-' + w + '-' + delay + '.png' });
    ok(!errs.length, L + ' no page errors ' + errs.join()); await c.close();
  })));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
