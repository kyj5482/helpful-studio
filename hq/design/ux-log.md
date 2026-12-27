- 2026-12-27 17:12 UTC DISTRIBUTION/W130: an organizer pastes guests from an email's To line, a sheet or a list, 390 + 1000 (screenshots read, local build):
  Leak: 'Last, First' names split into two guests each, and a bare email address became the guest's name in the link.
  Fix: names only, turned the right way round. Guard: guestlist.playwright.js (FAIL on old LIVE). Open: 'Mina, Tom <…>' on one line is read as one person, 'Tom Mina'.
- 2026-12-27 18:20 UTC PRODUCT/W131: an organizer makes a second poll right after the first and reloads, 390 + 1000 (screenshots read, local build):
  Leak: 'Boston' typed in step 1 became 'New York' in the invite email and on the final card, and '+ Boston' in the next form added New York.
  Fix: the typed name stays with its own poll. Guard: cityname.playwright.js (FAIL on old LIVE). Open: guests on their own device still see the zone's main city.
- 2026-12-27 19:16 UTC QA/W132: a visitor has the world clock open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: a city or name added in one tab was erased by the next change in the other.
  Fix: tabs follow each other at once; typing a name is not disturbed. Guard: twoclocks.playwright.js (FAIL on old LIVE). Open: the poll form in two tabs not walked.
- 2026-12-27 22:13 UTC DISTRIBUTION/W134: an organizer has Overlap open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: guest names typed in one tab were erased by the first key in the other; the start page did not list a poll made in the other tab.
  Fix: both follow at once, the half-made form is not disturbed. Guard: twotabs.playwright.js (FAIL on old LIVE). Open: a duplicated half-made form can create the poll twice.
