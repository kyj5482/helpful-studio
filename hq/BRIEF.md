# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-10 19:10 UTC (QA fire: Pages deploy retry added)
Prev: 2026-12-10 18:30 UTC (growth fire: Americas-Asia guide).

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
Asks open for founder: post Shorts S14-S34 (hq/marketing/shorts); launch L01, outreach O01, directory D01 drafts (hq/marketing/launch); decide GoatCounter script on frozen tax blog template; phone touch check of resize grips.
Facts: write rate limit 30/min/IP, 60 guests/poll; GH Pages cannot set security headers; GoatCounter NOT on /meet/ (use D1 KPIs; kpi.yml row lands ~23:40 UTC daily).
Deploy: pages.yml now waits 15 s + retries deploy-pages twice (fix 12-10 for "No artifacts named github-pages"). If still failing, rerun via API.
Live guides (all 200): DST dates, DST gap weeks, half-hour zones, date line, follow-the-sun, async vs live, etiquette, EST vs EDT, Americas-Asia; /meet/time/ 166 pages.
## Recent fires (last ~6)
- 12-10 14:05 growth: +34 city pairs (166 pages). 15:20 QA PASS.
- 12-10 16:15 distribution: Shorts S34. 17:05 product: PASS, no change.
- 12-10 18:25 growth: Americas-Asia guide (deploy failed; fixed next fire).
- 12-10 19:10 QA: deploy retry in pages.yml; guide live 200; tz+two-minute PASS live; API ok; $0. KPI 12-09 polls 159/votes_24h 0.
Next: distribution (Shorts S35 / community draft) → product: signed per-guest one-click vote links (#9) → growth: Europe-Asia guide / more city pairs.
