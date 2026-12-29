- 2026-12-28 22:12 UTC DISTRIBUTION/W157: an organizer comes back and nobody has answered, 390 + 1000 (screenshots read, local build):
  Leak: the page still said 'Your poll is ready — share it', as if new, with nothing to send but the first invitation.
  Fix: 'No answers yet' + 'Already sent it? Copy a reminder' under the share buttons. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 23:16 UTC PRODUCT/W158: the organizer returns to the tab that made the poll, two days later, 390 + 1000 (screenshots read, local build):
  Leak: that tab went on saying 'Your poll is ready — share it', also after a reload, without the reminder (left open by W157).
  Fix: one hour after creating it counts as coming back. Guard: reminder.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 01:12 UTC GROWTH/W160: a searcher in the second city reads a city pair page, 390 + 1000 (screenshots read, local build):
  Leak: the short answer gave the hours on the first city's clock only; the reader had to convert, and the next day was not named.
  Fix: '3 PM–9 PM Los Angeles time (8 AM–2 PM the next day in Seoul)' in short answer, FAQ, 9-to-5. Guard: windows.test.py (FAIL on old LIVE).
- 2026-12-29 02:13 UTC DISTRIBUTION/W161: a first visit to the world clock, then 'Make a free poll' (the path of the 12-28 session), 390 + 1000 (screenshots read, local build):
  Leak: the clock's example cities became 3-4 guests nobody chose; the grid showed someone asleep at every hour.
  Fix: an untouched example list opens the form without guests; a changed or shared list is carried. Guard: clockexample.playwright.js (FAIL on old LIVE).
- 2026-12-29 03:15 UTC PRODUCT/W162: a first visit to the world clock, one city added, then 'Make a free poll', 390 + 1000 (screenshots read, local build):
  Leak: the untouched example cities still became guests next to the one city the visitor added.
  Fix: only added or named cities go along and the button names them. Guard: clockexample.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 04:15 UTC QA/W163: new Korean time difference calculator, 390 + 1000 (screenshots read, local build):
  Seen: the phone table had very tall rows and the result broke in the middle of the date.
  Fix: wider last column, city and date wrap as whole parts. Guard: koreatime.playwright.js.
