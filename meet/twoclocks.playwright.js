// W132: the world clock open in two tabs. A change in one tab reaches the other, and no tab writes an old list over it (cities and names used to be lost).
// Usage: node meet/twoclocks.playwright.js [clockUrl] [shotDir]   (page clock fixed, beacons blocked)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/clock/', out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  await Promise.all([390, 1000].map(async w => {
    const ctx = async () => { const x = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
      await x.route('**/api/**', r => r.fulfill({ status: 204, body: '' })); return x; };
    const open = async (x, hash) => { const p = await x.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
      await p.clock.setFixedTime(new Date('2027-01-10T15:07:00Z')); await p.goto(base + hash); await p.waitForSelector('#list .row'); return p; };
    const shown = p => p.$$eval('#list .row', l => l.map(e => e.dataset.z).join());
    const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('clockZones')).join());
    const names = p => p.evaluate(() => localStorage.getItem('clockNames'));
    const until = (p, f, a) => p.waitForFunction(f, a, { timeout: 3000, polling: 50 }).then(() => true, () => false);
    const has = (p, z) => until(p, z => [...document.querySelectorAll('#list .row')].some(r => r.dataset.z === z), z), hasNot = (p, z) => until(p, z => ![...document.querySelectorAll('#list .row')].some(r => r.dataset.z === z), z);
    const add = async (p, t) => { await p.fill('#q', t); await p.locator('#res li[role=option]').first().click(); };
    const rm = (p, z) => p.locator('.row[data-z="' + z + '"] .rm').click();
    const run = async (name, f) => { const x = await ctx(); try { await f(x, (c, m) => ok(c, w + ' ' + name + ': ' + m)); } catch (e) { ok(false, w + ' ' + name + ': ' + e.message.split('\n')[0]); } await x.close(); };
    const START = '#c=Asia/Seoul,Europe/London';
    await run('add', async (x, t) => { const A = await open(x, START), B = await open(x, '');
      await add(B, 'Cairo'); t(await has(A, 'Africa/Cairo'), 'the other tab shows Cairo: ' + await shown(A)); t(/Africa\/Cairo/.test(A.url()), 'and its address');
      await add(A, 'Lima'); t(/Cairo.*Lima/.test(await saved(A)), 'both cities saved: ' + await saved(A)); t(await has(B, 'America/Lima'), 'and shown in the first tab');
      if (out) await A.screenshot({ path: out + '/twoclocks-' + w + '.png' });
      await rm(A, 'Europe/London'); t(await hasNot(B, 'Europe/London'), 'a removed city goes in both'); await add(B, 'Paris'); t(!/London/.test(await saved(B)), 'and does not come back: ' + await saved(B)); });
    await run('names', async (x, t) => { const A = await open(x, START), B = await open(x, '');
      await A.locator('.row[data-z="Europe/London"] .nm').click(); await A.locator('.nmi').pressSequentially('To'); // a name half typed while the other tab changes the list
      await add(B, 'Cairo'); await B.locator('.row[data-z="Africa/Cairo"] .nm').click(); await B.locator('.nmi').fill('Omar'); await B.keyboard.press('Enter');
      await A.waitForTimeout(200); t(await A.locator('.nmi').count() === 1 && await A.locator('.nmi').inputValue() === 'To', 'typing is not disturbed'); await A.keyboard.type('m'); await A.keyboard.press('Enter');
      t(/Tom/.test(await names(A)) && /Omar/.test(await names(A)), 'both names saved: ' + await names(A)); t(await has(A, 'Africa/Cairo'), 'and the new city is shown'); });
    await run('same city', async (x, t) => { const A = await open(x, START), B = await open(x, '');
      await A.fill('#q', 'Cairo'); await A.waitForSelector('#res li[role=option]'); await add(B, 'Cairo'); await has(A, 'Africa/Cairo'); await A.locator('#q').press('Enter');
      t((await saved(A)).split(',').filter(z => z === 'Africa/Cairo').length === 1, 'added in both tabs = once: ' + await saved(A)); });
    await run('old tab', async (x, t) => { const A = await open(x, START), B = await open(x, ''); await A.evaluate(() => window.stop());
      // what a phone does with a tab it dropped from memory: the old address and its history entry come back, but no event was ever heard
      const old = await A.evaluate(() => [location.hash, history.state]); await add(B, 'Cairo'); await has(A, 'Africa/Cairo');
      await A.evaluate(([h, s]) => history.replaceState(s, '', h), old); await A.reload(); await A.waitForSelector('#list .row');
      t(await A.locator('#own').isHidden() && /Cairo/.test(await shown(A)), 'opens on the list as it is now, not as somebody else’s link: ' + await shown(A)); });
    await run('someone’s link', async (x, t) => { const A = await open(x, START), G = await open(x, '#c=Asia/Tokyo,Asia/Kolkata');
      await add(A, 'Cairo'); t(await until(G, () => /Cairo/.test(document.getElementById('ownm').textContent)), 'the card names my list as it is now'); t(await shown(G) === 'Asia/Tokyo,Asia/Kolkata', 'the link’s cities stay: ' + await shown(G));
      await G.reload(); await G.waitForSelector('#list .row'); t(await G.locator('#own').isVisible() && await shown(G) === 'Asia/Tokyo,Asia/Kolkata', 'also after a reload'); t(/Cairo/.test(await saved(G)), 'my list is untouched');
      await G.click('#ownk'); t(await has(A, 'Asia/Tokyo') && await hasNot(A, 'Africa/Cairo'), '“use these” reaches the other tab: ' + await shown(A)); });
    await run('full clock', async (x, t) => { const Z = ['Asia/Seoul', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'America/Denver', 'America/New_York', 'America/Chicago', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Australia/Sydney', 'America/Lima'];
      const A = await open(x, '#c=' + Z.join()), B = await open(x, '#add=Africa/Cairo'); t(await B.locator('#full').isVisible(), 'Cairo waits');
      await rm(A, 'America/Lima'); t(await has(B, 'Africa/Cairo') && await B.locator('#full').isHidden(), 'room made in the other tab: Cairo is added'); t(await has(A, 'Africa/Cairo'), 'in both'); });
  }));
  await b.close(); console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
