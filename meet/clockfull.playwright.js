// W88: 'See the time in <city>' on a city page (clock/#add=ZONE). A full clock (12 cities) must say so and let the reader choose what to take out: never drop the new
// or a saved city silently. With room, the city goes last and the reader's own order stays; a city that is already there does not move.
// Usage: node meet/clockfull.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked)
const { chromium } = require('playwright');
const T12 = ['Europe/Paris', 'Asia/Seoul', 'Asia/Tokyo', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Australia/Sydney', 'America/Los_Angeles', 'Asia/Dubai', 'Asia/Singapore', 'America/Chicago', 'Europe/Berlin'];
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const start = async (zones, hash) => { const x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
      await x.route('**/api/**', r => r.fulfill({ status: 204, body: '' }));
      if (zones) await x.addInitScript(z => { if (!localStorage.getItem('clockZones')) { localStorage.setItem('clockZones', JSON.stringify(z)); localStorage.setItem('clockNames', '{"Europe/Paris":"Mina","Europe/Berlin":"Will"}'); } }, zones);
      const p = await x.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.clock.setFixedTime(new Date('2027-01-10T15:07:00Z')); await p.goto(base + hash); await p.waitForSelector('#list .row'); return p; };
    const rows = p => p.$$eval('#list .row', l => l.map(e => e.dataset.z).join());
    const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('clockZones')).join());
    const names = p => p.evaluate(() => localStorage.getItem('clockNames'));
    const card = p => p.evaluate(() => { const e = document.getElementById('full'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ') : ''; });
    const inView = (p, z) => p.waitForFunction(z => { const r = document.querySelector('#list .row[data-z="' + z + '"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }, z).then(() => true, () => false);
    const run = async (name, f) => { try { await f((c, m) => ok(c, w + ' ' + name + ': ' + m)); } catch (e) { ok(false, w + ' ' + name + ': ' + e.message.split('\n')[0]); } };
    const all = T12.join();
    await run('full', async t => { const p = await start(T12, '#add=Africa/Cairo'), c = await card(p);
      t(await rows(p) === all && await saved(p) === all, 'order and cities unchanged until the reader chooses: ' + await saved(p));
      t(/12 cities/.test(c) && /Cairo/.test(c) && /5:07 PM\. To add Cairo, tap the city to take out/.test(c) && /Mina · Paris/.test(c), 'card: ' + c);
      t(await p.evaluate(() => { const l = [...document.querySelectorAll('#full button')]; return l.length === 13 && document.documentElement.scrollWidth <= innerWidth && l.every(e => e.getBoundingClientRect().height >= 44) && l[0].getBoundingClientRect().bottom <= innerHeight; }), '12 cities + keep, 44 px, no sideways scroll, on the first screen');
      t(await p.evaluate(() => [...document.querySelectorAll('#full [translate=no]')].map(e => e.textContent).join() === 'Mina,Will'), 'names marked translate=no');
      if (out) await p.screenshot({ path: out + '/clockfull-' + w + '.png' });
      await p.click('#full [data-z="Asia/Tokyo"]'); const want = T12.filter(z => z !== 'Asia/Tokyo').concat('Africa/Cairo').join();
      t(await rows(p) === want && await saved(p) === want && await card(p) === '', 'Tokyo out, Cairo last: ' + await saved(p)); t(/Mina.*Will/.test(await names(p)), 'other names kept: ' + await names(p));
      t(await inView(p, 'Africa/Cairo'), 'the new city is on screen'); if (out) await p.screenshot({ path: out + '/clockfull-done-' + w + '.png' });
      await p.reload(); await p.waitForSelector('#list .row'); t(await rows(p) === want && await card(p) === '', 'same after a reload'); await p.context().close(); });
    await run('keep', async t => { const p = await start(T12, '#add=Africa/Cairo'); await p.click('#fullk'); t(await card(p) === '' && await saved(p) === all && await rows(p) === all, 'nothing changed: ' + await saved(p)); await p.context().close(); });
    await run('cross', async t => { const p = await start(T12, '#add=Africa/Cairo'); await p.click('button[aria-label="Remove London"]'); t(await card(p) === '' && await saved(p) === T12.filter(z => z !== 'Europe/London').concat('Africa/Cairo').join(), 'the ✕ on a row makes room too: ' + await saved(p)); await p.context().close(); });
    await run('already there', async t => { const p = await start(T12, '#add=Asia/Tokyo'); t(await card(p) === '' && await saved(p) === all, 'full, city already saved: nothing moves: ' + await saved(p)); t(await inView(p, 'Asia/Tokyo'), 'it is on screen'); await p.context().close(); });
    await run('room', async t => { const l = ['Europe/Paris', 'Asia/Tokyo', 'Asia/Seoul'], p = await start(l, '#add=Africa/Cairo'); t(await saved(p) === l.concat('Africa/Cairo').join() && await card(p) === '', 'own order kept, new city last: ' + await saved(p)); t(await inView(p, 'Africa/Cairo'), 'the new city is on screen'); await p.context().close(); });
    await run('own zone removed', async t => { const l = ['Europe/Paris', 'Asia/Tokyo'], p = await start(l, '#add=Africa/Cairo'); t(await saved(p) === l.concat('Africa/Cairo').join(), 'a zone the reader took out does not come back: ' + await saved(p)); await p.context().close(); });
    await run('first visit', async t => { const p = await start(null, '#add=Africa/Cairo'); t(/^Asia\/Seoul,.*Africa\/Cairo$/.test(await saved(p)) && await card(p) === '', 'own zone first, new city last: ' + await saved(p)); await p.context().close(); });
    await run('bad zone', async t => { const p = await start(T12, '#add=Mars/Base'); t(await card(p) === '' && await saved(p) === all, 'ignored'); await p.context().close(); });
  }));
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
