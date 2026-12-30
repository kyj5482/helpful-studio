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
- 2026-12-30 21:12 UTC GROWTH/W193: someone picks 1 PM London = 5 AM LA in the converter, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: 5 AM was dropped without a word, because the form shows 6 AM-11 PM only; 7:15 PM (9 AM in Nepal) too.
  Fix: all 24 hours open with 5 AM marked and the reason; for 7:15 PM a line says why it cannot be marked. Guard: dayalong.playwright.js.
- 2026-12-30 22:11 UTC DISTRIBUTION/W194: someone opens the daylight saving checker for the first time, sets Thu 3 PM, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: New York, London and Seoul, which the page shows as an example, became guests; the form then said no hour suits everyone.
  Fix: only added cities go along and the button names them ('with Tokyo'). Guard: dstexample.playwright.js.
