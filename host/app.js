// Host Kit (H1, founder idea 12-29): choose tools, get one page with them. Everything stays in localStorage 'hs_host'; no request carries any of it.
// Days are plain 'YYYY-MM-DD' strings: a booking runs from s (check-in day) to e (check-out day), as in the calendar files of booking sites.
const KEY = 'hs_host', $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date()), plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n, 12)); };
const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const nicer = s => nice(s) + (s.slice(0, 4) === today().slice(0, 4) ? '' : ', ' + s.slice(0, 4));
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const TOOLS = [['turn', 'Turnover plan', 'Who checks out when, and which cleanings are same-day'], ['clean', 'Cleaning checklist', 'A list per rental, sized to its beds and guests'],
  ['laundry', 'Laundry counts', 'Sheets and towels for the next 14 days'], ['guest', 'Guest messages', 'Check-in, checkout and review texts to copy'], ['fix', 'Repairs', 'What is broken, and the next day without a booking'], ['zone', 'Guest times', 'The clock where each guest lives, and when to write']];
const TPL = { 'Check-in': 'Hi [guest name], welcome to {rental}! Check-in starts at {checkin}. I will send the door code separately. Any questions, just reply here.',
  'Checkout': 'Hi [guest name], a quick reminder that checkout at {rental} is at {checkout} tomorrow. Please lock the door when you leave. Thank you for staying!',
  'Problem': 'Hi [guest name], thank you for telling me, and I am sorry about this. I am on it and will update you by [time].', 'Review': 'Hi [guest name], thank you for staying at {rental}. If you have a minute, an honest review helps us a lot.' };
const fresh = () => ({ units: [], books: [], tools: ['turn', 'clean', 'zone'], tpl: {}, extra: [], done: {}, on: {}, fixes: [], sent: null, n: 1 });
let S = fresh(), ed = null, pickU = 0, pickT = 'Check-in', demo = false, own = null;
const stored = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.units)) return { ...fresh(), ...o }; } catch { } return fresh(); };
S = stored();
const save = () => { if (demo) return true; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { say('This browser did not save your changes. They are gone when you close the page.'); } };
let mt; const say = t => { $('msg').textContent = t; clearTimeout(mt); mt = setTimeout(() => { $('msg').textContent = ''; }, Math.max(5000, t.length * 70)); };
const name = u => u.name.trim() || 'Rental ' + (S.units.indexOf(u) + 1), unit = id => S.units.find(u => u.id === id), twin = (a, b) => a.u === b.u && a.s === b.s && a.e === b.e;
// Linked booking sites copy each other's stays, so the same dates in two calendars count once.
const of = id => S.books.filter((b, i, L) => b.u === id && L.findIndex(x => twin(x, b)) === i).sort((a, b) => a.s < b.s ? -1 : 1);
const twins = () => S.books.filter((b, i, L) => L.findIndex(x => twin(x, b)) !== i).filter((b, i, L) => L.findIndex(x => twin(x, b)) === i).map(b => name(unit(b.u)) + ': ' + nice(b.s));

// Every check-out from today on: the next check-in at that rental says how much time the cleaner has.
function turnovers(days) {
  const t = today(), end = plus(t, days), out = [];
  for (const u of S.units) { const B = of(u.id), seen = new Set();
    for (const b of B) if (b.e >= t && b.e <= end && !seen.has(b.e)) { seen.add(b.e); const n = B.find(x => x !== b && x.s >= b.e); out.push({ u, d: b.e, next: n ? n.s : null, same: !!n && n.s === b.e }); } }
  return out.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : b.same - a.same);
}
// 'Nothing this week' must not read as 'nothing saved': the first cleaning or arrival after the days shown (H10).
const ahead = (k, u) => { const L = (k !== 'in' ? turnovers(9999).map(x => [x.d, 'Next cleaning', x.u]) : []).concat(k !== 'out' ? stays().filter(x => x.b.s >= today()).map(x => [x.b.s, 'Next arrival', x.u]) : []).filter(x => !u || x[2] === u).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)[0]; return L ? ` ${L[1]}: <strong>${nicer(L[0])}</strong> · ${esc(name(L[2]))}.` : ''; };
const clashes = () => S.units.flatMap(u => { const B = of(u.id), out = []; let last = null; for (const b of B) { if (last && b.s < last.e) out.push(name(u) + ': ' + nice(b.s)); if (!last || b.e > last.e) last = b; } return out; });
// Files of two rentals have the same name and carry no rental name, so the same one is easily chosen twice: every date of a site is then equal. One shared stay is chance.
const same2 = () => {
  const M = {}, out = []; for (const b of S.books) if (b.src !== 'hand') ((M[b.src] ??= {})[b.u] ??= []).push(b.s + b.e);
  for (const k in M) { const L = S.units.filter(u => M[k][u.id]?.length > 1).map(u => [u, M[k][u.id].sort().join()]); L.forEach(([u, d], i) => { const x = L.slice(0, i).find(y => y[1] === d); if (x) out.push(name(x[0]) + ' and ' + name(u)); }); }
  return out.length ? `<p><span class="tag">Same dates at two rentals</span> ${[...new Set(out)].map(esc).join(', ')}. Was the same calendar file chosen twice? If they are always booked together, this is fine.</p>` : '';
};
const freeDay = id => { const B = of(id); if (!B.length) return null; for (let i = 0, d = today(); i < 120; i++, d = plus(d, 1)) if (!B.some(b => b.s <= d && d <= b.e)) return d; return ''; };
const checklist = u => ['Open windows, start the laundry', 'Make ' + many(u.beds, 'bed') + ' with fresh sheets', 'Set out ' + many(u.guests, 'bath towel') + ' and ' + many(u.guests, 'hand towel'),
  'Clean the bathroom, refill soap and toilet paper', 'Clean the kitchen, empty the fridge and the trash', 'Vacuum and mop the floors', 'Check for damage and things left behind', 'Test the lights, Wi-Fi, heating or AC', 'Take photos, lock the door', ...S.extra];
