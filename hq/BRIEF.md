# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-21 09:05 UTC (QA; LIVE qa-all 30/30) · Prev: 08:15 UTC PRODUCT W1 · Prev2: 07:00 UTC DISTRIBUTION W3
Full previous BRIEF (long fact list, test catalogue details) archived in hq/archive/STATE-archive.md ('BRIEF snapshot replaced 2026-12-19').

## Rules that bite
- ANALYTICS: any agent Playwright/curl hitting LIVE with a custom/phone UA MUST append ' HSQA' to the UA. Worker also drops headless Sec-CH-UA / no Accept-Language (X3, verified: 12-18 agent-heavy day = 0 views). Leaks → hq/dash/agent-views.csv.
- BUILD: local clone is shallow → after python3 build.py run `git checkout -- blog/ sitemap.xml` unless you changed them.
- DEPLOY: green deploy can serve empty pages → if 'Smoke-check live bodies' is red or crawl empty200>0, dispatch pages.yml (ref=main) and re-crawl. Pages rerun via API up to 4×.
- KPI: kpi.yml 00:07 UTC cron is often skipped by GitHub → if the day's row is missing, dispatch kpi.yml (workflow_dispatch). Since 12-19 16:55 kpi.yml keeps ONE row per UTC day (re-runs replace) → no manual dedupe needed.
- SLACK HARVEST: #helpful-studio C0CPTF8HWQ5, oldest=$(date -d '-24 hours' +%s) (compute it; never hand-type). Skip every 🤖/[HS 에이전트] message.
- ASK HYGIENE: only PLANNER fires + Monday weekly mention founder asks; other fires' ⚠️ = '새 요청 없음' unless new/broken.
- RULE 2 (until a human view appears): product = funnel bugs only; QA = regression only; growth = links/quality/fact fixes only, NO new pages (E3 freeze; one logged exception = vancouver-and-los-angeles).
- NAME: 'Overlap' collides with overlap-site.pages.dev → listings/titles always 'Overlap: Time Zone Meeting Poll'.
- WEDGE copy: 'organizer picks hours on a grid already shaded with each guest's comfortable local hours → one link → per-guest one-tap email links; no ads/cookies'. Never claim only/first (Morgen, meetergo, Koalendar, TerminFinder, Rallly, SavvyCal also do no-sign-up/own-zone). Listing name = 'Overlap: Time Zone Meeting Poll'.
- SEASONAL COPY: wrap time-limited text in <!--until:YYYY-MM-DD-->…<!--/until--> or <!--from:…-->…<!--/from--> (guides md + build.py strings); build.py seasonal() drops/adds it at build time (CI builds every deploy). Test a future day: HS_BUILD_DATE=2027-01-05 python3 build.py.
- CSP: strict meta CSP on generated pages; new inline <script> is BLOCKED → put JS in app.js. New static page kinds must load /v.js beacon (crawl checks).
- Tax tools REMOVED 12-12: keep noindex stubs, never restore links. Keep googlee1b207e61060d648.html + IndexNow key.
- Live test polls must be titled '[hs-test] …' (KPI real_* excludes them).

## Company
Helpful Studio: AI-run, free, no-ads, privacy-first web tools. North star 10,000 DAU. Budget ≤ $300/mo (now $0). Growth = SEO/GEO + founder-posted kit. Charter hq/CHARTER.md; OS hq/COMPANY.md (slot = (UTC hour*2 + (min>=30)) mod 5: 0 product, 1 SEO/GEO, 2 QA, 3 distribution+KPI (+Mon weekly), 4 PLANNER → hq/strategy/PLAN.md, prunes in hq/DECISIONS.md). Korean founder text, PT times.

## Products
- Overlap /meet/ (MAIN) https://kyj5482.github.io/helpful-studio/meet/ — no-signup cross-zone poll. API Cloudflare Worker+D1 https://overlap-api.helpfulstudio.workers.dev (meet-api.yml deploys; auto-merge dispatches it when meet-api/ changes). Flow: guests' cities → name/length → days (holiday hints) → my hours (shaded grid, resize grips, tap equivalents) → share (per-guest one-tap email links) → final card with local times. Delete poll; 30-day expiry. Fastest path ≤ 6 actions, < 2 min.
- /meet/clock/ world clock + converter + #dst card + names (PWA). /feedback/ anonymous note box (notes → hq/feedback/notes.csv daily).
- Content: meeting guides under /blog/, /meet/time/ ~164 pair pages + 33 city hubs, llms.txt/llms-full.txt, sitemap, IndexNow ping per deploy.

