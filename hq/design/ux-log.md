- 2026-12-27 06:18 UTC GROWTH/W121: an organizer types a guest's city the way people write it, 390 + 1000 (screenshots read, local build):
  Leak: 'Paris, France', 'Boston, MA', 'Washington DC', 'Brooklyn' = 'No city found' in step 1.
  Fix: city + country/state understood, 137 more cities, same names show both places. Guard: search.playwright.js (FAIL on old LIVE). Open: 'Berlin, DE' (DE = Delaware), some smaller cities.
- 2026-12-27 07:12 UTC DISTRIBUTION/W122: an organizer types a guest's city with a country code, 390 + 1000 (screenshots read, local build):
  Leak: 'Berlin, DE', 'Tokyo, JP', 'Seoul, KR' = 'No city found' in step 1 (DE was only Delaware).
  Fix: the code means the state or the country, whichever has the city. Guard: search.playwright.js (FAIL on old LIVE). Open: codes of some small territories on the poll page.
- 2026-12-27 08:11 UTC PRODUCT/W123: an organizer changes their mind on the form: days off and on, 24 hours, half hours, 390 + 1000 (screenshots read, local build):
  Leak: a day tapped off by mistake and on again came back with another day's hours, or empty if it was the only marked day.
  Fix: the day gets its own marked hours back. Guard: dayback.playwright.js (FAIL on old LIVE). Open: a reload between 'off' and 'on' still loses them.
- 2026-12-27 12:15 UTC DISTRIBUTION/W126: a visitor opens /meet/ and, sometimes, the time zone map, 390 + 1000 (screenshots read, local build):
  Leak: everyone downloaded the map's world outline (10% of the page) though most never open the map.
  Fix: it loads when the map opens; blocked or offline is covered. Guard: lazymap.playwright.js. Open: no path walked this time; next PRODUCT item = one not walked lately.
- 2026-12-27 13:14 UTC PRODUCT/W127: an organizer changes their own time zone on the form, with the map and by typing, 390 + 1000 (screenshots read, local build):
  Leak: every guest city passed on the map silently fell off the guest list, so the hours were chosen without them.
  Fix: the guest comes back with the next change; a message when the own zone equals a guest's. Guard: zonebrowse.playwright.js (FAIL on old LIVE). Open: a reload while the guest is off loses them.
