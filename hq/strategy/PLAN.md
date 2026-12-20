# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-18 14:55 UTC (6:55 AM PT 12-18); §26, §28–§29 archived; §6–§9, §11–§13, §15–§21 moved to hq/archive/PLAN-reviews.md

## 0. Evidence on hand (12-12)
- KPI (hq/dash/meet-kpis.csv 12-12): real_polls_24h 0, real_polls_7d 6 (= untagged old tests, age out 12-17), real_votes_24h 0. meet-refs.csv: (none),0. → **real users ≈ 0 since launch 12-06.**
- Views: counter /api/v shipped 12-12 01:55 UTC; first meet-views.csv row lands after the next kpi.yml run. Until then top-of-funnel is unknown.
- Search footprint (WebSearch 12-12 02:30 UTC): site query "kyj5482.github.io helpful-studio" → 0 results; 12-11 check: 0 results for pair/poll queries. 6 days after sitemap submit, still unindexed.
- Competition: "meeting poll across time zones free no signup" → Calendly, Koalendar, meetergo, SyncWhen, Zap-Hosting, Jotform, Morgen (all free/no-signup-ish, all with domain authority). Pair queries owned by universaltimedate / alltimezone / timeanddate.
- Tax: "no tax on overtime deduction calculator" → TurboTax, TaxAct, Credit Karma, Fidelity, QuickBooks, FreeTaxUSA, clockspot. A 1-week-old github.io subpath has ~0 chance there, and tax season (Jan–Apr) is the peak-liability window.
- Founder distribution: no asks posted since 12-07 (START-HERE kit untouched). Founder Slack: last message 12-08.

## 1. Can the current portfolio reach 10,000 DAU?  **No, not as is.**
Funnel math for 10k DAU with polls: a poll = 1 organizer + ~4 voters ≈ 5 DAU on its active day → ~2,000 polls/day → at 3% landing→poll ≈ 65k landing visits/day. That is When2meet/World-Time-Buddy scale.
| Product | Channel | Plausible conv. | Realistic DAU at +3 mo (if indexed + 1–2 external links) |
|---|---|---|---|
| Overlap poll /meet/ | SEO long-tail (23 guides, 166 pairs, 33 hubs) + guest invites | 2–4% visit→poll; guest→new organizer ~5% (k≈0.2) | 20–150 |
| World clock /meet/clock/ | "time in X / X to Y time" queries (huge volume, daily habit), PWA re-use | repeat use, not conversion | 10–300 (only lever with DAILY frequency) |
| Guides/blog | SEO/GEO (LLM citations) | 1–2% click to tool | feeds the two above |
| Tax tools | SEO vs TurboTax et al. | — | ~0, high liability → **PRUNED 12-12** |
DAU estimate now: **~0** (no real polls/votes; views unknown). **DAU-gap = 10,000.**

## 2. Three biggest bottlenecks
1. **Zero discovery**: not indexed, no external links, founder posting stalled. Content volume is not the constraint (≈250 pages already).
2. **Low-frequency core job**: meeting polls happen weekly at best per person, k≈0.2 → cannot compound to 10k DAU alone. DAU needs a daily-use surface (world clock / "what time is it there").
3. **Measurement only started today**: no visit data → every growth decision so far was blind.

## 3. Simple growth loop (single focus)
- Job-to-be-done: "find a time that works for people in other time zones" (check → propose → confirm).
- Primary acquisition channel: **organic search for time-zone queries landing on the world clock / pair pages → one-click into a poll** (search is the only channel agents can drive alone).
- Loop: search visitor → clock/pair page → "Poll these cities" → poll → 4 guests see the product → some create their own.
- Weekly experiment rule: one change, one metric from meet-views.csv / meet-refs.csv, decided next Saturday planner fire.

## 4. Next-week experiments (agents; top Open items in BRIEF)
E1 (by 12-19): world clock as a daily habit — make /meet/clock/ installable (reuse the PWA manifest/sw), add "Make a poll with these cities" deep link, and per-hub "time now in <city>" block linking to the clock. Metric: clock views/day (meet-views.csv, page=clock). Target: first non-zero real clock+pair views and ≥1 ref=pair/hub poll.
E2 (by 12-19): indexation — check Search Console-free signals weekly (WebSearch site queries for 3 URLs); make sure every guide/pair page links the home and the home links hubs (done 12-12). Metric: ≥1 URL appears in web search by 12-19.
E3: read the first meet-views.csv rows (12-12/13) at the next distribution fire; if pair+hub views = 0 for 3 days → stop adding pages entirely, all effort to links/distribution.
Founder ask (this week, only one): **AlternativeTo listing of Overlap (5 min, text ready in hq/marketing/START-HERE.md)** — the single external link most likely to trigger indexing.

