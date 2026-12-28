// W124 12-27: two people press at the same moment. Real SQL (node:sqlite), our schema, no Cloudflare: node meet-api/race.test.mjs
// A guest's save that was on its way while the organizer deleted the poll left the guest's name behind for ever: the 30-day cleanup finds answers through their poll.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './worker.js';
const db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
let between = null; // runs once, just before the guest's batch: what another request did in the meantime
const stmt = (sql, a = []) => ({ bind: (...b) => stmt(sql, b), first: async () => db.prepare(sql).get(...a) ?? null, all: async () => ({ results: db.prepare(sql).all(...a) }), run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...a).changes) } }) });
const DB = { prepare: s => stmt(s), batch: async l => { const f = between; between = null; if (f) await f(); db.exec('BEGIN'); try { const r = []; for (const s of l) r.push(await s.run()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
let n = 0, fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const call = async (method, path, body) => { const r = await worker.fetch(new Request('https://x/api/polls' + path, { method, body: body && JSON.stringify(body), headers: { 'CF-Connecting-IP': '16.0.0.' + ++n } }), { DB }); return { s: r.status, ...(await r.json()) }; };
const slot = new Date(Math.ceil(Date.now() / 86400000) * 86400000 + 7 * 86400000).toISOString();
const make = () => call('POST', '', { title: 't', slots: [slot], duration: 60 }), put = (p, b) => call('PUT', `/${p.id}/votes`, { slots: [slot], ...b });
const names = p => db.prepare('SELECT name FROM votes WHERE poll_id=? ORDER BY name').all(p.id).map(r => r.name).join();
const del = p => call('POST', `/${p.id}/delete`, { orgToken: p.orgToken }), fin = p => call('POST', `/${p.id}/finalize`, { orgToken: p.orgToken, slot });
let p = await make(), a = await put(p, { name: 'Ana' }), r;
ok(a.s === 200 && a.key && names(p) === 'Ana', 'plain save works');
r = await put(p, { name: 'Ana', slots: [], was: 'Ana', key: a.key }); ok(r.s === 200 && r.key && db.prepare('SELECT slots FROM votes WHERE poll_id=?').get(p.id).slots === '[]', 'saving again replaces the answer');
r = await put(p, { name: 'Anna', was: 'Ana', key: r.key }); ok(r.s === 200 && r.renamed && names(p) === 'Anna', 'name fix works');
between = () => fin(p); const b = await put(p, { name: 'Bo' }); ok(b.s === 400 && /closed/.test(b.error) && names(p) === 'Anna', `final time set during a save: 'closed', not stored (${b.s}, ${names(p)})`);
p = await make(); a = await put(p, { name: 'Ana' }); between = () => fin(p); r = await put(p, { name: 'Anna', was: 'Ana', key: a.key }); ok(r.s === 400 && names(p) === 'Ana', `final time set during a name fix: the old answer stays (${r.s}, ${names(p)})`);
p = await make(); await put(p, { name: 'Ana' }); between = () => del(p); r = await put(p, { name: 'Bo' }); ok(r.s === 404 && names(p) === '', `poll deleted during a save: 404, no name left behind (${r.s}, '${names(p)}')`);
// W141: 'Create poll' pressed again after a lost reply (or in a copied tab) gives the same poll and the same organizer key.
const once = 'k'.repeat(20), base = { once, title: 'Kickoff', slots: [slot], duration: 60, tz: 'Asia/Seoul' }, count = () => db.prepare('SELECT COUNT(*) c FROM polls').get().c, c0 = count();
const [x, y] = await Promise.all([call('POST', '', base), call('POST', '', base)]); ok(x.s === 200 && x.id === y.id && x.orgToken === y.orgToken && count() === c0 + 1, 'same form sent twice at once: one poll');
ok(/^[a-z0-9]{12}$/.test(x.id) && /^[a-z0-9]{16}$/.test(x.orgToken), 'id and key look as before');
await put(x, { name: 'Ana' }); await fin(x); r = await call('POST', '', base); ok(r.id === x.id && names(x) === 'Ana' && db.prepare('SELECT final_slot f FROM polls WHERE id=?').get(x.id).f === slot, 'sent again later: answers and final time stay');
for (const [k, v] of Object.entries({ once: 'm'.repeat(20), title: 'Other', duration: 30, tz: 'Asia/Tokyo' })) { r = await call('POST', '', { ...base, [k]: v }); ok(r.s === 200 && r.id !== x.id && r.orgToken !== x.orgToken, `another ${k}: another poll`); }
for (const bad of [undefined, '', 'short', 'K'.repeat(20), 'k'.repeat(41), 7, ['k'.repeat(20)], {}]) { const u = await call('POST', '', { ...base, once: bad }), v = await call('POST', '', { ...base, once: bad }); ok(u.s === 200 && v.s === 200 && u.id !== v.id, `form key ${JSON.stringify(bad)}: ignored, two polls as before`); }
ok(!JSON.stringify(db.prepare('SELECT * FROM polls').all()).includes(once), 'the form key is not stored');
await del(x); db.prepare('INSERT INTO polls (id,title,slots,duration,org_hash,created,updated) VALUES (?,?,?,?,?,?,?)').run(x.id, 'z', '[]', 60, 'someone else', Date.now(), Date.now());
r = await call('POST', '', base); ok(r.s === 503 && !r.orgToken, 'the id belongs to another poll: refused, no key handed out');
console.log(fail ? `RACE TEST FAIL (${fail})` : 'RACE TEST PASS'); process.exit(fail ? 1 : 0);
