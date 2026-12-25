- 2026-12-24 22:10 UTC DISTRIBUTION/W69: organizer leaves the half-filled form and comes back to a reloaded tab, 390/1000; screenshots read.
  Leak: cities, name, length, days and hours were all gone, without a word.
  Fix: the form comes back in this tab, with a note and 'Start over'. Guard: draft.playwright (FAIL pre-fix, PASS fix). Leftover: a guest's unsaved times and typed name are still lost on a reload.
- 2026-12-24 23:10 UTC PRODUCT/W70: guest picks times, leaves without saving and comes back to a reloaded tab, 390/1000, also by personal, forwarded and one-tap links; screenshots read.
  Leak: the typed name and the picked times were gone, without a word.
  Fix: both come back in this tab, with a note and 'Start over'; a newer saved answer wins. Guard: guestdraft.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 00:05 UTC QA/W71: slow and stalled network (mock API) for create and guest save at 390/1000; screenshots read.
  Leak: a time tapped during 'Saving…' looked saved but was not sent; a stalled server left 'Creating…'/'Saving…' on a dead button.
  Fix: 'Saved ✓' only for what was sent; after 20 s the button comes back with the reason. Guard: slowsave.playwright (FAIL pre-fix, PASS fix). Open: finalize and delete share the 20 s limit but were not walked.
- 2026-12-25 01:08 UTC GROWTH/W72: organizer on a slow or stalled network (mock API): final time and delete at 390/1000; screenshots read.
  Leak: no sign of work; a second pick replaced the first; after a lost reply a retry said 'already set' / 'deleted in another tab'.
  Fix: 'Setting…' / 'Deleting…', one request at a time, a retry ends as a success. Guard: slowfinal.playwright (FAIL pre-fix, PASS fix). No leftover known.
