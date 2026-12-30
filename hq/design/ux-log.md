- 2026-12-30 08:15 UTC PRODUCT/W183: a guest asks 'who sees my answer?', vote page + privacy page, 390 light + dark, 1000 light (screenshots read, local; clicked LIVE):
  Leak: nothing on the vote page; the privacy page named only the organizer although everyone with the link sees names, answers and zones; 7 phone screens, kept data under 'What we do not do'.
  Fix: one line + link beside the poll, corrected texts, 'In short', jump links. Guard: thirdparty.test.py, quickvote.playwright.js.
- 2026-12-30 09:15 UTC QA/W184: note box page /feedback/, 390 light + dark, 1000 dark (screenshots read, local build):
  Leak: white on dark devices; the hint promised names are removed (they are not, and notes are public); host, clock-change and Korean notes lost their page.
  Fix: dark colours, honest hint, fitting example per page. Guard: note.playwright.js, worker.test.mjs.
- 2026-12-30 11:10 UTC GROWTH/W185: a visitor on an address that does not exist, 390 light + 1000 dark (screenshots read, local files):
  Leak: asked for Bangkok and Warsaw, got a bare Overlap link; 3 links, no guides or home; capitals and glued punctuation = dead end.
  Fix: poll with both cities filled in, the two city pages, repaired addresses, 6 links. Guard: notfound.playwright.js, titles.test.py.
- 2026-12-30 12:09 UTC DISTRIBUTION/W186: home page as a first visitor, 390 light + dark, 1000 dark (LIVE screenshots, dark ones read):
  Leak: the Korean card broke a word in two (바 / 꿔); no other fault found; views of the guide list and the 404 page left no trace.
  Fix: Korean text breaks between words; both pages counted by kind. Guard: beacon + notfound.playwright.js, worker.test.mjs (the line break has no guard).
- 2026-12-30 13:20 UTC PRODUCT/W187: organizer with a final time, wants to send it, 390 + 1000 (local screenshots read):
  Leak: the calendar entry and 'Copy times for chat' said when but not where; the page did not say that the link was missing.
  Fix: optional 'Call link or place' above the buttons, kept in this browser, never in the poll. Guard: where.playwright.js.
- 2026-12-30 14:20 UTC QA/W188: guest opens the final time, dark 390 + 1000, and on paper (local screenshots read):
  Leak: 'night for you', the one warning on the card, was hard to read in dark mode (3.5:1).
  Fix: lighter red in dark mode; print look of the calendar button; name for the email HTML box. Guard: a11y + contrast + print.
