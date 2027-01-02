// Channel attribution: one coarse word per session (explicit ?ref= wins, else referrer category). Only this word is sent with a new poll — never the URL, referrer or anything personal.
const LAND_REF = (() => { const REFS = ['reddit','alt','gn','hn','ph','shorts','friend','email','invite','pair','guide','clock','dst','ko','mcp','search','ai','social','web']; try {
  const prev = sessionStorage.getItem('hs_ref'); if (prev !== null) return prev || null;
  let r = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().match(/^[a-z]*/)[0]; if (!REFS.includes(r)) r = '';
  if (!r && /^#\/p\//.test(location.hash)) r = 'invite';
  if (!r && document.referrer) { const u = new URL(document.referrer), h = u.hostname, here = location.hostname === h;
    r = here ? (/\/meet\/time\//.test(u.pathname) ? 'pair' : /\/meet\/clock\//.test(u.pathname) ? 'clock' : /\/blog\//.test(u.pathname) ? 'guide' : '')
      : /(^|\.)reddit\.com$/.test(h) ? 'reddit' : /(^|\.)alternativeto\.net$/.test(h) ? 'alt' : /(^|\.)hada\.io$/.test(h) ? 'gn' : /(^|\.)ycombinator\.com$/.test(h) ? 'hn' : /(^|\.)producthunt\.com$/.test(h) ? 'ph'
      : /(^|\.)(youtube\.com|youtu\.be)$/.test(h) ? 'shorts' : /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(h) ? 'ai'
      : /^(mail\.google\.com|outlook\.(live|office|office365)\.com|mail\.yahoo\.com|mail\.naver\.com|mail\.daum\.net|mail\.proton\.me|calendar\.google\.com)$/.test(h) ? 'email'
      : /^(www\.)?(google|bing|duckduckgo|ecosia|baidu|yandex|ya)\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h) || /^(m\.)?search\.(naver\.com|daum\.net|brave\.com)$/.test(h) || /^([a-z]{2}\.)?search\.yahoo\.[a-z.]+$/.test(h) || h==='com.google.android.googlequicksearchbox' ? 'search'
      : /(^|\.)(t\.co|twitter\.com|x\.com|facebook\.com|linkedin\.com|threads\.net|instagram\.com|kakao\.com|slack\.com|discord\.com)$/.test(h) || /^(m\.)?(cafe|blog)\.naver\.com$|^(m\.)?cafe\.daum\.net$/.test(h) ? 'social' : 'web'; }
  sessionStorage.setItem('hs_ref', r); return r || null; } catch { return null; } })();
const $app = document.getElementById('app');
const CANON = { 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Europe/Kiev': 'Europe/Kyiv', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires', 'Asia/Dacca': 'Asia/Dhaka', 'Pacific/Samoa': 'Pacific/Pago_Pago', 'Atlantic/Faeroe': 'Atlantic/Faroe' };
const RAW_TZ = window.DEVTZ || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; // DEVTZ: cities.js
// W102: zones a browser shows when it hides or cannot tell the real one (Firefox's fingerprint protection and Tor say Reykjavik, before that UTC).
const MASKED = /^(Etc\/.*|UTC|GMT|Atlantic\/Reykjavik)$/.test(RAW_TZ);
const MY_TZ = CANON[RAW_TZ] || RAW_TZ;
const GEO = window.GEO;
// Cookieless view count: page kind + the same coarse ref word, nothing else (see /meet/privacy/)
if (window.MEET_API) try { fetch(window.MEET_API + '/api/v?p=' + (/^#\/p\//.test(location.hash) ? 'poll' : 'meet') + (LAND_REF ? '&r=' + LAND_REF : '')).then(r => r.arrayBuffer()).catch(() => {}); } catch {}
// Funnel step tallies (E4): first touch of cards 1-2 / 3 / 4 and poll created add 1 to the same cookieless daily counter, once per step per tab session
const STEP_SENT = new Set(); function stepBeacon(p) { if (!window.MEET_API || STEP_SENT.has(p)) return; STEP_SENT.add(p); try { if (sessionStorage.getItem('hs_' + p)) return; sessionStorage.setItem('hs_' + p, '1'); } catch {} try { fetch(window.MEET_API + '/api/v?p=' + p + (LAND_REF ? '&r=' + LAND_REF : '')).then(r => r.arrayBuffer()).catch(() => {}); } catch {} }
const trackStep = (card, p) => { for (const ev of ['click', 'pointerup', 'input', 'keydown']) card.addEventListener(ev, () => stepBeacon(p), { capture: true, passive: true }); return card; };
if (!window.MEET_API) document.getElementById('modeNote').textContent = 'Preview: polls stay in this browser.';
const BASE = location.origin + location.pathname;
// W57: a message shows at the top when the button just pressed sits where it would normally appear (it hid ◀ ▶ on phones).
let toastT, tapY = 0; addEventListener('pointerdown', e => { tapY = e.clientY; }, true); addEventListener('keydown', () => { tapY = 0; }, true);
function toast(m) { const t = document.getElementById('toast'), k = document.activeElement, r = !tapY && k !== document.body && k?.getBoundingClientRect(), y = innerHeight - (r ? r.top + r.height / 2 : tapY); t.classList.toggle('up', y > 65 && y < 180); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }
// 12-22 W23: many in-app browsers have no clipboard API or refuse it. Try it, then the old copy command; true only when something was really copied.
async function copyOut(plain, html) {
  try { if (html) await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) })]); else await navigator.clipboard.writeText(plain); return true; } catch {}
  const t = el('textarea', { readOnly: true, value: plain, style: 'position:fixed;top:0;left:0;opacity:0' }), back = document.activeElement; let hit = false;
  const on = e => { e.preventDefault(); e.clipboardData.setData('text/plain', plain); if (html) e.clipboardData.setData('text/html', html); hit = true; };
  document.body.append(t); t.focus({ preventScroll: true }); t.setSelectionRange(0, plain.length); document.addEventListener('copy', on);
  try { hit = document.execCommand('copy') && hit; } catch { hit = false; }
  document.removeEventListener('copy', on); t.remove(); back?.focus?.({ preventScroll: true }); return hit;
}
const flash = (b, txt) => { const o = b.keep ||= [...b.childNodes]; b.textContent = txt; clearTimeout(b.tm); b.tm = setTimeout(() => { b.keep = null; b.replaceChildren(...o); }, 1400); };

// ---------- API (real or mock) ----------
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
// W33: a browser that blocks site storage throws on every read: guests saw an empty page. Then LS keeps things in memory, for this tab only (LS.mem).
const LS = (() => {
  const m = new Map(), mem = { mem: true, get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
  try { const l = window.localStorage; try { l.setItem('hs_t', '1'); l.removeItem('hs_t'); return l; } catch { for (let i = 0; i < l.length; i++) m.set(l.key(i), l.getItem(l.key(i))); } } catch {}
  return mem;
})();
const mock = { load() { try { return JSON.parse(LS.getItem('meetMock') || '{}'); } catch { return {}; } }, save(d) { LS.setItem('meetMock', JSON.stringify(d)); } };
async function api(method, path, body) {
  if (window.MEET_API) {
    // A lost connection or a server error is not a missing poll: e.gone is set only for a real 404.
    const no = (m, gone, said) => Object.assign(new Error(m), { gone, said }); // said = the server itself refused, so nothing was stored
    // W71: a stalled connection never answered and never failed: 'Saving…' stayed for minutes on a dead button. 20 s, then say so.
    const ac = new AbortController(), late = setTimeout(() => ac.abort(), 20000), slow = () => ac.signal.aborted && no('This is taking too long. Check your internet and try again.');
    let r, j; try { r = await fetch(window.MEET_API + path, { method, signal: ac.signal, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); j = await r.json().catch(() => null); } catch { throw slow() || no('No connection to our server. Check your internet and try again.'); } finally { clearTimeout(late); }
    if (!j && slow()) throw slow(); if (!r.ok || !j) throw no(j && j.error || 'Our server had a problem. Please try again in a minute.', r.status === 404, !!j && r.status < 500); return j;
  }
  const db = mock.load(); const m = path.match(/^\/api\/polls(?:\/([a-z0-9]+))?(?:\/(votes|finalize|delete))?$/);
  if (method === 'POST' && !m[1]) { const id = rid(12), org = rid(16); db[id] = { poll: { id, title: body.title, slots: body.slots, duration: body.duration, finalSlot: null, orgTz: body.tz || null }, org, votes: {} }; mock.save(db); return { id, orgToken: org }; }
  const p = db[m[1]]; if (!p) throw Object.assign(new Error('Poll not found'), { gone: true });
  if (method === 'GET') return { poll: p.poll, votes: Object.entries(p.votes).map(([name, slots]) => ({ name, slots })) };
  if (m[2] === 'votes' && method === 'POST') { if (body.name in p.votes && body.key !== 'm' + body.name) throw new Error('Not your answer'); delete p.votes[body.name]; mock.save(db); return { ok: true }; }
  if (m[2] === 'votes') { if (p.poll.finalSlot) throw new Error('This poll is closed'); const own = body.was in p.votes && body.key === 'm' + body.was, renamed = own && body.was !== body.name, had = body.name in p.votes; if (renamed) delete p.votes[body.was]; p.votes[body.name] = body.slots; mock.save(db); return { ok: true, renamed, ...(!had || (own && !renamed) ? { key: 'm' + body.name } : {}) }; }
  if (m[2] === 'finalize') { if (body.orgToken !== p.org) throw new Error('Not the organizer'); p.poll.finalSlot = body.slot; mock.save(db); return { ok: true }; }
  if (m[2] === 'delete') { if (body.orgToken !== p.org) throw new Error('Not the organizer'); delete db[m[1]]; mock.save(db); return { ok: true }; }
}

// ---------- tiny DOM helper ----------
const hc = matchMedia('(forced-colors:active)').matches; // W90: Windows high contrast: our colours are gone, so the legend must not name them
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k.includes('-')) e.setAttribute(k, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else e[k] = v; } for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : document.createTextNode(k)); return e; };
// W119 12-27: names and titles without characters nobody can see (pasted from chats and documents): 'Mina' + a zero-width space was a second Mina,
// a name of only such characters was blank, and a cut through an emoji left '�'. Joiners inside a word stay (emoji, Persian). The SAME line is in meet-api/worker.js.
const tidy = (s, n) => { const f = t => t.replace(/^[\s\u200c\u200d]+|[\s\u200c\u200d]+$/g, ''); return f(f(String(s || '').normalize('NFC').replace(/[\u00ad\u034f\u115f\u1160\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, '').replace(/[\s\p{Cc}]+/gu, ' ')).slice(0, n).replace(/\p{Cs}/gu, '')); };
// W82: names and poll titles are people's own words. A guest reading through the browser's translate got 'Will' or 'Grace' as ordinary words; translate="no" keeps them.
// W94: each name or title is its own <bdi>: a Hebrew or Arabic one reads in its own direction and no longer reorders the words, numbers and names next to it.
const asis = t => el('span', { translate: false }, [t].flat().flatMap((x, i) => [i ? ', ' : null, el('bdi', {}, x)]));
// The same for copied text (chat, email): invisible isolate marks, only when the words need them.
const iso = t => /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(t) ? '\u2068' + t + '\u2069' : t;
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

// ---------- time zone helpers & picker ----------
const zname = id => (window.ZNAME || {})[id] || id.split('/').pop().replace(/_/g, ' ');
const ZINFO = {}; GEO.zones.forEach(([id, lat, lon, country]) => ZINFO[id] = { id, lat, lon, country, city: zname(id) });
if (!ZINFO[MY_TZ]) { const o = { id: MY_TZ, lat: 0, lon: 0, country: '', city: zname(MY_TZ) }; ZINFO[MY_TZ] = o; GEO.zones.push([MY_TZ, 0, 0, '']); }
// A guest typed as another city of a zone ('mumbai' → Asia/Kolkata) keeps that name in labels (cities.js, shared with the clock).
const NICK = {};
const nickOf = (id, q) => cityHit(id, q);
const setNick = (id, q) => { const n = nickOf(id, q); if (n) NICK[id] = n; else delete NICK[id]; };
// W131: the typed name was lost on a reload ('Boston' became 'New York' in the invite email) and leaked into the next poll. This browser's city lists keep it as 'zone|name'; each view starts with no names.
const zkeep = z => NICK[z] ? z + '|' + NICK[z] : z, noNicks = () => { for (const z in NICK) delete NICK[z]; };
const zread = k => { let l = []; try { l = JSON.parse(LS.getItem(k)); } catch {} return (Array.isArray(l) ? l : []).filter(x => typeof x === 'string').map(x => { const [z, n] = x.split('|'); return [z, n && cityHit(z, n) === n ? n : '']; }); };
function zlabel(id) { const z = ZINFO[id] || { city: id }; return NICK[id] || z.city; }
// Short grid tag per guest city: multi-word cities use initials (New York → NY, not 'NEW' which reads like a badge); dupes fall back to 4 letters.
function ztag(id, all) { const f = c => { const w = c.split(/[\s\-]+/).filter(x => /^\p{L}/u.test(x)); return (w.length > 1 ? w.map(x => x[0]).join('').slice(0, 3) : c.slice(0, 3)).toUpperCase(); };
  const c = zlabel(id), a = f(c); return all && all.some(o => o !== id && f(zlabel(o)) === a) ? c.replace(/\s/g, '').slice(0, 4).toUpperCase() : a; }
// en-US gives 'GMT+9' for most non-US zones; try English locales that know the local name, then a small fixed map (applied only while the offset still matches).
const ZFIX = { 'Europe/London': ['GMT+1', 'BST'], 'Asia/Seoul': ['GMT+9', 'KST'], 'Asia/Tokyo': ['GMT+9', 'JST'], 'Asia/Singapore': ['GMT+8', 'SGT'], 'Asia/Hong_Kong': ['GMT+8', 'HKT'], 'Asia/Manila': ['GMT+8', 'PHT'], 'Asia/Jakarta': ['GMT+7', 'WIB'], 'Asia/Bangkok': ['GMT+7', 'ICT'], 'Asia/Ho_Chi_Minh': ['GMT+7', 'ICT'], 'Asia/Karachi': ['GMT+5', 'PKT'], 'Europe/Moscow': ['GMT+3', 'MSK'], 'Africa/Lagos': ['GMT+1', 'WAT'], 'Africa/Nairobi': ['GMT+3', 'EAT'], 'America/Sao_Paulo': ['GMT-3', 'BRT'] };
function zabbr1(loc, id, when) { const p = new Intl.DateTimeFormat(loc, { timeZone: id, timeZoneName: 'short' }).formatToParts(when).find(x => x.type === 'timeZoneName'); return p ? p.value : ''; }
function zabbr(id, when = new Date()) { try { let a = zabbr1('en-US', id, when); for (const loc of ['en-GB', 'en-AU', 'en-IN']) { if (!/^GMT[+-]/.test(a)) break; const b = zabbr1(loc, id, when); if (b && !/^GMT/.test(b)) a = b; } const f = ZFIX[id]; if (f && a === f[0]) a = f[1]; return a === 'GMT+0' ? 'GMT' : a; } catch { return ''; } }
function zoff(id) { const m = TZ.offsetMin(Date.now(), id); const s = m < 0 ? '−' : '+', a = Math.abs(m); return 'UTC' + s + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''); }
// 'GMT+5:30'-style names only repeat the UTC offset; show them as '' (picker). Voter labels use the zone's own name on that date (KST), else '<City> time'.
function zabbr2(id) { const a = zabbr(id); return /^GMT[+-]/.test(a) ? '' : a; }
function zfmt(iso, id) { const f = zfull(iso, id); return twice(iso, id) ? f : f.replace(/ GMT[+-][\d:]+$/, () => ' ' + zlabel(id) + ' time'); }
// W84: on the night the clocks go back an hour happens twice (New York, 7 Nov 2027: 1 AM EDT, then 1 AM EST). Only those starts carry the zone name where a time stands alone.
const TWICE = {};
function twice(iso, id) { return TWICE[iso + id] ??= (() => { const t = Date.parse(iso), o = k => TZ.offsetMin(t + k * 6e4, id); if (o(-120) === o(120)) return false; const n = o(0); return [60, -60, 30, -30].some(k => o(k) - n === -k); })(); }
function zsfx(iso, id) { const f = zfull(iso, id), a = TZ.fmtTime(iso, id), i = f.indexOf(a); return i < 0 ? '' : f.slice(i + a.length); }
function ztime(iso, id) { return TZ.fmtTime(iso, id) + (twice(iso, id) ? zsfx(iso, id) : ''); }
// 12-21 W6: one-tap card showed only the start ('12:00 AM PST') → add the end ('12:00 AM–1:00 AM PST') so a guest sees the whole block before one tap. Clock change inside the meeting: both ends carry their zone name.
function zfmtSpan(iso, id, min) { return addEnd(zfmt(iso, id), iso, id, min || 60); }
function addEnd(f, iso, id, min) { const e = new Date(Date.parse(iso) + min * 60000).toISOString(), a = TZ.fmtTime(iso, id), b = TZ.fmtTime(e, id), i = f.indexOf(a), na = zsfx(iso, id), nb = zsfx(e, id); return i < 0 ? f : na !== nb ? f.slice(0, i) + a + na + '–' + b + nb : f.replace(a, a + '–' + b); }
// W171: the final time of a meeting longer than an hour also shows when it ends, in every city: '11:00 PM–2:00 AM GMT'.
const longEnd = (f, iso, id, min) => min > 60 ? addEnd(f, iso, id, min) : f;
// Local zone name on the meeting's own date (KST, IST, CEST); 'GMT+8' stays only where no clear name exists.
function zfull(iso, id) { return TZ.fmtFull(iso, id).replace(/ GMT[+-][\d:]+$/, m => ' ' + (zabbr(id, new Date(iso)) || m.trim())); }
const t24 = s => (window.T24 || String)(s); // W98: 24-hour browsers, see cities.js
function znow(id) { return t24(new Intl.DateTimeFormat('en-US', { timeZone: id, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date())); }
// Most-used zones first: ties in search and map bands go to the city people most likely mean ('sao' → São Paulo, not São Tomé).
const ZPOP = ['America/Los_Angeles','America/New_York','America/Chicago','America/Denver','Europe/London','Europe/Paris','Europe/Berlin','Asia/Kolkata','Asia/Tokyo','Asia/Seoul','Asia/Shanghai','Asia/Singapore','Asia/Dubai','Australia/Sydney','Pacific/Auckland','America/Sao_Paulo','America/Toronto','America/Mexico_City','Africa/Johannesburg','Africa/Cairo','Africa/Lagos','Europe/Moscow','Asia/Karachi','Asia/Dhaka','Asia/Bangkok','Asia/Jakarta','Asia/Manila','Asia/Hong_Kong','Pacific/Honolulu','America/Anchorage','America/Phoenix','America/Halifax','America/Vancouver','America/Bogota','America/Lima','America/Argentina/Buenos_Aires','Europe/Madrid','Europe/Rome','Europe/Istanbul','Asia/Tehran','Asia/Kathmandu','Australia/Perth','Australia/Brisbane','Atlantic/Reykjavik','UTC'];
const zrank = id => { const i = ZPOP.indexOf(id); return i < 0 ? 999 : i; };
let ZROWS; // matching rules live in cities.js, shared with the clock
function zsearch(q) {
  ZROWS = ZROWS || GEO.zones.map(z => z[0]).sort((a, b) => zrank(a) - zrank(b) || a.localeCompare(b)).map(id => [id, ZINFO[id].city, ZINFO[id].country, zabbr(id), TZ.offsetMin(Date.now(), id)]);
  return cityFind(ZROWS, q).slice(0, 8).map(x => x[1]);
}
const NOCITY = 'No city found — try a big nearby city or a zone like CET, IST, UTC+3';
function tzPicker(value, onChange) {
  const root = el('div'); let open = false, cur = value;
  const btn = el('button', { type: 'button', class: 'tzbtn', onclick: () => { open = !open; draw(); if (open) setTimeout(() => root.querySelector('input')?.focus(), 30); } });
  const panel = el('div'), hidden = el('p', { class: 'hint tzhid' }, 'Not your time zone? Some privacy settings hide it and show ' + zlabel(MY_TZ) + ' instead. Tap Change to pick yours.');
  function pick(id, keep, q) { cur = id; if (q !== undefined) setNick(id, q); if (!keep) open = false; const had = root.contains(document.activeElement); const say = onChange(id); held(root, draw); if (had && (!open || !btn.isConnected)) (btn.isConnected ? btn : document.querySelector('.tzbtn'))?.focus(); toast('Time zone: ' + zlabel(id) + (say || '')); }
  function draw() {
    btn.replaceChildren(el('span', {}, '🌍 ', el('b', {}, zlabel(cur)), cur === MY_TZ ? el('span', { class: 'badge' }, 'auto', el('span', { class: 'bl' }, '-detected')) : '', el('small', {}, [zabbr2(cur), zoff(cur), znow(cur)].filter(Boolean).join(' · '))), el('span', { class: 'chev', 'aria-hidden': 'true' }, open ? 'Close ▲' : 'Change ▼'));
    btn.setAttribute('aria-expanded', open); hidden.hidden = open || !MASKED || cur !== MY_TZ;
    panel.replaceChildren(); if (!open) return;
    const input = el('input', { type: 'text', placeholder: 'Search city, country or abbreviation (Seoul, KST, India, Pacific…)', autocomplete: 'off', 'aria-label': 'Search time zones', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'zres' });
    const list = el('ul', { class: 'results', id: 'zres', role: 'listbox' }); let hl = 0, res = [];
    const mark = () => { [...list.children].forEach((c, i) => { c.classList.toggle('hl', i === hl && !!res.length); if (res.length) c.setAttribute('aria-selected', i === hl); }); input.setAttribute('aria-expanded', !!res.length); res.length ? input.setAttribute('aria-activedescendant', 'zopt' + hl) : input.removeAttribute('aria-activedescendant'); };
    const mine = el('button', { type: 'button', class: 'sec', onclick: () => pick(MY_TZ) }, 'Use my device time zone (' + zlabel(MY_TZ) + ')');
    const showRes = () => { res = zsearch(input.value); hl = 0; list.replaceChildren(...res.map((id, i) => el('li', { id: 'zopt' + i, role: 'option', onclick: () => pick(id, false, input.value) }, el('span', {}, el('b', {}, nickOf(id, input.value) || ZINFO[id].city), ' ', el('small', {}, (nickOf(id, input.value) ? ZINFO[id].city + ' time · ' : '') + ZINFO[id].country)), el('small', {}, [zabbr2(id), zoff(id)].filter(Boolean).join(' · '))))); if (!res.length && input.value.trim()) list.replaceChildren(el('li', { class: 'nomatch', 'aria-live': 'polite' }, NOCITY)); list.style.display = list.children.length ? '' : 'none'; mark(); };
    input.addEventListener('input', showRes);
    input.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hl = (hl + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % Math.max(res.length, 1); mark(); list.children[hl]?.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && res[hl]) { e.preventDefault(); pick(res[hl], false, input.value); } else if (e.key === 'Escape') { open = false; draw(); btn.focus(); } });
    list.style.display = 'none';
    panel.append(el('div', { class: 'tzpanel' }, input, list, el('p', { class: 'hint' }, 'Tap a column on the map — each column is one time zone (green dot = your device) — then tap a city. Or use the ◀ ▶ buttons.'), zoneMap(cur, id => pick(id, true)), el('p', {}, mine)));
  }
  root.append(btn, hidden, panel); draw(); return root;
}
// W126: the land outline is decoration and the map stays closed for most people, so land.js is fetched when a map first opens. If it cannot load, the columns work without it and the next opening tries again.
let landJs;
function landIn(path) {
  landJs ||= new Promise(ok => { const s = el('script', { src: 'land.js' }); s.onload = ok; s.onerror = () => { landJs = null; s.remove(); }; document.head.append(s); });
  landJs.then(() => path.setAttribute('d', window.LAND));
}
function zoneMap(selected, pick) {
  // Time zones run in vertical bands: tap or drag along the x-axis to move through them.
  const now = Date.now(); const NB = 27, MINO = -12;
  const POP = ZPOP;
  const rank = zrank;
  const bands = Array.from({ length: NB }, () => []);
  for (const [id] of GEO.zones) { const off = TZ.offsetMin(now, id) / 60; const bi = Math.floor(off) - MINO; if (bi >= 0 && bi < NB) bands[bi].push({ id, off }); }
  bands.forEach(b => b.sort((x, y) => rank(x.id) - rank(y.id) || x.id.localeCompare(y.id)));
  const bandOf = id => Math.floor(TZ.offsetMin(now, id) / 60) - MINO;
  let cur = selected, hov = -1;
  const wrap = el('div'); const map = el('div', { class: 'zmap' });
  const svg = svgEl('svg', { viewBox: '-7.5 -1 405 144', role: 'img', 'aria-label': 'World map with time zone bands' });
  for (let i = 0; i <= 24; i++) svg.append(svgEl('line', { x1: i * 15, x2: i * 15, y1: 0, y2: 142, class: 'grid' }));
  const land = svgEl('path', { class: 'land' }); svg.append(land); landIn(land);
  const bandsEl = el('div', { class: 'bands', role: 'listbox', 'aria-label': 'Time zone bands' });
  const myBand = bandOf(MY_TZ);
  const btns = bands.map((b, i) => { const o = i + MINO; const t = t24(new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', hour12: true }).format(new Date(now + o * 3600000))).replace(':00', '').replace(' ', '').replace('AM', 'a').replace('PM', 'p');
    return el('button', { type: 'button', class: 'band' + (i === myBand ? ' me' : ''), role: 'option', 'aria-label': 'UTC' + (o < 0 ? '−' : '+') + Math.abs(o) + (b[0] ? ', for example ' + zlabel(b[0].id) : ''), onclick: () => choose(i) }, el('span', { class: 't' }, t), el('span', { class: 'o' }, (o < 0 ? '−' : o > 0 ? '+' : '') + Math.abs(o))); });
  btns.forEach(b => bandsEl.append(b)); map.append(svg, bandsEl);
  const info = el('div', { class: 'zinfo' }), chips = el('div', { class: 'chipsrow' });
  function bandAt(e) { const r = bandsEl.getBoundingClientRect(); return Math.min(NB - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * NB))); }
  // The zone is set when the finger or mouse lets go, never half-way: setting it redraws the map and would end the drag. pointercancel = the page scrolled, so nothing was chosen.
  let down = null, dragged = false;
  const paintSel = i => btns.forEach((b, j) => b.classList.toggle('sel', j === i));
  bandsEl.addEventListener('pointerdown', e => { if (!e.isPrimary) return; down = { x: e.clientX, y: e.clientY }; dragged = false; bandsEl.setPointerCapture(e.pointerId); });
  bandsEl.addEventListener('pointermove', e => { if (!e.isPrimary) return; const i = bandAt(e); if (down) { if (dragged || Math.abs(e.clientX - down.x) > 8) { dragged = true; choose(i, true); } } else if (i !== hov) { hov = i; paintHover(); } });
  bandsEl.addEventListener('pointerup', e => { if (!e.isPrimary || !down) return; const slid = !dragged && Math.abs(e.clientY - down.y) > 20; down = null; if (dragged) { if (cur !== selected) pick(cur); } else if (!slid) choose(bandAt(e)); });
  bandsEl.addEventListener('pointercancel', e => { if (!e.isPrimary || !down) return; down = null; dragged = false; cur = selected; hov = -1; paintSel(bandOf(cur)); drawChips(); paintHover(); });
  bandsEl.addEventListener('pointerleave', () => { hov = -1; paintHover(); });
  const step = d => { let i = bandOf(cur) + d; while (i >= 0 && i < NB && !bands[i].length) i += d; if (i >= 0 && i < NB) choose(i, false); else toast(d > 0 ? 'This is the last zone. Press ◀ to go back' : 'This is the first zone. Press ▶ to go on'); };
  function paintHover() { btns.forEach((b, i) => b.classList.toggle('hov', i === hov && i !== bandOf(cur))); drawInfo(hov >= 0 ? hov : bandOf(cur)); }
  function drawInfo(i) { const o = i + MINO, b = bands[i]; const t = t24(new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(now + o * 3600000)));
    info.replaceChildren(el('span', {}, el('b', {}, 'UTC' + (o < 0 ? '−' : '+') + Math.abs(o)), ' · it is ', el('b', {}, t), ' there'), el('span', { class: 'hint' }, b.slice(0, 3).map(x => zlabel(x.id)).join(', ') || 'No major cities')); }
  function drawChips() { const i = bandOf(cur); chips.replaceChildren(...bands[i].slice(0, 14).map(x => { const f = x.off % 1 ? ' (UTC' + (x.off < 0 ? '−' : '+') + Math.floor(Math.abs(x.off)) + ':' + String(Math.round(Math.abs(x.off) % 1 * 60)).padStart(2, '0') + ')' : ''; return el('button', { type: 'button', class: 'chipb' + (x.id === cur ? ' on' : ''), onclick: () => { cur = x.id; pick(x.id); } }, zlabel(x.id) + f); })); }
  function choose(i, quiet) { const b = bands[i]; if (!b.length) { hov = i; paintHover(); return; } const keep = b.find(x => x.id === cur); cur = keep ? keep.id : b[0].id; paintSel(i); drawChips(); drawInfo(i); if (!keep && !quiet) pick(cur); }
  btns[bandOf(cur)]?.classList.add('sel'); drawChips(); drawInfo(bandOf(cur));
  const nav = el('div', { class: 'chipsrow' }, el('button', { type: 'button', class: 'sec', onclick: () => step(-1) }, '◀ Earlier zone'), el('button', { type: 'button', class: 'sec', onclick: () => step(1) }, 'Later zone ▶'));
  wrap.append(map, nav, info, chips); return wrap;
}

