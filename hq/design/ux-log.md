- 2026-12-27 08:11 UTC PRODUCT/W123: an organizer changes their mind on the form: days off and on, 24 hours, half hours, 390 + 1000 (screenshots read, local build):
  Leak: a day tapped off by mistake and on again came back with another day's hours, or empty if it was the only marked day.
  Fix: the day gets its own marked hours back. Guard: dayback.playwright.js (FAIL on old LIVE). Open: a reload between 'off' and 'on' still loses them.
- 2026-12-27 12:15 UTC DISTRIBUTION/W126: a visitor opens /meet/ and, sometimes, the time zone map, 390 + 1000 (screenshots read, local build):
  Leak: everyone downloaded the map's world outline (10% of the page) though most never open the map.
  Fix: it loads when the map opens; blocked or offline is covered. Guard: lazymap.playwright.js. Open: no path walked this time; next PRODUCT item = one not walked lately.
- 2026-12-27 13:14 UTC PRODUCT/W127: an organizer changes their own time zone on the form, with the map and by typing, 390 + 1000 (screenshots read, local build):
  Leak: every guest city passed on the map silently fell off the guest list, so the hours were chosen without them.
  Fix: the guest comes back with the next change; a message when the own zone equals a guest's. Guard: zonebrowse.playwright.js (FAIL on old LIVE). Open: a reload while the guest is off loses them.
- 2026-12-27 14:10 UTC QA/W128: an organizer picks the final time after a guest took their answer back, 390 + 1000 (screenshots read, local build):
  Leak: the open page kept counting that guest, and the final time was set on a yes that no longer existed.
  Fix: the list follows on return to the tab; the pick stops once and names the guest. Guard: withdrawn.playwright.js. Open: the organizer hears of it only on the poll page.
- 2026-12-27 17:12 UTC DISTRIBUTION/W130: an organizer pastes guests from an email's To line, a sheet or a list, 390 + 1000 (screenshots read, local build):
  Leak: 'Last, First' names split into two guests each, and a bare email address became the guest's name in the link.
  Fix: names only, turned the right way round. Guard: guestlist.playwright.js (FAIL on old LIVE). Open: 'Mina, Tom <…>' on one line is read as one person, 'Tom Mina'.
