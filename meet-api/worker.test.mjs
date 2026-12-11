// Offline checks for the Overlap API worker (no Cloudflare needed): node meet-api/worker.test.mjs
import worker from './worker.js';
const rows = new Map();
const DB = { prepare: sql => ({ bind: (...a) => ({ sql, a, run: async () => { if (sql.startsWith('INSERT INTO polls')) rows.set(a[0], { id: a[0], slots: a[2], duration: a[3], org_hash: a[4], final_slot: null, updated: a[6], title: a[1], ref: a[7] }); }, first: async () => sql.startsWith('SELECT * FROM polls') ? rows.get(a[0]) || null : { c: 0 }, all: async () => ({ results: [] }) }) }), batch: async () => [] };
const env = { DB };
const call = (method, path, body, ip = '1.1.1.1') => worker.fetch(new Request('https://x' + path, { method, body, headers: { 'CF-Connecting-IP': ip } }), env);
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const slot = '2027-01-04T17:00:00.000Z';
let r = await call('GET', '/api/health'); ok(r.status === 200 && r.headers.get('X-Content-Type-Options') === 'nosniff' && r.headers.get('Cache-Control') === 'no-store', 'health 200 + nosniff + no-store');
r = await call('POST', '/api/polls', 'x'.repeat(20000), '2.2.2.2'); ok(r.status === 413, 'oversized body -> 413');
r = await call('POST', '/api/polls', 'null', '2.2.2.3'); ok(r.status === 400, 'JSON null -> 400 (not 500)');
r = await call('POST', '/api/polls', '{bad', '2.2.2.4'); ok(r.status === 400, 'bad JSON -> 400');
const big = Array.from({ length: 200 }, (_, i) => new Date(Date.UTC(2027, 0, 4, 0, 0) + i * 1800000).toISOString());
r = await call('POST', '/api/polls', JSON.stringify({ title: 'T'.repeat(120), slots: big, duration: 60 }), '3.3.3.3'); const j = await r.json(); ok(r.status === 200 && j.id, 'max legit poll (200 slots, 120-char title) accepted');
r = await call('PUT', `/api/polls/${j.id}/votes`, JSON.stringify({ name: 'A', slots: Array(401).fill(slot) }), '3.3.3.4'); ok(r.status === 400, 'vote with >400 slots -> 400');
r = await call('PUT', `/api/polls/${j.id}/votes`, JSON.stringify({ name: 'A', slots: big, tz: 'Asia/Seoul' }), '3.3.3.5'); ok(r.status === 200, 'legit vote accepted');
for (const d of [15, 75, 105, 225, 240]) { r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: d }), '4.4.4.' + d); ok(r.status === 200, `stepper length ${d} min accepted`); }
for (const d of [0, 10, 50, 255, 60.5]) { r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: d }), '5.5.5.' + d); ok(r.status === 400, `length ${d} rejected`); }
r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: 60, ref: 'reddit' }), '6.6.6.1'); ok(r.status === 200 && rows.get((await r.json()).id).ref === 'reddit', 'known ref stored');
r = await call('POST', '/api/polls', JSON.stringify({ title: 't', slots: [slot], duration: 60, ref: 'https://evil.example/?email=a@b' }), '6.6.6.2'); ok(r.status === 200 && rows.get((await r.json()).id).ref === null, 'unknown/free-text ref dropped (null)');
let last; for (let i = 0; i < 31; i++) last = await call('POST', '/api/polls', '{}', '9.9.9.9'); ok(last.status === 429, '31st write/min from one IP -> 429');
console.log(fail ? `WORKER TEST FAIL (${fail})` : 'WORKER TEST PASS'); process.exit(fail ? 1 : 0);
