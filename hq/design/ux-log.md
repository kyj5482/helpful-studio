- 2026-12-29 06:17 UTC GROWTH/W165: from a Seoul city page to the Korean calculator, 390 + 1000 (screenshots read, local build):
  Leak: no way there from the pages about Seoul, and the calculator always opened on LA.
  Fix: a link in Related that opens it on the page's city. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 07:16 UTC DISTRIBUTION/W166: a Korean living in New York opens the Korean calculator, then the poll, 390 + 1000 (screenshots read, local build):
  Leak: it opened on LA, and after picking London the poll form said 'your time zone: Seoul', without New York.
  Fix: own city first, own zone as organizer. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 08:20 UTC PRODUCT/W167: pick a day in a converter, then make a poll, 390 + 1000 (screenshots read, local build):
  Leak: the picked day was dropped; the form showed the next 5 weekdays.
  Fix: that day is picked in the calendar, by the organizer's date. Guard: dayalong.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 09:14 UTC QA/W168: Monday 9 AM in Seoul against LA, 390 + 1000 (screenshots read, local build):
  Leak: LA was on Sunday 4 PM and the page said it was working hours there.
  Fix: the line names the Saturday or Sunday, on either side; table note + FAQ say it too. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
