// Offline checks for the Overlap API worker (no Cloudflare needed): node meet-api/worker.test.mjs
import worker, { cleanNote } from './worker.js';
const rows = new Map(), VOTES = new Map();
const VIEWS = [], NOTES = [], CRAWLS = [];
const DB = { prepare: sql => ({ bind: (...a) => ({ sql, a, run: async () => { if (sql.startsWith('DELETE FROM votes WHERE poll_id=? AND name=?') && VOTES.get(a[0] + '|' + a[1])?.updated === a[2]) VOTES.delete(a[0] + '|' + a[1]); if (sql.startsWith('UPDATE polls SET final_slot')) rows.get(a[2]).final_slot = a[0]; if (sql.startsWith('INSERT INTO views')) VIEWS.push(a); if (sql.startsWith('INSERT INTO crawls')) CRAWLS.push(a); if (sql.startsWith('INSERT INTO notes')) NOTES.push(a); if (sql.startsWith('INSERT INTO polls')) rows.set(a[0], { id: a[0], slots: a[2], duration: a[3], org_hash: a[4], final_slot: null, updated: a[6], title: a[1], ref: a[7] }); }, first: async () => sql.startsWith('SELECT * FROM polls') ? rows.get(a[0]) || null : sql.includes('FROM votes WHERE poll_id=? AND name=?') ? VOTES.get(a.join('|')) || null : sql.includes('FROM notes') ? { c: NOTES.length } : { c: 0 }, all: async () => ({ results: [] }) }) }), batch: async st => { for (const q of st) if (q.sql.startsWith('INSERT INTO votes')) VOTES.set(q.a[0] + '|' + q.a[1], { slots: q.a[2], updated: q.a[3] }); else if (q.sql.startsWith('DELETE FROM votes WHERE poll_id=? AND name=?')) { const k = q.a[0] + '|' + q.a[1]; if (VOTES.get(k)?.updated === q.a[2]) VOTES.delete(k); } else if (q.sql.startsWith('UPDATE polls SET updated')) rows.get(q.a[1]).updated = q.a[0]; else if (q.sql.startsWith('DELETE FROM polls WHERE id=')) rows.delete(q.a[0]); return st.map(() => ({ meta: { changes: 1 } })); } };
const env = { DB };
const call = (method, path, body, ip = '1.1.1.1', ua = 'Mozilla/5.0 Safari') => worker.fetch(new Request('https://x' + path, { method, body, headers: { 'CF-Connecting-IP': ip, 'User-Agent': ua, 'Accept-Language': 'en-US,en;q=0.9' } }), env);
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const BASE = Math.ceil(Date.now() / 86400000) * 86400000 + 7 * 86400000; // always a week ahead: the API refuses polls whose times have all passed
const slot = new Date(BASE + 17 * 3600000).toISOString();
let r = await call('GET', '/api/health'); ok(r.status === 200 && r.headers.get('X-Content-Type-Options') === 'nosniff' && r.headers.get('Cache-Control') === 'no-store', 'health 200 + nosniff + no-store');
r = await call('POST', '/api/polls', 'x'.repeat(20000), '2.2.2.2'); ok(r.status === 413, 'oversized body -> 413');
r = await call('POST', '/api/polls', 'null', '2.2.2.3'); ok(r.status === 400, 'JSON null -> 400 (not 500)');
r = await call('POST', '/api/polls', '{bad', '2.2.2.4'); ok(r.status === 400, 'bad JSON -> 400');
const big = Array.from({ length: 200 }, (_, i) => new Date(BASE + i * 1800000).toISOString());
r = await call('POST', '/api/polls', JSON.stringify({ title: 'T'.repeat(120), slots: big, duration: 60 }), '3.3.3.3'); const j = await r.json(); ok(r.status === 200 && j.id, 'max legit poll (200 slots, 120-char title) accepted');
r = await call('GET', `/api/polls/${j.id}`, null, '3.3.3.6'); { const p = (await r.json()).poll; ok(Date.parse(p.closes) === rows.get(j.id).updated + 30 * 86400000 && !('closes' in rows.get(j.id)), 'poll tells when it closes (last activity + 30 days), nothing new stored'); }
r = await call('PUT', `/api/polls/${j.id}/votes`, JSON.stringify({ name: 'A', slots: Array(401).fill(slot) }), '3.3.3.4'); ok(r.status === 400, 'vote with >400 slots -> 400');
r = await call('PUT', `/api/polls/${j.id}/votes`, JSON.stringify({ name: 'A', slots: big, tz: 'Asia/Seoul' }), '3.3.3.5'); ok(r.status === 200, 'legit vote accepted');
for (const d of [15, 75, 105, 225, 240]) { r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: d }), '4.4.4.' + d); ok(r.status === 200, `stepper length ${d} min accepted`); }
for (const d of [0, 10, 50, 255, 60.5]) { r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: d }), '5.5.5.' + d); ok(r.status === 400, `length ${d} rejected`); }
r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: 60, ref: 'reddit' }), '6.6.6.1'); ok(r.status === 200 && rows.get((await r.json()).id).ref === 'reddit', 'known ref stored');
r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: 60, ref: 'https://evil.example/?email=a@b' }), '6.6.6.2'); ok(r.status === 200 && rows.get((await r.json()).id).ref === null, 'unknown/free-text ref dropped (null)');
let last; for (let i = 0; i < 31; i++) last = await call('POST', '/api/polls', '{}', '9.9.9.9'); ok(last.status === 429, '31st write/min from one IP -> 429');
{ const keys = []; const env2 = { DB, WRITES: { limit: async ({ key }) => (keys.push(key), { success: false }) } };
  const r = await worker.fetch(new Request('https://x/api/polls', { method: 'POST', body: '{}', headers: { 'CF-Connecting-IP': '7.7.7.7' } }), env2);
  ok(r.status === 429 && keys[0] === '7.7.7.7', 'shared WRITES binding denies -> 429 on first write (keyed by IP)');
  const env3 = { DB, WRITES: { limit: async () => { throw new Error('down'); } } };
  const r3 = await worker.fetch(new Request('https://x/api/polls', { method: 'POST', body: '{}', headers: { 'CF-Connecting-IP': '6.6.6.6' } }), env3);
  ok(r3.status === 400, 'binding error falls back to in-memory limiter (not 429/500)'); }
