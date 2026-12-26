- 2026-12-26 06:13 UTC GROWTH/W96: someone asks an AI assistant for a meeting time and opens the poll link it gives; Barcelona, Seoul, San Francisco, 45 min; 390/1000; screenshots read (local build).
  Leak: none found: cities, typed names and length are filled in, days and hours preselected, nothing is created before 'Create poll'.
  Guard: ref.playwright (assistant link), mcp.test. Open: not tried inside a real assistant.
- 2026-12-26 07:09 UTC DISTRIBUTION/W97: someone checks a weekly 4 PM call on /meet/dst/ on a phone, then removes a city; 320/390/1000; screenshots read (local build).
  Leak: 14 taps on + to reach 4 PM; removing a city moved the cursor to the search box (a phone opens its keyboard then).
  Fix: quick times in one row, focus stays on the cities. Guard: dsttaps.playwright (FAIL pre-fix, PASS fix). Open: times at :15/:45 only by link; not tried on a real phone.
- 2026-12-26 08:09 UTC PRODUCT/W98: a visitor in Berlin with a German browser makes a poll, answers one, opens the final card, the clock and the daylight saving checker; 390/1000; screenshots read (local build).
  Leak: every time was AM/PM (12 AM = midnight is easy to misread for a 24-hour reader).
  Fix: times follow the browser's clock style. Guard: clock24.playwright (FAIL pre-fix, PASS fix). Open: no manual switch; quick times wrap to 2 rows at 390 in 24-hour mode; not tried on a real phone.
- 2026-12-26 09:10 UTC QA (W99), organizer who deletes a poll and reads what happens to the data, 390 + 1000:
  Leak: the panel and the privacy page promised instant erasure; the host keeps a 7-day restore history.
  Fix: both say so in plain words. Guard: thirdparty.test.py (FAIL on the old text, PASS after).
- 2026-12-26 11:12 UTC GROWTH/W101: a guest opens a poll link and our script does not start (off, or a file fails), 390 + 1000:
  Leak: only the organizer's intro, no poll and no reason; the clock had dead buttons, the note box a Send that went nowhere.
  Fix: a plain message (at once, or after 6 s). Guard: noscript.playwright.js (FAIL on old LIVE, PASS after). Open: the h1 above it still speaks to organizers.
