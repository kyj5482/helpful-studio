2026-12-12 12:55 UTC (4:55 AM PT 12-12) product: grid block start read '9 AM / 9 AM–5 PM' (hour twice, 3 lines on a 60px cell at 390px) → start cell shows only the range '9 AM–5 PM'.
  Dark mode: picked cells had green text on purple (low contrast, looked broken) — a later dark '.ac.f2' color beat '.ac.on'; now white like light mode.
  a11y.playwright.js checks contrast but not pressed grid cells — candidate: add '.ac.on' text contrast to it next QA fire.
2026-12-12 13:55 UTC (5:55 AM PT 12-12) QA: no visible change; read LIVE touch-grip (390): selected block shows one '2–7 PM' range label, white on purple, grips visible — the 12:55 fix is live.
  Automated guard: a11y test now picks a guest + next week and checks contrast INSIDE selected grid cells (light/dark × 390/1000); it fails at 3.27 if the dark green-on-purple bug returns.
  Previously gradients were skipped by the contrast check, so every selected cell was invisible to it — any future gradient-backed control needs this stateful-pass pattern.
2026-12-12 15:25 UTC (7:25 AM PT 12-12) product: walked the VOTER side on LIVE (Seoul guest, LA organizer poll, 390/1000, light/dark) — in dark mode a voter's tapped times became pale-green cards with white text (contrast 1.08: '12:00 AM' invisible) → dark .slot.mine now deep green, white text, bright green ring + ✓.
  Light mode voter view fine; heat cells (1 yes blue) vs my picks (green ring + ✓) are distinct; no console errors, no h-scroll.
  a11y.playwright.js now has a VOTER pass (mocked poll GET, taps a slot, audits .slot.mine): FAILs on LIVE-before-fix (1.08), PASSes on fix. Light '.ac.f0/.tag.g0' chips have no dark variant (contrast OK, looks light-on-dark) — candidate.
2026-12-12 15:55 UTC (7:55 AM PT 12-12) growth: every meeting guide now ends with 'Planning a group meeting?' (3 links to the poll-intent guides, self skipped) — before, the when2meet/Doodle alternatives guide had no links from other guides.
  390px render read: block sits after FAQ, before the footer note; plain underlined links, no h-scroll, no console errors.
  Candidate (after freeze): mention Rallly/FindOurTime in the alternatives guide if not already covered.
2026-12-12 16:25 UTC (8:25 AM PT 12-12) QA: no visible change; LIVE qa-all 16/16 (two-minute, touch, a11y light/dark incl. voter + grid passes, csp, perf, crawl).
  Data trust: same-day duplicate KPI rows made the report show '(none) 0, (none) 0' and could double DAU proxy once views arrive → report.py dedups (last row wins).
  Candidate (product, funnel polish): dark variants for '.ac.f0/.tag.g0' chips still pending.
