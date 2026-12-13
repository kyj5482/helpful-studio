# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-12 15:05 UTC (7:05 AM PT); §6–§8 moved to hq/archive/PLAN-reviews.md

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

## 9. Review 2026-12-12 12:25 UTC (12-12 4:25 AM PT)
Evidence: no new KPI data (12-12 views row lands on the 12-13 kpi run). Founder Slack: last own message 12-08 (4 days). WebSearch (3): exact name "Overlap: Time Zone Meeting Poll" → 0 own results; repo/site query → 0; "free meeting poll guests vote in their own time zone no sign up" → **Vote & Meet (surfaced via its AlternativeTo page)**, meetergo, SavvyCal (free polls, own zone, no voter account), Koalendar, Zoom Scheduler (free, no account), TerminFinder (zap-hosting, free, no sign-up, 60 people).
Finding (skeptical): our §8 wedge "guests vote in their own time zone, no sign-up" is **not unique** — at least 4 free tools claim it, and one is a young tool that ranks *through AlternativeTo*. Two consequences: (a) AlternativeTo is confirmed again as the entry path young tools use; (b) listing copy must lead with what is verifiably ours: **organizer picks hours on a grid already shaded with each guest's local working hours (see who'd be asleep before you send)** + per-guest one-tap email links + no ads/no cookies/open source. Do not claim "only"/"first".
Answers: (1) sufficiency: No (unchanged); realistic DAU now 0 (Overlap 0, clock 0, guides 0). (2) prune: none (no exposure yet; pair-page review 12-19). (3) loop unchanged; lever = 1 directory link with the corrected wedge. Bottlenecks: ① 0 external links/indexing ② founder attention ③ undifferentiated headline in a crowded "free poll" SERP.
Experiment for next distribution fire (agent-doable): rewrite START-HERE ① AlternativeTo text + L01/O01/D01 first line to the grid-shading wedge; add Vote & Meet, SavvyCal, Zoom Scheduler to the "alternative to" list; claims only from verified product behavior.
DAU 0 → **gap 10,000**. Week's top lever: AlternativeTo listing (now with a differentiated first line).
Next checkpoint: first planner fire after the 12-13 kpi run; 12-15 E3 decision.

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

## 11. Review 2026-12-12 17:25 UTC (12-12 9:25 AM PT)
Evidence: still no new data (KPI 12-12 real 0/6/0, refs (none) 0, meet-views.csv header-only — first row on the 12-13 kpi run). Founder: last own Slack msg 12-08 (now 4.5 days; ~50 agent posts since). WebSearch (2): exact name "Overlap: Time Zone Meeting Poll" → 0 own (SERP: Doodle, Calendly ×4, Koalendar, Zoom scheduling poll, phoca.cz overlap finder, Loomio time poll (already listed 12-11)); `kyj5482.github.io helpful-studio meet` → 0 own. 7th day unindexed.
Skeptical finding: this is the 4th consecutive planner fire with zero new evidence; repeating the analysis has ~0 value. The plan's single lever (AlternativeTo) depends on a founder who has been silent since 12-08 → the plan must also hold if the founder stays silent.
Answers: (1) sufficiency: No (unchanged); realistic DAU now 0 (Overlap 0, clock 0, guides 0). (2) prune: none — no exposure data yet; pair-page review 12-19 (needs ≥7 days of views). (3) loop unchanged.
**Rule (PLANNER-LIGHT):** if no new KPI/views row and no founder message since the previous planner fire, a planner fire = ≤2 indexation searches + ≤5-line §-entry + one Slack line for asks; no re-analysis. Full review resumes on the first new data row (apply §10).
**Founder-silent contingency (decide 12-15 with E3):** if founder still silent by 12-15 PT AND views 0 on 12-12+12-13 → (a) reduce ask to the zero-effort '해도 돼' (repo About) only; (b) Monday weekly states plainly that without one external link the agents cannot move DAU; (c) agent effort shifts to agent-only discovery hygiene (IndexNow per deploy, llms, sitemap lastmod) — no new pages.
DAU 0 → **gap 10,000**. Week's top lever: one external link (AlternativeTo) + repo About.
Next checkpoint: first planner fire after the 12-13 kpi row (apply §10); 12-15 E3 + founder-silent contingency; 12-19 pair-page review.

