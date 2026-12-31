// Overlap API: Cloudflare Worker + D1. Stores no emails or IPs. Polls expire 30 days after last activity.
import { mcp } from './mcp.js';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...CORS } });
const err = (m, s = 400) => json({ error: m }, s);
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ALPHA[b % 31]).join('');
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }
// W119 12-27: names and titles without characters nobody can see (pasted from chats and documents): 'Mina' + a zero-width space was a second Mina,
// a name of only such characters was blank, and a cut through an emoji left '�'. Joiners inside a word stay (emoji, Persian). The SAME line is in meet/app.js.
const tidy = (s, n) => { const f = t => t.replace(/^[\s\u200c\u200d]+|[\s\u200c\u200d]+$/g, ''); return f(f(String(s || '').normalize('NFC').replace(/[\u00ad\u034f\u115f\u1160\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, '').replace(/[\s\p{Cc}]+/gu, ' ')).slice(0, n).replace(/\p{Cs}/gu, '')); };
// W141 12-28: the reply to 'Create poll' can get lost after the poll was stored. The page then sends the same random form key again: link and organizer key are
// computed from that key + the content, so the second try gets the SAME poll, not a twin nobody can delete. Only the usual hash is stored, never the form key.
const ONCE = /^[a-z0-9]{20,40}$/;
const from = async (n, ...a) => (await sha(JSON.stringify(a))).match(/../g).slice(0, n).map(h => ALPHA[parseInt(h, 16) % 31]).join('');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const DAY = 86400000;
// W24 12-22: proof that this answer is yours, so a guest can fix a typo in their name. Names are public to everyone with the link, so a name alone
// must never remove an answer. Computed, not stored: the organizer hash never leaves the server, and the save time makes each key die with the next save.
const voteKey = (poll, name, updated) => sha(['vote', poll.org_hash, poll.id, updated, name].join('|'));
const realTime = s => typeof s === 'string' && ISO.test(s) && Number.isFinite(Date.parse(s)); // '2027-13-40T…' fits the pattern but is no date; formatting it throws
// Coarse acquisition channel (enum only, no URL/referrer/PII) so the founder can see which posts bring real organizers
const REFS = new Set(['reddit','alt','gn','hn','ph','shorts','friend','email','invite','pair','guide','clock','dst','ko','mcp','search','ai','social','web']);
const MAX_BODY = 16384; // 200 slots ≈ 5 KB; anything bigger is abuse

// W213 12-31: who is counted. One IPv6 connection owns a whole /64 (its first four groups) and may send each request from another address in it,
// so the full address was no limit at all there. IPv4 (also written '::ffff:1.2.3.4') counts as a whole.
const who = req => { const ip = req.headers.get('CF-Connecting-IP') || 'x'; if (!ip.includes(':') || ip.includes('.')) return ip;
  const [h, t = ''] = ip.split('::'), a = h ? h.split(':') : [], b = t ? t.split(':') : [];
  return [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b].slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':'); };
