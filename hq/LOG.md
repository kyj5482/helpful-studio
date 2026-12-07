# Daily log
## 2026-12-06 — Day 1
- Founded Helpful Studio; wrote charter, strategy v1, backlog.
- Chose wedge: new 2025–2028 deductions (tax season starts Jan 2027).
- Built Tool #1 draft (client-side, no tracking). Not public yet.
- Set up daily CEO run (scheduled) and founder dashboard.
(older entries archived in hq/archive/LOG-archive.md)
- 2026-12-06 fire: IRS Trump Accounts pages -> fact pack; blog post 11 (claim + $1,000 election) + Short S09. QA: every claim traced to pack; unverified items (limits, taxes) explicitly excluded. 11 posts.
- 2026-12-06 fire (08:55Z): IRS refunds page -> fact pack; blog post 12 (refund timing) + Short S10. QA: every claim traced to pack. 12 posts. Next: monthly re-verify (due ~Jan), text guide ideas, RAP needs primary-host ask.
- 2026-12-06 fire (10:55Z): QA'd blog 12 (refund timing) against hq/research/facts/refunds-2026.md; merged PR #2 branch into main; build OK (12 posts).
- 2026-12-06 fire (12:55Z): IRS Rev. Proc. 2025-32 release -> fact pack; blog 13 (2026 brackets + std deduction), worked example QA'd by recompute ($7,912). 13 posts. Excluded unverified HoH/65+ numbers.
- 2026-12-06 fire (14:55Z): IRS mileage-rates page -> fact pack; blog 14 (2026 mileage rates, example recomputed $2,210) + Shorts S11 (brackets), S12 (mileage). 14 posts.
- Blog post 10 (1099-K $20,000/200 threshold) built from IRS Instructions for Form 1099-K (12/2026), fetched directly from irs.gov. QA: claims limited to quoted text. Site healthy (200s, last deploys success).
- 2026-12-06 fire (15:55Z): IRS 401(k)/IRA 2026 limits -> fact pack; blog 15 + Short S13. QA: all figures traced to pack. 16 posts built. HSA page URL 404; skipped. Next: HSA/EITC via other IRS URLs, monthly re-verify (Jan).
- 2026-12-06 M1+M2 done: /meet/ (Overlap) frontend with tz tests (meet/tz.test.js), Worker+D1 API live at https://overlap-api.helpfulstudio.workers.dev (workflow meet-api.yml; account id auto-discovered, no account-id secret). End-to-end tested with real API. Next: M0 competitor research, M3 blog posts/Shorts, M4 per-guest personalized one-click links, API rate limiting, privacy page.
- 2026-12-06 fire (17:00Z / 9:00 AM PST): Slack #helpful-studio checked, no founder commands. M0 competitor research done (hq/research/2026-12-06-meeting-competitors.md; many facts unverified, marked). M3: 3 meet blog posts (16-18) + Shorts S14, S15; build.py footer now topic-aware (meet posts carry no tax disclaimer). 19 posts. Next: M4 per-guest personalized links, API rate limit, verify competitor claims before any comparison post.
- 2026-12-06 Overlap UX redesign (founder feedback): detected tz shown by default, searchable tz picker (city/country/abbr, keyboard), SVG world map picker with zoom/drag (no three.js — rejected, see hq/design/2026-12-06-meet-ux-review.md), month calendar tap-select, time presets, drag-to-paint voting, sticky save bar, toasts/press states, reduced-motion. Data: meet/geo.js via build_meet_data.py (Natural Earth land + tzdata zone.tab). UX test: meet/ux.playwright.js (needs local http.server on :8765).
- 2026-12-06 Design v2 (founder feedback): time-zone bands map (x-axis = zone, drag/tap, city chips), custom segmented controls/steppers instead of native selects, gradient brand, sticky bars. Availability v2: organizer picks which days, adds GUEST time zones, and marks per-day hours on a grid colored by how the hour feels for ALL guests (green 8a-9p, amber early/late, grey night); auto-select what suits everyone; fallback note when no overlap. Guests see 🌙 on night slots. Dateline-split fix in build_meet_data.py.
