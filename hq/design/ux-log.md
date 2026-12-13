2026-12-13 13:55 UTC (5:55 AM PT 12-13) QA (organizer final card): poll with guest Seoul, organizer in LA, one LA vote → final card 'In other zones' listed New York/London/Kolkata/Tokyo and NOT Seoul — the one city that mattered; same text went into .ics/Google Calendar/chat copy.
  Now: final zones = own + voters' zones + organizer's saved guest cities (zones_<id>, this device); generic cities only if none known.
  Guard: duration.playwright.js 'final zones = organizer guest cities (Seoul)' — FAILED on LIVE pre-fix, PASS locally at 390/1000.
2026-12-13 14:25 UTC (6:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → organizer final card walk-through at 390 (LIVE): 'Copy times for chat' was a short inline button above two full-width calendar buttons — looked like a leftover.
  Now: copy / Download .ics / Add to Google Calendar share one .calrow (equal width, stacked full width on phones); after 'Pick this time' the final card scrolls into view (instant with reduced motion).
  Guard: duration.playwright.js 'final card buttons equal width' (LIVE pre-fix FAIL [322,322] 2 buttons, local PASS 3) + 'final card scrolled into view after Pick'.
2026-12-13 15:25 UTC (7:25 AM PT 12-13) product (organizer after finalizing, 390): the '🎉 Your poll is ready — share it' card (2 big buttons + 3 expanders + delete) stayed at the very top, so the finished state opened on setup chrome; the final card came 2nd.
  Now: once a final time is set, that card becomes one collapsed row 'Poll link, guest emails & delete' under Best times; poll header → Final time are the first things seen; bookmark hint no longer says 'only place you can pick the final time'.
  Guard: duration.playwright.js 'share card collapsed below final card' + 'opens: guest link + delete' (390/1000) — local PASS; 390 shot read.
2026-12-13 16:55 UTC (8:55 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter final card, LIVE dark 1000/390: 'Copy times for chat' stood alone above 'In other zones', the other two buttons sat under the list only 6px away — two button rows split by a list.
  Now: Final time → can/can't → zone list → one row [Download .ics | Add to Google Calendar | Copy times for chat] (equal width; stacked on phones), 14px after the list.
  Guard: quickvote.playwright.js 'zone list first, then ONE button row, gap ≥8px' — LIVE pre-fix FAIL (rows 2), local PASS 390/1000.