// ---------- calendar ----------
// 12-20 P1: 'today'/'past' follow the organizer's chosen time zone (tzOf), not the browser date — an LA browser choosing Seoul at 11 PM Sat must see Sat as past.
// 12-23 W43: both time grids listened to pointer events only, so Space, Enter and a screen reader's click could not mark a time.
// A click that follows a pointer press was already handled there; any other click flips the cell.
// Touch: a tap flips the cell however long the finger rests, also when it slips a little inside the cell. A scroll never does: the browser then sends pointercancel. Mouse and pen paint instead.
// W68: the right edge of a day strip fades only over the day it cuts, as wide as what shows of it (max 12%): a whole day is never dimmed.
function rfade(box, cols) { const R = box.getBoundingClientRect().right, c = [...cols].map(x => x.getBoundingClientRect()).find(b => b.left < R && b.right > R + 4); box.style.setProperty('--cutr', (c ? Math.min(R - c.left, box.clientWidth * .12) : 0) + 'px'); }
// W104: ‹ › beside the 'N more days' line move a strip of days by the whole days in view. Swiping needs a finger, and a mouse drag marks times, so a plain mouse had no way to the later days.
// cols() = the day headers, lead() = width of a fixed first column. aria-disabled, not disabled: a disabled button would drop the keyboard focus at the last day.
function dayPager(box, hint, cols, lead) {
  const go = d => { const c = cols(), r0 = c[0].getBoundingClientRect(), step = c[1].getBoundingClientRect().left - r0.left, n = Math.max(1, Math.floor((box.clientWidth - lead() + step - r0.width + 1) / step)), at = box.scrollLeft / step;
    box.scrollTo({ left: Math.max(0, (d > 0 ? Math.floor(at + .02) + n : Math.ceil(at - .02) - n) * step), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const btn = (d, t, l) => el('button', { type: 'button', class: 'chipb pg', 'aria-label': l, onclick: e => { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') go(d); } }, t);
  const a = btn(-1, '‹', 'Earlier days'), z = btn(1, '›', 'Later days'), row = el('div', { class: 'pgrow nohint' }, hint, a, z);
  row.upd = (over, more, hid, lost) => { row.classList.toggle('nohint', !over); const touch = matchMedia('(hover:none)').matches, w = touch ? 'swipe' : 'scroll'; a.setAttribute('aria-disabled', !(box.scrollLeft > 4)); z.setAttribute('aria-disabled', !more); const n = hid + lost, t = !more ? '← ' + (touch ? 'Swipe' : 'Scroll') + ' back for earlier days' : (n ? n + ' more day' + (n > 1 ? 's' : '') : 'More days') + (lost ? ': ' + w + ' left or right' : ': ' + w + ' or ' + (touch ? 'tap' : 'click') + ' ›'); if (over && hint.textContent !== t) hint.textContent = t; };
  return row;
}
function taps(grid, sel, flip) { let tp = null; const at = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(sel);
  grid.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; const b = e.target.closest(sel); tp = b && e.isPrimary ? { b, x: e.clientX, y: e.clientY } : null; });
  grid.addEventListener('pointerup', e => { const o = tp; tp = null; if (o && e.pointerType === 'touch' && Math.hypot(e.clientX - o.x, e.clientY - o.y) < 20 && at(e) === o.b) flip(o.b); });
  grid.addEventListener('pointercancel', () => { tp = null; }); }
function keyClicks(grid, sel, flip) { let pt = -1e9; for (const ev of ['pointerdown', 'pointerup']) grid.addEventListener(ev, e => { pt = e.timeStamp; }, true);
  grid.addEventListener('click', e => { e.preventDefault(); const b = e.target.closest(sel); if (b && e.timeStamp - pt > 800) flip(b); }); }
// Redrawing removes the focused button, which sent keyboard users back to the top of the page: focus the button in the same place again.
function held(root, fn) { const i = [...root.querySelectorAll('button')].indexOf(document.activeElement); fn(); if (i >= 0) root.querySelectorAll('button')[i]?.focus({ preventScroll: true }); }
// W147: why a press on the server's side failed, for text that stays on the page. `maybe` = the request may still have arrived (its reply got lost), so nothing is claimed either way.
function whyNot(e, no, maybe) { document.getElementById('toast').classList.remove('show'); return (maybe ? 'We can’t tell if ' + maybe : no) + '. ' + e.message + (/[.!?]$/.test(e.message) ? '' : '.'); }
// The reason stays under the button that failed until the next press: sayAt(button) takes it away.
function sayAt(b, t) { const o = b.nextElementSibling; if (o?.matches('.whynot')) o.remove(); if (t) { const p = el('p', { class: 'newans whynot', role: 'alert' }, t); b.after(p); p.scrollIntoView({ block: 'center' }); } }
function land(sel) { const x = document.querySelector(sel); if (x) { x.tabIndex = -1; x.focus({ preventScroll: true }); } }

function calendar(dates, onChange, tzOf) {
  const zkey = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: (tzOf && tzOf()) || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); } };
  const root = el('div'); const tk0 = zkey(); let y = +tk0.slice(0, 4), m = +tk0.slice(5, 7) - 1;
  const key = (yy, mm, dd) => yy + '-' + String(mm + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
  const draw = () => held(root, draw0);
  // W152: in the last days of a month the days filled in for you fall in two months and the calendar shows one: name the picked days in the other.
  const away = tk => { const c = {}, here = key(y, m, 1).slice(0, 7); [...dates].sort().forEach(k => { const g = k.slice(0, 7); if (k >= tk && g !== here) c[g] = (c[g] || 0) + 1; });
    return Object.keys(c).map(g => { const yy = +g.slice(0, 4), mm = +g.slice(5) - 1; return el('button', { type: 'button', class: 'chipb calmore', onclick: () => { y = yy; m = mm; draw(); root.querySelector('.calmore')?.focus({ preventScroll: true }); } }, '+ ' + c[g] + ' more picked in ' + new Date(yy, mm, 1).toLocaleString('en-US', { month: 'long' })); }); };
  function draw0() {
    const tk = zkey();
    const first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
    const grid = el('div', { class: 'cal' }, ...['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => el('div', { class: 'dow' }, d)), ...Array(first).fill(0).map(() => el('div')));
    for (let d = 1; d <= n; d++) { const k = key(y, m, d); const b = el('button', { type: 'button', class: (dates.has(k) ? 'sel ' : '') + (k < tk ? 'past ' : '') + (k === tk ? 'today' : ''), 'aria-pressed': dates.has(k), ...(k < tk && !dates.has(k) ? { disabled: true, title: 'Already over in your time zone' } : {}), onclick: () => { dates.has(k) ? dates.delete(k) : dates.add(k); onChange(); draw(); } }, String(d)); grid.append(b); }
    root.replaceChildren(el('div', { class: 'calhead' }, el('button', { type: 'button', class: 'sec', 'aria-label': 'Previous month', onclick: () => { m--; if (m < 0) { m = 11; y--; } draw(); } }, '‹'), el('b', {}, new Date(y, m, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })), el('button', { type: 'button', class: 'sec', 'aria-label': 'Next month', onclick: () => { m++; if (m > 11) { m = 0; y++; } draw(); } }, '›')), grid, ...away(tk));
  }
  // Quick picks jump the calendar to the month holding most picked days.
  root.show = () => { const c = {}; [...dates].forEach(k => c[k.slice(0, 7)] = (c[k.slice(0, 7)] || 0) + 1); const best = Object.keys(c).sort((p, q) => c[q] - c[p] || (p < q ? -1 : 1))[0]; if (best) { y = +best.slice(0, 4); m = +best.slice(5, 7) - 1; } draw(); };
  draw(); root.redraw = draw; return root;
}

// ---------- create view ----------
const _fmt = {}; function localMin(ms, tz) { const f = _fmt[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }); const p = f.formatToParts(new Date(ms)); const h = +p.find(x => x.type === 'hour').value % 24, m = +p.find(x => x.type === 'minute').value; return h * 60 + m; }
// 2 = comfortable (8am–9pm), 1 = early/late (7–8am, 9–10:30pm), 0 = night
function fitOf(ms, tz) { const m = localMin(ms, tz); return (m >= 480 && m < 1260) ? 2 : ((m >= 420 && m < 480) || (m >= 1260 && m < 1350)) ? 1 : 0; }
// W172: a meeting over an hour is judged by all of it: 8 PM–11 PM ends in the night although it starts in daytime. An hour or less: the start alone, as before.
const atNight = (iso, z, min) => { const t = Date.parse(iso); for (let k = 0; k < (min > 60 ? min : 1); k += 15) if (!fitOf(t + k * 6e4, z)) return true; return false; };
const nightTxt = (iso, z, min) => !atNight(iso, z, min) ? '' : atNight(iso, z, 0) ? 'night for you' : 'runs into your night';
const FITNAME = ['night', 'early/late', 'comfortable'];
const durFmt = m => (m >= 60 ? Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min');
let keepDraft = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) keepDraft?.(); }); addEventListener('pagehide', () => keepDraft?.());
// UK/AU/NZ move weekend holidays to the next Mon/Tue; only when such a guest is in the poll. Not Ireland (its law does not).
const SUBZ = /^(Europe\/London$|Australia\/|Pacific\/Auckland$)/;
const subDays = y => { const wd = (m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay(), f = (m, d) => y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'), o = [];
  const pair = (m, a, w) => { if (w === 6) o.push(f(m, a + 2), f(m, a + 3)); else if (w === 0) o.push(f(m, a + 2)); else if (w === 5) o.push(f(m, a + 3)); };
  pair(12, 25, wd(12, 25)); const j = wd(1, 1); if (j === 6) o.push(f(1, 3)); else if (j === 0) o.push(f(1, 2)); return o; };
// 12-15c QA: NZ also keeps Jan 2 (Day after New Year's Day), Mondayised: 2027 Jan 2 Sat → Mon Jan 4 off in Auckland only.
const nzDays = y => { const j = new Date(Date.UTC(y, 0, 1)).getUTCDay(), f = d => y + '-01-0' + d; return j >= 1 && j <= 4 ? [f(2)] : j === 5 ? [f(4)] : j === 6 ? [f(4)] : [f(3)]; };
// One-country days that break cross-zone meetings; only named when such a guest is in the poll. Yearly rules cover Jan–Feb;
// N[year] lists the rest (12-22 W14: gov.uk, Japan Cabinet Office, nsw.gov.au, Korean 2027 almanac). US Columbus/Veterans Day left out: most companies work.
const natDays = y => { const f = (m, d) => y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'), wd = (m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const mon = (m, n) => 1 + (8 - wd(m, 1)) % 7 + 7 * (n - 1), mz = (m, d) => { const w = wd(m, d); return f(m, w === 6 ? d + 2 : w === 0 ? d + 1 : d); }, js = d => f(2, wd(2, d) ? d : d + 1);
  const N = { 2027: { us: '0531 0618 0705 0906 1125 1126', ca: '0326 0524 0701 0906 1011', uk: '0326 0329 0503 0531 0830', jp: '0322 0429 0503 0504 0505 0719 0811 0920 0923 1011 1103 1123',
    kr: '0208 0209 0301 0503 0505 0513 0719 0816 0914 0915 0916 1004 1011 1227', au: '0326 0329', syd: '0426 1004', kb: '0614', nz: '0326 0329 0426 0607 0625 1025', gf: '0326', em: '0329' } }[y] || {};
  return [[f(1, mon(1, 2)), 'jp'], [f(1, mon(1, 3)), 'us'], [mz(1, 26), 'au'], [mz(2, 6), 'nz'], [js(11), 'jp'], [f(2, mon(2, 3)), 'us'], [f(2, mon(2, 3)), 'ca'], [js(23), 'jp'],
    ...Object.keys(N).flatMap(c => N[c].split(' ').map(k => [y + '-' + k.slice(0, 2) + '-' + k.slice(2), c]))]; };
const NATZ = { us: /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/.*)|Pacific\/Honolulu)$/, ca: /^America\/(Toronto|Edmonton|Vancouver|Regina|Winnipeg|Halifax)$/, jp: /^Asia\/Tokyo$/, au: /^Australia\//, nz: /^Pacific\/Auckland$/,
  uk: /^Europe\/London$/, kr: /^Asia\/Seoul$/, syd: /^Australia\/Sydney$/, kb: /^Australia\/(Sydney|Melbourne)$/, gf: /^Europe\/(Berlin|Zurich|Stockholm|Copenhagen|Oslo)$/, em: /^Europe\/(Dublin|Paris|Berlin|Zurich|Stockholm|Copenhagen|Oslo|Amsterdam|Brussels|Rome|Vienna|Warsaw)$/ };
// Is this date (on the guest's own calendar) a day off there, whichever list it comes from? Dec 25 and Jan 1 count where they are public holidays (Japan works on Dec 25).
const offMemo = {}, isOff = (z, d) => offMemo[z + d] ??= (() => { const y = +d.slice(0, 4), md = d.slice(5), has = r => NATZ[r].test(z);
  return (subDays(y).includes(d) && SUBZ.test(z)) || (nzDays(y).includes(d) && z === 'Pacific/Auckland') || natDays(y).some(x => x[0] === d && has(x[1])) || (md === '01-01' || md === '12-25' && !has('jp')) && Object.keys(NATZ).some(has); })();
