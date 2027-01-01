- 2027-01-01 01:10 UTC GROWTH/W218: a converter tab left open until the next days, 390 + 1000 (simulated clock; screenshots read: Korean page 390, clock 1000):
  Leak: the Korean calculator still showed a day that was over, and 'next day' turned 9 AM into midnight; the world clock converted the day the tab was opened.
  Fix: the day moves on to today and the time stays; a day the visitor picked is not touched. Guard: nextday.playwright.js.
- 2027-01-01 02:10 UTC DISTRIBUTION/W219: the world clock opened at 11:54 PM, 390 + 1000 (simulated clock; screenshots read):
  Leak: the converter said 'Sun, Jan 31, 12:00 PM' (noon), the rows showed Mon, Feb 1, midnight, and the copied link lost the time.
  Fix: 'Mon, Feb 1, 12:00 AM' everywhere, and the link opens on it. Guard: nextday.playwright.js.
- 2027-01-01 03:30 UTC PRODUCT/H5: a host with guests abroad, 390 + 1000 (simulated clock; local screenshots read):
  Leak: one long page; nothing said what time check-in is for a guest in Seoul, or when to write to them.
  Fix: a menu with one view at a time, 'Today', guest times and questions over the same data. Left: on a phone the menu scrolls sideways. Guard: hostwork.playwright.js.
- 2027-01-01 04:22 UTC QA/W220: a host asks about a rental called 'Guest House' or 'Clean Cabin', 390 + 1000 (simulated clock):
  Leak: 'When is Guest House free?' listed arrivals, 'Who arrives at Clean Cabin?' listed cleanings, 'Who checks out this week?' was not understood.
  Fix: the name only says which rental; the other words pick the answer. Guard: hostwork.playwright.js.
- 2027-01-01 06:12 UTC GROWTH/H6: a host set up on a computer wants the same workspace on a phone, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: no way to take the data along; everything had to be typed again.
  Fix: 'Save and move': one file out, one file in, both sides shown before anything is replaced. Guard: hostfile.playwright.js.
