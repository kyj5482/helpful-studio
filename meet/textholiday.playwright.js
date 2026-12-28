// W145: the texts that leave the page (invite email, chat text, .ics, Google Calendar) say when a time is a public holiday in a city, by that city's own date.
// Usage: node meet/textholiday.playwright.js [meetUrl] [shotDir]   (every API call is faked, the clock is fixed)
const { chromium } = require('playwright');
const fs = require('fs');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'abcdefghjkmn', KEY = 'k'.repeat(24);
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS' };
  // Los Angeles 4 PM on Feb 9, 10 and 15, 2027 = Tokyo Feb 10, 11 (National Foundation Day), 16. Feb 15 = Presidents' Day in Los Angeles, a normal day in Tokyo.
  const slots = ['10', '11', '16'].map(d => `2027-02-${d}T00:00:00.000Z`), LA = 'America/Los_Angeles', TK = 'Asia/Tokyo', H = '(public holiday)';
  await Promise.all([390, 1000].map(async w => { try {
    const open = async (finalSlot, zones) => { const c = await b.newContext({ timezoneId: LA, viewport: { width: w, height: 844 }, serviceWorkers: 'block', acceptDownloads: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(30000);
      await p.clock.setFixedTime(new Date('2027-02-03T17:00:00Z'));
      await p.addInitScript(() => { window.copied = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.copied = t; } } }); });
      await p.route('**/api/**', r => { const o = r.request().method() === 'OPTIONS'; return r.fulfill({ status: o ? 204 : 200, headers: cors, contentType: 'application/json', body: o || /\/api\/v\b/.test(r.request().url()) ? '' : JSON.stringify({ poll: { id: ID, title: 'Kickoff', slots, duration: 60, finalSlot, orgTz: LA }, votes: zones.map((tz, i) => ({ name: 'Guest' + i, tz, slots })) }) }); });
      await p.goto(U + '#/p/' + ID + '?o=' + KEY); await p.locator(finalSlot ? '.card.final' : '.best li').first().waitFor(); return p; };
    const end = async p => { ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!p.errs.length, w + ' no page errors ' + p.errs.join()); await p.context().close(); };
    const shot = async (p, n) => { if (S) { await p.waitForTimeout(600); await p.screenshot({ path: `${S}/textholiday-${n}-${w}.png`, fullPage: true }); } };
    // The email table as the guest reads it: one entry per time, one line per city (or per date from 4 cities on).
    const mail = p => p.evaluate(() => { const t = [...document.querySelectorAll('textarea')].find(x => x.value.includes('<table')); const d = new DOMParser().parseFromString(t.value.replace(/<br>/g, '\n'), 'text/html'); return [...d.querySelectorAll('td:first-child')].map(x => x.textContent.replace(/\u00a0/g, ' ')); });
    const off = cell => cell.split(/\n| · /).filter(l => l.includes(H)).map(l => (l.match(/Tokyo|Los Angeles/) || ['?'])[0]).join();

    let p = await open(null, [TK]), m = await mail(p);
    ok(m.length === 3 && m.map(off).join('|') === '|Tokyo|Los Angeles', w + ' email, 2 cities: ' + JSON.stringify(m)); await end(p);
    p = await open(null, [TK, 'Asia/Dubai', 'Asia/Kolkata']); m = await mail(p);
    ok(m.length === 3 && m.map(off).join('|') === '|Tokyo|Los Angeles', w + ' email, 4 cities: ' + JSON.stringify(m)); await end(p);

    const texts = async p => { await p.getByRole('button', { name: 'Copy times for chat' }).click(); await p.waitForFunction(() => window.copied); const chat = await p.evaluate(() => window.copied);
      const g = new URL(await p.getByRole('link', { name: 'Add to Google Calendar' }).getAttribute('href')).searchParams.get('details');
      const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Download .ics' }).click()]); return { chat, google: g, ics: fs.readFileSync(await d.path(), 'utf8').replace(/\r?\n[ \t]/g, '').replace(/\\n/g, '\n') }; };
    p = await open(slots[1], [TK]); let t = await texts(p);
    for (const k in t) ok(t[k].split('\n').filter(l => l.includes(H)).length === 1 && new RegExp('Tokyo: [^\\n]*\\(public holiday\\)').test(t[k]), w + ' ' + k + ' names the holiday in Tokyo only: ' + JSON.stringify(t[k].split('\n').filter(l => /Tokyo|Los Angeles/.test(l))));
    await shot(p, 'final'); await end(p);
    p = await open(slots[0], [TK]); t = await texts(p); ok(!Object.values(t).some(x => x.includes('holiday')), w + ' a normal day: nothing extra'); await end(p);
  } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); } }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
