- 2026-12-29 07:16 UTC DISTRIBUTION/W166: a Korean living in New York opens the Korean calculator, then the poll, 390 + 1000 (screenshots read, local build):
  Leak: it opened on LA, and after picking London the poll form said 'your time zone: Seoul', without New York.
  Fix: own city first, own zone as organizer. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 08:20 UTC PRODUCT/W167: pick a day in a converter, then make a poll, 390 + 1000 (screenshots read, local build):
  Leak: the picked day was dropped; the form showed the next 5 weekdays.
  Fix: that day is picked in the calendar, by the organizer's date. Guard: dayalong.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 09:14 UTC QA/W168: Monday 9 AM in Seoul against LA, 390 + 1000 (screenshots read, local build):
  Leak: LA was on Sunday 4 PM and the page said it was working hours there.
  Fix: the line names the Saturday or Sunday, on either side; table note + FAQ say it too. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 11:16 UTC GROWTH/W169: LA and Seoul, New York and Manila pages, 390 + 1000 (screenshots read, local build):
  Leak: 'the next day in Seoul' without saying that LA's Friday is then Saturday there.
  Fix: a short 'Days' line above the button, which stays on the first phone screen. Guard: windows.test.py (42 checks FAIL on old LIVE).
