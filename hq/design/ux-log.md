- 2026-12-24 13:14 UTC PRODUCT/W62: a guest's personal link opened again, forwarded, and on a shared browser, 390/1000; screenshots read.
  Leak: 'Nothing is saved' after a yes; Bob inherited Mina's times; Bob's Save deleted Mina's answer.
  Fix: '✓ Already saved' card, her times leave the grid with a message, both answers kept. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: a one-tap card forwarded to someone else still says 'Mina, does this work for you?' without a 'Not Mina?'.
- 2026-12-24 14:05 UTC QA/W63: a one-tap email card opened by someone else, 390/1000; screenshots read.
  Leak: no 'that is not me'; a name typed in the bar was ignored by 'Yes, save', which answered as Mina.
  Fix: 'Not Mina?' under the hint, focus goes to the empty name box, Yes uses the typed name. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: at 390 a third day column is cut, so a marked time there is only half visible after 'Not Mina?'.
- 2026-12-24 16:08 UTC GROWTH/W64: a guest's grid with 3, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: a marked time cut off or off the screen after 'Not Mina?' / 'Pick other times'; Save jumped back to the first day.
  Fix: marked time scrolled into view, place kept on redraw, hint counts days on both sides. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen (hint shows more days).
- 2026-12-24 17:10 UTC DISTRIBUTION/W65: organizer's hours grid with 10 days at 320/390/1000, light and dark; screenshots read.
  Leak: any setting change threw the grid back to day 1; a scrolled-away day showed above and between the hours.
  Fix: place kept by date, hour column opaque, hint counts both sides. Guard: orgdays.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen.
