// W127: looking for your own time zone on the map (or picking a guest's zone by mistake) must not throw that guest away.
// Pre-fix LIVE = FAIL: every column passed on the map became 'your time zone' and silently took a guest living there off the list.
// Usage: node meet/zonebrowse.playwright.js [meetUrl] [shotDir]   (mock API: nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const gin = p.getByLabel('Add guest time zone'), add = async t => { await gin.fill(t); await gin.press('Enter'); };
    const guests = () => p.$$eval('.chipb.on[title=Remove]', a => a.map(x => x.textContent.replace(/ [·✕].*/, '')).join(', ')), own = () => p.textContent('.tzbtn b');
    const is = async (want, m) => { const g = await guests(); ok(g === want, w + ' ' + m + ': ' + (g || 'none')); }, toast = async re => { const t = await p.textContent('#toast'); return re.test(t) ? '' : t; };
    const own2 = async t => { await p.locator('.tzbtn').click(); const i = p.getByLabel('Search time zones'); await i.fill(t); await i.press('Enter'); };
    await p.goto(U); await p.waitForSelector('.ac[data-k]');
    await add('Denver'); await add('Boston'); await add('Mumbai'); await is('Denver, Boston, Mumbai', 'three guests');
    await p.locator('.tzbtn').click(); const next = p.getByRole('button', { name: /▶/ }).or(p.locator('button[aria-label*="ast"]')).first();
    const seen = []; for (let i = 0; i < 5; i++) { await next.click(); seen.push(await own() + ' [' + await guests() + ']'); } console.log(w + ' ' + seen.join(' > '));
    await p.getByRole('button', { name: /^Use my device time zone/ }).click(); await is('Denver, Boston, Mumbai', 'back in the own zone after looking around on the map');
    await own2('Delhi'); await is('Denver, Boston', 'own zone = a guest\'s zone: the guest is off the list');
    ok(!await toast(/guest list/), w + ' and the page says so: ' + await p.textContent('#toast'));
    if (S) await p.screenshot({ path: S + '/zonebrowse-' + w + '.png' });
    await own2('Los Angeles'); await is('Denver, Boston, Mumbai', 'the mistake undone: the guest is back under the typed name');
    ok(!await toast(/^Time zone: Los Angeles$/), w + ' plain message: ' + await p.textContent('#toast'));
    await p.locator('.chipb.on[title=Remove]', { hasText: 'Denver' }).click(); await own2('Tokyo'); await own2('Los Angeles'); await is('Boston, Mumbai', 'a guest removed by hand stays removed');
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
