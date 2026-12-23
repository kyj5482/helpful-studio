- 2026-12-23 00:05 UTC QA/W25: organizer's guest list with 'Tmo' invited and 'Tom' answering at 390/1000; screenshots read.
  Leak: Tmo stayed 'still waiting' and Tom was not mentioned next to the list, so the organizer would remind someone who had answered.
  Fix: unlisted replies are named under the list; correct the name and the count is right. Guard: rename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 01:05 UTC GROWTH/W26: /meet/ poll and clock with simulated pre-2026 clock rules at 390/1000; screenshots read.
  Leak: a Vancouver guest saw the final time as 9:00 AM; it is 10:00 AM. Clock rows for Havana and Casablanca were 1 h off too.
  Fix: corrected in old browsers only, with a short note at the top when it is the visitor's own zone. Guard: oldrules.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 02:05 UTC DISTRIBUTION/W27: walked create → share → guest view on LIVE at 390/1000, then created polls with 2 hr, 1 hr 30 min and 'Every 30 min'; screenshots read.
  Leak: '9 AM–5 PM' offered a 2 hr meeting at 4 PM, an hour past what the organizer marked.
  Fix: only starts that leave room for the whole meeting; one line above 'Create poll' says so. Guard: fits.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 03:05 UTC PRODUCT/W29: walked create → share → guest answers → organizer returns → picks on LIVE at 390/1000; screenshots read.
  Leak: with a reply waiting, the organizer saw 'Your poll is ready — share it' first; 'Pick this time' was 1,413 px down on a phone.
  Fix: best times first, then 'Share it with more guests'; order changes only on load or tab return. Guard: orgback.playwright (FAIL pre-fix, PASS fix).
