- 2026-12-28 02:15 UTC DISTRIBUTION/W139: a Los Angeles organizer picks days around a guest's public holiday, 390 + 1000 (screenshots read, local build):
  Leak: the holiday note used the organizer's date, so it named the wrong day (Tokyo's Monday holiday on LA's Monday evening) and missed the right one.
  Fix: 'Feb 10 (Feb 11 in Tokyo, a day off)' + Skip; partly affected days get 'Unmark them'. Guard: guestholiday.playwright.js (FAIL on old LIVE). Open: the guest's own page does not mention holidays.
- 2026-12-28 03:25 UTC PRODUCT/W140: a Tokyo guest answers a Los Angeles organizer's poll that includes Feb 11, a holiday in Tokyo, 390 + 1000 (screenshots read, local build):
  Leak: the holiday looked like any other day, in the list and on the one-tap card.
  Fix: '📅 holiday' under the day + 'public holiday in Tokyo' on the card; other guests see nothing extra. Guard: ownholiday.playwright.js (FAIL on old LIVE). Open: the organizer's best-times list does not name holidays.
- 2026-12-28 04:15 UTC QA/W141: the organizer presses 'Create poll', the connection drops before the reply, and they press again, 390 + 1000 (screenshots read, local build):
  Leak: two polls; the first had a title and times on our server that nobody could delete for 30 days. Same after a reload while 'Creating…' and in a copied tab.
  Fix: the same form gives the same poll and the same organizer key. Guard: onepoll.playwright.js (FAIL on old LIVE). Open: a form changed after the lost reply makes a second poll.
- 2026-12-28 07:10 UTC DISTRIBUTION/W144: the organizer in Los Angeles picks a final time with a Tokyo guest, 390 + 1000 (screenshots read, local build):
  Leak: Wed Feb 10, 4 PM looked like any other time, though it is Feb 11, a public holiday, in Tokyo; the final card was silent too.
  Fix: '📅 Public holiday in Tokyo' under that time and on the final card. Guard: pickholiday.playwright.js (FAIL on old LIVE). Open: the ranking and the copied texts (chat, .ics, email) do not use holidays.
- 2026-12-28 08:12 UTC PRODUCT/W145: the organizer in Los Angeles sends the invite and the final time to a Tokyo guest, 390 + 1000 (screenshots read, local build):
  Leak: the page warned of the holiday on Feb 11 in Tokyo, but the email, the chat text and the calendar entry did not.
  Fix: '(public holiday)' after that city's time in all four. Guard: textholiday.playwright.js (FAIL on old LIVE). Open: the ranking of best times does not use holidays; not tried in real Gmail or Outlook.
- 2026-12-28 09:15 UTC QA/W146: a guest saves, the server refuses (poll full, too many requests) or the reply is lost, 390 + 1000 (one screenshot read per width, local build):
  Leak: the reason faded after 1.8 s; then 'does this work for you?' stood there as if nothing had been pressed.
  Fix: the reason stays above the name field until a save works. Guard: notsaved.playwright.js (FAIL on old LIVE). Open: the organizer's failed final time / delete.
