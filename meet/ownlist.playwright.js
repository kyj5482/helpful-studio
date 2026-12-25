// W87: opening someone else's clock link must not replace the reader's own saved cities and names. The link's cities are shown, the reader's list stays saved,
// and a card offers both ways out. A first-time reader, their own address after a reload, and 'Add to my clock' links see no card.
// Usage: node meet/ownlist.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const ctx = async () => { const x = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
      await x.route('**/api/**', r => r.fulfill({ status: 204, body: '' })); return x; };
    const open = async (x, hash) => { const p = await x.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.clock.setFixedTime(new Date('2027-01-10T15:07:00Z')); await p.goto(base + hash); await p.waitForSelector('#list .row'); return p; };
    const list = p => p.$$eval('#list .row .city', l => l.map(e => e.firstChild.textContent + (e.querySelector('[translate=no]') ? e.childNodes[1].textContent : '')).join('|'));
    const saved = p => p.evaluate(() => localStorage.getItem('clockZones') + localStorage.getItem('clockNames'));
    const card = p => p.evaluate(() => { const e = document.getElementById('own'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ') : ''; });
    const run = async (name, f) => { try { await f((c, m) => ok(c, w + ' ' + name + ': ' + m)); } catch (e) { ok(false, w + ' ' + name + ': ' + e.message.split('\n')[0]); } };
    const OWN = '#c=Asia/Seoul,Europe/Paris,Asia/Tokyo,America/Denver&n=,Mina,,', LINK = '#c=America/New_York,Asia/Kolkata&n=Tom,';
    const setup = async () => { const x = await ctx(), p = await open(x, OWN), s = await saved(p), l = await list(p), c = await card(p); await p.close(); return { x, s, l, c }; };
    await run('first visit', async t => { const { x, s, l, c } = await setup(); t(c === '' && /Paris/.test(s) && /Mina/.test(s), 'a link is saved when nothing was saved before, no card: ' + s);
      const p = await open(x, ''); t(await list(p) === l && await card(p) === '', 'plain visit shows it: ' + await list(p)); await p.reload(); await p.waitForSelector('#list .row'); t(await card(p) === '', 'own address after a reload: no card'); await x.close(); });
    await run('link', async t => { const { x, s, l } = await setup(); let p = await open(x, LINK + '&at=2027-01-12T09:00,America/New_York');
      t(await saved(p) === s, 'own list still saved: ' + await saved(p)); t(/New York.*Kolkata|New York.*India|New York.*Mumbai/.test(await list(p)), 'link cities shown: ' + await list(p));
      const c = await card(p); t(/Seoul, Paris, Tokyo \+ 1 more/.test(c) && !/Mina/.test(c), 'card: ' + c);
      t(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#own button')].every(e => e.getBoundingClientRect().height >= 44)), 'fits, buttons 44 px');
      if (out) await p.screenshot({ path: out + '/ownlist-' + w + '.png' });
      await p.locator('button[aria-label^="Remove"]').last().click(); t(await saved(p) === s && (await list(p)).split('|').length === 1, 'a change on the link list does not touch the own list');
      await p.reload(); await p.waitForSelector('#list .row'); t((await list(p)).split('|').length === 1 && await saved(p) === s && await card(p) !== '', 'the change survives a reload');
      await p.click('#ownb'); t(await list(p) === l && await card(p) === '' && await saved(p) === s && !/New_York|at=/.test(p.url()) && /Mina/.test(p.url()), 'Back to my cities: ' + await list(p));
      t(await p.evaluate(() => document.getElementById('shd').hidden), 'link time gone too');
      await p.close(); p = await open(x, ''); t(await list(p) === l, 'next visit: own list'); await x.close(); });
    await run('replace', async t => { const { x } = await setup(); let p = await open(x, LINK); const want = await list(p); await p.click('#ownk'); t(await card(p) === '' && await list(p) === want && /New_York.*Kolkata.*Tom/.test(await saved(p)) && !/Paris|Mina/.test(await saved(p)), 'saved now: ' + await saved(p));
      await p.close(); p = await open(x, ''); t(await list(p) === want, 'next visit: ' + await list(p)); await x.close(); });
    await run('add link', async t => { const { x } = await setup(), p = await open(x, '#add=Africa/Cairo'); t(await card(p) === '' && /Paris.*Cairo/.test(await saved(p)) && /Mina/.test(await saved(p)), 'adds to the own list: ' + await saved(p)); await x.close(); });
  }));
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
