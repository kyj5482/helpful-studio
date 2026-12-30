- 2026-12-30 02:00 UTC DISTRIBUTION/W180: city list /meet/time/ for a visitor whose city is missing, 390 + 1000 (screenshots read, local build):
  Leak: 33 cities, then guides and 164 pairs; nothing said what to do with another city.
  Fix: 'City not listed?' line + poll button, on the first phone screen (844 px high). Guard: titles.test.py.
- 2026-12-30 03:21 UTC PRODUCT/W181: city hub pages, reader who wants the best partner city, 390 + 1000 (screenshots read, local build):
  Leak: the page's own question had no answer (a count, no names), best cities low in the table, no word on the other date, nothing for a city not listed.
  Fix: cities named with hours, most shared hours first, date note, link into the poll. Guard: windows.test.py, titles.test.py.
- 2026-12-30 04:09 UTC QA/H3: Host Kit with all five tools, 390 + 1000, normal + high contrast, keyboard only (screenshots read, local build):
  Leak: the cleaner's text said 'today' for a later date; focus jumped to the page top; chosen rental not visible in high contrast; old tab showed past cleanings.
  Fix: H3 in BUILD-NOTES. Guard: host, contrast and a11y.playwright.js.
- 2026-12-30 H4 /host/: a checklist could only be copied; now one tap prints one rental on one page with empty boxes (390 + 1000 + PDF read, local).
- 2026-12-30 W182 /blog/: 23 guides in one run, regions between etiquette and clock changes; 5 phone screens, no way to jump, no poll button (390 light + dark, 1000 light read, local).
  Fix: 4 headed groups, jump links, 'Make a free meeting poll' on the first screen, dark colours like the guides.
  Guard: titles.test.py; a11y and contrast.playwright.js now open /blog/.
