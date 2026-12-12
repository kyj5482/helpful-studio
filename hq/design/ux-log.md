  Defect: autofill button label wrapped as '(9a–' / '5p)'. Fix: U+2060 word joiners around the en dash → '✨ Select what suits everyone' / '(9a–5p)'.
  Candidate (funnel polish): grid header 'Tue, Dec 15' wraps to 2 lines per column at 390 — fine, but 'Mon 14' short form would save a row.
2026-12-12 20:25 UTC (12:25 PM PT 12-12) product: grid day headers 'Tue, Dec 15' wrapped unpredictably at 390 ('Tue, Dec' / '15').
  Now a deliberate 2-line calendar header: small caps 'TUE' over bold 'Dec 15' (title = full date), same at 1000px. 390 light/dark screenshots read: aligned, no h-scroll, 0 console errors.
  Candidate (funnel polish): '✨ Select what suits everyone (9a–5p)' still takes 2 lines at 390 — fine; next look at share card at 390.
2026-12-12 20:55 UTC (12:55 PM PT 12-12) growth: test scripts were publicly served (/meet/two-minute.playwright.js, qa-all.sh, perf-budget.py → 200) — noise for crawlers, not users.
  pages.yml now strips *.playwright.js/*.test.js/*.py/*.sh/shots from _site; app files (app.js, tz.js, geo.js, sw.js, config.js) untouched.
  Candidate: share card polish at 390 (product); after 12-13 views row, check which page type gets the first human view.
2026-12-12 21:25 UTC (1:25 PM PT 12-12) QA: LIVE 390 Seoul+London grid read — 'MON / Dec 14' 2-line headers aligned in all 5 columns, LON chips legible, no h-scroll, 0 console errors.
  Guard: site-crawl.py checks dev files stay 404 (5/5).
  Candidate (product): share card at 390 still unreviewed since header change.

