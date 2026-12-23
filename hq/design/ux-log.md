- 2026-12-23 02:05 UTC DISTRIBUTION/W27: walked create → share → guest view on LIVE at 390/1000, then created polls with 2 hr, 1 hr 30 min and 'Every 30 min'; screenshots read.
  Leak: '9 AM–5 PM' offered a 2 hr meeting at 4 PM, an hour past what the organizer marked.
  Fix: only starts that leave room for the whole meeting; one line above 'Create poll' says so. Guard: fits.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 03:05 UTC PRODUCT/W29: walked create → share → guest answers → organizer returns → picks on LIVE at 390/1000; screenshots read.
  Leak: with a reply waiting, the organizer saw 'Your poll is ready — share it' first; 'Pick this time' was 1,413 px down on a phone.
  Fix: best times first, then 'Share it with more guests'; order changes only on load or tab return. Guard: orgback.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 04:03 UTC QA/W30: guest answers, comes back on the same and on another device, on LIVE at 390/1000; screenshots read.
  Leak: on the other device 'Replace that answer' dropped the earlier times without saying so; 'mina' became a second person next to 'Mina'.
  Fix: '(2 times)' + 'That's me: keep those too'; capitals no longer split a guest. Guard: samename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 06:00 UTC GROWTH/W32: organizer opens the private link on a second device, full and cut off, with 3 split answers (simulated API) at 390/1000; screenshots read.
  Leak: a cut-off link looked fine, then 'Pick this time' only flashed 'Not the organizer'; the bad key stayed on the device even after the full link was opened.
  Fix: a box at the top says what happened and what to do; the bad key is dropped. Guard: orgkey.playwright (FAIL pre-fix, PASS fix).