// Ticks belong to one cleaning (H13): S.on = the day a list was last ticked. Once a later check-out day has come, the list starts empty for the next cleaning.
function expire() { const t = today(); for (const k in S.done) { const d = S.on[k] ??= t; if (S.books.some(b => b.u === +k && b.e > d && b.e <= t)) { delete S.done[k]; delete S.on[k]; } } }
const ticks = (u, L) => { S.done[u.id] = L; S.on[u.id] = today(); };
const tickNote = u => { const C = checklist(u), n = (S.done[u.id] || []).filter(t => C.includes(t)).length, x = of(u.id).map(b => b.e).filter(e => e > today()).sort()[0]; return (n ? `${n} of ${C.length} ticked, last on ${nice(S.on[u.id])}. ` : '') + (x ? 'Ticks clear by themselves on the next checkout day, ' + nice(x) + '.' : 'Ticks clear by themselves on the next checkout day. No later checkout is saved yet.'); };
// The cleaner and the repair person need the hours, not only the day (H12).
const gap = u => hour(hm(u, 'out')) + ' to ' + hour(hm(u, 'in'));
// A rental without a free day: the next same-day change that is not over yet on this device's clock.
const between = u => { const x = turnovers(120).find(x => x.u === u && x.same && (x.d > today() || new Date().toTimeString().slice(0, 5) < hm(u, 'in'))); return x ? nice(x.d) + ', ' + gap(u) : ''; };
const fixText = () => 'Repairs\n' + S.fixes.map(f => { const u = unit(f.u), d = freeDay(f.u), g = d === '' && between(u); return name(u) + ' · ' + f.t + (d ? ' · free on ' + nice(d) : g ? ' · ' + g + ', between guests' : ''); }).join('\n');
const turnText = T => T.map(x => nice(x.d) + ' · ' + name(x.u) + ' · ' + (x.same ? 'SAME DAY: ' : '') + 'checkout ' + hour(hm(x.u, 'out')) + ', ' + (x.same ? 'the next guest arrives at ' + hour(hm(x.u, 'in')) : x.next ? 'next guest ' + nice(x.next) : 'no next booking yet')).join('\n');

// The cleaner has the plans copied before (H14, H15): S.sent = { d, L } of the last one (its day, its lines 'rental day checkout [check-in on a same-day change]'), p = the plans before it that count too, n = rental names.
// Each plan has its own n: after a rename the cleaner still knows the old name (H16).
// Several plans of one day count, with the last one of an earlier day: nobody knows which of today's texts was really sent, so a change against any of them is named.
const sentL = T => T.map(x => [x.u.id, x.d, hm(x.u, 'out'), x.same ? hm(x.u, 'in') : ''].join(' '));
const plans = () => S.sent ? [...S.sent.d === today() && S.sent.p || [], S.sent] : [], known = id => unit(+id) ? name(unit(+id)) : S.sent?.n?.[id];
const diff = P => {
  const T = turnovers(30), N = sentL(T), k = l => l.split(' ', 2).join(' '), M = {};
  for (const l of P.flatMap(x => x.L)) { const [u, d] = l.split(' '), n = known(u); if (d >= today() && n && !N.some(y => k(y) === k(l))) M[k(l)] = [d, 'No cleaning any more: ' + nice(d) + ' · ' + n]; }
  for (const x of P) for (const i in x.n) { const u = unit(+i); if (u && x.n[i] !== name(u)) M[i + x.n[i]] = ['', 'New name: ' + x.n[i] + ' is now ' + name(u)]; }
  T.forEach((x, i) => { const W = P.filter(y => x.d <= plus(y.d, 30)).map(y => y.L.find(l => k(l) === k(N[i]))); if (W.some(w => w !== N[i])) M[k(N[i])] = [x.d, (W.includes(undefined) ? 'New: ' : 'Changed: ') + turnText([x])]; });
  return Object.values(M).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).map(x => x[1]);
};
const changes = () => S.sent && diff([S.sent]).length ? diff(plans()) : [];

