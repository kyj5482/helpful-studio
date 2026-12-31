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
- 2026-12-31 02:11 UTC DISTRIBUTION/W198: someone in LA picks 8 AM in the clock's converter, no day, then makes a poll with London, 390 + 1000 (local screenshots read):
  Leak: the form marked 9 AM-1 PM and said nothing about the 8 AM that was just checked; the same from the Korean calculator.
  Fix: 8 AM is marked on all 5 days with the reason; Select drops it. Guard: dayalong.playwright.js.
- 2026-12-31 03:11 UTC PRODUCT/W199: a Paris reader opens a friend's clock link (Los Angeles + Seoul) and makes a poll, 390 + 1000 (local screenshots read):
  Leak: 'Your time zone' said Los Angeles and only Seoul was a guest; the daylight saving checker did the same, also when the meeting was set in another city.
  Fix: Paris (auto-detected) organizes, Los Angeles + Seoul are guests and the button names them. Guard: sharedpoll.playwright.js.
