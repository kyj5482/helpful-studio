- 2026-12-22 14:03 UTC QA/W17 server side: real API poll whose first time passed during the test, guest saves again; 390/1000 screenshots read.
  Leak: re-saving silently wiped the guest's earlier yes for the passed time; the API took a final time in the past.
  Fix: passed answers frozen as stored, past final time refused in plain words. Guard: worker.test.mjs (FAIL pre-fix, PASS fix).
- 2026-12-22 16:04 UTC PRODUCT/W18: typed 75 words a guest's city might be called into both city boxes at 390/1000; 'Florida' screenshots read.
  Leak: 'ET' offered Paris, 'PT' Cairo, '東京' nothing at all; 'Texas' silently became Chicago time although El Paso differs.
  Fix: one ranking for both pages, a city for each clock in two-clock states, always an answer in words. Guard: search.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 18:03 UTC PRODUCT/W20: read the one-tap, best-times and final cards as a Seoul guest, and went clock → poll with Mumbai, São Paulo, Bogotá at 390/1000.
  Leak: the headline said 'Seoul time' but the list under it KST; 'Sao Paulo', 'Cancun' looked careless; 'Mumbai / Delhi' became Kolkata.
  Fix: one naming rule for all labels, real spelling, city kept. Guard: converter + quickvote.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 19:05 UTC QA/W21: opened a guest link with the connection cut, with server errors and with a dead link at 390/1000; screenshots read.
  Leak: every failure said 'Poll not found or expired. Failed to fetch', no way to retry; a guest would tell the organizer the link is broken.
  Fix: honest reason + Try again, reloads when back online, dead link says what to check. Guard: lost.playwright (FAIL pre-fix, PASS fix).
