- 2026-12-26 12:12 UTC DISTRIBUTION/W102: a guest whose privacy browser hides the time zone opens a poll, 390 + 1000 (zone faked; screenshots read, local build):
  Leak: an unknown zone gave an empty poll page and a clock without cities; a stand-in zone (Reykjavik) was shown as 'auto-detected' without a hint.
  Fix: unknown = UTC, plus a line on how to pick the real zone. Guard: hiddenzone.playwright.js (FAIL on old LIVE, PASS after). Open: not tried in Firefox or Tor.
- 2026-12-26 13:12 UTC PRODUCT/W103: an organizer offers three work weeks with half-hour starts, 390 + 1000 (faked API; screenshots read, local build):
  Leak: 225 times looked fine until Create, then an error without the limit or a way out.
  Fix: a note while picking (limit 200, how many to unmark) + 'Use full hours only'. Guard: toomany.playwright.js (FAIL on old LIVE, PASS after). Open: a guest's view of a poll with 200 times was not walked.
- 2026-12-26 14:13 UTC QA/W104: a guest opens a poll with 200 times over 14 days, 390 + 1000 (faked API; screenshots read, local build):
  Leak: days off the screen needed a swipe; with a mouse there was no visible way, and dragging marks times. Same in the organizer grid.
  Fix: ‹ › buttons that move by the days in view. Guard: daypager.playwright.js (FAIL on old LIVE, PASS after). Open: not tried on a real phone or mouse.
- 2026-12-26 15:10 UTC PLANNER/W105: an organizer opens a poll with 200 times that two guests said yes to, 390 + 1000 (faked API; screenshots read, local build):
  Leak: 'Best times so far' stopped at 5 without a word, all 5 on the first day, and it is the only place to pick a final time: 195 times could not be picked.
  Fix: a line with the number of ties or times with a yes + 'Show 10 more times'. Guard: manybest.playwright.js (FAIL on old LIVE, PASS after). Open: all 200 take 20 presses; no day filter; not tried on a real phone.
- 2026-12-26 17:15 UTC DISTRIBUTION/W108: a visitor reads the Mumbai hub on a phone, 390 + 1000 (LIVE before, local build after; screenshots read):
  Leak: the July column was cut at the screen edge and times broke in the middle ('9:30 / AM–9 / PM').
  Fix: all five columns fit from 360 up and a time stays whole. Guard: hubphone.playwright.js (FAIL on old LIVE). Open: 320 px still scrolls sideways in the table; not tried on a real phone.
