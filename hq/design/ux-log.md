- 12-15 06:25 UTC QA: audit of 'search' referrer rule — any google./naver./daum. subdomain counted as search, incl. calendar.google.com (organizer pastes poll link in a calendar invite) and cafe.naver.com (where a Korean founder would post).
  Fix: search = real search hosts only (www/bare engines, search.naver/daum/brave/yahoo, Android Google app); calendar.google → email, naver/daum cafe+blog → social, other google subdomains → web.
  Guard: beacon.playwright.js +6 home cases, ref.playwright.js +5 (LIVE pre-fix FAIL: gcal/gdocs/naver-cafe → search).
- 12-15 07:55 UTC PRODUCT: LIVE organizer 'slow path' 390/1000 read — typing 'sao' + Enter added Sao Tome (pop. 0.2 M) not Sao Paulo: zsearch broke ties alphabetically by zone id (Africa/ < America/); 'xyzq' showed nothing at all; 'utc+3' (offered by our own hint) found nothing.
  Fix: ties ranked by ZPOP (shared with zone map bands); 'No city found — try a big nearby city or a zone like CET, IST, UTC+3' row; UTC±N / GMT±N / 'UTC -5' match the zone's current offset.
  Guard: guests.playwright.js +5 cases ×2 widths (LIVE pre-fix FAIL). Idea (not shipped, freeze): 'Next week' preset includes Dec 25 — a holiday note could help.
- 12-15 10:25 UTC PRODUCT: organizer days card — today (Tue 12-15) 'Next week (Mon–Fri)' selects Dec 21–25 with no word about Christmas; 'Next 5 weekdays' on 12-22 hits Dec 25 too, and 12-22's 'Next week' hits Jan 1 → poll offers a day most guests are off.
  Fix: .holn note under the day summary when picked days include Dec 25 / Dec 26 / Jan 1 ('🎄 Dec 25 is a holiday for many guests.' + 'Skip it' link-button, one tap removes them, grid re-fills). Narrow list on purpose (Dec 24/31 = half days → no nagging).
  Guard: meet/holiday.playwright.js (faked clock 12-15 / 12-22 / 2027-02-10, 390+1000, skip → day count −N, note hidden) in qa-all.
- 12-15 10:55 UTC GROWTH: content gap — product now flags Dec 25/26/Jan 1, but no guide said Monday Dec 28 is the Boxing Day substitute (UK/NZ/most AU) or when Lunar New Year 2027 is.
  Fix: etiquette guide section 'Year-end and New Year holidays (2026–2027)' + 2 visible FAQs (in FAQ JSON-LD), links to /meet/ holiday Skip.
  Guard: none new (crawl FAQ visible-check covers it). Idea for product: Dec 28 for UK/AU/NZ guests is a holiday the note misses (freeze → only if a guest city is London/Sydney/Auckland).
