- 2026-12-23 04:03 UTC QA/W30: guest answers, comes back on the same and on another device, on LIVE at 390/1000; screenshots read.
  Leak: on the other device 'Replace that answer' dropped the earlier times without saying so; 'mina' became a second person next to 'Mina'.
  Fix: '(2 times)' + 'That's me: keep those too'; capitals no longer split a guest. Guard: samename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 06:00 UTC GROWTH/W32: organizer opens the private link on a second device, full and cut off, with 3 split answers (simulated API) at 390/1000; screenshots read.
  Leak: a cut-off link looked fine, then 'Pick this time' only flashed 'Not the organizer'; the bad key stayed on the device even after the full link was opened.
  Fix: a box at the top says what happened and what to do; the bad key is dropped. Guard: orgkey.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 07:00 UTC DISTRIBUTION/W33: guest saves into a poll the organizer just deleted; guest and organizer in a browser that blocks site storage (faked API + one real [hs-test] poll) at 390/1000; screenshots read.
  Leak: after a delete, Save only flashed a toast over a dead grid; with storage blocked the guest page stayed empty and Create showed an error for a poll that existed.
  Fix: a card says the poll was deleted and the answer was not saved; storage falls back to memory for the tab. Guard: gone.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 08:12 UTC PRODUCT/W34: 12 guests with long names; guest on a New York device picks Barcelona, saves, reloads, sees the final time; organizer creates in London time (faked API + one real [hs-test] poll) at 390/1000; screenshots read.
  Leak: after a reload every time, also the final one, was back in the device zone, and the organizer was told the device zone.
  Fix: the picked zone stays with the poll and goes with the answer; one line tells the guest. Guard: zonekeep.playwright (FAIL pre-fix, PASS fix). Open polish: 'Pick this time' buttons do not line up after long names.
