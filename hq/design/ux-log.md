2026-12-14 20:25 UTC (12:25 PM PT) PRODUCT (organizer share card, far-apart poll: LA host + London/Seoul/Kolkata, 390/1000 mock): 'Best times so far' showed only the organizer's PST time, so picking the final time meant mental math for every guest (e.g. 7 PM PST = London 3 AM).
  Now: each best-time row has a muted line with guest-city local times (organizer's saved guest zones + voters' zones, max 5, weekday when the date differs, 🌙 for night, no-break per city): 'London Wed 3:00 AM 🌙 · Seoul Wed 12:00 PM · Kolkata Wed 8:30 AM'. 'Pick this time' moves below it. Screenshot 390 read.
  Guard: guests.playwright.js asserts .best .gz lists the guest city (Berlin), never the viewer's own zone, and marks the 1 AM night hour 🌙.
- 12-14 21:25 QA: organizer view now in a11y audit; light muted token darkened (#56637a) so muted copy under the top glow meets AA 4.5:1 — visual change is barely visible, readability up.
2026-12-14 22:55 UTC (2:55 PM PT) PRODUCT (organizer final card, far-apart poll LA host + London/Seoul/Kolkata, 390/1000 mock): 'In other zones' rows repeated the offset code after the city label ('Seoul … 12:00 PM GMT+9', 'Kolkata … GMT+5:30') and London 3:00 AM had no night marker, unlike 'Best times so far' (🌙).
  Now: city rows drop the redundant GMT±N code (real abbreviations like GMT stay), night hours get 🌙; 'Can make it' attendee times use '… Seoul time' wording (zfmt). Chat copy text unchanged (keeps explicit offsets). Screenshot 390 read.
  Guard: guests.playwright.js final-card pass — pre-fix LIVE FAIL, fix PASS.
- 2026-12-14 23:58 QA: trust check of the 23:25 odd-gap pair answers ('March 14–27 … 4 hours instead, 9 AM NY = 1 PM London') — all 28 pages correct vs zoneinfo (incl. Auckland/Sydney 'previous day' cases).
- 2026-12-14 23:58 QA: copies of the sentence live in lead, FAQ and JSON-LD; the first-match check missed a visible-text mutation → test now checks every copy.
- 2026-12-14 23:58 QA: nit noted, not fixed: span's first day vs 9 AM example (old gap until 2 AM local in the later-switching zone); wording is still right for meetings on that date in most pairs.
- 2026-12-15 00:25 UTC (4:25 PM PT 12-14) PRODUCT: voter final card at 390px (LIVE quickvote shots read) — meeting length split mid-phrase: 'Seoul time (1 hr 15' / 'min)'.
  Now: length is a nowrap span → '(1 hr 15 min)' moves to the next line whole (organizer + voter share the code). Rest of the card fine (other-zone rows, 🌙, buttons).
  Guard: quickvote.playwright.js 'meeting length never splits' — pre-fix LIVE FAIL, fix PASS 390/1000.
