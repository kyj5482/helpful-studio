- 12-15 13:55 UTC QA: organizer with an Auckland guest picking 'Next week' on 12-29 gets Jan 4–8 — Mon Jan 4 2027 is NZ's Mondayised 'Day after New Year's Day', silently a poll option.
  Fix: nzDays(y) (Jan 2 Mon–Thu itself; Fri/Sat → Mon Jan 4; Sun-Jan-1 → Tue Jan 3) only when Pacific/Auckland is a guest; label 'Jan 4 (day off in Auckland)'.
  Guard: holiday.playwright.js 7 cases (+Auckland 12-29, +London 12-29 no note) local PASS 390/1000, no overflow.
- 12-15 15:25 UTC PRODUCT: organizer on Dec 29 tapping 'Next week (Mon–Fri)' got Jan 4–8 picked, but the calendar stayed on December with 0 days marked (only the summary line showed them) — looked like nothing happened; same for 'Next 5 weekdays' on Dec 30 (1 of 5 visible).
  Fix: calendar.show() — quick-pick chips jump the calendar to the month holding most picked days (tie → earlier); Clear keeps the month.
  Guard: holiday.playwright.js +3 cases (12-29/12-30 → January 2027 with 5/4 marked; 12-15 stays December) — FAIL on pre-fix LIVE, PASS local; 390px calendar shot read.
- 12-15 16:25 UTC QA: holiday 'day off' rules (UK/IE/AU weekend substitutes, NZ Jan 2 Mondayised) were verified only for this season's dates by clicking.
  Fix: none needed — rules match published UK/NZ dates 2021–2028 (e.g. 2027 Dec 27+28, 2028 Jan 3; NZ 2023 Jan 3, 2028 Jan 4).
  Guard: meet/holiday-dates.test.js (pulls functions from app.js; mutation caught) in qa-all → 26 tests.
- 12-15 18:15 UTC PRODUCT (first-user pass, LIVE 390 dark, no guests): card 4 button said '✨ Select what suits everyone (9a–5p)' with no guests added and 9a–5p already pre-selected → tapping it did nothing and 'everyone' meant only the organizer.
  Fix: autoLabel() with 0 guests → '↺ Reset to 9a–5p' + toast 'Reset to 9a–5p in your time zone. Add guest cities above to shade their hours.'; with guests unchanged.
  Guard: touch.playwright.js +2 checks (no-guest label honest; relabels to 'everyone' after + London) — FAIL on pre-fix LIVE, PASS local; local qa-all 24/24 PASS.
