- 2026-12-25 12:13 UTC DISTRIBUTION slot/W81: a guest returns to an open poll tab after the final time was set, others replied, their own answer changed elsewhere, or the poll was deleted (mock API), 390/1000; 2 screenshots read.
  Leak: the tab kept asking for times on a closed or deleted poll, with old counts, until Save or reload.
  Fix: the poll is read again on return; unsaved picks stay, and the guest is told if they were not added. Guard: guestback.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 13:15 UTC PRODUCT/W82: guest and organizer read the poll through the browser's translate (simulated, mock API), 390/1000; 3 screenshots read.
  Leak: names and the poll title were open to translation ('Will', 'Grace', 'Budget Review'); answering, picking and deleting worked.
  Fix: names and titles carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: names typed in the world clock are not marked; Google's own translate not tried.
- 2026-12-25 14:05 UTC QA/W83: a team clock with names read through the browser's translate (simulated), 390/1000; clock-change card screenshots read.
  Leak: names in the list and in the clock-change card were open to translation.
  Fix: names carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: Google's own translate not tried.
- 2026-12-25 16:09 UTC GROWTH slot/W84: a guest answers a poll on the night the clocks go back (mock API, 7 zones), 390/1000; 3 screenshots read.
  Leak: two buttons read '1:00 AM', and the one-tap card named only the zone at the start.
  Fix: only those starts carry EDT/EST (or the UTC offset). Guard: twicehour.playwright (FAIL pre-fix, PASS fix). Open: the world clock's converter on that night not walked.
