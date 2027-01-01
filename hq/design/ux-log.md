- 2027-01-01 17:16 UTC DISTRIBUTION/H17: a host with three rentals and two cleaners, one rental goes to the other cleaner, 390 + 1000 (simulated clock; local after; screenshots read):
  Leak: one plan for everyone: each cleaner got the other one's rentals and changes, or the host cut the text by hand.
  Fix: a name per rental; 'Copy for Ana' and 'Copy for Ben'; 'Plan changed … Copy it again for Ben'; a cleaner who loses a rental is told. Guard: hostcrew.playwright.js.
- 2027-01-01 18:15 UTC PRODUCT/H18: a host with two named cleaners asks about one of them and sends the checklists, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: 'What does Ana clean this week?' answered with everyone's cleanings, also for a name nobody has; each checklist had to be copied alone.
  Fix: answers for one cleaner, 'Who cleans Oak Barn?', an unknown name is said; 'Copy 2 checklists for Ana'. Guard: hostask.playwright.js.
- 2027-01-01 19:20 UTC QA/H19: a host asks about one day ('Who cleans on Friday?', 'Is Beach Loft free next weekend?'), 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every such question got the next 7 days; on a phone the answer stood below seven example buttons, off the screen.
  Fix: the day is read and named in the answer; answers stand directly under the input. Guard: hostday.playwright.js.
- 2027-01-01 21:14 UTC GROWTH/H20: pressing every Host Kit button on a phone screen with many bookings, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the new booking and 'Plan changed' stood off the screen and the message named neither; repairs, Clear and Untick all said nothing; one tap deleted all own steps.
  Fix: the message names the rental, the dates and the cleaner who needs the new plan; a second tap before own steps or ticks go. Guard: hostseen.playwright.js.
- 2027-01-01 22:12 UTC DISTRIBUTION/H21: a host plans ahead with the question box ('Who cleans in April?', 'Is Beach Loft free next month?', 'How many towels in April?'), 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every month and 'in 3 days' got the next 7 or 30 days; towels always the next 14 days.
  Fix: the time is read and its dates named; a partly booked month says how many nights are free. Guard: hostmonth.playwright.js.
