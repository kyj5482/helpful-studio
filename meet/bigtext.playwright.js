// W50: small phones (320/360) and large text (390 px, all text 1.6x): the zone line and the days line are never cut off, nothing runs off the screen, the name box stays usable.
// Usage: node meet/bigtext.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'bigtext00001';
const sl = ['2027-01-12T17:00:00.000Z', '2027-01-12T18:00:00.000Z', '2027-01-13T17:00:00.000Z', '2027-01-14T17:00:00.000Z'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([[320, 1], [360, 1], [390, 1], [390, 1.6], [1000, 1]].map(async ([w, z]) => {
    const n = w + (z > 1 ? ' large text' : ''), c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 740 } }), p = await c.newPage(); p.setDefaultTimeout(12000);
    p.on('pageerror', e => ok(false, n + ' page error ' + e.message));
    const grow = () => p.evaluate(z => { if (z === 1) return; [...document.querySelectorAll('body *')].map(e => [e, parseFloat(getComputedStyle(e).fontSize)]).forEach(([e, f]) => { e.style.fontSize = f * z + 'px'; }); }, z);
    const cut = q => p.evaluate(q => { const e = [...document.querySelectorAll(q)].filter(e => e.offsetWidth); return e.length > 0 && e.every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).overflowX === 'visible'); }, q);
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    const shot = k => S && p.screenshot({ path: `${S}/bigtext-${w}${z > 1 ? 'big' : ''}-${k}.png` });
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.goto(U); await p.waitForSelector('.dsum span'); await grow();
      ok(await cut('.tzbtn small') && await cut('.dsum>span'), n + ' create: zone line and days line shown in full');
      ok(await fits(), n + ' create: no sideways overflow'); await shot('create');
      await p.evaluate(([ID, sl]) => { const poll = { title: 'Quarterly planning call', slots: sl, duration: 60, orgTz: 'America/New_York' };
        localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, ...poll }, org: 'goodkey123456789', votes: { Mina: [sl[0]] } }, [ID + 'f']: { poll: { id: ID + 'f', ...poll, finalSlot: sl[0] }, org: 'goodkey123456789', votes: { Mina: [sl[0]] } } })); }, [ID, sl]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID); await p.waitForSelector('.bar input'); await grow();
      ok(await cut('.tzbtn small') && await fits(), n + ' guest: zone line in full, no sideways overflow');
      const r = await p.evaluate(() => { const i = document.querySelector('.bar input'), s = [...document.querySelectorAll('.bar button')].find(x => /Save my times/.test(x.textContent)).getBoundingClientRect(), a = i.getBoundingClientRect(); return { em: a.width / parseFloat(getComputedStyle(i).fontSize), in: s.right <= innerWidth && s.bottom <= innerHeight && a.left >= 0, h: document.querySelector('.bar').offsetHeight, row: Math.abs(s.top + s.height / 2 - a.top - a.height / 2) < 4 }; });
      ok(r.em >= 6.4 && r.in, n + ' guest: name box is ' + r.em.toFixed(1) + ' em wide, Save on screen');
      ok(z > 1 ? r.h < 190 : r.row, n + ' guest: bar height ' + r.h + (z > 1 ? '' : ', still one row')); await shot('guest');
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + 'f'); await p.waitForSelector('.card.final .zl li'); await grow();
      ok(await fits() && await p.evaluate(() => document.querySelector('.zl').getBoundingClientRect().right <= document.querySelector('.calrow').getBoundingClientRect().right + 1), n + ' final: other zones stay inside the card'); await shot('final');
    } catch (e) { ok(false, n + ' stopped: ' + e.message.split('\n')[0]); }
    await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
