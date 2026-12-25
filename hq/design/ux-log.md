- 2026-12-25 04:11 UTC QA/W75: guest opens a poll link that a chat or mail app glued text to ('.', ')', '에서'), 390/1000, mock API; screenshots read.
  Leak: the empty 'make a poll' form appeared instead of the poll; one-tap time and organizer key broke the same way.
  Fix: the id is read and the rest dropped; a link with no id says 'Poll not found'. Guard: gluedlink.playwright (FAIL pre-fix, PASS fix). Open: '?as=Mina.' keeps the dot in the name box.
- 2026-12-25 08:06 UTC PRODUCT/W78: visitor goes Back or opens another poll while one is loading, being created or deleted (slow mock API), 390/1000; screenshots read.
  Leak: the late answer replaced the page they were on (a poll and its Save bar over the empty form) or pulled them to another address; '?as=Mina.' put 'Mina.' in the name box.
  Fix: only the page in the address is drawn; a poll created late is announced, not opened; our links write a name's own dot as %2E. Guard: leave.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 09:15 UTC QA/W79: guest answers, or an organizer finishes the form, in a tab left open for hours or overnight (mock API), 390/1000; screenshots read.
  Leak: a pick that had passed was sent, dropped by the server and shown as 'Saved ✓'; the organizer read 'none work'. The form still offered hours that were over.
  Fix: passed times leave the page on return and on Save, and the guest is told. Guard: lapsed.playwright (FAIL pre-fix, PASS fix). Open: a guest's tab does not learn on return that a final time was set (only on Save or reload).
- 2026-12-25 12:13 UTC DISTRIBUTION slot/W81: a guest returns to an open poll tab after the final time was set, others replied, their own answer changed elsewhere, or the poll was deleted (mock API), 390/1000; 2 screenshots read.
  Leak: the tab kept asking for times on a closed or deleted poll, with old counts, until Save or reload.
  Fix: the poll is read again on return; unsaved picks stay, and the guest is told if they were not added. Guard: guestback.playwright (FAIL pre-fix, PASS fix). Open: none known.
