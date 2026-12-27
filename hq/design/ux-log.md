- 2026-12-27 03:10 UTC PRODUCT/W118: an organizer plans a dinner with people in the same city, no guest city added, 390 + 1000 (screenshots read, local build):
  Leak: the final card announced it in New York, London, Kolkata and Tokyo time; the email did the same with London and UTC.
  Fix: only cities someone is in; 'All in your time zone? Skip this step.' Guard: samezone.playwright.js (FAIL on old LIVE). Open: guests in one zone still read a page that talks about time zones.
- 2026-12-27 04:11 UTC QA/W119: a guest pastes a name with a hidden character, an organizer pastes a guest list from a chat, 390 + 1000 (screenshots read, local build):
  Leak: a second 'Mina' that looks the same, blank guests, and 'not replied' next to someone who had.
  Fix: hidden characters are dropped in the page and the API. Guard: hiddenchars.playwright.js (FAIL on old LIVE). Open: look-alike letters from another alphabet.
- 2026-12-27 06:18 UTC GROWTH/W121: an organizer types a guest's city the way people write it, 390 + 1000 (screenshots read, local build):
  Leak: 'Paris, France', 'Boston, MA', 'Washington DC', 'Brooklyn' = 'No city found' in step 1.
  Fix: city + country/state understood, 137 more cities, same names show both places. Guard: search.playwright.js (FAIL on old LIVE). Open: 'Berlin, DE' (DE = Delaware), some smaller cities.
- 2026-12-27 07:12 UTC DISTRIBUTION/W122: an organizer types a guest's city with a country code, 390 + 1000 (screenshots read, local build):
  Leak: 'Berlin, DE', 'Tokyo, JP', 'Seoul, KR' = 'No city found' in step 1 (DE was only Delaware).
  Fix: the code means the state or the country, whichever has the city. Guard: search.playwright.js (FAIL on old LIVE). Open: codes of some small territories on the poll page.
- 2026-12-27 08:11 UTC PRODUCT/W123: an organizer changes their mind on the form: days off and on, 24 hours, half hours, 390 + 1000 (screenshots read, local build):
  Leak: a day tapped off by mistake and on again came back with another day's hours, or empty if it was the only marked day.
  Fix: the day gets its own marked hours back. Guard: dayback.playwright.js (FAIL on old LIVE). Open: a reload between 'off' and 'on' still loses them.
