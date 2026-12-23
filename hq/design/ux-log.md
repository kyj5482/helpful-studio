- 2026-12-23 19:05 UTC QA/W45: organizer edits hours by hand, then changes days, guests and zone (mock API), 390/1000; screenshots read.
  Leak: an added day looked picked but was empty, so guests never saw it; a guest or zone change silently replaced the marked hours with 9a–5p or the automatic pick.
  Fix: marks stay, an added day copies the nearest marked day, a short message says so. Guard: keephours.playwright (FAIL pre-fix, PASS fix). Open: 'Make a new poll' does not carry 'Every 30 min'.
- 2026-12-23 21:04 UTC GROWTH/W46: new page /meet/dst/, 390/1000; screenshots read.
  Leak: the check sat about 1,900 px down a page titled 'World Clock', with no address of its own to share.
  Fix: own page, day + time + cities on the first screen, the answer as one sentence ('Yes. It moves for London and Seoul, first on …'). Guard: dstpage.playwright. Open: example table at 390 wraps each time over 2–3 lines.
- 2026-12-23 22:04 UTC DISTRIBUTION/W47: creating a poll late in the day (today + tomorrow at 5:30 PM; only today at 10:30 PM) and a guest view across the November clock change (faked API), 390/1000; screenshots read.
  Leak: today looked picked but had no hours; a day that was over told people to tap times that were not there.
  Fix: a note above Create names the day and the next step; the floating Create button shows it first. Guard: emptyday.playwright (FAIL pre-fix, PASS fix). Open: two '1:00 AM' starts on the clock-change night.
- 2026-12-23 23:03 UTC PRODUCT/W48: a guest and an organizer who answer in New York and come back in Tokyo (faked API), 390/1000; screenshots read.
  Leak: none in the times. At 390 the final card's zone list is ragged: 'New York (organizer)' wraps its time, 'Seoul' starts in another column.
  Fix: page weight only (minified scripts, 5.1 KB gz less). Open: one column for the zone list (.fz .zl .zc).
