- 2026-12-27 18:20 UTC PRODUCT/W131: an organizer makes a second poll right after the first and reloads, 390 + 1000 (screenshots read, local build):
  Leak: 'Boston' typed in step 1 became 'New York' in the invite email and on the final card, and '+ Boston' in the next form added New York.
  Fix: the typed name stays with its own poll. Guard: cityname.playwright.js (FAIL on old LIVE). Open: guests on their own device still see the zone's main city.
- 2026-12-27 19:16 UTC QA/W132: a visitor has the world clock open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: a city or name added in one tab was erased by the next change in the other.
  Fix: tabs follow each other at once; typing a name is not disturbed. Guard: twoclocks.playwright.js (FAIL on old LIVE). Open: the poll form in two tabs not walked.
- 2026-12-27 22:13 UTC DISTRIBUTION/W134: an organizer has Overlap open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: guest names typed in one tab were erased by the first key in the other; the start page did not list a poll made in the other tab.
  Fix: both follow at once, the half-made form is not disturbed. Guard: twotabs.playwright.js (FAIL on old LIVE). Open: a duplicated half-made form can create the poll twice.
- 2026-12-27 23:25 UTC PRODUCT/W135 + W136: the organizer sees a wrong name, city, day or hour right after creating the poll, 390 + 1000 (screenshots read, local build):
  Leak: the only way out was to delete the poll and fill in an empty form again, days and hours included. Also: names typed in one tab could lose a character while a second tab was open.
  Fix: 'Fix it' under the share buttons brings the form back; the first version can be deleted in two taps unless someone answered. Guards: fixpoll, twotabs. Open: typed guest names do not move along.
