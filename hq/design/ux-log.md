2026-12-12 20:55 UTC (12:55 PM PT 12-12) growth: test scripts were publicly served (/meet/two-minute.playwright.js, qa-all.sh, perf-budget.py → 200) — noise for crawlers, not users.
  pages.yml now strips *.playwright.js/*.test.js/*.py/*.sh/shots from _site; app files (app.js, tz.js, geo.js, sw.js, config.js) untouched.
  Candidate: share card polish at 390 (product); after 12-13 views row, check which page type gets the first human view.
2026-12-12 21:25 UTC (1:25 PM PT 12-12) QA: LIVE 390 Seoul+London grid read — 'MON / Dec 14' 2-line headers aligned in all 5 columns, LON chips legible, no h-scroll, 0 console errors.
  Guard: site-crawl.py checks dev files stay 404 (5/5).
  Candidate (product): share card at 390 still unreviewed since header change.

2026-12-12 22:55 UTC (2:55 PM PT 12-12) product: share card at 390 reviewed — 'Copy guest link' / 'Copy email snippet' stacked at two different content widths (ragged left column).
  Now .sharebtns: equal-width pair (side by side ≤260px each at 1000, full-width stack ≤520px). 390 light/dark + 1000 screenshots read, 0 errors, no h-scroll.
  Candidate (funnel polish): voter strip 'WED, DEC' header clipped at right edge at 390 (intended peek, but no scroll cue) — consider fade/arrow cue.
2026-12-12 23:55 UTC (3:55 PM PT 12-12) QA: LIVE qa-all 16/16 PASS; 23:25 change live (new-york-and-london links city/new-york/ + city/london/, BreadcrumbList).
  Guard: site-crawl.py now FAILS on orphan sitemap pages (0 inbound internal links) and city hubs with <3 inbound links (now 0 orphans, 0 weak hubs).
  Candidate (product): voter strip scroll cue at 390 (still open from 22:55).
