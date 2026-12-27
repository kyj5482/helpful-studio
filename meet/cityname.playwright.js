// W131: the city an organizer typed ('Boston') stays 'Boston' on the poll page, in the email, on the final card and after a reload, and does not leak into the next poll.
// Usage: node meet/cityname.playwright.js [meetUrl] [shotDir]   (API answers are faked in the browser; safe vs LIVE)
const { chromium } = require('playwright');
const U = process.argv[2] || 'http://localhost:8765/meet/', S = process.argv[3], API = 'https://overlap-api.helpfulstudio.workers.dev', NY = 'America/New_York';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  await Promise.all([390, 1000].map(async w => { try {
    const c = await b.newContext({ timezoneId: 'America/Los_Angeles', viewport: { width: w, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000);
    const errs = [], db = {}; let n = 0; p.on('pageerror', e => errs.push(e.message)); await p.clock.setFixedTime(new Date('2027-01-08T17:00:00Z'));
    await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='" + API + "';", contentType: 'text/javascript' }));
    await p.route(API + '/**', r => { const q = r.request(), send = o => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (q.method() === 'OPTIONS' || !q.url().includes('/api/polls')) return r.fulfill({ status: 204, headers: cors });
      if (q.method() === 'POST') { const d = JSON.parse(q.postData()), id = 'cityname000' + ++n; db[id] = { poll: { id, title: d.title, slots: d.slots, duration: d.duration, orgTz: d.tz, finalSlot: null }, votes: [{ name: 'Mina', tz: NY, slots: d.slots.slice(0, 2) }] }; return send({ id, orgToken: 'K' + n }); }
      return send(db[q.url().match(/polls\/(\w+)/)[1]]); });
    const best = () => p.locator('.best li').first().textContent().then(t => t.replace(/\u00a0/g, ' ')), gin = p.locator('[aria-label="Add guest time zone"]'), quick = z => p.locator('.chipb[data-z="' + z + '"]'), chips = () => p.locator('.chipb.on[title="Remove"]').allTextContents().then(a => a.join('|'));
    const go = async h => { await p.goto('about:blank'); await p.goto(U + h); await p.waitForSelector(h.includes('/p/') ? '.slot[data-s], .card.final' : '#title'); };
    const make = async () => { await p.locator('#app button.big:has-text("Create poll")').click(); await p.waitForSelector('.best li'); return p.evaluate(() => location.hash.match(/p\/(\w+)/)[1]); };
    const all = () => p.evaluate(() => (document.querySelector('#app').textContent + [...document.querySelectorAll('#app textarea')].map(t => t.value).join('\n')).replace(/\u00a0/g, ' '));
    const says = async t => { const s = await all(); ok(/Boston/.test(await best()), w + ' ' + t + ': the best times say Boston'); ok(/Boston: \w+/.test(s), w + ' ' + t + ': the invite email says Boston'); ok(!/New York/.test(s), w + ' ' + t + ': New York is nowhere'); };
    // 1. poll with a typed city
    await go(''); await gin.fill('Boston'); await p.locator('#gres li').first().click(); const id = await make(); await says('new poll');
    await go('#/p/' + id); await says('after a reload'); if (S) await p.screenshot({ path: `${S}/cityname-poll-${w}.png`, fullPage: true });
    // 2. final card after a reload
    db[id].poll.finalSlot = db[id].poll.slots[0]; await go('#/p/' + id); const z = await p.locator('.zl').textContent(); ok(/Boston/.test(z) && !/New York/.test(z), w + ' final card: ' + z.slice(0, 60)); if (S) await p.screenshot({ path: `${S}/cityname-final-${w}.png` });
    db[id].poll.finalSlot = null;
    // 3. next poll: the recent guest is offered, and a tap adds what the button said
    await go(''); ok(await quick(NY).textContent() === '+ Boston', w + ' next form: recent guest is offered as ' + await quick(NY).textContent());
    await quick(NY).click(); ok(await quick(NY).textContent() === '✓ Boston' && /^Boston/.test(await chips()), w + ' a tap adds that name: ' + await chips()); if (S) await p.screenshot({ path: `${S}/cityname-form-${w}.png` });
    await quick(NY).click(); ok(await quick(NY).textContent() === '+ Boston' && !await chips(), w + ' a second tap takes it off again');
    // 4. New York typed instead stays New York, and the older poll keeps its Boston (no name moves from one poll to the other, in the same tab)
    await gin.fill('New York'); await p.locator('#gres li').first().click(); ok(/^New York/.test(await chips()), w + ' New York typed: ' + await chips());
    const id2 = await make(); ok(/New York/.test(await best()) && !/Boston/.test(await all()), w + ' the second poll says New York only');
    await p.evaluate(i => { location.hash = '#/p/' + i; }, id); await p.waitForFunction(() => /Boston/.test(document.querySelector('.best li')?.textContent || '')).catch(() => {}); await says('older poll, same tab');
    await p.evaluate(i => { location.hash = '#/p/' + i; }, id2); await p.waitForFunction(() => /New.York/.test(document.querySelector('.best li')?.textContent || '')).catch(() => {}); ok(!/Boston/.test(await all()), w + ' and back: still New York');
    // 5. lists saved before W131, and damaged ones
    await p.evaluate(([i, NY]) => { localStorage.setItem('zones_' + i, JSON.stringify(['America/Los_Angeles', NY])); localStorage.setItem('recentGuests', JSON.stringify([NY + '|<b>x</b>', 'Nope/Zone|Boston', 7, 'Asia/Seoul'])); }, [id, NY]);
    await go('#/p/' + id); ok(/New York/.test(await best()), w + ' an older list without names still works');
    await go(''); ok(await quick(NY).textContent() === '+ New York' && await p.locator('.chipb[data-z]').count() === 6, w + ' a damaged list: unknown names and zones are ignored');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' no sideways overflow'); ok(!errs.length, w + ' no page errors ' + errs.join()); await c.close();
  } catch (e) { ok(false, w + ' stopped: ' + e.message.split('\n')[0]); } }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
