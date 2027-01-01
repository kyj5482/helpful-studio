- 2027-01-01 06:12 UTC GROWTH/H6: a host set up on a computer wants the same workspace on a phone, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: no way to take the data along; everything had to be typed again.
  Fix: 'Save and move': one file out, one file in, both sides shown before anything is replaced. Guard: hostfile.playwright.js.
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
