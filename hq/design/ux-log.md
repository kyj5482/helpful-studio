  Leak: a city or name added in one tab was erased by the next change in the other.
  Fix: tabs follow each other at once; typing a name is not disturbed. Guard: twoclocks.playwright.js (FAIL on old LIVE). Open: the poll form in two tabs not walked.
- 2026-12-27 22:13 UTC DISTRIBUTION/W134: an organizer has Overlap open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: guest names typed in one tab were erased by the first key in the other; the start page did not list a poll made in the other tab.
  Fix: both follow at once, the half-made form is not disturbed. Guard: twotabs.playwright.js (FAIL on old LIVE). Open: a duplicated half-made form can create the poll twice.
- 2026-12-27 23:25 UTC PRODUCT/W135 + W136: the organizer sees a wrong name, city, day or hour right after creating the poll, 390 + 1000 (screenshots read, local build):
  Leak: the only way out was to delete the poll and fill in an empty form again, days and hours included. Also: names typed in one tab could lose a character while a second tab was open.
  Fix: 'Fix it' under the share buttons brings the form back; the first version can be deleted in two taps unless someone answered. Guards: fixpoll, twotabs. Open: typed guest names do not move along.
- 2026-12-28 00:05 UTC QA/W137: the organizer taps 'Fix it' after typing guest names, 390 + 1000 (screenshots read, local build):
  Leak: the corrected poll started with an empty guest list, and deleting the first version erased the names for good.
  Fix: the names move along, list open, one personal email per guest. Guard: fixpoll.playwright.js (FAIL on old LIVE). Open: personal links already sent for the first version still lead there.
- 2026-12-28 00:55 UTC GROWTH W138: guides 30, 31, 32, 35 corrected (text only). Guide 35 at 390 px and guide 32 at 1000 px read: clean; the four pages have no sideways scroll at 390 or 1000.
- 2026-12-28 02:15 UTC DISTRIBUTION/W139: a Los Angeles organizer picks days around a guest's public holiday, 390 + 1000 (screenshots read, local build):
  Leak: the holiday note used the organizer's date, so it named the wrong day (Tokyo's Monday holiday on LA's Monday evening) and missed the right one.
  Fix: 'Feb 10 (Feb 11 in Tokyo, a day off)' + Skip; partly affected days get 'Unmark them'. Guard: guestholiday.playwright.js (FAIL on old LIVE). Open: the guest's own page does not mention holidays.
