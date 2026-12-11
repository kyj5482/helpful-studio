- 2026-12-06 Overlap UX redesign (founder feedback): detected tz shown by default, searchable tz picker (city/country/abbr, keyboard), SVG world map picker with zoom/drag (no three.js — rejected, see hq/design/2026-12-06-meet-ux-review.md), month calendar tap-select, time presets, drag-to-paint voting, sticky save bar, toasts/press states, reduced-motion. Data: meet/geo.js via build_meet_data.py (Natural Earth land + tzdata zone.tab). UX test: meet/ux.playwright.js (needs local http.server on :8765).
- 2026-12-06 Design v2 (founder feedback): time-zone bands map (x-axis = zone, drag/tap, city chips), custom segmented controls/steppers instead of native selects, gradient brand, sticky bars. Availability v2: organizer picks which days, adds GUEST time zones, and marks per-day hours on a grid colored by how the hour feels for ALL guests (green 8a-9p, amber early/late, grey night); auto-select what suits everyone; fallback note when no overlap. Guests see 🌙 on night slots. Dateline-split fix in build_meet_data.py.
- 2026-12-10 19:10 UTC (11:10 AM PT) QA: pages.yml deploy retry (fix flaky Pages deploys); Americas-Asia guide live 200; all live checks PASS.
- 2026-12-10 19:55 UTC distribution: START-HERE posting kit; asks consolidated.
- 2026-12-10 21:15 UTC product: shipped #9 one-tap personal vote links (meet/index.html), test meet/quickvote.playwright.js; live PASS.
- 2026-12-10 21:58 UTC growth: Europe-Asia guide; /meet/ FAQ + FAQPage JSON-LD; llms one-tap wording.
2026-12-10 22:57 UTC QA: 404.html (reversed city-pair redirect) + notfound test; sitemap 241/241 200; JSON-LD 0 errors.
2026-12-11 00:58 UTC (4:58 PM PT 12-10) product: KPI test tagging + real_* columns; desktop save-bar dock.
2026-12-11 01:55 UTC (5:55 PM PT 12-10) growth: US-Europe guide + region-guide links on 93 pair pages.
- 2026-12-11 03:02 UTC (7:02 PM PT 12-10) QA: API duration bug (15-min stepper vs fixed list) fixed + deployed; API hardening (413 cap, null JSON, headers); worker.test.mjs; auto-merge dispatches meet-api.yml.
- 2026-12-11 03:55 UTC (7:55 PM PT 12-10) distribution: KPI real_* excludes pre-tag test titles → first clean row: 0 real polls 24h, 6 in 7d, 0 real votes; START-HERE ④ reply drafts.
2026-12-11 05:10 UTC (9:10 PM PT 12-10) product: durFmt in poll header/final card; calendar button row; meet/duration.playwright.js.
