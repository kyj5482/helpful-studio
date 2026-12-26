- 2026-12-26 01:15 UTC GROWTH/W92: a search visitor opens a guide on a phone; New York-London, Africa, rotation, date line, gap weeks; 390 light/dark, 1000; print view of 2 pages looked at (readable); screenshots read.
  Leak: 4 guides were 22-102 px wider than the phone, so the whole page slid sideways; '(3' / 'h)' and '28' / 'Mar' on two lines; no date or author anywhere.
  Fix: tighter tables on phones, units stay with their number, 'By Helpful Studio · Published … · Updated …'. Guard: guides.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real phone.
- 2026-12-26 02:12 UTC DISTRIBUTION/W93: an organizer pastes a video-call link as the meeting name; guest, one-tap card, organizer, your polls, final card; 320/390/1000; screenshots read.
  Leak: the page became 496 px wider than a 390 px phone, so it slid sideways on 5 of 6 screens.
  Fix: names and titles break anywhere when they must. Guard: longword.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real phone.
- 2026-12-26 03:09 UTC PRODUCT/W94: a team with Hebrew and Arabic names answers a poll with a Hebrew title; guest, one-tap card, organizer, your polls, final card, copied email and chat text; 390/1000; screenshots read.
  Leak: neighbouring Hebrew names swapped places, a Hebrew title read in the wrong order, '(1 hr)' got mixed into the title in copied text.
  Fix: every name and title is its own <bdi>; copied text gets invisible isolate marks; name and title fields follow the letters typed. Guard: rtlname.playwright (FAIL pre-fix, PASS fix). Open: not tried in real mail or chat apps.
- 2026-12-26 04:10 UTC QA/W95: someone prints or saves as PDF a poll, final time, clock, clock-change check, city pair, city, guide, home; Letter paper; PDFs read.
  Leak: buttons became pale text, the Save bar lay over the text, shaded times and day/night bars vanished, hour tables split over two pages.
  Fix: fills are kept on paper, fixed bars hidden, tables stay whole, dark theme only on screen. Guard: print.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real printer, Safari or Firefox.
- 2026-12-26 06:13 UTC GROWTH/W96: someone asks an AI assistant for a meeting time and opens the poll link it gives; Barcelona, Seoul, San Francisco, 45 min; 390/1000; screenshots read (local build).
  Leak: none found: cities, typed names and length are filled in, days and hours preselected, nothing is created before 'Create poll'.
  Guard: ref.playwright (assistant link), mcp.test. Open: not tried inside a real assistant.
