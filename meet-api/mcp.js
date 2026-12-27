// W96 12-26: read-only MCP endpoint (/mcp) for AI assistants. Two tools; nothing is stored or logged, no names or emails are asked for, no poll is created.
// Protocol: 2026-07-28 (every request stands alone, metadata in headers + _meta) and the older handshake versions. https://modelcontextprotocol.io/specification
// City names come from meet/cities.js, the same list as the site's pickers. A change there reaches this endpoint with the next worker deploy (meet-api.yml).
import './shim.js';
import '../meet/cities.js';
const { CITY2, ZNAME, cityMatch, cityFold, citySyn } = globalThis.window;
const MODERN = '2026-07-28', LEGACY = ['2025-11-25', '2025-06-18'], VERSIONS = [MODERN, ...LEGACY];
const ORIGINS = new Set(['https://kyj5482.github.io', 'https://claude.ai', 'https://chatgpt.com']); // the spec wants Origin checked; assistants calling from their servers send none
const SITE = 'https://kyj5482.github.io/helpful-studio/meet/', DAY = 86400000, HOUR = 3600000, MAX_CITIES = 9; // 9 = organizer + 8 guests, as the poll page takes
const INFO = { name: 'overlap-time-zone-meeting-poll', title: 'Overlap: Time Zone Meeting Poll', version: '1.0.0' };
const HELP = 'Finds hours that suit people in different cities and makes a link to a free meeting poll. Put the organizer\'s city first. The link opens a prefilled form; the person checks it and creates the poll there. Never send names or email addresses.';
const cities = { type: 'array', minItems: 2, maxItems: MAX_CITIES, items: { type: 'string', maxLength: 60 }, description: 'City names or IANA time zones, the organizer\'s first, e.g. ["New York", "London", "Asia/Seoul"]. No people\'s names.' };
const duration_minutes = { type: 'integer', minimum: 15, maximum: 240, multipleOf: 15, default: 60, description: 'Meeting length in minutes, in steps of 15.' };
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const TOOLS = [
  { name: 'best_meeting_hours', title: 'Best meeting hours across cities', description: 'Which start hours on one date suit everyone, with each city\'s local time. Comfortable = 8 AM to 9 PM local for the whole meeting. If no hour suits all, gives the closest ones and says who would be asleep. Knows daylight saving time and warns of clock changes in the next 4 weeks. Does not know weekends, holidays or anyone\'s calendar.',
    inputSchema: { type: 'object', properties: { cities, date: { type: 'string', description: 'YYYY-MM-DD in the first city. Default: tomorrow there.' }, duration_minutes }, required: ['cities'], additionalProperties: false }, annotations: { title: 'Best meeting hours across cities', ...annotations } },
  { name: 'meeting_poll_link', title: 'Prefilled meeting poll link', description: 'A link to Overlap, a free meeting poll without sign-up, with the cities and length filled in. This does not create a poll: the person opens the link, checks days and hours, and creates it there.',
    inputSchema: { type: 'object', properties: { cities, duration_minutes }, required: ['cities'], additionalProperties: false }, annotations: { title: 'Prefilled meeting poll link', ...annotations } }];

