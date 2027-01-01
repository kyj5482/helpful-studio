// Read a calendar file (.ics) into one rental. Loaded by app.js only when a file is chosen (size budget, H12).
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
async function readCal(i) {
  const id = +i.dataset.u; let r; try { r = readIcs(await i.files[0].text()); } catch { r = { out: [], skipped: 0 }; }
  if (!unit(id)) return; // the rental was removed meanwhile
  // A real calendar without stays: everything that site had before was cancelled.
  const old = S.books.length; if (r.cal && !r.out.length) { S.books = S.books.filter(b => b.u !== id || b.src !== r.src); if (S.books.length < old) { save(); draw(); toFile(id); return say('No bookings in this file. The earlier ones from this site were removed.'); } }
  if (!r.out.length) { i.value = ''; return say(r.skipped ? 'This file has only blocked days, no bookings.' : 'No bookings found in this file. Is it an .ics calendar file?'); }
  // A newer file knows no guest cities: keep the ones already set for the same dates.
  const was = of(id).filter(b => b.g && b.e >= today()), now = r.out.filter(b => b.e >= today());
  S.books = S.books.filter(b => b.u !== id || b.src !== r.src); const gone = S.books.length < old;
  S.books = S.books.concat(now.map(b => { const w = was.find(w => w.s === b.s && w.e === b.e); return { u: id, ...b, src: r.src, ...w && { g: w.g, gn: w.gn } }; }));
  // Other dates may be another guest, so a city is not moved along; the host is told.
  const lost = was.filter(w => !S.books.some(b => twin(b, w))).length;
  save(); draw(); toFile(id); say((now.length ? many(now.length, 'booking') + ' read' + (r.skipped ? ', ' + r.skipped + ' blocked left out' : '') : 'Only past stays in this file.' + (gone ? ' The earlier ones from this site were removed.' : ''))
    + (lost && now.length ? '. ' + (lost > 1 ? lost + ' guests’ cities were' : '1 guest’s city was') + ' removed: those dates are not in the new file. If the stay only moved, add it again under Guest times.' : ''));
}
