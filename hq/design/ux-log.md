2026-12-12 16:25 UTC (8:25 AM PT 12-12) QA: no visible change; LIVE qa-all 16/16 (two-minute, touch, a11y light/dark incl. voter + grid passes, csp, perf, crawl).
  Data trust: same-day duplicate KPI rows made the report show '(none) 0, (none) 0' and could double DAU proxy once views arrive → report.py dedups (last row wins).
  Candidate (product, funnel polish): dark variants for '.ac.f0/.tag.g0' chips still pending.
- 12-12 16:55 distribution: copy audit vs LIVE app.js legend — 'working hours' overclaimed (grid shades comfortable 8a–9p / early-late / asleep, not work hours).
- 12-12 16:55 fixed wording in /meet/ meta + JSON-LD featureList + llms + all kit drafts → 'comfortable local hours'.
- 12-12 16:55 next: read first meet-views.csv row (12-13) and judge funnel vs discovery per PLAN §10.
2026-12-12 17:55 UTC (9:55 AM PT 12-12) product: dark-mode grid 'asleep' hours (SEO 11p…6a) were pale pink cards — the only light blocks on a dark page, louder than the selected blue block.
  Now deep plum #2e2230 with #d3b6c8 text (8.1:1), matching the dark green/amber 'comfortable'/'early-late' chips; legend chip too. 390 screenshot read: grid reads calm, selection stands out.
  Candidate (funnel polish): '✨ Select what suits everyone (9a–5p)' wraps to 2 lines at 390 — shorten label?
2026-12-12 18:25 UTC (10:25 AM PT 12-12) growth: /meet/ footer 'Guides:' now 3 links (schedule across time zones · 3+ time zones · When2meet & Doodle alternatives).
  390px render read: wraps to 4 lines, plain underlined links, no h-scroll, no console errors.
  Note for agents: a shallow clone makes build.py date every sitemap page 'today' — git fetch --unshallow before building.
