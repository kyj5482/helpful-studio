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
console.log(fail ? `RACE TEST FAIL (${fail})` : 'RACE TEST PASS'); process.exit(fail ? 1 : 0);
