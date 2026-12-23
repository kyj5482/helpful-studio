const assert = require('assert'); const T = require('./tz.js');
const iso = ms => new Date(ms).toISOString();
// Kolkata +5:30, Kathmandu +5:45
assert.strictEqual(iso(T.zonedToUtc(2026,12,7,9,0,'Asia/Kolkata')), '2026-12-07T03:30:00.000Z');
assert.strictEqual(iso(T.zonedToUtc(2026,12,7,9,0,'Asia/Kathmandu')), '2026-12-07T03:15:00.000Z');
// LA: PST in Dec (-8), PDT in Jul (-7)
assert.strictEqual(iso(T.zonedToUtc(2026,12,7,9,0,'America/Los_Angeles')), '2026-12-07T17:00:00.000Z');
assert.strictEqual(iso(T.zonedToUtc(2026,7,7,9,0,'America/Los_Angeles')), '2026-07-07T16:00:00.000Z');
// DST gap (spring forward 2026-03-08 02:30 LA does not exist)
assert.strictEqual(T.zonedToUtc(2026,3,8,2,30,'America/Los_Angeles'), null);
assert.strictEqual(iso(T.zonedToUtc(2026,3,8,3,30,'America/Los_Angeles')), '2026-03-08T10:30:00.000Z');
// London winter UTC+0, summer +1; Sydney summer +11; Auckland
assert.strictEqual(iso(T.zonedToUtc(2026,12,7,9,0,'Europe/London')), '2026-12-07T09:00:00.000Z');
assert.strictEqual(iso(T.zonedToUtc(2026,7,7,9,0,'Europe/London')), '2026-07-07T08:00:00.000Z');
assert.strictEqual(iso(T.zonedToUtc(2026,12,7,9,0,'Australia/Sydney')), '2026-12-06T22:00:00.000Z');
// offsets
assert.strictEqual(T.offsetMin(Date.parse('2026-12-07T12:00:00Z'),'Asia/Kathmandu'), 345);
assert.strictEqual(T.offsetMin(Date.parse('2026-12-07T12:00:00Z'),'America/New_York'), -300);
// generateSlots: 9-12 step 60 dur 60 -> 3 slots; with 30 step dur 60 -> 5 slots
assert.strictEqual(T.generateSlots(['2026-12-07'],540,720,60,60,'America/Los_Angeles').length, 3);
assert.strictEqual(T.generateSlots(['2026-12-07'],540,720,30,60,'America/Los_Angeles').length, 5);
// Same instant, different local dates (date line): 2026-12-07T22:00Z is Dec 8 in Sydney, Dec 7 in LA
assert.strictEqual(T.dateKey('2026-12-07T22:00:00.000Z','Australia/Sydney'),'2026-12-08');
assert.strictEqual(T.dateKey('2026-12-07T22:00:00.000Z','America/Los_Angeles'),'2026-12-07');
// ICS
const ics = T.makeIcs('Sync, team','2026-12-07T17:00:00.000Z',30,'abc');
assert(ics.includes('DTSTART:20261207T170000Z') && ics.includes('DTEND:20261207T173000Z') && ics.includes('SUMMARY:Sync\\, team'));
console.log('tz tests passed');
{ // W39: backslash in a title is escaped (RFC 5545 3.3.11), and a later file has a higher SEQUENCE so calendars update the same event
  const a = require('assert'), t = T.makeIcs('Plan C:\\new; a,b', '2026-12-07T17:00:00.000Z', 30, 'abc');
  a(t.includes('SUMMARY:Plan C:\\\\new\\; a\\,b'), 'ics escapes backslash'); a(/^SEQUENCE:\d+$/m.test(t.replace(/\r/g, '')) && +t.match(/SEQUENCE:(\d+)/)[1] < 2 ** 31, 'ics SEQUENCE');
}
