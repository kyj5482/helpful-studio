// W148: the browser tab, bookmarks and history name the poll; the start page, a deleted poll and a slow load of another poll do not keep an old name. No counter script may read the title on /meet/.
// Usage: node meet/tabtitle.playwright.js [meetUrl] [shotDir]   (every API call is faked; nothing reaches the real server)
const { chromium } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], A = 'tabtitleaaa1', B = 'tabtitlebbb2', X = 'tabtitlexxx3', N = 'tabtitlennn4', L = 'Quarterly planning with the Seoul, London and São Paulo teams 2027';
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' }, names = { [A]: 'Kickoff', [B]: L, [N]: '' }, slots = ['2027-01-12T17:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: w, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), other = []; let free, held = null; p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000);
    p.on('pageerror', e => ok(false, w + ' page error ' + e.message)); p.on('request', r => { if (/goatcounter|zgo\.at/.test(r.url())) other.push(r.url()); });
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/api/**', async r => { const id = new URL(r.request().url()).pathname.split('/')[3], send = (status, o) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
        if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (id === B && held) await held;
        return id in names ? send(200, { poll: { id, title: names[id], slots, duration: 60, finalSlot: null }, votes: [] }) : send(404, { error: 'Poll not found or expired' }); });
      const go = h => p.evaluate(h => { location.hash = h; }, h), ready = () => p.waitForSelector('.slot[data-s]');
      await p.goto(U); await p.waitForSelector('#title'); const home = await p.title(); ok(/^Overlap/.test(home), w + ' start page: ' + home);
      await go('#/p/' + A); await ready(); ok(await p.title() === 'Kickoff · Overlap', w + ' poll: ' + await p.title()); if (S) await p.screenshot({ path: `${S}/tabtitle-${w}.png` });
      held = new Promise(r => { free = r; }); await go('#/p/' + B); await p.waitForSelector('.skel'); ok(await p.title() === home, w + ' while another poll loads: not the old name');
      free(); await ready(); ok(await p.title() === L + ' · Overlap', w + ' second poll, long name with accents');
      await p.goBack(); await p.waitForFunction(() => document.title.startsWith('Kickoff')); ok(true, w + ' Back: the first name again');
      await go('#/p/' + X); await p.waitForFunction(() => /expired|not found|deleted|no longer/i.test(document.querySelector('#app').innerText)); ok(await p.title() === home, w + ' a poll that is gone: no old name');
      await go('#/p/' + N); await ready(); ok(await p.title() === home, w + ' a poll without a name');
      await go('#/'); await p.waitForSelector('#title'); ok(await p.title() === home, w + ' start page again');
      await p.goto('about:blank'); await p.goto(U + '#/p/' + A + '?as=Mina&slot=0'); await ready(); ok(await p.title() === 'Kickoff · Overlap', w + ' personal link: poll name only, no guest name');
      ok(!other.length, w + ' no visitor counter on this page ' + other.join());
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); } await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
