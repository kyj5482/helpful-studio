  Fix: examples moved to Thu Feb 11 2027 (and Tue Feb 9 / Wed Feb 10) with re-verified LA/London/Seoul conversions; 2026 DST end FAQ names its year.
  Guard: meet/stale-dates.test.py (qa-all): wrong weekday for its year or a year-less example >14 days past = FAIL → next sweep due ~01-11 (etiquette Monday Dec 28 block).
- 12-18 16:05 GROWTH: etiquette guide gap Jan 5–Mar 13 had no dated holiday advice → added Jan–Feb 2027 one-country holidays (weekday-verified, Waitangi Mondayisation sourced). Next growth: at 01-05+ delete year-end block (stale-dates trips ~01-11); links/quality only.
- 12-18 17:55 UTC PRODUCT · Days card holiday note now also names one-country Jan–Feb days when a matching guest is in the poll: Jan 11 JP Coming of Age, Jan 18 US MLK, Jan 26 Australia Day (Mondayised), Feb 8 NZ Waitangi obs., Feb 15 US Presidents'/CA Family Day → "📅 Feb 15 (day off in New York, Toronto)… Skip it" (🎄 only for Dec/early-Jan).
- Reference: Doodle/When2meet show no holiday hints at all; ours stays a one-line note + one-tap skip, no extra controls. Screenshot 390px read: wraps cleanly, Skip link right-aligned.
- Tests: holiday-dates.test natDays 2025–2028 vs published calendars PASS; holiday.playwright +4 cases (local) PASS; two-minute/ux/csp local PASS. Verify LIVE next fire.
- 12-18 19:02 UTC QA: holiday note screenshot 390 light/dark read — one-country day said "(day off in New York) is a holiday for many guests" (self-contradicting).
- Fix: suffix now "is a local holiday for some guests." when no shared holiday (HOL) is in the set; shared days keep "for many guests".
- Guard: holiday.playwright checks AA contrast for note text + Skip link in both schemes; etiquette guide raw-markdown list fixed (crawl rawmd).
- 12-18 23:00 UTC PRODUCT (voter after saving, 390px): my picks turn green ✓ but the only legend said "Darker blue = more people said yes" → a first-time guest can't tell green from blue meaning.
  Fix: legend with two swatches "Green ✓ = your picks · darker blue = more people said yes" (+ "🌙 = night for you" only when a slot is at night in the voter's zone); dark-mode swatch matches .slot.mine.
  Guard: quickvote.playwright 'voter legend explains green picks + blue heat' (390/1000). Reference: When2meet legend has swatches; Doodle uses ✓ only.
