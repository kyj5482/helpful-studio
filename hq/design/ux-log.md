- 12-15 03:55 UTC QA: source-category audit of v.js/LAND_REF — /x\.com$/ matched dropbox.com, webmail hit the 'search' rule. Invisible to users, but would corrupt the one signal (first ref=search/ai) the plan waits for.
  Fix: every host rule (^|\.)-anchored; mail.google/outlook/yahoo/naver/daum/proton → 'email' (personal invite emails are a core flow).
  Guard: ref.playwright.js +3 referrers, beacon.playwright.js +5 on home (LIVE pre-fix: dropbox→social, gmail→search FAIL).
- 12-15 05:30 UTC PRODUCT: LIVE guide landing (London+Singapore guests, NY organizer) 390/1000 read — card 4 button said '✨ Select what suits everyone (9a–5p)' but no hour suits everyone, so it actually selects NY 6–8 AM; same misleading toast 'Selected hours that suit everyone'.
  Fix: autoPick() (pure) drives both the selection and the label/toast: '(9a–5p)' only when that window is really used; else 'Select the closest hours for everyone' / 'Select hours with fewest asleep' with matching toast.
  Guard: touch.playwright.js far-apart case asserts the label has no 9a and says 'fewest asleep'.
- 12-15 06:25 UTC QA: audit of 'search' referrer rule — any google./naver./daum. subdomain counted as search, incl. calendar.google.com (organizer pastes poll link in a calendar invite) and cafe.naver.com (where a Korean founder would post).
  Fix: search = real search hosts only (www/bare engines, search.naver/daum/brave/yahoo, Android Google app); calendar.google → email, naver/daum cafe+blog → social, other google subdomains → web.
  Guard: beacon.playwright.js +6 home cases, ref.playwright.js +5 (LIVE pre-fix FAIL: gcal/gdocs/naver-cafe → search).
