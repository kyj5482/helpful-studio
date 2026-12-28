// Organizer guest list: names survive redraws + reloads, ✓ marks who replied, "Copy links for N still waiting" copies per-guest ?as= links.
// Usage: node meet/guests.playwright.js [meetUrl] [shotDir]   (mock API via config override; works vs LIVE /meet/ too)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8765/meet/index.html', out = process.argv[3] || 'shots'; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const b = await chromium.launch();
  // Fixtures use slots on 2027-01-12…: the app hides passed times, so the page clock is pinned before them.
  { const nc = b.newContext.bind(b); b.newContext = async o => { const x = await nc(o); await x.clock.setFixedTime(new Date(process.env.HS_PAGE_NOW || '2026-12-22T12:00:00Z')); return x; }; }
  for (const [vw, vh] of [[1000, 1100], [390, 844]]) {
    const c = await b.newContext({ timezoneId: 'Asia/Seoul', viewport: { width: vw, height: vh } }); await c.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await c.newPage(); await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    // Guest city search: ties go to the city people mean ('sao' + Enter = São Paulo, not São Tomé); no match says so.
    const gi = 'input[aria-label="Add guest time zone"]';
    await p.fill(gi, 'sao'); const first = await p.textContent('.results li >> nth=0');
    ok(/^São Paulo/.test(first.trim()), vw + 'px search "sao": first result is São Paulo (' + first.trim().slice(0, 20) + ')');
    await p.fill(gi, 'xyzq'); ok(await p.isVisible('.results li.nomatch'), vw + 'px search with no match shows a "No city found" hint');
    for (const [qq, want] of [['utc+3', 'Moscow'], ['UTC -5', ''], ['ist', 'Kolkata']]) { await p.fill(gi, qq); const t = (await p.textContent('.results li >> nth=0')).trim(); ok(!/No city found/.test(t) && t.includes(want), vw + 'px search "' + qq + '" finds a zone (' + t.slice(0, 24) + ')'); }
    // W15 (12-22): 50 big cities are all found and the first row carries the typed name (30 of 50 were missing).
    const miss = []; for (const c of ['Calgary','Ottawa','Montreal','Atlanta','Austin','Washington','Philadelphia','Las Vegas','Salt Lake City','Hyderabad','Chennai','Pune','Shenzhen','Hanoi','Munich','Barcelona','Milan','Geneva','Edinburgh','Manchester','Tel Aviv','Abu Dhabi','Doha','Cape Town','Rio de Janeiro','Osaka','Busan','Cebu','Lahore','Krakow','Edmonton','Winnipeg','Kuala Lumpur','Seattle','Boston','Mumbai','Beijing','Toronto','Vancouver','Mexico City','Bogota','Lima','Berlin','Zurich','Warsaw','Istanbul','Nairobi','Jakarta','Melbourne','Auckland']) { await p.fill(gi, c); const t = (await p.textContent('.results li >> nth=0')).trim(); if (!t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').startsWith(c)) miss.push(c + '→' + t.slice(0, 20)); }
    ok(!miss.length, vw + 'px 50 big cities found by name (missing ' + miss.length + ': ' + miss.join(', ') + ')');
    for (const [qq, want] of [['kraków', 'Krakow'], ['são paulo', 'São Paulo'], ['sao paulo', 'São Paulo'], ['barc', 'Barcelona']]) { await p.fill(gi, qq); const t = (await p.textContent('.results li >> nth=0')).trim(); ok(t.startsWith(want), vw + 'px search "' + qq + '" → ' + want + ' (' + t.slice(0, 24) + ')'); }
    await p.fill(gi, 'busan'); await p.press(gi, 'Enter'); ok(/Busan has the same time as Seoul/.test(await p.textContent('#toast')), vw + 'px a city in your own zone says so (' + await p.textContent('#toast') + ')');
    await p.fill(gi, 'calgary'); if (out) await p.screenshot({ path: out + '/calgary-' + vw + '.png' }); await p.press(gi, 'Enter');
    const cal = await p.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent)); ok(cal.some(t => /^Calgary/.test(t)), vw + 'px chip keeps the typed name Calgary (' + cal.join('|') + ')');
    if (cal.some(t => /^Calgary/.test(t))) await p.click('.chipsrow .chipb.on:has-text("Calgary")');
    await p.fill(gi, '');
    // Grid tags: multi-word cities use initials ('NY 8a'), never 'NEW' (reads like a 'new' badge).
    await p.fill(gi, 'new york'); await p.press(gi, 'Enter'); await p.fill(gi, 'berlin'); await p.press(gi, 'Enter'); await p.click('text=Next week (Mon–Fri)');
    const gp = await p.$$eval('.agrid .gp', a => a.slice(0, 2).map(x => x.textContent));
    ok(/^NY (Sun? )?\d/.test(gp[0] || '') && /^BER (Sun? )?\d/.test(gp[1] || '') && !gp.some(t => /NEW/.test(t)), vw + 'px grid guest tags: New York = NY, Berlin = BER (' + gp.join(' | ') + ')');
    // Day shift: Seoul Mon 6 AM = New York Sun 4 PM → tag says 'NY Sun 4p' ('NY Su 4p' in the narrow 390px grid); same-day tags carry no weekday ('BER 10a').
    const allp = await p.$$eval('.agrid .gp', a => a.map(x => x.textContent));
    ok(/^NY Sun? 4p$/.test(gp[0] || '') && allp.some(t => /^BER \d/.test(t)), vw + 'px grid tag shows guest weekday when their date differs (' + gp[0] + ' | ' + allp.find(t => /^BER \d/.test(t)) + ')');
    // Alias city keeps the typed name: 'mumbai' → row 'Mumbai · Kolkata time', chip 'Mumbai · IST', grid tag 'MUM' (not 'Kolkata'/'KOL').
    await p.fill(gi, 'mumbai'); const mrow = (await p.textContent('.results li >> nth=0')).trim(); await p.press(gi, 'Enter');
    const chips = await p.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent)); const gp3 = await p.$$eval('.agrid .gp', a => a.slice(0, 3).map(x => x.textContent));
    ok(/^Mumbai.*Kolkata time/.test(mrow) && chips.some(t => /^Mumbai · /.test(t)) && /^MUM \d/.test(gp3[2] || ''), vw + 'px alias city "mumbai" stays Mumbai (row ' + mrow.slice(0, 30) + ' | tag ' + gp3[2] + ')');
    // UTC guest chip: label and abbreviation are both 'UTC' → chip reads 'UTC ✕', never 'UTC · UTC' (clock default cities include UTC).
    await p.fill(gi, 'utc'); await p.press(gi, 'Enter');
    const uchips = await p.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent));
    ok(uchips.some(t => /^UTC ✕$/.test(t.trim())) && !uchips.some(t => /UTC · UTC/.test(t)), vw + 'px UTC guest chip has no duplicate label (' + uchips.find(t => /UTC/.test(t)) + ')');
    await p.click('.chipsrow .chipb.on:has-text("UTC")');
    // Asian chips use the local abbreviation (en-US Intl only gives 'GMT+9'): 'Tokyo · JST', 'Singapore · SGT', never 'GMT+9'.
    for (const q of ['tokyo', 'singapore']) { await p.fill(gi, q); await p.press(gi, 'Enter'); }
    const kchips = await p.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent.trim()));
    ok(kchips.includes('Tokyo · JST ✕') && kchips.includes('Singapore · SGT ✕') && !kchips.some(t => /GMT\+/.test(t)), vw + 'px Tokyo/Singapore chips show JST/SGT, not GMT+9 (' + kchips.join(' | ') + ')');
    for (const c of ['Tokyo', 'Singapore']) await p.click('.chipsrow .chipb.on:has-text("' + c + '")');
    // Default poll name names every city incl. the organizer's (guest no longer reads 'Meeting with <my own city>'); placeholder previews it.
    const ph = await p.getAttribute('#title', 'placeholder');
    ok(ph === 'Default: Seoul · New York · Berlin · Mumbai meeting', vw + 'px title placeholder previews default name (' + ph + ')');
    const slots = ['2027-01-12T00:00:00.000Z', '2027-01-12T01:00:00.000Z'];
    await p.evaluate(s => { localStorage.setItem('meetMock', JSON.stringify({ abcdefabcdef: { poll: { id: 'abcdefabcdef', title: 'Kickoff', slots: s, duration: 30, finalSlot: null }, org: 'x', votes: { Mina: [s[0]] } } })); localStorage.setItem('org_abcdefabcdef', 'x'); localStorage.setItem('zones_abcdefabcdef', JSON.stringify(['Asia/Seoul', 'Europe/Berlin'])); }, slots);
    await p.goto(base + '#/p/abcdefabcdef'); await p.waitForSelector('text=Personal emails per guest');
    const gz = await p.$$eval('.best li .gz', a => a.map(x => x.textContent.replace(/\u00a0/g, ' ')));
    ok(gz.length && gz.every(t => /^Berlin \S/.test(t) && !/Seoul/.test(t)), vw + 'px best times list guest-city local time, not the viewer\'s own (' + gz[0] + ')');
    ok(/🌙/.test(gz[0]), vw + 'px night hour for a guest city is marked 🌙 (' + gz[0] + ')');
    const em = await p.inputValue('details:has(> summary:text-is("Preview email HTML")) textarea');
    ok(/Seoul: /.test(em) && /Berlin: /.test(em) && !/New York|Los Angeles/.test(em), vw + 'px email snippet uses the poll\'s guest cities (Seoul+Berlin), not fixed US/UK zones');
    await p.click('summary:has-text("Personal emails per guest")');
    await p.fill('textarea[aria-label^="Guest names"]', 'Mina\nTom\nAna');
    ok(await p.isVisible('button:has-text("✓ Copy email for Mina")'), vw + 'px Mina marked replied');
    ok(await p.isVisible('button:has-text("Copy email for Tom")') && !(await p.isVisible('button:has-text("✓ Copy email for Tom")')), vw + 'px Tom not marked');
    ok(/1 of 3 replied/.test(await p.textContent('body')), vw + 'px shows 1 of 3 replied');
    await p.click('button:has-text("Copy links for 2 still waiting")');
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    ok(/^Tom: .*#\/p\/abcdefabcdef\?as=Tom\nAna: .*\?as=Ana$/.test(clip) && !/Mina/.test(clip), vw + 'px clipboard has waiting guests only');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= vw, vw + 'px no horizontal overflow (' + sw + ')');
    await p.locator('summary:has-text("Personal emails per guest")').scrollIntoViewIfNeeded();
    await p.screenshot({ path: out + '/guests-' + vw + '.png' });
    // redraw (time zone change) and full reload keep the list
    await p.reload(); await p.waitForSelector('text=Personal emails per guest');
    ok((await p.inputValue('textarea[aria-label^="Guest names"]')) === 'Mina\nTom\nAna', vw + 'px names survive reload');
    ok(await p.isVisible('button:has-text("Copy email for Ana")'), vw + 'px details reopened with buttons');
    ok(!errs.length, vw + 'px no page errors ' + errs.join('|'));
    await c.close();
    // organizer final card, far-apart poll (LA host; London/Seoul/Kolkata): city rows carry no duplicate GMT±N code, night hour marked 🌙
    const c2 = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh } });
    const p2 = await c2.newPage(); await p2.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p2.goto(base);
    const f = ['2027-01-13T03:00:00.000Z'];
    await p2.evaluate(s => { localStorage.setItem('meetMock', JSON.stringify({ fffffffff001: { poll: { id: 'fffffffff001', title: 'Far', slots: s, duration: 60, finalSlot: s[0] }, org: 'y', votes: { Tom: [s[0]] } } })); localStorage.setItem('org_fffffffff001', 'y'); localStorage.setItem('zones_fffffffff001', JSON.stringify(['Europe/London', 'Asia/Seoul', 'Asia/Kolkata'])); }, f);
    await p2.goto(base + '#/p/fffffffff001'); await p2.waitForSelector('.zl li');
    const zl = await p2.$$eval('.zl li', a => a.map(x => x.textContent.replace(/\u00a0/g, ' ')));
    ok(zl.length === 3 && zl.every(t => !/GMT[+-]/.test(t)), vw + 'px final card city rows have no GMT±N code (' + zl.join(' | ') + ')');
    ok(/London.*3:00 AM.*🌙/.test(zl[0]) && !/🌙/.test(zl[1]), vw + 'px final card marks London 3 AM 🌙, Seoul noon not');
    // 12-21 W9: every city row names its zone (was 'GMT' for London, nothing for Seoul/Kolkata); chat copy + email snippet use the same names.
    ok(/3:00\sAM GMT 🌙/.test(zl[0]) && /12:00\sPM KST/.test(zl[1]) && /8:30\sAM IST/.test(zl[2]), vw + 'px final card names every zone (GMT/KST/IST)');
    const share = await p2.evaluate(async () => { let t = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async x => { t = x; } } }); [...document.querySelectorAll('.final button')].find(b => /Copy times/.test(b.textContent)).click(); await new Promise(r => setTimeout(r, 50)); return t + '\n' + [...document.querySelectorAll('textarea[readonly]')].map(x => x.value).join('\n').replace(/\u00a0/g, ' '); });
    ok((share.match(/12:00\sPM KST/g) || []).length === 2 && (share.match(/8:30\sAM IST/g) || []).length === 2 && !/GMT\+/.test(share), vw + 'px chat copy + email snippet say KST/IST, no GMT+N');
    if (vw === 390) await p2.screenshot({ path: out + '/final-far-390.png' });
    // Summer date: names follow the meeting's own date (London BST, New York EDT), not today's.
    await p2.evaluate(s => { const m = JSON.parse(localStorage.getItem('meetMock')), q = m.fffffffff001; q.poll.slots = [s]; q.poll.finalSlot = s; q.votes = { Tom: [s] }; localStorage.setItem('meetMock', JSON.stringify(m)); localStorage.setItem('zones_fffffffff001', JSON.stringify(['Europe/London', 'America/New_York'])); }, '2027-07-13T15:00:00.000Z');
    await p2.reload(); await p2.waitForSelector('.zl li');
    const zs = await p2.$$eval('.zl li', a => a.map(x => x.textContent.replace(/\u00a0/g, ' ')));
    ok(/4:00\sPM BST/.test(zs[0]) && /11:00\sAM EDT/.test(zs[1]), vw + 'px July final card uses summer names (' + zs.join(' | ') + ')');
    await c2.close();
    // Pair-page deep link '?tz=New_York&g=London' opened by a London visitor: they organize from London, New York is the guest (12-21 PRODUCT).
    const c3 = await b.newContext({ timezoneId: 'Europe/London', viewport: { width: vw, height: vh } });
    const p3 = await c3.newPage(); await p3.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p3.goto(base.replace(/#.*$/, '') + '?ref=pair#/?tz=America/New_York&g=Europe/London'); await p3.waitForSelector('.chipsrow .chipb.on');
    const ch3 = (await p3.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent))).filter(t => /✕/.test(t));
    const me3 = await p3.evaluate(() => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.trim() === 'Your time zone'); return l && l.nextElementSibling ? l.nextElementSibling.textContent : ''; });
    ok(ch3.length === 1 && /^New York/.test(ch3[0]) && /London/.test(me3), vw + 'px pair link as London visitor: organizer London, guest New York (me ' + me3.trim().slice(0, 30) + ' | chips ' + ch3.join(',') + ')');
    if (vw === 390) await p3.screenshot({ path: out + '/pair-london-390.png' });
    await c3.close();
    // W16: the Mumbai pair and hub pages open the poll with 'Mumbai', not the zone name 'Kolkata' (REAL page links).
    for (const pg of ['los-angeles-and-mumbai/', 'city/mumbai/']) { const c5 = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: vw, height: vh } }), p5 = await c5.newPage(); await p5.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
      await p5.goto(base.replace(/meet\/(index\.html)?([?#].*)?$/, 'meet/time/' + pg)); const h5 = await p5.getAttribute('a.cta', 'href'); await p5.goto(new URL(h5, p5.url()).href); await p5.waitForSelector('.linkcue');
      const t5 = await p5.innerText('.linkcue'); ok(/Mumbai/.test(t5) && !/Kolkata/.test(t5), vw + 'px ' + pg + ' opens the poll with Mumbai (' + t5.split('\n')[0] + ')'); await c5.close(); }
    // City hub CTA ('Poll your London group'): a New York visitor follows the REAL hub link → organizes from New York, London is the guest (12-21 W1).
    const c4 = await b.newContext({ timezoneId: 'America/New_York', viewport: { width: vw, height: vh } });
    const p4 = await c4.newPage(); await p4.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
    await p4.goto(base.replace(/meet\/(index\.html)?([?#].*)?$/, 'meet/time/city/london/')); const href4 = await p4.getAttribute('a.cta', 'href');
    await p4.goto(new URL(href4, p4.url()).href); await p4.waitForSelector('.chipsrow .chipb.on');
    const ch4 = (await p4.$$eval('.chipsrow .chipb.on', a => a.map(x => x.textContent))).filter(t => /✕/.test(t));
    const me4 = await p4.evaluate(() => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.trim() === 'Your time zone'); return l && l.nextElementSibling ? l.nextElementSibling.textContent : ''; });
    ok(ch4.length === 1 && /^London/.test(ch4[0]) && /New York/.test(me4) && /ref=pair/.test(href4), vw + 'px London hub CTA as New York visitor: organizer New York, guest London (me ' + me4.trim().slice(0, 30) + ' | chips ' + ch4.join(',') + ')');
    if (vw === 390) await p4.screenshot({ path: out + '/hub-ny-390.png' });
    await c4.close();
  }
  await b.close(); console.log(fail ? 'GUESTS FAIL' : 'GUESTS PASS'); process.exit(fail ? 1 : 0);
})();
