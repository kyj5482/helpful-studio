// Host Kit (H1, founder idea 12-29): choose tools, get one page with them. Everything stays in localStorage 'hs_host'; no request carries any of it.
// Days are plain 'YYYY-MM-DD' strings: a booking runs from s (check-in day) to e (check-out day), as in the calendar files of booking sites.
const KEY = 'hs_host', $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date()), plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n, 12)); };
const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const TOOLS = [['turn', 'Turnover plan', 'Who checks out when, and which cleanings are same-day'], ['clean', 'Cleaning checklist', 'A list per rental, sized to its beds and guests'],
  ['laundry', 'Laundry counts', 'Sheets and towels for the next 14 days'], ['guest', 'Guest messages', 'Check-in, checkout and review texts to copy'], ['fix', 'Repairs', 'What is broken, and the next day without a booking']];
const TPL = { 'Check-in': 'Hi [guest name], welcome to {rental}! Check-in starts at 3 PM. I will send the door code separately. Any questions, just reply here.',
  'Checkout': 'Hi [guest name], a quick reminder that checkout at {rental} is at 11 AM tomorrow. Please lock the door when you leave. Thank you for staying!',
  'Problem': 'Hi [guest name], thank you for telling me, and I am sorry about this. I am on it and will update you by [time].', 'Review': 'Hi [guest name], thank you for staying at {rental}. If you have a minute, an honest review helps us a lot.' };
const fresh = () => ({ units: [], books: [], tools: ['turn', 'clean'], tpl: {}, extra: [], done: {}, fixes: [], n: 1 });
let S = fresh(), pickU = 0, pickT = 'Check-in', demo = false, own = null;
const stored = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.units)) return { ...fresh(), ...o }; } catch { } return fresh(); };
S = stored();
const save = () => { if (demo) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { say('This browser did not save your changes. They are gone when you close the page.'); } };
let mt; const say = t => { $('msg').textContent = t; clearTimeout(mt); mt = setTimeout(() => { $('msg').textContent = ''; }, 5000); };
const name = u => u.name.trim() || 'Rental ' + (S.units.indexOf(u) + 1), unit = id => S.units.find(u => u.id === id), twin = (a, b) => a.u === b.u && a.s === b.s && a.e === b.e;
// Linked booking sites copy each other's stays, so the same dates in two calendars count once.
const of = id => S.books.filter((b, i, L) => b.u === id && L.findIndex(x => twin(x, b)) === i).sort((a, b) => a.s < b.s ? -1 : 1);
const twins = () => S.books.filter((b, i, L) => L.findIndex(x => twin(x, b)) !== i).filter((b, i, L) => L.findIndex(x => twin(x, b)) === i).map(b => name(unit(b.u)) + ': ' + nice(b.s));

// Calendar file → bookings. Long lines are folded (RFC 5545), a day-only DTEND is the check-out day. Blocked days are not stays.
function readIcs(txt) {
  const L = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = []; let ev = null, src = 'file', skipped = 0;
  const day = l => { const v = l.slice(l.indexOf(':') + 1).trim(), m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z?))?$/.exec(v); if (!m) return null;
    return m[7] ? iso(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]))) : m[1] + '-' + m[2] + '-' + m[3]; };
  for (const l of L) {
    if (/^PRODID/i.test(l)) src = l.slice(l.indexOf(':') + 1).trim().slice(0, 80);
    else if (/^BEGIN:VEVENT/i.test(l)) ev = {};
    else if (!ev) continue;
    else if (/^DTSTART[;:]/i.test(l)) ev.s = day(l); else if (/^DTEND[;:]/i.test(l)) ev.e = day(l); else if (/^SUMMARY[;:]/i.test(l)) ev.t = l.slice(l.indexOf(':') + 1); else if (/^STATUS:CANCELLED/i.test(l)) ev.x = 1;
    else if (/^END:VEVENT/i.test(l)) {
      // Booking.com writes 'CLOSED - Not available' for real stays too, so only plain blocks are left out.
      const block = ev.x || (/not available|^\s*blocked|unavailable/i.test(ev.t || '') && !/^\s*closed/i.test(ev.t || ''));
      if (ev.s && ev.e && ev.e > ev.s) { if (block) skipped++; else if (!out.some(o => o.s === ev.s && o.e === ev.e)) out.push({ s: ev.s, e: ev.e }); } ev = null;
    }
  }
  return { src, out, skipped, cal: /BEGIN:VCALENDAR/i.test(txt) };
}
// Every check-out from today on: the next check-in at that rental says how much time the cleaner has.
function turnovers(days) {
  const t = today(), end = plus(t, days), out = [];
  for (const u of S.units) { const B = of(u.id), seen = new Set();
    for (const b of B) if (b.e >= t && b.e <= end && !seen.has(b.e)) { seen.add(b.e); const n = B.find(x => x !== b && x.s >= b.e); out.push({ u, d: b.e, next: n ? n.s : null, same: !!n && n.s === b.e }); } }
  return out.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : b.same - a.same);
}
const clashes = () => S.units.flatMap(u => { const B = of(u.id), out = []; let last = null; for (const b of B) { if (last && b.s < last.e) out.push(name(u) + ': ' + nice(b.s)); if (!last || b.e > last.e) last = b; } return out; });
const freeDay = id => { const B = of(id); if (!B.length) return null; for (let i = 0, d = today(); i < 120; i++, d = plus(d, 1)) if (!B.some(b => b.s <= d && d <= b.e)) return d; return ''; };
const checklist = u => ['Open windows, start the laundry', 'Make ' + many(u.beds, 'bed') + ' with fresh sheets', 'Set out ' + many(u.guests, 'bath towel') + ' and ' + many(u.guests, 'hand towel'),
  'Clean the bathroom, refill soap and toilet paper', 'Clean the kitchen, empty the fridge and the trash', 'Vacuum and mop the floors', 'Check for damage and things left behind', 'Test the lights, Wi-Fi, heating or AC', 'Take photos, lock the door', ...S.extra];
