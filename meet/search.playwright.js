// W18 (12-22): what people really type in the city box, on /meet/ AND the clock: right first row, two-clock states show a city for each clock, never silent.
// Usage: node meet/search.playwright.js [siteBase] [shotDir]   (typing only: no poll is created)
const { chromium } = require('playwright');
const L = {
  'New York': 'ET,EST,eastern,NYC,NY,Newyork,USA', Chicago: 'CT,CST,central', Denver: 'MT,MST,Colorado', 'Los Angeles': 'PT,PST,pacific,LA,California,Los Angelos', 'San Francisco': 'SF,san fran',
  London: 'UK,GMT,BST,England', Paris: 'CET,Central European,GMT+1', Rome: 'Roma', Seoul: 'KST,서울,Korea,대한민국', Tokyo: 'JST,東京,+9,utc+9', Beijing: '北京', Munich: 'München,Bavaria', Cologne: 'Köln', Moscow: 'Москва,MSK', Prague: 'Praha', Vienna: 'Wien',
  Sydney: 'Sidney,AEST', Brisbane: 'Queensland', Newark: 'New Jersey', Copenhagen: 'København', Milan: 'Milano', Kyiv: 'Kiev', Honolulu: 'Hawaii', Phoenix: 'Arizona', Edinburgh: 'Scotland', Victoria: 'Victoria',
  Miami: 'Florida', Dallas: 'Texas', Toronto: 'Ontario', Washington: 'DC,washington', Atlanta: 'Georgia', Berlin: 'Germany', Dubai: 'UAE', Kolkata: 'IST,India,utc+5:30,Calcutta', Shanghai: 'China', 'Sao Paulo': 'sao,Brazil', Barcelona: 'barc,Barcelons', 'Las Vegas': 'vegas,Nevada', Amsterdam: 'Holland',
};
// Korean names (W117)
const KO = { 'New York': '뉴욕', 'Los Angeles': '엘에이,로스앤젤레스', 'San Francisco': '샌프란시스코', Seattle: '시애틀', Chicago: '시카고', Boston: '보스턴', Washington: '워싱턴', Atlanta: '애틀랜타', Dallas: '댈러스', Honolulu: '하와이,호놀룰루', Toronto: '토론토', Vancouver: '밴쿠버', London: '런던,영국', Paris: '파리,프랑스', Berlin: '베를린,독일', Frankfurt: '프랑크푸르트', Amsterdam: '암스테르담', Tokyo: '도쿄,일본', Beijing: '베이징', Shanghai: '중국', Hanoi: '하노이', 'Ho Chi Minh City': '호치민', Bangkok: '방콕', Manila: '마닐라', Dubai: '두바이', Kolkata: '인도', Melbourne: '멜버른', Auckland: '오클랜드' };
for (const k in KO) L[k] = (L[k] ? L[k] + ',' : '') + KO[k];
// W121: 'City, Country' / 'City, ST' as people write it, short country names, and cities the lists lacked. ';' between entries here, because these hold commas.
// W122: two-letter country codes; DE, CA, IN, MA ... are a state or a country, whichever has the city.
const AT = { Berlin: 'Berlin, DE;berlin de', Munich: 'Munich DE', Milan: 'Milan, IT', Dubai: 'Dubai, AE', Yangon: 'Yangon, MM', Casablanca: 'Casablanca, MA', Vancouver: 'Vancouver, CA', Denver: 'Denver, CO', Bogota: 'Bogota, CO', Tokyo: 'Tokyo, JP', Paris: 'Paris, FR;Paris, France;Paris,France;paris france', London: 'London, UK;London UK;London, England', 'New York': 'New York, NY;New York, USA', Boston: 'Boston, MA;Boston MA;Boston, Massachusetts, USA', Washington: 'Washington DC;Washington, D.C.', Austin: 'Austin, TX;Austin, Texas', Seoul: 'Seoul, KR;Seoul, Korea;Seoul, South Korea', Toronto: 'Toronto, CA;Toronto, ON;Toronto, Canada', 'London Ontario': 'London, Ontario;London, CA', Barcelona: 'Barcelona, Spain;Barcelona Spain', Portland: 'Portland, OR', 'Portland ME': 'Portland, ME;Portland, Maine', 'Cambridge MA': 'Cambridge, MA', Bangalore: 'Bangalore, IN;Bangalore, Karnataka, India', Brooklyn: 'Brooklyn', 'Mountain View': 'Mountain View, CA', 'St. Paul': 'Saint Paul', Prague: 'Czechia', Istanbul: 'Türkiye', Auckland: 'NZ', 'Hong Kong': 'HK', 'Kuala Lumpur': 'KL', Nuremberg: 'Nuremberg', Suwon: 'Suwon' };
const TWO = { Florida: ['Miami', 'Pensacola'], Texas: ['Dallas', 'El Paso'], Ontario: ['Toronto', 'Kenora'], Victoria: ['Victoria', 'Melbourne'], Newcastle: ['Newcastle upon Tyne', 'Newcastle NSW'], Richmond: ['Richmond', 'Richmond BC'], Birmingham: ['Birmingham', 'Birmingham AL'] };
const NONE = ['xyzq', 'qq', '없는도시', 'utc+99', 'Paris, Texas', 'Athens, GA', 'Melbourne, FL', 'Vancouver, Washington', 'xyzq, France', 'Paris, Xyzq', 'Paris, DE', 'Dublin, CA', 'Berlin, XQ']; // never our Paris for another one
(async () => {
  const base = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/'), out = process.argv[3]; let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), b = await chromium.launch();
  const PAGES = [['meet', 'meet/', 'input[aria-label="Add guest time zone"]', '#gres'], ['clock', 'meet/clock/#c=Pacific/Tahiti', '#q', '#res']];
  await Promise.all([390, 1000].flatMap(w => PAGES.map(async ([name, path, inp, list]) => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, timezoneId: 'Pacific/Tahiti' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-22T12:00:00Z')); // offsets (GMT+1 = Paris) are winter ones
    await p.goto(base + path); await p.waitForSelector(inp);
    const rows = async q => { await p.fill(inp, q); return (await p.$$eval(list + ' li', a => a.map(x => x.innerText.replace(/\s+/g, ' ')))).map(plain); };
    const bad = []; let n = 0;
    for (const [want, qs] of Object.entries(L)) for (const q of qs.split(',')) { n++; const t = (await rows(q))[0] || '(silent)', W = name === 'clock' && want === 'Kolkata' ? '(Kolkata|Mumbai / Delhi)' : /\+9$/.test(q) ? '(Tokyo|Seoul)' : q === 'GMT+1' ? '(Paris|Lagos)' : want; // an offset fits many cities; each picker has its own order
      if (!new RegExp('^' + W).test(t)) bad.push(q + ' → ' + t.slice(0, 24)); }
    for (const [want, qs] of Object.entries(AT)) for (const q of qs.split(';')) { n++; const t = (await rows(q))[0] || '(silent)'; if (!t.startsWith(want) || want === 'London' && /Ontario/.test(t)) bad.push(q + ' → ' + t.slice(0, 24)); }
    ok(!bad.length, `${name} ${w}px first row right for ${n} typed words (wrong ${bad.length}: ${bad.join(', ')})`);
    for (const [q, cs] of Object.entries(TWO)) { const r = await rows(q); ok(cs.every((x, i) => (r[i] || '').startsWith(x)), `${name} ${w}px "${q}" shows a city for each clock (${r.slice(0, 2).map(x => x.slice(0, 28)).join(' | ')})`); }
    if (out) { await rows('Florida'); await p.screenshot({ path: `${out}/search-${name}-${w}.png` }); }
    const quiet = []; for (const q of NONE) if (!/No city found/.test((await rows(q))[0] || '')) quiet.push(q); ok(!quiet.length, `${name} ${w}px no match is always said (silent: ${quiet.join(', ')})`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w && !errs.length, `${name} ${w}px no overflow, no errors ${errs.join('|')}`);
    await rows('Florida'); await p.press(inp, 'Enter'); ok(/Miami/.test(await p.innerText(name === 'meet' ? '.chipsrow .chipb.on' : '#list')), `${name} ${w}px Florida + Enter adds Miami by name`);
    if (name === 'meet') { await rows('Austin, TX'); await p.press(inp, 'Enter'); ok(/Austin/.test((await p.$$eval('.chipsrow .chipb.on', x => x.map(y => y.innerText))).join()), `meet ${w}px 'Austin, TX' + Enter adds Austin, not Chicago`); }
    if (name === 'clock') { await p.goto(base + 'meet/clock/?x=1#c=Europe/London,Asia/Seoul,America/Los_Angeles'); await p.waitForSelector('#list .row');
      for (const [q, x] of [['UK', 'London'], ['KST', 'Seoul'], ['LA', 'Los Angeles']]) { const r = await rows(q); ok(r[0] === x + ' is already in your list' && !/Kyiv|Anchorage|Lahore/.test(r.join()), `clock ${w}px "${q}" with ${x} on the list says so (${r.slice(0, 2).join(' | ')})`); } }
    else { await p.click('.tzbtn'); const o = 'input[aria-label="Search time zones"]'; await p.fill(o, 'xyzq'); ok(/No city found/.test(await p.innerText('.tzpanel .results').catch(() => '')), `meet ${w}px own-zone picker says when nothing matches`); }
    await c.close();
  })));
  await b.close(); process.exit(fail);
})();