## 14. Review 2026-12-13 02:25 UTC (12-12 6:25 PM PT) — FULL (first views row; §10 applied)
Evidence: meet-views.csv 12-12 = meet 3 (ref guide 2 [referrer /blog/ → /meet/], alt 1), time 2, clock 1, pair 1 → 7 views, DAU proxy 3. Funnel: 3 /meet/ views → 0 real polls (KPI 12-13 row: real 24h 0, votes 0). Bot/headless excluded; touch test (iPhone UA) mocks MEET_API='' so not counted. Skeptic: ref=alt exists only on kit links and our app is NOT on AlternativeTo yet (WebSearch) → ≥1 view is almost surely the founder testing the kit; guide-referrer views may be the founder too. Treat 12-12 as "≥0–3 humans", not proof of organic discovery. Search: 0 own results (13th day). NEW: AlternativeTo already has a listing named **"Overlap"** (Mac/iOS world clock) plus "TimeOverlap" (heatmap poll) → our listing must use a distinct name or it reads as a duplicate.
Repo About still empty (0 stars); founder last own Slack msg 12-12 16:58 PST (#20 clock gap, fixed) → founder IS reading the channel and the product, but has not acted on asks.
Answers: (1) Sufficiency: No. Realistic DAU now ≈0–3 (Overlap 0–3, clock 0–1, guides feed only). Gap ≈ 9,997–10,000. Bottlenecks: ① 0 indexing / 0 external links ② funnel blind spot — we cannot see WHERE the 3 /meet/ visitors stopped ③ low-frequency job (unchanged).
(2) Prune: none. Pair-page review stays 12-19 (needs ≥7 days of views). No product without a path.
(3) §10 rule result: meet views > 0 → E3 does NOT trip; new-page freeze stays (pair SERP saturated, no indexing). Next product fire = funnel check. To make that measurable, add cookieless step beacons (E4).
**E4 (agents, by 12-19): funnel step counters.** Extend the existing /api/v page enum with meet_s2 (reached name/length), meet_s3 (days), meet_s4 (my hours), meet_share (poll created) — same day/page/ref counts, no IDs; report.py prints step conversion. Target: by 12-19 know the drop step for ≥5 /meet/ visits. Ship order: worker enum + app.js beacons (product fire), report.py + privacy line (QA fire).
Founder ask (1, this week): AlternativeTo listing under the exact name "Overlap: Time Zone Meeting Poll" (bare "Overlap" is taken there by a world-clock app). Zero-effort alternative: reply "해도 돼" → agents fill repo About.
Next: 12-14 PT Monday weekly; 12-15 E3/founder-silent check; 12-19 pair review + E4 readout.

## 15. Review 2026-12-13 04:55 UTC (12-12 8:55 PM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run); founder's only own msg in 24 h = #20 (DONE). WebSearch 2 → 0 own (15th day): exact name → Doodle/Calendly/Koalendar/phoca/Loomio/Zoom; 'free meeting poll guests local time zone no sign up grid' → Morgen, Koalendar, meetergo, TerminFinder, SavvyCal, Rallly, zcal, **Samay (github.com repo ranks directly)** → a public GitHub repo with filled About can rank for this query; strengthens the '해도 돼' (repo About) ask. §9 wedge (pre-send grid shaded by guests' local hours) still unclaimed in SERP copy.
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row → paste report.py funnel; 12-15 E3 + founder-silent contingency (§11).

## 16. Review 2026-12-13 07:25 UTC (12-12 11:25 PM PT) — PLANNER-LIGHT
No new data since §14/§15 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run); founder's only own msg in 24 h = #20 (DONE); issue #3 old tax, moot. WebSearch 2 → 0 own (17th day): exact name → Doodle/Calendly/Koalendar/phoca/Loomio/Zoom; 'poll see guests local hours before sending' → only Koalendar's planner (not a poll) shows a pre-send overlay → §9 wedge (pre-send shaded grid **inside a poll** + one-tap email links) still unclaimed by a poll tool.
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row (≈4:10 PM PT 12-13) → paste report.py funnel; 12-15 E3 + founder-silent contingency (§11).

