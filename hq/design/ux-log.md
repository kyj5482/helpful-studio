- 2026-12-24 11:06 UTC GROWTH/W60: 9 cities from the clock link to the final card at 320/1000, grid with 3/4/8 guests at 320/390/1000; screenshots read.
  Leak: with 4+ guests the cells named the first three cities only; the sleeping one was never named, so the color looked wrong.
  Fix: two least suited cities + 'N asleep' per cell. Guard: manyguests.playwright (FAIL pre-fix, PASS fix). Open: final card times wrap to two lines at 320 (readable).
- 2026-12-24 12:07 UTC DISTRIBUTION/W61: the copied invite email with 2 and 9 cities, rendered at 390/1000 (Chromium); 390 px, 9 cities screenshot read.
  Leak: 9 dates per option, no meeting length, 'See all' lost the guest's name, plain-text apps got a bare link.
  Fix: one line per date, length, name in every link, short text invitation. Guard: invitemail.playwright (FAIL pre-fix, PASS fix). Open: on a phone each city still wraps to its own line, with a dot at the end.
- 2026-12-24 13:14 UTC PRODUCT/W62: a guest's personal link opened again, forwarded, and on a shared browser, 390/1000; screenshots read.
  Leak: 'Nothing is saved' after a yes; Bob inherited Mina's times; Bob's Save deleted Mina's answer.
  Fix: '✓ Already saved' card, her times leave the grid with a message, both answers kept. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: a one-tap card forwarded to someone else still says 'Mina, does this work for you?' without a 'Not Mina?'.
- 2026-12-24 14:05 UTC QA/W63: a one-tap email card opened by someone else, 390/1000; screenshots read.
  Leak: no 'that is not me'; a name typed in the bar was ignored by 'Yes, save', which answered as Mina.
  Fix: 'Not Mina?' under the hint, focus goes to the empty name box, Yes uses the typed name. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: at 390 a third day column is cut, so a marked time there is only half visible after 'Not Mina?'.
