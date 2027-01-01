- 2027-01-01 11:14 UTC GROWTH/H12: a host's week: two calendars, the plan and checklist to the cleaner, two repairs, four days later, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the cleaner got days but no hours; repairs had no copy button and a full rental only 'No free day'; on a phone the notice covered the copy button and ate the tap.
  Fix: checkout and arrival hours, 'Copy repairs', 'Between guests: Mon, Mar 15, 10:30 AM to 4 PM', taps go through notices. Guard: hostweek.playwright.js.
- 2027-01-01 12:14 UTC DISTRIBUTION/H13: a host cleans two rentals in one week and ticks the list, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the next cleaning opened already ticked; nothing said which cleaning the ticks were for.
  Fix: '3 of 9 ticked, last on Fri, Mar 12. Ticks clear by themselves on the next checkout day, Tue, Mar 16.' Guard: hosttick.playwright.js.
- 2027-01-01 13:14 UTC PRODUCT/H14: plans change after the cleaner got the plan: one night longer, a cancellation, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a typed booking could only be removed and typed again, without the guest's city; nothing told the host or the cleaner what was different; one tap on Remove deleted it.
  Fix: 'Change' next to each booking; 'Plan changed since you copied it on Wed, Mar 10' and the same list on top of the copied text; 'Remove?'. Guard: hostmove.playwright.js.
- 2027-01-01 14:29 UTC QA/H15: two plan changes on one day, and a rental removed after the plan was copied, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the second text of the day named only the second change, so a cleaner who never got the first one missed a moved cleaning; a removed rental's cleanings vanished without a word.
  Fix: every text names all changes since the last plan of an earlier day; removing a rental opens the plan with 'No cleaning any more: Fri, Mar 19 · Oak Barn'. Guard: hosttwice.playwright.js.
- 2027-01-01 16:20 UTC GROWTH/H16: the plan changes from elsewhere after the cleaner got it: newer calendar file, checkout hour, rental renamed, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a renamed rental reached the cleaner as an unknown name; new hours left the plan on 'All on one page' old; a stay cancelled on one site stayed in the plan because a linked calendar still had it, without a word.
  Fix: 'New name: Oak Barn is now Harbor House'; the message after a file, an hour or a name says the plan changed; 'Still here from another calendar'. Guard: hostlater.playwright.js.
