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
- 2027-01-01 07:14 UTC DISTRIBUTION/H7: a host types a booking instead of filling in the form, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: the box could only add a repair; 'who is staying tonight?' listed nothing useful, and no change could be taken back.
  Fix: bookings, guests' cities and steps by sentence, the result spelled out with Undo; anything unclear changes nothing. Guard: hostsay.playwright.js.
