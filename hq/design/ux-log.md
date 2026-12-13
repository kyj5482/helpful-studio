2026-12-13 11:25 UTC (3:25 AM PT 12-13) QA (voter 390 walk-through): the voter grid hint told phone users 'Tip: with a mouse you can also drag across several times' — noise on touch, where drag is off by design (#11).
  Now: the mouse tip shows only on hover-capable devices; phones keep 'Darker blue = more people said yes.'
  Guard: quickvote.playwright.js 390 runs as mobile+touch and asserts the tip is absent (1000 present) — FAILED on pre-fix LIVE, PASS locally.
2026-12-13 11:55 UTC (3:55 AM PT 12-13) DISTRIBUTION slot, no new KPI/feedback → took top open product item: 390 voter 'Saved ✓ Thanks, Mina' toast wrapped to 2 lines (195px wide) over the grid hint.
  Cause: fixed toast at left:50% shrink-to-fit = width capped at half the viewport. Now width:max-content; max-width:100vw−32px; centered text → one line at 390 (89–301px), long toasts wrap inside 16px gutters.
  Guard: quickvote.playwright.js asserts save toast ≤1 line inside viewport at 390/1000 — FAILED on pre-fix LIVE, PASS locally; quick-done-390 shot read.
2026-12-13 12:55 UTC (4:55 AM PT 12-13) product (voter final card, 390): 'In other zones: Seoul … · Los Angeles … · New York …' was one dense paragraph repeating the viewer's own zone; calendar buttons ragged widths; nobody listed as unable to attend.
  Now: one 'City  time' row per other zone (aligned grid, own zone skipped), 'Can't make it: …' line, Download .ics / Google Calendar equal width (stacked full width on phones).
  Guard: quickvote.playwright.js finalized-poll checks (no own zone, 1 line per zone, equal buttons, can't line) — PASS locally at 390/1000.
2026-12-13 13:55 UTC (5:55 AM PT 12-13) QA (organizer final card): poll with guest Seoul, organizer in LA, one LA vote → final card 'In other zones' listed New York/London/Kolkata/Tokyo and NOT Seoul — the one city that mattered; same text went into .ics/Google Calendar/chat copy.
  Now: final zones = own + voters' zones + organizer's saved guest cities (zones_<id>, this device); generic cities only if none known.
  Guard: duration.playwright.js 'final zones = organizer guest cities (Seoul)' — FAILED on LIVE pre-fix, PASS locally at 390/1000.
