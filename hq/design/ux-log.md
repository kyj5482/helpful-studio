- 2026-12-24 07:15 UTC DISTRIBUTION/W55: time zone map and calendar days by touch at 320/360/390/430 (emulated iPhone), mouse at 1000; screenshots read.
  Leak: scrolling over the map changed the time zone; on phones the columns did not lie where taps counted, and the east was cut off.
  Fix: up/down scrolls, zone set on release only, columns fit the map, device dot always shown. Guard: mapswipe.playwright (FAIL pre-fix, PASS fix). Open: columns are 12 px wide on a phone, so search stays the exact way.
- 2026-12-24 08:07 UTC PRODUCT/W56: time zone picker by touch at 320/390 and mouse at 1000, create page, guest and organizer; screenshots read.
  Leak: on a poll page the picker closed after each ◀ ▶ or map tap, and the next tap on the same spot changed one of the guest's times.
  Fix: the picker stays open until a city from the list, 'Use my device' or Close. Guard: guestzone.playwright (FAIL pre-fix, PASS fix). Open: the 'Time zone: …' toast covers ◀ ▶ for a moment on phones (taps pass through); ◀ ▶ do nothing, without a word, at the last zone.
- 2026-12-24 09:10 UTC QA/W57: zone picker ◀ ▶ at 320/390 (emulated iPhone) and 1000, clock with 12 cities at 320/390; screenshots read.
  Leak: the 'Time zone: …' message hid the buttons just pressed; no word at the first/last zone; the clock promised 'these 9 cities' with 12 listed.
  Fix: message at the top in that case, the ends say so, '9 of your 12 cities'. Guard: zoneend.playwright (FAIL pre-fix, PASS fix). Open: long names on the clock wrap to 3-4 lines at 320 (readable).
- 2026-12-24 11:06 UTC GROWTH/W60: 9 cities from the clock link to the final card at 320/1000, grid with 3/4/8 guests at 320/390/1000; screenshots read.
  Leak: with 4+ guests the cells named the first three cities only; the sleeping one was never named, so the color looked wrong.
  Fix: two least suited cities + 'N asleep' per cell. Guard: manyguests.playwright (FAIL pre-fix, PASS fix). Open: final card times wrap to two lines at 320 (readable).
