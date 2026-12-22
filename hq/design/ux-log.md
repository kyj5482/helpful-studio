- 2026-12-22 09:05 UTC QA: days step with Seoul / Tokyo + Seoul + Toronto guests at 390/1000, screenshots read.
  Leak: 'Next week' over Korea's Lunar New Year or any 2027 holiday after February gave no warning; a day off in two countries could name only one.
  Fix: 2027 holiday table incl. Korea, one label with every affected guest city; Skip still removes them in one tap. Guard: holiday.playwright + holiday-dates (FAIL pre-fix, PASS fix).
- 2026-12-22 11:05 UTC GROWTH/W15: typed 50 big cities into both pickers at 390/1000, screenshots read.
  Leak: Calgary, Barcelona, Osaka, Busan… not findable; the clock answered a failed or duplicate search with nothing.
  Fix: shared 217-city list, typed name kept, plain-words message. Guard: guests + converter playwright, cities.test.py (FAIL pre-fix, PASS fix).
- 2026-12-22 12:00 UTC DISTRIBUTION/W16: clock with Calgary, Barcelona, Tel Aviv → both poll links → /meet/ at 390/1000, screenshots read.
  Leak: the poll page greeted the visitor with 'Edmonton + Madrid + Jerusalem', cities they never typed.
  Fix: names travel in the link, only names on our list accepted. Guard: converter.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 13:05 UTC PRODUCT/W17: opened a poll a day late as guest, email guest and organizer; 390/1000 screenshots read.
  Leak: yesterday's times looked like any other and led 'Best times' with a 'Pick this time' button.
  Fix: only coming times, a line saying how many are hidden, plain words when all are gone. Guard: past.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 14:03 UTC QA/W17 server side: real API poll whose first time passed during the test, guest saves again; 390/1000 screenshots read.
  Leak: re-saving silently wiped the guest's earlier yes for the passed time; the API took a final time in the past.
  Fix: passed answers frozen as stored, past final time refused in plain words. Guard: worker.test.mjs (FAIL pre-fix, PASS fix).
