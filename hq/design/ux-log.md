- 2026-12-25 13:15 UTC PRODUCT/W82: guest and organizer read the poll through the browser's translate (simulated, mock API), 390/1000; 3 screenshots read.
  Leak: names and the poll title were open to translation ('Will', 'Grace', 'Budget Review'); answering, picking and deleting worked.
  Fix: names and titles carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: names typed in the world clock are not marked; Google's own translate not tried.
- 2026-12-25 14:05 UTC QA/W83: a team clock with names read through the browser's translate (simulated), 390/1000; clock-change card screenshots read.
  Leak: names in the list and in the clock-change card were open to translation.
  Fix: names carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: Google's own translate not tried.
- 2026-12-25 16:09 UTC GROWTH slot/W84: a guest answers a poll on the night the clocks go back (mock API, 7 zones), 390/1000; 3 screenshots read.
  Leak: two buttons read '1:00 AM', and the one-tap card named only the zone at the start.
  Fix: only those starts carry EDT/EST (or the UTC offset). Guard: twicehour.playwright (FAIL pre-fix, PASS fix). Open: the world clock's converter on that night not walked.
- 2026-12-25 17:10 UTC DISTRIBUTION slot/W85: someone converts 1:30 or 2:30 AM on a clock-change night in the world clock (5 zones that change + India), 390/1000; 3 screenshots read.
  Leak: a doubled hour was shown as one of the two at random by zone; a skipped hour moved forward in New York, back in Berlin; no word about either.
  Fix: a note under Convert; both times as buttons, or 'does not exist … Showing 3:30 AM instead'. Guard: convnight.playwright (FAIL pre-fix, PASS fix). Open: none known.
