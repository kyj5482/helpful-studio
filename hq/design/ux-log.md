- 2026-12-24 16:08 UTC GROWTH/W64: a guest's grid with 3, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: a marked time cut off or off the screen after 'Not Mina?' / 'Pick other times'; Save jumped back to the first day.
  Fix: marked time scrolled into view, place kept on redraw, hint counts days on both sides. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen (hint shows more days).
- 2026-12-24 17:10 UTC DISTRIBUTION/W65: organizer's hours grid with 10 days at 320/390/1000, light and dark; screenshots read.
  Leak: any setting change threw the grid back to day 1; a scrolled-away day showed above and between the hours.
  Fix: place kept by date, hour column opaque, hint counts both sides. Guard: orgdays.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen.
- 2026-12-24 18:12 UTC PRODUCT/W66: a guest coming back to a saved answer, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: 'Saved ✓' in the bar, but the saved time on a late day was off the screen.
  Fix: the grid opens at the saved time; nothing moves if one is already visible. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: with a fully scrolled strip the first column is cut on the left without a fade.
- 2026-12-24 19:07 UTC QA/W67: a guest's grid with 10 days scrolled sideways at 320/390/1000, light and dark; 390 and 1000 light screenshots read.
  Leak: the day at the left edge was cut hard ('AM' without its hour), only the right side faded.
  Fix: the cut day fades, no wider than its visible part; whole days stay clear. Guard: leftfade.playwright (FAIL pre-fix, PASS fix). Open: the right fade is a fixed 12%, so at 1000 it dims part of a day that is wholly visible.
