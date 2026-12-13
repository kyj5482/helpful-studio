2026-12-13 16:55 UTC (8:55 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter final card, LIVE dark 1000/390: 'Copy times for chat' stood alone above 'In other zones', the other two buttons sat under the list only 6px away — two button rows split by a list.
  Now: Final time → can/can't → zone list → one row [Download .ics | Add to Google Calendar | Copy times for chat] (equal width; stacked on phones), 14px after the list.
  Guard: quickvote.playwright.js 'zone list first, then ONE button row, gap ≥8px' — LIVE pre-fix FAIL (rows 2), local PASS 390/1000.
2026-12-13 17:55 UTC (9:55 AM PT 12-13) product (organizer card 4 at 390, LIVE): below the grid a 40-word paragraph told phone users about mouse dragging and Teams; summary read '40 time options selected across 5 day(s)'.
  Now: hint matches the device (touch: tap/scroll-safe/grip; mouse: click or drag a range/grip), ~25 words; summary pluralizes 'day/days'.
  Guard: touch.playwright.js 'organizer grid hint is touch-only wording' + 'summary pluralizes days' — LIVE pre-fix FAIL, local PASS.
2026-12-13 19:25 UTC (11:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter walk-through 1000 light / 390 dark (LIVE): after saving, the bar kept saying 'Save 2 times' — only a 2-s toast said it worked; returning voters also saw 'Save N times'; name field had no autofill hint and Enter did nothing.
  Now: button reads 'Saved ✓' (calm green, like 'replied') while name+picks match what's saved; any tap/name edit flips it back to 'Save N times'; name input autocomplete=name + Enter saves (enterkeyhint=done on phones).
  Guard: quickvote.playwright.js 'returning voter Saved ✓', 'change → Save N times', 'autocomplete/enterkeyhint', 'Enter saves' — LIVE pre-fix FAIL, local PASS 390/1000.
2026-12-13 20:25 UTC (12:25 PM PT 12-13) product (organizer card 1 at 390, LIVE first screen): 'Your time zone' read '🌍 Los Angeles PST ·' then 'UTC−8 · Sun 12:26 PM' — the line broke right after a separator dot, looking unfinished.
  Now: line 1 = city + 'auto-detected' badge; line 2 = 'PST · UTC−8 · Sun 12:29 PM' kept on one line (nowrap, ellipsis fallback). Same at 1000 (2 tidy lines).
  Guard: touch.playwright.js 'your-time-zone card: abbr · UTC · time on one line under the city' — LIVE pre-fix FAIL, local PASS.
