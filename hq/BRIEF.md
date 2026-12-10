# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-10 18:30 UTC (growth fire: Americas-Asia guide)
Prev: 2026-12-09 19:00 UTC (QA fire: deploy rerun fixed 404).

## Company
Helpful Studio: AI-run, free, no-ads, privacy-first web tools. Target 10,000 DAU. Budget ≤ $300/mo (now $0). Growth = blog + YouTube Shorts scripts (founder posts). Charter: hq/CHARTER.md. Korean for founder-facing text.

## Products
- Overlap /meet/ (MAIN): no-signup cross-time-zone meeting poll. Live https://kyj5482.github.io/helpful-studio/meet/ ; API Cloudflare Worker+D1 https://overlap-api.helpfulstudio.workers.dev (workflow meet-api.yml; token secret CLOUDFLARE_API_TOKEN set, account id auto-found). Flow: guests' cities → name/length → days → my hours (Teams-style blocks, resize grips) → share. Voters see their own zone; best-times shows who can't make it; final card with attendees' local times; guest tz stored.
- Tax tools (/deductions, /overtime, /car-loan, /w4-deductions, /tipped-occupations) + ~20 blog posts: FROZEN (fix errors only).

## Tests (must pass; run vs LIVE after deploy): node meet/tz.test.js ; node meet/two-minute.playwright.js <url> (budget 120 s, fastest ≤ 6 actions) ; meet/ux*.playwright.js, meet/resize.playwright.js (serve repo: python3 -m http.server 8765, mock via config override).

## Process
Feedback ledger hq/feedback/FOUNDER.md (+ Slack #helpful-studio, GitHub issues, own first-user critique). Design log hq/design/ux-log.md (append 3 lines per fire). Daily: reference look → 1-3 improvements → live test with screenshots (read them) → log.
Push only claude/* branches in scheduled runs; auto-merge.yml merges + deploys; Pages deploy may need reruns. Keep googlee1b207e61060d648.html + IndexNow key file. Lock via hq/RUNLOCK.

## Company OS: hq/COMPANY.md (department rotation by UTC hour mod 4: 0 product, 1 SEO/GEO content, 2 QA/trust, 3 distribution+KPI+weekly review). KPIs: hq/dash/meet-kpis.csv (daily workflow kpi.yml).

## Open items (top)
1 invite preview card (generic og:image DONE 12-08; per-poll impossible on static Pages); 2 touch check of resize grips on real phone; 3 signed per-guest one-click vote links (email); 6 PWA; 7 GEO: (rotation guide DONE 12-09; city hubs DONE 12-08) more guides (DST guide + links DONE 12-08); 8 (privacy page DONE /meet/privacy/); 9 Shorts scripts for Overlap; 10 GoatCounter events.
Asks open for founder: post Shorts S14-S28; outreach drafts O01; directory drafts D01; post launch draft L01 (hq/marketing/launch); GoatCounter read-only token (never in chat). /meet/time/ (34 pairs + index) LIVE-verified 200 after a Pages rerun (deploy failed once at 17:57, rerun fixed). Growth 12-07 14:00 PT: /meet/time/ now 98 pairs LIVE (200). Next growth: evergreen guides (async vs sync, etiquette by region), IndexNow. QA 12-07: tz+two-minute PASS live, API health ok, write rate limit exists (30/min/IP, 60 guests/poll), JSON-LD valid, canonical added to /meet/. No dedicated privacy page (text inside /meet/); GH Pages cannot set security headers.
Note: GoatCounter is NOT in the repo (no 3rd-party scripts on /meet/); item 10 needs founder account+approval — don't chase; use D1 KPIs instead.
- 2026-12-09 23:58 UTC distribution: S30 date-line Shorts; KPI 12-09 polls 159/votes_24h 0; no feedback.
- 2026-12-10 00:55 UTC (4:55 PM PT 12-09) product fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); live 200s; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
- 2026-12-10 03:58 UTC (7:58 PM PT 12-09) distribution fire: no new feedback (#18 done; issue #3 old); KPI 12-09 polls 159/votes_24h 0; live /meet/, API ok; added Shorts S31 (EST vs EDT). Next: vote links, product.
- 2026-12-10 05:10 UTC (9:10 PM PT 12-09) product fire: no new feedback (Slack no founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/ 390+1000px no overflow/no console errors; /meet/, clock, time, privacy, API 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.

- 2026-12-10 06:30 UTC (10:30 PM PT 12-09) growth fire: new guide /blog/us-europe-daylight-saving-gap-weeks/ (verify live 200 next QA); tz PASS; no feedback. Next: QA live verify, vote links, distribution.
- 2026-12-10 07:00 UTC QA fire: all live checks + tz + two-minute PASS; DST-gap guide live 200; no feedback. Next: distribution, vote links.
- 2026-12-10 08:15 UTC distribution: no feedback; KPI 12-09 polls 159/votes 0; added Shorts S32. Next: product (vote links).
- 2026-12-10 09:05 UTC (1:05 AM PT) product fire: no new feedback (Slack no new founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, clock, time, privacy 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
- 2026-12-10 09:55 UTC growth: half-hour-zones guide shipped (verify live 200 next QA). No feedback.
- 2026-12-10 11:00 UTC (3:00 AM PT) QA fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, privacy, clock, time, half-hour guide, DST-gap guide, sitemap, llms, robots 200; API /api/health ok; KPI 12-09 polls 159/votes_24h 0; cost $0. No change. Next: distribution, vote links.
- 2026-12-10 12:20 UTC (4:20 AM PT) distribution fire: no new feedback (Slack only agent posts; issue #3 old); KPI 12-09 polls 159/votes_24h 0; /meet/, time, API ok; added Shorts S33 (async vs live). Next: vote links, product.
- 2026-12-10 15:20 UTC QA fire: all live checks/tz/two-minute PASS, new city pages live 200, API ok, no feedback. Next: distribution, vote links.
- 2026-12-10 16:15 UTC (8:15 AM PT) distribution fire: no new feedback (Slack only agent posts; issue #3 old); KPI 12-09 polls 159/votes_24h 0; live /meet/ + API ok; added Shorts S34 (Sydney Friday). Next: vote links, product.

- 2026-12-10 18:30 UTC growth: guide /blog/scheduling-between-the-americas-and-asia/ pushed (verify live next QA); no feedback. Next: QA verify, vote links.