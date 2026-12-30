// Quick vote: personal email link (?slot=i&as=Name) shows a one-tap confirm card; nothing saved until tap; merges with earlier votes.
// Usage: node meet/quickvote.playwright.js [baseUrl] [shotDir]   (mock API via config override)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  // Fixtures use slots on 2027-01-12…: the app hides passed times, so the page clock is pinned before them.
  { const nc = b.newContext.bind(b); b.newContext = async o => { const x = await nc(o); await x.clock.setFixedTime(new Date(process.env.HS_PAGE_NOW || '2026-12-22T12:00:00Z')); return x; }; }
  for (const [vw, vh] of [[1000, 1100], [390, 844]]) {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh }, ...(vw < 500 ? { isMobile: true, hasTouch: true } : {}) }); const p = await c.newPage();
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    const slots = ['2027-01-12T00:00:00.000Z', '2027-01-12T01:00:00.000Z', '2027-01-13T00:00:00.000Z'];
    await p.evaluate(s => localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 30, finalSlot: null }, org: 'x', votes: { Mina: [s[2]] } } })), slots);
    await p.goto(base + '#/p/abcdefabcdef?slot=1&as=Mina'); await p.waitForSelector('text=One tap to answer');
    const before = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Mina);
    ok(before.length === 1, vw + 'px nothing saved before tap');
    ok(!(await p.$('.card.own')), vw + 'px no "make your own" link before answering');
    ok(/Mina, does this work/.test(await p.textContent('body')), vw + 'px greets guest by name');
    await p.screenshot({ path: out + '/quick-' + vw + '.png' });
    // 12-21 W5: a night pick on the one-tap card is flagged (Seoul guest: slot 1 = 10:00 AM → no flag; London guest slot 0 = midnight → flag).
    ok(!/night for you/.test(await p.textContent('.card')), vw + 'px day pick: no night flag on one-tap card');
    await p.click('text=Yes, save'); await p.waitForSelector('text=✓ Saved, Mina');
    const after = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Mina);
    ok(after.length === 2 && after.includes(slots[1]) && after.includes(slots[2]), vw + 'px one tap saved + merged with earlier vote');
    const own = await p.$eval('.card.own a', a => ({ href: a.getAttribute('href'), t: a.textContent })).catch(() => null);
    ok(own && /\?ref=invite$/.test(own.href) && !/#/.test(own.href) && /Make your own poll/.test(own.t), vw + 'px after answering: "Make your own poll" link (ref=invite, no poll id) ' + (own && own.href));
    const tb = await p.evaluate(() => { const t = document.getElementById('toast'), r = t.getBoundingClientRect(), lh = parseFloat(getComputedStyle(t).lineHeight) || 20; return { txt: t.textContent, lines: Math.round((r.height - 22) / lh), l: r.left, r: r.right }; }); ok(/Saved ✓ Thanks, Mina/.test(tb.txt) && tb.lines <= 1 && tb.l >= 0 && tb.r <= vw, vw + 'px save toast on one line inside viewport (' + JSON.stringify(tb) + ')');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow (' + sw + ')');
    await p.screenshot({ path: out + '/quick-done-' + vw + '.png' });
    // 12-18 PRODUCT: voter's own picks are GREEN but the hint only explained blue → legend names both (swatches) + moon when any slot is night.
    const lg = await p.$eval('.vlg', e => ({ t: e.textContent, sw: e.querySelectorAll('.sw').length, bg: getComputedStyle(e.querySelector('.swm')).backgroundColor })).catch(() => null);
    ok(lg && /Green ✓ = your picks/.test(lg.t) && /darker blue = more people said yes/.test(lg.t) && lg.sw === 2 && lg.bg !== 'rgba(0, 0, 0, 0)', vw + 'px voter legend explains green picks + blue heat (' + (lg && lg.t.slice(0, 60)) + ')');
    // W183 12-30: every guest's name, times and zone come back to anyone who has the link, but only the organizer was ever named → said before saving; the link opens beside the poll.
    const seen = await p.$eval('.seen', e => ({ t: e.textContent, a: e.querySelector('a').getAttribute('href') + '|' + e.querySelector('a').target })).catch(() => null); ok(seen && /Anyone with this link can see your name, times and time zone/.test(seen.t) && seen.a === 'privacy/|_blank', vw + 'px guest is told who can see the answer');
    const tip = /with a mouse/.test(await p.textContent('body')); ok(vw < 500 ? !tip : tip, vw + 'px mouse-drag tip only on hover devices (' + tip + ')');
    { const c2 = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh } }); const q = await c2.newPage();
      await q.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await q.goto(base); await q.evaluate(s => localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 30, finalSlot: null }, org: 'x', votes: {} } })), slots);
      await q.goto(base + '#/p/abcdefabcdef?slot=0&as=Lee'); await q.waitForSelector('text=One tap to answer');
      const qt = await q.textContent('.card'); ok(/12:00 AM/.test(qt) && /🌙 night for you/.test(qt), vw + 'px London guest: midnight pick flagged "night for you" on one-tap card (' + qt.replace(/\s+/g, ' ').slice(0, 80) + ')');
      // 12-21 W6: one-tap card shows the whole block (start–end), not just the start.
      ok(/12:00\s?AM–12:30\s?AM/.test(qt), vw + 'px London guest: one-tap card shows start–end (12:00 AM–12:30 AM)');
      // 12-21 W6: guest with no name taps a time + Save → asked for a name, nothing saved.
      await q.goto(base + '#/p/abcdefabcdef'); await q.waitForSelector('.bar .big'); await q.click('.slot[data-s]'); await q.click('.bar .big');
      const en = await q.evaluate(() => ({ t: document.getElementById('toast').textContent, f: document.activeElement && document.activeElement.getAttribute('aria-label'), v: Object.keys(JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes).length }));
      ok(/Enter your name first/.test(en.t) && en.f === 'Your name' && en.v === 0, vw + 'px empty-name Save asks for a name, focuses it, saves nothing (' + JSON.stringify(en) + ')'); await c2.close(); }
    await p.goto(base + '#/p/abcdefabcdef?slot=0&as=Tom'); await p.waitForSelector('text=One tap to answer');
    await p.click('text=Pick other times'); ok(!(await p.$('text=One tap to answer')), vw + 'px "Pick other times" dismisses card');
    await p.goto(base + '#/p/abcdefabcdef'); await p.waitForSelector('.bar .big');
    const bt = () => p.$eval('.bar .big', b => b.textContent.trim());
    ok(!(await p.$$eval('.slot small', a => a.some(e => /^0 yes$/.test(e.textContent.trim())))), vw + 'px no "0 yes" clutter on voter slots');
    ok(await bt() === 'Saved ✓', vw + 'px returning voter: save button shows Saved ✓ (' + await bt() + ')');
    ok(await p.$eval('.bar input', i => i.autocomplete === 'name' && i.enterKeyHint === 'done'), vw + 'px name field: autocomplete=name, enterkeyhint=done');
    await p.click('.slot:not(.mine)'); ok(/^Save \d+ times?$/.test(await bt()), vw + 'px change after save → "' + await bt() + '"');
    await p.focus('.bar input'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.bar .big')?.textContent.trim() === 'Saved ✓', null, { timeout: 4000 }).catch(() => {});
    const m3 = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Mina.length);
    ok(await bt() === 'Saved ✓' && m3 === 3, vw + 'px Enter in name field saves (' + await bt() + ', Mina ' + m3 + ' times)');
    await p.evaluate(s => { const m = JSON.parse(localStorage.getItem('meetMock')); m.fin = { poll: { id: 'fin', title: 'Fin', slots: s, duration: 75, finalSlot: s[1] }, org: 'x', votes: { Mina: [s[1]], Alexandra: [s[2]] } }; localStorage.setItem('meetMock', JSON.stringify(m)); localStorage.setItem('zones_fin', JSON.stringify(['America/Los_Angeles', 'America/New_York', 'Europe/London', 'Asia/Kolkata'])); }, slots); // W118: the poll's own guest cities; none are made up any more
    await p.goto(base + '#/p/fin'); await p.waitForSelector('.card.final .zl');
    const fz = await p.evaluate(() => { const rows = document.querySelectorAll('.final .calrow').length, zlB = document.querySelector('.final .zl')?.getBoundingClientRect().bottom || 0, rowT = document.querySelector('.final .calrow')?.getBoundingClientRect().top || 0; const lis = [...document.querySelectorAll('.final .zl li')], cb = [...document.querySelectorAll('.final .calrow > *')].map(e => Math.round(e.getBoundingClientRect().width));
      return { rows, below: rowT - zlB, n: lis.length, seoul: lis.some(l => /Seoul/.test(l.textContent)), maxH: Math.max(...lis.map(l => l.getBoundingClientRect().height)), cb, cant: document.querySelector('.final .cant')?.textContent || '' }; });
    ok(fz.n >= 3 && !fz.seoul && fz.maxH < 50, vw + 'px final card: other-zone list skips own zone, at most two lines per zone (75 min: start and end, W171; one line for an hour: finalend.playwright.js) ' + JSON.stringify(fz));
    ok(fz.rows === 1 && fz.below >= 8, vw + 'px final card: zone list first, then ONE button row with gap ≥8px ' + JSON.stringify({ rows: fz.rows, below: fz.below }));
    ok(fz.cb.length === 3 && Math.max(...fz.cb) - Math.min(...fz.cb) <= 2 && /Can't make it: Alexandra/.test(fz.cant), vw + 'px final card: equal copy/calendar buttons + can\'t-make-it line');
    const nw = await p.evaluate(() => { const e = document.querySelector('.final p .nw'); if (!e) return null; const r = e.getClientRects(); return { lines: r.length, t: e.textContent }; });
    ok(nw && nw.lines === 1 && /^\(1 hr 15 min\)$/.test(nw.t), vw + 'px final card: meeting length never splits across lines ' + JSON.stringify(nw));
    await p.screenshot({ path: out + '/quick-final-' + vw + '.png', fullPage: true });
    // Voter labels: 'GMT+9'-style names only repeat the offset → the local zone name (KST), same as the other-zones list, or '<City> time' where none is clear; picker line never shows 'GMT+9 · UTC+9'.
    const lab = await p.evaluate(() => ({ fin: document.querySelector('.final p b')?.textContent || '', sub: document.querySelector('.tzbtn small')?.textContent || '' }));
    ok(/ KST$/.test(lab.fin), vw + 'px final time says KST like the other lists, not GMT+9 (' + lab.fin + ')');
    ok(/^KST · UTC\+9 · /.test(lab.sub) && !/GMT\+/.test(lab.sub), vw + 'px zone picker line reads KST · UTC+9, no GMT+9 (' + lab.sub + ')');
    await p.goto(base + '#/p/abcdefabcdef'); await p.waitForSelector('.best li');
    const bl = await p.$$eval('.best li b', bs => bs.map(b => b.textContent)); ok(bl.length && bl.every(t => / KST$/.test(t)), vw + 'px best times say KST (' + bl[0] + ')');
    // 12-18: guest who can make none → in-app two-tap (no native confirm dialog); second tap saves an empty answer.
    let dlg = 0; const onD = d => { dlg++; d.dismiss(); }; p.on('dialog', onD);
    await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('name_')).forEach(k => localStorage.removeItem(k)));
    await p.goto(base + '#/p/fin'); await p.goto(base + '#/p/abcdefabcdef'); await p.reload(); await p.waitForSelector('.bar .big');
    await p.fill('.bar input', 'Noah'); await p.click('.bar .big');
    const arm = await bt(); const n0 = await p.evaluate(() => 'Noah' in JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes);
    ok(dlg === 0 && /None work/.test(arm) && !n0, vw + 'px empty save: 1st tap arms in-app ("' + arm + '"), no dialog, nothing saved');
    await p.click('.bar .big'); await p.waitForFunction(() => document.querySelector('.bar .big')?.textContent.trim() === 'Saved ✓', null, { timeout: 4000 }).catch(() => {});
    const nv = await p.evaluate(() => JSON.parse(localStorage.getItem('meetMock')).abcdefabcdef.votes.Noah);
    ok(dlg === 0 && Array.isArray(nv) && nv.length === 0, vw + 'px empty save: 2nd tap saves "none work" (' + JSON.stringify(nv) + ', dialogs ' + dlg + ')');
    p.off('dialog', onD);
    // 12-19 PRODUCT: organizer share screen → no fixed save bar until the organizer taps a time (one primary CTA: Copy guest link).
    await p.evaluate(() => { localStorage.setItem('org_abcdefabcdef', 'x'); localStorage.removeItem('name_abcdefabcdef'); });
    await p.goto(base + '#/p/abcdefabcdef'); await p.reload(); await p.waitForSelector('.days .slot');
    const barVis = () => p.evaluate(() => { const b = document.querySelector('.bar'); return !!b && getComputedStyle(b).display !== 'none'; });
    const ob1 = await barVis(); await p.click('.days .slot >> nth=0'); const ob2 = await barVis();
    ok(!ob1 && ob2, vw + 'px organizer: save bar hidden until a time is tapped (' + ob1 + ' → ' + ob2 + ')');
    await p.evaluate(() => localStorage.removeItem('org_abcdefabcdef'));
    // 12-21 PRODUCT: a guest's final card lacked the ORGANIZER's local time (organizer never votes, so no zone) → poll stores orgTz; guest sees 'Seoul (organizer)'.
    { const c3 = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh } }); const g = await c3.newPage();
      await g.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await g.goto(base); await g.evaluate(s => localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 60, finalSlot: s[0], orgTz: 'Asia/Seoul' }, org: 'x', votes: { Mina: [s[0]], Lee: [s[1]] } } })), slots);
      await g.goto(base + '#/p/abcdefabcdef'); await g.waitForSelector('.card.final');
      const ft = (await g.textContent('.card.final')).replace(/\s+/g, ' ');
      ok(/Seoul \(organizer\) Tue, Jan 12, 9:00 AM/.test(ft), vw + 'px guest final card shows organizer zone (' + ft.slice(0, 160) + ')');
      ok(/Can make it: Mina ?Can't make it: Lee/.test(ft), vw + 'px final card "Can make it" lists names only (local times are in the list below)');
      await c3.close(); }
    // 12-21 PRODUCT: 7 guest cities → best times, final card and email snippet list them all (caps of 5/8/6 hid Sydney's midnight); equal votes → fewer night cities first.
    { const S = ['2027-01-12T00:00:00.000Z', '2027-01-12T10:00:00.000Z', '2027-01-12T13:00:00.000Z', '2027-01-13T22:00:00.000Z'];
      const votes = [['Lee', 'Europe/London', 1, 2, 3], ['Ana', 'America/Los_Angeles', 0, 2, 3], ['Raj', 'Asia/Kolkata', 1, 2, 3], ['Alexandra', 'America/New_York', 2, 3], ['Mateo', 'America/Denver', 2], ['Yuki', 'Australia/Sydney', 0, 1], ['Hans', 'Europe/Berlin', 1, 2], ['Omar', 'Asia/Dubai'], ['Kiri', 'Pacific/Auckland']].map(([name, tz, ...i]) => ({ name, tz, slots: i.map(k => S[k]) }));
      const cities = ['London', 'Los Angeles', 'Kolkata', 'New York', 'Denver', 'Sydney', 'Berlin', 'Dubai', 'Auckland'], miss = t => cities.filter(x => !t.includes(x)).join(',');
      for (const fin of [null, S[2]]) { const c4 = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }); const g = await c4.newPage(); g.on('pageerror', e => errs.push(e.message));
        await g.route('**/config.js', r => r.fulfill({ body: "window.MEET_API=location.origin+'/mockapi';", contentType: 'text/javascript' }));
        await g.route('**/mockapi/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ poll: { id: 'manyzones', title: 'Quarterly', slots: S, duration: 60, finalSlot: fin, orgTz: 'Asia/Seoul' }, votes }) }));
        await g.goto(base); await g.evaluate(() => localStorage.setItem('org_manyzones', 'x')); await g.goto(base + '#/p/manyzones'); await g.waitForSelector(fin ? '.card.final' : '.best li');
        const txt = s => g.$eval(s, e => e.textContent.replace(/\s+/g, ' '));
        if (fin) { const m = miss(await txt('.card.final')); ok(!m, vw + 'px 9 guest cities: final card lists all (missing: ' + m + ')'); }
        else { const li = await txt('.best li'), m = miss(li); ok(!m && /Sydney Wed 12:00\s?AM 🌙/.test(li), vw + 'px 9 guest cities: top best time lists all incl. Sydney midnight 🌙 (missing: ' + m + ')');
          const l2 = await g.$eval('.best li:nth-child(2)', e => e.textContent); ok(/Jan 14/.test(l2), vw + 'px equal votes: slot with fewer night cities ranks first (' + l2.slice(0, 40) + ')');
          const em = miss(await g.$eval('details textarea', e => e.value.replace(/\u00a0/g, ' '))); ok(!em, vw + 'px 9 guest cities: email snippet lists all (missing: ' + em + ')'); }
        const w4 = await g.evaluate(() => document.documentElement.scrollWidth); ok(w4 <= vw, vw + 'px 9 guest cities: no overflow (' + w4 + ')'); await c4.close(); } }
    ok(!errs.length, vw + 'px no page errors ' + errs.join('|'));
    await c.close();
  }
  await b.close(); console.log(fail ? 'QUICKVOTE FAIL' : 'QUICKVOTE PASS'); process.exit(fail ? 1 : 0);
})();
