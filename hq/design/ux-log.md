- 2027-01-01 13:14 UTC PRODUCT/H14: plans change after the cleaner got the plan: one night longer, a cancellation, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a typed booking could only be removed and typed again, without the guest's city; nothing told the host or the cleaner what was different; one tap on Remove deleted it.
  Fix: 'Change' next to each booking; 'Plan changed since you copied it on Wed, Mar 10' and the same list on top of the copied text; 'Remove?'. Guard: hostmove.playwright.js.
- 2027-01-01 14:29 UTC QA/H15: two plan changes on one day, and a rental removed after the plan was copied, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the second text of the day named only the second change, so a cleaner who never got the first one missed a moved cleaning; a removed rental's cleanings vanished without a word.
  Fix: every text names all changes since the last plan of an earlier day; removing a rental opens the plan with 'No cleaning any more: Fri, Mar 19 · Oak Barn'. Guard: hosttwice.playwright.js.
- 2027-01-01 16:20 UTC GROWTH/H16: the plan changes from elsewhere after the cleaner got it: newer calendar file, checkout hour, rental renamed, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a renamed rental reached the cleaner as an unknown name; new hours left the plan on 'All on one page' old; a stay cancelled on one site stayed in the plan because a linked calendar still had it, without a word.
  Fix: 'New name: Oak Barn is now Harbor House'; the message after a file, an hour or a name says the plan changed; 'Still here from another calendar'. Guard: hostlater.playwright.js.
- 2027-01-01 17:16 UTC DISTRIBUTION/H17: a host with three rentals and two cleaners, one rental goes to the other cleaner, 390 + 1000 (simulated clock; local after; screenshots read):
  Leak: one plan for everyone: each cleaner got the other one's rentals and changes, or the host cut the text by hand.
  Fix: a name per rental; 'Copy for Ana' and 'Copy for Ben'; 'Plan changed … Copy it again for Ben'; a cleaner who loses a rental is told. Guard: hostcrew.playwright.js.
- 2027-01-01 18:15 UTC PRODUCT/H18: a host with two named cleaners asks about one of them and sends the checklists, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: 'What does Ana clean this week?' answered with everyone's cleanings, also for a name nobody has; each checklist had to be copied alone.
  Fix: answers for one cleaner, 'Who cleans Oak Barn?', an unknown name is said; 'Copy 2 checklists for Ana'. Guard: hostask.playwright.js.
