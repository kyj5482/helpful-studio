- 2026-12-31 21:15 UTC GROWTH/W214: an organizer opens Mina's link in the browser that made the poll, 390 + 1000 (local, simulated API; screenshots read):
  Leak: the usual organizer page, 'Mina' and her time filled in; a trial save counted as Mina's yes.
  Fix: a note at the top says whose link it is, what saving does and how to see the guest's page (first try below the panel was off the first phone screen). Guard: trylink.playwright.js.
- 2026-12-31 22:15 UTC DISTRIBUTION/W215: a guest and an organizer with a poll that offers one time, 390 + 1000 (local, simulated API; screenshots read):
  Leak: 'Tap every time that works', a tip about dragging across several times, and no word on how to say no.
  Fix: 'Does this time work for you?' and 'Can’t make it? Save without picking any.' under the time, on the first screen. Guard: onetime.playwright.js.
- 2026-12-31 23:15 UTC PRODUCT/W216: a guest says no to a poll with one time, then the organizer looks, 390 + 1000 (LIVE page, simulated API; screenshots read):
  Leak: the page asked 'Does this time work for you?', but the button answered 'None work' and the organizer read 'None of these times'.
  Fix: 'Can’t make it · tap to save', 'Saved ✓ Can’t make it', 'This time does not work for Mina.' Guard: onetime.playwright.js.
- 2027-01-01 01:10 UTC GROWTH/W218: a converter tab left open until the next days, 390 + 1000 (simulated clock; screenshots read: Korean page 390, clock 1000):
  Leak: the Korean calculator still showed a day that was over, and 'next day' turned 9 AM into midnight; the world clock converted the day the tab was opened.
  Fix: the day moves on to today and the time stays; a day the visitor picked is not touched. Guard: nextday.playwright.js.
