- 2026-12-25 09:15 UTC QA/W79: guest answers, or an organizer finishes the form, in a tab left open for hours or overnight (mock API), 390/1000; screenshots read.
  Leak: a pick that had passed was sent, dropped by the server and shown as 'Saved ✓'; the organizer read 'none work'. The form still offered hours that were over.
  Fix: passed times leave the page on return and on Save, and the guest is told. Guard: lapsed.playwright (FAIL pre-fix, PASS fix). Open: a guest's tab does not learn on return that a final time was set (only on Save or reload).
- 2026-12-25 12:13 UTC DISTRIBUTION slot/W81: a guest returns to an open poll tab after the final time was set, others replied, their own answer changed elsewhere, or the poll was deleted (mock API), 390/1000; 2 screenshots read.
  Leak: the tab kept asking for times on a closed or deleted poll, with old counts, until Save or reload.
  Fix: the poll is read again on return; unsaved picks stay, and the guest is told if they were not added. Guard: guestback.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 13:15 UTC PRODUCT/W82: guest and organizer read the poll through the browser's translate (simulated, mock API), 390/1000; 3 screenshots read.
  Leak: names and the poll title were open to translation ('Will', 'Grace', 'Budget Review'); answering, picking and deleting worked.
  Fix: names and titles carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: names typed in the world clock are not marked; Google's own translate not tried.
- 2026-12-25 14:05 UTC QA/W83: a team clock with names read through the browser's translate (simulated), 390/1000; clock-change card screenshots read.
  Leak: names in the list and in the clock-change card were open to translation.
  Fix: names carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: Google's own translate not tried.