const HITS = new Map(), VHITS = new Map(), MHITS = new Map(); // best-effort per-isolate limiters: 30 writes/min per IP (views: own bucket)
function limited(ip, now, map = HITS) { const h = (map.get(ip) || []).filter(t => now - t < 60000); h.push(now); map.set(ip, h); if (map.size > 5000) map.clear(); return h.length > 30; }
// 12-13 QA: LIVE probe sent 40 writes/min from one IP and got 0×429 — the in-memory map is per isolate, so requests spread
// across isolates escape it. Cloudflare's Rate Limiting binding (WRITES, free, keyed by IP, not stored by us) is checked first.
async function writeLimited(env, ip, now, own = '', map = HITS) { // own = a separate 30 a minute under this prefix
  if (env.WRITES) { try { if (!(await env.WRITES.limit({ key: own + ip })).success) return true; } catch {} }
  return limited(ip, now, map);
}
// Cookieless page-view counter: only (UTC day, page enum, ref enum) += 1. No IP, UA, URL, referrer or ID is stored. Bots/headless (incl. our tests) are not counted.
const PAGES = new Set(['meet','poll','clock','dst','ko','host','pair','hub','time','meet_s2','meet_s3','meet_s4','meet_share','home','guide','glist','lost']); // home/guide via /v.js (X1 12-15); glist = guide list, lost = 404 page (W186); meet_s* = organizer funnel steps (E4): +1 per step per tab session
const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), c => c.charCodeAt(0));
// E5 anonymous note box (12-14): one short note, no account. Stored as (UTC day, page enum, text) only — no IP, UA, name or ID.
// Emails, URLs and phone-like digit runs are replaced before storage (notes are exported to the public repo). Max 50 notes/day overall.
const NOTE_PAGES = new Set(['meet', 'poll', 'clock', 'dst', 'ko', 'host', 'feedback']);
// W209 12-31: emails written so that machines miss them: 'mina(at)naver.com', 'mina at naver dot com', 'mina@naver dot com', 'mina@naver', '골뱅이'.
// A plain ' at ' is an ordinary word, so there the rest must be a mail service with its ending, or an ending spelled out ('dot com').
const WHO = "[\\p{L}\\p{N}._%+'-]{1,64}", END = '(?:com|net|org|io|co|me|app|dev|kr|jp|uk|de|fr|ca|au|nz|br|nl|eu|edu)', SVC = '(?:gmail|googlemail|naver|daum|hanmail|kakao|nate|outlook|hotmail|live|yahoo|icloud|proton|protonmail|gmx|qq|163)';
const SAID = '(?:\\s?[(\\[{<]\\s?(?:dot|\\.|점|닷)\\s?[)\\]}>]\\s?|\\s(?:dot|점|닷)\\s)', HOST = '[\\p{L}\\p{N}-]{1,63}';
const TOLD = `${HOST}(?:(?:\\.|${SAID})${HOST}){0,3}${SAID}${END}(?:(?:\\.|${SAID})${END})?`; // at least one dot written as a word
const MAILS = [
  `${WHO}(?:\\s?[(\\[{<]\\s?(?:at|@|골뱅이)\\s?[)\\]}>]\\s?|\\s?골뱅이\\s?|\\s?@\\s?)(?:${TOLD}|(?:${HOST}\\.)+\\p{L}{2,24}|${SVC})`,
  `${WHO}\\sat\\s(?:${TOLD}|${SVC}\\.${HOST}(?:\\.${HOST})?)`,
].map(r => new RegExp(r + '(?![\\p{L}\\p{N}])', 'giu'));
export function cleanNote(t) {
  // W196 12-31: the link rule knew a short list of endings, so 'airbnb.co.uk/h/name' and 'airbnb.fr/h/name' kept the address of a home, and full-width
  // letters (＠, ０１０: Korean and Japanese keyboards) passed every rule. Now: any name.ending/path is a link, whatever the ending.
  return String(t || '').slice(0, 600).normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ')
    .replace(/[^\s@]+ ?@ ?[^\s@]+\.\p{L}[^\s@]*/gu, '[email]')
    .replace(MAILS[0], '[email]').replace(MAILS[1], '[email]')
    .replace(/(?:[a-z][a-z0-9+.-]{1,20}:\/\/|www\.)\S+/gi, '[link]')
    .replace(/(?:[\p{L}\p{N}-]{1,63}\.)+\p{L}{2,24}\/\S*/giu, '[link]')
    .replace(/(?:[\p{L}\p{N}-]{1,63}\.)+(?:com|net|org|io|co|me|app|dev|ai|xyz|ly|gg|kr|jp|uk|de|fr|ca|au|nz|br|nl|eu|site|page|online|shop|link)(?![\w-])(?:[?#]\S+)?/giu, '[link]')
    // W205 12-31: numbers copied from web pages carry other dashes (010‑1234‑5678, – — −), and \d knows no Arabic or Hindi digits: both stayed readable.
    .replace(/\+?\p{Nd}[\p{Nd}\s().\p{Pd}\u2212]{5,}\p{Nd}/gu, n => { // a date with an hour ('2026-12-14 10 AM') stays too, and so do two years ('2026–2027', '14–18 2026')
      const t = n.replace(/[\p{Pd}\u2212]/gu, '-');
      return /^(?:20\d\d|\d\d?) ?- ?(?:20\d\d|\d\d? 20\d\d)$/.test(t) || t.replace(/\b20\d\d-\d{1,2}-\d{1,2}\b/g, '').replace(/\P{Nd}/gu, '').length < 7 ? n : '[number]'; })
    // 02/1234/5678, 010·1234·5678: signs that dates and lists use as well, so only without spaces and from 9 digits on, dates not counted
    .replace(/\p{Nd}+(?:[\/_~\u00b7\u2022\u2027\u30fb\p{Pd}\u2212.]\p{Nd}+)+/gu, n => n.replace(/20\d\d\/\d{1,2}\/\d{1,2}(?!\d)|(?<!\d)\d{1,2}\/\d{1,2}(?:[-–]\d{1,2})?\/20\d\d(?!\d)/g, '').replace(/\P{Nd}/gu, '').length < 9 ? n : '[number]')
    .replace(/\s+/g, ' ').trim().slice(0, 280) // 12-14 QA: dates kept ('2026-12-14', 'dec 14 2026': bug reports need them); phone-like runs (≥7 digits) still scrubbed
    .replace(/^[=+\-@]/, "'$&"); // 12-14 QA: neutralize spreadsheet formula injection (notes.csv may be opened in Sheets/Excel)
}
const BOT = /bot|crawl|spider|slurp|headless|preview|lighthouse|curl|wget|python|java\/|go-http|node-fetch|axios|hsqa/i; // 12-15: HSQA = agent QA marker (phone-emulated link checks inflated 12-14 views)
// X3 12-18: UA-only filter missed spoofed-phone agent scripts. Also drop Sec-CH-UA 'Headless' and requests without Accept-Language (real browsers always send it on img/fetch).
const agentHit = h => BOT.test(h.get('User-Agent') || '') || /headless/i.test(h.get('Sec-CH-UA') || '') || !h.get('Accept-Language');
// W11 12-22: did a search engine ever RENDER our pages? Google/Bing run page JS, so their view beacon reaches us; it is dropped from
// views but tallied separately as (UTC day, crawler enum, page enum) += 1. The user agent alone is spoofable -> the network (ASN) must match too.
// 'inspect' = Search Console URL Inspection / Request indexing live test. No hit is NOT proof of no crawl (renderers may skip images).
export function crawler(req) {
  const ua = req.headers.get('User-Agent') || '', asn = req.cf && req.cf.asn;
  if (/hsqa/i.test(ua)) return '';
  if (asn === 15169) return /Google-InspectionTool/.test(ua) ? 'inspect' : /Googlebot/.test(ua) ? 'google' : '';
  return asn === 8075 && /bingbot/i.test(ua) ? 'bing' : '';
}
// W115 12-27: an error nobody caught (database down, or its free daily limit used up) used to leave as Cloudflare's own error page, without CORS
// headers: the browser hides such an answer, so the page blamed the visitor's internet. Now it is a plain 503 the page can read and show.
export default {
  async fetch(req, env) {
    try { return await handle(req, env); } catch { return err('Our server had a problem. It is not your internet. Please try again in a few minutes.', 503); }
  },
  async scheduled(_e, env) {
    const cutoff = Date.now() - 30 * DAY;
    await env.DB.batch([
      env.DB.prepare('DELETE FROM votes WHERE poll_id IN (SELECT id FROM polls WHERE updated < ?)').bind(cutoff),
      env.DB.prepare('DELETE FROM polls WHERE updated < ?').bind(cutoff)]);
  },
};
async function handle(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url); const m = url.pathname.match(/^\/api\/polls(?:\/([a-z0-9]{12}))?(?:\/(votes|finalize|delete))?$/);
    if (url.pathname === '/api/health') { // ?db=1 also asks the database (reads no table), so a check can tell 'Worker up' from 'polls work'
      if (url.searchParams.has('db')) await env.DB.prepare('SELECT 1 AS ok').first();
      return json({ ok: true });
    }
    if (url.pathname === '/mcp') return mcp(req, { json, limited: () => writeLimited(env, who(req), Date.now(), 'mcp:', MHITS) }); // W96: read-only, stores nothing
    if (url.pathname === '/api/v' && req.method === 'GET') {
      const p = url.searchParams.get('p'), r = url.searchParams.get('r') || '';
      if (PAGES.has(p) && (!r || REFS.has(r)) && !agentHit(req.headers) && !limited(who(req), Date.now(), VHITS))
        await env.DB.prepare('INSERT INTO views (day,page,ref,n) VALUES (?,?,?,1) ON CONFLICT(day,page,ref) DO UPDATE SET n=n+1').bind(new Date().toISOString().slice(0, 10), p, r).run();
      const c = PAGES.has(p) ? crawler(req) : '';
      if (c) { try { await env.DB.prepare('INSERT INTO crawls (day,bot,page,n) VALUES (?,?,?,1) ON CONFLICT(day,bot,page) DO UPDATE SET n=n+1').bind(new Date().toISOString().slice(0, 10), c, p).run(); } catch {} }
      return new Response(GIF, { headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...CORS } });
    }
    if (url.pathname === '/api/note' && req.method === 'POST') {
      if (await writeLimited(env, who(req), Date.now())) return err('Too many requests, please wait a minute', 429);
      if (+(req.headers.get('Content-Length') || 0) > 2048) return err('Request too large', 413);
      const text = await req.text(); if (text.length > 2048) return err('Request too large', 413);
      let b; try { b = JSON.parse(text); } catch { return err('Bad JSON'); }
      if (!b || typeof b !== 'object' || Array.isArray(b)) return err('Bad JSON');
      if (b.website) return json({ ok: true }); // honeypot field: bots fill it, people never see it
      const note = cleanNote(b.text), page = NOTE_PAGES.has(b.page) ? b.page : 'feedback', day = new Date().toISOString().slice(0, 10);
      if (note.length < 2) return err('Please write a few words');
      const c = await env.DB.prepare('SELECT COUNT(*) c FROM notes WHERE day=?').bind(day).first();
      if (c && c.c >= 50) return err('The note box is full for today — please try again tomorrow', 429);
      await env.DB.prepare('INSERT INTO notes (day,page,text) VALUES (?,?,?)').bind(day, page, note).run();
      return json({ ok: true });
    }
    if (!m) return err('Not found', 404);
    const [, id, sub] = m; const now = Date.now();
    if (req.method !== 'GET' && await writeLimited(env, who(req), now)) return err('Too many requests, please wait a minute', 429);
    let body = {}; if (req.method !== 'GET') {
      if (+(req.headers.get('Content-Length') || 0) > MAX_BODY) return err('Request too large', 413);
      const text = await req.text(); if (text.length > MAX_BODY) return err('Request too large', 413);
      try { body = JSON.parse(text); } catch { return err('Bad JSON'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return err('Bad JSON'); }

    if (req.method === 'POST' && !id) {
      const title = tidy(body.title, 120), slots = body.slots, duration = +body.duration;
      if (!title) return err('Title required');
      if (!Array.isArray(slots) || !slots.length || slots.length > 200 || !slots.every(realTime)) return err('Invalid slots');
      if (!slots.some(s => Date.parse(s) > now)) return err('These times have already passed');
      if (!Number.isInteger(duration) || duration % 15 || duration < 15 || duration > 240) return err('Invalid duration'); // UI stepper: 15-min steps up to 4 h
      const ref = REFS.has(body.ref) ? body.ref : null;
      const otz = /^[A-Za-z0-9_\/+-]{1,40}$/.test(String(body.tz || '')) ? String(body.tz) : null; // organizer's zone: guests' final card shows the organizer's local time too
      const same = typeof body.once === 'string' && ONCE.test(body.once) && [body.once, title, slots, duration, otz], pid = same ? await from(12, 'id', ...same) : rid(12), org = same ? await from(16, 'org', ...same) : rid(16), hash = await sha(org);
      const put = await env.DB.prepare('INSERT INTO polls (id,title,slots,duration,org_hash,final_slot,created,updated,ref,tz) VALUES (?,?,?,?,?,NULL,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(pid, title, JSON.stringify(slots), duration, hash, now, now, ref, otz).run();
      if (put?.meta?.changes === 0 && (await env.DB.prepare('SELECT org_hash FROM polls WHERE id=?').bind(pid).first())?.org_hash !== hash) return err('Please try again', 503); // someone else's poll has this id: never hand out a key that does not fit
      return json({ id: pid, orgToken: org });
    }
    if (!id) return err('Not found', 404);
    const row = await env.DB.prepare('SELECT * FROM polls WHERE id=?').bind(id).first();
    if (!row || row.updated < now - 30 * DAY) return err('Poll not found or expired', 404);
    const slots = JSON.parse(row.slots);
    // 12-22 W22: when the page stops opening if nothing else happens (computed, not stored), so the page can warn when a meeting is later than that.
    const closes = t => new Date(t + 30 * DAY).toISOString();

    if (req.method === 'GET' && !sub) {
      const v = await env.DB.prepare('SELECT name,slots,tz FROM votes WHERE poll_id=? ORDER BY updated').bind(id).all();
      return json({ poll: { id, title: row.title, slots, duration: row.duration, finalSlot: row.final_slot, orgTz: row.tz || null, closes: closes(row.updated) }, votes: v.results.map(r => ({ name: r.name, tz: r.tz || null, slots: JSON.parse(r.slots) })) });
    }
    if (req.method === 'PUT' && sub === 'votes') {
      const name = tidy(body.name, 40);
      if (!name) return err('Name required');
      if (row.final_slot) return err('This poll is closed');
      const up = s => Date.parse(s) > now, set = new Set(slots.filter(up)); const mine = Array.isArray(body.slots) && body.slots.length <= 400 ? [...new Set(body.slots)].filter(s => set.has(s)) : null;
      if (!mine) return err('Invalid slots');
      const vtz = /^[A-Za-z0-9_\/+-]{1,40}$/.test(String(body.tz || '')) ? String(body.tz) : null;
      const cnt = await env.DB.prepare('SELECT COUNT(*) c FROM votes WHERE poll_id=?').bind(id).first();
      const find = n => env.DB.prepare('SELECT slots,updated FROM votes WHERE poll_id=? AND name=?').bind(id, n).first();
      const exists = await find(name), was = typeof body.was === 'string' ? body.was : '';
      const old = !was || !body.key ? null : was === name ? exists : await find(was);
      const owner = !!old && body.key === await voteKey(row, was, old.updated), renamed = owner && was !== name;
      if (!exists && !renamed && cnt.c >= 60) return err('This poll has reached its 60-person limit');
      // 12-22: the page shows only coming times, so a re-save used to wipe the guest's picks for passed ones. Passed answers are frozen: kept as stored, never added.
      for (const r of [exists, renamed && old]) if (r) mine.push(...JSON.parse(r.slots).filter(s => !up(s) && !mine.includes(s)));
      // W124: the poll may be deleted or get its final time between our read above and this write. Without the check in the write itself the answer
      // was stored for a poll that is gone, and the 30-day cleanup (which finds answers through their poll) never removed that name.
      const OPEN = 'FROM polls WHERE id=? AND final_slot IS NULL';
      const [saved] = await env.DB.batch([
        env.DB.prepare('INSERT INTO votes (poll_id,name,slots,updated,tz) SELECT ?,?,?,?,? ' + OPEN + ' ON CONFLICT(poll_id,name) DO UPDATE SET slots=excluded.slots, updated=excluded.updated, tz=excluded.tz').bind(id, name, JSON.stringify(mine), now, vtz, id),
        ...(renamed ? [env.DB.prepare('DELETE FROM votes WHERE poll_id=? AND name=? AND updated=? AND EXISTS (SELECT 1 ' + OPEN + ')').bind(id, was, old.updated, id)] : []),
        env.DB.prepare('UPDATE polls SET updated=? WHERE id=? AND final_slot IS NULL').bind(now, id)]);
      if (!saved.meta.changes) return await env.DB.prepare('SELECT 1 AS ok FROM polls WHERE id=?').bind(id).first() ? err('This poll is closed') : err('Poll not found or expired', 404);
      // A key only for a new name or its proven owner: replacing someone's answer by name must not also hand over the right to remove it.
      return json({ ok: true, renamed, ...(!exists || (owner && !renamed) ? { key: await voteKey(row, name, now) } : {}) });
    }
    // W116: a guest takes their own answer back, also after the final time. Same proof as a name fix (voteKey): a name alone never removes an answer.
    // Already gone = ok, so a second try after a lost reply does not look like a failure. Does not count as activity: the 30 days are not extended.
    if (req.method === 'POST' && sub === 'votes') {
      const name = typeof body.name === 'string' ? body.name : '';
      if (!name) return err('Name required');
      const v = await env.DB.prepare('SELECT slots,updated FROM votes WHERE poll_id=? AND name=?').bind(id, name).first();
      if (v && body.key !== await voteKey(row, name, v.updated)) return err('This answer was changed from another browser. Remove it there, or ask the organizer.', 403);
      if (v) await env.DB.prepare('DELETE FROM votes WHERE poll_id=? AND name=? AND updated=?').bind(id, name, v.updated).run();
      return json({ ok: true });
    }
    if (req.method === 'POST' && sub === 'finalize') {
      if (!body.orgToken || await sha(String(body.orgToken)) !== row.org_hash) return err('Not the organizer', 403);
      if (!slots.includes(body.slot)) return err('Invalid slot');
      if (!(Date.parse(body.slot) > now)) return err('That time has already passed');
      await env.DB.prepare('UPDATE polls SET final_slot=?, updated=? WHERE id=?').bind(body.slot, now, id).run();
      return json({ ok: true, closes: closes(now) });
    }
    if (req.method === 'POST' && sub === 'delete') { // organizer self-delete: poll + all votes, no GitHub issue needed
      if (!body.orgToken || await sha(String(body.orgToken)) !== row.org_hash) return err('Not the organizer', 403);
      await env.DB.batch([env.DB.prepare('DELETE FROM votes WHERE poll_id=?').bind(id), env.DB.prepare('DELETE FROM polls WHERE id=?').bind(id)]);
      return json({ ok: true, deleted: id });
    }
    return err('Not found', 404);
}
