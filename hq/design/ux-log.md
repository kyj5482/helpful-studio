- 2026-12-29 18:17 UTC PRODUCT/W175: New York with Tokyo, 3-hour meeting, the form, 390 + 1000 (screenshots read, local build):
  Leak: our pre-selected 6 AM is a green 8 PM in Tokyo, but the meeting ends there at 11 PM; nothing said so.
  Fix: a note names the city, one tap unmarks those hours. Guard: longpick.playwright.js (FAILS on old LIVE).
- 2026-12-29 22:15 UTC DISTRIBUTION/W178: a guest votes on a 3-hour (390) and a 90-minute (1000) meeting (screenshots read, local build):
  Leak: hourly buttons look like one-hour slots; nothing said a yes to 4 PM means free until 7 PM.
  Fix: one line above the times names length and end, screen readers hear the end. Guard: startnote.playwright.js (FAILS on old LIVE).
- 2026-12-29 23:15 UTC PRODUCT/H1: Host Kit beta, empty, example and full kit, 390 + 1000 (screenshots read, local build):
  Leak: 'Done' broke over two lines on a phone; checklist ticks were lost on every redraw.
  Fix: buttons keep one line, ticks are kept, 'Untick all'. Guard: host.playwright.js.
- 2026-12-30 00:15 UTC QA/H2: Host Kit with two linked calendars, a typed booking and the example, 390 + 1000 (screenshots read, local build):
  Leak: linked calendars raised a false 'Bookings overlap'; typed dates vanished when a rental was chosen; two tabs wiped each other.
  Fix: same dates count once with a calm note, typing stays, 'Remove' per typed booking. Guard: host.playwright.js.
- 2026-12-30 02:00 UTC DISTRIBUTION/W180: city list /meet/time/ for a visitor whose city is missing, 390 + 1000 (screenshots read, local build):
  Leak: 33 cities, then guides and 164 pairs; nothing said what to do with another city.
  Fix: 'City not listed?' line + poll button, on the first phone screen (844 px high). Guard: titles.test.py.
