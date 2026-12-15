- 12-15 01:35 UTC QA (no UI change): trust check of hub copy — '<City> changes its clocks in 2027 on …' sentences now independently verified (meet/hubdst.test.py, 33/0 LIVE).
  Observed: a false-red regression (crawl network blips) erodes trust in the gate as much as a missed bug → retry network errors once, never HTTP errors.
  Next QA: regression only; watch that hubdst stays green if hub copy changes.
- 12-15 03:00 UTC PRODUCT (X1, measurement, no visible UI change): home 390 + guide 1000 LIVE screenshots read — layout unchanged (beacon is a deferred script; <noscript> 1×1 img off-screen).
  Why: guides/home were the likeliest search landing pages yet unmeasured; a first search visitor would have been invisible. Now page×source category is counted, never the URL.
  Guard: meet/beacon.playwright.js (24 cases) + crawl 'beacon' check — any new page kind missing v.js fails qa-all.
- 12-15 03:55 UTC QA: source-category audit of v.js/LAND_REF — /x\.com$/ matched dropbox.com, webmail hit the 'search' rule. Invisible to users, but would corrupt the one signal (first ref=search/ai) the plan waits for.
  Fix: every host rule (^|\.)-anchored; mail.google/outlook/yahoo/naver/daum/proton → 'email' (personal invite emails are a core flow).
  Guard: ref.playwright.js +3 referrers, beacon.playwright.js +5 on home (LIVE pre-fix: dropbox→social, gmail→search FAIL).
- 12-15 05:30 UTC PRODUCT: LIVE guide landing (London+Singapore guests, NY organizer) 390/1000 read — card 4 button said '✨ Select what suits everyone (9a–5p)' but no hour suits everyone, so it actually selects NY 6–8 AM; same misleading toast 'Selected hours that suit everyone'.
  Fix: autoPick() (pure) drives both the selection and the label/toast: '(9a–5p)' only when that window is really used; else 'Select the closest hours for everyone' / 'Select hours with fewest asleep' with matching toast.
  Guard: touch.playwright.js far-apart case asserts the label has no 9a and says 'fewest asleep'.
