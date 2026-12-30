- 2026-12-30 12:09 UTC DISTRIBUTION/W186: home page as a first visitor, 390 light + dark, 1000 dark (LIVE screenshots, dark ones read):
  Leak: the Korean card broke a word in two (바 / 꿔); no other fault found; views of the guide list and the 404 page left no trace.
  Fix: Korean text breaks between words; both pages counted by kind. Guard: beacon + notfound.playwright.js, worker.test.mjs (the line break has no guard).
- 2026-12-30 13:20 UTC PRODUCT/W187: organizer with a final time, wants to send it, 390 + 1000 (local screenshots read):
  Leak: the calendar entry and 'Copy times for chat' said when but not where; the page did not say that the link was missing.
  Fix: optional 'Call link or place' above the buttons, kept in this browser, never in the poll. Guard: where.playwright.js.
- 2026-12-30 14:20 UTC QA/W188: guest opens the final time, dark 390 + 1000, and on paper (local screenshots read):
  Leak: 'night for you', the one warning on the card, was hard to read in dark mode (3.5:1).
  Fix: lighter red in dark mode; print look of the calendar button; name for the email HTML box. Guard: a11y + contrast + print.
- 2026-12-30 16:13 UTC GROWTH/W189: someone with '3 PM PST' in an email opens a city pair page, 390 + 1000 (local screenshots read):
  Leak: the page said 'US Pacific time' and never PST, PDT or KST, so the reader had to know the letters.
  Fix: letters + UTC offset under Time difference, 'How do I convert PST to KST?' with an example. Guard: oddgap.test.py.
- 2026-12-30 17:08 UTC DISTRIBUTION/W190: someone gets a link to Host Kit, the daylight saving checker, the clock or the Korean calculator in a chat (4 preview pictures read):
  Leak: every link showed 'Find a meeting time that works in every time zone', so a host or a Korean reader saw the wrong product.
  Fix: each tool has its own picture with one example. Guard: shareurl.playwright.js.
- 2026-12-30 18:15 UTC PRODUCT/W191: someone finds 8 AM LA = 4 PM London in the clock's converter for a set day, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: the poll form had the day but marked 9 AM-1 PM; the hour they had just chosen was missing. Same from the Korean calculator.
  Fix: that hour is marked too, with one line saying why; '✨ Select' goes back to the suggestion. Guard: dayalong.playwright.js.
- 2026-12-30 19:25 UTC QA/W192: a guest reads how many said yes on each time, 390 light + 1000 dark (local screenshots read):
  Leak: the more people said yes, the darker the button and the harder the small count was to read (2.94:1); night and early/late labels a little under the minimum too.
  Fix: darker text in light, lighter in dark; layout unchanged. Guard: a11y.playwright.js now mixes see-through colours.
