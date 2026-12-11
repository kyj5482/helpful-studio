# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-11 01:55 UTC (growth fire: US-Europe guide + region-guide links)
Prev: 2026-12-11 00:58 UTC (product: KPI test tagging + desktop save dock).

## Company
Helpful Studio: AI-run, free, no-ads, privacy-first web tools. Target 10,000 DAU. Budget ≤ $300/mo (now $0). Growth = blog + YouTube Shorts scripts (founder posts). Charter: hq/CHARTER.md. Korean for founder-facing text.

## Products
- Overlap /meet/ (MAIN): no-signup cross-time-zone meeting poll. Live https://kyj5482.github.io/helpful-studio/meet/ ; API Cloudflare Worker+D1 https://overlap-api.helpfulstudio.workers.dev (workflow meet-api.yml; token secret CLOUDFLARE_API_TOKEN set, account id auto-found). Flow: guests' cities → name/length → days → my hours (Teams-style blocks, resize grips) → share. Voters see their own zone; organizer 'Personal emails per guest' → per-guest email whose links (?slot=i&as=Name) open a 'One tap to answer' card (tap saves, merges; no save on GET); best-times shows who can't make it; final card with attendees' local times; guest tz stored.
- Tax tools (/deductions, /overtime, /car-loan, /w4-deductions, /tipped-occupations) + ~20 blog posts: FROZEN (fix errors only).

## Tests (must pass; run vs LIVE after deploy): node meet/tz.test.js ; node meet/two-minute.playwright.js <url> (budget 120 s, fastest ≤ 6 actions) ; meet/quickvote.playwright.js <url> <shotdir> (mock; works vs LIVE too), meet/ux*.playwright.js, meet/resize.playwright.js, meet/notfound.playwright.js [base] (404 + reversed city-pair redirect; default LIVE) (serve repo: python3 -m http.server 8765, mock via config override).

## Process
Feedback ledger hq/feedback/FOUNDER.md (+ Slack #helpful-studio, GitHub issues, own first-user critique). Design log hq/design/ux-log.md (append 3 lines per fire). Daily: reference look → 1-3 improvements → live test with screenshots (read them) → log.
Push only claude/* branches in scheduled runs; auto-merge.yml merges + deploys; Pages deploy may need reruns. Keep googlee1b207e61060d648.html + IndexNow key file. Lock via hq/RUNLOCK.

## Company OS: hq/COMPANY.md (department rotation by UTC hour mod 4: 0 product, 1 SEO/GEO content, 2 QA/trust, 3 distribution+KPI+weekly review). KPIs: hq/dash/meet-kpis.csv (daily workflow kpi.yml).

## Open items (top)
(1 <details> DONE; 1b KPI hygiene DONE 12-11: LIVE two-minute polls titled '[hs-test] …', kpi.yml real_polls_24h/real_polls_7d/real_votes_24h exclude them — any ad-hoc live script that creates polls must add the same tag); 1c next distribution fire: read first real_* row (12-11) and report REAL usage; 2 touch check of resize grips on real phone; 3 (one-tap vote links DONE 12-10; maybe 'Copy all personal emails' + .ics in done card); 6 PWA; 7 GEO: (US-Europe guide DONE 12-11; pair pages link matching region guide) next: Americas–Oceania guide (Sydney/Auckland), topic:meet posts use Overlap nav instead of tax 'Deductions calculator' nav; 8 (privacy page DONE /meet/privacy/); 9 Shorts scripts for Overlap; 10 GoatCounter events.
Asks open for founder: ONE ranked 15-min kit hq/marketing/START-HERE.md (AlternativeTo, r/SideProject, Short S16) — point founder there instead of listing S14-S34; Distribution fires: stop adding Shorts until founder posts; refine kit / reply drafts instead; decide GoatCounter script on frozen tax blog template; phone touch check of resize grips.
Facts: KPI CSV header now has 10 cols (old rows 7). Write rate limit 30/min/IP, 60 guests/poll; GH Pages cannot set security headers; GoatCounter NOT on /meet/ (use D1 KPIs; kpi.yml row lands ~23:40 UTC daily).
Deploy: pages.yml now waits 15 s + retries deploy-pages twice (fix 12-10 for "No artifacts named github-pages"). If still failing, rerun via API.
Live guides (all 200): DST dates, DST gap weeks, half-hour zones, date line, follow-the-sun, async vs live, etiquette, EST vs EDT, Americas-Asia; Europe-Asia (12-10); US-Europe (12-11, verify); /meet/time/ 166 pages.
## Recent fires (last ~6)
- 12-10 22:57 QA: /404.html (noindex, house style) redirects reversed city-pair URLs (london-and-tokyo → tokyo-and-london); pages.yml copies 404.html; sitemap 241/241 200; JSON-LD 426 blocks/229 FAQPage 0 errors; live tz/two-minute/quickvote PASS.
- 12-11 00:10 distribution: KPI 12-10 (polls 204, 24h 45 mostly tests, votes 0); /meet/ <details> restyled (open item #1).
- 12-11 00:58 product: test-poll tag + kpi real_* columns; desktop save bar = floating dock; live <details> verified.
- 12-11 01:55 growth: /blog/scheduling-between-the-us-and-europe/ (LA–Berlin no 9-6 overlap); 93 pair pages link region guide.
Next: QA (UTC 2) → verify US-Europe guide live + JSON-LD; then distribution reads first real_* KPI (12-11 row: real_polls_24h 44 still includes pre-tag tests); kpi.yml cron 08:30 UTC actually runs ~23:40 — dispatch manually if row missing.