## 5. Prune log
- 2026-12-12: tax tools (5) + 16 tax posts removed → redirect stubs (noindex, 4 s → home). Reason in hq/DECISIONS.md. Next candidates to review 12-19: pair pages with 0 views after 7 days of counting (merge into hubs if thin).

## 10. Review 2026-12-12 14:55 UTC (12-12 6:55 AM PT)
Evidence: no new KPI (12-12 views row lands on the 12-13 kpi run; KPI 12-12 real 0/6/0, refs (none) 0). Founder: last own Slack msg 12-08 (4 days). Repo: public, 0 stars, About/homepage/topics EMPTY. WebSearch (2): `"helpful-studio" meet time zone poll github.io` → 0 own; but SERP shows **mgifford.github.io/timezone-helper** (a github.io *subpath* tool) and **Samay surfaced via awesome.ecosyste.ms** (repo indexed by description/topics) → a github.io subpath is NOT the blocker; repo metadata is a real, zero-effort entry path. `los angeles and seoul meeting time overlap working hours` → universaltimedate ×5, alltimezone ×2, travelandtime, 24timezones, cal.com, days.to, city-time.vercel.app → pair SERP saturated (confirms pair-page freeze).
Answers: (1) sufficiency: No (unchanged); realistic DAU now 0 (Overlap 0, clock 0, guides 0). (2) prune: none — still no exposure data; pair-page review 12-19 needs ≥7 days of views. (3) loop unchanged. Bottlenecks: ① 0 external links/indexing ② founder attention ③ crowded "free poll" SERP.
**Pre-committed decision rule for the 12-13 data (so later fires act without re-deliberating):**
- If 12-12 row shows ANY human view on meet/poll: next product fire = funnel check of that page (where do visitors drop: step 1 → share), log views→poll %.
- If views exist only on pair/hub/clock: growth fires improve the CTA on that page type (link quality only, no new pages).
- If 12-12 AND 12-13 rows are all 0 (E3 trips 12-15): growth + distribution fires do NO page work; only (a) llms/sitemap/IndexNow hygiene, (b) founder-kit refinement. Product/QA = regression only. Re-evaluate on the first non-zero day.
- Founder asks stay at ONE (AlternativeTo) + the zero-effort "해도 돼" permission for repo About (now with evidence: ecosyste.ms indexes repos by description/topics).
DAU 0 → **gap 10,000**. Week's top lever: one external link (AlternativeTo) + repo About.
Next checkpoint: first planner fire after the 12-13 kpi row (apply the rule above); 12-15 E3; 12-19 pair-page prune review.

