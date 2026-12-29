- 2026-12-29 11:16 UTC GROWTH/W169: LA and Seoul, New York and Manila pages, 390 + 1000 (screenshots read, local build):
  Leak: 'the next day in Seoul' without saying that LA's Friday is then Saturday there.
  Fix: a short 'Days' line above the button, which stays on the first phone screen. Guard: windows.test.py (42 checks FAIL on old LIVE).
- 2026-12-29 12:13 UTC DISTRIBUTION/W170: Americas-Asia guide, 390 + 1000 (screenshots read, local build):
  Leak: 'next day in Asia' without saying that a Friday evening is then Saturday there.
  Fix: weekdays in the short answer, a rule and an FAQ. Guard: guidetext.test.py (3 checks FAIL on the old guide).
- 2026-12-29 13:15 UTC PRODUCT/W171: 3-hour meeting past midnight, final card, 390 + 1000 (screenshots read, local build):
  Leak: only the start in each city; everybody had to work out the end.
  Fix: '11:00 PM–2:00 AM GMT' on the card, in the chat and calendar text. Guard: finalend.playwright.js (FAILS on old LIVE).
- 2026-12-29 14:20 UTC QA/W172: 3-hour meeting from 8 PM, vote page 390 + 1000, final card 390 (screenshots read, local build):
  Leak: no night mark, because only the start was judged; the best-times list hid the end.
  Fix: mark + 'runs into your night', end times in the list, times without a night first. Guard: longnight.playwright.js (FAILS on old LIVE).
- 2026-12-29 18:17 UTC PRODUCT/W175: New York with Tokyo, 3-hour meeting, the form, 390 + 1000 (screenshots read, local build):
  Leak: our pre-selected 6 AM is a green 8 PM in Tokyo, but the meeting ends there at 11 PM; nothing said so.
  Fix: a note names the city, one tap unmarks those hours. Guard: longpick.playwright.js (FAILS on old LIVE).
- 2026-12-29 22:15 UTC DISTRIBUTION/W178: a guest votes on a 3-hour (390) and a 90-minute (1000) meeting (screenshots read, local build):
  Leak: hourly buttons look like one-hour slots; nothing said a yes to 4 PM means free until 7 PM.
  Fix: one line above the times names length and end, screen readers hear the end. Guard: startnote.playwright.js (FAILS on old LIVE).
