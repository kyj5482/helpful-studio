- 2026-12-24 18:12 UTC PRODUCT/W66: a guest coming back to a saved answer, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: 'Saved ✓' in the bar, but the saved time on a late day was off the screen.
  Fix: the grid opens at the saved time; nothing moves if one is already visible. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: with a fully scrolled strip the first column is cut on the left without a fade.
- 2026-12-24 19:07 UTC QA/W67: a guest's grid with 10 days scrolled sideways at 320/390/1000, light and dark; 390 and 1000 light screenshots read.
  Leak: the day at the left edge was cut hard ('AM' without its hour), only the right side faded.
  Fix: the cut day fades, no wider than its visible part; whole days stay clear. Guard: leftfade.playwright (FAIL pre-fix, PASS fix). Open: the right fade is a fixed 12%, so at 1000 it dims part of a day that is wholly visible.
- 2026-12-24 21:07 UTC GROWTH/W68: guest strip (10 days) and organizer grid (7+ days) at 320/390/1000; screenshots 390 light and 1000 light/dark read.
  Leak: a fixed-width fade on the right dimmed part of a day that was wholly visible.
  Fix: the fade starts at the cut day, max 12%. Guard: rightfade.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-24 22:10 UTC DISTRIBUTION/W69: organizer leaves the half-filled form and comes back to a reloaded tab, 390/1000; screenshots read.
  Leak: cities, name, length, days and hours were all gone, without a word.
  Fix: the form comes back in this tab, with a note and 'Start over'. Guard: draft.playwright (FAIL pre-fix, PASS fix). Leftover: a guest's unsaved times and typed name are still lost on a reload.
