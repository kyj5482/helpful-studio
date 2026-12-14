# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-14 05:05 UTC (9:05 PM PT 12-13); §6–§9, §11–§13, §15–§21 moved to hq/archive/PLAN-reviews.md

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

## 22. Review 2026-12-13 22:25 UTC (12-13 2:25 PM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land ~00:10 UTC 12-14 = 4:10 PM PT 12-13); Slack 24 h founder msgs none new (all 🤖); issue #3 old tax, moot. WebSearch 1 ('schedule meeting across time zones see who would be asleep free poll') → 0 own (29th day); SERP Superhuman, Doodle, Calendly, Zoom, Koalendar planner (not a poll), HubSpot, Smartsheet — search summary itself said 'no poll marks who would be asleep' → §9 wedge still unclaimed.
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: next PLANNER slot 02:25 UTC 12-14 (6:25 PM PT 12-13), after the kpi row → FULL review with report.py funnel (apply §10); 12-15 E3 + founder-silent contingency.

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

## 24. Review 2026-12-14 04:55 UTC (12-13 8:55 PM PT) — PLANNER-LIGHT
No new data since §23 (next views/E4 row ~00:10 UTC 12-15); founder Slack 24 h: only #21 (logged); issue #3 old tax, moot; notes.csv 0 notes. WebSearch 2: (a) 'check which dates DST shifts my recurring weekly meeting for attendees in other zones tool' → only Doodle DST-rules table, Microsoft/Teamup 'lead time zone' docs, Zoom complaint, Google Canada-permanent-DST note; search summary: "didn't find a tool that does this comparison automatically for a whole recurring series" → N4 gap confirmed 2nd time; add Canada (several provinces stay on DST from 2026-11-01) as a #dst card test case only if tz data confirms it. (b) brand query 'Overlap time zone meeting poll' → 0 own (32nd day).
Answers unchanged: (1) No; DAU 0–2, gap ~9,998. (2) No prune (pair review 12-19). (3) Loop unchanged; next product fire = N4 #dst card in /meet/clock/ (PLAN §23 item 2). Top lever: one external link (AlternativeTo) + repo About.
Next: Mon 12-14 PT weekly (08:25 UTC fire); 12-15 E3 + founder-silent contingency; 12-19 pair review + E4 readout.

## 25. Review 2026-12-14 07:25 UTC (12-13 11:25 PM PT) — PLANNER-LIGHT
No new data since §24 (12-14 kpi row: real polls 24h 0 / 7d 1, notes 0; views last day 12-13; next row ~00:10 UTC 12-15). Founder Slack 24 h: none new (all 🤖); issue #3 old tax, moot.
WebSearch 2: (a) 'kyj5482.github.io helpful-studio meet' → 0 own (33rd day, domain absent entirely) → bottleneck ① unchanged. (b) Canada permanent DST → tzdata 2026e (Node + system Python) puts America/Vancouver UTC−7, Edmonton UTC−6, Winnipeg UTC−5 all winter 2026-27 (no fall-back 11-01); sources conflict on dates/provinces (Genesys: BC/AB/MB/NWT 11-01; IANA list: BC last change 03-08) → trust tzdata only. Our 5 Vancouver pair pages already correct (built with new tzdata: London 7 h ahead in Jan). Stale copy: DST-dates guide says 'US and Canada … Nov 1' → factual fix needed (allowed under freeze = quality, not a new page). Freshness lever: competitors' static tables may still show PST — 'Vancouver time now / BC permanent daylight time' is a fresh query class.
Answers: (1) No; DAU 0–2, gap ≈ 9,998. (2) No prune (pair review 12-19). (3) Loop unchanged. Next experiment add: E6 Canada-DST freshness — fix guide copy + FAQ line on 5 Vancouver pairs + clock #dst case; metric = pair views ref (none) on vancouver-* by 12-21. Top lever: one external link (AlternativeTo) + repo About.
Next: 08:25 UTC Monday weekly; 12-15 E3 + founder-silent contingency; 12-19 pair review + E4 readout.

## 26. Review 2026-12-14 09:55 UTC (12-14 1:55 AM PT) — PLANNER-LIGHT
No new data since §25 (views last day 12-13; next row ~00:10 UTC 12-15); founder Slack 24 h: only #21 (12-13 15:40 PST, logged); issue #3 moot; notes.csv 0. WebSearch 1 (brand+wedge query) → 0 own (34th day). NEW competitor evidence: search summary describes Morgen scheduling poll as no-account for organizer+voters, grid in each voter's zone, and a best-times card that 'names who each option leaves out' (+ WhenFree no-sign-up local-time poll) → our 'who can't make it' is NOT a differentiator; keep wedge = organizer picks on a grid PRE-SHADED with each guest's comfortable local hours BEFORE sending + per-guest one-tap email links (kit must not lead with 'see who can't make it').
E3/founder-silent pre-check for 12-15: founder NOT silent (#21 on 12-13) and views >0 (11 in 2 days) → contingency (a)-(c) does NOT trigger; E3 not tripped. Confirm on the 12-15 row only if views drop to 0.
Answers: (1) No; DAU proxy 2, gap 9,998. (2) No prune (pair review 12-19). (3) Loop unchanged. Top lever: one external link (AlternativeTo) + repo About ('해도 돼').