// W202: links to a ready poll are also written by hand and by AI assistants, and a small slip lost the guests without a word: ?g= before the #, '&amp;', 'A,B', a city name, small letters, a glued full stop.
// Rewrites the address to the normal form once (zone ids, other city names as &k=); a normal link is not touched. Returns how many places could not be read. A bare UTC offset is no place: it would name a city nobody chose.
function fixLink() {
  const all = (location.search + location.hash).replace(/&amp;/gi, '&').replace(/%23/g, '#'), q = new URLSearchParams(all.replace(/^[?#/]+/, '').replace(/[?#][?#/]*/g, '&')), g = q.getAll('g'), ok = z => ZINFO[CANON[z] || z];
  if (!g.length || g.every(ok) && /^#\/?\?/.test(location.hash) && new URLSearchParams(location.hash.split('?')[1]).getAll('g').length === g.length) return 0;
  const zones = [], names = q.getAll('k'); let bad = 0;
  const read = t => { t = t.replace(/^[\s<[("'`*]+|[\s.,;:!?)\]>"'`*]+$/g, ''); if (ok(t)) return CANON[t] || t; if (!/\p{L}/u.test(t) || /^(utc|gmt)\W*\d/i.test(t)) return '';
    if (t.includes('/')) try { const z = new Intl.DateTimeFormat('en', { timeZone: t.replace(/\s+/g, '_') }).resolvedOptions().timeZone; if (ok(z)) return CANON[z] || z; } catch {}
    const c = t.split('/').pop().replace(/_/g, ' '); zsearch(''); const f = cityFind(ZROWS, c)[0]; if (!f || f[0] >= 3) return ''; const n = cityHit(f[1], c); if (n) names.push(n); return f[1]; };
  g.forEach(t => { const z = /\/.*[,;|]|[,;|].*\//.test(t) ? '' : read(t); (z ? [z] : t.split(/[,;|]/).map(read)).forEach(z => z ? zones.push(z) : bad++); });
  const u = new URLSearchParams(); q.forEach((v, k) => { if (!/^(g|k|ref|tz|utm_.*)$/.test(k)) u.append(k, v); }); const o = q.get('tz') && read(q.get('tz')); if (o) u.append('tz', o);
  new Set(zones).forEach(z => u.append('g', z)); new Set(names).forEach(n => u.append('k', n)); const ref = (q.get('ref') || '').match(/^[a-z]*/i)[0];
  history.replaceState(null, '', location.pathname + (ref ? '?ref=' + ref : '') + '#/?' + String(u).replace(/%2F/g, '/')); return bad;
}
function viewHome() {
  noNicks(); let bad = 0; try { bad = fixLink(); } catch {}
  const st = { tz: MY_TZ, dates: new Set(), guests: [], avail: new Set(), touched: false, step: 60, dur: 60, allHours: false }; let again = '', fixes = '', wish = '', wishMs = 0, daily = false, near = '', from = '', once = rid(20), sent = false; // W141: `once` = random key of this form; a second try of the same form gets the same poll
  try { // deep link from /meet/time/ pages: #/?tz=Asia/Seoul&g=America/Los_Angeles
    const pq = new URLSearchParams((location.hash.split('?')[1] || '')); const okz = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return /^[A-Za-z_]+(\/[A-Za-z_+\-0-9]+){0,2}$/.test(z); } catch { return false; } };
    const tzp = pq.get('tz'); if (tzp && okz(tzp)) st.tz = CANON[tzp] || tzp;
    st.guests = pq.getAll('g').filter(z => okz(z)).map(z => CANON[z] || z).filter((z, i, a) => z !== st.tz && a.indexOf(z) === i).slice(0, 9);
    // Pair pages link '?tz=A&g=B': a visitor who lives in B organizes from B (A becomes the guest), never a guest of themselves.
    const me = CANON[MY_TZ] || MY_TZ; if (!pq.get('d') && st.guests.includes(me)) { st.guests = [st.tz, ...st.guests.filter(z => z !== me)]; st.tz = me; }
    // W197: a visitor who lives in neither city of a pair page was put on the first city's clock. They organize from their own; both cities are guests, except one on the visitor's own clock.
    const pair = /[?&]ref=pair\b/.test(location.search) && tzp && !pq.get('d') && !MASKED && st.tz !== me && st.guests.length === 1; if (pair) { st.guests.unshift(st.tz); st.tz = me; }
    // W195: a guide's button carries one stand-in city per region ('US + Europe' = New York + London). The one for the visitor's own region (same continent, at most 4 hours away) is no guest of theirs.
    const land = z => z.split('/')[0].replace('Pacific', 'Australia'), min = z => TZ.offsetMin(Date.now(), z); if ((pair || /[?&]ref=guide\b/.test(location.search) && !tzp) && st.guests.length > 1) { near = st.guests.find(z => land(z) === land(me) && Math.abs(min(z) - min(me)) <= (pair ? 0 : 240)) || ''; st.guests = st.guests.filter(z => z !== near); }
    // W37: 'Make a new poll' from a poll brings its name and length along (againLink in viewPoll).
    const d = +pq.get('d'); if (d >= 15 && d <= 240 && d % 15 === 0) st.dur = d; if (pq.get('s') === '30') st.step = 30; again = tidy(pq.get('t'), 120); from = pq.get('from') || '';
    // W167: a day picked in a converter comes along as a moment (UTC minutes), read as the organizer's own date.
    const on = pq.get('on') * 6e4; daily = pq.get('h') === '2'; if (on > (daily ? Date.now() - 366 * 864e5 : Date.now()) && on < Date.now() + 366 * 864e5) { if (!daily) wish = TZ.dateKey(new Date(on).toISOString(), st.tz); if (pq.get('h')) { wishMs = on; if (localMin(on, st.tz) % 60 === 30) st.step = 30; } } // W191: &h=1 = the time of day was chosen too, so that hour is marked (autoFill). W198: &h=2 = only the time was chosen: the usual days stay and the hour is marked on each (the moment itself may be over)
    pq.getAll('k').forEach(c => { const z = [st.tz, ...st.guests, near].find(z => z && c && cityHit(z, c) === c); if (z) NICK[z] = c; }); // W16: clock's typed names ('Barcelona' on Europe/Madrid)
  } catch {}
  // W69: a phone drops a tab in the background, and a reload threw the half-made poll away. The unfinished form is kept in this tab only (sessionStorage) and comes back on the same address.
  const at = 'draft:' + location.hash.replace(/^#\/?$/, ''), dropDraft = () => { try { sessionStorage.removeItem(at); } catch {} }, snap = () => JSON.stringify({ once, fix: fixes, tz: st.tz, guests: st.guests, step: st.step, dur: st.dur, allHours: st.allHours, touched: st.touched, dates: [...st.dates].sort(), avail: st.touched ? [...st.avail].sort() : [], title: title.value, nick: [st.tz, ...st.guests].map(z => [z, NICK[z] || '']) });
  let back = null; try { const d = JSON.parse(sessionStorage.getItem(at)); if (d && ZINFO[d.tz] && d.guests.every(z => ZINFO[z])) {
    const today = TZ.dateKey(new Date().toISOString(), d.tz), on = d.dates.filter(x => x >= today), av = d.avail.filter(k => on.includes(k.split('|')[0]));
    Object.assign(st, { tz: d.tz, guests: d.guests, step: d.step, dur: d.dur, allHours: d.allHours, touched: d.touched && on.length > 0, avail: new Set(av) }); again = d.title; fixes = d.fix || ''; once = d.once || once; d.nick.forEach(([z, n]) => { if (n) NICK[z] = n; else delete NICK[z]; }); back = on; } } catch {}
  const fromLink = !back && st.guests.length > 0;
  const title = el('input', { type: 'text', placeholder: 'Optional — e.g. Project kickoff', maxLength: 120, dir: 'auto', id: 'title', value: again, 'aria-label': 'Meeting name (optional)' });
  const summary = el('p', { class: 'hint' }), miss = el('p', { class: 'anote miss', role: 'status', hidden: true }), many = el('div', { class: 'anote miss many', role: 'status', hidden: true }), wknd = miss.cloneNode(), late = miss.cloneNode(), msg = el('p', { class: 'err', role: 'alert' });
  const fmtH = h => t24((Math.floor(h / 60) % 12 || 12) + (h % 60 ? ':' + String(h % 60).padStart(2, '0') : '') + (h / 60 % 24 < 12 ? ' AM' : ' PM'));
  const seg = (opts, get, set) => { const w = el('div', { class: 'seg', role: 'group' }); const paint = () => [...w.children].forEach((b, i) => { b.classList.toggle('on', opts[i][0] === get()); b.setAttribute('aria-pressed', opts[i][0] === get()); }); opts.forEach(([v, t]) => w.append(el('button', { type: 'button', onclick: () => { set(v); paint(); refresh(true); } }, t))); paint(); return w; };
  const dur = (() => { const val = el('output', { class: 'stval', 'aria-live': 'polite' }); const mk = (t, d, lab) => el('button', { type: 'button', class: 'stb', 'aria-label': lab, onclick: () => { st.dur = Math.max(15, Math.min(240, st.dur + d)); paint(); refresh(true); } }, t);
    const w = el('div', { class: 'stepper', role: 'group', 'aria-label': 'Meeting length' }, mk('−', -15, 'Shorter by 15 minutes'), val, mk('+', 15, 'Longer by 15 minutes'));
    const chips = el('div', { class: 'chipsrow' }); [30, 60, 90, 120].forEach(m => chips.append(el('button', { type: 'button', class: 'chipb', onclick: () => { st.dur = m; paint(); refresh(true); } }, durFmt(m))));
    function paint() { val.textContent = durFmt(st.dur); [...chips.children].forEach((b, i) => b.classList.toggle('on', [30, 60, 90, 120][i] === st.dur)); }
    paint(); return el('div', {}, w, chips); })();
  const stepS = seg([[60, 'Every hour'], [30, 'Every 30 min']], () => st.step, v => { if (v === st.step) return; st.step = v; gone.clear(); if (!st.touched) return;
    // 12-23 W44: hours the organizer marked were thrown away and refilled with 9a–5p. An hour becomes its two halves; two marked halves become the hour.
    const old = [...st.avail], has = new Set(old), n = v === 30 ? 0 : old.filter(k => { const [d, t] = k.split('|'); return !has.has(d + '|' + (t % 60 ? +t - 30 : +t + 30)); }).length; st.avail.clear();
    for (const k of old) { const [d, t] = k.split('|'); if (v === 30) { st.avail.add(k); st.avail.add(key(d, +t + 30)); } else if (t % 60 === 0 && has.has(key(d, +t + 30))) st.avail.add(k); }
    if (n) toast('Removed ' + n + ' half hour' + (n > 1 ? 's' : '') + '. Hourly times need a full hour.'); });
  const cal = calendar(st.dates, () => refresh(true), () => st.tz);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const setDays = list => { st.dates.clear(); list.forEach(d => st.dates.add(iso(d))); cal.show(); refresh(true); };
  const wk = (offset) => { const t = new Date(); const out = []; for (let i = 1; out.length < 5 && i < 30; i++) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i); if (d.getDay() % 6) { if (offset === 0 || d.getDay() === 1 || out.length) out.push(d); } } return out; };
  const nextWk = el('div', { class: 'chipsrow' }, el('button', { type: 'button', class: 'chipb', onclick: () => setDays(wk(0)) }, 'Next 5 weekdays'), el('button', { type: 'button', class: 'chipb', onclick: () => { const t = new Date(); const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + ((8 - t.getDay()) % 7 || 7)); setDays(Array.from({ length: 5 }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i))); } }, 'Next week (Mon–Fri)'), );
  nextWk.classList.add('dayq'); const toDays = () => nextWk.firstChild.focus({ preventScroll: true });
  const dsum = el('p', { class: 'dsum', 'aria-live': 'polite' });
  // Holiday note (12-15): 'Next week' in late Dec silently included Dec 25 → guests can't attend. Widely observed days only; one tap skips them.
  const HOL = { '12-25': 'Dec 25', '12-26': 'Dec 26', '01-01': 'Jan 1' };
  const holn = el('p', { class: 'holn', 'aria-live': 'polite' });
  // W139: Monday evening in Los Angeles is Tuesday in Tokyo. A picked day is named only when every time marked on it falls on the guest's day off, by the guest's date.
  const mDay = d => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(d + 'T12:00:00Z'));
  const gDate = (ms, g) => TZ.dateKey(new Date(ms).toISOString(), g);
  const offLab = d => { const ms = [...st.avail].filter(k => k.startsWith(d + '|')).map(k => cellMs(d, +k.split('|')[1])).filter(x => x !== null), by = {}; if (!ms.length) return '';
    st.guests.forEach(g => { const ds = ms.map(x => gDate(x, g)); if (ds.every(x => isOff(g, x))) (by[ds[0]] ||= new Set()).add(zlabel(g)); });
    const t = Object.keys(by).sort().map(x => { const cs = [...by[x]]; return (x === d ? 'day off in ' : mDay(x) + ' in ') + cs.slice(0, 2).join(', ') + (cs.length > 2 ? ' +' + (cs.length - 2) : '') + (x === d ? '' : ', a day off'); }).join('; '); return t && mDay(d) + ' (' + t + ')'; };
  const holLab = d => HOL[d.slice(5)] || offLab(d); let hs = [];
  const drawHol = () => { hs = [...st.dates].sort().filter(holLab); const key = hs.map(holLab).join(); if (holn.dataset.t === key) return; holn.dataset.t = key;
    holn.replaceChildren(...(hs.length ? [el('span', {}, (hs.some(d => /-(12-2\d|01-0\d)$/.test(d)) ? '🎄 ' : '📅 ') + hs.map(holLab).join(', ') + (hs.some(d => HOL[d.slice(5)]) ? (hs.length > 1 ? ' are holidays' : ' is a holiday') + ' for many guests.' : (hs.length > 1 ? ' are local holidays' : ' is a local holiday') + ' for some guests.')), el('button', { type: 'button', class: 'linkb', onclick: () => { hs.forEach(d => st.dates.delete(d)); cal.redraw(); refresh(true); toDays(); } }, hs.length > 1 ? 'Skip them' : 'Skip it')] : []));
    holn.hidden = !hs.length; };
  const drawDsum = () => { const ds = [...st.dates].sort(), n = ds.length; const f = d => { const x = new Date(d + 'T12:00:00Z'), g = o => new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)).format(x); return g({ weekday: 'short' }) + ' ' + g({ month: 'short', day: 'numeric' }); };
    dsum.replaceChildren(...(n ? [el('span', {}, el('b', {}, n + (n === 1 ? ' day' : ' days')), ' · ' + f(ds[0]) + (n > 1 ? ' – ' + f(ds[n - 1]) : '')), el('button', { type: 'button', class: 'linkb', 'aria-label': 'Clear all days', onclick: () => { setDays([]); toDays(); } }, 'Clear')] : [el('span', {}, 'No days picked yet — tap dates above.')])); };
  // --- guests' time zones ---
  const gbox = el('div'), gchips = el('div', { class: 'chipsrow' }), gin = el('input', { type: 'text', placeholder: 'Or type a city or zone — Seoul, KST…', autocomplete: 'off', 'aria-label': 'Add guest time zone', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'gres' }), gres = el('ul', { class: 'results', id: 'gres', role: 'listbox', style: 'display:none' }); let ghl = 0, gr = [], multi;
  const addG = (id, q) => { if (id !== st.tz && !st.guests.includes(id)) { st.guests.push(id); setNick(id, q); kept(); } else { const n = nickOf(id, q) || ZINFO[id].city, l = zlabel(id); toast(n === l ? l + (id === st.tz ? ' is your own time zone' : ' is already added') : n + ' has the same time as ' + l + ', already included'); } gin.value = ''; gres.style.display = 'none'; gr = []; gin.setAttribute('aria-expanded', 'false'); gin.removeAttribute('aria-activedescendant'); drawG(); refresh(true); };
  // W127: every column passed on the map becomes the organizer's zone for a moment, and a guest living there was dropped for good. The guest comes back with the next change.
  let off = null; function ownZone(z) { st.tz = z; const i = st.guests.indexOf(z), was = off; off = null;
    if (i >= 0) { off = [z, i, gname[z]]; st.guests.splice(i, 1); }
    if (was && was[0] !== z && !st.guests.includes(was[0])) { st.guests.splice(was[1], 0, was[0]); if (was[2]) NICK[was[0]] = was[2]; else delete NICK[was[0]]; }
    drawG(); cal.redraw(); refresh(true); return off && '. Same as a guest, so it is off your guest list'; }
  const quickBtns = [], gname = {};
  const drawG = () => { st.guests.forEach(g => gname[g] = NICK[g]); quickBtns.forEach(b => { const on = st.guests.includes(b.dataset.z); b.textContent = on ? '✓ ' + zlabel(b.dataset.z) : b.off; b.classList.toggle('added', on); b.setAttribute('aria-pressed', on); b.title = on ? 'Added — tap to remove' : 'Add'; }); gchips.replaceChildren(...st.guests.map(id => el('button', { type: 'button', class: 'chipb on', title: 'Remove', onclick: () => { const i = st.guests.indexOf(id); st.guests = st.guests.filter(x => x !== id); kept(); drawG(); refresh(true); (gchips.children[Math.min(i, st.guests.length - 1)] || quickBtns[0]).focus({ preventScroll: true }); } }, (zabbr(id) && zabbr(id) !== zlabel(id) ? zlabel(id) + ' · ' + zabbr(id) : zlabel(id)) + ' ✕'))) };
  const ghlSet = n => { ghl = n; [...gres.children].forEach((c, k) => { const on = k === ghl && !c.classList.contains('nomatch'); c.classList.toggle('hl', on); c.setAttribute('aria-selected', on); }); const a = gres.children[ghl]; if (a && a.id) { gin.setAttribute('aria-activedescendant', a.id); a.scrollIntoView({ block: 'nearest' }); } else gin.removeAttribute('aria-activedescendant'); };
  const addMany = () => { const m = multi; m[0].forEach(x => addG(x[0], x[1])); gin.value = m[3]; if (m[3]) gin.dispatchEvent(new Event('input')); }; // W206: 'London, Tokyo' in one go; many.js comes when the box is first used
  gin.addEventListener('focus', () => window.cityMany || document.head.append(el('script', { src: 'many.js', onload: () => gin.value && gin.dispatchEvent(new Event('input')) })), { once: true });
  gin.addEventListener('input', () => { const r = gr = zsearch(gin.value); gres.replaceChildren(...r.map((id, k) => el('li', { id: 'gopt' + k, role: 'option', onclick: () => addG(id, gin.value) }, el('span', {}, el('b', {}, nickOf(id, gin.value) || ZINFO[id].city), ' ', el('small', {}, nickOf(id, gin.value) ? ZINFO[id].city + ' time · ' + ZINFO[id].country : ZINFO[id].country)), el('small', {}, [zabbr2(id), zoff(id)].filter(Boolean).join(' · '))))); multi = !r.length && gin.value.trim() && window.cityMany && cityMany(ZROWS, gin.value, [st.tz, ...st.guests], 99); if (!r.length && gin.value.trim()) gres.replaceChildren(...(multi && multi[1] ? [el('li', { id: 'gopt0', role: 'option', onclick: addMany }, multi[1])] : []), ...(multi && !multi[2] ? [] : [el('li', { class: 'nomatch', 'aria-live': 'polite' }, multi ? multi[2] : NOCITY)])); gres.style.display = gres.children.length ? '' : 'none'; gin.setAttribute('aria-expanded', !!(r.length || multi && multi[1])); ghlSet(0); });
  gin.addEventListener('keydown', e => { if (e.isComposing) return; if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && gr.length && gres.style.display !== 'none') { e.preventDefault(); ghlSet((ghl + (e.key === 'ArrowDown' ? 1 : -1) + gr.length) % gr.length); } else if (e.key === 'Enter') { const r = gres.style.display !== 'none' && gr.length ? gr : zsearch(gin.value); const id = r[r === gr ? ghl : 0]; if (id) { e.preventDefault(); addG(id, gin.value); } else if (multi && multi[1] && gin.value.trim()) { e.preventDefault(); addMany(); } } else if (e.key === 'Escape' && gres.style.display !== 'none') { e.preventDefault(); gres.style.display = 'none'; gin.setAttribute('aria-expanded', 'false'); gin.removeAttribute('aria-activedescendant'); } });
  const quick = [...zread('recentGuests'), ...['America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Seoul', 'Asia/Tokyo', 'Australia/Sydney'].map(z => [z])].filter(([z], i, a) => a.findIndex(x => x[0] === z) === i).slice(0, 8).filter(([z]) => ZINFO[z]).map(([z, n]) => { const b = el('button', { type: 'button', class: 'chipb', 'data-z': z, 'aria-pressed': 'false', onclick: () => { if (st.guests.includes(z)) { st.guests = st.guests.filter(x => x !== z); kept(); drawG(); refresh(true); } else addG(z, n); } }, '+ ' + (n || ZINFO[z].city)); b.off = b.textContent; quickBtns.push(b); return b; });
  gbox.append(el('div', { class: 'chipsrow' }, ...quick), gin, gres, gchips);
  // --- availability grid ---
  const gridBox = el('div'); let paint = null;
  const cells = () => { const rows = []; const lo = st.allHours ? 0 : 360, hi = st.allHours ? 1440 : 1380; for (let t = lo; t + (st.step === 30 ? 30 : 60) <= hi + 1; t += st.step) rows.push(t);
    return { days: [...st.dates].sort(), rows }; };
  // Past moments (e.g. 'today' 9 AM at 7 PM, or a calendar day that is already over in the chosen zone) are not offered: null = '—' cell, never auto-filled or sent.
  const msMemo = {}, cellMs = (d, t) => { const [y, m, dd] = d.split('-').map(Number), k = st.tz + d + '|' + t, ms = k in msMemo ? msMemo[k] : (msMemo[k] = TZ.zonedToUtc(y, m, dd, Math.floor(t / 60), t % 60, st.tz)); return ms !== null && ms < Date.now() ? null : ms; };
  const key = (d, t) => d + '|' + t;
  function fitFor(ms) { return st.guests.length ? Math.min(...st.guests.map(g => fitOf(ms, g))) : 2; }
  // autoPick(): what '✨ Select' would choose (pure) → { pick, best, work }; work = the 9a–5p window was used.
  function autoPick() { const { days, rows } = cells(); const all = [];
    for (const d of days) for (const t of rows) { const ms = cellMs(d, t); if (ms !== null && t >= 360 && t < 1380) all.push([d, t, fitFor(ms)]); }
    if (!all.length) return { pick: [], best: -1, work: false }; const best = Math.max(...all.map(x => x[2])); let work = false;
    let pickc = all.filter(x => x[2] === best); if (best === 2) { const w = pickc.filter(x => x[1] >= 540 && x[1] < 1020); if (w.length) { pickc = w; work = true; } }
    else if (st.guests.length) { // ties on the worst guest: keep only the hours where the most guests are comfortable (fewest asleep), not the whole day
      const sc = ([d, t]) => { const ms = cellMs(d, t); return st.guests.reduce((a, g) => a + fitOf(ms, g), 0); }; const top = Math.max(...pickc.map(sc)); pickc = pickc.filter(x => sc(x) === top); }
    return { pick: pickc, best, work }; }
  // Button label + toast must describe what autoPick really selects (12-15: label said 9a–5p while far-apart guests got 6–8 AM).
  function autoLabel(a) { if (!st.guests.length) return [t24('↺ Reset to 9a⁠–⁠5p'), t24('Reset to 9a–5p in your time zone. Add guest cities above to shade their hours.')]; // 12-15: with no guests 'what suits everyone' was a no-op on the default
    return a.work ? [t24('✨ Select what suits everyone (9a\u2060–\u20605p)'), t24('Selected 9a–5p: comfortable for everyone')] : a.best === 2 ? ['✨ Select what suits everyone', 'Selected the hours comfortable for everyone'] : a.best === 1 ? ['✨ Select the closest hours for everyone', 'Selected the early/late hours closest to everyone\u2019s daytime'] : ['✨ Select hours with fewest asleep', 'Selected the hours with the fewest guests asleep']; }
  function autoFill() { st.avail.clear(); if (st.dates.size) gone.clear(); st.autoNote = ''; const { pick, best } = autoPick(); if (best < 0) return;
    pick.forEach(([d, t]) => st.avail.add(key(d, t)));
    if (st.guests.length && best < 2) st.autoNote = best === 1 ? 'No hour is in everyone\u2019s comfortable daytime, so we pre-selected the early/late hours that come closest. Adjust before sharing.' : 'Someone is asleep at every hour here, so we pre-selected the hours with the fewest guests asleep. Adjust before sharing, or try \u201cShow all 24 hours\u201d.';
    // W191: the hour chosen in the converter is marked as well, unless the visitor asks for ✨ Select. W193: a night hour (before 6 AM, from 11 PM) opens all 24 hours; a quarter hour cannot be a start time here, so the note says that.
    if (wishMs) { const t = localMin(wishMs, st.tz), ds = (daily ? [...st.dates] : [TZ.dateKey(new Date(wishMs).toISOString(), st.tz)]).filter(d => st.dates.has(d) && cellMs(d, t) !== null); if (ds.length) { if (t < 360 || t >= 1380) st.allHours = true;
      if (cells().rows.includes(t)) { const add = ds.map(d => key(d, t)).filter(k => !st.avail.has(k)); if (add.length) { add.forEach(k => st.avail.add(k)); st.autoNote = fmtH(t) + ' is marked because you chose it in the converter. ' + st.autoNote; } }
      else if (t % 30) st.autoNote = 'You chose ' + fmtH(t) + ' in the converter. It is not marked: times here start on the hour or half hour. ' + st.autoNote; } } }
  function drawGrid() { held(gridBox, drawGrid0); }
  function drawGrid0() {
    let { days, rows } = cells(); rows = rows.slice(rows.findIndex(t => days.some(d => cellMs(d, t) !== null))); // W212: only today picked = the hours already over are not drawn (nothing left: -1 = one '—' row)
    // W65: a redraw (guest, 30 min, 24 hours, a day added or removed) threw a grid with 6+ days back to the first day. The place is kept by date, not pixels: columns can come and go.
    const ow = gridBox.querySelector('.agridwrap'), wasX = ow ? ow.scrollLeft : 0, colX = (g, i) => { const h = g.querySelectorAll('.ah[data-d]'); return h[i].offsetLeft - h[0].offsetLeft; };
    let wasD = '', wasO = 0; if (wasX) ow.querySelectorAll('.ah[data-d]').forEach((h, i) => { const x = colX(ow, i); if (x <= wasX + 1) { wasD = h.dataset.d; wasO = wasX - x; } });
    gridBox.replaceChildren();
    if (!days.length) { gridBox.append(el('p', { class: 'hint' }, 'Pick at least one day above to see the grid.')); return; }
    for (const k of [...st.avail]) { const [d, t] = k.split('|'); if (!st.dates.has(d)) st.avail.delete(k); }
    // W60: a cell has room for three lines. With 4+ guests it names the two cities the hour suits least + how many are asleep (or '+N'); the first three were shown before, so a sleeping 4th guest was never named.
    const many = st.guests.length > 3, gz = many ? st.guests : st.guests.slice(0, 3);
    const inCell = ms => { if (!many) return [gz, '']; const fs = gz.map(g => fitOf(ms, g)), worst = gz.map((g, i) => i).sort((a, b) => fs[a] - fs[b] || a - b).slice(0, 2).sort((a, b) => a - b), n = fs.filter(f => !f).length; return [worst.map(i => gz[i]), n ? n + ' asleep' : '+' + (gz.length - 2)]; };
    // Guest's local weekday when it differs from the organizer's column date (e.g. Seoul Mon 9 AM = Chicago 'Sun 6p').
    const gday = (ms, d, g) => { const iso = new Date(ms).toISOString(); if (TZ.dateKey(iso, g) === d) return ''; const wd = TZ.fmtDay(iso, g).split(',')[0]; return narrow ? (gz.length > 2 ? '' : wd.slice(0, 2) + ' ') : wd + ' '; };
    const narrow = days.length <= 5 && innerWidth < 640; // 3 guests in a 390px cell: no room for the day (cell title has the full date)
    const legend = el('p', { class: 'hint' }, st.guests.length ? 'Colors show how the hour feels for ALL your guests: ' : 'Add guest time zones above to see which hours suit everyone. ', st.guests.length ? [el('span', { class: 'tag g2' }, t24('● comfortable 8a–9p')), el('span', { class: 'tag g1' }, '● early/late'), el('span', { class: 'tag g0' }, '● someone is asleep'), many ? ' Each hour names the two cities it suits least.' : ''] : '');
    const grid = el('div', { class: 'agrid' + (days.length <= 5 && innerWidth < 640 ? ' fit' : ''), style: 'grid-template-columns:' + (days.length <= 5 && innerWidth < 640 ? '46px repeat(' + days.length + ',minmax(0,1fr))' : '70px repeat(' + days.length + ',minmax(104px,1fr))') });
    grid.append(el('div', { class: 'ah' }, ''), ...days.map(d => { const dt = new Date(d + 'T12:00:00Z'), f = o => new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)).format(dt); return el('div', { class: 'ah', 'data-d': d, title: f({ weekday: 'long', month: 'long', day: 'numeric' }) }, el('small', {}, f({ weekday: 'short' })), el('span', {}, f({ month: 'short', day: 'numeric' }))); }));
    const dn = {}, dayName = d => dn[d] ||= new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(d + 'T12:00:00Z'));
    for (const t of rows) { grid.append(el('div', { class: 'al' }, fmtH(t)));
      for (const d of days) { const ms = cellMs(d, t); if (ms === null) { grid.append(el('div', { class: 'ac x' }, '—')); continue; }
        const f = fitFor(ms), on = st.avail.has(key(d, t));
        const [cz, rest] = inCell(ms), gi = (i, x) => [i ? el('i', { class: 'gs' }, ' · ') : '', el('i', { class: 'gp' + (/:\d/.test(x) ? ' lng' : '') }, x)];
        const sub = [...cz.flatMap((g, i) => gi(i, ztag(g, gz) + ' ' + gday(ms, d, g) + fmtH(localMin(ms, g)).replace(' ', '').toLowerCase().replace('am', 'a').replace('pm', 'p').replace(/^0?(\d+):00$/, '$1h').replace(/^0(\d:)/, '$1'))), ...(rest ? gi(1, rest) : [])].filter(Boolean);
        grid.append(el('button', { type: 'button', class: 'ac f' + f + (on ? ' on' : ''), 'data-k': key(d, t), 'aria-label': dayName(d) + ', ' + fmtH(t), 'aria-pressed': on, title: st.guests.map(g => zlabel(g) + ': ' + TZ.fmtFull(new Date(ms).toISOString(), g)).join('\n') + (st.guests.length ? '\n(' + FITNAME[f] + (f === 2 ? ' for everyone)' : ' for someone)') : '') }, sub.length ? el('span', { class: 'gl' }, ...sub) : el('span', { class: 'hr' }, fmtH(t)))); } }
    // Resize handles: drag the grip on a block's top/bottom edge to shorten or extend it (tapping cells still works).
    const handle = (b, edge, d) => { const h = el('span', { class: 'rh ' + edge, title: 'Drag to resize', 'aria-hidden': 'true' });
      h.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const t0 = +b.dataset.k.split('|')[1];
        const first = rows.indexOf(firstOfRun(d, t0)), last = rows.indexOf(lastOfRun(d, t0)), ai = edge === 'bot' ? first : last;
        const x0 = e.clientX, y0 = e.clientY; let moved = false; // a grip press that stays on its cell and moves < 20 px is a plain tap on the cell (touch grips are big)
        const mv = ev => { const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.ac[data-k]'), far = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (!moved && (far < 8 || (far < 20 && c === b))) return; moved = true; if (!c || c.dataset.k.split('|')[0] !== d) return;
          const ti = rows.indexOf(+c.dataset.k.split('|')[1]), lo = Math.min(ai, ti), hi = Math.max(ai, ti);
          for (let i = Math.min(first, lo); i <= Math.max(last, hi); i++) { const k = key(d, rows[i]); (i >= lo && i <= hi) ? st.avail.add(k) : st.avail.delete(k); }
          st.touched = true; grid.querySelectorAll('.ac[data-k]').forEach(x => { const o = st.avail.has(x.dataset.k); x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); }); decorate(); countUpd(); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (!moved) setCell(b, !st.avail.has(b.dataset.k)); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
      return h; };
    const rangeLbl = (a, z) => { const m = a.match(/^(.*) (AM|PM)$/); return [el('span', { class: 'nw' }, (m && z.endsWith(' ' + m[2]) ? m[1] : a) + '–'), el('wbr'), el('span', { class: 'nw' }, z)]; }; // '2–7 PM', '11 AM–1 PM'; narrow cells wrap only after the dash ('9 AM–' / '5 PM'), never inside a time
    const firstOfRun = (d, t) => { let i = rows.indexOf(t); while (i > 0 && st.avail.has(key(d, rows[i - 1]))) i--; return rows[i]; };
    const lastOfRun = (d, t) => { let i = rows.indexOf(t); while (i < rows.length - 1 && st.avail.has(key(d, rows[i + 1]))) i++; return rows[i]; };
    const decorate = () => { grid.querySelectorAll('.rl,.rh').forEach(x => x.remove()); for (const d of days) { let run = []; const flush = () => { run.forEach((b, i) => { b.classList.toggle('rt', i < run.length - 1 && i === 0); b.classList.toggle('rm', i > 0 && i < run.length - 1); b.classList.toggle('rb', i > 0 && run.length > 1); b.querySelectorAll('.rl,.rh').forEach(x => x.remove()); if (i === 0) b.append(handle(b, 'top', d)); if (i === run.length - 1) b.append(handle(b, 'bot', d)); if (i === 0 && run.length > 1) b.append(el('span', { class: 'rl' }, rangeLbl(fmtH(+b.dataset.k.split('|')[1]), fmtH(+run[run.length - 1].dataset.k.split('|')[1] + st.step)))); }); run = []; };
      for (const t of rows) { const b = grid.querySelector('[data-k="' + key(d, t) + '"]'); if (b && st.avail.has(key(d, t))) run.push(b); else flush(); } flush(); } };
    const setCell = (b, v) => { const k = b.dataset.k; if (!k) return; v ? st.avail.add(k) : st.avail.delete(k); st.touched = true; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); decorate(); countUpd(); };
    taps(grid, '.ac[data-k]', b => setCell(b, !st.avail.has(b.dataset.k)));
    grid.addEventListener('pointerdown', e => { const b = e.target.closest('.ac[data-k]'); if (!b || e.pointerType === 'touch') return; e.preventDefault(); paint = !st.avail.has(b.dataset.k); setCell(b, paint); });
    grid.addEventListener('pointermove', e => { if (paint === null) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ac[data-k]'); if (b && st.avail.has(b.dataset.k) !== paint) setCell(b, paint); });
    keyClicks(grid, '.ac[data-k]', b => setCell(b, !st.avail.has(b.dataset.k)));
    const endP = () => paint = null; window.addEventListener('pointerup', endP); window.addEventListener('pointercancel', endP);
    const autoLbl = autoLabel(autoPick());
    const tools = el('div', { class: 'chipsrow' }, el('button', { type: 'button', class: 'sec autosel', onclick: () => { wishMs = 0; autoFill(); st.touched = false; drawGrid(); countUpd(); toast(autoLbl[1]); } }, autoLbl[0]), el('button', { type: 'button', class: 'sec', onclick: () => { st.avail.clear(); gone.clear(); st.touched = true; drawGrid(); countUpd(); } }, 'Clear'), el('button', { type: 'button', class: 'sec', onclick: () => { st.allHours = !st.allHours; if (!st.allHours) { const out = [...st.avail].filter(k => { const t = +k.split('|')[1]; return t < 360 || t >= 1380; }); out.forEach(k => st.avail.delete(k)); if (out.length) { st.touched = true; toast('Unmarked ' + out.length + ' time' + (out.length > 1 ? 's' : '') + t24(' outside 6a–11p')); } } drawGrid(); countUpd(); } }, st.allHours ? t24('Show 6a–11p only') : 'Show all 24 hours'));
    // Scroll cue (same as voter strip): fade the right edge + 'N more days' only while days are hidden; nothing when days fit.
    const gwrap = el('div', { class: 'agridwrap' }, grid), ghint = el('p', { class: 'swipehint nohint', 'aria-live': 'polite' }, ''), grow = dayPager(gwrap, ghint, () => grid.querySelectorAll('.ah[data-d]'), () => grid.firstChild.offsetWidth);
    const gcue = () => { const over = gwrap.scrollWidth - gwrap.clientWidth > 4, more = over && gwrap.scrollWidth - gwrap.clientWidth - gwrap.scrollLeft > 4; gwrap.classList.toggle('more', more); rfade(gwrap, grid.querySelectorAll('.ah[data-d]')); ghint.classList.toggle('nohint', !over);
      if (!over) return grow.upd(over); const r = gwrap.getBoundingClientRect(), mid = [...grid.querySelectorAll('.ah[data-d]')].map(h => { const b = h.getBoundingClientRect(); return b.left + b.width / 2; }), hid = mid.filter(x => x > r.right).length, lost = mid.filter(x => x < r.left + grid.firstChild.offsetWidth).length;
      grow.upd(over, more, hid, lost); };
    gwrap.addEventListener('scroll', gcue, { passive: true }); requestAnimationFrame(gcue); if (window.ResizeObserver) new ResizeObserver(gcue).observe(gwrap);
    gridBox.append(legend, tools, st.autoNote && !st.touched ? el('p', { class: 'anote', role: 'status' }, st.autoNote) : '', grow, gwrap, el('p', { class: 'hint ghelp' }, matchMedia('(hover:none)').matches ? 'Tap a time to mark or unmark it; scrolling never selects. Drag the grip on a block edge to resize it. Days can have different hours.' : 'Click a time to mark or unmark it, or drag down a day to select a range (like Teams). Drag the grip on a block edge to resize it. Days can have different hours.'));
    decorate();
    if (wasD) { const i = days.findIndex(d => d >= wasD); gwrap.scrollLeft = i < 0 ? gwrap.scrollWidth : colX(grid, i) + (days[i] === wasD ? wasO : 0); }
  }
  // Floating 'Create poll' pill: shown while the grid is on screen, a time is picked and the real button is off screen.
  const fc = el('button', { type: 'button', class: 'fcta', 'aria-hidden': 'true', tabindex: '-1' }, 'Create poll →'); let vis4 = false, visGo = false; const fcUpd = () => fc.classList.toggle('show', vis4 && !visGo && st.avail.size > 0);
  // 12-23 W27: marked cells are hours the organizer is free, not just start times: '9 AM–5 PM' offered a 2 hr meeting at 4 PM (ending 6 PM).
  // A start is offered only when the whole meeting fits in its block; a block shorter than the meeting (one tapped cell) stays one start.
  // Blocks are joined by real time, so one that runs past midnight into the next marked day counts as one block.
  function slotsList() {
    const dayOf = {}, days = new Set(), on = [...st.avail].map(k => { const [d, t] = k.split('|'); const ms = cellMs(d, +t); if (ms !== null) dayOf[ms] = d; return ms; }).filter(x => x !== null).sort((a, b) => a - b), S = st.step * 6e4, L = st.dur * 6e4, out = []; out.short = false; out.long = [];
    for (let i = 0, j; i < on.length; i = j) { for (j = i + 1; j < on.length && on[j] - on[j - 1] <= S;) j++; const end = on[j - 1] + S; if (on[i] + L > end) { out.short = true; out.long.push(on.slice(i, j)); }
      for (let k = i; k < j; k++) if (k === i || on[k] + L <= end) { out.push(new Date(on[k]).toISOString()); days.add(dayOf[on[k]]); } }
    out.cut = on.length > out.length; out.days = days.size; out.on = days; return out; }
  // W47: a picked day that offers nothing (today with only the evening left, a week where other hours suit the guests) was silent, and a day that is over only showed dashes.
  const missing = on => { const { days, rows } = cells(), f = l => l.slice(0, 3).map(d => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(d + 'T12:00:00Z'))).join('; ') + (l.length > 3 ? ' +' + (l.length - 3) + ' more' : '');
    const m = days.filter(d => !on.has(d)), over = m.filter(d => rows.every(t => cellMs(d, t) === null)), rest = on.size ? m.filter(d => !over.includes(d)) : [];
    return [over.length ? 'No time is left on ' + f(over) + (st.allHours ? '' : t24(' between 6a and 11p')) + '. Pick a later day.' : '', rest.length ? 'No time is marked on ' + f(rest) + ', so guests will not see ' + (rest.length > 1 ? 'those days' : 'that day') + '. Mark a time in the grid to offer ' + (rest.length > 1 ? 'them.' : 'it.') : ''].filter(Boolean).join(' '); };
  // W103: three weeks of half-hour starts are 225 times. The API takes 200, and the page said so only after Create ('Too many options (225). Remove some.').
  const MAXS = 200, tooMany = n => n + ' times are marked, but a poll can hold ' + MAXS + '. Unmark at least ' + (n - MAXS) + (st.step === 30 ? ', pick fewer days, or offer full hours only.' : ' or pick fewer days.');
  const noteUpd = (box, t, label, act) => { box.hidden = !t; const id = t && t + (label || ''); if ((box.dataset.t || '') === id) return; box.dataset.t = id; msg.textContent = '';
    box.replaceChildren(...(t ? [el('span', {}, t), label ? el('button', { type: 'button', class: 'chipb', onclick: () => { act(); go.focus({ preventScroll: true }); } }, label) : ''] : [])); };
  // W110: Friday 3 PM in Los Angeles is Saturday in Seoul, and the pre-marked hours said so only in tiny cell text (not at all with 3 guests on a phone).
  // A day the organizer picked on their own weekend is meant that way: no note. Places whose week off is not Sat–Sun are left out.
  const wdMemo = {}, wkDay = (iso, g) => wdMemo[iso + g] ??= !/Cairo|Dhaka|Jerusalem|Kabul|Kathmandu|Riyadh|Tehran/.test(g) && { Sat: 'Saturday', Sun: 'Sunday' }[TZ.fmtDay(iso, g).slice(0, 3)] || '';
  let hit = []; function wkndUpd() { const by = {}; hit = [...st.avail].filter(k => { const [d, t] = k.split('|'), ms = cellMs(d, +t); return ms !== null && !wkDay(d + 'T12:00Z', 'UTC') && st.guests.filter(g => { const x = gDate(ms, g), w = wkDay(new Date(ms).toISOString(), g) || !hs.includes(d) && isOff(g, x) && 'a day off (' + mDay(x) + ')'; return w && (by[w] ||= new Set()).add(zlabel(g)); }).length; });
    noteUpd(wknd, Object.keys(by).map((w, i) => (i ? ' and on ' : 'Some marked times fall on ') + w + ' in ' + [...by[w]].join(', ')).join(''), 'Unmark them', () => { hit.forEach(k => st.avail.delete(k)); st.touched = true; drawGrid(); countUpd(); }); }
  // W175: a block shorter than the meeting starts there and runs longer. 6 AM in New York is a green 8 PM in Tokyo, but 3 hours end there at 11 PM, and nothing said so.
  // No meeting (4 hr at most) can span a whole night, so its last quarter hour is enough. A start that is night already has its own colour.
  function nightUpd(s) { const at = new Set(), bad = st.dur > 60 ? s.long.filter(b => st.guests.filter(g => fitOf(b[0], g) && !fitOf(b[0] + (st.dur - 15) * 6e4, g) && at.add(zlabel(g))).length) : [];
    noteUpd(late, bad.length ? 'Where you marked less than ' + durFmt(st.dur) + ', the meeting runs into the night in ' + [...at].join(', ') + '.' : '', bad.length < s.length && 'Unmark those hours', () => { const ms = new Set(bad.flat()); [...st.avail].forEach(k => { const [d, t] = k.split('|'); if (ms.has(cellMs(d, +t))) st.avail.delete(k); }); st.touched = true; drawGrid(); countUpd(); }); }
  function manyUpd(n) { noteUpd(many, n > MAXS ? tooMany(n) : '', st.step === 30 && 'Use full hours only', () => stepS.firstChild.click()); }
  function countUpd() { const s = slotsList(), n = s.length, m = durFmt(st.dur), t = missing(s.on); if (miss.textContent !== t) miss.textContent = t; miss.hidden = !t; manyUpd(n); drawHol(); wkndUpd(); nightUpd(s);
    summary.textContent = n ? n + ' time option' + (n > 1 ? 's' : '') + ' selected across ' + ((d) => d + ' day' + (d > 1 ? 's' : ''))(s.days) + ', in ' + zlabel(st.tz) + ' time.' + (s.short ? ' Where you marked less than ' + m + ', the meeting starts there and runs longer.' : s.cut ? ' Each ' + m + ' meeting ends within the hours you marked.' : '') : t ? '' : 'Tap the times you can meet in the grid.'; summary.hidden = !summary.textContent; fc.textContent = n ? 'Create poll · ' + n + ' time' + (n > 1 ? 's' : '') + ' →' : 'Create poll →'; fcUpd(); }
  // Default name lists every city incl. the organizer's; shown as the placeholder so the organizer sees what guests get.
  const defTitle = () => st.guests.length ? [st.tz, ...st.guests.slice(0, 3)].map(zlabel).join(' · ') + (st.guests.length > 3 ? ' +' + (st.guests.length - 3) : '') + ' meeting' : 'Meeting';
  // 12-23 W45: hours marked by hand (st.touched) survive a change of guests, zone or days; a day added later gets the hours of the nearest marked day.
  function kept() { if (st.touched && st.avail.size) toast('Kept the hours you marked. Check the new colors.'); }
  function fillNew() { const by = {}; st.avail.forEach(k => { const [d, t] = k.split('|'); (by[d] = by[d] || []).push(+t); }); const src = Object.keys(by).sort(), add = [...st.dates].filter(d => !seenDays.has(d)); if (!src.length || !add.length) return;
    add.forEach(d => { const gap = x => Math.abs(new Date(x) - new Date(d)), from = src.reduce((a, x) => gap(x) < gap(a) ? x : a); by[from].forEach(t => { if (cellMs(d, t) !== null) st.avail.add(key(d, t)); }); });
    toast(add.length > 1 ? 'The new days got the hours you marked' : 'The new day got the hours you marked'); }
  // W123: a day tapped off by mistake and on again gets its own marked hours back, not another day's.
  let seenDays = new Set(); const gone = new Set();
  function refresh(redraw) { if (redraw) { const on = k => st.dates.has(k.split('|')[0]), { rows } = cells(); if (st.touched) st.avail.forEach(k => on(k) || gone.add(k));
    [...gone].filter(on).forEach(k => { const [d, t] = k.split('|'); gone.delete(k); seenDays.add(d); st.touched = true; if (rows.includes(+t) && cellMs(d, +t) !== null) st.avail.add(k); });
    if (!st.dates.size) st.touched = false; if (st.touched) fillNew(); else autoFill(); seenDays = new Set(st.dates); drawGrid(); } drawDsum(); countUpd(); title.placeholder = st.guests.length ? 'Default: ' + defTitle() : 'Optional — e.g. Project kickoff'; }
  const go = el('button', { type: 'button', class: 'big', onclick: async () => {
    msg.textContent = ''; const fail = t => { msg.textContent = t; go.classList.remove('shake'); void go.offsetWidth; go.classList.add('shake'); msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    if (!st.dates.size) return fail('Tap at least one day on the calendar.');
    const s = slotsList(); if (!s.length) return fail(missing(s.on) || 'Mark at least one time you can meet in the grid.'); if (s.length > MAXS) return fail('Too many times for one poll. See the note above.');
    go.disabled = true; go.textContent = 'Creating…'; sent = true; try { sessionStorage.setItem(at, snap()); } catch {}
    try { const r = await api('POST', '/api/polls', { once, title: tidy(title.value, 120) || defTitle(), slots: s, duration: st.dur, tz: st.tz, ...(LAND_REF ? { ref: LAND_REF } : {}) }); stepBeacon('meet_share'); try { LS.setItem('org_' + r.id, r.orgToken); if (st.tz !== MY_TZ) LS.setItem('tz_' + r.id, st.tz + '|' + (NICK[st.tz] || '')); } catch {} try { if (st.guests.length) LS.setItem('zones_' + r.id, JSON.stringify([st.tz, ...st.guests].map(zkeep))); } catch {} MYP.put({ id: r.id, title: tidy(title.value, 120) || 'Meeting', org: true }); try { LS.setItem('recentGuests', JSON.stringify([...st.guests.map(zkeep), ...zread('recentGuests').map(x => x[1] ? x.join('|') : x[0])].filter((x, i, a) => a.findIndex(y => y.split('|')[0] === x.split('|')[0]) === i).slice(0, 6))); } catch {} try { sessionStorage.setItem('form:' + r.id, JSON.stringify({ ...JSON.parse(snap()), made: Date.now() })); if (fixes) sessionStorage.setItem('old:' + r.id, fixes); } catch {} try { const o = fixes || from, g = o && LS.getItem('guests_' + o); if (g) LS.setItem('guests_' + r.id, g); } catch {} if (!gridBox.isConnected) { try { sessionStorage.removeItem(at); } catch {} return toast('Your poll is ready: see “Your polls on this device” on the start page'); } keepDraft = null; dropDraft(); location.hash = '#/p/' + r.id + '?o=' + r.orgToken; }
    catch (e) { fail(e.message); go.disabled = false; go.textContent = 'Create poll →'; }
  } }, 'Create poll →');
  const card4 = trackStep(el('div', { class: 'card', id: 'hours' }, el('h2', {}, el('span', { class: 'n' }, '4'), 'When can YOU meet?'), gridBox), 'meet_s4');
  // visitors from a guide / city-pair link arrive with guests set and days + hours auto-filled: say so and offer a jump to the grid (Create sits right below it)
  // W150: names typed under Personal emails follow the organizer to the next poll (this browser only); the form says so.
  let names = 0; try { names = !back && from ? readGuests(LS.getItem('guests_' + from) || '', new Set()).length : 0; } catch {}
  const unread = bad ? (bad > 1 ? bad + ' places' : 'One place') + ' in your link could not be read. Add ' + (bad > 1 ? 'them' : 'it') + ' below.' : '';
  const linkCue = fromLink || names ? el('p', { class: 'linkcue' }, el('span', {}, '✓ ' + (fromLink ? st.guests.map(zlabel).join(' + ') + ' added. Days and hours are pre-filled for them.' + (near ? ' Meeting someone in ' + zlabel(near) + ' too? Add them below.' : '') + (unread && ' ' + unread) : '') + (names ? (fromLink ? ' ' : '') + 'Your list of ' + names + ' guest name' + (names > 1 ? 's' : '') + ' comes along too.' : '')), el('button', { type: 'button', class: 'chipb', onclick: () => { card4.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }, 'Review & create ↓')) : back ? el('p', { class: 'linkcue', role: 'status' }, el('span', {}, fixes ? '✓ Everything you entered is here. Change what was wrong, then create the poll again: it gets a new link.' : '✓ Your unfinished poll is still here.'), el('button', { type: 'button', class: 'chipb', onclick: async () => { keepDraft = null; dropDraft(); await render(); scrollTo(0, 0); land('#app h2'); } }, 'Start over')) : unread ? el('p', { class: 'linkcue', role: 'status' }, unread) : null;
  const root = el('div', {}, myPollsCard(),
    trackStep(el('div', { class: 'card' }, el('h2', {}, el('span', { class: 'n' }, '1'), 'Who are you meeting?'), el('p', { class: 'hint' }, 'Add where your guests are. We will show which of your hours also work for them, so you never do the time-zone math. All in your time zone? Skip this step.'), linkCue, gbox,
      el('label', {}, 'Your time zone'), tzPicker(st.tz, ownZone)), 'meet_s2'),
    trackStep(el('div', { class: 'card' }, el('h2', {}, el('span', { class: 'n' }, '2'), 'What is it, and how long?'), el('label', { for: 'title' }, 'Name'), title, el('div', { class: 'row' }, el('div', {}, el('label', {}, 'Length'), dur), el('div', {}, el('label', {}, 'Time options'), stepS))), 'meet_s2'),
    trackStep(el('div', { class: 'card' }, el('h2', {}, el('span', { class: 'n' }, '3'), 'Which days?'), nextWk, cal, dsum, holn), 'meet_s3'),
    card4,
    el('div', { class: 'card' }, summary, miss, many, wknd, late, go, msg));
  fc.onclick = () => { const n = [many, miss, wknd, late].find(x => !x.hidden); n ? n.scrollIntoView({ block: 'center' }) : go.click(); }; // W47: the note about an empty day is read before the poll is made
  document.body.append(fc);
  if (window.IntersectionObserver) { const io = new IntersectionObserver(es => { for (const e of es) { if (e.target === card4) vis4 = e.isIntersecting; else visGo = e.isIntersecting; } fcUpd(); }); io.observe(card4); io.observe(go); }
  if (back && back.length) { back.forEach(d => st.dates.add(d)); seenDays = new Set(back); cal.show(); refresh(true); } else setDays(wish ? [new Date(wish + 'T12:00')] : wk(0));
  // W79: a form left open overnight kept offering hours (and a calendar 'today') that were over.
  const onShow = () => { if (!root.isConnected) return document.removeEventListener('visibilitychange', onShow); if (document.hidden) return;
    if ([...gridBox.querySelectorAll('.ac[data-k]')].some(b => { const [d, t] = b.dataset.k.split('|'); return cellMs(d, +t) === null; })) { drawGrid(); countUpd(); } cal.redraw(); };
  document.addEventListener('visibilitychange', onShow);
  drawG(); const fresh = back ? '' : snap(); keepDraft = () => { try { const s = snap(); s === fresh && !sent ? dropDraft() : sessionStorage.setItem(at, s); } catch {} };
  return root;
}

// ---------- "Your polls on this device" (localStorage only; nothing is sent anywhere) ----------
const MYP = {
  load() { let l = []; try { l = JSON.parse(LS.getItem('myPolls') || '[]'); } catch {} if (!Array.isArray(l)) l = [];
    try { for (let i = 0; i < LS.length; i++) { const k = LS.key(i), mm = /^(org|name)_([a-z0-9]+)$/.exec(k || ''); if (mm && !l.some(x => x.id === mm[2])) l.push({ id: mm[2], title: '', ts: 0, org: mm[1] === 'org' }); } } catch {}
    let hid = []; try { hid = JSON.parse(LS.getItem('myPollsHidden') || '[]'); } catch {}
    return l.filter(x => x && /^[a-z0-9]+$/.test(x.id) && !hid.includes(x.id)).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 20); },
  put(e) { MYP.show({ ...MYP.load().find(x => x.id === e.id), ...e, ts: Date.now() }); },
  // Lists a poll (again), also one that was removed before.
  show(e) { try { LS.setItem('myPollsHidden', JSON.stringify(JSON.parse(LS.getItem('myPollsHidden') || '[]').filter(x => x !== e.id))); } catch {} try { LS.setItem('myPolls', JSON.stringify([e, ...MYP.load().filter(x => x.id !== e.id)])); } catch {} },
  hide(id) { try { const h = JSON.parse(LS.getItem('myPollsHidden') || '[]'); h.push(id); LS.setItem('myPollsHidden', JSON.stringify(h.slice(-50))); LS.setItem('myPolls', JSON.stringify(MYP.load().filter(x => x.id !== id))); } catch {} },
};
// W134: Overlap open in two tabs. `other` = what the page on screen does when another tab saved something; a sleeping tab hears nothing, so it also looks when it comes back.
let other = null; addEventListener('storage', () => other?.()); document.addEventListener('visibilitychange', () => { if (!document.hidden) other?.(); });
function myPollsCard() {
  let list = MYP.load(); const hold = el('div'), ul = el('ul', { class: 'mylist' });
  const day0 = t => new Date(t).setHours(0, 0, 0, 0), ago = ts => { if (!ts) return ''; const d = Math.round((day0(Date.now()) - day0(ts)) / 864e5); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
  // W109: × took a poll off for good with one tap, and an organizer has no other way back to it. The row stays as 'Removed · Undo' until the page is left.
  const off = new Set(), sum = el('summary'), flip = (x, i) => { off.delete(x.id) ? MYP.show(x) : (off.add(x.id), MYP.hide(x.id)); draw(); ul.children[i].querySelector('button').focus({ preventScroll: true }); };
  const draw = () => { list.length ? hold.append(box) : box.remove(); sum.textContent = 'Your polls on this device (' + (list.length - off.size) + ')'; ul.replaceChildren(...list.map((x, i) => { const n = x.title || 'poll', b = (o, t) => el('button', { type: 'button', ...o, onclick: () => flip(x, i) }, t);
    return off.has(x.id) ? el('li', { class: 'myoff' }, el('span', { class: 'hint' }, 'Removed: ', asis(n)), b({ class: 'linkb', 'aria-label': 'Undo removing ' + n }, 'Undo')) : el('li', {},
      el('a', { href: '#/p/' + x.id }, el('b', {}, x.title ? asis(x.title) : 'Untitled poll'), el('span', { class: 'mymeta' }, [x.org ? 'You organize' : 'You answered', x.final ? 'final time set' : '', ago(x.ts)].filter(Boolean).join(' · '))),
      b({ class: 'myx', 'aria-label': 'Remove ' + n + ' from this list', title: 'Remove from this list' }, '×')); })); };
  const box = el('div', { class: 'card mypolls' }, el('details', {}, sum, ul, el('p', { class: 'hint' }, 'Saved only in this browser. No account needed. Removing a poll here does not delete it. Open its link to list it again.')));
  other = () => { if (!hold.isConnected) return; const all = () => JSON.stringify([list, [...off]]), was = all(), now = MYP.load(); now.forEach(x => off.delete(x.id));
    list.forEach((x, i) => { if (off.has(x.id)) now.splice(i, 0, x); }); list = now; if (all() !== was) draw(); };
  draw(); return hold;
}

// ---------- poll view ----------
// Mail and chat apps leave a last '.' or ')' out of a link: 'Sam Jr.' arrived as 'Sam Jr'.
// W38: 'Mina, Tom' on one line is two guests (a line that is exactly a reply's name stays whole); 'mina' = 'Mina'.
// W130: people pasted from an email's To line. 'Kim, Mina <m@x.com>; Lee, Tom <t@x.com>' (Outlook) is two guests, not four, and an address never becomes a name: names travel in the link and every guest sees them.
const readGuests = (text, replied) => { const m = new Map();
  const add = (x, ad = '') => { const n = tidy(x, 40); if (!n) return; let v = n; for (let i = 2; ad && m.get(v.toLowerCase())?.[1] && m.get(v.toLowerCase())[1] !== ad; i++) v = n + ' ' + i; const k = v.toLowerCase(); if (!m.has(k)) m.set(k, [v, ad]); };
  const turned = (a, b) => /^(jr|sr|ph\.?d|m\.?d|mba|cpa|esq|ii|iii|iv)\.?$/i.test(b) ? a : b + ' ' + a;
  for (const l of text.split('\n')) { if (replied.has(tidy(l, 40).toLowerCase())) { add(l); continue; }
    const t = l.replace(/^\s*(?:(?:to|b?cc):|[-–*•·]\s|\d{1,3}[.)]\s)\s*/i, '').replace(/<[^<>@]*>/g, '').replace(/[<([]*(?:mailto:)?([^\s<>()[\],;，；、"]+@[^\s<>()[\],;，；、"]+\.[^\s<>()[\],;，；、".]{2,})[>)\]]*/gi, '<$1>');
    for (const part of t.split(/[;；]/)) for (const [, pre, addr] of part.matchAll(/([^<]*)(?:<([^>]*)>)?/g)) {
      const own = addr && !/[,，、]\s*$/.test(pre), names = []; let quoted = false;
      for (const q of pre.matchAll(/\s*"([^"]*)"\s*(?=[,，、]|$)|[^,，、]+/g)) { if (q[1] === undefined) { if (q[0].trim()) names.push(q[0].trim()); continue; } const w = q[1].split(',').map(x => x.trim()).filter(Boolean); quoted = true; names.push(w.length === 2 ? turned(...w) : q[1]); }
      const ad = (addr || '').toLowerCase();
      if (own && !quoted && names.length === 2) add(turned(...names), ad); else names.forEach((n, i) => add(n, own && i === names.length - 1 ? ad : ''));
      if (addr && !(own && names.length)) add(addr.split('@')[0].split('+')[0].replace(/[._-]+/g, ' ').replace(/(^|\s)\p{Ll}/gu, c => c.toUpperCase()), ad); } }
  return [...m.values()].map(x => x[0]).slice(0, 60); };
const encName = n => encodeURIComponent(n).replace(/[.!~*'()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
function loadFail(e) {
  if (e.gone) return el('div', { class: 'card' }, el('h2', {}, 'Poll not found or expired'), el('p', {}, 'The organizer may have deleted it, or part of the link is missing. Polls are also deleted 30 days after the last activity.'), el('p', {}, 'Is the meeting in your calendar? Ask the organizer if it is still on. Deleting a poll does not change calendars.'), el('a', { href: BASE, class: 'calbtn' }, 'Make a new poll'));
  const again = () => { if (box.isConnected) render(); };
  const box = el('div', { class: 'card', role: 'alert' }, el('h2', {}, 'We couldn’t load this poll'), el('p', {}, e.message), el('p', { class: 'hint' }, 'This does not mean the poll is gone.'), el('button', { type: 'button', class: 'big', onclick: again }, 'Try again'));
  addEventListener('online', again, { once: true });
  return box;
}
// W32: a cut-off organizer link looks fine until the server refuses its key. Then the key is forgotten (or the one saved here is used) and the page says why.
let badKey = '';
async function viewPoll(id, q, here) {
  let data; try { data = await api('GET', '/api/polls/' + id); } catch (e) { if (e.gone) MYP.hide(id); return loadFail(e); }
  if (!here()) return null; // W78: left while loading: no Save bar, no draft, no entry in 'Your polls'
  const poll = data.poll; let votes = data.votes; tabName = poll.title || '';
  const org = q.get('o') || LS.getItem('org_' + id); const isOrg = !!org;
  // Once this browser holds the organizer key, the address bar shows the plain guest link: a shared page URL must never carry the key.
  if (q.get('o')) try { if (!LS.getItem('org_' + id)) LS.setItem('org_' + id, org); const h = '#/p/' + id; if (!LS.mem && LS.getItem('org_' + id) === org && location.hash.startsWith(h + '?')) { q.delete('o'); history.replaceState(null, '', h + (q.toString() ? '?' + q : '')); } } catch {}
  try { if (isOrg || LS.getItem('name_' + id)) MYP.put({ id, title: poll.title || '', org: isOrg, final: !!poll.finalSlot }); } catch {}
  // W70: like the poll form (W69), a guest's unsaved name and times outlive a reload, in this tab only. One entry per link (poll + name + times in it), never with the organizer key.
  if (q.has('as')) q.set('as', tidy(q.get('as'), 40)); const rawAs = q.get('as') || '', at = 'draft:p/' + id + '|' + rawAs + '|' + (q.get('slot') || ''), dropDraft = () => { if (here()) keepDraft = null; try { sessionStorage.removeItem(at); } catch {} };
  const pre = (q.get('slot') || '').split(',').map(x => parseInt(x, 10)).filter(x => x >= 0);
  const ls = (k, v) => { try { if (v === undefined) return LS.getItem(k + '_' + id) || ''; v ? LS.setItem(k + '_' + id, v) : LS.removeItem(k + '_' + id); } catch {} return ''; };
  // W34: a zone picked under 'Times shown in' is kept for this poll (a reload went back to the device zone, also on the final card) and is the zone sent with the answer.
  noNicks(); const pz = zread('zones_' + id).map(([z, n]) => { if (n) NICK[z] = n; return z; });
  let [tz, nk] = ls('tz').split('|'); try { TZ.fmtTime(poll.slots[0], tz); if (!ZINFO[tz]) throw 0; if (nk && cityHit(tz, nk) === nk) NICK[tz] = nk; } catch { tz = MY_TZ; }
  // A guest who fixed the name from the invite link stays under the fixed name when that link is opened again.
  if (q.get('as') && q.get('as') === ls('was') && ls('name')) q.set('as', ls('name'));
  // W30: 'mina' and 'Mina' are one guest: an exact name wins, else the same letters in another case; the spelling already in the poll is kept.
  const seek = (vs, n) => vs.find(v => v.name === n) || vs.find(v => v.name.toLowerCase() === tidy(n, 40).toLowerCase());
  if (q.get('as')) { const v = seek(votes, q.get('as')); if (v) q.set('as', v.name); }
  const asName = q.get('as') || ls('name');
  // W62: a personal link for someone else, opened where another guest already answered: two people. Without this the main button moved (deleted) the first answer.
  const before = q.get('as') && ls('name') !== q.get('as') ? ls('name') : '';
  // 12-22: a poll stays open for days, but passed times were still offered, ranked first in 'Best times' and e-mailed. Only coming times are shown; stored answers are untouched.
  const up = s => !!s && Date.parse(s) > Date.now(), coming = () => poll.slots.filter(up), noTxt = () => coming()[1] ? 'None work' : 'Can’t make it';
  // 12-22 W22: polls stop opening 30 days after the last activity; say so only when a time is later than that. No `closes` from the API → say nothing.
  const outlives = a => !!poll.closes && a.some(s => Date.parse(s) > Date.parse(poll.closes)), closeDay = () => TZ.fmtDay(poll.closes, tz);
  const mine = new Set(); const mv = votes.find(v => v.name === asName); if (mv) mv.slots.filter(up).forEach(s => mine.add(s));
  // Saved state: the bar shows 'Saved ✓' while name + picks equal what the server has; any change turns it back into 'Save N times'.
  const sig = () => tidy(name.value, 40) + '|' + [...mine].sort().join(',') + '|' + tz; let savedSig = ''; pre.forEach(i => up(poll.slots[i]) && mine.add(poll.slots[i]));
  // W62: the email link opened again (or reloaded) after a yes: say it is saved instead of asking again with 'Nothing is saved'.
  const preUp = pre.map(i => poll.slots[i]).filter(up), had = !!mv && preUp.length > 0 && preUp.every(s => mv.slots.includes(s));
  let quick = !isOrg && !!q.get('as') && preUp.length && !poll.finalSlot ? had ? 'had' : 'ask' : '';
  // W62: a forwarded personal link: times loaded from Mina's answer (given on another device) leave the grid when another name is typed, and come back with hers.
  let theirs = mv && ls('name') !== mv.name ? mv.slots.filter(s => up(s) && !preUp.includes(s)) : [], off = null, told = false, notMe = false;
  function notTheirs() {
    if (!theirs.length) return; const same = tidy(name.value, 40).toLowerCase() === mv.name.toLowerCase(); if (same === !off) return;
    const ch = same ? off : theirs.filter(s => mine.has(s)); off = same ? null : ch;
    ch.forEach(s => { same ? mine.add(s) : mine.delete(s); const b = root.querySelector('.slot[data-s="' + s + '"]'); if (b) { b.classList.toggle('mine', same); b.setAttribute('aria-pressed', same); } });
    if (!same && ch.length && !told) { told = true; toast('Those were ' + mv.name + '’s times. Pick your own'); }
  }
  const name = el('input', { type: 'text', value: asName, placeholder: 'Your name', maxLength: 40, dir: 'auto', 'aria-label': 'Your name', autocomplete: 'name', autocapitalize: 'words', enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); saveBtn.click(); } }, oninput: () => { mode = ''; isOrg ? nextGuest() : notTheirs(); updBar(); } });
  // W211: guests answer the organizer by email or phone, so the organizer types several answers here. A new name = the next guest: the last one's times leave the grid
  // (unless the marks were changed first), and come back with that guest's name or when it was only a typo.
  const marks = a => { mine.clear(); a.forEach(s => mine.add(s)); root.querySelectorAll('.slot[data-s]').forEach(b => { const on = mine.has(b.dataset.s); b.classList.toggle('mine', on); b.setAttribute('aria-pressed', on); }); };
  function nextGuest() {
    if (off) { if (!mine.size && tidy(name.value, 40) === ls('name')) { marks(off); off = null; } }
    else if (mine.size && fixFrom() && savedSig.slice(0, savedSig.lastIndexOf('|')).endsWith('|' + [...mine].sort().join(','))) { off = [...mine]; marks([]); }
  }
  // W63: 'Not Mina?' on the one-tap card: an empty name box, only the times in the link stay marked, and an answer Mina gave in this browser is never renamed.
  const notYou = () => el('button', { type: 'button', class: 'linkb notme', style: 'margin:4px 0 0 -10px', onclick: () => {
    notMe = true; quick = ''; mode = ''; name.value = ''; if (mv) { theirs = mv.slots.filter(s => up(s) && !preUp.includes(s)); off = null; notTheirs(); } preUp.forEach(s => mine.add(s)); savedSig = ''; draw(); showMine(); name.focus({ preventScroll: true });
    toast('Type your name, then save'); } }, el('span', {}, 'Not ', asis(asName), '?'));
  // Answers are stored per name: a name not known to be yours is checked first; replacing takes a second tap.
  // W30: a guest on a second device used to lose the picks saved on the first; 'That's me' brings them back onto the grid (nothing is saved until Save).
  let dupName = '', dupFor = '', claimed = ''; const dupTxt = el('span'), dupMsg = el('p', { class: 'dup', role: 'status' }, dupTxt, ' ', el('button', { type: 'button', class: 'linkb', onclick: () => {
    const v = seek(votes, dupName); if (v) v.slots.filter(up).forEach(s => mine.add(s)); name.value = claimed = dupName; dupFor = ''; mode = 'add'; draw(); saveBtn.focus(); } }, 'That’s me: keep those too'), ' Not you? Add an initial to your name.');
  // W24: a new name in the box is either a typo fix (the old answer moves) or a second person on this device (both stay): the guest says which.
  let mode = ''; const fixFrom = () => { const o = ls('name'), n = tidy(name.value, 40); return mode !== 'add' && n && o && n !== o && !(notMe && o === asName) && !(o === before && n === q.get('as')) && ls('vkey') && votes.some(v => v.name === o) ? o : ''; };
  const fixTxt = el('span'), fixMsg = el('p', { class: 'dup fix', role: 'status' }, fixTxt, ' ', el('button', { type: 'button', class: 'linkb', onclick: () => { mode = isOrg ? 'fix' : 'add'; if (isOrg && off && !mine.size) marks(off); saveBtn.click(); } }, isOrg ? 'Same guest? Only fix the name' : 'Someone else? Add them too'));
  // W146: a save that failed was told in a 2-second message only; then the page looked as if nothing had been pressed. The reason now stays in the bar until
  // a save works. No answer from the server = the save may still have arrived (its reply got lost), so the page does not claim either way.
  let failed = ''; const failMsg = el('p', { class: 'dup unsaved', role: 'alert' });
  const notSaved = e => { failed = whyNot(e, 'Your answer was not saved', e.maybe && 'your answer was saved'); updBar(); };
  const trying = () => { failed = ''; failMsg.hidden = true; };
  async function send(n) {
    // W71: what was sent, noted before the wait: a time tapped while 'Saving…' is on is not saved, so the bar must not say so.
    const sent = sig(), times = [...mine], z = tz === MY_TZ ? RAW_TZ : tz, o = ls('name'), key = ls('vkey'), r = await api('PUT', '/api/polls/' + id + '/votes', { name: n, tz: z, slots: times, ...(key && (o === n || mode === 'fix') ? { was: o, key } : {}) }).catch(e => { e.maybe = !e.said && !e.gone; throw e; });
    theirs = []; off = null; if (r.renamed) ls('was', o); else if (notMe && n !== asName && o !== asName) ls('was', asName); ls('name', n); ls('vkey', r.key || '');
    const kept = mode === 'fix' && !r.renamed ? o : ''; mode = '';
    // The answer is on the server now. If only the re-read fails, show it from here instead of an error.
    try { const d = await api('GET', '/api/polls/' + id); votes = d.votes; Object.assign(poll, d.poll); } catch (e) { if (e.gone) throw e; votes = [...votes.filter(v => v.name !== n && !(r.renamed && v.name === o)), { name: n, tz: z, slots: times }]; }
    voted = true; back = false; savedSig = sent;
    const lost = cut; cut = 0;
    toast(lost ? 'Saved ✓ ' + lost + ' time' + (lost > 1 ? 's' : '') + ' had already passed and ' + (lost > 1 ? 'were' : 'was') + ' left out' : kept && votes.some(v => v.name === kept) ? 'Saved ✓ The answer under ' + kept + ' is still there too' : 'Saved ✓ Thanks, ' + n);
  }
  // W37: a new poll for the same people starts with their cities, the length and the name; an automatic name ('Seoul · London meeting') is left to be made again.
  const againLink = () => {
    const o = CANON[poll.orgTz] || poll.orgTz || tz, g = [...new Set([...pz, ...votes.map(v => v.tz)].map(z => CANON[z] || z))].filter(z => ZINFO[z] && z !== o).slice(0, 8), u = new URLSearchParams({ tz: o, d: poll.duration, ...(isOrg ? { from: id } : {}) });
    if (poll.slots.some(s => !/:00/.test(TZ.fmtTime(s, o)))) u.append('s', 30); // W47: a start off the full hour = the poll was made with 'Every 30 min'
    g.forEach(z => u.append('g', z)); [o, ...g].forEach(z => NICK[z] && u.append('k', NICK[z])); if (!/^Meeting$| · .* meeting$/.test(poll.title)) u.append('t', poll.title);
    return el('a', { href: BASE + '#/?' + u, class: 'calbtn' }, 'Make a new poll'); };
  const isMe = n => { if (claimed && n === claimed) return true; try { return n === q.get('as') || n === LS.getItem('name_' + id); } catch { return n === q.get('as'); } };
  if (mv && (!pre.length || had)) savedSig = sig();
  // W70: `own` = the answers this browser has in the poll. If they changed since (saved here, or on another device), the older unsaved copy is dropped: it must not undo a newer answer.
  const core = () => tidy(name.value, 40) + '|' + [...mine].sort().join(','), own = () => JSON.stringify([...new Set([ls('name'), ls('was') === rawAs ? '' : rawAs])].filter(Boolean).map(n => [...(seek(votes, n)?.slots || ['-'])].sort()));
  const fresh = core(); let back = false;
  if (!poll.finalSlot) try { const d = JSON.parse(sessionStorage.getItem(at)), ok = a => a.filter(s => poll.slots.includes(s) && up(s)); if (d && typeof d.name === 'string' && d.own === own()) {
    const m = ok(d.mine), th = ok(d.theirs), o = d.off && ok(d.off); name.value = d.name; mine.clear(); m.forEach(s => mine.add(s)); theirs = th; off = o; told = !!o; notMe = !!d.notMe; if (d.quick === '') quick = ''; back = core() !== fresh; } } catch {}
  keepDraft = () => { try { const c = core(); poll.finalSlot || c === fresh && !savedSig || savedSig && c === savedSig.slice(0, savedSig.lastIndexOf('|')) ? sessionStorage.removeItem(at) : sessionStorage.setItem(at, JSON.stringify({ name: name.value, mine: [...mine], theirs, off, notMe, quick, own: own() })); } catch {} };
  const keptCue = () => back ? el('p', { class: 'linkcue' }, el('span', { role: 'status' }, 'Your unsaved answer is still here. Press Save to send it.'), el('button', { type: 'button', class: 'chipb', onclick: async () => { dropDraft(); await render(); land('.days'); } }, 'Start over')) : '';
  const root = el('div'); const bar = el('div', { class: 'bar' });
  const counts = () => { const c = {}; for (const v of votes) for (const s of v.slots) (c[s] ||= []).push(v.name); return c; };
  let paint = null, noneArm = false;
  function setSlot(b, on) { const s = b.dataset.s; if (!s) return; on ? mine.add(s) : mine.delete(s); b.classList.toggle('mine', on); b.setAttribute('aria-pressed', on); updBar(); }
  // Guest saved after the final time was set → show the final time and say the answer was not saved.
  // W29: an organizer who comes back to replies sees the results before the share card. Set on load / tab return only, so nothing jumps mid-tap.
  let late = '', lead = isOrg && votes.length > 0;
  async function closedNow() {
    let d; try { d = await api('GET', '/api/polls/' + id); } catch { return false; } if (!d.poll.finalSlot) return false;
    toFinal(d); return true;
  }
  // `late` = the word for what was not added: the answer, or only the change to one the organizer has.
  function toFinal(d, kept) { votes = d.votes; Object.assign(poll, d.poll); late = kept ? '' : votes.some(v => isMe(v.name)) ? 'latest change' : 'answer'; quick = ''; draw(); showFinal(); }
  // W81: a guest's tab opened again later kept asking for times after the final one was set, and showed old replies. Reads only; nothing is sent, unsaved picks stay.
  async function guestBack() {
    const saving = () => saveBtn.disabled || [...root.querySelectorAll('button.big')].some(b => b.disabled), sg = savedSig; if (saving()) return;
    let d; try { d = await api('GET', '/api/polls/' + id); } catch (e) { if (root.isConnected && !saving()) goneNow(e, open()); return; }
    if (!root.isConnected || saving() || savedSig !== sg || poll.finalSlot) return; // a Save that ran meanwhile knows better
    if (d.poll.finalSlot) return toFinal(d, !open());
    const f = document.activeElement, was = votes.map(voteKey).sort().join(); votes = d.votes; Object.assign(poll, d.poll);
    if (votes.map(voteKey).sort().join() === was) return;
    // Own answer changed on another device: 'Saved ✓' must stand next to the times the organizer has.
    const v = savedSig && savedSig === sig() && !theirs.length && votes.find(x => x.name === tidy(name.value, 40)), t = v && v.slots.filter(up);
    if (t && (t.length !== mine.size || t.some(s => !mine.has(s)))) { mine.clear(); t.forEach(s => mine.add(s)); savedSig = sig(); toast('Your times were changed on another device. This is your latest answer'); }
    else if (f === name || root.querySelector(':active') || root.contains(f) && f.matches('input, textarea')) return; // mid-typing or mid-tap: the next redraw shows the replies
    draw(); if (bar.contains(f)) f.focus({ preventScroll: true });
  }
  // Something here is not on the server yet: picks or a name that differ from the saved answer.
  const open = () => { const c = x => x.slice(0, x.lastIndexOf('|')); return savedSig ? c(sig()) !== c(savedSig) : mine.size > 0; };
  // W33: the poll was deleted while this page was open: say so instead of leaving a grid that can never be saved.
  function goneNow(e, answer) {
    if (!e.gone) return false; dropDraft(); MYP.hide(id); bar.remove();
    root.replaceChildren(el('div', { class: 'card', role: 'alert' }, el('h2', {}, 'This poll was deleted'), el('p', {}, (answer ? 'Your answer was not saved. ' : '') + (isOrg ? 'It was deleted in another tab or on another device, or it closed after 30 days without activity.' : 'The organizer deleted it, or it closed after 30 days without activity. Ask them for a new link.')), el('a', { href: BASE, class: 'calbtn' }, 'Make a new poll')));
    if (here()) scrollTo(0, 0); return true;
  }
  const showFinal = () => { const fc = document.querySelector('.card.final'); if (!fc) return; land('.card.final h2'); fc.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  // W79: the server leaves passed times out of an answer without a word, so a tab opened yesterday sent an empty one ('none work') and said 'Saved ✓'.
  // lapse() takes them off the page and out of the picks → how many picks were lost.
  const LATE = 'That time has already passed. Nothing was saved.'; let cut = 0;
  function lapse() {
    const p = [...mine].filter(s => !up(s)); if (!p.length && ![...root.querySelectorAll('.slot')].some(b => !up(b.dataset.s))) return 0;
    const same = savedSig && savedSig === sig(), f = document.activeElement; p.forEach(s => mine.delete(s)); if (same) savedSig = sig();
    if ((quick === 'ask' || quick === 'had') && !preUp.some(up)) quick = '';
    draw(); if (bar.contains(f)) f.focus({ preventScroll: true }); return p.length;
  }
  const saveBtn = el('button', { type: 'button', class: 'big', onclick: async () => { const kb = bar.contains(document.activeElement); let n = tidy(name.value, 40); if (!n) { name.focus(); return toast('Enter your name first'); } cut = lapse(); if (cut && !mine.size) return toast(LATE); if (!mine.size && !noneArm) { noneArm = true; updBar(); return toast('No times picked. Tap again to tell the organizer you can’t make it.'); } noneArm = false; mode ||= fixFrom() && !isOrg ? 'fix' : 'add'; trying(); saveBtn.disabled = true; saveBtn.textContent = 'Saving…';
    try {
      if (dupFor === n) n = dupName;
      else if (!isMe(n)) {
        const vs = (await api('GET', '/api/polls/' + id)).votes, v = seek(vs, n);
        if (v && !(mode === 'fix' && v.name === ls('name'))) { if (isMe(v.name)) n = v.name; else { votes = vs; dupName = v.name; dupFor = n; saveBtn.disabled = false; return updBar(); } }
      }
      name.value = n; await send(n); } catch (e) { if (goneNow(e, true)) return; if (await closedNow()) { saveBtn.disabled = false; return; } notSaved(e); } saveBtn.disabled = false; draw(); if (kb) saveBtn.focus({ preventScroll: true }); } }, 'Save my times');
  // Voter → organizer loop: after answering (or once a time is final) a guest sees one quiet link to start their own poll; attribution stays the session's 'invite' word.
  let voted = (() => { try { return !isOrg && !!LS.getItem('name_' + id); } catch { return false; } })();
  const ownCard = () => !isOrg && (voted || poll.finalSlot) ? el('div', { class: 'card own' }, el('p', { class: 'hint' }, 'Scheduling across time zones yourself?'), el('a', { href: BASE + '?ref=invite', class: 'calbtn' }, 'Make your own poll: free, no sign-up')) : '';
  // W116: take an answer back. Only where the key of the last save is kept (this browser), so knowing a name is never enough. Works after the final time too.
  // W153: made on a laptop, opened from the chat on a phone: the plain link shows the guest page there, with no 'Pick this time' and no word why.
  const orgHelp = () => isOrg || !up(poll.finalSlot || poll.slots.find(up)) ? '' : el('details', { class: 'orghelp' }, el('summary', {}, 'Did you make this poll?'), el('p', { class: 'hint' }, 'To ' + (poll.finalSlot ? 'change the final time' : 'pick the final time') + ' or delete the poll, open it in the browser where you made it. To use this device instead, press “Copy organizer link” in that browser and open the copied link here.'));
  const undoLine = () => { const n = ls('name'), key = ls('vkey'); let armed = false, sent = false; return !key || !votes.some(v => v.name === n) ? '' : el('p', { class: 'hint rmv' }, 'You answered as ', asis(n), '. ', el('button', { type: 'button', class: 'linkb', onclick: async e => {
    const b = e.currentTarget; if (!armed) { armed = true; b.textContent = 'Tap again to remove it'; return; } b.disabled = true; sayAt(b);
    try { await api('POST', '/api/polls/' + id + '/votes', { name: n, key }); } catch (x) { if (!goneNow(x)) { sent ||= !x.said; b.disabled = false; sayAt(b, whyNot(x, 'Your answer was not removed', sent && 'your answer was removed')); } return; }
    ls('name', ''); ls('vkey', ''); ls('was', ''); if (!here()) return; dropDraft(); await render(); land('.pinfo h2'); toast('Your answer is removed'); } }, 'Remove my answer')); };
  // W140: a time on a public holiday where the guest is looked like any other day. Judged by the date shown, so it follows 'Times shown in'.
  const hday = s => isOff(tz, TZ.dateKey(s, tz)), holIn = () => 'public holiday in ' + zcity(tz);
  // W144: the same fact for everyone in the poll, where a final time is picked and shown. Each city by its own date.
  const offTxt = (s, z) => isOff(z, TZ.dateKey(s, z)) ? ' (public holiday)' : ''; // W145: the same fact in every text that leaves the page (email, chat, calendar)
  const offLine = (s, zs, cls) => { const o = [...new Set(zs.filter(z => isOff(z, TZ.dateKey(s, z))).map(zcity))].map(x => x.replace(/ /g, '\u00a0')); return o.length ? el(cls ? 'span' : 'p', { class: 'ho ' + (cls || '') }, '📅 Public holiday in ' + o.join(', ')) : ''; };
  function quickCard() {
    if (!quick) return '';
    const picks = pre.map(i => poll.slots[i]).filter(up);
    // W210: a second link from the same email adds a time, it does not replace the first; a guest who meant to switch days offered both without knowing.
    const said = (seek(votes, quick === 'done' ? ls('name') : asName)?.slots || []).filter(up), more = said.filter(s => !picks.includes(s)).length;
    if (quick === 'done') return el('div', { class: 'card', role: 'status', style: 'border-color:var(--accent)' }, el('h2', {}, el('span', {}, '✓ Saved, ', asis(ls('name') || asName))), el('p', { class: 'hint' }, (more ? 'You said yes to ' + said.length + ' times in all, green below. Tap one to take it off or add more, then press Save.' : 'You can tap more times below and press Save, or just close this page.')));
    if (quick === 'had') return el('div', { class: 'card', role: 'status', style: 'border-color:var(--accent)' }, el('h2', {}, el('span', {}, '✓ Already saved, ', asis(asName))), el('p', {}, 'You said yes to:'), el('ul', {}, picks.map(s => el('li', {}, el('b', {}, zfmtSpan(s, tz, poll.duration))))), el('p', { class: 'hint' }, 'Changed your mind? Change your times below and press Save.'), notYou());
    const yes = el('button', { type: 'button', class: 'big', onclick: async () => { cut = lapse(); if (!picks.some(up)) return toast(LATE); const n = tidy(name.value, 40); if (n && n !== asName) { notMe = true; quick = ''; picks.filter(up).forEach(s => mine.add(s)); draw(); return saveBtn.click(); } /* W63: another name typed in the bar is the one that answers */ trying(); yes.disabled = true; yes.textContent = 'Saving…'; picks.filter(up).forEach(s => mine.add(s));
      try { await send(asName); quick = 'done'; draw(); land('.card[role=status] h2'); } catch (e) { if (goneNow(e, true)) return; if (await closedNow()) return; notSaved(e); yes.disabled = false; yes.textContent = 'Yes, save'; } } }, 'Yes, save');
    const no = el('button', { type: 'button', class: 'sec', onclick: () => { quick = ''; draw(); showMine(); document.querySelector('.slot')?.focus({ preventScroll: true }); document.querySelector('.days')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } }, 'Pick other times');
    return el('div', { class: 'card', style: 'border-color:var(--accent)' }, el('h2', {}, 'One tap to answer'),
      el('p', {}, asis(asName), ', does this work for you?'), el('ul', {}, picks.map(s => el('li', {}, el('b', {}, zfmtSpan(s, tz, poll.duration)), atNight(s, tz, poll.duration) ? el('span', { class: 'qn' }, ' 🌙 ' + nightTxt(s, tz, poll.duration)) : '', hday(s) ? el('span', { class: 'qn' }, ' 📅 ' + holIn()) : ''))),
      more ? el('p', { class: 'hint keeps' }, 'You already said yes to ' + more + ' other time' + (more > 1 ? 's. They stay' : '. It stays') + ' too, unless you take ' + (more > 1 ? 'them' : 'it') + ' off below.') : '',
      el('div', { class: 'chipsrow' }, yes, no), el('p', { class: 'hint' }, 'Shown in your time zone. Nothing is saved until you tap Yes.'), notYou());
  }
  // Quick card flags night picks, so nobody one-taps a midnight answer unnoticed.
  // 12-18: native confirm() on an empty save → in-app two-tap (no default-looking dialogs; guests who can make none still answer).
  // Organizer sees the name/save bar only after tapping a time (else a 2nd primary CTA next to 'Copy guest link').
  function updBar() { if (mine.size) noneArm = false; bar.classList.toggle('orgidle', isOrg && !mine.size && !savedSig && !noneArm && !failed); const done = savedSig && savedSig === sig(); saveBtn.classList.toggle('saved', !!done); const dup = !done && dupFor && dupFor === tidy(name.value, 40) && !isMe(dupName); if (dup) { const k = seek(votes, dupName).slots.filter(up).length; dupTxt.replaceChildren(asis(dupName), ' already answered this poll (' + (k || 'no') + ' time' + (k === 1 ? '' : 's') + ').'); } else dupTxt.textContent = ''; dupMsg.hidden = !dup; const fx = !done && !dup && fixFrom(); fixTxt.replaceChildren(...(fx ? [isOrg ? '' : 'You answered as ', asis(fx), isOrg ? '’s answer stays saved.' + (mine.size ? '' : ' Now mark this guest’s times.') : '. Fixing your name keeps one answer.'] : [])); fixMsg.hidden = !fx; failMsg.hidden = !failed || !!done; if (failMsg.textContent !== failed) failMsg.textContent = failed; saveBtn.textContent = done ? (mine.size || isOrg || seek(votes, name.value)?.slots.length ? 'Saved ✓' : 'Saved ✓ ' + noTxt()) : dup ? 'Replace that answer' : noneArm ? noTxt() + ' · tap to save' : fx && !isOrg ? 'Fix my name' : mine.size ? 'Save ' + mine.size + ' time' + (mine.size > 1 ? 's' : '') : 'Save my times'; }
  // Final-time text shared by chat copy, .ics and Google Calendar: everyone's zones + the poll link (attendees can re-check; new organizers discover Overlap).
  function zcity(z) { return NICK[z] || (ZINFO[z] && ZINFO[z].city) || zname(z); }
  function finalZones() {
    const zs = [...new Set([tz, poll.orgTz, ...votes.map(v => v.tz), ...pz].filter(z => typeof z === 'string' && z))].filter(z => { try { TZ.fmtFull(poll.finalSlot, z); return true; } catch { return false; } });
    return zs; } // W118: only cities someone is in; a local dinner used to be announced in New York, London, Kolkata and Tokyo time.
  // W187: the final time was sent without the call link or place, and nothing said so. Kept in the organizer's browser only ('where_<id>'): it goes into what they copy or add, never to the server.
  const where = () => isOrg ? ls('where') : '';
  const gcal = () => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(poll.title) + '&details=' + encodeURIComponent(finalText(false)) + (where() ? '&location=' + encodeURIComponent(where()) : '') + '&dates=' + TZ.icsDate(poll.finalSlot) + '/' + TZ.icsDate(new Date(Date.parse(poll.finalSlot) + poll.duration * 60000).toISOString());
  const whereRow = () => el('div', { class: 'where' }, el('label', { htmlFor: 'where' }, 'Call link or place (optional)'), el('input', { id: 'where', type: 'text', dir: 'auto', maxLength: 300, autocomplete: 'off', value: where(), 'aria-describedby': 'whereh', oninput: e => { ls('where', e.target.value.trim()); root.querySelector('.calbtn').href = gcal(); root.querySelector('.calrow+textarea').hidden = true; } }),
    el('p', { class: 'hint', id: 'whereh' }, 'Added to the calendar entry and chat text you make below. It is not saved in the poll, so guests see it only if you send it.'));
  function finalText(withTitle) { return (withTitle ? iso(poll.title) + ' (' + durFmt(poll.duration) + ')\n' + (moved ? 'New time (it was ' + zfull(moved, tz) + '):\n' : '') : '') + finalZones().map(z => zcity(z) + ': ' + longEnd(zfull(poll.finalSlot, z), poll.finalSlot, z, poll.duration) + offTxt(poll.finalSlot, z)).join('\n') + (where() ? '\nWhere: ' + where() : '') + '\nPoll: ' + BASE + '#/p/' + id + '\n(Overlap: free time zone meeting poll)'; }
  // W39: the organizer can change the final time. 'fin_<id>' = 'last seen|the one before' in this browser only, so whoever saw the old time is told it moved.
  let chg = false, altOpen = false, bestN = 5, moved = '';
  const seen = () => { if (!poll.finalSlot) return; let [cur, old] = ls('fin').split('|'); if (cur !== poll.finalSlot) { old = cur; ls('fin', poll.finalSlot + '|' + (old || '')); } moved = old && !isNaN(Date.parse(old)) ? old : ''; };
  // W40: answers close with the final time, so a guest who cannot come gets a ready message for the organizer (we have no way to notify them).
  // A ready message to paste in a chat or an email; where copying is blocked its text is shown, selected.
  const hand = who => { const box = el('textarea', { rows: 4, readOnly: true, hidden: true, style: 'margin:10px 0;scroll-margin:12px', 'aria-label': 'Message for ' + who });
    return [box, async (msg, done) => { if (await copyOut(msg)) { box.hidden = true; return toast(done); } box.value = msg; box.hidden = false; box.focus(); box.select(); box.scrollTop = 0; box.scrollIntoView({ block: 'nearest' }); toast('This browser blocks copying. Copy the text below'); }]; };
  const msgLine = (lead, label, msg, who, cls) => { const [box, copy] = hand(who);
    return el('div', { class: cls }, el('p', { class: 'hint' }, lead, el('button', { type: 'button', class: 'linkb', style: 'margin-left:0', onclick: () => copy(msg, 'Copied. Send it to ' + who) }, label)), box); };
  // W154: a meeting that is called off. We cannot notify anyone, and a deleted poll leaves the meeting in the guests' calendars without a word.
  const callOff = lead => { const f = up(poll.finalSlot) && poll.finalSlot;
    return msgLine(lead, 'Copy a cancellation message', '“' + iso(poll.title) + '” ' + (f ? 'is cancelled. It was planned for:\n' + finalZones().map(z => zcity(z) + ': ' + zfull(f, z)).join('\n') + '\nIf it is in your calendar, please remove it.' : 'will not take place, so you don’t need to answer the poll.'), 'your guests', 'calloff'); };
  // W156: some answered, some did not. The page notifies nobody, and the only text to send was the first invitation again. No names in it: it is made for a group chat.
  // W157: also when nobody answered and the organizer comes back (cameBack).
  const remind = () => msgLine(votes.length ? 'Still waiting for someone? ' : 'Already sent it? ', 'Copy a reminder', 'Reminder: “' + iso(poll.title) + '” (' + durFmt(poll.duration) + ') still needs ' + (votes.length ? 'an answer from some of you. If you have not replied yet, please' : 'your answer. Please') + ' tap the times that work for you:\n' + BASE + '#/p/' + id + '\nTimes are shown in your own time zone.', 'your guests', 'remind');
  const cantCome = () => { if (isOrg || !up(poll.finalSlot)) return '';
    const mineNow = votes.some(v => isMe(v.name)), oz = poll.orgTz || tz;
    const msg = 'I can’t make “' + iso(poll.title) + '” on ' + zfull(poll.finalSlot, oz) + (oz === tz ? '' : ' (' + zfull(poll.finalSlot, tz) + ' for me)') + '. Could we find another time?\n' + BASE + '#/p/' + id;
    return msgLine((mineNow || late ? '' : 'The organizer already picked this time, so the poll takes no more answers. ') + 'Can’t come? ', 'Copy a message for the organizer', msg, 'the organizer', 'nocome'); };
  const change = on => { chg = on; news = ''; draw(); if (!on) return showFinal(); const h = document.querySelector('.chg'); h.scrollIntoView({ block: 'start' }); h.querySelector('button').focus({ preventScroll: true }); };
  // W56: one picker for the whole visit. A new one per redraw closed itself after every ◀ ▶ or map tap, and the next tap hit the time grid.
  const zpick = tzPicker(tz, z => { tz = z; ls('tz', z === MY_TZ && !NICK[z] ? '' : z + '|' + (NICK[z] || '')); draw(); });
  // W64: a marked time in a day column cut off by the edge of a phone is scrolled into view, from a column start and no further than needed.
  function showMine() {
    const g = root.querySelector('.days'), x = g?.querySelector('.slot.mine'); if (!x) return; const cols = [...g.children], k = cols.indexOf(x.parentNode);
    const seenAll = b => { const r = b.getBoundingClientRect(), v = g.getBoundingClientRect(); return r.left >= v.left - 1 && r.right <= v.right + 1; };
    if ([...g.querySelectorAll('.slot.mine')].some(seenAll)) return;
    for (let i = 0; i <= k && !seenAll(x); i++) g.scrollLeft = cols[i].offsetLeft - cols[0].offsetLeft;
  }
  // W149: when the meeting is over, the final card stops offering calendar buttons and offers the organizer the next poll instead.
  let ended = false; const isOver = () => !!poll.finalSlot && Date.parse(poll.finalSlot) + poll.duration * 6e4 <= Date.now();
  function draw() {
    ended = isOver(); const wasX = root.querySelector('.days')?.scrollLeft || 0; // W64: a redraw (Save, zone change) used to jump back to the first day
    const f = document.activeElement, fs = root.contains(f) && (f.dataset.s ? '[data-s="' + f.dataset.s + '"]' : f.closest('.tzbtn, .tzpanel') ? '.tzbtn' : '');
    seen(); const c = counts(), max = Math.max(1, ...Object.values(c).map(a => a.length));
    const live = coming(), gone = poll.slots.length - live.length; const days = {}; live.forEach(s => (days[TZ.dateKey(s, tz)] ||= []).push(s));
    // W178: the buttons show only the start; for a meeting over an hour nothing told a guest that a yes to 4 PM is a yes until 7 PM.
    const grid = el('div', { class: 'days' }), hol = live.some(hday);
    for (const arr of Object.values(days)) grid.append(el('div', { class: 'col' }, el('h3', {}, TZ.fmtDay(arr[0], tz), hol ? el('span', { class: 'hd' }, hday(arr[0]) ? '📅 holiday' : '\u00a0') : ''), ...arr.map(s => { const n = (c[s] || []).length;
      return el('button', { type: 'button', class: 'slot' + (mine.has(s) ? ' mine' : ''), 'data-s': s, 'aria-label': TZ.fmtDay(s, tz) + ', ' + longEnd(ztime(s, tz), s, tz, poll.duration) + (atNight(s, tz, poll.duration) ? ', ' + nightTxt(s, tz, poll.duration) : '') + (hday(s) ? ', ' + holIn() : '') + (n ? ', ' + n + ' yes' : ''), 'aria-pressed': mine.has(s), title: (c[s] || []).join(', ') || 'No votes yet', style: 'background:rgba(29,99,237,' + (n ? (0.07 + 0.4 * n / max).toFixed(2) : 0) + ')' }, ztime(s, tz) + (atNight(s, tz, poll.duration) ? ' 🌙' : ''), el('small', {}, n ? n + ' yes' : '\u00a0')); })));
    // Scroll cue: when days overflow sideways, fade the right edge and say how many days are hidden (only while there is more to see); ‹ › = dayPager.
    const vhint = el('p', { class: 'vhint nohint', 'aria-live': 'polite' }, ''), vrow = dayPager(grid, vhint, () => grid.children, () => 0);
    const cue = () => { const over = grid.scrollWidth - grid.clientWidth > 4, more = over && grid.scrollWidth - grid.clientWidth - grid.scrollLeft > 4; grid.classList.toggle('more', more); vhint.classList.toggle('nohint', !over);
      // W67: a day cut by the left edge fades too, exactly as wide as what is left of it: a whole day (e.g. a saved time scrolled to the edge) is never dimmed.
      const L = grid.getBoundingClientRect().left, cutBy = over && [...grid.children].map(c => c.getBoundingClientRect()).find(b => b.left < L - 4 && b.right > L); grid.classList.toggle('cut', !!cutBy); grid.style.setProperty('--cut', (cutBy ? Math.min(cutBy.right - L, grid.clientWidth * .12) : 0) + 'px'); rfade(grid, grid.children);
      if (!over) return vrow.upd(over); const r = grid.getBoundingClientRect(), hid = [...grid.children].filter(c => { const b = c.getBoundingClientRect(); return b.left + b.width / 2 > r.right; }).length;
      const lost = [...grid.children].filter(c => { const b = c.getBoundingClientRect(); return b.left + b.width / 2 < r.left; }).length;
      vrow.upd(over, more, hid, lost); };
    grid.addEventListener('scroll', cue, { passive: true }); requestAnimationFrame(cue); if (window.ResizeObserver) new ResizeObserver(cue).observe(grid);
    taps(grid, '.slot', b => setSlot(b, !mine.has(b.dataset.s)));
    grid.addEventListener('pointerdown', e => { const b = e.target.closest('.slot'); if (!b || e.pointerType === 'touch') return; paint = !mine.has(b.dataset.s); setSlot(b, paint); });
    grid.addEventListener('pointermove', e => { if (paint === null) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.slot'); if (b && mine.has(b.dataset.s) !== paint) setSlot(b, paint); });
    const endPaint = () => { paint = null; }; window.addEventListener('pointerup', endPaint); window.addEventListener('pointercancel', endPaint);
    keyClicks(grid, '.slot', b => setSlot(b, !mine.has(b.dataset.s)));
    // Guest cities under each best time (organizer's saved guest zones + voters' zones): pick a final time knowing who'd be up at night.
    const gzs = [...new Set([poll.orgTz, ...pz, ...votes.map(v => v.tz)].filter(z => typeof z === 'string' && z !== tz))].filter(z => { try { TZ.fmtTime(poll.slots[0], z); return true; } catch { return false; } });
    // 12-21: every city is listed (a 5-city cap hid a 6th guest's midnight), and equal votes rank the slot with fewer cities asleep first.
    const nights = s => [tz, ...gzs].filter(z => atNight(s, z, poll.duration)).length;
    // W42: with a final time set, this list holds only the OTHER times (it used to be headed 'Best times so far' and could contradict the final card).
    const alt = poll.finalSlot && !chg;
    const ranked = Object.entries(c).filter(e => up(e[0]) && !(alt && e[0] === poll.finalSlot)).sort((a, b) => b[1].length - a[1].length || nights(a[0]) - nights(b[0]) || a[0].localeCompare(b[0])), all = ranked.splice(0); ranked.push(...all.slice(0, bestN));
    const gline = s => gzs.length ? el('span', { class: 'gz' }, gzs.map(z => zcity(z) + ' ' + (TZ.dateKey(s, z) !== TZ.dateKey(s, tz) ? TZ.fmtDay(s, z).split(',')[0] + ' ' : '') + longEnd(ztime(s, z), s, z, poll.duration) + (atNight(s, z, poll.duration) ? ' 🌙' : '')).map(t => t.replace(/ /g, '\u00a0')).join(' · ')) : '';
    const best = el('ol', { class: 'best' }, ranked.map(([s, ns]) => el('li', {}, el('b', {}, longEnd(zfmt(s, tz), s, tz, poll.duration)), ' — ' + (ns.length === votes.length ? '✅ everyone who replied (' + ns.length + ')' : ns.length + '/' + votes.length + ' · can\'t: '), ns.length === votes.length ? '' : asis(votes.filter(v => !ns.includes(v.name)).map(v => v.name)), ' ', gline(s), offLine(s, [tz, ...gzs], 'gz'), chg && s === poll.finalSlot ? el('span', { class: 'gz' }, 'This is the final time now.') : isOrg && (chg || !poll.finalSlot) ? el('button', { type: 'button', class: 'sec', 'aria-label': 'Pick this time: ' + zfmt(s, tz), disabled: !!busy && busy !== s, onclick: () => finalize(s) }, busy === s ? 'Setting…' : 'Pick this time') : '')));
    // W105: the list is the only place to pick a final time, but it stopped at 5 without a word, and with many ties all 5 were on the first day.
    const left = all.length - ranked.length, ties = all.filter(e => e[1].length === all[0][1].length).length;
    const more = left > 0 ? el('div', { class: 'bmore' }, el('p', { class: 'hint' }, ties > ranked.length ? ties + ' times are tied for the most yes votes. ' + (gzs.length ? 'Fewest cities at night first, then the earliest.' : 'Earliest first.') : 'Showing ' + ranked.length + ' of ' + all.length + ' times with a yes.'),
      el('button', { type: 'button', class: 'sec', onclick: () => { const li = root.querySelectorAll('.best li').length; bestN += 10; draw(); const x = root.querySelectorAll('.best li')[li]; x.tabIndex = -1; (x.querySelector('button') || x).focus({ preventScroll: true }); } }, 'Show ' + Math.min(10, left) + ' more time' + (left > 1 ? 's' : ''))) : '';
    // W204: 'Copy times for chat' shows its text when copying is blocked; editing the place hides it (it would hold the old one).
    const chat = hand('your guests'), fin = poll.finalSlot ? el('div', { class: 'card final' }, el('h2', {}, ended ? 'This meeting is over' : '✅ Final time'), late ? el('p', { class: 'late', role: 'status' }, 'The organizer set the final time before you saved, so your ' + late + ' was not added. If this time does not work for you, tell the organizer.') : '', el('p', {}, el('b', {}, longEnd(zfmt(poll.finalSlot, tz), poll.finalSlot, tz, poll.duration)), ' ', el('span', { class: 'nw' }, '(' + durFmt(poll.duration) + ')'), up(poll.finalSlot) && atNight(poll.finalSlot, tz, poll.duration) ? el('span', { class: 'qn' }, ' 🌙 ' + nightTxt(poll.finalSlot, tz, poll.duration)) : ''), up(poll.finalSlot) ? offLine(poll.finalSlot, finalZones()) : '',
      moved && !ended ? el('p', { class: 'newans moved', role: 'status' }, 'The time changed. It was ' + zfmt(moved, tz) + '. ' + (isOrg ? 'Tell your guests: “Copy times for chat” has the new time. ' : '') + 'If the old time is in your calendar, remove it and add this one.') : '',
      el('p', {}, ended ? 'Said yes: ' : 'Can make it: ', el('b', {}, (y => y.length ? asis(y) : 'nobody voted for this exact time')(votes.filter(v => (v.slots || []).includes(poll.finalSlot)).map(v => v.name)))),
      (() => { const no = votes.filter(v => !(v.slots || []).includes(poll.finalSlot)).map(v => v.name); return no.length ? el('p', { class: 'cant' }, ended ? 'Could not make it: ' : 'Can\'t make it: ', asis(no)) : ''; })(),
      outlives([poll.finalSlot]) ? el('p', { class: 'newans closes' }, 'This page closes on ' + closeDay() + ', before the meeting. Add it to your calendar now.') : '',
      (() => { const oz = finalZones().filter(z => z !== tz); return oz.length ? el('div', { class: 'hint fz' }, el('p', {}, (new Set([tz, poll.orgTz, ...votes.map(v => v.tz)].filter(Boolean)).size > 1 ? 'For everyone else:' : 'In other zones:')), el('ul', { class: 'zl' + (poll.duration > 60 ? ' long' : '') }, oz.map(z => el('li', {}, el('span', { class: 'zc' }, zcity(z) + (!isOrg && z === poll.orgTz ? ' (organizer)' : '')), ' ', (longEnd(zfull(poll.finalSlot, z).replace(/ GMT[+-][\d:]+$/, ''), poll.finalSlot, z, poll.duration) + (atNight(poll.finalSlot, z, poll.duration) ? ' 🌙' : '')).replace(/ (?=[AP]M|🌙)/g, poll.duration > 60 ? '\u00a0' : ' '))))) : ''; })(),
      ended ? (isOrg ? el('div', { class: 'next' }, el('p', {}, 'Meeting again? The name, length and cities are filled in for you.'), againLink()) : '') : [isOrg && !chg ? whereRow() : '', el('div', { class: 'calrow' }, el('button', { type: 'button', onclick: () => { el('a', { href: URL.createObjectURL(new Blob([TZ.makeIcs(poll.title, poll.finalSlot, poll.duration, id, finalText(false), BASE + '#/p/' + id, where())], { type: 'text/calendar' })), download: 'meeting.ics' }).click(); toast('No file? Use Google Calendar'); } }, 'Download .ics'),
      el('a', { href: gcal(), target: '_blank', rel: 'noopener', class: 'calbtn' }, 'Add to Google Calendar'), el('button', { type: 'button', class: 'sec', onclick: () => chat[1](finalText(true), 'Copied — paste it in chat or email') }, 'Copy times for chat')), chat[0]], isOrg && live.length && !chg ? el('p', { class: 'hint' }, ended ? 'It did not take place? ' : 'Wrong time, or plans changed? ', el('button', { type: 'button', class: 'linkb', onclick: () => change(true) }, 'Change the time')) : '', isOrg && up(poll.finalSlot) && !chg ? callOff('Called off? ') : '', cantCome(), el('p', { class: 'hint fbk' }, el('a', { href: '../feedback/?from=poll' }, '💬 How did scheduling go? Send a one-line note (anonymous)'))) : '';
    const first = lead && !poll.finalSlot && live.length > 0;
    // W35: everyone answered 'none work' → say so and offer the organizer a next step ('No yes yet' read like nobody had answered).
    const noneFit = live.length > 0 && !poll.finalSlot && votes.length > 0 && votes.every(v => !v.slots.length);
    const other = ranked.some(e => e[0] !== poll.finalSlot);
    const bestCard = chg ? el('div', { class: 'card chg' }, el('h2', {}, 'Pick a different time'), news ? el('p', { class: 'newans news', role: 'status' }, news[0], asis(news[1]), news[2]) : '', el('p', { class: 'hint' }, other ? 'Nothing changes until you pick. Guests are not notified, so tell them the new time.' : 'Nobody said yes to another time that is still to come.'), best, more,
      el('p', {}, el('button', { type: 'button', class: 'sec', onclick: () => change(false) }, 'Keep the current time')), el('p', { class: 'hint' }, 'Need other days or hours? ', againLink())) : alt ? (ranked.length && up(poll.finalSlot) ? el('details', { class: 'card alts', open: altOpen, ontoggle: e => { altOpen = e.currentTarget.open; } }, el('summary', {}, 'Other times people said yes to'), el('p', { class: 'hint' }, 'Not chosen. The final time is ' + zfmt(poll.finalSlot, tz) + '.'), best, more) : '')
      : votes.length || news ? el('div', { class: 'card' }, el('h2', {}, 'Best times so far'), first ? el('p', { class: 'hint' }, asis(poll.title)) : '', news ? el('p', { class: 'newans news', role: 'status' }, news[0], asis(news[1]), news[2]) : '', ranked.length ? [best, more] : noneFit ? el('div', { class: 'nofit' }, el('p', {}, coming()[1] ? 'None of these times work for ' : 'This time does not work for ', votes[1] ? 'anyone who replied (' + votes.length + ')' : asis(votes[0].name), '.'), isOrg ? el('p', {}, 'Offer other days or hours: ', againLink()) : '') : el('p', {}, live.length ? 'No yes yet for the times still to come.' : 'Every time people said yes to has passed.'), votes.length ? el('p', { class: 'hint' }, 'Replied: ', asis(votes.map(v => v.name))) : '', isOrg && votes.length && live.length && !noneFit ? remind() : '') : '';
    root.replaceChildren(
      // W214: the organizer tries a guest's link: here it is the organizer page, so say whose link it is before a trial tap is saved as that guest's answer.
      isOrg && q.get('as') && q.get('as') !== ls('name') && !poll.finalSlot && live.length ? el('p', { class: 'newans trial', role: 'status' }, 'This is the link for ', asis(q.get('as')), '. Saving here answers for them. To see their page, open it in a private window.') : '',
      first ? bestCard : '',
      isOrg && !poll.finalSlot && live.length ? organizerPanel() : '',
      quickCard(),
      el('div', { class: 'card pinfo' }, el('h2', {}, asis(poll.title)), el('p', { class: 'hint' }, durFmt(poll.duration) + ' · ' + votes.length + ' ' + (votes.length === 1 ? 'person has' : 'people have') + ' replied'),
        el('label', {}, 'Times shown in'), zpick,
        !isOrg && !poll.finalSlot && live.length && tz !== MY_TZ ? el('p', { class: 'hint tzn' }, 'Saving your times also tells the organizer you are on ' + zlabel(tz) + ' time.') : ''),
      chg ? bestCard : '', fin,
      poll.finalSlot ? '' : !live.length ? el('div', { class: 'card', role: 'status' }, el('h2', {}, 'All times in this poll have passed'), el('p', {}, isOrg ? 'No final time was set. Start a new poll with fresh days.' : 'Ask the organizer for new times.'), isOrg ? againLink() : '')
        : el('div', { class: 'card' }, el('h2', {}, live[1] ? 'Tap every time that works for you' : 'Does this time work for you?'), pre.some(i => poll.slots[i]) && !pre.some(i => up(poll.slots[i])) ? el('p', { class: 'newans', role: 'status' }, 'The time in your link has already passed. Pick from the times below.') : '', gone ? el('p', { class: 'hint' }, gone + ' earlier time' + (gone > 1 ? 's have' : ' has') + ' passed and ' + (gone > 1 ? 'are' : 'is') + ' hidden.') : '', poll.duration > 60 ? el('p', { class: 'hint startn' }, 'These are start times. The meeting lasts ' + durFmt(poll.duration) + ': ' + ztime(live[0], tz) + ' means ', el('span', { class: 'nw' }, longEnd(ztime(live[0], tz), live[0], tz, poll.duration)), '.') : '', keptCue(), vrow, grid, isOrg ? '' : el('p', { class: 'hint none' }, noTxt() + '? Save without picking any.'), el('p', { class: 'hint vlg' }, el('span', { class: 'sw swm', 'aria-hidden': 'true' }), (hc ? '✓' : 'Green ✓') + ' = your picks · ', el('span', { class: 'sw swh', 'aria-hidden': 'true' }), (hc ? 'a number under a time = how many said yes' : 'darker blue = more people said yes') + (live.some(x => atNight(x, tz, poll.duration)) ? ' · 🌙 = ' + (poll.duration > 60 ? 'all or part is ' : '') + 'night for you' : '') + (hol ? ' · 📅 = ' + holIn() : '') + '.' + (!live[1] || matchMedia('(hover:none)').matches ? '' : ' Tip: with a mouse, drag across several times.')), isOrg ? '' : el('p', { class: 'hint seen' }, 'Anyone with this link can see your name, times and time zone. ', el('a', { href: 'privacy/', target: '_blank' }, 'Privacy'))),
      first || chg ? '' : bestCard,
      isOrg && (poll.finalSlot || !live.length) ? organizerPanel() : '',
      orgHelp(), undoLine(), ownCard());
    if (wasX) grid.scrollLeft = wasX;
    const shut = poll.finalSlot || !live.length; bar.replaceChildren(...(shut ? [] : [dupMsg, fixMsg, failMsg, el('div', {}, name, saveBtn)])); bar.style.display = shut ? 'none' : ''; updBar(); if (fs) (f.isConnected ? f : root.querySelector(fs))?.focus({ preventScroll: true });
  }
  // Re-read answers before setting the final time; stop only when a new answer cannot make it, or (W128) when fewer people can: a guest took their answer back.
  let news = '', busy = '', delSent = false, finSent = false; // …Sent = a request went out and no answer came back: it may have worked
  const voteKey = v => v.name + '|' + [...v.slots].sort().join(',');
  async function pull() { const d = await api('GET', '/api/polls/' + id), was = votes, old = new Set(was.map(voteKey)); votes = d.votes; Object.assign(poll, d.poll); return [votes.filter(v => !old.has(voteKey(v))), was.filter(v => !votes.some(x => x.name === v.name))]; }
  // W72: while one pick is on its way the button says so and the others wait: a second pick used to replace the first without a word.
  async function finalize(s) {
    if (busy) return; busy = s; news = ''; draw(); const was = poll.finalSlot, yes = () => votes.filter(v => v.slots.includes(s)).length, had = yes();
    try {
      const [fresh, left] = await pull(); finSent = false; if (poll.finalSlot !== was || !up(s)) busy = '';
      const no = fresh.filter(v => !v.slots.includes(s)).map(v => v.name);
      if (poll.finalSlot !== was) { chg = false; toast(poll.finalSlot === s ? (was ? 'Final time changed ✓' : 'Final time set ✓') : was ? 'The final time was already changed' : 'A final time was already set'); draw(); return showFinal(); }
      if (!up(s)) { toast('That time has already passed'); return draw(); }
      if (no.length || yes() < had && left.length) { busy = ''; news = no.length ? ['New since you opened this page: ', no, ' can\'t make ' + zfmt(s, tz) + '. Nothing is set yet. Check the list, then pick again.'] : ['Since you opened this page, this answer was removed: ', left.filter(v => v.slots.includes(s)).map(v => v.name), '. Nothing is set yet.' + (votes.length ? ' Check the list, then pick again.' : '')]; draw(); land('.news'); return document.querySelector('.news')?.scrollIntoView({ block: 'center' }); }
      finSent = true; poll.closes = (await api('POST', '/api/polls/' + id + '/finalize', { orgToken: org, slot: s })).closes; finSent = false; busy = ''; poll.finalSlot = s; chg = false; news = ''; try { LS.setItem('org_' + id, org); } catch {} toast(was ? 'Final time changed ✓' : 'Final time set ✓'); draw(); showFinal();
    } catch (e) { busy = ''; if (goneNow(e) || refused(e)) return; if (e.said) finSent = false; const d = was ? 'changed' : 'set'; news = [whyNot(e, 'The final time was not ' + d, finSent && 'the final time was ' + d), [], '']; draw(); land('.news'); document.querySelector('.news')?.scrollIntoView({ block: 'center' }); }
  }
  function refused(e) {
    if (!/not the organizer/i.test(e.message)) return false;
    let own; try { const k = 'org_' + id; if (LS.getItem(k) === org) { LS.removeItem(k); LS.setItem('myPolls', JSON.stringify(MYP.load().filter(x => x.id !== id))); } own = LS.getItem(k); } catch {}
    if (!here()) return true;
    badKey = 'That organizer link did not work: its private key is wrong or was cut off. Nothing was changed. ' + (own ? 'This browser has another key for this poll and uses it now, so please try again.' : 'You can still answer as a guest. To manage the poll, open the full link: on the device where you made it, use “Copy organizer link”.');
    history.replaceState(null, '', '#/p/' + id); render().then(() => scrollTo(0, 0)); return true;
  }
  // Coming back to an open organizer tab shows the answers that arrived meanwhile (never while typing in a field).
  const onBack = async () => {
    if (!root.isConnected) return document.removeEventListener('visibilitychange', onBack);
    if (!document.hidden && !poll.finalSlot) lapse();
    if (!document.hidden && !isOrg && !poll.finalSlot) return guestBack();
    if (document.hidden || root.contains(document.activeElement) && document.activeElement.matches('input, textarea')) return;
    const was = poll.finalSlot;
    try { const n = (await pull()).flat().length; if (was) { if (poll.finalSlot !== was) { chg = false; draw(); } else if (isOver() !== ended) draw(); } else if (n || poll.finalSlot || isOrg && cameBack() !== backSeen) { lead = votes.length > 0; draw(); } } catch (e) { goneNow(e); }
  };
  document.addEventListener('visibilitychange', onBack);
  // W157: the tab that made the poll holds 'form:<id>'; without it the organizer has come back later, or on another device. Storage blocked: we cannot tell, so no.
  // W158: that tab left open counts as 'come back' one hour after creating (`made`). `backSeen` = what the share card said at the last draw.
  let backSeen = false; const cameBack = () => { try { return !votes.length && !LS.mem && !(Date.now() - JSON.parse(sessionStorage.getItem('form:' + id) || '{}').made < 36e5); } catch { return false; } };
  function organizerPanel() {
    const link = BASE + '#/p/' + id; let names = ''; backSeen = cameBack();
    const okZ = z => { try { TZ.fmtFull(poll.slots[0] || new Date().toISOString(), z); return true; } catch { return false; } };
    const me = poll.orgTz && okZ(poll.orgTz) ? poll.orgTz : MY_TZ, zones = [...new Set([me, ...pz, ...votes.map(v => v.tz).filter(Boolean)])].filter(z => typeof z === 'string' && okZ(z));
    // The email holds at most 8 times: spread over the days (12-22 W23: the first 8 could all be on day one).
    const mailSlots = () => {
      const all = poll.slots.map((s, i) => [s, i]).filter(x => up(x[0])); if (all.length <= 8) return all;
      const by = {}; all.forEach(x => (by[TZ.dateKey(x[0], me)] ||= []).push(x)); const spread = (a, k) => Array.from({ length: k }, (_, i) => a[Math.floor((i + 0.5) * a.length / k)]);
      let ds = Object.values(by); if (ds.length > 8) ds = spread(ds, 8); const n = ds.map(() => 0);
      for (let left = 8, i = 0; left; i = (i + 1) % ds.length) if (n[i] < ds[i].length) { n[i]++; left--; } else if (ds.every((d, j) => n[j] >= d.length)) break;
      return ds.flatMap((d, i) => spread(d, n[i])); };
    // W61: one city per line up to 3; from 4 on, cities sharing a date share its line (9 cities made the email 2,270 px tall on a phone). Every link of a personal email carries the name.
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), nb = t => t.replace(/\s/g, '\u00a0');
    const cityTimes = s => { if (zones.length < 4) return zones.map(z => esc(zcity(z)) + ': ' + zfull(s, z) + offTxt(s, z)).join('<br>');
      const by = {}; [...zones].sort((a, b) => TZ.offsetMin(Date.parse(s), a) - TZ.offsetMin(Date.parse(s), b)).forEach(z => { const d = TZ.fmtDay(s, z); (by[d] ||= []).push('<b>' + esc(nb(zcity(z))) + '</b>\u00a0' + nb(zfull(s, z).replace(d + ', ', '')) + offTxt(s, z)); });
      return Object.entries(by).map(([d, c]) => d + ': ' + c.join(' · ')).join('<br>'); };
    const ask = who => (who ? 'Hi ' + iso(who) + ', can' : 'Can') + ' you pick the times that work for you? "' + iso(poll.title) + '" (' + durFmt(poll.duration) + ')', to = who => link + (who ? '?as=' + encName(who) : '');
    const mkText = who => ask(who) + '\n' + to(who) + '\nTimes are shown in your own time zone.';
    const mkHtml = who => { const as = who ? '&as=' + encName(who) : '', total = coming().length, rows = mailSlots().map(([s, i]) => '<tr><td>' + cityTimes(s) + '</td><td><a href="' + link + '?slot=' + i + as + '">Works for me</a></td></tr>').join('');
      return '<p>' + esc(ask(who)) + '</p><table border="1" cellpadding="6" cellspacing="0">' + rows + '</table><p><a href="' + to(who) + '">See all ' + (total > 8 ? total + ' ' : '') + 'options and add more</a> (shown in your own time zone).</p>'; };
    const ta = el('textarea', { readOnly: true, value: mkHtml(), 'aria-label': 'Invite email as HTML' });
    const manual = el('div', { role: 'status' });
    // Copying blocked → show the text, already selected, instead of claiming 'Copied'.
    const share = async (b, msg, plain, html) => {
      if (await copyOut(plain, html)) { manual.replaceChildren(); flash(b, 'Copied ✓'); return toast(msg); }
      const t = el('textarea', { readOnly: true, value: plain, 'aria-label': 'Text to copy', class: 'mancopy', onfocus: () => t.select() });
      manual.replaceChildren(el('p', { class: 'newans' }, 'This browser blocks copying. Press and hold the text below (or press Ctrl+C) to copy it.'), t); t.focus(); t.setSelectionRange(0, plain.length); };
    const copyLink = el('button', { type: 'button', class: 'big', onclick: () => share(copyLink, 'Guest link copied', link) }, 'Copy guest link');
    const copyOrg = el('button', { type: 'button', class: 'sec', onclick: () => share(copyOrg, 'Private organizer link copied', link + '?o=' + org) }, 'Copy organizer link');
    const copySnip = el('button', { type: 'button', class: 'sec', onclick: () => share(copySnip, 'Email snippet copied — paste it into your email', mkText(), mkHtml()) }, 'Copy email snippet');
    const gKey = 'guests_' + id; let saved = ''; try { saved = LS.getItem(gKey) || ''; } catch {}
    const inv = el('textarea', { dir: 'auto', placeholder: 'Guest names, e.g. Mina, Tom', 'aria-label': 'Guest names, separated by commas or new lines', style: 'min-height:70px;font:inherit', value: saved }); const out = el('div', { class: 'chipsrow' }); const allRow = el('div', { class: 'chipsrow' }); const unl = el('p', { class: 'unlisted', role: 'status', hidden: true });
    const copyHtml = (html, plain, btn) => share(btn, 'Personal email copied — paste it into an email to this guest', plain, html);
    const replied = new Set(votes.map(v => v.name.trim().toLowerCase()));
    const guestNames = () => readGuests(inv.value, replied);
    const renderGuests = save => { const ns = guestNames(); // only typing saves: a tab that merely followed the other one wrote an older text over what was being typed there
      if (save) try { inv.value.trim() ? LS.setItem(gKey, inv.value) : LS.removeItem(gKey); saved = LS.getItem(gKey) || ''; } catch {}
      out.replaceChildren(...ns.map(n => { const done = replied.has(n.toLowerCase()); const b = el('button', { type: 'button', class: 'sec' + (done ? ' replied' : ''), onclick: () => copyHtml(mkHtml(n), mkText(n), b) }, el('span', {}, (done ? '✓ ' : '') + 'Copy email for ', asis(n))); if (done) b.title = n + ' already replied'; return b; }));
      const wait = ns.filter(n => !replied.has(n.toLowerCase()));
      const all = el('button', { type: 'button', onclick: () => share(all, 'Personal links copied — paste each line to that guest', (wait.length ? wait : ns).map(n => n + ': ' + link + '?as=' + encName(n)).join('\n')) }, wait.length && wait.length < ns.length ? 'Copy links for ' + wait.length + ' still waiting' : 'Copy all personal links');
      allRow.replaceChildren(...(ns.length ? [all, el('span', { class: 'hint' }, ns.length - wait.length + ' of ' + ns.length + ' replied')] : []));
      // W25: a guest invited as 'Tmo' who answered as 'Tom' looked unanswered. We store no old names, so show the unlisted replies and let the organizer match them.
      const on = new Set(ns.map(n => n.toLowerCase())), extra = wait.length ? votes.map(v => v.name.trim()).filter(n => !on.has(n.toLowerCase()) && n !== ls('name')) : [];
      unl.hidden = !extra.length; unl.replaceChildren(...(extra.length ? ['Also replied, but not on your list: ', asis(extra), '. If that is one of your guests, correct the name above so you don’t remind them again.'] : [])); };
    const named = !!saved; inv.addEventListener('input', () => renderGuests(true)); renderGuests();
    other = () => { let v = saved; try { v = LS.getItem(gKey) || ''; } catch {} if (inv.isConnected && v !== saved) { inv.value = saved = v; renderGuests(); } }; // each tab saves the whole box: names typed in one were erased by the next key in the other
    const body = [el('div', { class: 'chipsrow sharebtns' }, copyLink, copySnip), manual, !poll.finalSlot && coming().length && cameBack() ? remind() : '',
      ...fixRow(),
      !poll.finalSlot && outlives(coming()) ? el('p', { class: 'newans closes' }, 'This poll page closes on ' + closeDay() + ', before some of your times. A new answer or picking the final time keeps it open for 30 more days.') : '',
      el('p', { class: 'hint' }, 'Guests open the link, tap the times that work in their own time zone, and add their name. ' + (coming().length > 8 ? 'The email snippet lists 8 of your ' + coming().length + ' times, spread over the days,' : 'The email snippet lists each option') + ' in ' + (zones.length > 1 ? 'your guests’ cities' : zcity(me) + ' time') + ' with a "Works for me" link that opens the poll with that time selected.'), el('details', {}, el('summary', {}, 'Preview email HTML'), ta),
      el('details', named ? { open: true } : {}, el('summary', {}, 'Personal emails per guest: one tap to answer'), el('p', { class: 'hint' }, 'Each guest gets their own email or chat link with their name filled in. You can paste the “To” line of an email: only the names are used. ✓ marks guests who replied; names stay on this device.'), inv, unl, allRow, out),
      el('p', { class: 'hint' }, LS.mem ? 'This browser does not keep site data, so it will forget that you organize this poll. Keep your private organizer link to manage it later. Don’t send it, or the address of this page, to guests: use “Copy guest link”.' : 'This browser remembers that you organize this poll. To ' + (poll.finalSlot ? 'manage it' : 'pick the final time') + ' from another device, keep your private organizer link. Don’t send it to guests.'),
      el('div', { class: 'chipsrow' }, copyOrg),
      el('details', { class: 'delpoll' }, el('summary', {}, 'Delete this poll'), el('p', { class: 'hint' }, 'Removes the poll and every answer from our live database now (otherwise it is deleted automatically 30 days after the last activity). Our host’s restore history drops them within 7 days. Guests’ links will stop working. You cannot undo this.'), up(poll.finalSlot || poll.slots.find(up)) ? callOff('Guests are not told. Send them a message first: ') : '',
        el('button', { type: 'button', class: 'sec', onclick: delPoll }, 'Delete poll and all answers'))];
    // 12-13 product: once the final time is set, the share card is secondary → collapsed card below the final card (guests' link still one tap away)
    return poll.finalSlot || !coming().length ? el('details', { class: 'card orgdone' }, el('summary', {}, 'Poll link, guest emails & delete'), ...body)
      : el('div', { class: 'card', style: 'border-color:var(--accent)' }, el('h2', {}, lead ? 'Share it with more guests' : cameBack() ? 'No answers yet' : '🎉 Your poll is ready — share it'), ...body);
  }
  const forget = i => { try { ['org_', 'zones_', 'tz_', 'fin_', 'guests_', 'where_'].forEach(k => LS.removeItem(k + i)); MYP.hide(i); ['form:', 'old:'].forEach(k => sessionStorage.removeItem(k + i)); } catch {} };
  // W135: a wrong name, city, day or hour seen right after creating. The form as it was sent is kept in this tab only ('form:<id>') and comes back as a draft; a poll cannot be edited, so the corrected one gets its own link.
  function fixRow() {
    const get = k => { try { return sessionStorage.getItem(k + id) || ''; } catch { return ''; } }, form = get('form:'), old = get('old:'); let oldOrg = ''; try { oldOrg = old && LS.getItem('org_' + old) || ''; } catch {}
    const say = el('span', {}, 'This is the corrected poll. The first version still has its own link.');
    let sent = false; const del = oldOrg && el('button', { type: 'button', class: 'chipb', onclick: async () => {
      if (!del.dataset.armed) { del.dataset.armed = '1'; del.textContent = 'Tap again to delete it'; return; }
      del.disabled = true; sayAt(del); let post = false;
      try { const d = await api('GET', '/api/polls/' + old); // someone may have answered the first link meanwhile: never delete an answer nobody has seen
        if (d.votes.length) { say.textContent = 'The first version already has an answer (' + d.votes.map(v => v.name).join(', ') + '), so it was not deleted.'; del.replaceWith(el('a', { href: '#/p/' + old, class: 'chipb' }, 'Open it')); return; }
        sent = false; post = true; await api('POST', '/api/polls/' + old + '/delete', { orgToken: oldOrg }); } catch (x) { if (!x.gone) { sent ||= post && !x.said; del.disabled = false; return sayAt(del, whyNot(x, 'The first version was not deleted', sent && 'the first version was deleted')); } }
      forget(old); try { sessionStorage.removeItem('old:' + id); } catch {} del.remove(); say.textContent = '✓ The first version is deleted. Only this link works now.';
    } }, 'Delete the first version');
    return [del ? el('p', { class: 'linkcue oldver', role: 'status' }, say, del) : '', votes.length || poll.finalSlot ? '' : el('p', { class: 'hint fixrow' }, 'Wrong name, city, day or hour? ', form ? el('button', { type: 'button', class: 'chipb', onclick: () => {
      try { sessionStorage.setItem('draft:', JSON.stringify({ ...JSON.parse(form), once: '', fix: id })); } catch {} location.hash = '#/'; scrollTo(0, 0); } }, 'Fix it') : againLink())];
  }
  async function delPoll(e) {
    const b = e.currentTarget; if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to delete for everyone'; return; }
    // W72: 'gone' on a second try means the first one worked and only its reply was lost.
    if (b.dataset.busy) return; b.dataset.busy = '1'; b.textContent = 'Deleting…'; sayAt(b); const again = delSent;
    try { await api('POST', '/api/polls/' + id + '/delete', { orgToken: org }); } catch (x) { if (!(x.gone && again)) { if (!goneNow(x) && !refused(x)) { delete b.dataset.busy; delSent ||= !x.said; b.textContent = 'Tap again to delete for everyone'; sayAt(b, whyNot(x, 'The poll was not deleted', delSent && 'the poll was deleted')); } return; } }
    forget(id); dropDraft(); toast('Poll deleted'); if (here()) location.hash = '#/';
  }
  // W66: a guest who comes back finds the times saved before; on a late day they used to start off the screen. Needs the page to be laid out first.
  requestAnimationFrame(showMine);
  draw(); const wrap = el('div', {}, badKey ? el('p', { class: 'newans', role: 'alert' }, badKey) : '', root); badKey = ''; document.body.append(bar); return wrap;
}

// W78: a poll that answers after the visitor went back or opened another one must not replace the page they are on. Only the latest render() draws; an older one returns false.
// W148: every poll had the start page's tab title, so open tabs, bookmarks, the history and a printed page could not be told apart. Browser only: /meet/ loads no counter that reads the title (GoatCounter's script would).
let turn = 0, tabName = ''; const TITLE = document.title, tab = () => { document.title = tabName ? tabName + ' · Overlap' : TITLE; };
async function render() {
  const my = ++turn; tabName = ''; tab(); keepDraft?.(); keepDraft = null;
  const poll = /^#\/p\//.test(location.hash); document.getElementById('hero').style.display = poll ? 'none' : ''; document.getElementById('lead').style.display = poll ? 'none' : ''; document.getElementById('faq').style.display = poll ? 'none' : '';
  document.querySelectorAll('.bar, .fcta').forEach(b => b.remove());
  // W78: a name ends the personal link, so glued '.' or ')' became part of it ('Mina.'). Our links write these signs as %2E, %29 (encName): a bare one is not the name's.
  const h = location.hash.replace(/^#/, '').replace(/([?&]as=[^&]*?)[.,;:!?)\]'*~]+$/, '$1'); const [path, qs] = h.split('?'); const q = new URLSearchParams(qs || ''); const m = path.match(/^\/p\/([a-z0-9]+)/);
  // W75: chat and mail apps glue the text around a link to it ('…abc.', '…abc)', '…abc에서'). The guest then got the empty 'make a poll' form. Read the id, drop the rest, also behind the organizer key.
  if (q.get('o')) q.set('o', q.get('o').match(/^[a-z0-9]*/i)[0]);
  if (m && path !== m[0]) history.replaceState(null, '', '#' + m[0] + (qs ? '?' + qs : ''));
  // W113: Safari's share menu sends rel=canonical, not the address: a poll shared that way opened the empty form. The poll's plain link: no organizer key, no guest name.
  document.querySelector('[rel=canonical]').href = BASE + (m ? '#' + m[0] : location.hash);
  if (m) $app.replaceChildren(el('div', { class: 'card skel', 'aria-busy': 'true' }, el('i'), el('i'), el('i')));
  const view = m ? await viewPoll(m[1], q, () => my === turn) : poll ? loadFail({ gone: 1 }) : viewHome();
  if (my !== turn) return false;
  $app.replaceChildren(view); tab(); return true;
}
// 12-23 W44: a new view starts at the top with focus on its first heading. Focus used to be lost, and an instant answer (before the grey placeholder was drawn) left the page scrolled to the bottom.
window.addEventListener('hashchange', async () => { scrollTo(0, 0); if (await render()) { scrollTo(0, 0); land('#app h2'); } });
render();

// Installable app + offline shell (sw.js passes everything through while online; caches only this page and its scripts).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => {
  navigator.serviceWorker.register('sw.js').then(r => { const w = r.active || navigator.serviceWorker.controller; if (w) w.postMessage('refresh'); }).catch(() => {});
});
