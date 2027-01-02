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
  // 'from April to June', 'in June': the month, also when a cleaner is called June.
  q = q.replace(/\b([Ii]n|[Dd]uring|[Ff]rom|to|[Bb]y|[Bb]efore|[Aa]fter|[Uu]ntil|[Tt]hrough|[Tt]his|[Nn]ext|of) (?:[Aa]pril|[Mm]ay|[Jj]une)\b(?! [A-Z])/g, '$1');
  const K = [...new Set(S.units.map(ck))].filter(Boolean), at = n => { const i = spot(q, n); return i >= 0 && (!/^(will|may)$/i.test(n) || i > 0 && /[A-Z]/.test(q[i])); }, one = k => label(k).split(/\s+/)[0], full = K.filter(k => at(label(k))), F = full.map(k => one(k).toLowerCase());
  return full.concat(K.filter(k => !full.includes(k) && !F.includes(one(k).toLowerCase()) && at(one(k))));
}
// A name nobody has: 'What does Carla clean?' must not be answered with everyone's cleanings.
const stranger = q => (/\b(?:does|do|is|will|should|can|has|for)\s+(?!(?:I|Mon|Tues?|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sep|Oct|Nov|Dec)[a-z]*\b)(\p{Lu}[\p{L}-]*)/u.exec(q) || /\bdoes\s+(?!(?:my|our|the|a|an|any\w*|some\w*|every\w*|each|it|this|that|he|she|who)\b)([\p{L}-]+)\s+(?:have to |need to )?clean\b/iu.exec(q))?.[1];
// The days a question names (H19) → null (none), { no: why } or { W: [[first, last], …], when: 'on Fri, Mar 12' }. The answer always names the date, so a host sees which Friday was meant.
const WEEK = 'sun mon tue wed thu fri sat'.split(' ');
// A longer time that is partly booked: how many nights are left.
const nights = (a, z, L) => { let n = 0, f = 0; for (let d = a; d <= z; d = plus(d, 1)) { n++; if (!L.some(b => b.s <= d && d < b.e)) f++; } return n < 2 ? '' : `; ${f || 'none'} of these ${n} nights ${f === 1 ? 'is' : 'are'} free`; };
const when1 = (a, z) => a === z ? 'on the night of ' + nice(a) : 'every night from ' + nice(a) + ' to ' + nice(z);
// Longer times (H21): 'in March', 'next month', 'in 3 days', 'next 2 weeks' → the same '@' days. busy = a cleaner called April, May or June is named: then the word is a month only after 'in', 'this' …
const NUM = 'one two three four five six seven eight nine ten'.split(' '), COUNT = '(a couple of|an?|\\d{1,3}|' + NUM.join('|') + ')', num = n => +n || (/couple/.test(n) ? 2 : NUM.indexOf(n) + 1 || 1);
function spans(t, tag, busy) {
  const at0 = today(), [y0, m0] = at0.split('-').map(Number), first = i => iso(new Date(y0, m0 - 1 + i, 1, 12)), last = i => plus(first(i + 1), -1), R = (s, f) => { t = t.replace(new RegExp(s, 'g'), f); }, two = (a, z) => tag(a) + ' to ' + tag(z); let no = '';
  R('\\bthe (\\d{1,2})(?:st|nd|rd|th) (?:of )?(this|next) month\\b', (m, d, w) => { const s = plus(first(w === 'next' ? 1 : 0), d - 1); return +s.slice(8) === +d ? tag(s) : (no = 'This day is not in the calendar.', m); });
  R('\\b(?:(?:by|until|till|through|before|at) )?(?:the )?(?:end|rest) of (?:the|this) month\\b', () => two(at0, last(0)));
  R('\\b(?:(?:in|within|over|during|for) )?(?:the )?(?:next|coming|following) ' + COUNT + ' (day|week|month)s?\\b|\\bwithin ' + COUNT + ' (day|week|month)s?\\b', (_, a, b, c, d) => two(at0, (b || d) === 'month' ? plus(at0, 30 * num(a || c)) : plus(at0, num(a || c) * ((b || d) === 'week' ? 7 : 1))));
  // 'In 3 days' is that one day; 'in 2 weeks' the calendar week with that day; 'in 2 months' that calendar month.
  R('\\b(?:in )?' + COUNT + ' (day|week|month)s?(?: from (?:now|today))\\b|\\bin ' + COUNT + ' (day|week|month)s?\\b', (_, a, b, c, d) => { const n = num(a || c), k = b || d; if (k === 'day') return tag(plus(at0, n)); if (k === 'month') return two(first(n), last(n)); const x = plus(at0, 7 * n), mo = plus(x, -((new Date(x + 'T12:00').getDay() + 6) % 7)); return two(mo, plus(mo, 6)); });
  R('\\b(before|by|until|till|through|after|from|since|starting) (this|next) month\\b', (_, w, n) => { const i = n === 'next' ? 1 : 0; return /before|by|ti/.test(w) ? w + ' ' + tag(first(i)) : w === 'through' ? w + ' ' + tag(last(i)) : w === 'after' ? two(first(i + 1), last(i + 1)) : two(first(i), last(i)); });
  R('\\b(this|next) month\\b', (_, n) => two(first(n === 'next' ? 1 : 0), last(n === 'next' ? 1 : 0)));
  // A month by name. Without a year: this month or the next one of that name, up to about nine months ahead.
  const idx = (m, y) => { const k = MONTHS.indexOf(m.slice(0, 3)) + 1 - m0, i = y ? (y - y0) * 12 + k : (k + 12) % 12; if (!y && i > 8) no = 'That month is already over this year. If you mean ' + first(i).slice(0, 4) + ', add the year.'; if (i < 0) no = 'That month is over. I only know stays that are not over yet.'; return i; };
  const Y = '(?:,? (?:of )?(\\d{4}))?(?![\\w@])', pre = '(?:in|during|this|next|for|of|by|before|after|until|till|through|from|since|starting|between|and|or|to)';
  R('\\b(?:from|between) ' + reM + Y + '(?:' + reTo + '| and )' + reM + Y, (_, a, y, b, z) => { const i = idx(a, y || z && z - (MONTHS.indexOf(a.slice(0, 3)) > MONTHS.indexOf(b.slice(0, 3)) ? 1 : 0)); let j = z ? idx(b, z) : i + (MONTHS.indexOf(b.slice(0, 3)) - MONTHS.indexOf(a.slice(0, 3)) + 12) % 12; return two(first(i), last(j)); });
  const one = (w, m, y) => { const i = idx(m, y); return /^(?:before|by|until|till)$/.test(w) ? w + ' ' + tag(first(i)) : w === 'through' ? w + ' ' + tag(last(i)) : w === 'after' ? two(first(i + 1), last(i + 1)) : (/^(?:and|or|to)$/.test(w) ? w + ' ' : '') + two(first(i), last(i)); };
  R('\\b(?:by|until|till|through|before) (?:the )?end of ' + reM + Y, (_, m, y) => 'through ' + tag(last(idx(m, y))));
  R('\\b' + (busy ? '(in|during|this|next|of)' : pre.replace('?:', '')) + ' ' + reM + Y, (_, w, m, y) => one(w, m, y));
  if (!busy) R('\\b(january|february|march|april|june|july|august|september|october|november|december)' + Y, (_, m, y) => one('', m, y));
  return { t, no };
}
function daysIn(raw, busy) {
  const at0 = today(), dow = new Date(at0 + 'T12:00').getDay(), y0 = +at0.slice(0, 4), tag = s => '@' + s.split('-').map(Number).join('-'), t0 = raw.toLowerCase(), over = { no: 'That day is over. I only know stays that are not over yet.' };
  if (/\byesterday\b|\b(?:days?|weeks?|months?) ago\b|\b(?:last|past) (?:\w+ (?:days|weeks|months)|week|weekend|night|month|(?:mon|tues|wednes|thurs|fri|satur|sun)day|january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(t0)) return over;
  const mon = plus(at0, 7 - (dow + 6) % 7), nextWeek = /\bnext week\b/.test(t0), full = '(?:mon|tues|wednes|thurs|fri|satur|sun)days?', short = '(?:mon|tues?|wed|thu(?:rs?)?|fri|sat|sun)', lead = '\\b(?:on|this|next|by|before|after|until|till|through|from|between|and|or|to)\\s+|[-–—]\\s*';
  let t = datesIn(t0.replace(/\b(?:the )?day after tomorrow\b/g, plus(at0, 2)));
  const sp = spans(t, tag, busy); if (sp.no) return { no: sp.no }; t = sp.t;
  // Saturday and Sunday; on a Sunday 'this weekend' is only today.
  t = t.replace(/\b(this |next )?weekend\b/g, (_, n) => { const nx = n === 'next '; if (!dow && !nx) return tag(at0); const sat = plus(at0, 6 - dow + (dow === 6 && nx ? 7 : 0)); return tag(sat) + ' to ' + tag(plus(sat, 1)); });
  const weekday = (w, nx) => { const k = WEEK.indexOf(w.slice(0, 3)), d = (k - dow + 7) % 7; return tag(nextWeek ? plus(mon, (k + 6) % 7) : plus(at0, d || (nx ? 7 : 0))); };
  t = t.replace(new RegExp(`\\b(this |next )?(${full})\\b`, 'g'), (_, n, w) => weekday(w, n === 'next ')).replace(new RegExp(`(${lead})(${short})\\b`, 'g'), (_, l, w) => (/this|next/.test(l) ? '' : l) + weekday(w, /next/.test(l)));
  t = t.replace(/\bthe (\d{1,2})(?:st|nd|rd|th)\b(?! (?:night|guest|stay|booking|rental|floor|bed|week))/g, (m, d) => { for (let i = 0; i < 4; i++) { const x = new Date(y0, +at0.slice(5, 7) - 1 + i, 1, 12), s = real(x.getFullYear(), x.getMonth() + 1, +d); if (s && s >= at0) return tag(s); } return m; });
  t = t.replace(new RegExp('\\bbetween\\s+(' + DAY + ')\\s+and\\s+(?=@)', 'g'), '$1 to ');
  const W = [], name1 = x => x === at0 && /\b(?:today|tonight)\b/.test(t0) ? 'today' : x === plus(at0, 1) && /\btomorrow\b/.test(t0) && !/day after tomorrow/.test(t0) ? 'tomorrow' : 'on ' + nicer(x);
  for (const m of t.matchAll(new RegExp('(?:\\b(before|by|until|till|through|after|since|from|starting|week of)\\s+(?:on\\s+)?)?' + DAY + '(?:' + reTo + DAY + ')?', 'g'))) {
    const [y1, m1, d1, y2, m2, d2] = m.slice(2).map(x => x && +x), two = m2 !== undefined; let a = '', z = '';
    for (const y of y1 ? [y1] : y2 ? [y2 - (m1 > m2 ? 1 : 0)] : [y0 - 1, y0, y0 + 1]) { a = real(y, m1, d1); z = !a ? '' : two ? real(y2 || y + (m2 < m1 ? 1 : 0), m2, d2) : a; if (a && z && z >= at0) break; }
    if (!a || !z) return { no: 'This day is not in the calendar.' }; if (z < a) return { no: 'The last day is before the first one.' }; if (z < at0) return over;
    if (!y1 && !y2 && a > plus(at0, 330)) return { no: 'That day is already over this year. If you mean ' + a.slice(0, 4) + ', add the year.' };
    if (!two) { if (m[1] === 'before') { z = plus(a, -1); a = at0; if (z < a) return over; } else if (/^(?:by|until|till|through)$/.test(m[1])) a = at0; else if (m[1] === 'after') { a = plus(a, 1); z = plus(a, 6); } else if (m[1]) z = plus(a, 6); }
    W.push([a < at0 ? at0 : a, z]);
  }
  if (!W.length) { if (nextWeek) W.push([mon, plus(mon, 6)]); else return /(?:^|\s)\d{1,2}\/\d{1,2}\b/.test(t0) ? { no: 'Please write the month by name, like Mar 20: 3/4 can mean two different days.' } : null; }
  return { W, when: W.map(([a, z]) => a === z ? name1(a) : 'from ' + nicer(a) + ' to ' + nicer(z)).join(' and ') };
}
// H23: a cleaning answer can be copied or printed: only the cleaner and the days that were asked. Built again at the tap, so a booking added since then is in it. Not counted as 'told' (S.sent): that plan is always the next 30 days.
const ASKED = [], some = x => { const v = ASKED.push(x) - 1; return `<div class="row"><button data-a="cpsome" data-v="${v}">Copy this list</button><button class="sec" data-a="prsome" data-v="${v}">Print this list</button></div>`; };
function asked(v) {
  const { ids, W, P } = ASKED[v], T = turnovers(9999).filter(x => ids.includes(x.u.id) && W.some(([a, z]) => x.d >= a && x.d <= z)), line = x => turnText([x]) + (P.length !== 1 && ck(x.u) ? ' · ' + label(ck(x.u)) : '');
  return { T, line, head: 'Cleanings' + (P.length ? ' for ' + P.map(label).join(' and ') : ''), days: W.map(([a, z]) => nicer(a) + (a === z ? '' : ' to ' + nicer(z))).join(' and ') };
}
A.cpsome = b => { const { T, line, head, days } = asked(b.dataset.v); copy(b, `${head}, ${days}\n` + (T.map(line).join('\n') || 'None')); return false; };
A.prsome = b => { openFile(b, 'file.js', 'printSome'); return false; };
// H25: who can be written to now. Up to five guests: each with check-in and the good hours, as in Guest times. More: one line per home city, the cities that are awake first, so nobody is left out. A guest who has arrived lives by rental time.
function writeTo(Z, who = '', miss = '') {
  const L = Z.filter(x => x.b.g), no = Z.length - L.length, zl = S.tools.includes('zone') ? '<a href="#zone">Guest times</a>' : '<a href="#tools">Add tools</a>'; if (!Z.length) return 'No stays to write about yet. Add bookings in the <a href="#turn">Turnover plan</a>.'; if (!L.length) return 'No guest has a home city yet. Add it under ' + zl + '.';
  const note = miss + (no ? `<p class="muted">${many(no, 'stay')} without a home city ${no === 1 ? 'is' : 'are'} not in this list. Add the city under ${zl}.</p>` : '');
  if (L.length < 6) return (who ? `<p><strong>${cap(many(L.length, 'guest') + who)}</strong></p>` : '') + list(L.map(x => '<strong>' + esc(name(x.u)) + '</strong> · ' + nice(x.b.s) + '<br>' + guestLine(x)), '') + note; if (zones !== 2) return 'Loading clocks…';
  const now = Date.now(), G = new Map(); for (const x of L) { const on = now >= arrives(x.u, x.b), z = on ? here(x.u) : x.b.g, n = on ? 'Staying now, rental time' : x.b.gn, k = z + n; if (!G.has(k)) G.set(k, { z, n, w: writeAt(z), L: [] }); G.get(k).L.push(x); }
  const R = [...G.values()].sort((a, b) => (a.w ? a.w[0] : Infinity) - (b.w ? b.w[0] : Infinity) || 0), ok = R.filter(g => g.w?.[2]).reduce((n, g) => n + g.L.length, 0);
  return `<p><strong>${ok ? `Good time now for ${ok} of ${L.length} guests${who}` : `Not a good time now for any of ${L.length} guests${who}`}</strong></p>` + list(R.map(g => `<strong>${esc(g.n)}</strong>: ${at(now, g.z)}<br>${!g.w ? 'No waking hours in common today. Schedule the message on the booking site.' : g.w[2] ? `Good now, until ${at(g.w[1], MY)}, your time` : `Write from ${at(g.w[0], MY)} until ${at(g.w[1], MY)}, your time`}<br><span class="muted">${g.L.map(x => esc(name(x.u)) + ', ' + nice(x.b.s)).join(' · ')}</span>`), '') + note;
}
const cap = s => s[0].toUpperCase() + s.slice(1);
// H26: a writing question can name when to write ('tomorrow'), which guests ('arriving on Friday', 'staying now') and their home ('from Seoul'). A day after 'arriving' is the arrival day, any other day is the day to write.
function homesIn(q, Z) {
  const has = [...new Set(Z.map(x => x.b.gn).filter(Boolean))].sort((a, b) => b.length - a.length), names = [], zs = [], miss = []; let r = q;
  // 'Is it a nice time …' is not the city of Nice.
  for (const n of has) { const i = spot(r, n); if (i < 0 || /^(?:nice|mobile|bath|reading|split|cork|hull)$/i.test(n) && !/[A-Z]/.test(r[i]) && !/\b(?:from|in|and|or)\s+$/i.test(r.slice(0, i))) continue; names.push(n); r = r.slice(0, i) + ' ' + r.slice(i + n.length); }
  const find = x => cityFind(CITIES.map(c => [c[0], c[1], c[2], '', off(Date.now(), c[0])]), x).map(c => c[1]), day = new RegExp('^(?:' + reM + '|(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:days?)?)(?![\\p{L}])', 'iu');
  for (const m of r.matchAll(/\bfrom\s+((?:(?!\bfrom\b)[^?!;])*)/gi)) {
    const x = m[1].split(/\b(?:now|today|tonight|tomorrow|on|at|in|this|next|after|before|by|until|till|through|who|that|when|if|for|right|arriv\w*|check\w*|leav\w*|staying|coming|morning|afternoon|evening|night)\b/i)[0], fine = y => y && !day.test(y) && !/^(?:\d|(?:my|our|an?|here|home|noon|then|there|work)\b)/i.test(y), trim = y => trimTail(y.replace(/^[\s,]*(?:(?:the|and|or)\b[\s,]*)*/i, '')), all = trim(x); if (!fine(all)) continue;
    if (zones !== 2) { loadZones(); return null; }
    for (const y of find(all).length ? [all] : all.split(/\s*(?:,|&|\band\b|\bor\b)\s*/i).map(trim).filter(fine)) { const F = find(y), G = Z.filter(z => z.b.g && F.includes(z.b.g)); if (G.length) zs.push(...G.map(z => z.b.gn)); else miss.push(y); }
  }
  return { names: [...new Set([...names, ...zs])], miss, has };
}
// H27: a clock time in a writing question ('at 5 PM tomorrow', 'at 17:30', 'in 2 hours', 'at 9 AM Seoul time', 'at 6 PM their time') gets a yes or no. → { q: the question without it } plus { h, m, whose, z } or { ms }, { no: why } or { many } for a range or two times.
const NOT1 = '(?!\\s*(?:%|[ap]\\.?\\s?m\\b|guests?|nights?|days?|weeks?|months?|rentals?|stays?|hours?|hrs?|min))', CLOCK = '(?:\\b(\\d{1,2})(?:[:.](\\d\\d))?\\s*([ap])\\.?\\s?m\\b\\.?|\\b(\\d{1,2}):(\\d\\d)\\b|\\bat (\\d{1,2})\\b(?![:./\\d])' + NOT1 + '(?:\\s*o.?clock\\b)?|\\b(?:12 )?(noon|midnight)\\b)';
function clockIn(q0, Z) {
  let q = q0, r; const cut = (i, n) => { q = q.slice(0, i) + ' ' + q.slice(i + n); };
  if (r = /\b(?:in|within) (?:(half an)|(an?|\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|a couple of)) (hours?|hrs?|minutes?|mins?)\b(?: from now\b)?/i.exec(q)) { cut(r.index, r[0].length); return { q, ms: Date.now() + (r[1] ? 30 : num(r[2].toLowerCase()) * (/^h/i.test(r[3]) ? 60 : 1)) * 6e4 }; }
  const one = new RegExp(CLOCK, 'gi'), two = new RegExp('(?:\\b(?:from|between)\\s+)?(?:\\bat )?\\b(?:noon|\\d{1,2}(?:[:.]\\d\\d)?\\s*(?:[ap]\\.?\\s?m\\b\\.?)?)\\s*(?:to|and|or|until|till|-|–|—)\\s*(?:at )?(?:\\d{1,2}(?:[:.]\\d\\d)?\\s*[ap]\\.?\\s?m\\b\\.?|\\d{1,2}:\\d\\d\\b|noon\\b|midnight\\b)|\\b(?:before|after|by|until|till|since|past|from)\\s+' + CLOCK, 'i');
  if (r = two.exec(q)) { cut(r.index, r[0].length); q = q.replace(one, ' '); return { q, many: 1 }; }
  const L = [...q.matchAll(one)]; if (!L.length) return { q }; if (L.length > 1) return { q: q.replace(one, ' '), many: 1 };
  r = L[0]; let [, h, m, ap, h2, m2, h3, word] = r; const part = /\b(morning|afternoon|evening|tonight|night)\b/i.exec(q)?.[1].toLowerCase(), said = h ?? h2 ?? h3; m = +(m ?? m2 ?? 0); h = +said;
  if (word) h = /noon/i.test(word) ? 12 : 0; else if (ap) { if (h < 1 || h > 12) h = 99; else h = h % 12 + (/p/i.test(ap) ? 12 : 0); }
  else if (h > 0 && h < 13 && !/^0/.test(said) && !(H24 && h2)) { if (!part) { const t = h + (m ? ':' + pad(m) : ''); return { no: `${t} AM or ${t} PM? Please add AM or PM, like “at ${t} PM”.` }; } h = h % 12 + (part === 'morning' || /night/.test(part) && h % 12 < 6 ? 0 : 12); }
  if (h > 23 || m > 59) return { no: 'This time is not on the clock. Write it like 5 PM or 17:00.' };
  let tail = q.slice(r.index + r[0].length).replace(/^\s*(?:in the (?:morning|afternoon|evening)|at night)\b/i, ''), whose = 'mine', z, zn; q = q.slice(0, r.index).replace(/\b(?:at|around|about|exactly)\s*$/i, '') + ' ' + tail;
  // Whose clock? This device's, unless the question says 'their time', 'rental time' or a city.
  const own = /\b(?:their|his|her|(?:the |my )?guests?['’]?s?['’]?|local|(rental)) (?:(?:own|local|home) )?time\b(?! zone)/i.exec(q), ab = /\b(?:[PMCE][SD]?T|[KJ]ST|GMT|UTC|BST|CES?T|IST|AE[SD]T|HST)\b/.exec(q), has = [...new Set(Z.map(x => x.b.gn).filter(Boolean))].sort((a, b) => b.length - a.length);
  if (own) { whose = own[1] ? 'rental' : 'their'; cut(own.index, own[0].length); }
  else if (ab) return { no: `I do not know the clock “${ab[0]}”. A plain 5 PM is your own time. For another clock write “5 PM their time” or “5 PM Seoul time”.` };
  else {
    let n = has.find(n => { const i = spot(q, n + ' time'); if (i < 0) return 0; cut(i, n.length + 5); return 1; }) || has.find(n => new RegExp('^\\s*in ' + n.replace(/[^\p{L}\p{N} ]/gu, '\\$&') + '(?![\\p{L}])', 'iu').test(tail)), c;
    if (!n && ((c = /(?<![\p{L}])((?:\p{Lu}[\p{L}.'’-]*\s+)*\p{Lu}[\p{L}.'’-]*) time\b/u.exec(q)) || (c = /^\s*in ((?:\p{Lu}[\p{L}.'’-]*\s*)+)/u.exec(tail)))) {
      const w = c[1].replace(/^(?:(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\s+)+/, '').trim(); if (!/^(?:My|Our|Your|Mon|Tues|Wednes|Thurs|Fri|Satur|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:day|uary|ruary|ch|il|e|y|ust|t|tember|ober|ember)?$/.test(w)) {
        if (zones !== 2) { loadZones(); return { wait: 1 }; } const y = cityIn(w); if (typeof y === 'string') return { no: y.replace(/ Nothing was changed\.$/, '') }; [z, zn] = y; if (/time$/.test(c[0])) { const i = q.indexOf(c[0]); cut(i, c[0].length); }
      }
    }
    if (n) { z = Z.find(x => x.b.gn === n).b.g; zn = n; } if (z) whose = 'city'; q = q.replace(/\b(?:my|our) (?:own )?time\b/i, ' ');
  }
  return { q, h, m, whose, z, zn, late: h < 6 && /\btonight\b/i.test(q) || !h && /\btoday\b/i.test(q) };
}
// Is that time good? 9 AM to 9 PM for the guest (rental time from check-in on). A time on the host's own clock is the host's choice; on another clock it must also be 8 AM to 9 PM for the host.
function writeWhen(Z, W, T, who, miss) {
  const L = Z.filter(x => x.b.g); if (!L.length) return writeTo(Z, who, miss); if (zones !== 2) { loadZones(); return 'Loading clocks…'; }
  const now = Date.now(), at0 = today(), clock = (h, m) => hour(pad(h) + ':' + pad(m)), dayOf = p => p.year + '-' + pad(p.month) + '-' + pad(p.day), best = goodHours(now), days = [], rows = [], G = new Map(); let over = 0, gone = 0;
  if (W) for (const [a, z] of W) for (let d = a; d <= z; d = plus(d, 1)) { const x = T.late && a === z && d === at0 ? plus(d, 1) : d; if (!days.includes(x)) days.push(x); } days.sort();
  const ms = (x, d) => { const f = z => wall2ms(...d.split('-').map(Number), T.h, T.m, z); if (T.whose === 'mine') return f(MY); if (T.whose === 'city') return f(T.z); const r = f(here(x.u)); return T.whose === 'rental' || r >= arrives(x.u, x.b) ? r : f(x.b.g); };
  for (const x of L) {
    let D = T.ms ? [[at0, T.ms]] : (W ? days : [-1, 0, 1, 2].map(i => plus(at0, i))).map(d => [d, ms(x, d)]), n = D.length; D = D.filter(d => d[1] > now); if (!W) D = D.slice(0, 1); if (!D.length) { over++; continue; }
    D = D.filter(d => x.b.e >= dayOf(parts(d[1], MY))); if (!D.length) { gone++; continue; }
    const runs = []; for (const [d, t] of D) {
      const on = t >= arrives(x.u, x.b), p = parts(t, on ? here(x.u) : x.b.g), me = parts(t, MY), g = p.hour, a = dayOf(p), b = dayOf(me), fit = g >= 9 && g < 21, mine = T.whose === 'mine' || T.ms || me.hour >= 8 && me.hour < 21, h = fit && mine ? '' : best(x, b);
      const txt = `${clock(g, p.minute)}${a > b ? ' the next day' : a < b ? ' the day before' : ''}${on ? ', rental time' : ' there'}${T.whose === 'mine' || T.ms || a === b && g === me.hour && p.minute === me.minute ? '' : ', ' + clock(me.hour, me.minute) + ' your time'}: ${fit ? mine ? 'good' : me.hour < 8 && me.hour > 4 ? 'too early for you' : 'too late for you' : g < 9 && g > 4 ? 'too early' : 'too late'}`, q = runs.at(-1);
      if (q && q.txt === txt && plus(q.z, 1) === d) q.z = d; else runs.push({ a: d, z: d, txt, ok: fit && mine, h, on, b });
    }
    rows.push({ x, t: D[0][1], ok: runs.every(r => r.ok), runs, n: D.length });
  }
  const tail = (over && rows.length ? `<p class="muted">For ${many(over, 'guest')} this time is over already.</p>` : '') + (gone ? `<p class="muted">${many(gone, 'stay')} ${gone === 1 ? 'is' : 'are'} over by then.</p>` : '') + miss, no = Z.length - L.length, label = T.ms ? '' : clock(T.h, T.m) + { mine: ' your time', their: ' their time', rental: ' rental time', city: ' ' + esc(T.zn || '') + ' time' }[T.whose];
  if (!rows.length) return (gone ? `All stays with a home city${who && ' of guests' + who} are over by then.` : `${label} ${W ? 'on ' + nicer(days.at(-1)) + ' ' : ''}is over already.`) + miss;
  const t0 = rows[0].t, same = rows.every(r => r.t === t0), mult = rows.some(r => r.n > 1), my = parts(t0, MY), zone = T.whose === 'city' ? parts(t0, T.z) : my, head = T.ms ? `${nicer(dayOf(my))}, ${clock(my.hour, my.minute)} your time` : (mult ? W.map(([a, z]) => a === z ? nicer(a) : nicer(a) + ' to ' + nicer(z)).join(' and ') + ', ' : W ? nicer(days[0]) + ', ' : same ? nicer(dayOf(zone)) + ', ' : '') + label;
  // 'Is 8 PM too late?', 'Will I wake them?': a yes or no would turn the meaning around, the sentence alone does not.
  const yes = x => T.neg ? '' : x, good = rows.filter(r => r.ok).length, N = rows.length, each = mult ? ' every day' : '', word = good === N ? `${yes('Yes. ')}${head} is a good time${each} for ${N === 1 ? '1 guest' : 'all ' + N + ' guests'}` : good || rows.some(r => r.runs.some(y => y.ok)) ? `${head} is a good time${each} for ${good} of ${many(N, 'guest')}` : `${yes('No. ')}${head} is not a good time for ${N === 1 ? '1 guest' : 'any of ' + N + ' guests'}`;
  for (const r of rows) { const R = r.runs, n = R[0].on ? 'Staying then' : r.x.b.gn, txt = R.length > 1 || mult && R[0].a !== R[0].z ? R.map(y => `${nice(y.a)}${y.a === y.z ? '' : ' to ' + nice(y.z)}: ${y.txt}`).join('<br>') : R[0].txt + (R[0].ok ? '' : '<br>' + (R[0].h ? `Better: ${R[0].b === dayOf(my) && same ? 'that day ' : nice(R[0].b) + ', '}${R[0].h}, your time` : 'No better waking hours that day. Schedule the message on the booking site.')), k = n + txt; if (!G.has(k)) G.set(k, { n, txt, ok: r.ok, L: [] }); G.get(k).L.push(r.x); }
  return `<p><strong>${word}${who}.</strong></p>` + list([...G.values()].sort((a, b) => b.ok - a.ok).map(g => `<strong>${esc(g.n)}</strong><br>${g.txt}<br><span class="muted">${g.L.map(x => esc(name(x.u)) + ', ' + nice(x.b.s)).join(' · ')}</span>`), '') + tail
    + (no ? `<p class="muted">${many(no, 'stay')} without a home city ${no === 1 ? 'is' : 'are'} not in this list. Add the city under <a href="#${S.tools.includes('zone') ? 'zone">Guest times' : 'tools">Add tools'}</a>.</p>` : '');
}
// → (stay, day) => the good hours of that day on this device's clock, in half hours.
function goodHours(now) {
  const memo = new Map(), clock = m => hour(pad(Math.floor(m / 60)) + ':' + pad(m % 60)), ms = (d, m) => wall2ms(...d.split('-').map(Number), Math.floor(m / 60), m % 60, MY), t8 = new Map(), start = d => { if (!t8.has(d)) t8.set(d, ms(d, 480)); return t8.get(d); };
  const day = (d, z) => { const k = d + z; if (!memo.has(k)) memo.set(k, Array.from({ length: 26 }, (_, i) => { const t = ms(d, 480 + i * 30), h = parts(t, z).hour; return t + 18e5 > now && h >= 9 && h < 21; })); return memo.get(k); };
  return (x, d) => { const on = arrives(x.u, x.b), A = day(d, x.b.g), B = day(d, here(x.u)), R = []; for (let i = 0, a = -1; i <= 26; i++) { const ok = i < 26 && (start(d) + i * 18e5 >= on ? B : A)[i]; if (ok && a < 0) a = i; if (!ok && a >= 0) { R.push(clock(480 + a * 30) + ' to ' + clock(480 + i * 30)); a = -1; } } return R.join(' and '); };
}
function writeAsk(q, all) {
  if (!all.length) return writeTo(all);
  const T = clockIn(q, all); T.neg = /asleep|sleep|\bwake|disturb|bother|\b(?:too|bad|late|early)\b/i.test(q); if (T.wait) return 'Loading clocks…'; if (T.no) return T.no; q = T.q;
  const k = /\b(arriv\w*|check(?:s|ed|ing)?[- ]?(?:in|out)s?|coming(?! (?:from|days?|weeks?|weekend|months?|\d|(?:mon|tues|wednes|thurs|fri|satur|sun)day))|leaving|leaves?(?! an? )|depart\w*|staying|stays?(?= (?:tonight|now|on|this|next|at)\b))(?!\p{L})/iu.exec(q), at0 = today();
  let pre = k ? q.slice(0, k.index) : q, post = k ? q.slice(k.index + k[0].length) : '', A = k && daysIn(post), D = daysIn(pre), Z = all, who = '';
  // 'Friday's arrivals': the day stands in front of the word.
  if (k && !A && D?.W && /^(?:arrivals?|check[- ]?(?:in|out)s?|departures?)$/i.test(k[1]) && /(?:day|tomorrow|week|weekend|month|\d)(?:['’]s)?\s*$/i.test(pre)) { A = D; D = null; }
  if (A?.no || D?.no) return A?.no || D.no;
  if (k) {
    const w = k[1].toLowerCase(), out = /out|leav|depart/.test(w), stay = /^stay/.test(w), wide = { W: [[at0, plus(at0, 7)]], when: 'in the next 7 days' };
    if (!A && (out || /\bweek\b/i.test(post))) A = wide;
    if (stay) { const { W, when } = A || { W: [[at0, at0]], when: 'tonight' }; Z = Z.filter(x => W.some(([a, z]) => x.b.s <= z && x.b.e > a)); who = ' staying ' + (when === 'today' ? 'tonight' : when); }
    else if (A) { Z = Z.filter(x => A.W.some(([a, z]) => (out ? x.b.e : x.b.s) >= a && (out ? x.b.e : x.b.s) <= z)); who = (out ? ' leaving ' : ' arriving ') + A.when; }
    else { Z = Z.filter(x => arrives(x.u, x.b) > Date.now()); who = ' not arrived yet'; }
    if (!Z.length) return 'No guests' + who + '.' + (out || stay ? '' : ahead('in', [...new Set(all.map(x => x.u))]));
  }
  const H = homesIn(q, all); if (!H) return 'Loading clocks…'; let miss = '';
  if (H.miss.length) miss = `No guest has the home city “${H.miss.map(esc).join('” or “')}”. ` + (H.has.length ? 'Home cities in your bookings: ' + H.has.sort().map(esc).join(', ') + '.' : 'No home city is added yet.');
  if (!H.names.length && miss) return miss;
  if (H.names.length) { const from = ' from ' + H.names.map(esc).join(' or '); Z = Z.filter(x => !x.b.g || H.names.includes(x.b.gn)); if (!Z.some(x => x.b.g)) return 'No guests' + from + who + '.'; who = from + who; }
  miss = miss && `<p class="muted">${miss}</p>`; if (T.h !== undefined || T.ms) return writeWhen(Z, D && D.W, T, who, miss); if (T.many) miss += '<p class="muted">These are all the good hours. I can check one time per question, like “at 5 PM”.</p>';
  return D && !(D.W.length === 1 && D.W[0][1] === at0) ? writeOn(Z, D.W, who, miss) : writeTo(Z, who, miss);
}
// The good hours on other days than today: same rule as writeAt(), in half hours on this device's clock. From check-in on a guest lives by rental time.
function writeOn(Z, W, who, miss) {
  const L = Z.filter(x => x.b.g); if (!L.length) return writeTo(Z, who, miss); if (zones !== 2) return 'Loading clocks…';
  const now = Date.now(), days = [], hours = goodHours(now);
  for (const [a, z] of W) for (let d = a; d <= z; d = plus(d, 1)) if (!days.includes(d)) days.push(d); days.sort();
  const t8 = new Map(days.map(d => [d, wall2ms(...d.split('-').map(Number), 8, 0, MY)]));
  const G = new Map(), last = days.at(-1), come = L.filter(x => x.b.e >= days[0]), gone = L.length - come.length, no = Z.filter(x => !x.b.g && x.b.e >= days[0]).length; let good = 0;
  for (const x of come) {
    const on = arrives(x.u, x.b), runs = []; for (const d of days) { if (x.b.e < d) break; const h = hours(x, d), p = runs.at(-1); if (p && p.h === h && plus(p.z, 1) === d) p.z = d; else runs.push({ a: d, z: d, h }); }
    const any = runs.some(r => r.h), one = runs.length === 1 && runs[0].z === last && runs[0].a === days[0]; if (any) good++;
    const txt = !any ? 'No waking hours in common. Schedule the message on the booking site.' : (one ? runs[0].h + (days.length > 1 ? ' each day' : '') : runs.map(r => nice(r.a) + (r.a === r.z ? '' : ' to ' + nice(r.z)) + ': ' + (r.h || 'no waking hours in common')).join('<br>')) + (one ? ', your time' : '<br>(your time)');
    const n = on <= t8.get(days[0]) ? 'Staying then, rental time' : x.b.gn + (on < t8.get(last) + 468e5 ? ', rental time from check-in' : ''), k = n + txt; if (!G.has(k)) G.set(k, { n, txt, any, L: [] }); G.get(k).L.push(x);
  }
  const head = W.map(([a, z]) => a === z ? nicer(a) : nicer(a) + ' to ' + nicer(z)).join(' and ');
  if (!come.length) return `All stays with a home city${who && ' of guests' + who} are over by ${head}.` + miss;
  return `<p><strong>${head}: ${good ? `good hours for ${good} of ${come.length} guests` : `no good hours for any of ${come.length} guests`}${who}</strong></p>` + list([...G.values()].sort((a, b) => b.any - a.any).map(g => `<strong>${esc(g.n)}</strong><br>${g.txt}<br><span class="muted">${g.L.map(x => esc(name(x.u)) + ', ' + nice(x.b.s)).join(' · ')}</span>`), '')
    + (gone ? `<p class="muted">${many(gone, 'stay')} ${gone === 1 ? 'is' : 'are'} over by then.</p>` : '') + miss + (no ? `<p class="muted">${many(no, 'stay')} without a home city ${no === 1 ? 'is' : 'are'} not in this list. Add the city under <a href="#${S.tools.includes('zone') ? 'zone">Guest times' : 'tools">Add tools'}</a>.</p>` : '');
}
function answer(q) {
  // The name is taken out before the rules look at the words: 'When is Guest House free?' is not about guests.
  const u = [...S.units].sort((a, b) => name(b).length - name(a).length).find(u => spot(q, name(u)) >= 0), raw = without(q, u), t = raw.toLowerCase(), P = people(raw), U = S.units.filter(x => (!u || x === u) && (!P.length || P.includes(ck(x)))), mine = x => U.includes(x.u), at0 = today();
  const D = daysIn(raw, P.some(k => MONTHS.includes(label(k).toLowerCase().slice(0, 3)))), { W, when } = D?.W ? D : /\bmonth\b/.test(t) ? { W: [[at0, plus(at0, 30)]], when: 'in the next 30 days' } : { W: [[at0, plus(at0, 7)]], when: 'in the next 7 days' }, inn = d => W.some(([a, z]) => d >= a && d <= z);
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
  if (!P.length && !/clean|towel|sheet|laundry|linen/.test(t) && (/\b(?:write|messages?|text|call|contact|reach|phone|ring|e-?mail|wake)\b|asleep|awake/.test(t) || !/arriv|check|leav|free|vacant|available/.test(t) && /\b(?:good|ok|okay|fine|bad|early|late)\b/.test(t) && new RegExp(CLOCK, 'i').test(t))) return writeAsk(raw, stays().filter(mine));
  if (D?.no && /towel|sheet|laundry|linen|clean|turnover|check|leav|arriv|coming|guest|stay|sleep|free|empty|vacant|available|open/.test(t)) return D.no;
  if (/towel|sheet|laundry|linen/.test(t)) return D ? K.laundry(U, turnovers(9999).filter(x => inn(x.d)), when) : K.laundry(U);
  const io = !D && /\b(?:what|which) (?:time|hour)\b/.test(t) && /check(?:s|ed|ing)?[- ]?(in|out)s?\b/.exec(t);
  if (io) return list(U.map(x => { const o = io[1] === 'out', b = of(x.id).find(b => (o ? b.e : b.s) >= at0); return esc(name(x)) + ': ' + (o ? 'checkout by ' : 'check-in from ') + hour(hm(x, io[1])) + (b ? ', next on ' + nice(o ? b.e : b.s) : ''); }), '') + '<p class="muted">Rental time. Change it under <a href="#rentals">Rentals</a>.</p>';
  if (/\bstay(s|ing)?\b|\bsleep(s|ing)?\b/.test(t)) { const [V, w] = D || /\b(?:week|month)\b/.test(t) ? [W, when] : [[[at0, at0]], 'tonight']; return list(stays().filter(x => mine(x) && V.some(([a, z]) => x.b.s <= z && x.b.e > a)).map(({ u, b }) => esc(name(u)) + ' · ' + nice(b.s) + ' to ' + nice(b.e) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'Nobody stays ' + (w === 'today' ? 'tonight' : w) + '.'); }
  if (!P.length && !/clean/.test(t) && !/arriv|check|leav/.test(t) && /\btime\b/.test(t)) return writeAsk(raw, stays().filter(mine));
  const names = P.map(k => esc(label(k))).join(' and '), wk = D || /\b(?:week|month|next)\b/.test(t), cleans = () => {
    const L = turnovers(9999).filter(x => mine(x) && inn(x.d)).map(x => nice(x.d) + ' · ' + esc(name(x.u)) + (P.length !== 1 && ck(x.u) ? ' · ' + esc(label(ck(x.u))) : '') + ', checkout ' + hour(hm(x.u, 'out')) + (x.same ? ' <span class="tag">Same day</span>' : ''));
    return list(L, 'No cleanings ' + (names && 'for ' + names + ' ') + when + '.' + ahead('out', U)) + (L.length ? some({ ids: U.map(x => x.id), W, P }) + (S.tools.includes('turn') ? `<p class="muted gap">Later changes to this list are not pointed out. For that, use ${P.length === 1 ? `“Copy for ${names}”` : 'the copy button'} in the <a href="#turn">Turnover plan</a>.</p>` : '') : '');
  };
  // 'Who cleans Oak Barn?', 'Which rentals does Ana clean?'
  if (!wk && (/\bwho\b.*\bclean|\bcleaner\b/.test(t) || P.length && /\b(?:which|what) (?:rental|unit|place|home|house|apartment)s?\b/.test(t))) return list(U.map(x => esc(name(x)) + ': ' + (ck(x) ? esc(label(ck(x))) : 'no cleaner named')), '') + '<p class="muted">Change it under <a href="#rentals">Rentals</a>.</p>';
  if (/clean|turnover|check(s|ed|ing)?[- ]?outs?\b|leav/.test(t)) {
    const no = !P.length && /clean/.test(t) && stranger(raw), K = [...new Set(S.units.map(ck))].filter(Boolean).map(k => esc(label(k)));
    return no ? `No rental has a cleaner called ${esc(no)}. ` + (K.length ? 'Cleaners: ' + K.join(', ') + '. ' : '') + 'Name cleaners under <a href="#rentals">Rentals</a>.' : cleans();
  }
  if (/arriv|check(s|ed|ing)?[- ]?in(s|to)?\b|coming|guests?\b/.test(t)) return list(stays().filter(x => mine(x) && inn(x.b.s)).map(({ u, b }) => nice(b.s) + ', ' + hour(hm(u, 'in')) + ' · ' + esc(name(u)) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'No arrivals ' + when + '.' + ahead('in', U));
  // With a day: is the night free? A checkout on that day leaves the night free, and the host must know that somebody leaves first.
  if (D && /free|empty|vacant|available|open/.test(t)) return list(U.flatMap(x => W.map(([a, z]) => { const B = of(x.id), L = B.filter(b => b.s <= z && b.e > a), o = B.find(b => b.e === a); return esc(name(x)) + ': ' + (L.length ? 'booked ' + L.map(b => nice(b.s) + ' to ' + nice(b.e)).join(', ') + nights(a, z, L) : B.length ? 'free ' + when1(a, z) + (o ? ', after a checkout by ' + hour(hm(x, 'out')) : '') : 'no bookings added yet'); })), '');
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
  if (L.length !== 1) return !all.length ? 'No stay' + (u ? ' at ' + ex : '') + ' yet. Write for example: add booking ' + ex + ' ' + eg + ' from ' + esc(z[1]) : (L.length ? 'Which stay?' : 'No stay starts on that day.') + ' Write the rental and the check-in day, for example: guest at ' + esc(name(all[0].u)) + ' ' + nice(all[0].b.s).slice(5) + ' is from ' + esc(z[1]) + list((L.length ? L : all).slice(0, 5).map(line), '') + ((L.length || all.length) > 5 ? `<p class="muted">The first 5 of ${L.length || all.length} stays. All are in <a href="#${S.tools.includes('zone') ? 'zone">Guest times' : 'tools">Add tools'}</a>.</p>` : '');
  const x = L[0]; if (x.b.g === z[0] && x.b.gn === z[1]) return 'Already set: ' + line(x);
  back = setHome(x.u, x.b, z); return `Saved in <a href="#zone">Guest times</a>: ${esc(name(x.u))}, ${nicer(x.b.s)} to ${nicer(x.b.e)}, guest from ${esc(z[1])}`;
};
