- 2026-12-24 03:05 UTC PRODUCT/W52: held presses on every visible main button (grid cells left out) of create, guest, organizer, final card (faked API), clock, DST, feedback at 390/1000; clock screenshots read.
  Leak: the world clock rebuilt its list during a press: while typing a name, another city's ✕ or '+ Name' did nothing; keyboard focus was lost every 15 s.
  Fix: a refresh waits for the end of the press and puts focus back. Guard: clockpress.playwright (FAIL pre-fix, PASS fix). Open: at 390 the clock's '+ Name' button wraps to its own line under some cities.
- 2026-12-24 04:04 UTC QA/W53: time cells of organizer and guest by touch at 390 (emulated iPhone, faked API): quick, 0.9 s, 1.5 s and slipping taps, swipes, two fingers, grips; screenshots read.
  Leak: a tap over 0.6 s or slipping 8 px was dropped without a word; a slipping tap on a grip did nothing.
  Fix: same cell and < 20 px = a tap, however long. Guard: slowtap.playwright (FAIL pre-fix, PASS fix). Open: not felt on a real phone.
- 2026-12-24 06:04 UTC GROWTH/W54: /meet/dst/ FAQ at 390/1000, screenshots read.
  Leak: a ready example link in the FAQ would change the checker far above, so the visitor would see nothing happen.
  Fix: a.try links also bring the checker into view and move focus there. Guard: dstpage.playwright (same link pressed twice).
- 2026-12-24 07:15 UTC DISTRIBUTION/W55: time zone map and calendar days by touch at 320/360/390/430 (emulated iPhone), mouse at 1000; screenshots read.
  Leak: scrolling over the map changed the time zone; on phones the columns did not lie where taps counted, and the east was cut off.
  Fix: up/down scrolls, zone set on release only, columns fit the map, device dot always shown. Guard: mapswipe.playwright (FAIL pre-fix, PASS fix). Open: columns are 12 px wide on a phone, so search stays the exact way.
