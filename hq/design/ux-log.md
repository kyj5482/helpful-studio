- 2026-12-21 22:05 UTC DISTRIBUTION slot → took W9 (final card, 390 screenshot read; LA organizer, London/Seoul/Kolkata).
  Leak: only some rows named their zone; chat copy + email snippet said 'GMT+9'/'GMT+5:30' and, in this Chromium, London 'GMT+0' → guests had to do offset math.
  Fix: zfull() uses the local name on the meeting's own date (KST, IST, GMT/BST). Guard: guests.playwright winter + July cases, chat + email text (FAIL pre-fix, PASS fix).
- 2026-12-21 23:04 UTC PRODUCT: organizer view, 7 guest zones (Seoul organizer) at 390/1000, best-times + final cards.
  Leak: 'Best times so far' stopped at 5 cities → #1 suggestion looked fine while Sydney was at 12:00 AM 🌙 and Berlin was missing; final card stopped at 8, email snippet at 6 (a 7th guest could not find their city). Equal votes were ordered by date only.
  Fix: list every city; equal votes → fewer cities asleep first. 390 stays tidy (3-4 small lines per option, no overflow). Guard: quickvote '9 guest cities' + 'equal votes' (FAIL pre-fix, PASS fix).
- 2026-12-22 03:05 UTC PRODUCT: LIVE create → share → guest at 390/1000, screenshots read.
  Leak: page URL after Create carried the organizer key (phone Share button = guests can finalize/delete); a 2nd guest named Tom erased the first Tom's answer with no message.
  Fix: address bar = plain guest link, separate 'Copy organizer link'; same name → notice above the bar + 'Replace that answer'. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 04:05 UTC QA: guest saves after the organizer set the final time (open grid + one-tap email card), 390/1000 screenshots read.
  Leak: Save flashed 'This poll is closed' and left a dead grid; the guest never saw the chosen time.
  Fix: final card opens with 'your answer was not added' + calendar buttons. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 07:10 UTC DISTRIBUTION: world clock as an India visitor, 390, screenshot read (10 cities, no overflow).
  Leak: guide on half-hour zones links to the clock, but Nepal/Iran/Adelaide gave no result; own city showed as 'Calcutta' and 'India' could be added a second time.
  Fix: 9 cities added, old zone names mapped (same map as the poll page). Guard: converter.playwright (FAIL pre-fix, PASS fix).