const turnText = T => T.map(x => nice(x.d) + ' · ' + name(x.u) + ' · ' + (x.same ? 'SAME DAY: the next guest arrives on this date too' : x.next ? 'next guest ' + nice(x.next) : 'no next booking yet')).join('\n');

const chips = (a, list, on) => '<div class="chips">' + list.map(([v, l]) => `<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${v === on}">${esc(l)}</button>`).join('') + '</div>';
const step = (u, k, l) => `<span class="st">${l} <button class="sec" data-a="step" data-u="${u.id}" data-k="${k}" data-v="-1" aria-label="Fewer ${l.toLowerCase()} at ${esc(name(u))}">−</button><output>${u[k]}</output><button class="sec" data-a="step" data-u="${u.id}" data-k="${k}" data-v="1" aria-label="More ${l.toLowerCase()} at ${esc(name(u))}">+</button></span>`;
function drawUnits() {
  $('units').innerHTML = S.units.map(u => `<div class="unit"><div class="top"><input type="text" maxlength="60" data-u="${u.id}" data-f="name" value="${esc(u.name)}" placeholder="Name, e.g. Beach Loft" aria-label="Name of rental ${S.units.indexOf(u) + 1}"><button class="sec" data-a="delu" data-u="${u.id}" aria-label="Remove ${esc(name(u))}">Remove</button></div><div class="row">${step(u, 'beds', 'Beds')}${step(u, 'guests', 'Guests')}</div></div>`).join('') + (demo ? '<p class="muted"><strong>This is an example.</strong> Changes here are not saved. Tap “Add a rental” to start your own.</p>' : '') || '<p class="muted">Add your first rental, or look at an example with three.</p>';
  $('demo').hidden = S.units.length > 0 && !demo; $('demo').textContent = demo ? 'Clear the example' : 'Show me an example';
}
const drawTools = () => { $('tools').innerHTML = TOOLS.map(([k, t, d]) => `<button class="tool" data-a="tool" data-v="${k}" aria-pressed="${S.tools.includes(k)}"><b>${t}</b><small>${d}</small></button>`).join(''); };
const K = {
  turn() {
    const T = turnovers(30), C = clashes(), D = twins(), H = S.books.filter(b => b.src === 'hand'), same = T.filter(x => x.same).length;
    return (C.length ? `<p><span class="tag">Bookings overlap</span> ${C.map(esc).join(', ')}. Check the booking site.</p>` : '')
      + (D.length ? `<p class="muted">Same dates in two calendars, counted once: ${D.map(esc).join(', ')}. This is normal if your booking sites are linked. If they are not, check for a double booking.</p>` : '')
      + (T.length ? `<p><strong>${many(T.length, 'cleaning')} in the next 30 days</strong>${same ? ', ' + same + ' same-day' : ''}</p><ul>` + T.map(x => `<li><strong>${nice(x.d)}</strong> · ${esc(name(x.u))} ${x.same ? '<span class="tag">Same day</span>' : `<span class="muted">${x.next ? 'next guest ' + nice(x.next) : 'no next booking yet'}</span>`}</li>`).join('') + '</ul><div class="row"><button data-a="cpturn">Copy for your cleaner</button></div>' : '<p>No check-outs in the next 30 days yet. Add bookings below.</p>')
      + '<h3>Add bookings</h3>' + S.units.map(u => `<div class="unit"><strong>${esc(name(u))}</strong> <span class="muted">${many(of(u.id).length, 'booking')}</span><div class="row"><label class="file sec">Choose .ics file<input type="file" accept=".ics,text/calendar" data-u="${u.id}" aria-label="Calendar file for ${esc(name(u))}"></label>${of(u.id).length ? `<button class="sec" data-a="clrb" data-u="${u.id}" aria-label="Clear bookings of ${esc(name(u))}">Clear</button>` : ''}</div></div>`).join('')
      + '<h3>Or type one</h3>' + chips('pu', S.units.map(u => [u.id, name(u)]), pickU) + '<div class="two"><label>Check-in<input type="date" id="bs"></label><label>Check-out<input type="date" id="be"></label></div><div class="row"><button class="sec" data-a="addb">Add booking</button></div>'
      + (H.length ? '<ul>' + H.map(b => { const t = name(unit(b.u)) + ', ' + nice(b.s) + ' to ' + nice(b.e); return `<li class="li"><span>${esc(t)}</span><button class="sec" data-a="delb" data-u="${b.u}" data-v="${b.s} ${b.e}" aria-label="Remove booking: ${esc(t)}">Remove</button></li>`; }).join('') + '</ul>' : '');
  },
  clean() { const u = unit(pickU); return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + '<ul>' + checklist(u).map(t => `<li><label class="ck"><input type="checkbox" data-u="${u.id}" data-t="${esc(t)}"${(S.done[u.id] || []).includes(t) ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('') + '</ul><div class="row"><input type="text" id="ex" maxlength="120" placeholder="Your own step, e.g. Water the plants" aria-label="Your own step"><button class="sec" data-a="addx">Add step</button>' + (S.extra.length ? '<button class="sec" data-a="clrx">Remove my steps</button>' : '') + '<button class="sec" data-a="untick">Untick all</button><button data-a="cpclean">Copy checklist</button><button class="sec" data-a="prclean">Print this checklist</button></div>'; },
  laundry() {
    const T = turnovers(14), R = S.units.map(u => [u, T.filter(x => x.u === u).length]).filter(r => r[1]), sum = f => R.reduce((a, [u, n]) => a + n * f(u), 0);
    return R.length ? `<p><strong>${many(sum(u => u.beds), 'sheet set')}, ${many(sum(u => u.guests), 'bath towel')}, ${many(sum(u => u.guests), 'hand towel')}</strong> for the next 14 days</p><ul>` + R.map(([u, n]) => `<li>${esc(name(u))}: ${many(n, 'cleaning')} · ${many(n * u.beds, 'sheet set')} · ${many(n * u.guests, 'bath towel')}</li>`).join('') + '</ul><p class="muted">Counted as one sheet set per bed and one of each towel per guest, for a full house.</p>' : '<p>No check-outs in the next 14 days. Add bookings in the turnover plan first.</p>' + (S.tools.includes('turn') ? '' : '<button class="sec" data-a="tool" data-v="turn">Add the turnover plan</button>');
  },
  guest() { return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + chips('pt', Object.keys(TPL).map(t => [t, t]), pickT) + `<label class="muted" for="tx">Edit it once; {rental} becomes the name when you copy.</label><textarea id="tx" rows="5" maxlength="1500">${esc(S.tpl[pickT] ?? TPL[pickT])}</textarea><div class="row"><button data-a="cpmsg">Copy for ${esc(name(unit(pickU)))}</button></div>`; },
  fix() {
    return chips('pu', S.units.map(x => [x.id, name(x)]), pickU) + '<div class="row"><input type="text" id="fx" maxlength="160" placeholder="What is broken? e.g. Shower drips" aria-label="What is broken"><button class="sec" data-a="addf">Add repair</button></div>'
      + (S.fixes.length ? '<ul>' + S.fixes.map(f => { const d = freeDay(f.u); return `<li class="li"><span><strong>${esc(name(unit(f.u)))}</strong>: ${esc(f.t)}<br><span class="muted">${d ? 'Next day without a booking: ' + nice(d) : d === '' ? 'No free day in the next 120 days' : 'Add bookings to see a free day'}</span></span><button class="sec" data-a="delf" data-v="${f.id}" aria-label="Done: ${esc(f.t)}">Done</button></li>`; }).join('') + '</ul>' : '<p class="muted">Nothing to repair.</p>');
  } };
let drawn;
function draw() {
  drawn = today();
  if (!unit(pickU)) pickU = S.units.length ? S.units[0].id : 0;
  // What is typed but not added yet stays when another button draws the page again.
  const typed = ['bs', 'be', 'ex', 'fx'].map(i => [i, $(i)?.value]);
  drawUnits(); drawTools();
  $('kit').innerHTML = !S.units.length ? '<p class="card">Add a rental in step 1 and your kit appears here.</p>' : TOOLS.filter(t => S.tools.includes(t[0])).map(([k, t]) => `<section class="card" id="k-${k}"><h2>${t}</h2>${K[k]()}</section>`).join('') || '<p class="card">Pick at least one tool in step 2.</p>';
  for (const [i, v] of typed) if (v && $(i)) $(i).value = v;
}
async function copy(t) { try { await navigator.clipboard.writeText(t); say('Copied'); } catch { say('Your browser blocked copying. Select the text and copy it by hand.'); } }
function example() {
  const t = today(), id = [1, 2, 3], b = (u, a, z) => ({ u, s: plus(t, a), e: plus(t, z), src: 'demo' });
  S = { ...fresh(), units: [{ id: 1, name: 'Beach Loft', beds: 2, guests: 4 }, { id: 2, name: 'Garden Studio', beds: 1, guests: 2 }, { id: 3, name: 'City House', beds: 4, guests: 8 }], tools: TOOLS.map(x => x[0]), n: 10,
    books: [b(1, -2, 1), b(1, 1, 5), b(1, 8, 12), b(2, 0, 3), b(2, 3, 6), b(3, -1, 4), b(3, 9, 13)], fixes: [{ id: 9, u: 2, t: 'Shower drips' }] };
}
const A = {
  addu() { if (demo) { demo = false; S = own; } S.units.push({ id: S.n++, name: '', beds: 1, guests: 2 }); },
  demo() { if (demo) { demo = false; S = own; } else { own = S; demo = true; example(); say('This is an example. Nothing is saved.'); } },
  delu(b) { const id = +b.dataset.u, u = unit(id); if (!twice(b, 'Remove for good?')) return false; S.units = S.units.filter(x => x !== u); S.books = S.books.filter(x => x.u !== id); S.fixes = S.fixes.filter(x => x.u !== id); },
  step(b) { const u = unit(+b.dataset.u), k = b.dataset.k; u[k] = Math.min(30, Math.max(1, u[k] + +b.dataset.v)); },
  tool(b) { const v = b.dataset.v; S.tools = S.tools.includes(v) ? S.tools.filter(x => x !== v) : [...S.tools, v]; },
  pu(b) { pickU = +b.dataset.v; }, pt(b) { pickT = b.dataset.v; },
  addb() { const s = $('bs').value, e = $('be').value; if (!s || !e || e <= s) { say(!s || !e ? 'Pick both dates.' : 'Check-out must be after check-in.'); return false; }
    if (e < today()) { say('That stay is already over.'); return false; } if (S.books.some(b => twin(b, { u: pickU, s, e }))) { say('These dates are already in the plan.'); return false; }
    S.books.push({ u: pickU, s, e, src: 'hand' }); $('bs').value = $('be').value = ''; say('Booking added'); },
  delb(b) { const [s, e] = b.dataset.v.split(' '); S.books = S.books.filter(x => x.src !== 'hand' || !twin(x, { u: +b.dataset.u, s, e })); say('Booking removed'); },
  clrb(b) { if (!twice(b, 'Clear all?')) return false; S.books = S.books.filter(x => x.u !== +b.dataset.u); },
  addx() { const v = $('ex').value.trim(); if (!v) { say('Type a step first.'); return false; } S.extra.push(v); $('ex').value = ''; }, clrx() { S.extra = []; }, untick() { delete S.done[pickU]; },
  addf() { const v = $('fx').value.trim(); if (!v) { say('Type what is broken first.'); return false; } S.fixes.push({ id: S.n++, u: pickU, t: v }); $('fx').value = ''; },
  delf(b) { S.fixes = S.fixes.filter(f => f.id !== +b.dataset.v); },
  cpturn() { copy('Cleanings, next 30 days\n' + turnText(turnovers(30))); return false; },
  cpclean() { const u = unit(pickU); copy(name(u) + '\n' + checklist(u).map(t => '- ' + t).join('\n')); return false; },
  prclean() { paper(unit(pickU)); return false; },
  cpmsg() { copy($('tx').value.split('{rental}').join(name(unit(pickU)))); return false; },
  wipe(b) { if (!twice(b, 'Tap again to delete everything')) return false; demo = false; S = fresh(); b.textContent = b.dataset.t; delete b.dataset.t; try { localStorage.removeItem(KEY); } catch { } draw(); say('Deleted'); return false; } };
// One rental on paper: empty boxes, whatever is ticked on the screen. Printing the page itself (Ctrl+P) still prints the page.
const title = document.title, unpaper = () => { document.documentElement.classList.remove('sheet'); $('paper').textContent = ''; document.title = title; };
function paper(u) {
  if (!window.print) return say('This browser cannot print. Copy the checklist instead.');
  $('paper').innerHTML = `<h1>${esc(name(u))}</h1><p>Cleaning checklist · ${many(u.beds, 'bed')} · ${many(u.guests, 'guest')}</p><p class="fill"><span>Date</span><span>Cleaned by</span></p><ul>${checklist(u).map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="fill"><span>Damage or missing items</span></p><p class="fill"><span></span></p>`;
  document.title = name(u) + ' cleaning checklist'; document.documentElement.classList.add('sheet'); $('msg').textContent = ''; print();
}
addEventListener('afterprint', unpaper);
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
  if (d.a === 'addu') $('units').querySelector('.unit:last-child input').focus(); else if (d.a === 'clrb') toFile(d.u);
  else (same || (box ? headOf(box) : document.querySelector('[data-a=addu]'))).focus({ preventScroll: true });
});
document.addEventListener('change', async ev => {
  const i = ev.target;
  if (i.type === 'checkbox') { const D = (S.done[i.dataset.u] || []).filter(t => t !== i.dataset.t); S.done[i.dataset.u] = i.checked ? [...D, i.dataset.t] : D; return save(); }
  if (i.type !== 'file' || !i.files[0]) return;
  const id = +i.dataset.u; let r; try { r = readIcs(await i.files[0].text()); } catch { r = { out: [], skipped: 0 }; }
  // A real calendar without stays: everything that site had before was cancelled.
  const old = S.books.length; if (r.cal && !r.out.length) { S.books = S.books.filter(b => b.u !== id || b.src !== r.src); if (S.books.length < old) { save(); draw(); toFile(id); return say('No bookings in this file. The earlier ones from this site were removed.'); } }
  if (!r.out.length) { i.value = ''; return say(r.skipped ? 'This file has only blocked days, no bookings.' : 'No bookings found in this file. Is it an .ics calendar file?'); }
  S.books = S.books.filter(b => b.u !== id || b.src !== r.src).concat(r.out.filter(b => b.e >= today()).map(b => ({ u: id, ...b, src: r.src })));
  save(); draw(); toFile(id); say(many(r.out.filter(b => b.e >= today()).length, 'booking') + ' read' + (r.skipped ? ', ' + r.skipped + ' blocked left out' : ''));
});
document.addEventListener('input', ev => {
  const i = ev.target; if (i.id === 'tx') { S.tpl[pickT] = i.value; save(); }
  if (i.dataset.f === 'name') { unit(+i.dataset.u).name = i.value; save(); }
});
// Names are used all over the kit: draw it again once the name is finished, without touching the field itself.
document.addEventListener('focusout', ev => { if (ev.target.dataset?.f === 'name' && !ev.relatedTarget?.closest?.('[data-a]')) setTimeout(() => { if (!document.activeElement?.closest?.('#units')) draw(); }, 0); });
// Open in two tabs: take over what the other one saved, or the last tab to save would wipe the other's work.
addEventListener('storage', ev => { if (ev.key !== KEY && ev.key !== null) return; if (demo) own = stored(); else { S = stored(); draw(); } });
// A tab left open for days: 'today' has moved, so the plan is drawn again when the host comes back to it.
for (const e of ['visibilitychange', 'focus']) addEventListener(e, () => { if (!document.hidden && drawn !== today()) draw(); });
S.books = S.books.filter(b => b.e >= today());
draw(); $('app').hidden = false; document.querySelector('.nostart').remove();
