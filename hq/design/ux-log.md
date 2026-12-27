- 2026-12-26 19:25 UTC QA/W110: an organizer in Los Angeles with guests in Seoul/Auckland/Tokyo at the turn of the year, 390 + 1000 (faked API and clock; screenshots read, local build):
  Leak: the default Friday hours were Saturday for the guests; only tiny cell text said so, and nothing on a phone with 3 guests.
  Fix: 'Some marked times fall on Saturday in Seoul, Auckland' + 'Unmark them' above Create. Guard: weekend.playwright.js (FAIL on old LIVE). Open: a guest's holiday on their own date (Dec 31 in LA = Jan 1 in Auckland) is not named; '✨ Select' still marks weekend hours; not tried on a real phone.
- 2026-12-26 22:20 UTC DISTRIBUTION/W113: someone shares a poll with the browser's Share menu, and a guest sees the link in a chat, 390 + 1000 (faked API; screenshots + preview picture read, local build):
  Leak: iPhone Safari shares the canonical address, which had no poll in it: the receiver would get the empty form. The preview text spoke only to organizers.
  Fix: the canonical follows the poll/list; preview says 'Got a poll link? Tap the times that work for you'. Guard: shareurl.playwright.js (FAIL on old LIVE). Open: not tried on a real iPhone or in real chat apps; Facebook may still drop what follows '#'.
- 2026-12-26 23:12 UTC PRODUCT/W114: a guest and an organizer lose the connection and get it back, 390 + 1000 (faked API; screenshots read, local build):
  Leak: /meet/dst/ showed the browser's own error page offline while the poll form and clock opened. The poll itself: no leak (says why, reopens by itself, keeps name + picks after an offline reload).
  Fix: the page is part of the offline copy, also for a visitor who only ever opens that page. Guard: pwa.playwright.js (FAIL on old LIVE). Open: Wi-Fi without internet; a final time already seen cannot be read offline; not tried on a real phone.
- 2026-12-27 00:12 UTC QA/W115: a guest opens a poll while our server is broken, and a guest wants an answer gone, 390 + 1000 (screenshots read):
  Leak: a server fault read as 'Check your internet'; nothing told a guest how to take back an answer.
  Fix: 'Our server had a problem. It is not your internet.' + Try again; the way to clear an answer is on the privacy page. Guard: worker.test.mjs. Open: no one-tap 'Remove my answer' (needs ~500 bytes on /meet/ and an API route).
- 2026-12-27 01:12 UTC GROWTH/W116: a guest wants an answer gone, before and after the final time, 390 + 1000 (screenshots read, local build; walked on LIVE with a test poll):
  Leak: no way to do it on the poll; the privacy page described a trick that left an empty answer behind.
  Fix: 'You answered as Mina. Remove my answer', two taps, then a fresh poll. Guard: remove.playwright.js (FAIL on old LIVE). Open: no button when the answer was last saved in another browser; the organizer is not told; not tried on a real phone.
