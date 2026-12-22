- 2026-12-22 04:05 UTC QA: guest saves after the organizer set the final time (open grid + one-tap email card), 390/1000 screenshots read.
  Leak: Save flashed 'This poll is closed' and left a dead grid; the guest never saw the chosen time.
  Fix: final card opens with 'your answer was not added' + calendar buttons. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 07:00 UTC DISTRIBUTION: world clock as an India visitor, 390, screenshot read (10 cities, no overflow).
  Leak: guide on half-hour zones links to the clock, but Nepal/Iran/Adelaide gave no result; own city showed as 'Calcutta' and 'India' could be added a second time.
  Fix: 9 cities added, old zone names mapped (same map as the poll page). Guard: converter.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 08:02 UTC PRODUCT: organizer page left open while a guest answers, then 'Pick this time'; 390/1000 screenshots read, real API too.
  Leak: the time was set from old answers; a guest who had just said no was missing from 'Can't make it', and a time set on another device was replaced.
  Fix: re-read first; a new 'can't' stops the pick with a named notice above the list, second tap sets it; tab return refreshes. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 09:05 UTC QA: days step with Seoul / Tokyo + Seoul + Toronto guests at 390/1000, screenshots read.
  Leak: 'Next week' over Korea's Lunar New Year or any 2027 holiday after February gave no warning; a day off in two countries could name only one.
  Fix: 2027 holiday table incl. Korea, one label with every affected guest city; Skip still removes them in one tap. Guard: holiday.playwright + holiday-dates (FAIL pre-fix, PASS fix).
- 2026-12-22 11:05 UTC GROWTH/W15: typed 50 big cities into both pickers at 390/1000, screenshots read.
  Leak: Calgary, Barcelona, Osaka, Busan… not findable; the clock answered a failed or duplicate search with nothing.
  Fix: shared 217-city list, typed name kept, plain-words message. Guard: guests + converter playwright, cities.test.py (FAIL pre-fix, PASS fix).
