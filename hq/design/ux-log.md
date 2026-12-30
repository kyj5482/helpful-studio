- 2026-12-30 W182 /blog/: 23 guides in one run, regions between etiquette and clock changes; 5 phone screens, no way to jump, no poll button (390 light + dark, 1000 light read, local).
  Fix: 4 headed groups, jump links, 'Make a free meeting poll' on the first screen, dark colours like the guides.
  Guard: titles.test.py; a11y and contrast.playwright.js now open /blog/.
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
