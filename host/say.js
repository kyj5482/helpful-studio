// H7: sentences that change the workspace: add a booking, set a guest's home city, tick a checklist step. Also the answers to questions (H17). Loaded by app.js when the question box is first used (size budget).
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
// Where a rental's name stands in a question, as a whole word: a rental called 'Ten' is not meant by 'often'.
const spot = (q, n) => { const t = q.toLowerCase(), w = /[a-z0-9]/; n = n.toLowerCase(); for (let i = t.indexOf(n); i >= 0; i = t.indexOf(n, i + 1)) if (!(w.test(n[0]) && w.test(t[i - 1] || '')) && !(w.test(n.at(-1)) && w.test(t[i + n.length] || ''))) return i; return -1; };
const without = (q, u) => { const i = u ? spot(q, name(u)) : -1; return i < 0 ? q : q.slice(0, i) + ' ' + q.slice(i + name(u).length); };
// The cleaners a question names (H18), as written or by the first name. 'will' and 'may' are names only with a capital letter inside the sentence.
function people(q) {
  const K = [...new Set(S.units.map(ck))].filter(Boolean), at = n => { const i = spot(q, n); return i >= 0 && (!/^(will|may)$/i.test(n) || i > 0 && /[A-Z]/.test(q[i])); }, one = k => label(k).split(/\s+/)[0], full = K.filter(k => at(label(k))), F = full.map(k => one(k).toLowerCase());
  return full.concat(K.filter(k => !full.includes(k) && !F.includes(one(k).toLowerCase()) && at(one(k))));
}
// A name nobody has: 'What does Carla clean?' must not be answered with everyone's cleanings.
const stranger = q => (/\b(?:does|do|is|will|should|can|has|for)\s+(?!(?:I|Mon|Tues?|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sep|Oct|Nov|Dec)[a-z]*\b)(\p{Lu}[\p{L}-]*)/u.exec(q) || /\bdoes\s+(?!(?:my|our|the|a|an|any\w*|some\w*|every\w*|each|it|this|that|he|she|who)\b)([\p{L}-]+)\s+(?:have to |need to )?clean\b/iu.exec(q))?.[1];
function answer(q) {
  // The name is taken out before the rules look at the words: 'When is Guest House free?' is not about guests.
  const u = [...S.units].sort((a, b) => name(b).length - name(a).length).find(u => spot(q, name(u)) >= 0), raw = without(q, u), t = raw.toLowerCase(), P = people(raw), U = S.units.filter(x => (!u || x === u) && (!P.length || P.includes(ck(x)))), mine = x => U.includes(x.u), at0 = today();
  const [from, to, when] = /\btomorrow\b/.test(t) ? [plus(at0, 1), plus(at0, 1), 'tomorrow'] : /\b(today|tonight)\b/.test(t) ? [at0, at0, 'today'] : /\bmonth\b/.test(t) ? [at0, plus(at0, 30), 'in the next 30 days'] : [at0, plus(at0, 7), 'in the next 7 days'], inn = d => d >= from && d <= to;
  const add = /^(?:please )?(?:add|new|log|report)(?: an?)? repairs?\b[:,]?\s*(.*)$/i.exec(q);
  if (add) {
    let x = without(add[1], u); x = x.replace(/^\s*(?:(?:for|at|in)\b)?[\s:,-]*|(?:\s+(?:for|at|in))?[\s:,-]*$/gi, '');
    const r = u || (S.units.length === 1 ? S.units[0] : null); if (!r) return 'Which rental? Write for example: add repair ' + esc(name(S.units[0])) + ': shower drips'; if (!x) return 'What is broken? Write for example: add repair ' + esc(name(r)) + ': shower drips';
    const id = S.n++; S.fixes.push({ id, u: r.id, t: x }); back = () => { S.fixes = S.fixes.filter(f => f.id !== id); return 'Undone: the repair is removed.'; }; if (!S.tools.includes('fix')) S.tools.push('fix'); return `Added to <a href="#fix">Repairs</a>: ${esc(name(r))}: ${esc(x)}`;
  }
  // Sentences that change something (say.js). A question is never one: 'Is my guest from Seoul?' must not set a city.
  if (/^(?:please )?(?:(?:add|new|log|enter)(?: an?)?(?: new)? (?:booking|stay|reservation|guest)\b(?!['’])|(?:tick|check off|mark)\b(?!['’]))/i.test(q) || !/\?\s*$|^\s*(?:who|what|when|where|which|how|is|are|does|do|can)\b/i.test(q) && /\bguest\b/.test(t) && /\b(?:is|are|lives?|comes?) (?:from|in)\b|^(?:please )?(?:set|change)\b.*\b(?:city|home)\b/.test(t)) { return SAY(q, u); }
  if (/\b(?:cancel|extend|move|change|remove|delete)/.test(t) && /book|stay|guest|night|date|reserv/.test(t)) return 'I cannot do that by typing. Use Change or Remove next to the booking in the <a href="#turn">Turnover plan</a>. Bookings from a calendar file: change them on the booking site, then choose a new file.';
  if (!U.length) return `${esc(name(u))} is not with ${P.map(k => esc(label(k))).join(' or ')}. Its cleaner: ${ck(u) ? esc(label(ck(u))) : 'nobody named'}. Change it under <a href="#rentals">Rentals</a>.`;
  if (/repair|broken|fix/.test(t)) return list(S.fixes.filter(f => U.includes(unit(f.u))).map(f => esc(name(unit(f.u))) + ': ' + esc(f.t)), 'No open repairs.') + '<p class="muted">To add one: add repair ' + esc(name(U[0])) + ': shower drips</p>';
  if (/towel|sheet|laundry|linen/.test(t)) return K.laundry(U);
  const io = /\b(?:what|which) (?:time|hour)\b/.test(t) && /check(?:s|ed|ing)?[- ]?(in|out)s?\b/.exec(t);
  if (io) return list(U.map(x => { const o = io[1] === 'out', b = of(x.id).find(b => (o ? b.e : b.s) >= at0); return esc(name(x)) + ': ' + (o ? 'checkout by ' : 'check-in from ') + hour(hm(x, io[1])) + (b ? ', next on ' + nice(o ? b.e : b.s) : ''); }), '') + '<p class="muted">Rental time. Change it under <a href="#rentals">Rentals</a>.</p>';
  if (/\bstay(s|ing)?\b|\bsleep(s|ing)?\b/.test(t)) { const [a, z, w] = /\bweek\b/.test(t) || when !== 'in the next 7 days' ? [from, to, when] : [at0, at0, 'tonight']; return list(stays().filter(x => mine(x) && x.b.s <= z && x.b.e > a).map(({ u, b }) => esc(name(u)) + ' · ' + nice(b.s) + ' to ' + nice(b.e) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'Nobody stays ' + (w === 'today' ? 'tonight' : w) + '.'); }
  if (!P.length && !/clean/.test(t) && /\bwrite\b|\bmessage|\bcall\b|\btime\b|asleep|awake/.test(t)) return list(stays().filter(x => mine(x) && x.b.g).slice(0, 5).map(x => '<strong>' + esc(name(x.u)) + '</strong> · ' + nice(x.b.s) + '<br>' + guestLine(x)), 'No guest has a home city yet. Add it under <a href="#' + (S.tools.includes('zone') ? 'zone">Guest times' : 'tools">Add tools') + '</a>.');
  const names = P.map(k => esc(label(k))).join(' and '), wk = /\b(?:today|tonight|tomorrow|week|month|next|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)\b/.test(t), cleans = () => {
    const L = turnovers(30).filter(x => mine(x) && inn(x.d)).map(x => nice(x.d) + ' · ' + esc(name(x.u)) + (P.length !== 1 && ck(x.u) ? ' · ' + esc(label(ck(x.u))) : '') + ', checkout ' + hour(hm(x.u, 'out')) + (x.same ? ' <span class="tag">Same day</span>' : ''));
    return list(L, 'No cleanings ' + (names && 'for ' + names + ' ') + when + '.' + ahead('out', U)) + (L.length && P.length === 1 && S.tools.includes('turn') ? `<p class="muted">To send it: “Copy for ${names}” in the <a href="#turn">Turnover plan</a>.</p>` : '');
  };
  // 'Who cleans Oak Barn?', 'Which rentals does Ana clean?'
  if (!wk && (/\bwho\b.*\bclean|\bcleaner\b/.test(t) || P.length && /\b(?:which|what) (?:rental|unit|place|home|house|apartment)s?\b/.test(t))) return list(U.map(x => esc(name(x)) + ': ' + (ck(x) ? esc(label(ck(x))) : 'no cleaner named')), '') + '<p class="muted">Change it under <a href="#rentals">Rentals</a>.</p>';
  if (/clean|turnover|check(s|ed|ing)?[- ]?outs?\b|leav/.test(t)) {
    const no = !P.length && /clean/.test(t) && stranger(raw), K = [...new Set(S.units.map(ck))].filter(Boolean).map(k => esc(label(k)));
    return no ? `No rental has a cleaner called ${esc(no)}. ` + (K.length ? 'Cleaners: ' + K.join(', ') + '. ' : '') + 'Name cleaners under <a href="#rentals">Rentals</a>.' : cleans();
  }
  if (/arriv|check(s|ed|ing)?[- ]?in(s|to)?\b|coming|guests?\b/.test(t)) return list(stays().filter(x => mine(x) && inn(x.b.s)).map(({ u, b }) => nice(b.s) + ', ' + hour(hm(u, 'in')) + ' · ' + esc(name(u)) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'No arrivals ' + when + '.' + ahead('in', U));
  if (/free|empty|vacant|available|open/.test(t)) return list(U.map(x => { const d = freeDay(x.id); return esc(name(x)) + ': ' + (d ? 'next day without a booking is ' + nice(d) : d === '' ? 'no free day in the next 120 days' : 'no bookings added yet'); }), '');
  if (P.length) return cleans(); // 'Where is Ana tomorrow?'
  return 'I did not understand that. I can answer about cleanings (also of one cleaner), arrivals, guest times, free days, laundry and repairs, and I can add a repair, a booking or a guest’s city, or tick a cleaning step: “add repair ' + esc(name(S.units[0])) + ': shower drips”.';
}
window.SAY = (q, u) => {
  const only = u || (S.units.length === 1 ? S.units[0] : null), t = without(q, u), ex = esc(name(u || S.units[0])), eg = nice(plus(today(), 7)).slice(5) + ' to ' + nice(plus(today(), 10)).slice(5);
  const tick = /^(?:please )?(?:tick|check off|mark)\b\s*(.*)$/i.exec(t);
  if (tick) {
    if (!only) return 'Which rental? Write for example: tick laundry at ' + ex;
    const W = trimTail(tick[1].replace(/\b(?:as\s+)?(?:done|finished)\b/gi, ' ')).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w && !/^(the|a|an|and|of|off|step|at|in|for)$/.test(w)), C = checklist(only), low = x => x.toLowerCase();
    const L = W.length ? C.filter(x => W.every(w => low(x).includes(w))) : []; if (L.length !== 1) return (L.length ? 'More than one step fits. Which one?' : 'I found no such step for ' + esc(name(only)) + '. These are the steps:') + list((L.length ? L : C).map(esc), '');
    const D = S.done[only.id] || [], x = L[0], was = S.on[only.id]; if (D.includes(x)) return `“${esc(x)}” is already ticked for ${esc(name(only))}.`;
    ticks(only, [...D, x]); pickU = only.id; need('clean'); back = () => { S.done[only.id] = (S.done[only.id] || []).filter(y => y !== x); if (was) S.on[only.id] = was; return 'Undone: “' + esc(x) + '” is not ticked.'; };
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
