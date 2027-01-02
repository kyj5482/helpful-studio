// W187: the organizer adds a call link or place next to the final time: it goes into the chat text, the .ics and Google Calendar, stays in this browser, and guests never see the field.
// Usage: node meet/where.playwright.js [meetUrl] [shotDir]   (mock API, nothing reaches the server)
const { chromium } = require('playwright'), fs = require('fs');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], ID = 'where0000001', KEY = 'goodkey123456789', L = 'https://zoom.us/j/123?pwd=a,b&x=1';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const T = ['2027-01-12T23:00:00.000Z', '2027-01-13T17:00:00.000Z'];
  await Promise.all([390, 1000].map(async w => {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p.addInitScript(() => { window.copied = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.copied = t; }, write: async () => { throw new Error('no'); } } }); });
    const open = async (q, now) => { await p.clock.setFixedTime(new Date(now || '2027-01-08T17:00:00Z')); await p.goto('about:blank'); await p.goto(U + '#/p/' + ID + (q || '')); await p.waitForSelector('.card.final'); };
    const field = p.locator('#where'), chat = async () => { await p.evaluate(() => { window.copied = ''; }); await p.click('text=Copy times for chat'); await p.waitForFunction(() => window.copied); return p.evaluate(() => window.copied); };
    const ics = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.click('text=Download .ics')]); return fs.readFileSync(await d.path(), 'utf8').replace(/\r\n /g, ''); };
    const goog = async () => new URL(await p.getAttribute('.calbtn', 'href')).searchParams;
    try {
      await p.goto(U); await p.evaluate(([T, ID, KEY]) => { localStorage.clear(); localStorage.setItem('meetMock', JSON.stringify({ [ID]: { poll: { id: ID, title: 'Kickoff', slots: T, duration: 60, finalSlot: T[0], orgTz: 'America/Los_Angeles' }, org: KEY, votes: { Mina: [T[0]] } } })); }, [T, ID, KEY]);
      await open(); ok(await field.count() === 0, w + ' a guest has no such field');
      await open('?o=' + KEY); ok(await field.count() === 1, w + ' the organizer has it'); 
      ok(!/Where:/.test(await chat()) && !/LOCATION/.test(await ics()) && !(await goog()).has('location'), w + ' left empty: nothing is added');
      // W221: a chat app's browser may ignore the file without a word, so the press itself must say what to do then.
      await p.click('text=Download .ics'); ok(/No file\? Use Google Calendar/.test(await p.textContent('#toast')) && await p.locator('.calbtn').isVisible(), w + ' Download .ics names the other way when no file comes');
      await field.fill('  ' + L + ' ');
      const t = await chat(); ok(t.includes('\nWhere: ' + L + '\nPoll: '), w + ' chat text: ' + JSON.stringify(t));
      const i = await ics(); ok(i.includes('LOCATION:https://zoom.us/j/123?pwd=a\\,b&x=1\r\n'), w + ' .ics has the place');
      const g = await goog(); ok(g.get('location') === L && g.get('details').includes('Where: ' + L), w + ' Google Calendar has it');
      ok(!(await p.evaluate(() => localStorage.getItem('meetMock'))).includes('zoom'), w + ' not saved in the poll');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); if (S) await p.screenshot({ path: S + '/where-' + w + '.png', fullPage: true });
      await p.reload(); await p.waitForSelector('#where'); ok(await field.inputValue() === L && (await goog()).get('location') === L, w + ' still there after a reload');
      // W204: copying refused (browsers inside chat apps) → the text itself, selected, never a stale one.
      await p.evaluate(() => { window.exec = document.execCommand; Object.defineProperty(navigator.clipboard, 'writeText', { value: async () => { throw new Error('denied'); }, configurable: true }); document.execCommand = () => false; });
      const box = p.locator('.calrow + textarea'), btn = p.getByRole('button', { name: 'Copy times for chat' });
      ok(await box.count() === 1 && !(await box.isVisible()), w + ' no text box before copying');
      await btn.click(); await box.waitFor({ timeout: 3000 }).catch(() => {});
      await box.evaluate(async t => { const until = performance.now() + 2000, r = () => t.getBoundingClientRect(); for (let y; performance.now() < until && (y !== r().top || r().bottom > innerHeight);) { y = r().top; await new Promise(f => setTimeout(f, 150)); } }, null, { timeout: 3000 }).catch(() => {}); // the page may scroll smoothly
      const r = await box.evaluate(t => { const q = t.getBoundingClientRect(); return { v: t.value, on: document.activeElement === t, sel: t.selectionEnd - t.selectionStart, seen: q.top >= 0 && q.bottom <= innerHeight, wide: document.documentElement.scrollWidth > innerWidth }; }, null, { timeout: 3000 }).catch(() => ({ v: '' }));
      ok(r.v.startsWith('Kickoff (1 hr)') && r.v.includes('\nWhere: ' + L + '\nPoll: ') && r.on && r.sel === r.v.length, w + ' copy blocked: the text is shown, selected ' + JSON.stringify(r)); ok(r.seen && !r.wide, w + ' copy blocked: in view, no sideways overflow');
      ok(/blocks copying/.test(await p.textContent('#toast')), w + ' copy blocked: says so'); if (S) await p.screenshot({ path: S + '/where-blocked-' + w + '.png' });
      await field.fill('Room 4'); ok(!(await box.isVisible()), w + ' place edited: the old text is gone');
      await btn.click(); await box.waitFor({ timeout: 3000 }).catch(() => {}); ok(/\nWhere: Room 4\n/.test(await box.inputValue({ timeout: 3000 }).catch(() => '')), w + ' pressed again: the new place');
      await p.evaluate(() => { document.execCommand = window.exec; }); await btn.click(); await p.waitForFunction(() => /^Copied/.test(document.querySelector('#toast').textContent), null, { timeout: 3000 }).then(() => ok(true, w + ' old copy command works: says Copied'), () => ok(false, w + ' old copy command works: says Copied'));
      ok(!(await box.isVisible()), w + ' copied: no text box left');
      await p.evaluate(() => Object.defineProperty(navigator.clipboard, 'writeText', { value: async t => { window.copied = t; }, configurable: true }));
      await field.fill(''); ok(!/Where:/.test(await chat()), w + ' cleared: gone from the text'); await field.fill(L);
      await open('', '2027-01-20T17:00:00Z'); ok(await field.count() === 0, w + ' meeting over: not shown');
      await open(); await p.click('.orgdone > summary'); await p.click('.delpoll > summary'); await p.click('.delpoll button.sec'); await p.click('.delpoll button.sec'); await p.waitForFunction(i => !localStorage.getItem('org_' + i), ID); ok(!(await p.evaluate(i => localStorage.getItem('where_' + i), ID)), w + ' deleted with the poll');
    } catch (e) { ok(false, w + ' ' + e.message.split('\n')[0]); }
    ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