// W213 12-31: one IPv6 connection owns a whole /64 (2^64 addresses): a new address for every request must not be a new allowance.
{ let l; for (let i = 0; i < 31; i++) l = await call('POST', '/api/polls', '{}', `2001:db8:5:6:${i + 1}::${i + 1}`); ok(l.status === 429, '31st write/min from one IPv6 /64, each from another address -> 429');
  ok((await call('POST', '/api/polls', '{}', '2001:db8:5:7::1')).status === 400, 'the /64 next to it has its own allowance');
  const keys = [], e = { DB, WRITES: { limit: async ({ key }) => (keys.push(key), { success: true }) } };
  for (const ip of ['2001:db8::1', '2001:0db8:0:0:9::2', '2001:db8:0:1::1', '::ffff:1.2.3.4', '8.8.8.8']) await worker.fetch(new Request('https://x/api/polls', { method: 'POST', body: '{}', headers: { 'CF-Connecting-IP': ip } }), e);
  ok(JSON.stringify(keys) === JSON.stringify(['2001:db8:0:0', '2001:db8:0:0', '2001:db8:0:1', '::ffff:1.2.3.4', '8.8.8.8']), 'keys: IPv6 = its /64 however it is written, IPv4 = whole address ' + keys); }
r = await call('GET', '/api/v?p=pair', null, '7.7.7.1'); ok(r.status === 200 && r.headers.get('Content-Type') === 'image/gif' && VIEWS.length === 1 && VIEWS[0][1] === 'pair' && VIEWS[0][2] === '' && /^\d{4}-\d{2}-\d{2}$/.test(VIEWS[0][0]), 'view beacon: gif + counts (day,page,"")');
r = await call('GET', '/api/v?p=meet&r=reddit', null, '7.7.7.2'); ok(VIEWS.length === 2 && VIEWS[1][2] === 'reddit', 'view beacon stores ref enum');
for (const q of ['p=evil', 'p=meet&r=https://x.example/?e=a@b']) { r = await call('GET', '/api/v?' + q, null, '7.7.7.3'); ok(r.status === 200 && VIEWS.length === 2, 'view beacon ignores unknown ' + q.split('&').pop().slice(0, 12)); }
r = await call('GET', '/api/v?p=guide&r=search', null, '7.7.7.8'); ok(VIEWS.length === 3 && VIEWS[2][1] === 'guide' && VIEWS[2][2] === 'search', 'X1 guide view + search category counted'); VIEWS.pop();
r = await call('GET', '/api/v?p=home&r=ai', null, '7.7.7.9'); ok(VIEWS.length === 3 && VIEWS[2][1] === 'home' && VIEWS[2][2] === 'ai', 'X1 home view + ai category counted'); VIEWS.pop();
r = await call('GET', '/api/v?p=dst&r=search', null, '7.7.7.9'); ok(VIEWS.length === 3 && VIEWS[2][1] === 'dst' && VIEWS[2][2] === 'search', 'W46 dst page view counted'); VIEWS.pop();
for (const k of ['glist', 'lost']) { r = await call('GET', '/api/v?p=' + k + '&r=search', null, '7.7.7.11'); ok(VIEWS.length === 3 && VIEWS[2][1] === k && VIEWS[2][2] === 'search', 'W186 ' + k + ' view counted'); VIEWS.length = 2; }
r = await call('GET', '/api/v?p=meet_s3&r=guide', null, '7.7.7.6'); ok(VIEWS.length === 3 && VIEWS[2][1] === 'meet_s3' && VIEWS[2][2] === 'guide', 'funnel step enum meet_s3 counted (E4)'); VIEWS.pop();
r = await call('GET', '/api/v?p=meet', null, '7.7.7.4', 'Mozilla/5.0 HeadlessChrome/120'); ok(VIEWS.length === 2, 'headless/bot UA not counted');
r = await call('GET', '/api/v?p=meet&r=social', null, '7.7.7.7', 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) Mobile/15E148 Safari/604.1 HSQA'); ok(VIEWS.length === 2, 'agent QA marker HSQA in UA not counted');
{ const v = h => worker.fetch(new Request('https://x/api/v?p=meet', { headers: { 'CF-Connecting-IP': '7.7.8.' + Math.random(), 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1', ...h } }), env);
  await v({ 'Accept-Language': 'en-US', 'Sec-CH-UA': '"Chromium";v="120", "HeadlessChrome";v="120"' }); ok(VIEWS.length === 2, 'X3 Sec-CH-UA HeadlessChrome not counted');
  await v({}); ok(VIEWS.length === 2, 'X3 no Accept-Language not counted');
  await v({ 'Accept-Language': 'ko-KR', 'Sec-CH-UA': '"Chromium";v="120", "Google Chrome";v="120"' }); ok(VIEWS.length === 3, 'X3 real phone with Accept-Language counted'); VIEWS.pop(); }
{ const hit = async (ua, asn, q = 'p=pair') => { const req = new Request('https://x/api/v?' + q, { headers: { 'CF-Connecting-IP': '7.7.8.1', 'User-Agent': ua } }); Object.defineProperty(req, 'cf', { value: { asn } }); return (await worker.fetch(req, env)).status; };
  const G = 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/141.0 Safari/537.36', V = VIEWS.length;
  await hit(G, 15169); ok(CRAWLS.length === 1 && CRAWLS[0][1] === 'google' && CRAWLS[0][2] === 'pair', 'W11 Googlebot from Google network tallied');
  await hit('Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)', 15169); ok(CRAWLS[1]?.[1] === 'inspect', 'W11 Search Console inspection tallied apart');
  await hit('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', 8075); ok(CRAWLS[2]?.[1] === 'bing', 'W11 bingbot tallied');
  await hit(G, 396982); await hit(G, undefined); await hit(G + ' HSQA', 15169); await hit('Mozilla/5.0 Chrome/141', 15169); await hit(G, 15169, 'p=evil'); ok(CRAWLS.length === 3, 'W11 spoofed UA / agent / plain browser / unknown page not tallied');
  ok(VIEWS.length === V, 'W11 crawlers never count as human views'); }
for (let i = 0; i < 31; i++) await call('GET', '/api/v?p=hub', null, '7.7.7.5'); ok(VIEWS.length === 32, 'view limiter: 30/min/IP counted, rest dropped');
r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: 60 }), '7.7.7.5'); ok(r.status === 200, 'views do not eat the write limit');
r = await call('POST', `/api/polls/${j.id}/delete`, JSON.stringify({ orgToken: 'wrong' }), '8.8.8.1'); ok(r.status === 403 && rows.has(j.id), 'delete with wrong organizer token -> 403, poll kept');
r = await call('POST', `/api/polls/${j.id}/delete`, '{}', '8.8.8.2'); ok(r.status === 403 && rows.has(j.id), 'delete without token -> 403');
r = await call('POST', `/api/polls/${j.id}/delete`, JSON.stringify({ orgToken: j.orgToken }), '8.8.8.3'); ok(r.status === 200 && !rows.has(j.id), 'organizer self-delete -> 200, poll gone');
r = await call('GET', `/api/polls/${j.id}`, null, '8.8.8.4'); ok(r.status === 404, 'deleted poll -> 404');
r = await call('POST', '/api/note', JSON.stringify({ page: 'meet', text: 'Please add a Korean UI! mail me at jin@x.com or https://a.b/c or +1 (415) 555-0100, see foo.com' }), '10.0.0.1'); ok(r.status === 200 && NOTES.length === 1 && NOTES[0][1] === 'meet', 'note stored with page enum');
ok(!/@|https|415|foo\.com/.test(NOTES[0][2]) && /\[email\]/.test(NOTES[0][2]) && /\[link\]/.test(NOTES[0][2]) && /\[number\]/.test(NOTES[0][2]), 'note scrubbed: ' + NOTES[0][2]);
ok(NOTES[0].length === 3, 'note row = (day,page,text) only — no IP/UA');
ok(cleanNote('Poll on 2026-12-14 shows 9:00-17:00 wrong, dec 14 2026').includes('2026-12-14') && cleanNote('dec 14 2026 x').includes('14 2026') && cleanNote('call 010-1234-5678 or 555 0100 22').split('[number]').length === 3, 'dates kept, phone-like runs scrubbed');
// W196: notes are published, so nothing of a link, email or phone number may stay, and ordinary text must not be touched.
for (const [t, left] of [['see airbnb.co.uk/h/jane-flat', 'see [link]'], ['my place airbnb.fr/h/jane', 'my place [link]'], ['jane.notion.site/My-Home', '[link]'], ['at airbnb.com?id=jane now', 'at [link] now'], ['ftp://jane.example/x', '[link]'], ['jane.fr', '[link]'],
  ['jane＠mail.com', '[email]'], ['jane @ mail.com', '[email]'], ['jane@bnb.co.uk ok', '[email] ok'], ['call ０１０－１２３４－５６７８', 'call [number]'], ['call 010\u200b-1234-5678', 'call [number]'], ['2026-12-14 010-1234-5678', '[number]'], ['내 숙소 airbnb.co.kr/h/jane 입니다', '내 숙소 [link] 입니다']]) ok(cleanNote(t) === left, 'note scrubbed: ' + t + ' => ' + cleanNote(t));
for (const t of ['9.30am/10.30am and a.m./p.m. e.g. this', 'add and/or remove.Then save', 'v2.0/beta', '12/31/2026 at 10:30', 'Node.js is fine', 'on 2026-12-14 10 AM it broke', '2026-12-14 - 2026-12-20', 'meet @ 9.30 works', '시간이 틀려요. 서울/도쿄']) ok(cleanNote(t) === t, 'note kept: ' + t + ' => ' + cleanNote(t));
// W205: other dashes, other digits, slashes and dots between the groups
for (const t of ['010\u20111234\u20115678', '010–1234–5678', '010—1234—5678', '415−555−0199', '+1 (415) 555‐0199', '٠١٠ ١٢٣٤ ٥٦٧٨', '०१०-१२३४-५६७८', '02/1234/5678', '02/123/4567', '010·1234·5678', '010•1234•5678', '010_1234_5678', '010~1234~5678', '2026/12/14/010/1234/5678']) ok(cleanNote('call ' + t + ' now') === 'call [number] now', 'number scrubbed: ' + t + ' => ' + cleanNote('call ' + t + ' now'));
for (const t of ['12/14/2026 10 AM', '2026/12/14', 'Dec 14–18 2026', '9:00–17:30', '2026–2027', '2026-2027', '12/14/2026–12/20/2026', '2026–12–14 – 2026–12–20', '2026/12/14-2026/12/20', '10/12-14/2026', '9–10, 11–12, 13–14', 'UTC+5:30 to UTC−8', '12/14 12/15 12/16 12/17', '9:00~17:30']) ok(cleanNote(t) === t, 'note kept: ' + t + ' => ' + cleanNote(t));
// W209: emails with the @ or the dot written as a word
for (const [t, w] of [['mina(at)naver.com', '[email]'], ['ask mina (at) naver.com please', 'ask [email] please'], ['mina [at] naver [dot] com', '[email]'], ['mina.kim at gmail dot com', '[email]'], ['mina at gmail.com', '[email]'],
  ['mina@naver dot com', '[email]'], ['mina@naver(dot)com', '[email]'], ['mail mina@naver thanks', 'mail [email] thanks'], ['mina골뱅이naver.com', '[email]'], ['mina 골뱅이 naver 점 com', '[email]'],
  ['jane{at}mail.bnb{dot}co{dot}uk', '[email]'], ['JANE AT YAHOO DOT CO DOT UK', '[email]'], ['mina（at）naver.com', '[email]']]) ok(cleanNote(t) === w, `email in words: ${t} → ${cleanNote(t)}`);
for (const t of ['Look at the dot in the grid', 'meet at 9 AM (at noon in London)', 'the map shows a dot at Seoul', 'the button (at) top is hidden', 'Teams at work dot not shown', 'open at gmail please', 'I vote @ 9 AM', 'dot com style colours', 'I looked at Overlap. Nice'])
  ok(cleanNote(t) === t, `ordinary text kept: ${t} → ${cleanNote(t)}`);
{ const t0 = Date.now(); for (const c of ['a(at)', 'a dot ', 'a at ', 'a.dot ', '1/', '1–', '1', 'a', 'a.', '1 ', '@a', 'a-']) cleanNote(c.repeat(2048 / c.length)); ok(Date.now() - t0 < 500, 'a hostile note is quick to clean'); }
ok(cleanNote('Meet at 9 AM, 2027 plan, 3 time zones').includes('2027') && cleanNote('x'.repeat(400)).length === 280, 'short numbers kept, 280-char cap');
r = await call('POST', '/api/note', JSON.stringify({ page: 'evil', text: 'hello there' }), '10.0.0.2'); ok(r.status === 200 && NOTES[1][1] === 'feedback', 'unknown page -> feedback');
for (const [i, pg] of ['dst', 'ko', 'host'].entries()) { r = await call('POST', '/api/note', JSON.stringify({ page: pg, text: 'hello there' }), '10.0.1.' + i); ok(r.status === 200 && NOTES.pop()[1] === pg, 'note keeps its page: ' + pg); }
r = await call('POST', '/api/note', JSON.stringify({ text: ' ' }), '10.0.0.3'); ok(r.status === 400 && NOTES.length === 2, 'empty note -> 400');
r = await call('POST', '/api/note', JSON.stringify({ text: 'spam', website: 'x' }), '10.0.0.4'); ok(r.status === 200 && NOTES.length === 2, 'honeypot filled -> silently dropped');
r = await call('POST', '/api/note', 'x'.repeat(3000), '10.0.0.5'); ok(r.status === 413, 'note > 2 KB -> 413');
r = await call('POST', '/api/note', JSON.stringify({ text: '=HYPERLINK("x","y")' }), '10.0.0.7'); ok(r.status === 200 && NOTES[NOTES.length-1][2].startsWith("'="), 'formula-looking note neutralized: ' + NOTES[NOTES.length-1][2]);
r = await call('POST', '/api/note', JSON.stringify({ text: '@SUM(1) +x -y' }), '10.0.0.8'); ok(NOTES[NOTES.length-1][2].startsWith("'@"), 'leading @ neutralized');
while (NOTES.length < 50) NOTES.push(['d', 'meet', 'x']); r = await call('POST', '/api/note', JSON.stringify({ text: 'one more' }), '10.0.0.6'); ok(r.status === 429 && NOTES.length === 50, '51st note of the day -> 429');
{ // W17 server side: passed times (clock moved forward, as when a poll is opened days later)
  const H = 3600000, s = [0, 1, 2].map(i => new Date(BASE + i * 24 * H).toISOString()), realNow = Date.now; let n = 0; const ip = () => '11.0.0.' + ++n;
  const make = async slots => call('POST', '/api/polls', JSON.stringify({ title: 't', slots, duration: 60 }), ip());
  const vote = async (id, name, slots) => { const r = await call('PUT', `/api/polls/${id}/votes`, JSON.stringify({ name, slots }), ip()); return [r.status, JSON.parse(VOTES.get(id + '|' + name)?.slots || 'null')]; };
  const fin = (p, slot) => call('POST', `/api/polls/${p.id}/finalize`, JSON.stringify({ orgToken: p.orgToken, slot }), ip());
  ok((await make(['2027-13-40T10:00:00.000Z', s[0]])).status === 400, 'impossible date -> 400');
  ok((await make(['2020-01-01T10:00:00.000Z'])).status === 400, 'poll with only passed times -> 400');
  ok((await make(['2020-01-01T10:00:00.000Z', s[0]])).status === 200, 'poll with one coming time accepted');
  const p = await (await make(s)).json();
  let v = await vote(p.id, 'Ana', [s[0], s[1]]); ok(v[0] === 200 && v[1].join() === [s[0], s[1]].join(), 'votes for coming times stored');
  try { Date.now = () => BASE + H; // s[0] has passed
    v = await vote(p.id, 'Ana', [s[2]]); ok(v[0] === 200 && [...v[1]].sort().join() === [s[0], s[2]].join(), 're-save keeps the passed pick, replaces the coming ones');
    v = await vote(p.id, 'Ana', [s[0], s[1]]); ok([...v[1]].sort().join() === [s[0], s[1]].join(), 'passed pick sent again is not doubled');
    v = await vote(p.id, 'Bo', [s[0], s[1]]); ok(v[0] === 200 && v[1].join() === s[1], 'new yes for a passed time not stored');
    const r1 = await fin(p, s[0]); ok(r1.status === 400 && /passed/.test((await r1.json()).error) && !rows.get(p.id).final_slot, 'final time in the past -> 400, poll still open');
    const r2 = await fin(p, s[1]); ok(r2.status === 200 && rows.get(p.id).final_slot === s[1], 'coming final time accepted');
  } finally { Date.now = realNow; } }
{ // W116: a guest takes their own answer back; a name, an old key or another guest's key never does
  let n = 0, t = Date.now(); const realNow = Date.now, s = new Date(BASE + 3600000).toISOString();
  const p = await (await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [s], duration: 60 }), '13.0.0.1')).json(), V = `/api/polls/${p.id}/votes`;
  const req = async (m, b) => { t += 1000; Date.now = () => t; const r = await call(m, V, JSON.stringify(b), '13.0.1.' + ++n); return { s: r.status, ...(await r.json()) }; }, has = x => VOTES.has(p.id + '|' + x);
  try {
    const a = await req('PUT', { name: 'Ana', slots: [s] }), b = await req('PUT', { name: 'Bo', slots: [s] }), a2 = await req('PUT', { name: 'Ana', slots: [], was: 'Ana', key: a.key });
    for (const bad of [{ name: 'Ana' }, { name: 'Ana', key: b.key }, { name: 'Ana', key: a.key }, { name: 'Ana', key: {} }]) { const r = await req('POST', bad); ok(r.s === 403 && has('Ana'), 'W116 no key, another key, old key or a non-text key: 403, answer stays'); }
    for (const bad of [{}, { name: 5, key: a2.key }]) ok((await req('POST', bad)).s === 400, 'W116 no name -> 400');
    const act = rows.get(p.id).updated; rows.get(p.id).final_slot = s;
    ok((await req('POST', { name: 'Ana', key: a2.key })).s === 200 && !has('Ana') && has('Bo'), 'W116 own key removes only the own answer, also after the final time');
    ok(rows.get(p.id).updated === act, 'W116 removing an answer does not extend the 30 days');
    ok((await req('POST', { name: 'Ana', key: a2.key })).s === 200 && has('Bo'), 'W116 second try after a lost reply is fine');
  } finally { Date.now = realNow; } }
{ // W24: a guest can fix their own name; nobody can remove an answer by knowing a name
  let n = 0, t = Date.now(); const realNow = Date.now, H = 3600000, s = [0, 1, 2].map(i => new Date(BASE + i * 24 * H).toISOString());
  const p = await (await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: s, duration: 60 }), '12.0.0.1')).json();
  const put = async b => { t += 1000; Date.now = () => t; const r = await call('PUT', `/api/polls/${p.id}/votes`, JSON.stringify(b), '12.0.1.' + ++n); return r.json(); };
  const has = x => VOTES.has(p.id + '|' + x), of = x => JSON.parse(VOTES.get(p.id + '|' + x).slots).sort().join();
  try {
    const a = await put({ name: 'Tmo', slots: [s[0], s[1]] }); ok(/^[0-9a-f]{64}$/.test(a.key || ''), 'W24 first save returns a key');
    let b = await put({ name: 'Tom', slots: [s[1]], was: 'Tmo', key: a.key }); ok(b.renamed && b.key && !has('Tmo') && of('Tom') === s[1], 'W24 own key: name fixed, one answer left');
    const c = await put({ name: 'Eve', slots: [], was: 'Tom' }), d = await put({ name: 'Eve2', slots: [], was: 'Tom', key: c.key }), e = await put({ name: 'Eve3', slots: [], was: 'Tom', key: a.key });
    ok(!c.renamed && !d.renamed && !e.renamed && has('Tom') && of('Tom') === s[1], 'W24 no key, own key of another name, old key: Tom stays');
    const f = await put({ name: 'Tom', slots: [s[2]] }); ok(!f.key && of('Tom') === s[2], 'W24 replacing by name alone (as before) gives no key');
    const g = await put({ name: 'Tim', slots: [], was: 'Tom', key: b.key }); ok(!g.renamed && has('Tom'), 'W24 key is dead once the answer was replaced');
    const z1 = await put({ name: 'Zed', slots: [] }); await put({ name: 'Zoe', slots: [], was: 'Zed', key: z1.key }); await put({ name: 'Zed', slots: [s[0]] });
    const h = await put({ name: 'X', slots: [], was: 'Zed', key: z1.key }); ok(!h.renamed && has('Zed'), 'W24 key from an earlier use of the same name cannot remove the later guest');
    const i = await put({ name: 'Ina', slots: [s[0], s[1]] }), i2 = await put({ name: 'Ina', slots: [s[0]], was: 'Ina', key: i.key }); ok(i2.key && i2.key !== i.key && !i2.renamed, 'W24 saving again under the same name renews the key');
    t = BASE + H; const j2 = await put({ name: 'Ines', slots: [s[2]], was: 'Ina', key: i2.key }); ok(j2.renamed && !has('Ina') && of('Ines') === [s[0], s[2]].join(), 'W24 picks for passed times move with the name');
    for (const bad of [{ was: 5, key: 'x' }, { was: 'Ines', key: {} }, { was: 'Nobody', key: j2.key }]) { const r = await put({ name: 'Q', slots: [], ...bad }); ok(r.ok && !r.renamed && has('Ines'), 'W24 malformed proof ignored'); }
    const raw = await (await call('GET', `/api/polls/${p.id}`, null, '12.0.2.1')).text(); ok(!/org_hash|updated|key/.test(raw), 'W24 the poll answer exposes nothing a key is made of');
  } finally { Date.now = realNow; } }
{ // W115: database down -> an answer the page can read (503 + CORS), never an uncaught error
  const no = async () => { throw new Error('D1_ERROR: secret detail'); }, q = { first: no, run: no, all: no, bind: () => q }, down = { DB: { prepare: () => q, batch: no } }; let n = 0;
  const hit = async (method, path, body) => { try { return await worker.fetch(new Request('https://x' + path, { method, body: body && JSON.stringify(body), headers: { 'CF-Connecting-IP': '13.0.0.' + ++n, 'User-Agent': 'Mozilla/5.0 Safari', 'Accept-Language': 'en' } }), down); } catch { return null; } };
  for (const [m, p, b] of [['GET', '/api/polls/abcdefghjkmn'], ['POST', '/api/polls', { title: 't', slots: [slot], duration: 60 }], ['PUT', '/api/polls/abcdefghjkmn/votes', { name: 'A', slots: [slot] }], ['POST', '/api/polls/abcdefghjkmn/finalize', { orgToken: 'x', slot }], ['POST', '/api/polls/abcdefghjkmn/delete', { orgToken: 'x' }], ['POST', '/api/note', { text: 'hello' }], ['GET', '/api/v?p=meet'], ['GET', '/api/health?db=1']]) {
    const r = await hit(m, p, b), t = r ? await r.text() : ''; ok(r?.status === 503 && r.headers.get('Access-Control-Allow-Origin') === '*' && /not your internet/.test(JSON.parse(t).error) && !/secret/.test(t), `W115 database down: ${m} ${p.replace('abcdefghjkmn', 'ID')} -> readable 503`); }
  ok((await hit('GET', '/api/health'))?.status === 200, 'W115 plain health stays a Worker-only check'); }
{ // W119: characters nobody can see make neither a second guest nor a blank one; real letters, joined emoji and Persian joiners stay
  const { readFileSync } = await import('node:fs'), rule = f => readFileSync(new URL(f, import.meta.url), 'utf8').match(/^const tidy = .*$/m)?.[0]; ok(rule('./worker.js') && rule('./worker.js') === rule('../meet/app.js'), 'W119 page and API use the same rule');
  let n = 0; const ip = () => '15.0.0.' + ++n, p = await (await call('POST', '/api/polls', JSON.stringify({ title: ' Team\u202e\u200b\r\nsync ', slots: [slot], duration: 60 }), ip())).json(), got = () => [...VOTES.keys()].filter(k => k.startsWith(p.id)).map(k => k.split('|')[1]);
  ok(rows.get(p.id).title === 'Team sync', 'W119 title: one clean line'); const put = async name => (await call('PUT', `/api/polls/${p.id}/votes`, JSON.stringify({ name, slots: [slot] }), ip())).status;
  for (const x of ['Mina', 'Mina\u200b', 'Mi\u200bna', '\u202eMina', '\ufeffMina\u200d', ' Mina\n']) await put(x); ok(got().join() === 'Mina', 'W119 six spellings that look like Mina = one answer (' + JSON.stringify(got()) + ')');
  for (const x of ['\u200b', '\u3164', '\u2800', '\u200d', '\u0000', ' \u00a0']) ok((await put(x)) === 400, 'W119 blank-looking name refused ' + JSON.stringify(x)); ok((await call('POST', '/api/polls', JSON.stringify({ title: '\u200b', slots: [slot], duration: 60 }), ip())).status === 400, 'W119 blank-looking title refused');
  const F = '👩\u200d💻', cases = [['김민아'.normalize('NFD'), '김민아'], ['Mina \t Kim', 'Mina Kim'], ['علی\u200cرضا', 'علی\u200cرضا'], ['Jo ' + F, 'Jo ' + F], ['José', 'José'], ["O'Neil-Díaz, Jr. (PM)", "O'Neil-Díaz, Jr. (PM)"], ['x'.repeat(39) + '😀', 'x'.repeat(39)]];
  for (const [a, b] of cases) { await put(a); ok(got().at(-1) === b, 'W119 kept right: ' + JSON.stringify(b.slice(0, 14)) + ' ' + JSON.stringify(got().at(-1)?.slice(-14))); } }
console.log(fail ? `WORKER TEST FAIL (${fail})` : 'WORKER TEST PASS'); process.exit(fail ? 1 : 0);