const chips = (a, list, on) => '<div class="chips">' + list.map(([v, l]) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${v === on}">${esc(l)}</button>`).join('') + '</div>';
const step = (u, k, l) => `<span class="st">${l} <button class="sec" data-a="step" data-u="${u.id}" data-k="${k}" data-v="-1" aria-label="Fewer ${l.toLowerCase()} at ${esc(name(u))}">−</button><output>${u[k]}</output><button class="sec" data-a="step" data-u="${u.id}" data-k="${k}" data-v="1" aria-label="More ${l.toLowerCase()} at ${esc(name(u))}">+</button></span>`;
function drawUnits() {
  $('units').innerHTML = S.units.map(u => `<div class="unit"><div class="top"><input type="text" maxlength="60" data-u="${u.id}" data-f="name" value="${esc(u.name)}" placeholder="Name, e.g. Beach Loft" aria-label="Name of rental ${S.units.indexOf(u) + 1}"><button class="sec" data-a="delu" data-u="${u.id}" aria-label="Remove ${esc(name(u))}">Remove</button></div><div class="row">${step(u, 'beds', 'Beds')}${step(u, 'guests', 'Guests')}</div><div class="row"><label class="tm">Check-in <input type="time" data-u="${u.id}" data-f="in" value="${hm(u, 'in')}"></label><label class="tm">Checkout <input type="time" data-u="${u.id}" data-f="out" value="${hm(u, 'out')}"></label></div>${city('u', u, null)}</div>`).join('') + (demo ? '<p class="muted"><strong>This is an example.</strong> Changes here are not saved. Tap “Add a rental” to start your own.</p>' : '') || '<p class="muted">Add your first rental, or look at an example with three.</p>';
  const bare = !demo && view !== 'all' && S.units.some(u => !of(u.id).length); $('book').hidden = !bare; $('addu').className = bare ? 'sec' : '';
  $('demo').hidden = S.units.length > 0 && !demo; $('demo').textContent = demo ? 'Clear the example' : 'Show me an example';
}
const drawTools = () => { $('tools').innerHTML = TOOLS.map(([k, t, d]) => `<button class="tool" data-a="tool" data-v="${k}" aria-pressed="${S.tools.includes(k)}"><b>${t}</b><small>${d}</small></button>`).join(''); };
const CP = '<div class="row"><button data-a="cpturn">Copy for your cleaner</button></div>', note = G => G.length ? `<p><span class="tag">Plan changed</span> <span id="chg">since you copied it on ${nice(plans()[0].d)}. Copy it again for your cleaner:</span></p>${list(G.map(esc))}` : '';
// The last rental was removed: its cancelled cleanings can still be copied.
const told = () => { const G = changes(); return G.length ? `<section class="card" id="k-turn"><h2>Turnover plan</h2>${note(G)}${CP}</section>` : ''; };
const K = {
  turn() {
    const T = turnovers(30), C = clashes(), D = twins(), H = S.books.filter(b => b.src === 'hand'), same = T.filter(x => x.same).length, G = changes(); if (ed && !H.some(b => twin(b, ed))) ed = null;
    return (C.length ? `<p><span class="tag">Bookings overlap</span> ${C.map(esc).join(', ')}. Check the booking site.</p>` : '') + same2()
      + (D.length ? `<p class="muted">Same dates in two calendars, counted once: ${D.map(esc).join(', ')}. This is normal if your booking sites are linked. If they are not, check for a double booking.</p>` : '')
      + note(G)
      + (T.length ? `<p${G.length ? ' class="gap"' : ''}><strong>${many(T.length, 'cleaning')} in the next 30 days</strong>${same ? ', ' + same + ' same-day' : ''}</p><ul>` + T.map(x => `<li><strong>${nice(x.d)}</strong> · ${esc(name(x.u))} ${x.same ? `<span class="tag">Same day</span> <span class="muted">${gap(x.u)}</span>` : `<span class="muted">${x.next ? 'next guest ' + nice(x.next) : 'no next booking yet'}</span>`}</li>`).join('') + '</ul>' + CP : `<p>No check-outs in the next 30 days.${ahead('out') || ' Add bookings below.'}</p>` + (G.length ? CP : ''))
      + '<h3>Add bookings</h3>' + S.units.map(u => `<div class="unit"><strong>${esc(name(u))}</strong> <span class="muted">${many(of(u.id).length, 'booking')}</span><div class="row"><label class="file sec">Choose .ics file<input type="file" accept=".ics,text/calendar" data-u="${u.id}" aria-label="Calendar file for ${esc(name(u))}"></label>${of(u.id).length ? `<button class="sec" data-a="clrb" data-u="${u.id}" aria-label="Clear bookings of ${esc(name(u))}">Clear</button>` : ''}</div></div>`).join('')
      + (ed ? `<h3 id="edh" tabindex="-1">New dates</h3><p>${esc(name(unit(ed.u)))}, now ${nice(ed.s)} to ${nice(ed.e)}</p>` : '<h3>Or type one</h3>' + chips('pu', S.units.map(u => [u.id, name(u)]), pickU)) + '<div class="two"><label>Check-in<input type="date" id="bs"></label><label>Check-out<input type="date" id="be"></label></div><div class="row">' + (ed ? '<button data-a="addb">Save new dates</button><button class="sec" data-a="noed">Keep the old dates</button>' : '<button class="sec" data-a="addb">Add booking</button>') + '</div>'
      + (H.length ? '<ul>' + H.map(b => { const t = name(unit(b.u)) + ', ' + nice(b.s) + ' to ' + nice(b.e), at = `data-u="${b.u}" data-v="${b.s} ${b.e}" aria-label=`; return `<li class="li"><span>${esc(t)}${b.gn ? '<br><span class="muted">Guest from ' + esc(b.gn) + '</span>' : ''}</span><span class="two2"><button class="sec" data-a="edb" ${at}"Change dates: ${esc(t)}">Change</button><button class="sec" data-a="delb" ${at}"Remove booking: ${esc(t)}">Remove</button></span></li>`; }).join('') + '</ul>' : '');
  },
  clean() { const u = unit(pickU); return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + '<ul>' + checklist(u).map(t => `<li><label class="ck"><input type="checkbox" data-u="${u.id}" data-t="${esc(t)}"${(S.done[u.id] || []).includes(t) ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('') + '</ul><p class="muted" id="tk">' + tickNote(u) + '</p><div class="row"><input type="text" id="ex" maxlength="120" placeholder="Your own step, e.g. Water the plants" aria-label="Your own step"><button class="sec" data-a="addx">Add step</button>' + (S.extra.length ? '<button class="sec" data-a="clrx">Remove my steps</button>' : '') + '<button class="sec" data-a="untick">Untick all</button><button data-a="cpclean">Copy checklist</button><button class="sec" data-a="prclean">Print this checklist</button></div>'; },
  laundry() {
    const T = turnovers(14), R = S.units.map(u => [u, T.filter(x => x.u === u).length]).filter(r => r[1]), sum = f => R.reduce((a, [u, n]) => a + n * f(u), 0);
    return R.length ? `<p><strong>${many(sum(u => u.beds), 'sheet set')}, ${many(sum(u => u.guests), 'bath towel')}, ${many(sum(u => u.guests), 'hand towel')}</strong> for the next 14 days</p><ul>` + R.map(([u, n]) => `<li>${esc(name(u))}: ${many(n, 'cleaning')} · ${many(n * u.beds, 'sheet set')} · ${many(n * u.guests, 'bath towel')}</li>`).join('') + '</ul><p class="muted">Counted as one sheet set per bed and one of each towel per guest, for a full house.</p>' : `<p>No check-outs in the next 14 days.${ahead('out') || ' Add bookings in the turnover plan first.'}</p>` + (S.tools.includes('turn') ? '' : '<button class="sec" data-a="tool" data-v="turn">Add the turnover plan</button>');
  },
  guest() { return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + chips('pt', Object.keys(TPL).map(t => [t, t]), pickT) + `<label class="muted" for="tx">Edit it once; {rental}, {checkin} and {checkout} are filled in when you copy.</label><textarea id="tx" rows="5" maxlength="1500">${esc(S.tpl[pickT] ?? TPL[pickT])}</textarea><div class="row"><button data-a="cpmsg">Copy for ${esc(name(unit(pickU)))}</button></div>`; },
  fix() {
    return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + '<div class="row"><input type="text" id="fx" maxlength="160" placeholder="What is broken? e.g. Shower drips" aria-label="What is broken"><button class="sec" data-a="addf">Add repair</button></div>'
      + (S.fixes.length ? '<ul>' + S.fixes.map(f => { const d = freeDay(f.u), g = d === '' && between(unit(f.u)); return `<li class="li"><span><strong>${esc(name(unit(f.u)))}</strong>: ${esc(f.t)}<br><span class="muted">${d ? 'Next day without a booking: ' + nice(d) : d === '' ? 'No free day in the next 120 days' + (g ? '. Between guests: ' + g : '') : 'Add bookings to see a free day'}</span></span><button class="sec" data-a="delf" data-v="${f.id}" aria-label="Done: ${esc(f.t)}">Done</button></li>`; }).join('') + '</ul><div class="row"><button data-a="cpfix">Copy repairs</button></div>' : '<p class="muted">Nothing to repair.</p>');
  } };
// A change made outside the plan (calendar file, hours, name) says that the cleaner has an old one: chgd = the changes at the last draw.
let drawn, draws = 0, chgd = '';
const redraw = () => { const o = chgd; draw(); return chgd && chgd !== o ? 'The plan for your cleaner changed. Copy it again in the Turnover plan.' : ''; };
function draw() {
  drawn = today(); draws++; expire(); if (needZones()) loadZones();
  if (!unit(pickU)) pickU = S.units.length ? S.units[0].id : 0;
  // What is typed but not added yet stays when another button draws the page again.
  const typed = ['bs', 'be', 'ex', 'fx', 'aq', 'cq'].map(i => [i, $(i)?.value]);
  drawNav(); drawUnits(); drawTools(); drawFile(); $('home').innerHTML = S.units.length ? home() : '';
  $('kit').innerHTML = !S.units.length ? '<p class="card">Add a rental first. Your tools use its bookings, beds and city.</p>' + told() : TOOLS.filter(t => S.tools.includes(t[0])).map(([k, t]) => `<section class="card" id="k-${k}"><h2>${t}</h2>${K[k]()}</section>`).join('') || '<p class="card">Pick at least one tool.</p>';
  for (const [i, v] of typed) if (v && $(i)) $(i).value = v;
  results(); outMin(); show(); chgd = changes().join();
}
const outMin = () => { const s = $('bs')?.value; if ($('be')) $('be').min = s ? plus(s, 1) : ''; }; // the check-out calendar opens at the check-in month
async function copy(b, t) { if (await copyOr(b, t)) say('Copied'); }
function example() {
  const t = today(), b = (u, a, z, g, gn) => ({ u, s: plus(t, a), e: plus(t, z), src: 'demo', g, gn });
  S = { ...fresh(), units: [[1, 'Beach Loft', 2, 4], [2, 'Garden Studio', 1, 2], [3, 'City House', 4, 8]].map(([id, name, beds, guests]) => ({ id, name, beds, guests, z: 'America/Los_Angeles', zn: 'Los Angeles' })), tools: TOOLS.map(x => x[0]), n: 10,
    books: [b(1, -2, 1), b(1, 1, 5, 'Asia/Seoul', 'Seoul'), b(1, 8, 12), b(2, 0, 3), b(2, 3, 6, 'Europe/London', 'London'), b(3, -1, 4), b(3, 9, 13)], fixes: [{ id: 9, u: 2, t: 'Shower drips' }] };
}
// ---- H5: one workspace (founder 12-31): a menu with one view at a time, one set of data under all of them. '#all' = everything on one page, as before.
let view = '', log = [], seek = null, zones = 0, back = null, sayer = 0; // back = the Undo of the sentence just answered (H7)
const WAIT = 'One moment…';
const views = () => [['today', 'Today'], ['rentals', 'Rentals'], ...TOOLS.filter(t => S.tools.includes(t[0])), ['tools', 'Add tools'], ['file', 'Save and move'], ['all', 'All on one page']];
const go = v => { view = v; if (location.hash !== '#' + v) location.hash = v; };
function drawNav() { if (!views().some(v => v[0] === view)) view = TOOLS.some(t => t[0] === view) ? 'tools' : 'today'; // a link to a tool that is not picked opens the picker
  $('nav').innerHTML = views().map(([k, t]) => `<a href="#${k}"${k === view ? ' aria-current="page"' : ''}>${t}</a>`).join(''); }
function show() {
  const all = view === 'all', none = !S.units.length, units = all || view === 'rentals' || none && view === 'today';
  $('v-home').hidden = view !== 'today' || none; $('v-units').hidden = !units; $('v-tools').hidden = !all && view !== 'tools'; $('v-file').hidden = !all && view !== 'file' && !(none && view === 'today');
  $('kit').hidden = !all && !TOOLS.some(t => t[0] === view); for (const e of $('kit').querySelectorAll('section')) e.hidden = !all && e.id !== 'k-' + view;
  $('demobar').innerHTML = demo && !units ? '<strong>This is an example.</strong> Changes are not saved. <button class="sec" data-a="demo">Clear the example</button>' : ''; $('demobar').hidden = !demo || units; $('intro').hidden = !none && !all;
  const a = $('nav').querySelector('[aria-current]'); $('nav').scrollLeft = a.offsetLeft - 60;
}
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v === view) return; view = v; seek = null; noEd(); draw(); scrollTo(0, 0); });

// ---- Time zones: the city list and clock rules of the world clock, loaded only when a city is used.
const needZones = () => S.units.some(u => u.z) || S.books.some(b => b.g);
function loadZones() {
  if (zones) return; zones = 1; const add = (f, next) => { const s = document.createElement('script'); s.src = '../meet/' + f; s.onload = next; s.onerror = () => { zones = 0; say('The city list did not load. Check your connection.'); lost(); }; document.head.append(s); };
  add('cities.js', () => add('zones.js', () => { zones = 2; clocks(); }));
}
// H7: the rules for sentences that change something come in their own file, when the first one is typed.
function loadSay() {
  if (sayer) return; sayer = 1; const s = document.createElement('script'); s.src = 'say.js'; s.onload = () => { if (late()) { save(); draw(); } else drawLog(); }; s.onerror = () => { sayer = 0; lost(); }; document.head.append(s);
}
const run = x => { back = null; x.a = answer(x.q); x.back = back; return !!back; };
const late = () => log.filter(x => x.a === WAIT).map(run).some(Boolean);
// A change that could not be made now must not happen by itself minutes later.
const lost = () => { for (const x of log) if (x.a === WAIT) x.a = 'A part of this page did not load, so nothing was changed. Check your connection and ask again.'; drawLog(); };
const logHtml = () => log.map((x, i) => `<div class="qa"><strong>${esc(x.q)}</strong><div>${x.a}</div>${x.back ? `<div class="row"><button class="sec" data-a="undo" data-v="${i}" aria-label="Undo: ${esc(x.q)}">Undo</button></div>` : ''}</div>`).join(''), drawLog = () => { if ($('log')) $('log').innerHTML = logHtml(); };
// The list arrives late: only the parts that show clocks are drawn again. A full draw() here took away a text shown for copying, or a button under the finger.
function clocks() {
  const on = document.activeElement, keep = on?.closest?.('#home,#k-zone') && { ...on.dataset }, id = on?.id, typed = ['aq', 'cq'].map(i => [i, $(i)?.value]);
  for (const x of log) if (x.a.includes('Loading clocks…')) x.a = answer(x.q);
  if (late()) { save(); draw(); }
  if (S.units.length) { $('home').innerHTML = home(); if ($('k-zone')) $('k-zone').innerHTML = '<h2>Guest times</h2>' + K.zone(); }
  for (const [i, v] of typed) if (v && $(i)) $(i).value = v; results();
  if (!on?.isConnected) (id === 'h0' ? headOf('v-home') : id ? $(id) : keep?.a && [...document.querySelectorAll(`#app [data-a="${keep.a}"]`)].find(x => x.dataset.u === keep.u && x.dataset.v === keep.v))?.focus({ preventScroll: true });
}
const H24 = /^h2/.test(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle || '');
const hm = (u, k) => u[k] || (k === 'in' ? '15:00' : '11:00'), hour = t => { const [h, m] = t.split(':').map(Number); return H24 ? t : (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? ' AM' : ' PM'); };
const fill = (t, u) => t.split('{rental}').join(name(u)).split('{checkin}').join(hour(hm(u, 'in'))).split('{checkout}').join(hour(hm(u, 'out')));
const here = u => u.z || MY, hereName = u => u.zn || info(MY)[1];
const at = (ms, z) => fmt(ms, z, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
const arrives = (u, b) => wall2ms(...b.s.split('-').map(Number), ...hm(u, 'in').split(':').map(Number), here(u));
// The next stretch, within 24 hours, when it is 9 AM to 9 PM for the guest and 8 AM to 9 PM for the host (on this device's clock).
function writeAt(z) {
  const H = 18e5, now = Date.now(), ok = t => { const g = parts(t, z).hour, m = parts(t, MY).hour; return g >= 9 && g < 21 && m >= 8 && m < 21; };
  let a = ok(now) ? now : 0; for (let t = Math.ceil(now / H) * H, i = 0; i < 48; i++, t += H) { if (!a && ok(t)) a = t; else if (a && !ok(t)) return [a, t, a === now]; } return a ? [a, a + 864e5, a === now] : null;
}
const sameSeek = f => seek && seek.t === f.t && seek.u === f.u && seek.s === f.s && seek.e === f.e;
function city(t, u, b) {
  const n = b ? b.gn : u.zn, what = b ? 'guest’s home city' : 'city of the rental', v = b ? b.s + ' ' + b.e : '', open = sameSeek({ t, u: u.id, s: b ? b.s : '', e: b?.e });
  return `<div class="row"><button class="sec" data-a="openc" data-k="${t}" data-u="${u.id}" data-v="${v}" aria-expanded="${!!open}" aria-label="${n ? 'Change' : 'Add'} the ${what}, ${esc(name(u))}${b ? ', ' + nice(b.s) : ''}">${n ? esc(n) + ' · change' : b ? 'Add guest’s home city' : 'Add its city'}</button></div>`
    + (open ? `<div class="seek"><input type="text" id="cq" maxlength="60" autocomplete="off" placeholder="City, e.g. Seoul" aria-label="Search the ${what}"><div class="chips" id="cr" role="status"></div></div>` : '');
}
function results() {
  const i = $('cq'); if (!i) return; const q = i.value.trim(); if (!q) { $('cr').textContent = ''; return; } if (zones !== 2) { $('cr').textContent = 'Loading cities…'; return; }
  const L = cityFind(CITIES.map(c => [c[0], c[1], c[2], '', off(Date.now(), c[0])]), q).slice(0, 5);
  $('cr').innerHTML = L.map(([, z]) => { const c = info(z), n = cityHit(z, q, c[1]) || c[1].split(' / ')[0]; return `<button data-a="setc" data-k="${seek.t}" data-u="${seek.u}" data-s="${seek.e ? seek.s + ' ' + seek.e : ''}" data-v="${z}" data-n="${esc(n)}">${esc(n)}${c[2] ? ', ' + esc(c[2]) : ''}</button>`; }).join('') || 'No city found. Try the nearest big city.';
}
const stays = () => S.units.flatMap(u => of(u.id).filter(b => b.e >= today()).map(b => ({ u, b }))).sort((x, y) => x.b.s < y.b.s ? -1 : x.b.s > y.b.s ? 1 : 0);
function guestLine({ u, b }) {
  if (!b.g) return ''; if (zones !== 2) return 'Loading clocks…'; const a = arrives(u, b), now = Date.now();
  if (now >= a) return `Staying now, so rental time counts: ${at(now, here(u))}. Home is ${esc(b.gn)}.`;
  const w = writeAt(b.g), h = parts(now, b.g).hour;
  return `Now ${at(now, b.g)} in ${esc(b.gn)}${h >= 22 || h < 7 ? ' <span class="tag">Night there</span>' : ''}<br>Check-in ${at(a, here(u))} in ${esc(hereName(u))} = <strong>${at(a, b.g)}</strong> in ${esc(b.gn)}<br>` + (w ? `Good time to write: ${w[2] ? 'now' : at(w[0], MY)} until ${at(w[1], MY)}, your time` : 'No waking hours in common today. Schedule the message on the booking site.');
}
K.zone = () => {
  const L = stays(), G = [...new Set(L.filter(x => x.b.g && x.b.s >= today()).map(x => x.b.g))].slice(0, 9), noCity = S.units.filter(u => !u.z);
  return (noCity.length && zones === 2 ? `<p class="muted">${noCity.map(u => esc(name(u))).join(', ')}: no city set, so this device’s clock is used. <a href="#rentals">Set it under Rentals</a>.</p>` : '')
    + (L.length ? '<ul>' + L.slice(0, 15).map(x => `<li><strong>${esc(name(x.u))}</strong> · ${nice(x.b.s)} to ${nice(x.b.e)}<br>${guestLine(x)}${city('g', x.u, x.b)}</li>`).join('') + '</ul>' + (L.length > 15 ? `<p class="muted">Showing the next 15 of ${L.length} stays.</p>` : '') : '<p>No stays yet. Add bookings in the turnover plan first.</p>')
    + '<p class="muted">“Good time to write” = 9 AM to 9 PM for the guest and 8 AM to 9 PM on this device’s clock.</p>'
    + (G.length ? `<p><a href="../meet/#/?${G.map(z => 'g=' + z).join('&')}">Plan a call with these guests in Overlap</a></p>` : '');
};

// ---- H6: the whole workspace in one file, to open on another device. The file is made and read in the browser; no request carries it.
let pend = null, fileHtml = '';
const mine = () => demo ? own : S, sum = o => many(o.units.length, 'rental') + ', ' + many(o.books.length, 'booking') + ', ' + many(o.fixes.length, 'repair');
const hasData = o => o.units.length + o.books.length + o.fixes.length + o.extra.length + Object.keys(o.tpl).length > 0;
function drawFile() {
  // Drawn only when it changes: a file picker that is open while the page is drawn again would lose its file.
  const has = hasData(mine()), h = pend ? `<p><strong>Replace what is on this device?</strong></p><ul><li>In the file: ${sum(pend.o)}${pend.when ? '<br><span class="muted">Saved ' + esc(pend.when) + '</span>' : ''}</li><li>On this device now: ${sum(mine())}</li></ul><p class="muted">The two are not mixed. What is on this device now will be gone.</p><div class="row"><button data-a="usefile">Replace with the file</button><button class="sec" data-a="nofile">Keep what is here</button></div>`
    : `<p>${has ? 'Save everything to one file. Then open that file in Host Kit on your other phone or computer, or keep it as a backup.' : 'Do you already use Host Kit on another device? Choose “Save and move” there, save the file, and open it here.'}</p><div class="row">${has ? '<button data-a="savefile">Save to a file</button>' : ''}<label class="file sec">Open a saved file<input type="file" id="wf" accept=".json,application/json"></label></div>`
      + (has ? '<p class="muted gap">The file is a copy: later changes on one device do not reach the other. It holds your rentals, bookings, guests’ cities, messages and repairs, and anyone who has the file can read it.</p>' : '');
  if (h !== fileHtml) $('file').innerHTML = fileHtml = h;
}
// Reading a file is in file.js (a saved workspace: clean, readFile, useFile; also printList) and ics.js (a calendar: readCal), loaded when one is used (size budget).
function openFile(i, src, f) {
  if (window[f]) return window[f](i); const e = document.createElement('script'); e.src = src; e.onload = () => window[f](i); e.onerror = () => { i.value = ''; say('A part of this page did not load, so nothing was changed. Check your connection and try again.'); }; document.head.append(e);
}

// ---- Today: what all tools say about the next 7 days.
function home() {
  const end = plus(today(), 7), E = turnovers(7).map(x => [x.d, 0, `Clean <a href="#turn">${esc(name(x.u))}</a> ${x.same ? '<span class="tag">Same day</span>' : ''}`])
    .concat(stays().filter(x => x.b.s >= today() && x.b.s <= end).map(({ u, b }) => [b.s, 1, `Guest arrives at <a href="#zone">${esc(name(u))}</a>, ${hour(hm(u, 'in'))}` + (b.g && zones === 2 ? ` <span class="muted">(${at(arrives(u, b), b.g)} in ${esc(b.gn)})</span>` : '')])).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]);
  const C = clashes(), F = S.fixes.length, days = [...new Set(E.map(x => x[0]))];
  return `<h2 id="h0">Today, ${nice(today())}</h2>` + (C.length ? `<p><span class="tag">Bookings overlap</span> ${C.map(esc).join(', ')}. Check the booking site.</p>` : '') + same2() + (changes().length ? '<p><span class="tag">Plan changed</span> <a href="#turn">Copy it again for your cleaner</a></p>' : '') + (F ? `<p><a href="#fix">${many(F, 'open repair')}</a></p>` : '')
    + (days.length ? '<ul>' + days.map(d => `<li><strong>${d === today() ? 'Today' : nice(d)}</strong>${E.filter(x => x[0] === d).map(x => '<br>' + x[2]).join('')}</li>`).join('') + '</ul>' : `<p>Nothing in the next 7 days.${ahead() || ' <a href="#turn">Add bookings</a> to fill this page.'}</p>`)
    + `<h2 class="gap">Ask your workspace</h2><p class="muted">Answers come from your own data by fixed rules, in this browser. This is not an AI model. You can also add bookings, guests’ cities and repairs, and tick cleaning steps.</p><div class="top"><input type="text" id="aq" maxlength="160" autocomplete="off" placeholder="e.g. Who arrives this week?" aria-label="Ask your workspace"><button data-a="ask">Ask</button></div>`
    + '<div class="chips">' + ['What do I clean this week?', 'Who arrives this week?', 'Can I write to my guests now?', 'Which rentals are free?', 'How many towels do I need?'].map(q => `<button data-a="askx" data-v="${q}">${q}</button>`).join('') + '<button data-a="fillq">Add a booking by typing</button></div>'
    + `<div id="log" role="log">${logHtml()}</div>`;
}
const list = (L, no) => L.length ? '<ul>' + L.map(x => `<li>${x}</li>`).join('') + '</ul>' : no;
// Where a rental's name stands in a question, as a whole word: a rental called 'Ten' is not meant by 'often'.
const spot = (q, n) => { const t = q.toLowerCase(), w = /[a-z0-9]/; n = n.toLowerCase(); for (let i = t.indexOf(n); i >= 0; i = t.indexOf(n, i + 1)) if (!(w.test(n[0]) && w.test(t[i - 1] || '')) && !(w.test(n.at(-1)) && w.test(t[i + n.length] || ''))) return i; return -1; };
const without = (q, u) => { const i = u ? spot(q, name(u)) : -1; return i < 0 ? q : q.slice(0, i) + ' ' + q.slice(i + name(u).length); };
function answer(q) {
  // The name is taken out before the rules look at the words: 'When is Guest House free?' is not about guests.
  const u = [...S.units].sort((a, b) => name(b).length - name(a).length).find(u => spot(q, name(u)) >= 0), t = without(q, u).toLowerCase(), mine = x => !u || x.u === u, at0 = today();
  const [from, to, when] = /\btomorrow\b/.test(t) ? [plus(at0, 1), plus(at0, 1), 'tomorrow'] : /\b(today|tonight)\b/.test(t) ? [at0, at0, 'today'] : /\bmonth\b/.test(t) ? [at0, plus(at0, 30), 'in the next 30 days'] : [at0, plus(at0, 7), 'in the next 7 days'], inn = d => d >= from && d <= to;
  const add = /^(?:please )?(?:add|new|log|report)(?: an?)? repairs?\b[:,]?\s*(.*)$/i.exec(q);
  if (add) {
    let x = without(add[1], u); x = x.replace(/^\s*(?:(?:for|at|in)\b)?[\s:,-]*|(?:\s+(?:for|at|in))?[\s:,-]*$/gi, '');
    const r = u || (S.units.length === 1 ? S.units[0] : null); if (!r) return 'Which rental? Write for example: add repair ' + esc(name(S.units[0])) + ': shower drips'; if (!x) return 'What is broken? Write for example: add repair ' + esc(name(r)) + ': shower drips';
    const id = S.n++; S.fixes.push({ id, u: r.id, t: x }); back = () => { S.fixes = S.fixes.filter(f => f.id !== id); return 'Undone: the repair is removed.'; }; if (!S.tools.includes('fix')) S.tools.push('fix'); return `Added to <a href="#fix">Repairs</a>: ${esc(name(r))}: ${esc(x)}`;
  }
  // Sentences that change something (say.js). A question is never one: 'Is my guest from Seoul?' must not set a city.
  if (/^(?:please )?(?:(?:add|new|log|enter)(?: an?)?(?: new)? (?:booking|stay|reservation|guest)\b(?!['’])|(?:tick|check off|mark)\b)/i.test(q) || !/\?\s*$|^\s*(?:who|what|when|where|which|how|is|are|does|do|can)\b/i.test(q) && /\bguest\b/.test(t) && /\b(?:is|are|lives?|comes?) (?:from|in)\b|^(?:please )?(?:set|change)\b.*\b(?:city|home)\b/.test(t)) { if (window.SAY) return SAY(q, u); loadSay(); return WAIT; }
  if (/\b(?:cancel|extend|move|change|remove|delete)/.test(t) && /book|stay|guest|night|date|reserv/.test(t)) return 'I cannot do that by typing. Use Change or Remove next to the booking in the <a href="#turn">Turnover plan</a>. Bookings from a calendar file: change them on the booking site, then choose a new file.';
  if (/repair|broken|fix/.test(t)) return list(S.fixes.filter(f => !u || f.u === u.id).map(f => esc(name(unit(f.u))) + ': ' + esc(f.t)), 'No open repairs.') + '<p class="muted">To add one: add repair ' + esc(name(u || S.units[0])) + ': shower drips</p>';
  if (/towel|sheet|laundry|linen/.test(t)) return K.laundry();
  const io = /\b(?:what|which) (?:time|hour)\b/.test(t) && /check(?:s|ed|ing)?[- ]?(in|out)s?\b/.exec(t);
  if (io) return list(S.units.filter(x => !u || x === u).map(x => { const o = io[1] === 'out', b = of(x.id).find(b => (o ? b.e : b.s) >= at0); return esc(name(x)) + ': ' + (o ? 'checkout by ' : 'check-in from ') + hour(hm(x, io[1])) + (b ? ', next on ' + nice(o ? b.e : b.s) : ''); }), '') + '<p class="muted">Rental time. Change it under <a href="#rentals">Rentals</a>.</p>';
  if (/\bstay(s|ing)?\b|\bsleep(s|ing)?\b/.test(t)) { const [a, z, w] = /\bweek\b/.test(t) || when !== 'in the next 7 days' ? [from, to, when] : [at0, at0, 'tonight']; return list(stays().filter(x => mine(x) && x.b.s <= z && x.b.e > a).map(({ u, b }) => esc(name(u)) + ' · ' + nice(b.s) + ' to ' + nice(b.e) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'Nobody stays ' + (w === 'today' ? 'tonight' : w) + '.'); }
  if (/\bwrite\b|\bmessage|\bcall\b|\btime\b|asleep|awake/.test(t)) return list(stays().filter(x => mine(x) && x.b.g).slice(0, 5).map(x => '<strong>' + esc(name(x.u)) + '</strong> · ' + nice(x.b.s) + '<br>' + guestLine(x)), 'No guest has a home city yet. Add it under <a href="#' + (S.tools.includes('zone') ? 'zone">Guest times' : 'tools">Add tools') + '</a>.');
  if (/clean|turnover|check(s|ed|ing)?[- ]?outs?\b|leav/.test(t)) return list(turnovers(30).filter(x => mine(x) && inn(x.d)).map(x => nice(x.d) + ' · ' + esc(name(x.u)) + (x.same ? ' <span class="tag">Same day</span>' : '')), 'No cleanings ' + when + '.' + ahead('out', u));
  if (/arriv|check(s|ed|ing)?[- ]?in(s|to)?\b|coming|guests?\b/.test(t)) return list(stays().filter(x => mine(x) && inn(x.b.s)).map(({ u, b }) => nice(b.s) + ', ' + hour(hm(u, 'in')) + ' · ' + esc(name(u)) + (b.gn ? ' · from ' + esc(b.gn) : '')), 'No arrivals ' + when + '.' + ahead('in', u));
  if (/free|empty|vacant|available|open/.test(t)) return list(S.units.filter(x => !u || x === u).map(x => { const d = freeDay(x.id); return esc(name(x)) + ': ' + (d ? 'next day without a booking is ' + nice(d) : d === '' ? 'no free day in the next 120 days' : 'no bookings added yet'); }), '');
  return 'I did not understand that. I can answer about cleanings, arrivals, guest times, free days, laundry and repairs, and I can add a repair, a booking or a guest’s city, or tick a cleaning step: “add repair ' + esc(name(S.units[0])) + ': shower drips”.';
}
function ask(q) { q = q.trim(); if (!q) { say('Type a question first.'); return; } const x = { q }; run(x); log = [x, ...log].slice(0, 5); $('aq').value = ''; }
document.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || ev.isComposing) return; if (ev.target.id === 'aq') document.querySelector('[data-a=ask]').click(); if (ev.target.id === 'cq') $('cr').querySelector('button')?.click(); });
const noEd = () => { if (ed) { ed = null; if ($('bs')) $('bs').value = $('be').value = ''; } };
const A = {
  addu() { if (demo) { demo = false; S = own; log = []; } if (view !== 'all') go('rentals'); S.units.push({ id: S.n++, name: '', beds: 1, guests: 2 }); },
  demo() { log = []; if (demo) { demo = false; S = own; } else { own = S; demo = true; example(); say('This is an example. Nothing is saved.'); } },
  delu(b) { const id = +b.dataset.u, u = unit(id); if (!twice(b, 'Remove for good?')) return false; S.units = S.units.filter(x => x !== u); S.books = S.books.filter(x => x.u !== id); S.fixes = S.fixes.filter(x => x.u !== id); if (!S.tools.includes('turn') || !changes().length) return; if (view !== 'all') go('turn'); save(); draw(); say('Rental removed. Copy the new plan for your cleaner.'); scrollTo(0, 0); headOf('k-turn').focus({ preventScroll: true }); return false; },
  book() { pickU = S.units.find(u => !of(u.id).length).id; if (!S.tools.includes('turn')) S.tools.push('turn'); go('turn'); save(); draw(); scrollTo(0, 0); headOf('k-turn').focus({ preventScroll: true }); return false; },
  step(b) { const u = unit(+b.dataset.u), k = b.dataset.k; u[k] = Math.min(30, Math.max(1, u[k] + +b.dataset.v)); },
  tool(b) { const v = b.dataset.v; if (!S.tools.includes(v) && view !== 'all' && view !== 'tools') go(v); S.tools = S.tools.includes(v) ? S.tools.filter(x => x !== v) : [...S.tools, v]; },
  pu(b) { pickU = +b.dataset.v; }, pt(b) { pickT = b.dataset.v; },
  addb() { const s = $('bs').value, e = $('be').value; if (!s || !e || e <= s) { say(!s || !e ? 'Pick both dates.' : 'Check-out must be after check-in.'); return false; }
    if (e < today()) { say('That stay is already over.'); return false; }
    if (ed && twin(ed, { u: ed.u, s, e })) { noEd(); say('The dates stay as they were'); return; } if (ed) pickU = ed.u; if (S.books.some(b => twin(b, { u: pickU, s, e }))) { say('These dates are already in the plan.'); return false; }
    // The same guest with other dates (H14): the home city stays.
    if (ed) { const b = S.books.find(b => b.src === 'hand' && twin(b, ed)), g = b.gn; b.s = s; b.e = e; noEd(); say('Dates changed' + (g ? '. Guest still from ' + g : '')); return; }
    S.books.push({ u: pickU, s, e, src: 'hand' }); $('bs').value = $('be').value = ''; say('Booking added'); },
  edb(b) { const [s, e] = b.dataset.v.split(' '); ed = { u: +b.dataset.u, s, e }; $('bs').value = s; $('be').value = e; }, noed() { noEd(); },
  delb(b) { if (!twice(b, 'Remove?')) return false; const [s, e] = b.dataset.v.split(' '); S.books = S.books.filter(x => x.src !== 'hand' || !twin(x, { u: +b.dataset.u, s, e })); say('Booking removed'); },
  clrb(b) { if (!twice(b, 'Clear all?')) return false; S.books = S.books.filter(x => x.u !== +b.dataset.u); },
  addx() { const v = $('ex').value.trim(); if (!v) { say('Type a step first.'); return false; } S.extra.push(v); $('ex').value = ''; }, clrx() { S.extra = []; }, untick() { delete S.done[pickU]; delete S.on[pickU]; },
  addf() { const v = $('fx').value.trim(); if (!v) { say('Type what is broken first.'); return false; } S.fixes.push({ id: S.n++, u: pickU, t: v }); $('fx').value = ''; },
  delf(b) { S.fixes = S.fixes.filter(f => f.id !== +b.dataset.v); },
  cpturn(b) {
    const T = turnovers(30), P = plans(), G = diff(P), L = sentL(T), p = P.filter(x => x.d !== today() || diff([x]).length).map(x => ({ d: x.d, L: x.L, n: x.n })), n = {};
    for (const l of [...p.flatMap(x => x.L), ...L]) { const u = l.split(' ')[0]; n[u] = known(u); }
    copy(b, (G.length ? 'Changed since the plan of ' + nice(P[0].d) + ':\n' + G.map(x => '- ' + x).join('\n') + '\n\n' : '') + 'Cleanings, next 30 days\n' + (turnText(T) || 'None')); S.sent = { d: today(), L, p, n }; save(); if ($('chg')) $('chg').textContent = '· in the text for your cleaner:'; return false; },
  cpfix(b) { copy(b, fixText()); return false; },
  cpclean(b) { const u = unit(pickU); copy(b, name(u) + '\n' + checklist(u).map(t => '- ' + t).join('\n')); return false; },
  prclean(b) { openFile(b, 'file.js', 'printList'); return false; },
  cpmsg(b) { copy(b, fill($('tx').value, unit(pickU))); return false; },
  setc(b) { const f = seek, z = b.dataset.v, n = b.dataset.n; seek = null; if (f.t === 'u') { const u = unit(f.u); u.z = z; u.zn = n; } else for (const x of S.books) if (twin(x, f)) { x.g = z; x.gn = n; } say(n + ' saved'); },
  openc(b) { const [s, e] = (b.dataset.v || '').split(' '); const f = { t: b.dataset.k, u: +b.dataset.u, s, e }; seek = sameSeek(f) ? null : f; loadZones(); if ($('cq')) $('cq').value = ''; },
  savefile(b) { openFile(b, 'file.js', 'saveFile'); return false; },
  usefile() { useFile(); return false; }, nofile() { pend = null; draw(); headOf('v-file').focus({ preventScroll: true }); say('Nothing was changed'); return false; },
  ask() { ask($('aq').value); }, askx(b) { ask(b.dataset.v); },
  undo(b) { const x = log[+b.dataset.v]; x.a = x.back(); x.back = null; },
  fillq() { const i = $('aq'), d = n => nice(plus(today(), n)).slice(5); i.value = `add booking ${name(S.units[0])} ${d(7)} to ${d(10)} from Seoul`; i.focus(); loadSay(); loadZones(); say('Change the example, then tap Ask'); return false; },
  wipe(b) { if (!twice(b, 'Tap again to delete everything')) return false; demo = false; log = []; seek = null; pend = null; S = fresh(); b.textContent = b.dataset.t; delete b.dataset.t; try { localStorage.removeItem(KEY); } catch { } draw(); say('Deleted'); return false; } };
// Anything that removes data needs a second tap; the question goes away after 4 seconds.
function twice(b, q) { if (b.dataset.t) return true; b.dataset.t = b.textContent; b.textContent = q; setTimeout(() => { if (b.dataset.t) { b.textContent = b.dataset.t; delete b.dataset.t; } }, 4000); return false; }
// The pressed control is gone after a redraw (last repair done, file read): never drop a keyboard or screen reader user at the top of the page.
const headOf = box => { const h = document.querySelector('#' + box + ' h2') || $('demo'); h.tabIndex = -1; return h; };
const toFile = u => document.querySelector(`#k-turn input[type=file][data-u="${u}"]`)?.focus({ preventScroll: true });
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  if (A[b.dataset.a](b) === false) return;
  // The page is drawn again: focus goes back to the same button, or to the new rental's name.
  const d = { ...b.dataset }, box = b.closest('section')?.id; save(); draw();
  const L = [...document.querySelectorAll((box ? '#' + box + ' ' : '') + '[data-a="' + d.a + '"]')], same = L.find(x => x.dataset.v === d.v && x.dataset.u === d.u && x.dataset.k === d.k) || L[0];
  if (d.a === 'openc' && seek) $('cq').focus(); else if (d.a === 'edb') { $('edh').focus({ preventScroll: true }); $('edh').scrollIntoView({ block: 'center' }); } else if (d.a === 'undo') { $('log').tabIndex = -1; $('log').focus({ preventScroll: true }); } else if (d.a === 'ask' || d.a === 'askx') $('aq')?.focus({ preventScroll: true });
  else if (d.a === 'setc') document.querySelector(`[data-a=openc][data-k="${d.k}"][data-u="${d.u}"]${d.s ? `[data-v="${d.s}"]` : ''}`)?.focus({ preventScroll: true });
  else if (d.a === 'addu') $('units').querySelector('.unit:last-child input').focus(); else if (d.a === 'clrb') toFile(d.u);
  else (same || (box ? headOf(box) : document.querySelector('[data-a=addu]'))).focus({ preventScroll: true });
});
document.addEventListener('change', ev => {
  const i = ev.target;
  if (i.type === 'checkbox') { const u = unit(+i.dataset.u); expire(); const D = (S.done[u.id] || []).filter(t => t !== i.dataset.t); ticks(u, i.checked ? [...D, i.dataset.t] : D); $('tk').textContent = tickNote(u); save(); if (drawn !== today()) draw(); return; }
  if (i.type !== 'file' || !i.files[0]) return;
  if (i.id === 'wf') return openFile(i, 'file.js', 'readFile');
  openFile(i, 'ics.js', 'readCal');
});
document.addEventListener('input', ev => {
  const i = ev.target; if (i.id === 'tx') { S.tpl[pickT] = i.value; save(); }
  if (i.dataset.f === 'in' || i.dataset.f === 'out') { if (i.value) { unit(+i.dataset.u)[i.dataset.f] = i.value; save(); } }
  if (i.id === 'cq') results(); if (i.id === 'bs') outMin();
  if (i.dataset.f === 'name') { unit(+i.dataset.u).name = i.value; save(); }
});
// Names and hours are used all over the kit: draw it again once the field is finished, without touching the field itself.
// Not while a finger or mouse button is down: the menu would be replaced under it and the tap lost (H10). Safari gives no relatedTarget for links and buttons.
let press = false; for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) addEventListener(e, () => { press = v; }, true);
document.addEventListener('focusout', ev => {
  if (!ev.target.dataset?.f || ev.relatedTarget?.closest?.('[data-a],a')) return; const n = draws;
  const f = () => { if (press) setTimeout(f, 50); else if (n === draws && !document.activeElement?.closest?.('#units')) { const t = redraw(); if (t) say(t); } }; setTimeout(f, 50);
});
// Open in two tabs: take over what the other one saved, or the last tab to save would wipe the other's work.
addEventListener('storage', ev => { if (ev.key !== KEY && ev.key !== null) return; if (demo) own = stored(); else { S = stored(); draw(); } });
// A tab left open for days: 'today' has moved, so the plan is drawn again when the host comes back to it.
for (const e of ['visibilitychange', 'focus']) addEventListener(e, () => { if (!document.hidden && drawn !== today()) draw(); });
expire(); S.books = S.books.filter(b => b.e >= today()); // in this order: a stay that is over still clears the ticks
view = location.hash.slice(1); draw(); $('app').hidden = false; document.querySelector('.nostart').remove();
