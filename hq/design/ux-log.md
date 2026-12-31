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
- 2026-12-30 23:12 UTC PRODUCT/W195: a Paris reader of the US + Europe guide presses 'Poll your US + Europe group', 390 + 1000 (local screenshots read):
  Leak: London became a guest next to New York, though the reader is the European side; an extra city narrows the hours and is polled for nobody.
  Fix: only New York is added; the note says 'Meeting someone in London too? Add them below.' (one tap). Guard: guidepoll.playwright.js.
- 2026-12-31 01:20 UTC GROWTH/W197: a Paris reader of the Los Angeles + Seoul page presses 'Poll your Los Angeles + Seoul group', 390 + 1000 (local screenshots read):
  Leak: 'Your time zone' said Los Angeles and only Seoul was a guest; the reader marked hours on a clock that is not theirs.
  Fix: Paris (auto-detected) organizes, Los Angeles + Seoul are guests; a city on the reader's own clock is offered with one tap. Guard: pairpoll.playwright.js.
