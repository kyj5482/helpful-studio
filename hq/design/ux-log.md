- 2026-12-29 14:20 UTC QA/W172: 3-hour meeting from 8 PM, vote page 390 + 1000, final card 390 (screenshots read, local build):
  Leak: no night mark, because only the start was judged; the best-times list hid the end.
  Fix: mark + 'runs into your night', end times in the list, times without a night first. Guard: longnight.playwright.js (FAILS on old LIVE).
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
