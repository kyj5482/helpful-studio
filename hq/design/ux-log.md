- 2026-12-23 16:05 UTC GROWTH/W42: a poll with 30-min starts after the final time is set, organizer and guest (faked API), 390/1000; screenshots read.
  Leak: 'Best times so far' stayed under the final card, headed by a time that was not the final one.
  Fix: folded 'Other times people said yes to', marked not chosen, final time left out. Guard: others.playwright (FAIL pre-fix, PASS fix). Open: keyboard only from opening a poll to the final card; creation with 30-min starts not walked.
- 2026-12-23 17:09 UTC DISTRIBUTION/W43: whole poll by keyboard only, create → answer → final → change (faked API), 390/1000; screenshots read.
  Leak: Space/Enter did nothing on both time grids; focus jumped to the page top after each step; slots were named only '2:00 PM'.
  Fix: any click flips a cell, focus stays or lands on the result, names carry the day. Guard: keyboard.playwright (FAIL pre-fix, PASS fix). Open: guest chips and the time zone panel by keyboard; real screen reader.
- 2026-12-23 18:04 UTC PRODUCT/W44: creating a poll with half-hour starts, guest chips and time zone panel by keyboard, up to the share card (mock + faked slow API), 390/1000; screenshots read.
  Leak: 'Every 30 min' replaced the hours the organizer had marked; a hidden 2 AM was still offered; focus fell to the page top 5 times on the way.
  Fix: hours are converted (hour = two halves), leaving the 24-hour view unmarks what it hides and says so, focus stays or lands on the share card. Guard: halfhour.playwright (FAIL pre-fix, PASS fix). Open: adding a day or guest after editing the hours by hand.
- 2026-12-23 19:05 UTC QA/W45: organizer edits hours by hand, then changes days, guests and zone (mock API), 390/1000; screenshots read.
  Leak: an added day looked picked but was empty, so guests never saw it; a guest or zone change silently replaced the marked hours with 9a–5p or the automatic pick.
  Fix: marks stay, an added day copies the nearest marked day, a short message says so. Guard: keephours.playwright (FAIL pre-fix, PASS fix). Open: 'Make a new poll' does not carry 'Every 30 min'.
