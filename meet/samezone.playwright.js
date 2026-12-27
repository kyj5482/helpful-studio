// W118: a poll where everyone is in the organizer's zone names no city nobody is in (final card, chat text, calendar, email), and says that step 1 can be skipped.
// Usage: node meet/samezone.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ELSE = /New York|London|Kolkata|Tokyo|UTC|Seoul/;
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const one = async (w, far) => {
    const n = w + (far ? ' one guest in Seoul' : ' same zone'), c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(15000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.addInitScript(() => { window.__c = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__c.push(t); }, write: async i => { for (const x of i) window.__c.push(await (await x.getType('text/plain')).text()); } } }); });
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.fill('#title', 'Dinner');
      if (!far) { ok(/All in your time zone\? Skip this step/.test(await p.locator('.card', { hasText: 'Who are you meeting?' }).first().innerText()), n + ': step 1 says it can be skipped'); if (S) await p.screenshot({ path: S + '/samezone-form-' + w + '.png' }); }
      await p.locator('.card > .big', { hasText: 'Create poll' }).click(); await p.waitForSelector('text=Your poll is ready');
      const hint = await p.locator('.hint', { hasText: 'The email snippet lists' }).innerText(), mail = await p.locator('textarea[readonly]').first().inputValue();
      ok(/Los Angeles: Mon, Jan 11/.test(mail) && !ELSE.test(mail), n + ': the email lists Los Angeles only'); ok(/, in Los Angeles time with a/.test(hint), n + ': the hint says whose time the email uses');
      const id = p.url().match(/p\/(\w+)/)[1];
      await p.evaluate(([id, far]) => { const m = JSON.parse(localStorage.meetMock), q = m[id].poll; m[id].votes = { Mina: [q.slots[1]], Lee: [q.slots[1]] }; localStorage.meetMock = JSON.stringify(m); if (far) localStorage.setItem('zones_' + id, '["Asia/Seoul"]'); }, [id, far]);
      await p.reload(); await p.locator('text=Pick this time').first().click(); await p.waitForSelector('.card.final');
      const f = await p.locator('.card.final').innerText(), g = decodeURIComponent(await p.getAttribute('.card.final a.calbtn', 'href')).replace(/\+/g, ' ');
      await p.click('text=Copy times for chat'); await p.waitForFunction(() => window.__c.length > 0); const chat = await p.evaluate(() => window.__c[0]);
      for (const [k, t] of [['final card', f], ['chat text', chat], ['Google Calendar', g]]) { ok(/Mon, Jan 11, 10:00/.test(t), n + ': ' + k + ' has the time');
        if (far) ok(/Seoul/.test(t) && !/New York|London|Kolkata|Tokyo/.test(t), n + ': ' + k + ' adds Seoul and nothing else'); else ok(!ELSE.test(t) && !/other zones/.test(t), n + ': ' + k + ' names no other city'); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ': no sideways overflow'); if (S) await p.screenshot({ path: S + '/samezone-final-' + w + (far ? '-far' : '') + '.png' });
    } catch (e) { ok(false, n + ': ' + e.message.split('\n')[0]); }
    ok(!errs.length, n + ': no page errors ' + errs.join()); await c.close(); };
  await Promise.all([one(390), one(1000), one(390, true)]); await b.close(); process.exit(bad ? 1 : 0);
})();