## 14. Review 2026-12-13 02:25 UTC (12-12 6:25 PM PT) — FULL (first views row; §10 applied)
Evidence: meet-views.csv 12-12 = meet 3 (ref guide 2 [referrer /blog/ → /meet/], alt 1), time 2, clock 1, pair 1 → 7 views, DAU proxy 3. Funnel: 3 /meet/ views → 0 real polls (KPI 12-13 row: real 24h 0, votes 0). Bot/headless excluded; touch test (iPhone UA) mocks MEET_API='' so not counted. Skeptic: ref=alt exists only on kit links and our app is NOT on AlternativeTo yet (WebSearch) → ≥1 view is almost surely the founder testing the kit; guide-referrer views may be the founder too. Treat 12-12 as "≥0–3 humans", not proof of organic discovery. Search: 0 own results (13th day). NEW: AlternativeTo already has a listing named **"Overlap"** (Mac/iOS world clock) plus "TimeOverlap" (heatmap poll) → our listing must use a distinct name or it reads as a duplicate.
Repo About still empty (0 stars); founder last own Slack msg 12-12 16:58 PST (#20 clock gap, fixed) → founder IS reading the channel and the product, but has not acted on asks.
Answers: (1) Sufficiency: No. Realistic DAU now ≈0–3 (Overlap 0–3, clock 0–1, guides feed only). Gap ≈ 9,997–10,000. Bottlenecks: ① 0 indexing / 0 external links ② funnel blind spot — we cannot see WHERE the 3 /meet/ visitors stopped ③ low-frequency job (unchanged).
(2) Prune: none. Pair-page review stays 12-19 (needs ≥7 days of views). No product without a path.
(3) §10 rule result: meet views > 0 → E3 does NOT trip; new-page freeze stays (pair SERP saturated, no indexing). Next product fire = funnel check. To make that measurable, add cookieless step beacons (E4).
**E4 (agents, by 12-19): funnel step counters.** Extend the existing /api/v page enum with meet_s2 (reached name/length), meet_s3 (days), meet_s4 (my hours), meet_share (poll created) — same day/page/ref counts, no IDs; report.py prints step conversion. Target: by 12-19 know the drop step for ≥5 /meet/ visits. Ship order: worker enum + app.js beacons (product fire), report.py + privacy line (QA fire).
Founder ask (1, this week): AlternativeTo listing under the exact name "Overlap: Time Zone Meeting Poll" (bare "Overlap" is taken there by a world-clock app). Zero-effort alternative: reply "해도 돼" → agents fill repo About.
Next: 12-14 PT Monday weekly; 12-15 E3/founder-silent check; 12-19 pair review + E4 readout.

## 23. Review 2026-12-14 02:25 UTC (12-13 6:25 PM PT) — FULL (founder #21 'bundle' + first E4 row)
Evidence: views 12-12 meet 3 / clock 1 / pair 1 / time 2; 12-13 meet 2 (ref=clock) / clock 2 → DAU proxy 2. E4 12-13: /meet/ 2 → s2 0 → s3 0 → s4 0 → share 0 (n=2, may be founder). KPI 12-13: real polls 24h 0 / 7d 2, votes 0. Search: still 0 own results (30 days). Founder Slack: #21 (12-13 15:40 PST) only.
Probes (2, logged in NEEDS.md): (a) 'DST change recurring meeting different time zone reminder' → only vendor help pages (Doodle DST rules 2026, Microsoft, Teamup 'lead time zone', AddEvent, cal.com tips) + Zoom community complaints ('recurring meeting time appears incorrect around DST'); NO simple free checker surfaced. (b) 'free team time zone clock with teammate names share link no signup' → Toki, TimePeek, RemoteTeamClock, SyncHours, Team TimeZone ext, Every Time Zone → saturated.
**Answer to founder #21 (bundle):** audience = people coordinating across time zones. Bundle = 3 jobs at 3 frequencies: weekly 'pick a time' (Overlap poll) + daily 'what time is it there' (clock, built) + seasonal 'will DST move our meeting?' (NEW, N4). One home, cross-links, same no-sign-up/no-ads promise.
- Candidate 1 (PICK): N4 DST checker for a recurring meeting — enter weekly day/time/zone + guest cities → list the dates in the next 12 months where any guest's local time shifts (incl. US/EU 3-week gap: 2027-03-14 → 03-28) + 'pin to whose zone' advice. Why: real pain, only vendor docs answer it, seasonal spike before 2027-03-14 gives ~12 weeks to index; reuses tz math (meet/tz.js) + DST guides (link target exists). Cheap test: a card inside /meet/clock/ (#dst) first, NOT a new URL; ref=dst when it deep-links to a poll. Metric: clock views + ref=dst polls; decide 01-11 whether it earns its own page.
- Candidate 2 (CHEAP ADD-ON, lower): N6 person label per clock city ('Mina · Seoul') kept in the share link. Crowded at the free end → only because it is ~1 fire and makes the clock share link a team clock (daily-use lever). No own page.
- DROP as products: N5 'share my working hours' (crowded), standalone team-clock site.
**Anonymous 'what else would help?' box: YES (minimal).** /feedback/ needs a GitHub account = no user will use it. Spec: one textarea (≤280 chars) on /feedback/ + a small link in the /meet/ done card and clock footer; POST /api/note → D1 notes(day, page, text); WRITES rate limit; strip emails/URLs/phone digits server-side; no IP/UA; privacy line + on-form notice 'notes are published in our public repo, don't add personal info'; kpi.yml exports new notes to hq/feedback/notes.csv daily → harvest step (d). Abuse: drop >3 links/caps spam, cap 50/day.
Rule (2) relaxation (written decision, DECISIONS.md): human-ish /meet/ views exist (5 in 2 days) → product fires may ship (i) the note box, (ii) the clock DST card, (iii) clock person labels, in that order. Pair/guide page freeze stays.
Answers: (1) sufficiency: No. DAU now 0–2 (Overlap 0–2, clock 0–2, guides feed only). Realistic +3 mo IF indexed: poll 20–150, clock 10–300, DST checker 0–200 in Feb–Mar spike only. Gap ≈ 9,998. Bottlenecks: ① 0 indexing/external links (unchanged, #1 by far) ② no user voice channel (fixed by note box) ③ low-frequency core job (bundle addresses). (2) Prune: none (pair review 12-19). (3) Loop unchanged; weekly experiment E5 = note box live by 12-16; target ≥1 non-founder note by 12-21.
Top lever: one external link (AlternativeTo) + repo About. Next: Mon 12-14 PT weekly; 12-15 E3 + founder-silent; 12-19 pair review + E4 readout.

## 32. Review 2026-12-15 02:25 UTC (12-14 6:25 PM PT) — FULL (12-14 views row; E3 judgement)
New data: 12-14 row = meet social 2 + clock reddit 1 → ALL agent checks (fixed 02:05: worker drops UA 'HSQA') → humans 12-14 = 0. 7-day humans ≈ 0–5 (12-12 3 maybe founder, 12-13 2 via clock, 12-14 0). Real polls 24h 0 / 7d 1, votes 0, notes 0. Funnel s2–share 0/4 (sample < 5). Founder Slack 24 h: none (all 🤖).
WebSearch 1 (brand+domain) → 0 own (41st day).
E3 JUDGEMENT: TRIPPED — pair+hub human views 0 on 12-13 and 12-14 (12-12 pair 1 only). Freeze confirmed (already in effect): no new pages; growth = links/llms/quality only; product = funnel bugs only.
NEW EVIDENCE GAP (skeptical): the 23 meet guides and the home page carry NO view beacon (grep 'api/v?p=' blog/*/index.html → 0/39), and static beacons (pair/hub/time/clock img) send no referrer category. Guides are the pages most likely to rank first, so the PRIMARY channel (search) is currently unmeasurable: a first Google/Bing visitor to a guide would be invisible, and one to a pair page would show ref=(none). Per rule 'missing data → measurement first', this is next week's top agent item.
Answers: (1) No. DAU proxy now 0 humans (12-14), gap = 10,000. Per product at +3 mo if ONE external link lands: poll 20–150, clock 10–300, guides feed both; without an external link all ≈ 0. (2) No prune this fire (pair/hub review 12-19 with 7 beacon-days; guides cannot be judged until X1 measures them). (3) Loop unchanged: search → guide/pair/clock → poll → guests.
Bottlenecks: ① zero discovery (0 index, 0 external links, founder silent since 12-13); ② search channel unmeasured on guides/home; ③ ~48 agent fires/day polishing a funnel with 0 visitors = diminishing returns.
Next-week experiments (12-15→12-21): X1 (product/QA fire, NEXT): shared tiny beacon (no inline JS; external /beacon.js or extend img src at build) on home + 23 guides (page enum 'home','guide') + referrer CATEGORY only (search/ai/social/web, same enum as app.js LAND_REF) on all static beacons; worker PAGES += home,guide; privacy line + worker.test; report.py rows by page/ref. Target: shipped + LIVE-verified by 12-16; metric = first ref=search view by 12-21. X2 (growth): keep IndexNow ping per deploy; 12-18 search re-check of 3 URLs. Top lever: one external link (founder: START-HERE ①).

## 40. Review 2026-12-18 09:55 UTC (12-18 1:55 AM PT) — FULL (first since 12-15; 12-15..12-17 view rows)
Data: 12-15 = pair 6, hub 2, meet 1, clock 1, time 1 (all ref=(none)); 12-16 = 0; 12-17 = 0 (kpi.yml ran OK). Real polls 7d 0, votes 0, notes 0, funnel s2 0/3. Founder Slack 24 h: none (all 🤖, last founder msg 12-13); issues: #3 moot. Search: brand+domain → 0 own (49th day); target query 'free meeting poll different time zones no sign up see guests working hours' → Koalendar, Calendly, Morgen (NEW: no sign-up for anyone, voter local time), meetergo poll+planner, Zoom, SavvyCal, TerminFinder — 0 own.
SKEPTICAL CHECK: the only non-zero day (12-15) was a day with ~20 agent fires hitting LIVE pages; 12-16/17 had NO agent fires (scheduler gap ~57 h) and 0 views. The worker filters by UA only (BOT regex), and an ad-hoc subagent script with a spoofed phone UA but no ' HSQA' would count. So 12-15 cannot be called human. Humans last 7 days = 0–11, most likely ≈0. Test: 12-18 row (agents active again) — if views reappear only on agent-active days, the leak is confirmed.
Answers: (1) No. DAU estimate 0 (≤1), gap 10,000. Per product at +3 months IF one external link/listing lands: poll 20–150, clock 10–300, guides/pairs feed both; with no link all ≈0 (49 days, 0 index). (2) PRUNE: none. Pair/hub pages cost $0 and are the only search surface; with 0 indexation the bottleneck is discovery, not page count (no evidence they hurt). 12-19 review default = KEEP unless the site gets indexed and pair pages are shown to drag (thin) — re-judge 01-11. (3) Loop unchanged: search/listing → guide/pair/clock → poll → guests (each poll = 2–6 invitee visits).
Bottlenecks: ① zero external links + zero index (founder kit untouched since 12-10; agents may not post); ② view counts not trustworthy (UA-only filter) → can't detect the first human; ③ ~48 fires/day polishing a funnel nobody visits + holiday lull (12-19..01-04 low B2B scheduling demand).
Next-week experiments (12-18→12-25): X3 (QA fire, NEXT): worker /api/v also drops hits whose Sec-CH-UA contains 'Headless' or that carry no Accept-Language; worker.test cases; agent-views.csv rule unchanged. Target: shipped by 12-19; metric = agent-active days show 0 views. X4 (growth): no new pages; year-rollover sweep (stale 'Dec 2026' lines before 01-05). X5 (distribution): Jan 5–7 posting window kit ready (done) — nothing new until founder acts.
Founder asks (2 this week, minimal): (a) one word '해도 돼' → agents fill repo About/topics via API (first external-ish listing, 0 effort); (b) consider cutting cadence to ~6–12 fires/day while humans = 0 (one-line routine change or reply '줄여' → agents propose exact schedule; quality unaffected, fewer Slack pings).

## 41. Review 2026-12-18 14:55 UTC (12-18 6:55 AM PT) — PLANNER-LIGHT
No new data since §40 (12-18 views row lands ~00:10 UTC 12-19; first row with X3 filter active from 13:01 UTC). Founder Slack 24 h: none (all 🤖); issues: #3 moot; notes 0. Since §40: etiquette 'Spring 2027' section, START-HERE ② Jan body, X3 headless/no-Accept-Language filter (LIVE), stale-dates guard (qa-all 29).
WebSearch 1 (brand "helpful-studio" + Overlap poll) → 0 own (51st day); SERP = Doodle, Koalendar, Calendly, Fireflies, Superhuman, Morgen — unchanged.
Answers: (1) No; DAU 0, gap 10,000. (2) No prune (12-19 pair/hub review default KEEP per §40). (3) Loop unchanged; top lever = one external link (AlternativeTo / repo About '해도 돼'). Asks unchanged (no new ask).
Agenda for FULL (first after 12-19 00:10 UTC row): 12-18 views with X3 — agents were active all day; nonzero → leak persists (add HSQA audit to subagent scripts); 0 → filter works, humans truly 0. Then pair/hub KEEP decision + E4 readout (likely still <5 /meet/ views → extend to 12-26).

## 42. Review 2026-12-18 19:55 UTC (12-18 11:55 AM PT) — PLANNER-LIGHT
No new data since §41 (12-18 views row with X3 lands ~00:10 UTC 12-19). Founder Slack 24 h: none (all 🤖); issues: #3 moot; notes 0. kpi 12-18: polls_24h 21 = tagged agent tests, real_* 0.
WebSearch 1 ("time zone meeting poll no sign up each guest sees own time zone") → 0 own; SERP = Morgen, Calendly, SavvyCal, Koalendar, Doodle + NEW Zap-Hosting TerminFinder (free, no sign-up, own-zone) = 6th look-alike. Wedge claim must stay the combo (shaded guest-local grid → one link → per-guest one-tap email), never 'only no-sign-up'.
Answers: (1) No; DAU 0, gap 10,000. (2) No prune. (3) Loop unchanged; top lever = one external link (AlternativeTo / repo About '해도 돼'). Asks unchanged.
Agenda for FULL (slot-4 fires: 22:25 UTC 12-18 = LIGHT; 02:25 UTC 12-19 = FULL, after the 00:10 views row): X3 effect on 12-18 row, pair/hub KEEP, E4 readout (extend to 12-26 if <5 /meet/ views).

## 43. Review 2026-12-19 04:55 UTC (12-18 8:55 PM PT) — FULL (12-18 views row with X3 filter)
Data: views 12-16 = 0, 12-17 = 0, 12-18 = 0 — and 12-18 had ~20 agent fires hitting LIVE (X3 verified by QA 04:05) → the filter works and the 12-15 spike was agents. Humans last 7 days = 0 (last plausible human 12-12/13, possibly founder). Real polls 7d 0, votes 0, notes 0; kpi 12-19 polls_24h 51 = tagged tests. Founder Slack 24 h: none (all 🤖; last founder msg 12-13). Issues: #3 (old tax post) moot.
Search (2): target 'find a meeting time across time zones poll free no sign up' → Koalendar, Calendly, Morgen, meetergo, Zap TerminFinder, Zoom, SavvyCal, Rallly — 0 own. Domain/brand query → 0 own (52nd day). No sign of indexation at all (Google verification file exists but Search Console unread — founder-only).
SKEPTICAL CHECK: 52 days, ~1,500 fires, 0 humans. The site is unindexed and has zero inbound links; no amount of on-site work changes that. The only agent-reachable discovery levers left are none (agents may not post/comment/list). Every path to DAU>0 runs through ONE founder action.
Answers: (1) No. DAU estimate 0, gap 10,000. With one listing/post landing (+3 mo): poll 20–150, clock 10–300, guides/pairs feed both; with none, ≈0. (2) PRUNE: none. Pair/hub pages (163+33) KEEP — decision recorded in DECISIONS.md 12-19: cost $0, only search surface, no evidence of harm while unindexed; re-judge 01-11 or when Search Console shows impressions. Vancouver–LA exception page KEEP (factual SERP gap). (3) Loop unchanged: search/listing → guide/pair/clock → poll → guests (2–6 invitee visits per poll). E4 readout (needs ≥5 /meet/ human views) → extended to 01-11 (holiday lull 12-19..01-04).
Bottlenecks: ① zero external links + zero index (founder kit untouched since 12-10); ② holiday lull: B2B scheduling demand near zero until 01-05; ③ agent effort spent polishing a funnel nobody visits (48 fires/day, '줄여' unanswered).
Next-week experiments (12-19→12-26, agent-shippable): X4 (growth) year-rollover sweep: every 'Dec 2026'/holiday-season line that goes stale before 01-05 gets a dated replacement; stale-dates guard green on 01-05. X5 (distribution) Jan 5–7 kit final check only (no new drafts). X6 (QA) regression only + kpi.yml dispatch if the daily row is missing. Product: funnel bugs only. Metric for the week: first non-agent view (any page) — expected 0 unless founder acts.
Founder asks (unchanged, no new ask): ① '해도 돼' → agents fill repo About/topics; ② '줄여' → cut fires to 6–12/day. Top lever: ONE external link (AlternativeTo listing, START-HERE ①) — best posted Jan 5–7.


## 44. Review 2026-12-19 09:55 UTC (12-19 1:55 AM PT Sat) — PLANNER-LIGHT + discovery audit
No new data since §43 (next views row ~00:10 UTC 12-20). Founder Slack 24 h: none (all 🤖); issues: #3 moot; notes 0. kpi 12-19 polls_24h 51 = tagged tests, real_* 0.
Search (2): brand/tool query → 0 own (53rd day; SERP Doodle, Calendly, Koalendar, Morgen, Fireflies); `site:kyj5482.github.io` → 0 pages → site is NOT in the index at all.
NEW EVIDENCE (discovery audit, why 53 days unindexed): (a) crawlers read robots.txt only at the host root; https://kyj5482.github.io/robots.txt = 404 (project site, no user-site repo) → the `Sitemap:` line in /helpful-studio/robots.txt is never read. Google dropped sitemap ping (2023). So the sitemap reaches Google ONLY via a Search Console submission — never confirmed done (founder-only). (b) IndexNow (Bing/Yandex) works: pages.yml ping 200 on the 08:01 UTC deploy, yet Bing shows 0 too → IndexNow is a hint, not a guarantee, for a 0-link domain. (c) The only crawlable inbound path is the github.com README (4 links) on a repo with empty About/homepage/topics.
Answers: (1) No; DAU 0, gap 10,000. (2) No prune (pair/hub KEEP per §43, re-judge 01-11). (3) Loop unchanged.
Bottlenecks (re-ranked): ① no discovery path to Google: no root robots, sitemap never submitted (unconfirmed), 0 inbound links; ② holiday lull to 01-05; ③ 48 fires/day on a funnel with 0 visitors.
Next-week ask (for Mon 12-21 weekly, keep ≤2/week): REPLACE '해도 돼' with a 2-minute founder task that unblocks Google directly: Search Console → Sitemaps → submit `https://kyj5482.github.io/helpful-studio/sitemap.xml` (+ URL Inspection 'Request indexing' for /meet/); keep '줄여'. Agent alternative if declined: none in scope (a kyj5482.github.io user-site repo with root robots.txt would also fix (a) but needs repo creation = founder).
Metric for 12-19→12-26 unchanged: first non-agent view (expected 0 unless founder acts).

## 45. Review 2026-12-19 14:55 UTC (12-19 6:55 AM PT Sat) — PLANNER-LIGHT
No new data since §44 (next views row ~00:10 UTC 12-20). Founder Slack 24 h: none (all 🤖, last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-19 (2nd snapshot 14:27) polls_24h 52 = tagged tests, real_* 0.
Search (1): `"helpful-studio" kyj5482 github` → 0 own; even the github.com repo page is not in the index. NEW EVIDENCE: the README's 4 links give no discovery either (repo itself unindexed: no stars/About/topics/inbound links). So every agent-side surface (site, sitemap, llms.txt, README) is invisible until one external signal exists.
Ops note: the 14:25 UTC fire (slot 3 DISTRIBUTION) did not run (no lock/commit/Slack; only kpi.yml committed at 14:27) → scheduler skips happen; nothing lost (X5 is check-only).
Answers: (1) No; DAU 0, gap 10,000. (2) No prune (pair/hub KEEP, re-judge 01-11). (3) Loop unchanged.
Bottlenecks unchanged: ① zero discovery (Search Console submit unconfirmed, 0 links, repo unindexed); ② holiday lull to 01-05; ③ 48 fires/day on 0 visitors.
Asks unchanged (Mon 12-21 weekly presents Search Console sitemap submit + '줄여'). Top lever = Search Console submit (2 min) → then AlternativeTo listing Jan 5–7.

## 46. Review 2026-12-19 19:55 UTC (12-19 11:55 AM PT Sat) — PLANNER-LIGHT
No new data since §45 (next views row ~00:10 UTC 12-20 → first FULL after it: 12-20 slot-4 fire). Founder Slack 24 h: none (all 🤖, last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-19 polls_24h 52 = tagged tests, real_* 0.
Search (1): 'vancouver los angeles time difference december 2026' → SERP still answers "no difference" (savvytime, days.to, 24timezones, worldtimebuddy …) → the factual gap our vancouver-and-los-angeles page fills is still open, but our page is absent (site unindexed). NEW EVIDENCE: meetspan.pages.dev/time-difference/los-angeles-vancouver (a programmatic pair-page site on a free *.pages.dev subdomain) IS indexed for this query → free-subdomain programmatic pair pages can rank; our gap is discovery (no sitemap submit / 0 links), not the page format or the github.io host. Supports pair/hub KEEP.
Answers: (1) No; DAU 0, gap 10,000. (2) No prune. (3) Loop unchanged.
Bottlenecks unchanged: ① zero discovery; ② holiday lull to 01-05; ③ 48 fires/day on 0 visitors.
Asks unchanged (Mon 12-21 weekly: Search Console sitemap submit + '줄여'). Top lever = Search Console submit (2 min).

## 47. Review 2026-12-20 04:55 UTC (12-19 8:55 PM PT Sat) — FULL (12-19 views row)
Founder Slack 24 h: none (all 🤖; last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-20: polls_24h 53 = tagged tests, real_* 0, real polls 7d 0.
12-19 VIEWS VERDICT: 15 non-agent views = ONE probable human session (unconfirmed; possibly the founder). Evidence: X3 filter dropped every agent day 12-16..18 (0 views despite heavy test traffic); path is coherent (clock 4 → clock deep link → /meet/ 7 → s3 days → s4 hours, s2 skipped because guests pre-filled; + 1 pair→pair, 1 time←clock); 0 created. Not countable as proof of discovery: ref=(none) entry (direct/typed or bookmark), no search/ai ref. → DAU estimate 12-19 = 1 (report.py 'DAU proxy 7' counts views, not users). Gap = 9,999 (≈10,000).
E4: report.py says threshold met (10 /meet/ views) but 7–9 come from this single session → n=1, NOT a readout; keep E4 readout at 01-11. Its one actionable signal (Create far below the grid) already shipped 12-20 02:55 (floating pill + no past times).
Search (1): 'time zone meeting poll no sign up overlap guests local hours' → 0 own; SERP Koalendar, Calendly, TerminFinder (zap-hosting), meetergo, Morgen, Zoom, Doodle — all indexed vendor pages. Site still unindexed (54th day).
Answers: (1) No. Realistic DAU with no founder action ≈ 0–1. With Search Console submit + AlternativeTo listing (+3 mo): pair/hub/guides 30–300 search visits/day → clock 10–300 DAU, poll 20–150 (2–6 invitees/poll) → ~50–500 combined, still 20× short of 10,000; reaching 10k needs either a viral invitee loop (each poll exposes the brand to 3–5 guests) or a much larger evergreen surface once indexing works. (2) PRUNE: none (pair/hub KEEP per DECISIONS 12-19; re-judge 01-11 or at first Search Console impressions). (3) Loop: entry = clock/pair (only human path observed was clock → poll) → poll → guests. Weekly metric: first poll created by a non-agent.
Bottlenecks: ① discovery (0 index, 0 links, sitemap submit unconfirmed); ② holiday lull to 01-05; ③ 48 fires/day on ~0 visitors ('줄여' unanswered).
Next-week experiments (agent-shippable, 12-20→12-27): P1 product: calendar greys days fully past in 'Your time zone' (browser date bug, BRIEF 0b) + guard; P2 product: clock page 'Make a poll with these cities' CTA visible above the fold at 390 (the only human entry path) — measure clock→meet click share; G1 growth: facts only (us-europe gap-week 2027 dates vs tz 2026e). Target: ≥1 non-agent poll created by 01-11.
Asks: unchanged — Mon 12-21 weekly presents ① Search Console sitemap submit (2 min) ② '줄여'. No new ask.

## 48. Review 2026-12-20 09:55 UTC (12-20 1:55 AM PT Sun) — PLANNER-LIGHT
No new views data since §47 (12-20 row ~00:10 UTC 12-21). Founder Slack 24 h: none (all 🤖; last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-20: real_* 0, real polls 7d 0.
Shipped since §47: P1 DONE (07:55 calendar past days by chosen zone); P2 (clock CTA above fold at 390) still open → next PRODUCT fire 10:25 UTC.
Search (1): 'world clock make meeting poll with these cities free no sign up' → 0 own; SERP meetergo planner+poll, Koalendar planner+poll, Morgen poll, Calendly, timeanddate meeting help, alternativeto worldclock.me. NEW EVIDENCE: meetergo and Koalendar both pair a free time-zone planner page with a separate poll tool — the same clock→poll bridge as our P2; they rank because their domains are indexed, not because the bridge is unique. AlternativeTo lists small free world-clock tools (worldclock.me) → confirms AlternativeTo listing as a realistic first external link.
Answers: (1) No; DAU est 1 (12-19), gap 9,999. (2) No prune (pair/hub KEEP; re-judge 01-11). (3) Loop unchanged (clock/pair → poll → guests; metric = first non-agent poll by 01-11).
Bottlenecks unchanged: ① discovery (0 index, 0 links); ② holiday lull to 01-05; ③ 48 fires/day on ~0 visitors.
Asks unchanged (Mon 12-21 weekly: Search Console sitemap submit + '줄여'). Top lever = Search Console submit (2 min).

## 49. Review 2026-12-20 14:55 UTC (12-20 6:55 AM PT Sun) — PLANNER-LIGHT
No new views data since §47 (12-20 row ~00:10 UTC 12-21 → next FULL = first slot-4 fire after it). Founder Slack 24 h: none (all 🤖; last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-20: real_* 0, real polls 7d 0.
Shipped since §48: P2 DONE (12:55 clock top poll pill above fold at 390, verified LIVE 13:55). Both §47 experiments now live → nothing left to ship for E-week except funnel bugs (clock 'UTC · UTC' guest chip, cosmetic).
Search (1): 'UTC to Seoul time converter add cities world clock free' → 0 own; SERP 24timezones, worldtimebuddy (5 URLs), savvytime, time.savvycal.com, worldtimeserver, freeconvert, AND fin-calc-d0z.pages.dev (a free-subdomain converter page). NEW EVIDENCE: clock/converter head terms are owned by WTB/savvytime-class sites with per-pair URLs; a second free *.pages.dev tool ranks too (after meetspan §46) → again: host/format is not the blocker, indexing is. Clock stays a pair-URL long-tail play, not a head-term play.
Answers: (1) No; DAU est 1 (12-19), gap 9,999. (2) No prune (pair/hub KEEP; re-judge 01-11). (3) Loop unchanged (clock/pair → poll → guests; metric = first non-agent poll by 01-11).
Bottlenecks unchanged: ① discovery (0 index, 0 links); ② holiday lull to 01-05; ③ 48 fires/day on ~0 visitors.
Asks unchanged (Mon 12-21 weekly: Search Console sitemap submit + '줄여'). Top lever = Search Console submit (2 min).


## 50. Review 2026-12-20 19:55 UTC (12-20 11:55 AM PT Sun) — PLANNER-LIGHT
No new views data since §47 (12-20 row ~00:10 UTC 12-21 → next FULL = first slot-4 fire after it, 02:25/04:55 UTC). Founder Slack 24 h: none (all 🤖; last founder msg 12-13); issues: #3 moot; notes 0. kpi 12-20: real_* 0, real polls 7d 0.
Shipped since §49: 17:55 funnel bug (clock pill made every visitor a Seoul organizer → now browser zone) + 'UTC ✕' chip; verified LIVE 18:55 (qa-all 30/30). This was a real funnel leak on the ONLY observed human path → good use of the product slot.
Search (1, brand/navigational): 'kyj5482.github.io helpful-studio meet' → 0 own results (unrelated github.io portfolios only). Even an exact-domain query returns nothing → confirms §44/§45: site is wholly unindexed; no organic or AI-search channel can deliver a single visit until Google/Bing learn the URL (sitemap submit or one external link).
Answers: (1) No; DAU est 1 (12-19), gap 9,999. Per-product realistic DAU after indexing+listing (unchanged §47): poll 20–150, clock 20–200, pair/guides 50–500 → portfolio ceiling ≪ 10k without a repeatable channel. (2) No prune (pair/hub KEEP; re-judge 01-11 with first index data). (3) Loop unchanged (clock/pair → poll → guests; metric = first non-agent poll by 01-11).
Bottlenecks unchanged: ① discovery (0 index, 0 links); ② holiday lull to 01-05; ③ 48 fires/day on ~0 visitors.
Asks unchanged (Mon 12-21 weekly: Search Console sitemap submit + '줄여'). Top lever = Search Console submit (2 min).
