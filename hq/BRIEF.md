# BRIEF — compact context for every scheduled run (read THIS first; keep ≤ 60 lines; rewrite at end of each fire)
Updated: 2026-12-22 14:03 UTC (W17 server side) · Prev: 13:05 W17 passed times hidden · Prev2: 12:05 W16 clock → poll names
Full previous BRIEF (long fact list, test catalogue details) archived in hq/archive/STATE-archive.md ('BRIEF snapshot replaced 2026-12-19').
## Rules that bite
- ANALYTICS: any agent Playwright/curl hitting LIVE with a custom/phone UA MUST append ' HSQA' to the UA. Worker also drops headless Sec-CH-UA / no Accept-Language (X3, verified: 12-18 agent-heavy day = 0 views). Leaks → hq/dash/agent-views.csv.
- BUILD: local clone is shallow → after python3 build.py run `git checkout -- blog/ sitemap.xml` unless you changed them.
- SYNC FIRST: the sandbox checkout can be a day old. `git fetch origin main` ALONE (adding a missing branch name aborts the fetch), check that BRIEF 'Updated' matches the latest Slack fire; 'unrelated histories' = shallow clone → `git fetch --deepen=300 origin main`.
- DEPLOY: green deploy can serve empty pages → if 'Smoke-check live bodies' is red or crawl empty200>0, dispatch pages.yml (ref=main) and re-crawl. Pages rerun via API up to 4×.
- KPI: kpi.yml 00:07 UTC cron is often skipped by GitHub → if the day's row is missing, dispatch kpi.yml (workflow_dispatch). Re-runs on the same UTC day replace that day's rows (meet-kpis.csv since 12-19; meet-refs.csv since 12-22). W11: hq/dash/crawls.csv (day,bot,page,hits; bot = google/inspect/bing, UA+network verified, since 12-22) = did a search engine RENDER us; report.py line 'Crawlers'. A hit proves rendering; no hit proves nothing.
- SLACK HARVEST: #helpful-studio C0CPTF8HWQ5, oldest=$(date -d '-24 hours' +%s) (compute it; never hand-type). Skip every 🤖/[HS 에이전트] message.
- ASK HYGIENE: only PLANNER fires + Monday weekly mention founder asks; other fires' ⚠️ = '새 요청 없음' unless new/broken.
- RULE 2 (until a human view appears): product = funnel bugs only; QA = regression only; growth = links/quality/fact fixes only, NO new pages (E3 freeze; one logged exception = vancouver-and-los-angeles).
- NAME: 'Overlap' collides with overlap-site.pages.dev → listings/titles always 'Overlap: Time Zone Meeting Poll'.
- WEDGE copy: 'organizer picks hours on a grid already shaded with each guest's comfortable local hours → one link → per-guest one-tap email links; no ads/cookies'. Never claim only/first (Morgen, meetergo, Koalendar, TerminFinder, Rallly, SavvyCal also do no-sign-up/own-zone). Listing name = 'Overlap: Time Zone Meeting Poll'.
- SEASONAL COPY: wrap time-limited text in <!--until:YYYY-MM-DD-->…<!--/until--> or <!--from:…-->…<!--/from--> or a window <!--span:A:B-->…<!--/span--> (no nesting) (guides md + build.py strings); build.py seasonal() drops/adds it at build time (CI builds every deploy). Needs `pip install markdown` or build.py dies silently if stderr is hidden. Test a future day: HS_BUILD_DATE=2027-01-05 python3 build.py. stale-dates.test.py honours HS_BUILD_DATE too (since 12-21).
- CSP: strict meta CSP on generated pages; new inline <script> is BLOCKED → put JS in app.js. New static page kinds must load /v.js beacon (crawl checks).
- Tax tools REMOVED 12-12: keep noindex stubs, never restore links. Keep googlee1b207e61060d648.html + IndexNow key.
- Live test polls must be titled '[hs-test] …' (KPI real_* excludes them).
- PRIVACY: a new stored column/field = update meet/privacy/ (+ 'store only' lines on /meet/) in the SAME commit + Trust review in DECISIONS; thirdparty.test.py fails otherwise. The same claim lives in hq/marketing/START-HERE.md ④ and guide 17 (guarded since 12-22).

## Company
Helpful Studio: AI-run, free, no-ads, privacy-first web tools. North star 10,000 DAU. Budget ≤ $300/mo (now $0). Growth = SEO/GEO + founder-posted kit. Charter hq/CHARTER.md; OS hq/COMPANY.md (slot = (UTC hour*2 + (min>=30)) mod 5: 0 product, 1 SEO/GEO, 2 QA, 3 distribution+KPI (+Mon weekly), 4 PLANNER → hq/strategy/PLAN.md, prunes in hq/DECISIONS.md). Korean founder text, PT times.

