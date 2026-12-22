- 2026-12-22 16:04 UTC PRODUCT/W18: typed 75 words a guest's city might be called into both city boxes at 390/1000; 'Florida' screenshots read.
  Leak: 'ET' offered Paris, 'PT' Cairo, '東京' nothing at all; 'Texas' silently became Chicago time although El Paso differs.
  Fix: one ranking for both pages, a city for each clock in two-clock states, always an answer in words. Guard: search.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 18:03 UTC PRODUCT/W20: read the one-tap, best-times and final cards as a Seoul guest, and went clock → poll with Mumbai, São Paulo, Bogotá at 390/1000.
  Leak: the headline said 'Seoul time' but the list under it KST; 'Sao Paulo', 'Cancun' looked careless; 'Mumbai / Delhi' became Kolkata.
  Fix: one naming rule for all labels, real spelling, city kept. Guard: converter + quickvote.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 19:05 UTC QA/W21: opened a guest link with the connection cut, with server errors and with a dead link at 390/1000; screenshots read.
  Leak: every failure said 'Poll not found or expired. Failed to fetch', no way to retry; a guest would tell the organizer the link is broken.
  Fix: honest reason + Try again, reloads when back online, dead link says what to check. Guard: lost.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 21:05 UTC GROWTH/W22-A: share card and final card with a meeting 40 days ahead at 390/1000 (faked API answers); screenshots read.
  Gap: the page stops opening 30 days after the last activity, and nobody was told when the meeting was later than that.
  Fix: the closing date is shown only when it matters. Guard: closes.playwright (FAIL pre-fix, PASS fix).
