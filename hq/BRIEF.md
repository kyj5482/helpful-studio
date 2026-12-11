# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-11 09:20 UTC (product: ?ref= channel attribution live end-to-end + chip added-state)
Prev: 2026-12-11 07:56 UTC (distribution: START-HERE ⓪ real-meeting step + GeekNews KO draft; KPI real 0/6/0).

## Company
Helpful Studio: AI-run, free, no-ads, privacy-first web tools. Target 10,000 DAU. Budget ≤ $300/mo (now $0). Growth = blog + YouTube Shorts scripts (founder posts). Charter: hq/CHARTER.md. Korean for founder-facing text.

## Products
- Overlap /meet/ (MAIN): no-signup cross-time-zone meeting poll. Live https://kyj5482.github.io/helpful-studio/meet/ ; API Cloudflare Worker+D1 https://overlap-api.helpfulstudio.workers.dev (workflow meet-api.yml; token secret CLOUDFLARE_API_TOKEN set, account id auto-found). Flow: guests' cities → name/length → days → my hours (Teams-style blocks, resize grips) → share. Voters see their own zone; organizer 'Personal emails per guest' → per-guest email whose links (?slot=i&as=Name) open a 'One tap to answer' card (tap saves, merges; no save on GET); best-times shows who can't make it; final card with attendees' local times; guest tz stored.
- Tax tools (/deductions, /overtime, /car-loan, /w4-deductions, /tipped-occupations) + ~20 blog posts: FROZEN (fix errors only).

## Tests (must pass; run vs LIVE after deploy): node meet/tz.test.js ; node meet/two-minute.playwright.js <url> (budget 120 s, fastest ≤ 6 actions) ; meet/quickvote.playwright.js <url> <shotdir> (mock; works vs LIVE too), meet/ux*.playwright.js, meet/resize.playwright.js, meet/duration.playwright.js <url> <shotdir> (mock; 75-min label in header/final card), meet/notfound.playwright.js [base] (404 + reversed city-pair redirect; default LIVE), node meet-api/worker.test.mjs (offline API: durations, 413, 429, headers, ref whitelist), node meet/ref.playwright.js [base] (mock API; ?ref/referrer → one word, no URL leak; works vs LIVE), python3 meet/site-crawl.py (LIVE: sitemap 200s, JSON-LD parse, title/desc/canonical/OG, broken internal links; QA fires) (serve repo: python3 -m http.server 8765, mock via config override).

## Process
Feedback ledger hq/feedback/FOUNDER.md (+ Slack #helpful-studio, GitHub issues, own first-user critique). Design log hq/design/ux-log.md (append 3 lines per fire). Daily: reference look → 1-3 improvements → live test with screenshots (read them) → log.
Push only claude/* branches in scheduled runs; auto-merge.yml merges + deploys Pages (and since 12-11 dispatches meet-api.yml when meet-api/ changed — bot pushes never fire push workflows); Pages deploy may need reruns. Keep googlee1b207e61060d648.html + IndexNow key file. Lock via hq/RUNLOCK.

## Company OS: hq/COMPANY.md (department rotation by UTC hour mod 4: 0 product, 1 SEO/GEO content, 2 QA/trust, 3 distribution+KPI+weekly review). KPIs: hq/dash/meet-kpis.csv (daily workflow kpi.yml).

## Open items (top)
NEW 0 DONE 12-11 09:20: channel attribution (polls.ref enum: reddit alt gn hn ph shorts friend email invite pair guide clock search ai social web; kpi.yml → hq/dash/meet-refs.csv date,ref,real_polls_7d; START-HERE links tagged). Distribution fires: report meet-refs.csv by channel. First refs row lands with next kpi.yml run (step is continue-on-error; verify it appended).
NEXT product: 'Copy all personal emails' + .ics in done card, or PWA (open item 6); keep fastest path ≤ 6 actions.
(0 durFmt labels DONE 12-11; 1 <details> DONE; 1b KPI hygiene DONE 12-11: LIVE two-minute polls titled '[hs-test] …', kpi.yml real_polls_24h/real_polls_7d/real_votes_24h exclude them — any ad-hoc live script that creates polls must add the same tag); 1c DONE 12-11: clean real_* row (real_* also excludes untagged pre-12-11-01:00 test titles): real polls 24h 0 / 7d 6, real votes 0 → report real_* trend each distribution fire; 2 touch check of resize grips on real phone; 3 (one-tap vote links DONE 12-10; maybe 'Copy all personal emails' + .ics in done card); 6 PWA; 7 GEO: (US-Europe, US–Australia/NZ guides DONE 12-11; topic:meet posts use Overlap nav DONE 12-11) next: Europe–Oceania or Asia–Oceania guide, or city hub pages (/meet/time/<city>/) linking all pairs; 8 (privacy page DONE /meet/privacy/); 9 Shorts scripts for Overlap; 10 GoatCounter events.
Asks open for founder: ONE ranked 15-min kit hq/marketing/START-HERE.md (AlternativeTo, r/SideProject, Short S16, ④ reply drafts) — point founder there instead of listing S14-S34; Distribution fires: stop adding Shorts until founder posts; refine kit / reply drafts instead; decide GoatCounter script on frozen tax blog template; phone touch check of resize grips.
Facts: kpi.yml schedule fires but GitHub delays it many hours (manual dispatch ok). KPI CSV header now has 10 cols (old rows 7). API: durations any 15-min multiple 15–240, body ≤16 KB (413), write rate limit 30/min/IP, 60 guests/poll, headers no-store/nosniff; GH Pages cannot set security headers; GoatCounter NOT on /meet/ (use D1 KPIs; kpi.yml row lands ~23:40 UTC daily).
Deploy: pages.yml now waits 15 s + retries deploy-pages twice (fix 12-10 for "No artifacts named github-pages"). If still failing, rerun via API.
Live guides (all 200): DST dates, DST gap weeks, half-hour zones, date line, follow-the-sun, async vs live, etiquette, EST vs EDT, Americas-Asia; Europe-Asia (12-10); US-Europe (12-11); US–Australia/NZ (12-11); /meet/time/ 166 pages.
## Recent fires (last ~4)
- 12-11 05:55 growth: /blog/scheduling-between-the-us-and-australia-new-zealand/ (computed 2027 gap periods + 9-6/8-8 tables, Friday problem); 6 pair pages link it; meet guides get Overlap nav (nowrap); live two-minute PASS.
- 12-11 06:55 QA: all live tests PASS; site-crawl 243/243 200, 430 JSON-LD 0 errors, 0 broken links; 18 meeting guides + /meet/time/ + privacy had NO Open Graph → added (og.png large card; live: OG-missing 45→25, rest = frozen tax pages, home, blog index, llms.txt); live two-minute PASS after deploy.
- 12-11 07:56 distribution: KPI real polls 24h 0 / 7d 6 / votes 0 (unchanged); START-HERE ⓪ (use Overlap for one real meeting, KO/EN copy for guest) + GeekNews Show GN KO draft; closed stale kpi-cron ask; live tz/two-minute PASS.
- 12-11 09:20 product: ?ref= attribution live (front/worker/D1 ALTER/kpi step/privacy/START-HERE); quick chips '✓ Seoul' toggle; placeholder fits 390; worker 20 PASS, ref test 10/10 LIVE, all live tests PASS.
Next: growth (UTC 9→1): Europe–Oceania or Asia–Oceania guide or city hub pages; QA: verify meet-refs.csv appended after kpi run; distribution: real_* + by-channel trend.
