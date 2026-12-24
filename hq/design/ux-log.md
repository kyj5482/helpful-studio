- 2026-12-24 04:04 UTC QA/W53: time cells of organizer and guest by touch at 390 (emulated iPhone, faked API): quick, 0.9 s, 1.5 s and slipping taps, swipes, two fingers, grips; screenshots read.
  Leak: a tap over 0.6 s or slipping 8 px was dropped without a word; a slipping tap on a grip did nothing.
  Fix: same cell and < 20 px = a tap, however long. Guard: slowtap.playwright (FAIL pre-fix, PASS fix). Open: not felt on a real phone.
- 2026-12-24 06:04 UTC GROWTH/W54: /meet/dst/ FAQ at 390/1000, screenshots read.
  Leak: a ready example link in the FAQ would change the checker far above, so the visitor would see nothing happen.
  Fix: a.try links also bring the checker into view and move focus there. Guard: dstpage.playwright (same link pressed twice).
- 2026-12-24 07:15 UTC DISTRIBUTION/W55: time zone map and calendar days by touch at 320/360/390/430 (emulated iPhone), mouse at 1000; screenshots read.
  Leak: scrolling over the map changed the time zone; on phones the columns did not lie where taps counted, and the east was cut off.
  Fix: up/down scrolls, zone set on release only, columns fit the map, device dot always shown. Guard: mapswipe.playwright (FAIL pre-fix, PASS fix). Open: columns are 12 px wide on a phone, so search stays the exact way.
- 2026-12-24 08:07 UTC PRODUCT/W56: time zone picker by touch at 320/390 and mouse at 1000, create page, guest and organizer; screenshots read.
  Leak: on a poll page the picker closed after each ◀ ▶ or map tap, and the next tap on the same spot changed one of the guest's times.
  Fix: the picker stays open until a city from the list, 'Use my device' or Close. Guard: guestzone.playwright (FAIL pre-fix, PASS fix). Open: the 'Time zone: …' toast covers ◀ ▶ for a moment on phones (taps pass through); ◀ ▶ do nothing, without a word, at the last zone.
