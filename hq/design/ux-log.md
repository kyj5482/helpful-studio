- 2026-12-23 18:04 UTC PRODUCT/W44: creating a poll with half-hour starts, guest chips and time zone panel by keyboard, up to the share card (mock + faked slow API), 390/1000; screenshots read.
  Leak: 'Every 30 min' replaced the hours the organizer had marked; a hidden 2 AM was still offered; focus fell to the page top 5 times on the way.
  Fix: hours are converted (hour = two halves), leaving the 24-hour view unmarks what it hides and says so, focus stays or lands on the share card. Guard: halfhour.playwright (FAIL pre-fix, PASS fix). Open: adding a day or guest after editing the hours by hand.
- 2026-12-23 19:05 UTC QA/W45: organizer edits hours by hand, then changes days, guests and zone (mock API), 390/1000; screenshots read.
  Leak: an added day looked picked but was empty, so guests never saw it; a guest or zone change silently replaced the marked hours with 9a–5p or the automatic pick.
  Fix: marks stay, an added day copies the nearest marked day, a short message says so. Guard: keephours.playwright (FAIL pre-fix, PASS fix). Open: 'Make a new poll' does not carry 'Every 30 min'.
- 2026-12-23 21:04 UTC GROWTH/W46: new page /meet/dst/, 390/1000; screenshots read.
  Leak: the check sat about 1,900 px down a page titled 'World Clock', with no address of its own to share.
  Fix: own page, day + time + cities on the first screen, the answer as one sentence ('Yes. It moves for London and Seoul, first on …'). Guard: dstpage.playwright. Open: example table at 390 wraps each time over 2–3 lines.
- 2026-12-23 22:04 UTC DISTRIBUTION/W47: creating a poll late in the day (today + tomorrow at 5:30 PM; only today at 10:30 PM) and a guest view across the November clock change (faked API), 390/1000; screenshots read.
  Leak: today looked picked but had no hours; a day that was over told people to tap times that were not there.
  Fix: a note above Create names the day and the next step; the floating Create button shows it first. Guard: emptyday.playwright (FAIL pre-fix, PASS fix). Open: two '1:00 AM' starts on the clock-change night.