## 17. Review 2026-12-13 09:55 UTC (12-13 1:55 AM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run); founder's only own msg in 24 h = #20 (DONE); issue #3 old tax, moot. WebSearch 1 → 0 own (19th day): 'find a meeting time across time zones poll free no sign-up' → Calendly/Koalendar/meetergo/Zoom/Morgen/zap-hosting TerminFinder/Doodle — vendor pages only; no poll page claims a pre-send grid shaded by guests' local hours → §9 wedge still unclaimed. Founder silent on the AlternativeTo/'해도 돼' ask ~2 days → §11 12-15 contingency stands (ask shrinks to '해도 돼' only).
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row (≈4:10 PM PT 12-13) → paste report.py funnel; 12-15 E3 + founder-silent contingency.

## 18. Review 2026-12-13 12:25 UTC (12-13 4:25 AM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run); Slack 24 h founder msgs = none new (#20 DONE); issue #3 old tax, moot. WebSearch 1 → 0 own (21st day): exact name + 'kyj5482 github.io' → Koalendar/Calendly/Doodle/Morgen/Loomio/meetergo/phoca + GitHub repos samay-app & Kukkee + mgifford.github.io → open-source poll repos keep ranking; ours does not (repo About still empty).
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row (≈4:10 PM PT 12-13) → paste report.py funnel; 12-15 E3 + founder-silent contingency (ask shrinks to '해도 돼' only).

## 19. Review 2026-12-13 14:55 UTC (12-13 6:55 AM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run = 4:10 PM PT 12-13); Slack 24 h founder msgs = none new (last own 12-12 16:58 PST, #20 DONE); issue #3 old tax, moot. WebSearch 1 (`site:kyj5482.github.io helpful-studio`) → 0 own (23rd day; operator ignored, unrelated personal github.io sites).
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row → FULL review with report.py funnel (apply §10); 12-15 E3 + founder-silent contingency (ask shrinks to '해도 돼' only).

## 20. Review 2026-12-13 17:25 UTC (12-13 9:25 AM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land with the ~00:10 UTC 12-14 kpi run = 4:10 PM PT 12-13); Slack 24 h founder msgs = none new (last own 12-12 16:58 PST, #20 DONE); issue #3 old tax, moot. WebSearch 1 ('meeting poll see guests local time zone before sending no signup') → 0 own (25th day); SERP = Calendly, Koalendar, TerminFinder, Doodle, Zoom, meetergo, Loomio, Morgen, YouCanBookMe — all pitch 'voters see own zone'; none pitches an organizer grid pre-shaded by guests' hours → wedge (§9) still unclaimed.
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row (≥ 00:25 UTC 12-14) → FULL review with report.py funnel (apply §10); 12-15 E3 + founder-silent contingency.

## 21. Review 2026-12-13 19:55 UTC (12-13 11:55 AM PT) — PLANNER-LIGHT
No new data since §14 (12-13 views + first E4 funnel row land ~00:10 UTC 12-14 = 4:10 PM PT 12-13); Slack 24 h founder msgs none new; issue #3 old tax, moot. WebSearch 1 ('Overlap time zone meeting poll') → 0 own (27th day); SERP Doodle, Koalendar, Calendly, Superhuman, phoca.cz overlap finder, Zoom — no one pitches the pre-shaded organizer grid (§9 wedge holds).
Ops finding (bottleneck to shipping, not to DAU): every fire's hq-only lock/idle push re-dispatched Pages and cancel-in-progress killed in-flight real deploys (19:30 + 19:50 UTC runs cancelled; 19:25 voter 'Saved ✓' fix still not live at 19:58). Fix: auto-merge.yml dispatches pages.yml only when the merge touches paths outside hq/.
Answers unchanged: (1) No; DAU 0–3, gap ~9,997. (2) no prune (pair review 12-19). (3) loop unchanged; E4 readout 12-19. Top lever: one external link (AlternativeTo) + repo About.
Next: first planner after the 12-14 kpi row (≥ 00:25 UTC 12-14) → FULL review with report.py funnel (apply §10); 12-15 E3 + founder-silent contingency.
