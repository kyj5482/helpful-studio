// W113: the browser's own Share menu (iPhone Safari) sends <link rel="canonical">, not the address bar. A poll or a city list lives behind '#', so the canonical must carry it,
// without the organizer key or the guest's name; a plain visit keeps the plain address (search engines). Chat previews: the text speaks to the guest who gets a poll link too.
// Usage: node meet/shareurl.playwright.js [siteBase] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const B = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/'), S = process.argv[3], M = B + 'meet/', ID = 'shareurl0001', KEY = 'goodkey123456789';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  const ctx = async (w, block) => { const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }); await c.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' })); await c.route('**/api/v?**', r => r.abort()); const p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z')); return p; };
  const canon = p => p.evaluate(() => { const l = document.querySelectorAll('link[rel=canonical]'); return l.length === 1 ? l[0].href : 'count ' + l.length; });
  const path = u => u.replace(/^https?:\/\/[^/]+(\/helpful-studio)?/, '');
  await Promise.all([390, 1000].map(async w => {
    try {
      const p = await ctx(w); await p.goto(M + '?ref=pair'); await p.waitForSelector('#app .card');
      ok(path(await canon(p)) === '/meet/', w + ' poll form, plain visit: plain address (' + path(await canon(p)) + ')');
      await p.evaluate(([T, ID, KEY]) => localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: null }, org: KEY, votes: { Mina: [T[0]] } } })), [T, ID, KEY]);
      for (const [q, n] of [['', 'poll link'], ['?as=Mina%20Park&slot=0', 'personal link: no guest name'], ['?o=' + KEY, 'organizer link: no key']]) {
        await p.goto('about:blank'); await p.goto(M + '#/p/' + ID + q); await p.waitForSelector('.slot[data-s]');
        ok(path(await canon(p)) === '/meet/#/p/' + ID, w + ' ' + n + ' (' + path(await canon(p)) + ')');
      }
      if (S) await p.screenshot({ path: S + '/shareurl-' + w + '.png' });
      // what the receiver gets: the shared address opens the poll, not the form
      const shared = M + new URL(await canon(p)).hash; await p.goto('about:blank'); await p.goto(shared); await p.waitForSelector('.slot[data-s]'); ok(/Kickoff/.test(await p.textContent('#app')), w + ' the shared address opens the poll');
      await p.evaluate(() => { location.hash = '#/'; }); await p.waitForFunction(() => !document.querySelector('.slot[data-s]') && document.querySelector('#app .card')); ok(!/\/p\//.test(await canon(p)), w + ' back on the form: the poll is gone from it');
      // world clock
      await p.goto('about:blank'); await p.goto(M + 'clock/#c=Asia/Seoul,Europe/Paris'); await p.waitForFunction(() => /Paris/.test(document.body.innerText)); ok(/\/meet\/clock\/#c=Asia\/Seoul,Europe\/Paris/.test(path(await canon(p))), w + ' clock: a shared list stays (' + path(await canon(p)) + ')');
      const p2 = await ctx(w); await p2.goto(M + 'clock/'); await p2.waitForFunction(() => location.hash.length > 3); ok(path(await canon(p2)) === '/meet/clock/', w + ' clock, plain visit: plain address (' + path(await canon(p2)) + ')');
      await p2.mouse.click(5, 300); ok(/#c=/.test(await canon(p2)), w + ' clock, after the first touch: carries the list');
      // daylight saving checker
      await p2.goto(M + 'dst/'); await p2.waitForSelector('#days button'); ok(path(await canon(p2)) === '/meet/dst/', w + ' DST checker, plain visit: plain address');
      await p2.click('#days button >> nth=1'); ok((await canon(p2)).split('#')[1] === await p2.evaluate(() => location.hash.slice(1)) && /#c=/.test(await canon(p2)), w + ' DST checker, after a change: carries the choice');
    } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); }
  }));
  // chat previews
  const c = await b.newContext(), get = async u => (await c.request.get(B + u)).text(), og = (h, k) => (h.match(new RegExp('property="og:' + k + '" content="([^"]*)"')) || [])[1];
  const mh = await get('meet/'); ok(/poll link/.test(og(mh, 'description')) && og(mh, 'description').length <= 110, 'the preview of a poll link tells the guest what to do, in 110 characters');
  for (const u of ['meet/clock/', 'meet/dst/', 'meet/time/', 'meet/time/new-york-and-london/', 'meet/time/city/london/', 'blog/']) { const h = await get(u); ok(og(h, 'image') && og(h, 'image:alt') && og(h, 'site_name') && og(h, 'image:width') === '1200', u + ' preview has picture, size, alt text and site name'); }
  // W190: a link that is posted shows its own tool, not the meeting poll's picture; the picture must exist, in the size the page states.
  for (const [u, pic] of [['meet/', 'meet/og.png'], ['meet/clock/', 'meet/clock/og.png'], ['meet/dst/', 'meet/dst/og.png'], ['meet/korea-time/', 'meet/korea-time/og.png'], ['host/', 'host/og.png']]) {
    const h = await get(u), r = await c.request.get(B + pic), png = await r.body();
    ok((og(h, 'image') || '').endsWith('/helpful-studio/' + pic) && /summary_large_image/.test(h) && og(h, 'image:alt') && og(h, 'image:width') === '1200', u + ' preview shows its own picture, large, with alt text');
    ok(r.ok() && png.length > 30 && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630 && png.length < 300000, pic + ' is 1200×630 and under 300 KB'); }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
