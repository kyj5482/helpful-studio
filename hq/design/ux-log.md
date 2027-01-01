- 2026-12-31 22:15 UTC DISTRIBUTION/W215: a guest and an organizer with a poll that offers one time, 390 + 1000 (local, simulated API; screenshots read):
  Leak: 'Tap every time that works', a tip about dragging across several times, and no word on how to say no.
  Fix: 'Does this time work for you?' and 'Can’t make it? Save without picking any.' under the time, on the first screen. Guard: onetime.playwright.js.
- 2026-12-31 23:15 UTC PRODUCT/W216: a guest says no to a poll with one time, then the organizer looks, 390 + 1000 (LIVE page, simulated API; screenshots read):
  Leak: the page asked 'Does this time work for you?', but the button answered 'None work' and the organizer read 'None of these times'.
  Fix: 'Can’t make it · tap to save', 'Saved ✓ Can’t make it', 'This time does not work for Mina.' Guard: onetime.playwright.js.
- 2027-01-01 01:10 UTC GROWTH/W218: a converter tab left open until the next days, 390 + 1000 (simulated clock; screenshots read: Korean page 390, clock 1000):
  Leak: the Korean calculator still showed a day that was over, and 'next day' turned 9 AM into midnight; the world clock converted the day the tab was opened.
  Fix: the day moves on to today and the time stays; a day the visitor picked is not touched. Guard: nextday.playwright.js.
- 2027-01-01 02:10 UTC DISTRIBUTION/W219: the world clock opened at 11:54 PM, 390 + 1000 (simulated clock; screenshots read):
  Leak: the converter said 'Sun, Jan 31, 12:00 PM' (noon), the rows showed Mon, Feb 1, midnight, and the copied link lost the time.
  Fix: 'Mon, Feb 1, 12:00 AM' everywhere, and the link opens on it. Guard: nextday.playwright.js.
- 2027-01-01 03:30 UTC PRODUCT/H5: a host with guests abroad, 390 + 1000 (simulated clock; local screenshots read):
  Leak: one long page; nothing said what time check-in is for a guest in Seoul, or when to write to them.
  Fix: a menu with one view at a time, 'Today', guest times and questions over the same data. Left: on a phone the menu scrolls sideways. Guard: hostwork.playwright.js.
