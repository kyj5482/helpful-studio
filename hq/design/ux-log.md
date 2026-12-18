- 12-18 08:20 UTC PRODUCT (first-guest pass, voter view, 390/1000, guest who can make NO time): tapping Save with nothing picked opened the browser's native confirm() ('Save anyway?') — default-looking system dialog, reads like an error on phones; guests who can't make any time are exactly the answers organizers need.
  Fix: in-app two-tap — 1st tap: button 'None work · tap to save' + toast; 2nd tap saves an empty answer; picking any time disarms (app.js noneArm).
  Guard: quickvote.playwright.js 'empty save' checks (no dialog event, nothing saved on 1st tap, [] saved on 2nd) — FAIL on pre-fix LIVE (2 dialogs), PASS local; LIVE qa-all 27/27 pre-change, local 26/26 post.
- 12-18 08:55 UTC QA a11y: keyboard users could only add the FIRST matching guest city (Enter); arrows dead, no Esc. Now matches the tz picker combobox pattern (hl + aria-selected + activedescendant, wrap, Esc). Test: meet/kbd.playwright.js.
- 12-18 12:55 UTC PRODUCT (voter view 1000/390, LIVE screenshots): every untouched slot read '0 yes' — noise that makes a fresh poll look dead and competes with the time.
  Fix: count line shows only when ≥1 yes (nbsp keeps button height even); title still says 'No votes yet'.
  Guard: quickvote.playwright.js 'no "0 yes" clutter'; also X3 analytics: worker ignores headless Sec-CH-UA / no Accept-Language views.
- 12-18 13:55 UTC QA (guide copy as a reader in late Dec): 'write "Thursday Dec 10, 9 AM LA"' examples were already in the past — reads as an abandoned page and the advice looks stale.
  Fix: examples moved to Thu Feb 11 2027 (and Tue Feb 9 / Wed Feb 10) with re-verified LA/London/Seoul conversions; 2026 DST end FAQ names its year.
  Guard: meet/stale-dates.test.py (qa-all): wrong weekday for its year or a year-less example >14 days past = FAIL → next sweep due ~01-11 (etiquette Monday Dec 28 block).
- 12-18 16:05 GROWTH: etiquette guide gap Jan 5–Mar 13 had no dated holiday advice → added Jan–Feb 2027 one-country holidays (weekday-verified, Waitangi Mondayisation sourced). Next growth: at 01-05+ delete year-end block (stale-dates trips ~01-11); links/quality only.
- 12-18 17:55 UTC PRODUCT · Days card holiday note now also names one-country Jan–Feb days when a matching guest is in the poll: Jan 11 JP Coming of Age, Jan 18 US MLK, Jan 26 Australia Day (Mondayised), Feb 8 NZ Waitangi obs., Feb 15 US Presidents'/CA Family Day → "📅 Feb 15 (day off in New York, Toronto)… Skip it" (🎄 only for Dec/early-Jan).
- Reference: Doodle/When2meet show no holiday hints at all; ours stays a one-line note + one-tap skip, no extra controls. Screenshot 390px read: wraps cleanly, Skip link right-aligned.
- Tests: holiday-dates.test natDays 2025–2028 vs published calendars PASS; holiday.playwright +4 cases (local) PASS; two-minute/ux/csp local PASS. Verify LIVE next fire.
- 12-18 19:02 UTC QA: holiday note screenshot 390 light/dark read — one-country day said "(day off in New York) is a holiday for many guests" (self-contradicting).
- Fix: suffix now "is a local holiday for some guests." when no shared holiday (HOL) is in the set; shared days keep "for many guests".
- Guard: holiday.playwright checks AA contrast for note text + Skip link in both schemes; etiquette guide raw-markdown list fixed (crawl rawmd).
