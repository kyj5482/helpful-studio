- 2026-12-25 00:05 UTC QA/W71: slow and stalled network (mock API) for create and guest save at 390/1000; screenshots read.
  Leak: a time tapped during 'Saving…' looked saved but was not sent; a stalled server left 'Creating…'/'Saving…' on a dead button.
  Fix: 'Saved ✓' only for what was sent; after 20 s the button comes back with the reason. Guard: slowsave.playwright (FAIL pre-fix, PASS fix). Open: finalize and delete share the 20 s limit but were not walked.
- 2026-12-25 01:08 UTC GROWTH/W72: organizer on a slow or stalled network (mock API): final time and delete at 390/1000; screenshots read.
  Leak: no sign of work; a second pick replaced the first; after a lost reply a retry said 'already set' / 'deleted in another tab'.
  Fix: 'Setting…' / 'Deleting…', one request at a time, a retry ends as a success. Guard: slowfinal.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 02:09 UTC DISTRIBUTION/W73: visitor sends a note on /feedback/ on a slow, stalled or missing network (mock API), 390/1000; screenshots read.
  Leak: words typed during 'Sending…' were wiped; a stalled server left a dead button; offline said 'Failed to fetch'.
  Fix: the words stay and it says they are not sent; after 20 s the button is back with the reason. Guard: slownote.playwright (FAIL pre-fix, PASS fix). Open: an unsent note is lost on a reload.
- 2026-12-25 03:34 UTC PRODUCT/W74: visitor types a note on /feedback/ and the page reloads before, during or after sending (mock API), 390/1000; screenshots read.
  Leak: the text was gone after a reload, also after 'Could not reach the server. Your note is still here'.
  Fix: kept in this tab until sent or erased, and the page says so. Guard: notedraft.playwright (FAIL pre-fix, PASS fix). No leftover known.