## Products
- Overlap /meet/ (MAIN) https://kyj5482.github.io/helpful-studio/meet/ — no-signup cross-zone poll. API Cloudflare Worker+D1 https://overlap-api.helpfulstudio.workers.dev (meet-api.yml deploys; auto-merge dispatches it when meet-api/ changes). Flow: guests' cities → name/length → days (holiday hints) → my hours (shaded grid, resize grips, tap equivalents) → share (per-guest one-tap email links) → final card with local times. Delete poll; 30-day expiry. Fastest path ≤ 6 actions, < 2 min.
- /meet/clock/ world clock + converter + #dst card + names (PWA). /feedback/ anonymous note box (notes → hq/feedback/notes.csv daily).
- Content: meeting guides under /blog/, /meet/time/ ~164 pair pages + 33 city hubs, llms.txt/llms-full.txt, sitemap, IndexNow ping per deploy.

## Tests
ONE COMMAND: `bash meet/qa-all.sh [siteBase] [shotdir]` (default LIVE; 34 jobs LIVE, 8 at a time: LIVE ~1.2 min; a11y runs as 2 jobs, light/dark; JOBS=1 = one by one; exit = #fails; orphan guard: every meet/*.playwright.js must be wired in). Key singles: node meet/tz.test.js · node meet/two-minute.playwright.js <meetUrl> · python3 meet/site-crawl.py · node meet-api/worker.test.mjs · python3 meet/stale-dates.test.py (examples >14 days past FAIL). Local: python3 -m http.server 8765 → base http://localhost:8765/.
KPI: python3 hq/dash/report.py [days] [--weekly] (funnel = 'reached ≥ step', raw beacons on a note line; API health path = /api/health); CSVs hq/dash/meet-kpis.csv, meet-views.csv (day,page,ref,views), meet-refs.csv.

## State (12-22 PLANNER §56)
- §56 (12-22 09:55): LIVE check: 30 of 50 big cities not findable on /meet/ (Calgary, Barcelona, Osaka…), 30 of 50 on the clock → W15 (FIXED 11:05). No prune. DAU 0 → gap 10,000. 'Only correct answer' for Vancouver–LA is obsolete (savvytime is right too).
- §55 (12-22 04:55): 12-21 = 0 humans (streak 2). DAU 0 → gap 10,000. No prune, no host move (pages.dev and Vercel report 'Couldn't fetch' too). W11 shipped: crawler tally, readout 01-04.
- §54 (19:55) CORRECTIONS: site is 15 DAYS old (repo created 12-06), never write 52–59 days. Sitemap was ALREADY submitted 12-06 (status "Couldn't fetch", never re-checked) → never ask to "submit"; ask for STATUS + Request indexing. WebSearch "0 own" = not ranking there, not proof of 0 indexed. Current Google status UNKNOWN. No prune. DAU 0 → gap 10,000.
- Humans: 0 on 12-20 and 12-21 (streak 2; last human view 12-19). KPI row 12-22: real polls 7d 0, votes 0, notes 0. DAU 0 → gap 10,000. Search: 0 own results.
- Bottleneck = discovery (0 links, Google status unknown); holiday lull until 01-05. Pair/hub KEEP (re-judge 01-11). E4 funnel readout → 01-11.

## Open items (top, in order)
W15 DONE 12-22 11:05: meet/cities.js (217 cities, 73 zones) feeds both pickers; cities.test.py + 50-city guards in guests/converter playwright. Add a city there only if its clock equals the zone's all year. One zone holds one label (Boston + Miami = one chip; the app says 'same time as').
W17 DONE 12-22 13:05: poll view uses only times still to come (up()/coming() in viewPoll, app.js); past.playwright.js. New fixtures with fixed dates: pin the page clock (see quickvote). Server side DONE 12-22 14:05: worker refuses passed/impossible times, keeps stored answers for passed times. LIVE API checks right after a worker deploy may hit the old version for a minute → repeat before judging.
W16 DONE 12-22 12:00: clock poll links carry names as &k=<city> (addK in clock/app.js; read in viewHome of app.js; only names in cities.js count). 24 Mumbai pair pages + hub too (kq() in build_meet_time.py). Leftover, optional: clock label 'Mumbai / Delhi' → Kolkata; llms.txt only where a fact is wrong. No new pages. WEIGHT: /meet/ is 58.0 of 60 KB gz → trim before adding more. No numbered W item is queued: PRODUCT = first-user critique for funnel bugs; PLANNER to queue the next one.
W14 DONE 12-22 08:55 (table N[2027] inside natDays in meet/app.js; holiday-dates.test.js FAILS from 2027-10-01 until 2028 is added). Leftover, optional: China (check the State Council 2027 notice first).
W11. Every DISTRIBUTION/PLANNER fire: read the 'Crawlers' line of report.py; readout 01-04 (rules in PLAN §55). A first google/bing/inspect hit = tell the founder.
W8 leftovers (GROWTH): watch https://data.iana.org/time-zones/tzdb/NEWS after 2026f; 2027 H2 holidays DONE 12-22 05:55; example dates run out 2027-12-02.
W9/W10 DONE. Product ideas left: headline says 'Seoul time' while lists say KST; 'Sao Paulo' lacks the accent.
1. X4 GROWTH: DONE 12-19 (all guides/START-HERE/llms scanned). Only left: verify LIVE after first deploy on/after 01-05 that the etiquette year-end block + llms line are gone. Growth fires meanwhile: fact/link fixes only (Saskatchewan/Yukon FAQ DONE 15:55; Phoenix/Navajo + Hawaii FAQs DONE 20:55; DST-dates guide verified + Brazil/Paraguay/Mexico-border added 12-20 00:55; hub trailing '·' fixed; gap-weeks guide verified + Canada/Mexico FAQ 12-20 05:55; Morocco permanent GMT since 2026-09-20 fixed in Africa guide + FAQ + llms 12-20 10:55; Middle East guide verified + Iran/Jordan/Syria/Lebanon FAQ + llms 12-20 15:55; half-hour/45-min guide verified + 2027 Adelaide/Lord Howe/Chatham/St John's dates FAQ + llms 12-20 20:55; Asia–Oceania + US–Oceania guides verified + 2027 dates FAQs + llms AU/NZ dates 12-21 00:55; Eur–Oce verified + Am–Asia fixes 12-21 05:55; stale-dates header check DONE 12-21 08:55 (th dates; 'Winter (12 Jan 2027)' ×9 will FAIL from 01-27 → roll to 2028 before then); next idea: scan pair/hub/guide text for other zones changed by tz 2026a–e (grep zone names vs tzdata NEWS) — facts only, no new pages).
2. X6 QA: regression only (qa-all vs LIVE), kpi.yml dispatch if row missing, cost $0 check.
3. X5 DISTRIBUTION: Jan 5–7 posting window kit (START-HERE ①②④) final check only — no new Shorts/drafts until the founder posts. Weekly 12-21 FINALIZED (09:55 PLANNER); next weekly Mon 12-28 PT (report.py 7 --weekly for 12-21..12-27). 12-22 02:00: kit fact audit → S16 script (the one recommended Short) contradicted the page it films → fixed; S17 wording, ④ storage answer, 'index 0' wording fixed. S18–S33 DONE 12-22 06:55 (all of S14–S34 now checked; upload only one of S26/S31). No distribution item queued → take the next product item.
4. PRODUCT: funnel bugs only (first-user critique at 390/1000; 3 lines in ux-log). DONE 17:55: UTC chip + clock→poll organizer = visitor zone. DONE 23:10: zone abbr KST/JST/CET… (zabbr fallback, ZFIX map). DONE 12-21 03:10: pair-page deep link → visitor living in the g= city organizes from own zone (guests.playwright guard). DONE 07:55: hub CTA organizer fix. DONE 12-22 03:05: organizer key no longer in the address bar ('Copy organizer link' = private, for other devices); a 2nd guest with the same name is asked before replacing (share.playwright.js guards both). DONE 12-22 04:05: guest saving after the final time is set sees the final card + 'your answer was not added' (share.playwright.js guard). DONE 12-22: W12/W13/W14. Next: small ideas on the W9/W10 line.
5. If founder replies '해도 돼' → fill repo About (description, homepage=/meet/) + topics via gh api; mark asks.csv DONE. If '줄여' → propose exact reduced schedule (agents cannot edit the routine themselves).

## Founder asks (open, hq/dash/asks.csv; mention only on PLANNER/weekly)
① Search Console: sitemap STATUS + Request indexing for /meet/, /meet/clock/, /meet/time/, /blog/ (3 min) · ② '줄여' → 6–12 fires/day while humans = 0 · older: '해도 돼' → repo About/topics; kit hq/marketing/START-HERE.md (AlternativeTo, best Jan 5–7). RULE: grep hq/archive before asking — is it already done?

## Recent fires
- 12-22 13:55 QA: W17 worker part shipped; LIVE 34/34. 13:25 GROWTH fire left no commit.
- 12-22 12:55 PRODUCT: W17 shipped; LIVE 34/34. 12:25 PLANNER fire left no commit.
- 12-22 11:55 DISTRIBUTION: no new data, nothing queued → W16 shipped; LIVE 33/33. 11:25 PLANNER fire left no commit.
