- 2027-01-01 07:14 UTC DISTRIBUTION/H7: a host types a booking instead of filling in the form, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: the box could only add a repair; 'who is staying tonight?' listed nothing useful, and no change could be taken back.
  Fix: bookings, guests' cities and steps by sentence, the result spelled out with Undo; anything unclear changes nothing. Guard: hostsay.playwright.js.
- 2027-01-01 08:16 UTC PRODUCT/H10: a new host adds a first rental and a booking two months ahead, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: no way on after naming the rental; the saved booking was answered with 'Add bookings'; a normal press on the menu right after typing the name did nothing.
  Fix: 'Next: add bookings', the next arrival or cleaning is named, the menu stays still under a finger. Guard: hoststart.playwright.js.
- 2027-01-01 09:18 UTC QA/H11: a host loads calendar files for two rentals, adds a guest's city, copies a message, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: both files are called listing.ics; choosing one twice gave cleanings on wrong days and no hint. A changed stay lost its guest's city without a word.
  Fix: 'Same dates at two rentals' on the plan and on Today; the message says what was removed. Guard: hostcal.playwright.js.
- 2027-01-01 11:14 UTC GROWTH/H12: a host's week: two calendars, the plan and checklist to the cleaner, two repairs, four days later, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the cleaner got days but no hours; repairs had no copy button and a full rental only 'No free day'; on a phone the notice covered the copy button and ate the tap.
  Fix: checkout and arrival hours, 'Copy repairs', 'Between guests: Mon, Mar 15, 10:30 AM to 4 PM', taps go through notices. Guard: hostweek.playwright.js.
- 2027-01-01 12:14 UTC DISTRIBUTION/H13: a host cleans two rentals in one week and ticks the list, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the next cleaning opened already ticked; nothing said which cleaning the ticks were for.
  Fix: '3 of 9 ticked, last on Fri, Mar 12. Ticks clear by themselves on the next checkout day, Tue, Mar 16.' Guard: hosttick.playwright.js.
