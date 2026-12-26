- 2026-12-26 03:09 UTC PRODUCT/W94: a team with Hebrew and Arabic names answers a poll with a Hebrew title; guest, one-tap card, organizer, your polls, final card, copied email and chat text; 390/1000; screenshots read.
  Leak: neighbouring Hebrew names swapped places, a Hebrew title read in the wrong order, '(1 hr)' got mixed into the title in copied text.
  Fix: every name and title is its own <bdi>; copied text gets invisible isolate marks; name and title fields follow the letters typed. Guard: rtlname.playwright (FAIL pre-fix, PASS fix). Open: not tried in real mail or chat apps.
- 2026-12-26 04:10 UTC QA/W95: someone prints or saves as PDF a poll, final time, clock, clock-change check, city pair, city, guide, home; Letter paper; PDFs read.
  Leak: buttons became pale text, the Save bar lay over the text, shaded times and day/night bars vanished, hour tables split over two pages.
  Fix: fills are kept on paper, fixed bars hidden, tables stay whole, dark theme only on screen. Guard: print.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real printer, Safari or Firefox.
- 2026-12-26 06:13 UTC GROWTH/W96: someone asks an AI assistant for a meeting time and opens the poll link it gives; Barcelona, Seoul, San Francisco, 45 min; 390/1000; screenshots read (local build).
  Leak: none found: cities, typed names and length are filled in, days and hours preselected, nothing is created before 'Create poll'.
  Guard: ref.playwright (assistant link), mcp.test. Open: not tried inside a real assistant.
- 2026-12-26 07:09 UTC DISTRIBUTION/W97: someone checks a weekly 4 PM call on /meet/dst/ on a phone, then removes a city; 320/390/1000; screenshots read (local build).
  Leak: 14 taps on + to reach 4 PM; removing a city moved the cursor to the search box (a phone opens its keyboard then).
  Fix: quick times in one row, focus stays on the cities. Guard: dsttaps.playwright (FAIL pre-fix, PASS fix). Open: times at :15/:45 only by link; not tried on a real phone.
- 2026-12-26 08:09 UTC PRODUCT/W98: a visitor in Berlin with a German browser makes a poll, answers one, opens the final card, the clock and the daylight saving checker; 390/1000; screenshots read (local build).
  Leak: every time was AM/PM (12 AM = midnight is easy to misread for a 24-hour reader).
  Fix: times follow the browser's clock style. Guard: clock24.playwright (FAIL pre-fix, PASS fix). Open: no manual switch; quick times wrap to 2 rows at 390 in 24-hour mode; not tried on a real phone.
