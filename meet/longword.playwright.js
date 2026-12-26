// W93: a meeting name that is one long word (a pasted video-call link) or a 40-letter guest name must not make the page wider than the screen.
// Usage: node meet/longword.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'longword0001', KEY = 'goodkey123456789';
const TITLE = 'https://example.com/j/98765432101?pwd=' + 'aB3dE5fG7h'.repeat(8), WHO = 'Wolfeschlegelsteinhausenbergerdorffwelch', T = ['2027-01-12T22:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T22:00:00.000Z'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([320, 390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: w, height: 844 }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultNavigationTimeout(30000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const see = async (what, hash, sel, o = {}) => {
      await p.goto(U); await p.evaluate(([T, ID, KEY, TITLE, WHO, o]) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: TITLE, slots: T, duration: 60, finalSlot: o.final ? T[0] : null, orgTz: 'Asia/Seoul' }, org: KEY, votes: { [WHO]: [T[0]], Lee: [T[1]] } } }));
        if (o.org) { localStorage.setItem('org_' + ID, KEY); localStorage.setItem('guests_' + ID, WHO + ', Lee'); } if (o.list) localStorage.setItem('myPolls', JSON.stringify([{ id: ID, title: TITLE, org: true, ts: 1 }])); }, [T, ID, KEY, TITLE, WHO, o]);
      await p.goto('about:blank'); await p.goto(U + hash); await p.waitForSelector(sel); await p.waitForTimeout(150);
      await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
      const r = await p.evaluate(() => { const W = innerWidth, inBox = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(q).overflowX)) return true; return false; };
        const cut = [...document.querySelectorAll('#app *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && !inBox(e); }); return { over: document.documentElement.scrollWidth - W, cut: cut.slice(0, 4).map(e => e.tagName + '.' + e.className) }; });
      if (S) await p.screenshot({ path: S + '/longword-' + what.replace(/\W+/g, '-') + '-' + w + '.png', fullPage: true });
      ok(r.over <= 0 && !r.cut.length, w + ' ' + what + ': ' + r.over + ' px too wide ' + r.cut.join(' '));
    };
    const P = '#/p/' + ID;
    await see('guest poll', P, '.slot[data-s]');
    await see('one-tap card', P + '?as=Q' + WHO.slice(1) + '&slot=0', 'text=One tap to answer');
    await see('organizer', P, '.slot[data-s]', { org: 1 });
    await see('your polls', '', 'text=polls on this device', { list: 1 });
    await see('final time, organizer', P, '.card.final', { final: 1, org: 1 });
    await see('final time, guest', P, '.card.final', { final: 1 });
    if (w === 390) { const [d] = await Promise.all([p.waitForEvent('download'), p.click('text=Download .ics')]); const x = require('fs').readFileSync(await d.path(), 'utf8');
      ok(x.endsWith('END:VCALENDAR\r\n'), w + ' .ics: the last line ends with a line break too (RFC 5545)'); ok(x.replace(/\r\n /g, '').includes('SUMMARY:' + TITLE), w + ' .ics keeps the whole name'); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
