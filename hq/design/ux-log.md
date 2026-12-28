- 2026-12-28 13:24 UTC PRODUCT/W149: organizer and guest open the poll after the meeting, 390 + 1000 (organizer screenshots read, local build):
  Leak: the page still said 'Final time' with calendar buttons; the organizer had no button for the next poll once a guest had replied.
  Fix: 'This meeting is over' + 'Make a new poll' with name, length and cities. Guard: over.playwright.js (FAIL on old LIVE). Open: invited guest names are not carried over.
- 2026-12-28 14:14 UTC QA/W150: the organizer taps 'Make a new poll' on a finished meeting, 390 + 1000 (form screenshots read, local build):
  Leak: name, length and cities came along, the guest names typed under Personal emails did not.
  Fix: the list is copied in the browser and the form says 'Your list of 2 guest names comes along too'. Guard: over.playwright.js (FAIL on old LIVE). Open: guests who only answered are not put on the list.
- 2026-12-28 16:20 UTC GROWTH/W152: the form opened at the end of a month (clock set to Wed 30 Dec), 390 + 1000 (calendar screenshots read, local build):
  Leak: the calendar opens on January with 4 days marked; the day marked in December is out of sight.
  Fix: '+ 1 more picked in December' under the calendar, one tap there and back. Guard: twomonths.playwright.js (FAIL on old LIVE).
- 2026-12-28 17:14 UTC DISTRIBUTION/W153: the organizer opens the plain poll link on a second device, 390 + 1000 (screenshots read, local build):
  Leak: the guest page, without 'Pick this time' and without a word why; the poll looked as if it could not be finished.
  Fix: folded 'Did you make this poll?' says where the buttons are and names 'Copy organizer link'. Guard: orghelp.playwright.js (FAIL on old LIVE).
- 2026-12-28 18:15 UTC PRODUCT/W154: the organizer calls the meeting off, 390 + 1000 (screenshots read, local build):
  Leak: only 'Change the time' or Delete; nobody is told, the page did not say so, the meeting stays in the guests' calendars.
  Fix: 'Copy a cancellation message' on the final card and next to Delete. Guard: calloff.playwright.js (FAIL on old LIVE).
