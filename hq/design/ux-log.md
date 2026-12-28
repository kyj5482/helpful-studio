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
- 2026-12-28 03:25 UTC PRODUCT/W140: a Tokyo guest answers a Los Angeles organizer's poll that includes Feb 11, a holiday in Tokyo, 390 + 1000 (screenshots read, local build):
  Leak: the holiday looked like any other day, in the list and on the one-tap card.
  Fix: '📅 holiday' under the day + 'public holiday in Tokyo' on the card; other guests see nothing extra. Guard: ownholiday.playwright.js (FAIL on old LIVE). Open: the organizer's best-times list does not name holidays.
- 2026-12-28 04:15 UTC QA/W141: the organizer presses 'Create poll', the connection drops before the reply, and they press again, 390 + 1000 (screenshots read, local build):
  Leak: two polls; the first had a title and times on our server that nobody could delete for 30 days. Same after a reload while 'Creating…' and in a copied tab.
  Fix: the same form gives the same poll and the same organizer key. Guard: onepoll.playwright.js (FAIL on old LIVE). Open: a form changed after the lost reply makes a second poll.