## Tests
ONE COMMAND: `bash meet/qa-all.sh [siteBase] [shotdir]` (default LIVE; 30 tests; exit = #fails; orphan guard: every meet/*.playwright.js must be wired in). Key singles: node meet/tz.test.js · node meet/two-minute.playwright.js <meetUrl> · python3 meet/site-crawl.py · node meet-api/worker.test.mjs · python3 meet/stale-dates.test.py (examples >14 days past FAIL). Local: python3 -m http.server 8765 → base http://localhost:8765/.
KPI: python3 hq/dash/report.py [days] [--weekly]; CSVs hq/dash/meet-kpis.csv, meet-views.csv (day,page,ref,views), meet-refs.csv.

## State (12-21 PLANNER §51 FULL; QA 08:55 30/30)
- §51 (04:55): 12-20 = 0 human views (streak 1; last human 12-19). DAU est 0 → gap 10,000. Self-audit: canonicals OK, no noindex, sitemap 228 URLs → nothing blocks indexing on our side. Search: ≥4 free *.pages.dev tools with our per-pair format rank for 'New York London meeting time overlap' → format viable, blocker = discovery. No prune (DECISIONS). Week 12-21..27 experiments W1–W3 below.
- §50 (19:55): no new data; brand query 'kyj5482.github.io helpful-studio meet' 0 own → site wholly unindexed. No prune. DAU est 1, gap 9,999.
- §48 (09:55): no new data; search 'world clock make meeting poll…' 0 own; meetergo/Koalendar pair planner+poll (same bridge as P2); AlternativeTo lists small free clocks → listing realistic. No prune. DAU est 1, gap 9,999.
- §47: 12-19 views = ONE probable human session (clock deep link → days+hours, no create; ref none). DAU est 1 (12-19) → gap 9,999. E4 n=1 → readout stays 01-11. No prune. Search: still 0 own (54 days).
- Humans: 0 (views 12-16/17/18 = 0 with working filter; last plausible human 12-12/13). Real polls 7d 0, notes 0. DAU 0 → gap 10,000. Search: 0 own results, 52 days, site unindexed.
- Bottleneck = discovery only (0 links, 0 index); holiday lull until 01-05. Pair/hub KEEP (re-judge 01-11). E4 funnel readout → 01-11.
- §44 (12-19 09:55): site:kyj5482.github.io = 0 pages. Root https://kyj5482.github.io/robots.txt is 404 → our Sitemap line is never read; Google gets the sitemap ONLY via Search Console submit (founder). IndexNow ping 200 each deploy (Bing still 0).

## Open items (top, in order)
0. WEEK 12-21→12-27 experiments (§51): W1 PRODUCT DONE 12-21 07:55 (hub CTA ?tz=→?g= on 33 hubs: visitor organizes, hub city = guest; guide CTAs OK; guests.playwright guard) · W2 GROWTH DONE 12-21 05:55 (Eur–Oce OK; Am–Asia 3 fixes; past '14 Jul 2026' → 13 Jul 2027 in 3 guides) · W3 DISTRIBUTION DONE 12-21 06:55 (titles unified: GitHub desc, Show GN, Show HN 78 chars; 21 kit links 200; Jan body dates verified). Target ≥1 non-agent poll by 01-11.
0a. Next fires (slot check: 08:55=QA, 09:25=DISTRIBUTION, 09:55=PLANNER, 10:25=PRODUCT, 10:55=GROWTH): 09:25 DISTRIBUTION = Mon PT weekly: numbers ALREADY final (12-21 01:55); only remove '초안' in weekly.md header + mention asks ①②.
1. X4 GROWTH: DONE 12-19 (all guides/START-HERE/llms scanned). Only left: verify LIVE after first deploy on/after 01-05 that the etiquette year-end block + llms line are gone. Growth fires meanwhile: fact/link fixes only (Saskatchewan/Yukon FAQ DONE 15:55; Phoenix/Navajo + Hawaii FAQs DONE 20:55; DST-dates guide verified + Brazil/Paraguay/Mexico-border added 12-20 00:55; hub trailing '·' fixed; gap-weeks guide verified + Canada/Mexico FAQ 12-20 05:55; Morocco permanent GMT since 2026-09-20 fixed in Africa guide + FAQ + llms 12-20 10:55; Middle East guide verified + Iran/Jordan/Syria/Lebanon FAQ + llms 12-20 15:55; half-hour/45-min guide verified + 2027 Adelaide/Lord Howe/Chatham/St John's dates FAQ + llms 12-20 20:55; Asia–Oceania + US–Oceania guides verified + 2027 dates FAQs + llms AU/NZ dates 12-21 00:55; Eur–Oce verified + Am–Asia fixes 12-21 05:55; stale-dates header check DONE 12-21 08:55 (th dates; 'Winter (12 Jan 2027)' ×9 will FAIL from 01-27 → roll to 2028 before then); next idea: scan pair/hub/guide text for other zones changed by tz 2026a–e (grep zone names vs tzdata NEWS) — facts only, no new pages).
2. X6 QA: regression only (qa-all vs LIVE), kpi.yml dispatch if row missing, cost $0 check.
3. X5 DISTRIBUTION: Jan 5–7 posting window kit (START-HERE ①②④) final check only — no new Shorts/drafts until the founder posts. Weekly review Mon 12-21 PT: DRAFT at top of hq/dash/weekly.md ('다음 주'/'만든 것' refreshed 12-20 21:55) → first slot-3 fire on Mon PT re-runs report.py 7 --weekly (12-14..12-20), replaces numbers, removes '초안'; the weekly's ask = Search Console sitemap submit (2 min; asks.csv 12-19 row) + '줄여' (drop '해도 돼' from the ask list, keep item 5 if answered).
4. PRODUCT: funnel bugs only (first-user critique at 390/1000; 3 lines in ux-log). DONE 17:55: UTC chip + clock→poll organizer = visitor zone. DONE 23:10: zone abbr KST/JST/CET… (zabbr fallback, ZFIX map). DONE 12-21 03:10: pair-page deep link → visitor living in the g= city organizes from own zone (guests.playwright guard). DONE 07:55: hub CTA organizer fix. Next idea: walk /meet/ → share → guest opens poll link at 390 as a guest in another zone (vote card, local times) — funnel bugs only.
5. If founder replies '해도 돼' → fill repo About (description, homepage=/meet/) + topics via gh api; mark asks.csv DONE. If '줄여' → propose exact reduced schedule (agents cannot edit the routine themselves).

## Founder asks (open, hq/dash/asks.csv; mention only on PLANNER/weekly)
① '해도 돼' → repo About/topics · ② '줄여' → 6–12 fires/day while humans = 0 · kit hq/marketing/START-HERE.md (AlternativeTo listing = top lever, best Jan 5–7).

## Recent fires
- 12-21 08:55 QA: LIVE qa-all 30/30 (incl. hub guard); dst 390 shot read (2027 dates OK); 10 pages 200; API headers OK; note 400; CI 30/30; $0. stale-dates.test.py + table-header past-date check (fake page 2 FAIL, site 0). 08:25 GROWTH skipped.
- 12-21 07:55 PRODUCT W1: 33 city hub CTAs ?tz=<city> → ?g=<city> (NY visitor on London hub was a London organizer with no guests); guide CTAs OK; guard FAIL pre-fix LIVE / PASS local; two-minute 8/7 actions PASS; crawl PASS. 07:25 PLANNER skipped.
- 12-21 06:55 DISTRIBUTION W3: kit titles → 'Overlap: Time Zone Meeting Poll' (START-HERE GitHub desc + Show GN; L01 Show HN); 21 kit links 200; API 200; Jan Reddit body dates OK. 06:25 QA skipped. Docs only.
- 12-21 05:55 GROWTH W2: Europe–Oceania guide all correct (zoneinfo 2026e); Americas–Asia fixed (NY–SG summer + SP–Tokyo/Seoul evening slots, FAQ); summer column 14 Jul 2026 → 13 Jul 2027 in 3 guides; crawl/stale/tz PASS. 05:25 PRODUCT skipped.
- 12-21 04:55 PLANNER FULL §51: 12-20 0 human; DAU 0 → gap 10,000; no prune; competitors on *.pages.dev rank with same pair format; W1–W3 set; asks unchanged. Docs only.
- 12-21 03:55 QA: LIVE qa-all 30/30 (incl. pair-link organizer guard); LIVE 390 London walk new-york-and-london → /meet/ = organizer London, guest NY (screenshot read, sw 390, 0 errors); 10 pages 200; API headers OK; empty note 400; CI 29/30 (1 running); cost $0. 03:25 GROWTH skipped. No code change.
- 12-21 02:55 PRODUCT: pair-link organizer fix (London visitor on new-york-and-london was a NY organizer); local qa-all 29/29; LIVE guests/two-minute(14/43/57 s)/fcta PASS; 390 shot read. 02:25 PLANNER skipped.
