2026-12-13 17:55 UTC (9:55 AM PT 12-13) product (organizer card 4 at 390, LIVE): below the grid a 40-word paragraph told phone users about mouse dragging and Teams; summary read '40 time options selected across 5 day(s)'.
  Now: hint matches the device (touch: tap/scroll-safe/grip; mouse: click or drag a range/grip), ~25 words; summary pluralizes 'day/days'.
  Guard: touch.playwright.js 'organizer grid hint is touch-only wording' + 'summary pluralizes days' — LIVE pre-fix FAIL, local PASS.
2026-12-13 19:25 UTC (11:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter walk-through 1000 light / 390 dark (LIVE): after saving, the bar kept saying 'Save 2 times' — only a 2-s toast said it worked; returning voters also saw 'Save N times'; name field had no autofill hint and Enter did nothing.
  Now: button reads 'Saved ✓' (calm green, like 'replied') while name+picks match what's saved; any tap/name edit flips it back to 'Save N times'; name input autocomplete=name + Enter saves (enterkeyhint=done on phones).
  Guard: quickvote.playwright.js 'returning voter Saved ✓', 'change → Save N times', 'autocomplete/enterkeyhint', 'Enter saves' — LIVE pre-fix FAIL, local PASS 390/1000.
2026-12-13 20:25 UTC (12:25 PM PT 12-13) product (organizer card 1 at 390, LIVE first screen): 'Your time zone' read '🌍 Los Angeles PST ·' then 'UTC−8 · Sun 12:26 PM' — the line broke right after a separator dot, looking unfinished.
  Now: line 1 = city + 'auto-detected' badge; line 2 = 'PST · UTC−8 · Sun 12:29 PM' kept on one line (nowrap, ellipsis fallback). Same at 1000 (2 tidy lines).
  Guard: touch.playwright.js 'your-time-zone card: abbr · UTC · time on one line under the city' — LIVE pre-fix FAIL, local PASS.
2026-12-13 22:55 UTC (2:55 PM PT 12-13) product (organizer card 3 'Which days?', LIVE 390 dark / 1000 light): nothing said which days were picked except purple cells; at 390 the 'Clear days' chip wrapped onto its own line under the other two chips.
  Now: 2 quick chips on one row (phones: compact padding) + summary under the calendar '5 days · Mon Dec 14 – Fri Dec 18' (aria-live) with a 'Clear' text link (aria 'Clear all days'); 0 days → 'No days picked yet — tap dates above.'
  Guard: scrollcue.playwright.js 'day chips on one row', 'days summary one line', 'Clear empties days + grid' (390 light/dark, 1000) — LIVE pre-fix FAIL, local PASS; qa-all local 17/17.
2026-12-14 00:25 UTC (4:25 PM PT 12-13) product (organizer card 2 at 390, LIVE; also walked clock→/meet/ entry since the 12-13 row shows 2 /meet/ views ref=clock + 0 E4 step beacons): stacked 'Time options' label sat 28px below the length chips vs 14px for Name→Length — looked like a separate section.
  Now: .row gap 0 14px (no row gap when stacked; columns at 1000 unchanged) → 14px everywhere. clock→/meet/ landing (cue + Review & create) looked correct at 390/1000, 0 errors.
  Guard: scrollcue.playwright.js 'card 2 even spacing above Time options' — LIVE pre-fix FAIL (28 vs 14), local PASS; qa-all local 17/17.
