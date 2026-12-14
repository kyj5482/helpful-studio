2026-12-14 10:25 UTC (2:25 AM PT) PRODUCT (first-screen polish, clock→/meet/ landing): at 390 'Your time zone' card for Los Angeles pushed the 'auto-detected' badge onto its own line (city + badge + 'Change ▼' > ~290px), card looked broken right where both 12-13 visitors landed.
  Now: ≤420px badge reads 'auto' (full 'auto-detected' kept visually-hidden for screen readers); 1000px unchanged. 390 + 1000 screenshots of ?ref=clock#/?tz=LA&g=London&g=Seoul read (one line, no errors).
  Guard: touch.playwright.js asserts badge on the city line + full name (LIVE before fix FAIL → local PASS); local qa-all 20/20 + ux/resize PASS.
- 12-14 11:25 QA: LIVE qa-all 21/21 PASS (two-minute, touch, a11y, csp, crawl, perf all green).
- 12-14 11:25 Trust: notes.csv formula-injection guard (worker cleanNote + kpi.yml export prefix "'" for leading = + - @); worker.test +2.
- 12-14 11:25 Next QA: confirm LIVE worker deployed the guard (meet-api.yml run success; never post a real test note).
- 12-14 11:55 UTC DISTRIBUTION: inbound links to /meet/clock/#dst landed at page top (hash rewritten before anchor scroll) → app.js scrolls to #dst when landing hash is #dst.
- Test: dst.playwright.js '#dst landing top' at 390/1000 (LIVE pre-fix 1875/1470 FAIL, local 0/0 PASS).
- Lesson: any page that rewrites location.hash on load breaks anchor deep links — scroll explicitly.
2026-12-14 12:55 UTC (4:55 AM PT) PRODUCT (card 4 grid at 390, clock landing): guest times in 'fit' cells were one nowrap line ('LON 2p · SEO 7a') clipped on both sides — the grid's key info unreadable on phones.
  Now: one guest per line inside the cell (LON 2p / SEO 7a / KOL 10:30p), .57rem (.53rem ≤380px); desktop keeps the ' · ' one-liner. Screenshots 360/390/1000 read: no clipping.
  Guard: touch.playwright.js asserts every guest label's text box stays inside its cell at 390 with 3 guests (LIVE pre-fix FAIL → local PASS).
