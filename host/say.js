// H7: sentences that change the workspace: add a booking, set a guest's home city, tick a checklist step. Loaded by app.js only when such a sentence is typed (size budget).
// Fixed rules, no AI. What is not understood is named and nothing is changed: a booking at the wrong rental or date is worse than a second try. Every change sets `back`, its Undo.
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const reM = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?', reN = '(\\d{1,2})(?:st|nd|rd|th)?\\b', reY = '(?:,?\\s+(\\d{4})\\b)?', reTo = '\\s*(?:to|until|till|-|–|—)\\s*';
// Every way to write a day becomes '@year-month-day' (year 0 = not said): 'Mar 20', '20 March 2027', '2027-03-20', 'tomorrow', 'Mar 20-24', '20 to 24 Mar'.
function datesIn(t) {
  const M = m => MONTHS.indexOf(m.slice(0, 3)) + 1, tag = (y, m, d) => `@${y || 0}-${m}-${+d}`, full = s => { const [y, m, d] = s.split('-').map(Number); return tag(y, m, d); }, R = (s, f) => { t = t.replace(new RegExp(s, 'g'), f); };
  t = t.toLowerCase(); R('\\b(\\d{4})-(\\d\\d?)-(\\d\\d?)\\b', (_, y, m, d) => tag(+y, +m, d)); R('\\b(?:today|tonight)\\b', () => full(today())); R('\\btomorrow\\b', () => full(plus(today(), 1)));
  R('\\b(?:' + reM + '\\s+)?' + reN + reTo + reN + '\\s+(?:of\\s+)?' + reM + reY, (_, m0, a, b, m, y) => tag(y, M(m0 || m), a) + ' to ' + tag(y, M(m), b));
  R('\\b' + reM + '\\s+' + reN + reTo + reN + '(?!\\s*(?:nights?\\b|' + reM + '))' + reY, (_, m, a, b, _x, y) => tag(y, M(m), a) + ' to ' + tag(y, M(m), b));
  R('\\b' + reM + '\\s+' + reN + reY, (_, m, d, y) => tag(y, M(m), d)); R('\\b' + reN + '\\s+(?:of\\s+)?' + reM + reY, (_, d, m, y) => tag(y, M(m), d));
  R('\\b(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\\.?,?\\s+(?=@)', ''); return t;
}
const DAY = '@(\\d+)-(\\d+)-(\\d+)', real = (y, m, d) => { const s = y + '-' + pad(m) + '-' + pad(d); return m && plus(s, 0) === s ? s : ''; };
const nicer = s => nice(s) + (s.slice(0, 4) === today().slice(0, 4) ? '' : ', ' + s.slice(0, 4));
// → { s, e, rest } or { no: why }. Without a year: the first such stay that is not over.
function stayIn(t) {
  const m = new RegExp('(?:\\b(?:from|on|between)\\s+)?' + DAY + '(?:(?:' + reTo + '|\\s+and\\s+)' + DAY + '|,?\\s*(?:for\\s+)?(\\d{1,2})\\s+nights?\\b)').exec(t);
  if (!m) return { no: /\d\s*[/.]\s*\d/.test(t) ? 'Please write the month by name, like Mar 20: 3/4 can mean two different days.' : 'I need a check-in and a check-out day' };
  const [y1, m1, d1, y2, m2, d2, n] = m.slice(1).map(x => x && +x), y0 = +today().slice(0, 4), rest = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length); let s, e;
  for (const y of y1 ? [y1] : y2 ? [y2 - (m1 > m2 ? 1 : 0)] : [y0 - 1, y0, y0 + 1]) { s = real(y, m1, d1); e = !s ? '' : n !== undefined ? plus(s, n) : real(y2 || y + (m2 < m1 ? 1 : 0), m2, d2); if (s && e && e >= today()) break; }
  if (!s || !e) return { no: 'One of these days is not in the calendar.' }; if (e <= s) return { no: 'Check-out must be after check-in.' }; if (e < today()) return { no: 'That stay is already over.' };
  if (!y1 && !y2 && s > plus(today(), 330)) return { no: 'That stay is already over this year. If you mean ' + s.slice(0, 4) + ', add the year.' };
  return { s, e, rest };
}
const trimTail = x => x.replace(/^[\s:,.;-]+|(?:\s+(?:at|in|on|for|to|and))*[\s:,.;!-]*$/gi, '');
// → [zone, city name] or a sentence that says what to write instead.
function cityIn(x) {
  const q = trimTail(x), L = q ? cityFind(CITIES.map(c => [c[0], c[1], c[2], '', off(Date.now(), c[0])]), q) : [], named = ([, z]) => cityHit(z, q, info(z)[1]) || info(z)[1].split(' / ')[0], low = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const same = L.filter(r => low(named(r)) === low(q.split(',')[0].trim())), r = same.length === 1 ? same[0] : L.length === 1 ? L[0] : null; if (r) return [r[1], named(r)];
  return L.length ? 'Which city? I know ' + L.slice(0, 4).map(r => esc(named(r)) + (info(r[1])[2] ? ', ' + esc(info(r[1])[2]) : '')).join(' · ') + '. Nothing was changed.' : `I do not know the city “${esc(q)}”. Try the nearest big city. Nothing was changed.`;
}
const need = k => { if (!S.tools.includes(k)) S.tools.push(k); };
function setHome(u, b, [z, n]) {
  const L = S.books.filter(x => twin(x, { u: u.id, s: b.s, e: b.e })), was = [L[0].g, L[0].gn], put = (x, g, gn) => { if (g) { x.g = g; x.gn = gn; } else { delete x.g; delete x.gn; } }; for (const x of L) put(x, z, n); need('zone');
  return () => { const N = S.books.filter(x => twin(x, { u: u.id, s: b.s, e: b.e })); if (!N.length || N[0].g !== z || N[0].gn !== n) return 'This was changed again later, so there is nothing to undo.'; for (const x of N) put(x, ...was); return 'Undone: the guest’s home city is ' + (was[0] ? esc(was[1]) + ' again.' : 'not set.'); };
}
window.SAY = (q, u) => {
  const only = u || (S.units.length === 1 ? S.units[0] : null), t = without(q, u), ex = esc(name(u || S.units[0])), eg = nice(plus(today(), 7)).slice(5) + ' to ' + nice(plus(today(), 10)).slice(5);
  const tick = /^(?:please )?(?:tick|check off|mark)\b\s*(.*)$/i.exec(t);
  if (tick) {
    if (!only) return 'Which rental? Write for example: tick laundry at ' + ex;
    const W = trimTail(tick[1].replace(/\b(?:as\s+)?(?:done|finished)\b/gi, ' ')).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w && !/^(the|a|an|and|of|off|step|at|in|for)$/.test(w)), C = checklist(only), low = x => x.toLowerCase();
    const L = W.length ? C.filter(x => W.every(w => low(x).includes(w))) : []; if (L.length !== 1) return (L.length ? 'More than one step fits. Which one?' : 'I found no such step for ' + esc(name(only)) + '. These are the steps:') + list((L.length ? L : C).map(esc), '');
    const D = S.done[only.id] || [], x = L[0]; if (D.includes(x)) return `“${esc(x)}” is already ticked for ${esc(name(only))}.`;
    S.done[only.id] = [...D, x]; pickU = only.id; need('clean'); back = () => { S.done[only.id] = (S.done[only.id] || []).filter(y => y !== x); return 'Undone: “' + esc(x) + '” is not ticked.'; };
    return `Ticked in the <a href="#clean">Cleaning checklist</a>: ${esc(name(only))}: ${esc(x)}`;
  }
  const add = /^(?:please )?(?:add|new|log|enter)(?: an?)?(?: new)? (?:booking|stay|reservation|guest)\b(.*)$/i.exec(t);
  if (add) {
    const how = `. Write for example: add booking ${ex} ${eg} from Seoul`; if (!only) return 'Which rental?' + how.slice(1);
    const d = stayIn(datesIn(add[1])); if (d.no) return d.no + (/\.$/.test(d.no) ? ' Nothing was added.' : how);
    const c = /\b(?:from|lives? in)\s+(.*)$/.exec(d.rest), left = trimTail((c ? d.rest.slice(0, c.index) : d.rest).replace(/\b(?:for|at|in|on|the|an?|my|guests?|who|is|with|and|check-?in|check-?out|stay|booking)\b/g, ' ')).replace(/\s+/g, ' ');
    if (left) return `I did not understand “${esc(left)}”, so nothing was added${how}`;
    let z; if (c) { if (zones !== 2) { loadZones(); return WAIT; } z = cityIn(c[1]); if (typeof z === 'string') return z; }
    const b = { u: only.id, s: d.s, e: d.e }; if (S.books.some(x => twin(x, b))) return 'These dates are already in the plan for ' + esc(name(only)) + '. Nothing was added.';
    const hit = of(only.id).filter(x => x.s < d.e && d.s < x.e); S.books.push({ ...b, src: 'hand', ...(z && { g: z[0], gn: z[1] }) }); pickU = only.id; need('turn'); if (z) need('zone');
    back = () => { const n = S.books.length; S.books = S.books.filter(x => x.src !== 'hand' || !twin(x, b)); return n === S.books.length ? 'This booking is not there any more, so there is nothing to undo.' : 'Undone: the booking is removed.'; };
    return `Added to the <a href="#turn">Turnover plan</a>: ${esc(name(only))}, ${nicer(d.s)} to ${nicer(d.e)}` + (z ? ', guest from ' + esc(z[1]) : '') + (hit.length ? `<br><span class="tag">Bookings overlap</span> ${hit.map(x => nice(x.s) + ' to ' + nice(x.e)).join(', ')}. Check the booking site.` : '');
  }
  // 'The guest at Pine Cabin is from Seoul', 'set the guest city for Pine Cabin to Seoul', with the check-in day when there are several stays.
  const c = /^.*(?:\b(?:from|lives? in|to|as)\b|[:=])\s*(.+)$/i.exec(t); if (!c) return 'Which city? Write for example: guest at ' + ex + ' is from Seoul';
  if (zones !== 2) { loadZones(); return WAIT; }
  const cut = t.length - c[1].length, z = cityIn(datesIn(c[1]).replace(new RegExp(DAY, 'g'), ' ')); if (typeof z === 'string') return z;
  const day = new RegExp(DAY).exec(datesIn(t.slice(0, cut))) || new RegExp(DAY).exec(datesIn(c[1])), fits = s => { const [y, m, d] = s.split('-').map(Number); return !day || (!+day[1] || +day[1] === y) && +day[2] === m && +day[3] === d; };
  const all = stays().filter(x => !u || x.u === u), L = all.filter(x => fits(x.b.s)), line = x => esc(name(x.u)) + ', ' + nicer(x.b.s) + ' to ' + nicer(x.b.e) + (x.b.gn ? ' (now ' + esc(x.b.gn) + ')' : '');
  if (L.length !== 1) return !all.length ? 'No stay' + (u ? ' at ' + ex : '') + ' yet. Write for example: add booking ' + ex + ' ' + eg + ' from ' + esc(z[1]) : (L.length ? 'Which stay?' : 'No stay starts on that day.') + ' Write the rental and the check-in day, for example: guest at ' + esc(name(all[0].u)) + ' ' + nice(all[0].b.s).slice(5) + ' is from ' + esc(z[1]) + list((L.length ? L : all).slice(0, 5).map(line), '');
  const x = L[0]; if (x.b.g === z[0] && x.b.gn === z[1]) return 'Already set: ' + line(x);
  back = setHome(x.u, x.b, z); return `Saved in <a href="#zone">Guest times</a>: ${esc(name(x.u))}, ${nicer(x.b.s)} to ${nicer(x.b.e)}, guest from ${esc(z[1])}`;
};
