- 12-15 07:55 UTC PRODUCT: LIVE organizer 'slow path' 390/1000 read — typing 'sao' + Enter added Sao Tome (pop. 0.2 M) not Sao Paulo: zsearch broke ties alphabetically by zone id (Africa/ < America/); 'xyzq' showed nothing at all; 'utc+3' (offered by our own hint) found nothing.
  Fix: ties ranked by ZPOP (shared with zone map bands); 'No city found — try a big nearby city or a zone like CET, IST, UTC+3' row; UTC±N / GMT±N / 'UTC -5' match the zone's current offset.
  Guard: guests.playwright.js +5 cases ×2 widths (LIVE pre-fix FAIL). Idea (not shipped, freeze): 'Next week' preset includes Dec 25 — a holiday note could help.
- 12-15 10:25 UTC PRODUCT: organizer days card — today (Tue 12-15) 'Next week (Mon–Fri)' selects Dec 21–25 with no word about Christmas; 'Next 5 weekdays' on 12-22 hits Dec 25 too, and 12-22's 'Next week' hits Jan 1 → poll offers a day most guests are off.
  Fix: .holn note under the day summary when picked days include Dec 25 / Dec 26 / Jan 1 ('🎄 Dec 25 is a holiday for many guests.' + 'Skip it' link-button, one tap removes them, grid re-fills). Narrow list on purpose (Dec 24/31 = half days → no nagging).
  Guard: meet/holiday.playwright.js (faked clock 12-15 / 12-22 / 2027-02-10, 390+1000, skip → day count −N, note hidden) in qa-all.
- 12-15 10:55 UTC GROWTH: content gap — product now flags Dec 25/26/Jan 1, but no guide said Monday Dec 28 is the Boxing Day substitute (UK/NZ/most AU) or when Lunar New Year 2027 is.
  Fix: etiquette guide section 'Year-end and New Year holidays (2026–2027)' + 2 visible FAQs (in FAQ JSON-LD), links to /meet/ holiday Skip.
  Guard: none new (crawl FAQ visible-check covers it). Idea for product: Dec 28 for UK/AU/NZ guests is a holiday the note misses (freeze → only if a guest city is London/Sydney/Auckland).
- 12-15 12:55 UTC PRODUCT: organizer with London/Sydney guests picking 'Next week' on 12-22 got Dec 28–Jan 1 with only 'Jan 1' flagged — Mon Dec 28 is the Boxing Day substitute (UK/IE/AU/NZ), so a guest-day-off was a silent poll option.
  Fix: holiday note adds substitute days only when such a guest is in the poll ('Dec 28 (day off in London, Sydney), Jan 1 … Skip them'); no guest → unchanged.
  Guard: holiday.playwright.js 5 cases (390/1000, ±guests, Feb no-note); 390px shot read (wraps cleanly, no overflow).
- 12-15 13:55 UTC QA: organizer with an Auckland guest picking 'Next week' on 12-29 gets Jan 4–8 — Mon Jan 4 2027 is NZ's Mondayised 'Day after New Year's Day', silently a poll option.
  Fix: nzDays(y) (Jan 2 Mon–Thu itself; Fri/Sat → Mon Jan 4; Sun-Jan-1 → Tue Jan 3) only when Pacific/Auckland is a guest; label 'Jan 4 (day off in Auckland)'.
  Guard: holiday.playwright.js 7 cases (+Auckland 12-29, +London 12-29 no note) local PASS 390/1000, no overflow.
