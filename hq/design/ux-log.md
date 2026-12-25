- 2026-12-25 02:09 UTC DISTRIBUTION/W73: visitor sends a note on /feedback/ on a slow, stalled or missing network (mock API), 390/1000; screenshots read.
  Leak: words typed during 'Sending…' were wiped; a stalled server left a dead button; offline said 'Failed to fetch'.
  Fix: the words stay and it says they are not sent; after 20 s the button is back with the reason. Guard: slownote.playwright (FAIL pre-fix, PASS fix). Open: an unsent note is lost on a reload.
- 2026-12-25 03:34 UTC PRODUCT/W74: visitor types a note on /feedback/ and the page reloads before, during or after sending (mock API), 390/1000; screenshots read.
  Leak: the text was gone after a reload, also after 'Could not reach the server. Your note is still here'.
  Fix: kept in this tab until sent or erased, and the page says so. Guard: notedraft.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 04:11 UTC QA/W75: guest opens a poll link that a chat or mail app glued text to ('.', ')', '에서'), 390/1000, mock API; screenshots read.
  Leak: the empty 'make a poll' form appeared instead of the poll; one-tap time and organizer key broke the same way.
  Fix: the id is read and the rest dropped; a link with no id says 'Poll not found'. Guard: gluedlink.playwright (FAIL pre-fix, PASS fix). Open: '?as=Mina.' keeps the dot in the name box.
- 2026-12-25 08:06 UTC PRODUCT/W78: visitor goes Back or opens another poll while one is loading, being created or deleted (slow mock API), 390/1000; screenshots read.
  Leak: the late answer replaced the page they were on (a poll and its Save bar over the empty form) or pulled them to another address; '?as=Mina.' put 'Mina.' in the name box.
  Fix: only the page in the address is drawn; a poll created late is announced, not opened; our links write a name's own dot as %2E. Guard: leave.playwright (FAIL pre-fix, PASS fix). No leftover known.
