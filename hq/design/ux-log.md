- 2026-12-31 11:57 UTC DISTRIBUTION/W207: the founder sets up one real meeting with a friend in Seoul from the kit, 390 + 1000 (local, simulated API; 390 screenshots read for every step but the final card, 1000 for the share page):
  No leak in the tool: poll, reply, 'Best times so far', final time all work; a tapped but unsaved answer is kept and named on return.
  Leak in our text to paste: it never mentioned name and Save, so a friend could tap, leave, and the poll shows 0 replies. Fixed. Guard: thirdparty.test.py.
- 2026-12-31 13:07 UTC PRODUCT/W208: an organizer marks hours by hand, then changes length, time options, 24 hours and the days, 390 + 1000 (LIVE + local, simulated API; screenshots read):
  No leak: hand marks survive every change and come back after 'Next week' → 'Next 5 weekdays'; a dropped half hour is said; a night hour goes when 24 hours are hidden.
  The guest's page offers exactly the starts that fit the length (1 hr 30 min: 3 PM and 4 PM from a 3–6 PM block). Nothing changed.
- 2026-12-31 16:13 UTC GROWTH/W210: a guest taps a second one-tap link from the same email, 390 + 1000 (local, simulated API; screenshots read):
  Leak: both times are saved, but the card only said '✓ Saved'; a guest who meant to switch days could be given the wrong one.
  Fix: 'You already said yes to 1 other time. It stays too, unless you take it off below.' before, the total after. Guard: secondlink.playwright.js.
- 2026-12-31 17:18 UTC DISTRIBUTION/W211: an organizer types in answers of several guests, 390 + 1000 (local, simulated API; screenshots read):
  Leak: the second name replaced the first guest's answer; the first guest's green marks stayed on for the second.
  Fix: 'Mina's answer stays saved. Now mark this guest's times.' + 'Same guest? Only fix the name'; marks start empty. Guard: orgenters.playwright.js.
- 2026-12-31 18:17 UTC PRODUCT/W212: a poll for later today at 2:20 PM and at 10:20 PM, 390 + 1000 (local, simulated API; screenshots read):
  Leak: nine '—' rows (6 AM to 2 PM) stood above the first hour that can be tapped.
  Fix: hours over on every picked day are not drawn; adding tomorrow brings the morning back. Guard: todayonly.playwright.js.
- 2026-12-31 21:15 UTC GROWTH/W214: an organizer opens Mina's link in the browser that made the poll, 390 + 1000 (local, simulated API; screenshots read):
  Leak: the usual organizer page, 'Mina' and her time filled in; a trial save counted as Mina's yes.
  Fix: a note at the top says whose link it is, what saving does and how to see the guest's page (first try below the panel was off the first phone screen). Guard: trylink.playwright.js.
