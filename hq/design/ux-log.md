- 2026-12-22 22:05 UTC DISTRIBUTION/W23: walked create → share → guest on LIVE at 390/1000, then the share card with copying missing, refused and blocked; screenshots read.
  Leak: the main button did nothing or claimed 'Copied ✓' with nothing copied; the email showed only the first 2 of 5 days.
  Fix: copy falls back, else shows the link selected; email times spread over the days. Guard: copy.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 23:05 UTC PRODUCT/W24: saved as 'Tmo', corrected to 'Tom', then a second person and a taken name on the same device at 390/1000; screenshots read.
  Leak: one person counted twice, so 'everyone (2)' was wrong; the email link brought the typo back.
  Fix: 'Fix my name' keeps one answer, 'Someone else? Add them too' keeps both. Guard: rename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 00:05 UTC QA/W25: organizer's guest list with 'Tmo' invited and 'Tom' answering at 390/1000; screenshots read.
  Leak: Tmo stayed 'still waiting' and Tom was not mentioned next to the list, so the organizer would remind someone who had answered.
  Fix: unlisted replies are named under the list; correct the name and the count is right. Guard: rename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 01:05 UTC GROWTH/W26: /meet/ poll and clock with simulated pre-2026 clock rules at 390/1000; screenshots read.
  Leak: a Vancouver guest saw the final time as 9:00 AM; it is 10:00 AM. Clock rows for Havana and Casablanca were 1 h off too.
  Fix: corrected in old browsers only, with a short note at the top when it is the visitor's own zone. Guard: oldrules.playwright (FAIL pre-fix, PASS fix).
