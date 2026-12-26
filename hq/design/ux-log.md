- 2026-12-26 14:13 UTC QA/W104: a guest opens a poll with 200 times over 14 days, 390 + 1000 (faked API; screenshots read, local build):
  Leak: days off the screen needed a swipe; with a mouse there was no visible way, and dragging marks times. Same in the organizer grid.
  Fix: ‹ › buttons that move by the days in view. Guard: daypager.playwright.js (FAIL on old LIVE, PASS after). Open: not tried on a real phone or mouse.
- 2026-12-26 15:10 UTC PLANNER/W105: an organizer opens a poll with 200 times that two guests said yes to, 390 + 1000 (faked API; screenshots read, local build):
  Leak: 'Best times so far' stopped at 5 without a word, all 5 on the first day, and it is the only place to pick a final time: 195 times could not be picked.
  Fix: a line with the number of ties or times with a yes + 'Show 10 more times'. Guard: manybest.playwright.js (FAIL on old LIVE, PASS after). Open: all 200 take 20 presses; no day filter; not tried on a real phone.
- 2026-12-26 17:15 UTC DISTRIBUTION/W108: a visitor reads the Mumbai hub on a phone, 390 + 1000 (LIVE before, local build after; screenshots read):
  Leak: the July column was cut at the screen edge and times broke in the middle ('9:30 / AM–9 / PM').
  Fix: all five columns fit from 360 up and a time stays whole. Guard: hubphone.playwright.js (FAIL on old LIVE). Open: 320 px still scrolls sideways in the table; not tried on a real phone.
- 2026-12-26 18:10 UTC PRODUCT/W109: an organizer tidies 'Your polls on this device', 390 + 1000 (faked API; screenshots read, local build):
  Leak: one tap on ×, next to the poll's link, hid the poll for good; even opening its own link did not list it again. A poll opened 13 hours ago the same day read 'yesterday'.
  Fix: 'Removed: <title> · Undo' in place, and opening the link lists it again. Guard: mypolls.playwright.js (FAIL on old LIVE). Open: after leaving the page the only way back is the poll's link; not tried on a real phone.