class Bad extends Error {} // a message the assistant can act on
const F = {}; // formatters are slow to make and the free plan allows 10 ms of CPU per request: one per zone, and as few offset look-ups as possible
function offset(ms, z) {
  const f = F[z] ||= new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }), o = {};
  for (const p of f.formatToParts(new Date(ms))) o[p.type] = +p.value;
  return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute) - Math.floor(ms / 60000) * 60000) / 60000);
}
// The offset of z anywhere between a and b, from two look-ups (a few more if the clocks change in between).
function offsets(z, a, b) {
  const x = offset(a, z), y = offset(b, z); if (x === y) return { at: () => x };
  let lo = a, hi = b; while (hi - lo > 60000) { const m = Math.floor((lo + hi) / 120000) * 60000; if (m <= lo) break; offset(m, z) === x ? lo = m : hi = m; }
  return { at: ms => ms < hi ? x : y, change: hi, by: y - x };
}
let IDX, ALL;
function index() {
  if (IDX) return; IDX = new Map(); let more = []; try { more = Intl.supportedValuesOf('timeZone'); } catch {}
  ALL = [...new Set([...Object.keys(CITY2), 'UTC', ...more])];
  const add = (n, z, c) => { const k = cityFold(n); if (!IDX.has(k)) IDX.set(k, []); if (!IDX.get(k).some(x => x.z === z)) IDX.get(k).push({ z, city: c }); };
  for (const z of ALL) { add(z.split('/').pop().replace(/_/g, ' '), z, ''); if (ZNAME[z]) add(ZNAME[z], z, ''); }
  for (const z in CITY2) for (const c of CITY2[z][1].split(',')) if (c) add(c, z, c);
}
const zname = z => ZNAME[z] || z.split('/').pop().replace(/_/g, ' ');
const label = h => (h.city || zname(h.z)) + (CITY2[h.z] ? ', ' + CITY2[h.z][0] : '');
const sameClock = hs => hs.every(h => [0, 91, 182, 273].every(d => { const t = Date.now() + d * DAY; return offset(t, h.z) === offset(t, hs[0].z); }));
const byCountry = q => { const f = cityFold(q); return Object.keys(CITY2).filter(z => cityFold(CITY2[z][0]) === f).map(z => ({ z, city: '' })); };
// 'Boston, MA': the codes become the state names the shared list knows. A state stands for the cities (= clocks) in it.
const STATE = Object.fromEntries('al=alabama,ak=alaska,az=arizona,ar=arkansas,ca=california,co=colorado,ct=connecticut,de=delaware,fl=florida,ga=georgia,hi=hawaii,id=idaho,il=illinois,in=indiana,ia=iowa,ks=kansas,ky=kentucky,la=louisiana,me=maine,md=maryland,ma=massachusetts,mi=michigan,mn=minnesota,ms=mississippi,mo=missouri,mt=montana,ne=nebraska,nv=nevada,nh=new hampshire,nj=new jersey,nm=new mexico,ny=new york,nc=north carolina,nd=north dakota,oh=ohio,ok=oklahoma city,or=oregon,pa=pennsylvania,ri=rhode island,sc=south carolina,sd=south dakota,tn=tennessee,tx=texas,ut=utah,vt=vermont,va=virginia,wa=seattle,wv=west virginia,wi=wisconsin,wy=wyoming,oklahoma=oklahoma city,on=ontario,qc=quebec,ab=alberta,mb=manitoba,sk=saskatchewan,ns=nova scotia,nb=new brunswick'.split(',').map(x => x.split('=')));
const bySynonym = q => { const f = cityFold(q); return Object.hasOwn(citySyn, f) ? citySyn[f].flatMap(c => IDX.get(c) || []) : []; };
const inPlace = r => { const f = cityFold(r), s = Object.hasOwn(STATE, f) ? STATE[f] : r; const n = cityRegion(f); return [...bySynonym(s), ...(IDX.get(cityFold(s)) || []), ...byCountry(r), ...(n ? [...bySynonym(n), ...byCountry(n)] : [])]; }; // 'DE' = Delaware or Germany (W122)
function lookup(q) { const x = IDX.get(cityFold(q)); if (x) return x; const s = bySynonym(q); return s.length ? s : byCountry(q); }
// Never guess: a word with several clocks ('CST', 'Georgia') or a city we know in another place ('London, Ontario') is an error that says what to send instead.
function resolve(raw) {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 60) throw new Bad('Each city must be a text of 1 to 60 characters.');
  const q = raw.trim().replace(/\s+/g, ' ');
  if (/^[A-Za-z_]+(\/[A-Za-z_+\-0-9]+){1,2}$/.test(q)) { const known = ALL.find(z => z.toLowerCase() === q.toLowerCase()); if (known) return { z: known, city: '' };
    try { return { z: new Intl.DateTimeFormat('en-US', { timeZone: q }).resolvedOptions().timeZone, city: '' }; } catch { throw new Bad(`"${q}" is not a time zone we know. Send a city name or an IANA time zone such as Europe/Paris.`); } }
  let hits = lookup(q);
  if (!hits.length && q.includes(',')) { const [c, ...rest] = q.split(',').map(s => s.trim()), first = lookup(c);
    const where = rest.filter(Boolean).flatMap(inPlace).map(h => h.z); hits = first.filter(h => where.includes(h.z));
    if (first.length && !hits.length) throw new Bad(`We know ${c} only as ${first.map(label).join(' / ')}, which may not be the one you mean. Send the nearest big city in the same time zone, or an IANA time zone.`); }
  if (!hits.length) { const near = ALL.map(z => [cityMatch(z, q), z]).filter(([m]) => m[0] < 9).sort((a, b) => a[0][0] - b[0][0]).slice(0, 3).map(([m, z]) => label({ z, city: m[1] }));
    throw new Bad(`We do not know the city "${q}".${near.length ? ' Did you mean ' + near.join(' / ') + '?' : ''} Send a big city in the same time zone, or an IANA time zone such as Europe/Paris.`); }
  if (hits.length > 1 && !sameClock(hits)) throw new Bad(`"${q}" can mean different clocks: ${hits.slice(0, 5).map(label).join(' / ')}. Send one of these cities.`);
  return hits[0];
}
function readArgs(a, allowed) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) throw new Bad('Send an object with "cities".');
  const extra = Object.keys(a).filter(k => !allowed.includes(k)); if (extra.length) throw new Bad(`Only these inputs are used: ${allowed.join(', ')}.`);
  if (!Array.isArray(a.cities) || a.cities.length < 2 || a.cities.length > MAX_CITIES) throw new Bad(`"cities" must be a list of 2 to ${MAX_CITIES} cities, the organizer's first.`);
  const dur = a.duration_minutes ?? 60; if (!Number.isInteger(dur) || dur < 15 || dur > 240 || dur % 15) throw new Bad('"duration_minutes" must be 15 to 240 in steps of 15.');
  index(); return { list: a.cities.map(resolve), dur };
}
const fit = m => m >= 480 && m < 1260 ? 2 : (m >= 420 && m < 480) || (m >= 1260 && m < 1350) ? 1 : 0; // = fitOf() in meet/app.js and fit() in build_meet_time.py
const clock = m => `${Math.floor(m / 60 + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const day = ms => new Date(ms).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
const wrap = m => ((m % 1440) + 1440) % 1440;

export function bestHours(a, now = Date.now()) {
  const { list, dur } = readArgs(a, ['cities', 'date', 'duration_minutes']), home = list[0].z;
  let date = a.date ?? new Date(now + DAY + offset(now, home) * 60000).toISOString().slice(0, 10);
  const mid = typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) ? Date.parse(date + 'T00:00:00Z') : NaN;
  if (!Number.isFinite(mid) || new Date(mid).toISOString().slice(0, 10) !== date) throw new Bad('"date" must be a real date written YYYY-MM-DD.');
  if (mid < now - 2 * DAY || mid > now + 730 * DAY) throw new Bad(`"date" must be between today and two years from now (today is ${new Date(now).toISOString().slice(0, 10)}).`);
  const from = mid - 15 * HOUR, to = mid + 43 * HOUR, zs = [...new Set(list.map(h => h.z))], O = Object.fromEntries(zs.map(z => [z, offsets(z, from, to)]));
  const names = list.map(h => h.city || zname(h.z)), rows = [];
  for (let h = 0; h < 24; h++) {
    const wall = mid + h * HOUR; let ms = wall - O[home].at(wall - O[home].at(wall) * 60000) * 60000;
    if (ms + O[home].at(ms) * 60000 !== wall) continue; // the clocks jump over this hour
    if (ms <= now) continue;
    const who = list.map(({ z }) => { let f = 2; for (let t = 0; t < dur; t += 15) f = Math.min(f, fit(wrap(Math.floor((ms + t * 60000) / 60000) + O[z].at(ms + t * 60000)))); // every quarter, plus the last minute
      f = Math.min(f, fit(wrap(Math.floor(ms / 60000) + dur - 1 + O[z].at(ms + (dur - 1) * 60000)))); return { f, local: ms + O[z].at(ms) * 60000 }; });
    rows.push({ who, asleep: who.filter(w => !w.f).length, early: who.filter(w => w.f === 1).length });
  }
  if (!rows.length) throw new Bad('Every hour of that date has already passed in the first city. Send a later date.');
  const least = rows.reduce((b, r) => r.asleep < b.asleep || (r.asleep === b.asleep && r.early < b.early) ? r : b), best = rows.filter(r => r.asleep === least.asleep && r.early === least.early);
  const line = r => '- ' + r.who.map((w, i) => `${names[i]} ${clock(new Date(w.local).getUTCHours() * 60 + new Date(w.local).getUTCMinutes())}${Math.floor(w.local / DAY) * DAY !== mid ? ' (' + day(w.local) + ')' : ''}${w.f === 2 ? '' : w.f ? ' [early or late]' : ' [asleep]'}`).join(' · ');
  const all = !least.asleep && !least.early, head = all ? `${best.length} start hour${best.length > 1 ? 's suit' : ' suits'} everyone (8 AM to 9 PM local for the whole meeting):`
    : least.asleep ? `No hour works without someone asleep. Closest (${least.asleep} of ${list.length} asleep):` : 'No hour is comfortable for everyone, but nobody has to be asleep. Closest:';
  const out = [`${day(mid)}, ${date.slice(0, 4)} in ${names[0]}, ${dur} minutes. Times are start times.`, 'Cities: ' + list.map(h => `${label(h)} (${h.z})`).join('; ') + '.', head, ...best.map(line)];
  if (!all && least.asleep) out.push('Consider taking turns with the bad hour, or not meeting live.');
  const noon = mid + 12 * HOUR; // a meeting that repeats moves for some when the clocks change
  for (const z of zs) { const c = offsets(z, noon, noon + 28 * DAY); if (c.change) out.push(`Clock change: ${names[list.findIndex(h => h.z === z)]} moves ${Math.abs(c.by)} minutes ${c.by > 0 ? 'forward' : 'back'} on ${day(c.change + (offset(c.change - 60000, z)) * 60000)}. If the meeting repeats, check the hours again after that date.`); }
  if (O[home].change || zs.some(z => O[z].change)) out.push('The clocks change in at least one of these cities around this date; the times above already count that.');
  out.push('Hourly starts only. Weekends, holidays and calendars are not checked.', `To ask everyone which hour works, open this poll form (nothing is created until you press the button): ${link(list, dur)}`);
  return out.join('\n');
}
function link(list, dur) {
  const u = new URLSearchParams(), seen = new Set(); let first = true;
  for (const h of list) { if (seen.has(h.z)) continue; seen.add(h.z); u.append(first ? 'tz' : 'g', h.z); first = false; }
  for (const h of list) if (h.city) u.append('k', h.city); // the page takes only names from our own list
  u.set('d', dur); return SITE + '?ref=mcp#/?' + u.toString().replace(/%2F/g, '/');
}
export function pollLink(a) {
  const { list, dur } = readArgs(a, ['cities', 'duration_minutes']);
  if (new Set(list.map(h => h.z)).size < 2) throw new Bad('These cities share one time zone. Send at least two cities with different time zones.');
  return `${link(list, dur)}\nOpens a prefilled ${dur}-minute meeting poll for ${list.map(label).join('; ')}. The person checks the days and hours and presses "Create poll"; no sign-up. Nothing has been created yet.`;
}
const RUN = { best_meeting_hours: bestHours, meeting_poll_link: pollLink };

const plain = s => { const m = /^=\?base64\?(.*)\?=$/.exec(s || ''); if (!m) return s; try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))); } catch { return null; } };
export async function mcp(req, { json, limited }) {
  const H = n => req.headers.get(n), fail = (status, code, message, id, data) => json({ jsonrpc: '2.0', ...(id === undefined ? {} : { id }), error: { code, message, ...(data ? { data } : {}) } }, status);
  if (H('Origin') && !ORIGINS.has(H('Origin'))) return fail(403, -32600, 'Origin not allowed');
  if (req.method !== 'POST') { const r = fail(405, -32600, 'This is an MCP endpoint for AI assistants. Use POST.'); r.headers.set('Allow', 'POST'); return r; }
  if (await limited()) return fail(429, -32600, 'Too many requests, please wait a minute');
  if (+(H('Content-Length') || 0) > 16384) return fail(413, -32600, 'Request too large');
  const text = await req.text(); if (text.length > 16384) return fail(413, -32600, 'Request too large');
  let b; try { b = JSON.parse(text); } catch { return fail(400, -32700, 'Bad JSON'); }
  if (!b || typeof b !== 'object' || Array.isArray(b) || b.jsonrpc !== '2.0' || typeof b.method !== 'string') return fail(400, -32600, 'Send one JSON-RPC 2.0 request');
  if (b.id === undefined) return new Response(null, { status: 202 }); // a notification: nothing to do
  const { id, method } = b; if (typeof id !== 'string' && !Number.isInteger(id)) return fail(400, -32600, 'Bad request id');
  const p = b.params && typeof b.params === 'object' ? b.params : {}, hv = H('MCP-Protocol-Version'), mv = p._meta?.['io.modelcontextprotocol/protocolVersion'];
  const modern = mv !== undefined || (hv && hv !== '2025-03-26' && !LEGACY.includes(hv) && method !== 'initialize'), want = mv ?? hv;
  if (modern) {
    if (hv !== mv && hv !== null && mv !== undefined) return fail(400, -32020, 'Header mismatch: MCP-Protocol-Version differs from _meta', id);
    if (!VERSIONS.includes(want)) return fail(400, -32022, 'Unsupported protocol version', id, { supported: VERSIONS, requested: String(want).slice(0, 40) });
    if (hv === null || mv === undefined) return fail(400, -32020, 'Header mismatch: send the protocol version in both MCP-Protocol-Version and _meta', id);
    if (H('Mcp-Method') !== method) return fail(400, -32020, 'Header mismatch: Mcp-Method', id);
    if (method === 'tools/call' && plain(H('Mcp-Name')) !== p.name) return fail(400, -32020, 'Header mismatch: Mcp-Name', id);
  }
  return answer();
  function answer() {
    const done = (r, cache) => json({ jsonrpc: '2.0', id, result: modern ? { resultType: 'complete', ...r, ...(cache ? { ttlMs: 3600000, cacheScope: 'public' } : {}), _meta: { 'io.modelcontextprotocol/serverInfo': INFO } } : r });
    if (method === 'server/discover') return done({ supportedVersions: VERSIONS, capabilities: { tools: {} }, instructions: HELP }, 1);
    if (method === 'initialize' && !modern) return done({ protocolVersion: LEGACY.includes(p.protocolVersion) ? p.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: HELP });
    if (method === 'ping' && !modern) return done({});
    if (method === 'tools/list') return done({ tools: TOOLS }, 1);
    if (method === 'tools/call') {
      if (!Object.hasOwn(RUN, p.name)) return fail(modern ? 400 : 200, -32602, 'Unknown tool', id);
      try { return done({ content: [{ type: 'text', text: RUN[p.name](p.arguments) }], isError: false }); }
      catch (e) { return done({ content: [{ type: 'text', text: e instanceof Bad ? e.message : 'Something went wrong on our side. Please try again.' }], isError: true }); }
    }
    return fail(modern ? 404 : 200, -32601, 'Method not found', id);
  }
}
