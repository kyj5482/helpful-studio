- 2026-12-26 18:10 UTC PRODUCT/W109: an organizer tidies 'Your polls on this device', 390 + 1000 (faked API; screenshots read, local build):
  Leak: one tap on ×, next to the poll's link, hid the poll for good; even opening its own link did not list it again. A poll opened 13 hours ago the same day read 'yesterday'.
  Fix: 'Removed: <title> · Undo' in place, and opening the link lists it again. Guard: mypolls.playwright.js (FAIL on old LIVE). Open: after leaving the page the only way back is the poll's link; not tried on a real phone.
- 2026-12-26 19:25 UTC QA/W110: an organizer in Los Angeles with guests in Seoul/Auckland/Tokyo at the turn of the year, 390 + 1000 (faked API and clock; screenshots read, local build):
  Leak: the default Friday hours were Saturday for the guests; only tiny cell text said so, and nothing on a phone with 3 guests.
  Fix: 'Some marked times fall on Saturday in Seoul, Auckland' + 'Unmark them' above Create. Guard: weekend.playwright.js (FAIL on old LIVE). Open: a guest's holiday on their own date (Dec 31 in LA = Jan 1 in Auckland) is not named; '✨ Select' still marks weekend hours; not tried on a real phone.
- 2026-12-26 22:20 UTC DISTRIBUTION/W113: someone shares a poll with the browser's Share menu, and a guest sees the link in a chat, 390 + 1000 (faked API; screenshots + preview picture read, local build):
  Leak: iPhone Safari shares the canonical address, which had no poll in it: the receiver would get the empty form. The preview text spoke only to organizers.
  Fix: the canonical follows the poll/list; preview says 'Got a poll link? Tap the times that work for you'. Guard: shareurl.playwright.js (FAIL on old LIVE). Open: not tried on a real iPhone or in real chat apps; Facebook may still drop what follows '#'.
- 2026-12-26 23:12 UTC PRODUCT/W114: a guest and an organizer lose the connection and get it back, 390 + 1000 (faked API; screenshots read, local build):
  Leak: /meet/dst/ showed the browser's own error page offline while the poll form and clock opened. The poll itself: no leak (says why, reopens by itself, keeps name + picks after an offline reload).
  Fix: the page is part of the offline copy, also for a visitor who only ever opens that page. Guard: pwa.playwright.js (FAIL on old LIVE). Open: Wi-Fi without internet; a final time already seen cannot be read offline; not tried on a real phone.
