// W86: 'Copy link' in the world clock while another time is shown (converted or shifted). The person who opens the link must see that moment, in their own
// time too, and be told it is not the time now. A plain link stays plain.
// Usage: node meet/clocklink.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked, clipboard replaced by a variable)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const open = async (hash, tz, now) => {
      const x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: tz, serviceWorkers: 'block' }), p = await x.newPage();
      p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__copied = t; } } }));
      await p.clock.setFixedTime(new Date(now)); await p.goto(base + hash); await p.waitForSelector('#list .row'); return p;
    };
    const rows = p => p.$$eval('#list .row .time', l => l.map(e => e.textContent.replace(/\s/g, '')).join('|'));
    const card = p => p.evaluate(() => { const e = document.getElementById('shd'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ') : ''; });
    const copy = async p => { await p.click('#share'); return p.waitForFunction(() => window.__copied).then(h => h.jsonValue()); };
    const run = async (name, f) => { try { await f((c, m) => ok(c, w + ' ' + name + ': ' + m)); } catch (e) { ok(false, w + ' ' + name + ': ' + e.message.split('\n')[0]); } };
    const jobs = [], NOW = '2027-01-10T15:07:00Z', C = '#c=America/New_York,Asia/Seoul';
    jobs.push(run('plain', async t => {
      const p = await open(C, 'America/New_York', NOW), u = await copy(p); t(!u.includes('at=') && await card(p) === '', 'no time in the link: ' + u.split('#')[1]); await p.context().close();
    }));
    jobs.push(run('converted', async t => {
      const p = await open(C, 'America/New_York', NOW); await p.click('#cvdp'); await p.click('#cvdp'); await p.click('#cvq button[data-h="9"]'); await p.click('#cvgo');
      t(await p.textContent('#share') === 'Copy link to this time', 'button says what it copies'); t(await card(p) === '', 'no link card for the person who converts');
      const want = await rows(p), u = await copy(p); t(want === '9:00AM|11:00PM', 'sender sees ' + want);
      const g = await open('#' + u.split('#')[1], 'Europe/London', NOW), c = await card(g);
      t(await rows(g) === want, 'opened link shows ' + await rows(g));
      t(/Tue, Jan 12, 2027, 9:00 AM in New York/.test(c) && /For you: Tue, Jan 12, 2027, 2:00 PM \(London time\)/.test(c) && /not the time now/.test(c), 'card: ' + c);
      t(await g.textContent('#cvd') === 'Tue, Jan 12' && await g.textContent('#cvt') === '9:00 AM', 'converter shows the same time');
      t(await g.evaluate(() => document.getElementById('shd').getBoundingClientRect().bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth), 'card on the first screen, no sideways scroll');
      if (out) await g.screenshot({ path: out + '/clocklink-' + w + '.png' });
      await g.reload(); await g.waitForSelector('#list .row'); t(await rows(g) === want, 'still there after a reload');
      await g.click('#shdn'); t(await rows(g) === '10:07AM|12:07AM' && await card(g) === '' && !g.url().includes('at='), 'Show the time now: ' + await rows(g));
      await g.evaluate(h => { location.hash = h; }, u.split('#')[1]);
      t(await g.waitForFunction(() => { const e = document.getElementById('shd'); return e && !e.hidden; }).then(() => true, () => false), 'link pasted into an open clock tab opens');
      await g.context().close();
      const l = await open('#' + u.split('#')[1], 'America/New_York', '2027-02-01T00:00:00Z'), d = await card(l); t(/already passed/.test(d) && !/For you/.test(d), 'late reader in the same city: ' + d); await l.context().close();
      const e = await open('#' + u.split('#')[1] + '.', 'Asia/Seoul', NOW); t(await rows(e) === want, 'full stop glued to the link: ' + await rows(e)); await e.context().close(); await p.context().close();
    }));
    jobs.push(run('names', async t => {
      const p = await open(C + '&n=Tom,Mina', 'America/New_York', NOW); await p.click('#cvq button[data-h="9"]'); await p.click('#cvz button[data-z="Asia/Seoul"]'); await p.click('#cvgo');
      const want = await rows(p), u = await copy(p), g = await open('#' + u.split('#')[1], 'Europe/London', NOW);
      t(await rows(g) === want && want === '7:00PM|9:00AM', 'time in the second city: ' + await rows(g)); t(/^Mina/.test((await g.locator('#list .row .city').nth(1).innerText())), 'names kept');
      await p.click('button[aria-label="Remove Seoul"]'); t(!/Seoul/.test(p.url()) && /at=2027-01-09T19:00,America\/New_York/.test(p.url()), 'converted city removed: ' + p.url().split('#')[1]);
      await g.context().close(); await p.context().close();
    }));
    jobs.push(run('doubled hour', async t => {
      const p = await open(C, 'America/New_York', '2027-11-07T17:00:00Z'); await p.click('#cvq button[data-h="9"]'); for (let i = 0; i < 15; i++) await p.click('#cvtm'); await p.click('#cvgo');
      for (const [i, want] of [[1, '1:30AM|3:30PM'], [0, '1:30AM|2:30PM']]) {
        await p.click(i ? '#cvn_b' : '#cvn_a'); await p.evaluate(() => { window.__copied = ''; }); const u = await copy(p), g = await open('#' + u.split('#')[1], 'Asia/Seoul', '2027-11-07T17:00:00Z');
        t(await rows(g) === want, (i ? 'second' : 'first') + ' one kept: ' + await rows(g)); await g.context().close();
      }
      await p.context().close();
    }));
    jobs.push(run('shifted', async t => {
      const p = await open(C, 'America/New_York', NOW); await p.click('button[data-d="60"]'); await p.click('button[data-d="60"]');
      await p.clock.setFixedTime(new Date('2027-01-10T15:20:00Z')); // 13 minutes later the rows still show the old moment
      const want = await rows(p), u = await copy(p), g = await open('#' + u.split('#')[1], 'Asia/Seoul', NOW);
      t(want === '12:07PM|2:07AM' && await rows(g) === want, 'opened link shows ' + await rows(g)); t(/12:07 PM in New York/.test(await card(g)), 'card names it');
      await p.click('#now'); t(!p.url().includes('at=') && await p.waitForFunction(() => document.getElementById('share').textContent === 'Copy link').then(() => true, () => false), 'back to a plain link after Now');
      await g.context().close(); await p.context().close();
    }));
    jobs.push(run('bad links', async t => {
      for (const at of ['2027-02-31T09:00,America/New_York', '2027-01-12T25:00,America/New_York', '2027-01-12T09:00,Europe/Paris', '<b>x</b>', '']) {
        const p = await open(C + '&at=' + at, 'America/New_York', NOW); t(await rows(p) === '10:07AM|12:07AM' && await card(p) === '', 'ignored: ' + at); await p.context().close(); }
      const p = await open(C + '.', 'America/New_York', NOW); t(await rows(p) === '10:07AM|12:07AM', 'last city survives a glued full stop: ' + await rows(p)); await p.context().close();
    }));
    await Promise.all(jobs);
  }));// both widths side by side
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
