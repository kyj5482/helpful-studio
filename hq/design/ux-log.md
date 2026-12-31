- 2026-12-31 07:14 UTC DISTRIBUTION/W203: someone presses Copy on the clock, the daylight saving checker, the Korean calculator or Host Kit where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy from address bar' where there may be no address bar; two tools only said it failed; three never tried the old copy command.
  Fix: old command first, else the text appears under the button, selected. Guard: chatcopy.playwright.js.
- 2026-12-31 08:08 UTC PRODUCT/W204: an organizer presses 'Copy times for chat' on the final card where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy not allowed here' and nothing to copy; the first version of the fix put the text half below the edge of a phone screen, showing its end.
  Fix: the text is selected, starts at its first line and is scrolled into view; editing the place hides the old text. Guard: where.playwright.js.
- 2026-12-31 09:16 UTC QA/W205: a visitor pastes a phone number from a web page into the feedback box (server code only, no page changed, no screenshots):
  Leak: '010‑1234‑5678' with a non-breaking hyphen, '02/1234/5678' and Arabic digits would have been stored and exported readable (no note received so far).
  Fix: they become [number]; dates, date ranges and hours stay. Guard: worker.test.mjs.
- 2026-12-31 11:21 UTC GROWTH/W206: an organizer types all guest cities at once, 390 and 1000 (screenshots read):
  Leak: 'London, Tokyo' in the first box said 'No city found', although both cities are known; same on the clock and in the checker.
  Fix: one row 'Add London and Tokyo'; an unknown name is called out and stays in the box; 'Paris, Texas' stays unknown. Guard: manycities.playwright.js.
- 2026-12-31 11:57 UTC DISTRIBUTION/W207: the founder sets up one real meeting with a friend in Seoul from the kit, 390 + 1000 (local, simulated API; 390 screenshots read for every step but the final card, 1000 for the share page):
  No leak in the tool: poll, reply, 'Best times so far', final time all work; a tapped but unsaved answer is kept and named on return.
  Leak in our text to paste: it never mentioned name and Save, so a friend could tap, leave, and the poll shows 0 replies. Fixed. Guard: thirdparty.test.py.
- 2026-12-31 13:07 UTC PRODUCT/W208: an organizer marks hours by hand, then changes length, time options, 24 hours and the days, 390 + 1000 (LIVE + local, simulated API; screenshots read):
  No leak: hand marks survive every change and come back after 'Next week' → 'Next 5 weekdays'; a dropped half hour is said; a night hour goes when 24 hours are hidden.
  The guest's page offers exactly the starts that fit the length (1 hr 30 min: 3 PM and 4 PM from a 3–6 PM block). Nothing changed.
