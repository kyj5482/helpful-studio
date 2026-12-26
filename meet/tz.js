// Pure timezone helpers (browser + node). No dependencies.
(function (root) {
  function parts(ms, tz) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const o = {}; for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
  }
  // offset of tz from UTC in minutes at instant ms (east = positive)
  function offsetMin(ms, tz) {
    const p = parts(ms, tz);
    const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
    return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
  }
  // wall-clock time in tz -> UTC ms, or null if that wall time does not exist (DST gap)
  function zonedToUtc(y, m, d, h, mi, tz) {
    const guess = Date.UTC(y, m - 1, d, h, mi);
    let t = guess - offsetMin(guess, tz) * 60000;
    const o2 = offsetMin(t, tz);
    t = guess - o2 * 60000;
    const p = parts(t, tz);
    if (p.y !== y || p.m !== m || p.d !== d || p.h !== h || p.mi !== mi) return null;
    return t;
  }
  // dates: ['YYYY-MM-DD'], startMin/endMin: minutes from local midnight, step minutes, dur minutes (slot must end by endMin)
  function generateSlots(dates, startMin, endMin, step, dur, tz) {
    const out = [];
    for (const ds of dates) {
      const [y, m, d] = ds.split('-').map(Number);
      for (let t = startMin; t + dur <= endMin; t += step) {
        const ms = zonedToUtc(y, m, d, Math.floor(t / 60), t % 60, tz);
        if (ms !== null) out.push(new Date(ms).toISOString());
      }
    }
    return out;
  }
  function dateKey(iso, tz) { const p = parts(Date.parse(iso), tz); return p.y + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0'); }
  const t24 = s => root.T24 ? root.T24(s) : s; // cities.js, W98
  function fmtTime(iso, tz) { return t24(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(iso))); }
  function fmtDay(iso, tz) { return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(iso)); }
  function fmtFull(iso, tz) { return t24(new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso))); }
  function icsDate(iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  // RFC 5545 line folding: lines > 75 octets continue on the next line with a leading space.
  function fold(line) { const out = []; let cur = '', n = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; } cur += ch; n += b; } out.push(cur); return out.join('\r\n '); }
  function makeIcs(title, startIso, durMin, uid, desc, url) {
    const end = new Date(Date.parse(startIso) + durMin * 60000).toISOString();
    const esc = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Helpful Studio//Meet//EN', 'BEGIN:VEVENT', 'UID:' + uid + '@helpful-studio', 'SEQUENCE:' + Math.floor(Date.now() / 6e4), 'DTSTAMP:' + icsDate(new Date().toISOString()), 'DTSTART:' + icsDate(startIso), 'DTEND:' + icsDate(end), 'SUMMARY:' + esc(title), ...(desc ? ['DESCRIPTION:' + esc(desc)] : []), ...(url ? ['URL:' + url] : []), 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
  }
  const api = { offsetMin, zonedToUtc, generateSlots, dateKey, fmtTime, fmtDay, fmtFull, makeIcs, icsDate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TZ = api;
})(typeof self !== 'undefined' ? self : this);
