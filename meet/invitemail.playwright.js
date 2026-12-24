// W61: the copied invite email stays short with many cities, says the meeting length, and every link of a personal email knows the guest's name.
// Usage: node meet/invitemail.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'mailcities01', TITLE = 'R&D <Q1> "plan"';
const Z9 = ['America/Los_Angeles', 'America/Sao_Paulo', 'Europe/London', 'Europe/Berlin', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Seoul', 'Australia/Sydney'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  await Promise.all([[390, Z9], [1000, Z9], [390, ['Asia/Seoul']]].map(async ([w, zones]) => {
    const tag = w + ' px, ' + (zones.length + 1) + ' cities: ', c = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.got = { plain: t }; }, write: async it => { window.got = { plain: await (await it[0].getType('text/plain')).text(), html: await (await it[0].getType('text/html')).text() }; } } }));
      await p.goto(U); await p.evaluate(([ID, zones, title]) => {
        const s = []; for (let d = 11; d < 15; d++) for (const h of [13, 14, 15, 22]) s.push(`2027-01-${d}T${h}:00:00.000Z`);
        localStorage.setItem('zones_' + ID, JSON.stringify(zones)); localStorage.setItem('org_' + ID, 'goodkey123456789'); localStorage.setItem('guests_' + ID, 'Zoë K');
        localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title, slots: s, duration: 90, finalSlot: null, orgTz: 'America/New_York' }, org: 'goodkey123456789', votes: {} } }));
      }, [ID, zones, TITLE]);
      await p.goto('about:blank'); await p.goto(U + '#/p/' + ID);
      const copy = async sel => { await p.evaluate(() => { window.got = null; }); await p.click(sel); await p.waitForFunction(() => window.got && window.got.html); return p.evaluate(() => window.got); };
      const all = await copy('button:has-text("Copy email snippet")'), one = await copy('button:has-text("Copy email for Zo")');
      const m = await c.newPage(); await m.setContent('<body style="font:14px Arial;margin:12px">' + one.html);
      const r = await m.evaluate(() => ({ head: document.querySelector('p').textContent, rows: [...document.querySelectorAll('tr')].map(t => t.cells[0].innerText.replace(/\u00a0/g, ' ')), links: [...document.querySelectorAll('a')].map(a => a.href), h: document.body.scrollHeight, over: document.documentElement.scrollWidth > innerWidth }));
      if (S) await m.screenshot({ path: S + '/invitemail-' + w + '-' + zones.length + '.png', fullPage: true });
      ok(r.head.includes(TITLE) && /1\.5 hr|90 min|1 hr 30/.test(r.head), tag + 'title as typed + length: ' + r.head);
      ok(r.rows.length === 8 && r.links.length === 9 && r.links.every(l => l.includes('as=Zo%C3%AB%20K')), tag + 'all 9 links know the name');
      ok(!all.html.includes('as=') && !all.plain.includes('as='), tag + 'the general email names nobody');
      ok(all.plain.includes(TITLE) && all.plain.includes('#/p/' + ID) && one.plain.startsWith('Hi Zoë K') && one.plain.includes('?as=Zo'), tag + 'plain text is an invitation, not a bare link');
      const row = r.rows[1]; // 2027-01-11 22:00 UTC
      if (zones.length > 3) {
        const [d1, d2, ...x] = row.split('\n');
        ok(!x.length && d1.startsWith('Mon, Jan 11: Los Angeles 2:00 PM PST · New York 5:00 PM EST') && /Berlin 11:00 PM CET$/.test(d1), tag + 'first date, west to east: ' + d1);
        ok(d2 === 'Tue, Jan 12: Dubai 2:00 AM GST · Kolkata 3:30 AM IST · Seoul 7:00 AM KST · Sydney 9:00 AM AEDT', tag + 'next date on its own line: ' + d2);
        if (w === 390) ok(r.h < 1700, tag + 'email height ' + r.h + ' px (was about 2,270)');
      } else ok(row === 'New York: Mon, Jan 11, 5:00 PM EST\nSeoul: Tue, Jan 12, 7:00 AM KST', tag + 'few cities stay one per line');
      ok(!r.over, tag + 'no sideways overflow');
      // The personal 'See all' link really knows the guest.
      const g = await c.newPage(); await g.route('**/config.js', q => q.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' })); await g.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
      await g.goto(r.links[8]); await g.waitForSelector('.slot'); ok(await g.evaluate(() => [...document.querySelectorAll('input')].some(i => i.value === 'Zoë K')), tag + "'See all' opens with the name filled in");
    } catch (e) { ok(false, tag + 'stopped: ' + e.message.split('\n')[0]); }
    ok(!errs.length, tag + 'no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
