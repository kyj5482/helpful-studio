// W149: after the meeting the poll still said 'Final time' with calendar buttons, and the organizer had no way on to the next poll.
// Usage: node meet/over.playwright.js [meetUrl] [shotDir]   (every API call is faked; safe vs LIVE)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn', NEW = 'nextpqrstuvw', BOX = 'textarea[aria-label^="Guest names"]', Z = 'America/New_York'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  const T = [14, 15, 16].map(h => `2027-01-12T${h}:00:00.000Z`), LATER = '2027-01-14T14:00:00.000Z', b = await chromium.launch();
  const walk = async (w, org, slots) => {
    const c = await b.newContext({ timezoneId: Z, viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
    let body = ''; const errs = [], t = w + 'px ' + (org ? 'organizer' : 'guest') + (slots.length > 3 ? ', a later time left' : '') + ': '; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/api/**', r => { const q = r.request(); if (q.method() === 'POST' && /\/api\/polls$/.test(q.url())) { body = q.postData(); return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ id: NEW, orgToken: 'n'.repeat(16) }) }); } if (q.method() === 'OPTIONS' || /\/api\/v\b/.test(q.url())) return r.fulfill({ status: 204, headers: cors });
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots, duration: 90, finalSlot: T[0], orgTz: Z }, votes: [{ name: 'Mina', tz: 'Asia/Seoul', slots: T }, { name: 'Tom', tz: 'Europe/London', slots: [T[1]] }] }) }); });
    try {
      await p.clock.setFixedTime(new Date('2027-01-12T15:20:00Z')); // 80 of 90 minutes: still running
      await p.goto(U + '#/p/' + ID + (org ? '?o=' + 'o'.repeat(16) : '')); const card = p.locator('.card.final'); await card.waitFor();
      ok(/Final time/.test(await card.locator('h2').innerText()) && await card.locator('.calrow').count() === 1, t + 'while the meeting runs, the card is unchanged');
      await p.clock.setFixedTime(new Date('2027-01-12T15:31:00Z')); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(500);
      ok(/over/.test(await card.locator('h2').innerText()), t + 'an open tab says the meeting is over when you come back to it');
      await p.reload(); await card.waitFor(); const x = await card.innerText();
      ok(/This meeting is over/.test(x) && !/Final time/.test(x), t + 'a new visit says so too'); ok(!/\.ics|Google Calendar/.test(x), t + 'no calendar buttons for a past meeting');
      ok(/9:00/.test(x) && /Said yes:\s*Mina/.test(x) && /Could not make it:\s*Tom/.test(x), t + 'when it was and who came stays on the card');
      if (S) await p.screenshot({ path: `${S}/over-${org ? 'org' : 'guest'}-${slots.length}-${w}.png`, fullPage: true });
      if (org && slots.length === 3) await p.evaluate(i => localStorage.setItem('guests_' + i, 'Mina\nTom <tom@example.com>'), ID); // W150
      const a = card.locator('a:has-text("Make a new poll")'); ok(await a.count() === (org ? 1 : 0), t + (org ? 'the next poll is one tap away' : 'no organizer link for a guest'));
      if (org && await a.count()) { ok((await a.boundingBox()).height >= 40, t + 'the link is big enough to tap'); await a.click(); await p.waitForSelector('#title');
        const f = await p.evaluate(() => [document.querySelector('#title').value, document.querySelector('.stval').textContent, [...document.querySelectorAll('.chipb.on')].map(e => e.textContent).join('|')].join(' / '));
        ok(/^Kickoff \/ 1.*30/.test(f) && /Seoul/.test(f) && /London/.test(f), t + 'it brings the name, length and cities (' + f + ')');
        // W150: names typed under 'Personal emails' stayed with the old poll and had to be typed again.
        const named = slots.length === 3, cue = await p.locator('.linkcue').innerText(); ok(/2 guest names comes along/.test(cue) === named, t + (named ? 'the form says the guest list comes along' : 'no list, no such line') + ' (' + cue.replace(/\n/g, ' ') + ')');
        if (S && named) await p.screenshot({ path: `${S}/over-form-${w}.png` });
        await p.locator('#app button.big:has-text("Create poll")').click(); await p.waitForFunction(n => location.hash.includes(n), NEW); await p.locator(BOX).waitFor({ state: 'attached' });
        ok(await p.inputValue(BOX) === (named ? 'Mina\nTom <tom@example.com>' : ''), t + (named ? 'the guest names are on the new poll' : 'no names appear from nowhere')); ok(!!body && !/Mina|Tom|example|abcdefghjkmn/.test(body), t + 'neither names nor the old poll are sent to the server');
        if (named) ok(await p.evaluate(i => !!localStorage.getItem('guests_' + i), ID), t + 'the old poll keeps its list'); }
    } catch (e) { ok(false, t + e.message.split('\n')[0]); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), t + 'no sideways overflow'); ok(!errs.length, t + 'no page errors ' + errs.join()); await c.close();
  };
  await Promise.all([390, 1000].flatMap(w => [walk(w, true, T), walk(w, true, [...T, LATER]), walk(w, false, T)]));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
