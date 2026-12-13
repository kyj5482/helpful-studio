2026-12-13 11:55 UTC (3:55 AM PT 12-13) DISTRIBUTION slot, no new KPI/feedback → took top open product item: 390 voter 'Saved ✓ Thanks, Mina' toast wrapped to 2 lines (195px wide) over the grid hint.
  Cause: fixed toast at left:50% shrink-to-fit = width capped at half the viewport. Now width:max-content; max-width:100vw−32px; centered text → one line at 390 (89–301px), long toasts wrap inside 16px gutters.
  Guard: quickvote.playwright.js asserts save toast ≤1 line inside viewport at 390/1000 — FAILED on pre-fix LIVE, PASS locally; quick-done-390 shot read.
2026-12-13 12:55 UTC (4:55 AM PT 12-13) product (voter final card, 390): 'In other zones: Seoul … · Los Angeles … · New York …' was one dense paragraph repeating the viewer's own zone; calendar buttons ragged widths; nobody listed as unable to attend.
  Now: one 'City  time' row per other zone (aligned grid, own zone skipped), 'Can't make it: …' line, Download .ics / Google Calendar equal width (stacked full width on phones).
  Guard: quickvote.playwright.js finalized-poll checks (no own zone, 1 line per zone, equal buttons, can't line) — PASS locally at 390/1000.
2026-12-13 13:55 UTC (5:55 AM PT 12-13) QA (organizer final card): poll with guest Seoul, organizer in LA, one LA vote → final card 'In other zones' listed New York/London/Kolkata/Tokyo and NOT Seoul — the one city that mattered; same text went into .ics/Google Calendar/chat copy.
  Now: final zones = own + voters' zones + organizer's saved guest cities (zones_<id>, this device); generic cities only if none known.
  Guard: duration.playwright.js 'final zones = organizer guest cities (Seoul)' — FAILED on LIVE pre-fix, PASS locally at 390/1000.
2026-12-13 14:25 UTC (6:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → organizer final card walk-through at 390 (LIVE): 'Copy times for chat' was a short inline button above two full-width calendar buttons — looked like a leftover.
  Now: copy / Download .ics / Add to Google Calendar share one .calrow (equal width, stacked full width on phones); after 'Pick this time' the final card scrolls into view (instant with reduced motion).
  Guard: duration.playwright.js 'final card buttons equal width' (LIVE pre-fix FAIL [322,322] 2 buttons, local PASS 3) + 'final card scrolled into view after Pick'.
