- 2026-12-31 03:11 UTC PRODUCT/W199: a Paris reader opens a friend's clock link (Los Angeles + Seoul) and makes a poll, 390 + 1000 (local screenshots read):
  Leak: 'Your time zone' said Los Angeles and only Seoul was a guest; the daylight saving checker did the same, also when the meeting was set in another city.
  Fix: Paris (auto-detected) organizes, Los Angeles + Seoul are guests and the button names them. Guard: sharedpoll.playwright.js.
- 2026-12-31 04:06 UTC QA/W200: someone in LA opens the poll form at 10 PM on New Year's Eve, 390 + 1000 (local screenshots read):
  No leak: the calendar opens on January 2027, 5 weekdays from Fri Jan 1 are marked, and Jan 1 is named as a holiday with 'Skip it'.
  Clock and Korean calculator show the right day on both sides of midnight (text read at 390).
- 2026-12-31 06:12 UTC GROWTH/W202: someone opens a ready-poll link an AI assistant wrote, 23 ways of writing it, 390 + 1000 (local screenshots read):
  Leak: a comma, a city name or '?g=' before the '#' and the guests were gone; the form looked empty, without a word.
  Fix: these are read; a place that cannot be read is said ('One place in your link could not be read. Add it below.'). Guard: ailink.playwright.js.
- 2026-12-31 07:14 UTC DISTRIBUTION/W203: someone presses Copy on the clock, the daylight saving checker, the Korean calculator or Host Kit where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy from address bar' where there may be no address bar; two tools only said it failed; three never tried the old copy command.
  Fix: old command first, else the text appears under the button, selected. Guard: chatcopy.playwright.js.
- 2026-12-31 08:08 UTC PRODUCT/W204: an organizer presses 'Copy times for chat' on the final card where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy not allowed here' and nothing to copy; the first version of the fix put the text half below the edge of a phone screen, showing its end.
  Fix: the text is selected, starts at its first line and is scrolled into view; editing the place hides the old text. Guard: where.playwright.js.
- 2026-12-31 09:16 UTC QA/W205: a visitor pastes a phone number from a web page into the feedback box (server code only, no page changed, no screenshots):
  Leak: '010‑1234‑5678' with a non-breaking hyphen, '02/1234/5678' and Arabic digits would have been stored and exported readable (no note received so far).
  Fix: they become [number]; dates, date ranges and hours stay. Guard: worker.test.mjs.
