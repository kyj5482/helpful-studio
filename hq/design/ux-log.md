- 2026-12-24 09:10 UTC QA/W57: zone picker ◀ ▶ at 320/390 (emulated iPhone) and 1000, clock with 12 cities at 320/390; screenshots read.
  Leak: the 'Time zone: …' message hid the buttons just pressed; no word at the first/last zone; the clock promised 'these 9 cities' with 12 listed.
  Fix: message at the top in that case, the ends say so, '9 of your 12 cities'. Guard: zoneend.playwright (FAIL pre-fix, PASS fix). Open: long names on the clock wrap to 3-4 lines at 320 (readable).
- 2026-12-24 11:06 UTC GROWTH/W60: 9 cities from the clock link to the final card at 320/1000, grid with 3/4/8 guests at 320/390/1000; screenshots read.
  Leak: with 4+ guests the cells named the first three cities only; the sleeping one was never named, so the color looked wrong.
  Fix: two least suited cities + 'N asleep' per cell. Guard: manyguests.playwright (FAIL pre-fix, PASS fix). Open: final card times wrap to two lines at 320 (readable).
- 2026-12-24 12:07 UTC DISTRIBUTION/W61: the copied invite email with 2 and 9 cities, rendered at 390/1000 (Chromium); 390 px, 9 cities screenshot read.
  Leak: 9 dates per option, no meeting length, 'See all' lost the guest's name, plain-text apps got a bare link.
  Fix: one line per date, length, name in every link, short text invitation. Guard: invitemail.playwright (FAIL pre-fix, PASS fix). Open: on a phone each city still wraps to its own line, with a dot at the end.
- 2026-12-24 13:14 UTC PRODUCT/W62: a guest's personal link opened again, forwarded, and on a shared browser, 390/1000; screenshots read.
  Leak: 'Nothing is saved' after a yes; Bob inherited Mina's times; Bob's Save deleted Mina's answer.
  Fix: '✓ Already saved' card, her times leave the grid with a message, both answers kept. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: a one-tap card forwarded to someone else still says 'Mina, does this work for you?' without a 'Not Mina?'.
