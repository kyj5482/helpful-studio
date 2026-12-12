# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-12 05:05 UTC (12-11 9:05 PM PT)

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

## 6. Review 2026-12-12 04:55 UTC (12-11 8:55 PM PT) — 2.5 h after PLAN v1
Evidence: KPI unchanged (real polls 24h 0 / 7d 6 old tests / votes 0; refs (none) 0). meet-views.csv still empty — first completed day (12-12) lands on the 12-13 kpi run, so E3 cannot be judged before 12-15. WebSearch (3): site name → 0; 'group availability poll across time zones free' → Calendly, Zoom, Morgen, Doodle, Koalendar, Timespree, SurveyMonkey (no us); 'world clock compare multiple cities' → apps/extensions + AlternativeTo world-clock lists + **hivly-time.pages.dev** (a young free *.pages.dev tool already ranks with a guide) → indexing a free-subdomain tool IS feasible; difference = it is listed on AlternativeTo/directories. Confirms bottleneck #1 = zero external links, not content.
Since v1: 4 agent fires shipped E1 (clock PWA, deep link, hub→clock), CSP everywhere, views counter hardening. Good hygiene, but none of it can move DAU while discovery = 0.
Decisions:
- **No prune this fire**: only candidate (166 pair pages) needs ≥7 days of view data (first rows 12-13) → review 12-19 planner fire. Pruning blind would contradict the evidence rule.
- **Freeze new content pages until first views arrive** (E3 brought forward): growth fires do link/structure/quality work only (llms.txt, internal links, OG, clock converter controls), no new guides/pairs.
- **Directory listing is the #1 lever and can't be done by agents** (posting rule). Keep it as the ONLY founder ask. Add one zero-effort permission ask: let agents fill the GitHub repo About (description/homepage/topics) via API — repo metadata, not a public post, reversible; agents act only on an explicit "해도 돼".
- DAU estimate unchanged ~0 → **gap 10,000**. Week's lever: one external link (AlternativeTo) + indexation.
Next planner checkpoint (12-12 07:25 UTC or later): if meet-views.csv has rows, compute views→poll conversion by page and update §1 table.

## 7. Review 2026-12-12 07:25 UTC (12-11 11:25 PM PT)
Evidence: first view data — kpi.yml manual run appended **0 rows for 12-11** (counter live ~22 h; verified working by a real-UA hit → 200). So 0 human visits on /meet/, clock, 166 pairs, 33 hubs. KPI 12-12: real polls 24h 0 / 7d 6 (old tests) / votes 0; refs (none) 0. WebSearch: still 0 own results; another "Overlap" exists on peerlist (name collision); for our exact wedge query ("vote in own time zone, no signup") AI search cites SyncWhen **through its AlternativeTo page** → directory listing is proven to be the entry point for tools like ours.
Answer (1) sufficiency: unchanged — portfolio can't reach 10k without a discovery channel; realistic DAU now = 0 (Overlap 0, clock 0, guides 0). (2) prune: none (no exposure yet ≠ no traction). (3) loop unchanged; lever = 1 directory link. Bottlenecks: ① 0 external links/indexing ② founder availability (no reply since 12-08; every channel except search needs the founder) ③ low-frequency job.
DAU estimate 0 → **gap 10,000**. Week's top lever: AlternativeTo listing under the full name "Overlap: Time Zone Meeting Poll".
Next checkpoint: Sat 12-12 planner fires — read 12-12 row (lands 12-13); 12-15 decide E3 (3 zero days → page work stops).

## 8. Review 2026-12-12 09:55 UTC (12-12 1:55 AM PT)
Evidence: no new data since §7 (12-12 views row lands on the 12-13 kpi run; partial-day query needs the CF token = workflow only). KPI 12-12 real 0/6/0, refs (none). WebSearch (2): repo/name queries → 0 own results; the "overlap finder" SERP now also shows several young free tools (tzoverlap-7lc.pages.dev, takeonepiece.pages.dev, phoca.cz/meeting-time, 21st.dev widget) → the *overlap-table* niche is crowded even among free sites; our only defensible wedge is the **poll where every guest votes in their own zone** (keep all listing copy on that, not on "overlap finder").
Skeptical read of our own operation: ~45 agent Slack posts since the founder's last message (12-08), almost every one repeating the same ask. Ask fatigue is now a bottleneck in itself — the founder is the only route to the external link, and noise lowers the chance they act.
Answers: (1) sufficiency unchanged: No; realistic DAU now 0 (Overlap 0, clock 0, guides 0). (2) prune: none (no exposure yet; pair-page review 12-19 with ≥7 days of views). (3) loop unchanged; lever = 1 directory link. Bottlenecks: ① 0 external links/indexing ② founder attention (ask fatigue) ③ low-frequency job.
Decisions: (a) **Ask hygiene**: only PLANNER fires and the Monday weekly mention the founder ask; other fires write "⚠️ 새 요청 없음" unless something new/broken. (b) Until the first human view appears, product/QA fires do funnel bugs + regression only (no new features); growth fires stay link/quality only (freeze continues).
DAU 0 → **gap 10,000**. Week's top lever: AlternativeTo listing (wedge copy: "guests vote in their own time zone, no sign-up").
Next checkpoint: first planner fire after the 12-13 kpi run (12-12 views row); 12-15 E3 decision.

## 9. Review 2026-12-12 12:25 UTC (12-12 4:25 AM PT)
Evidence: no new KPI data (12-12 views row lands on the 12-13 kpi run). Founder Slack: last own message 12-08 (4 days). WebSearch (3): exact name "Overlap: Time Zone Meeting Poll" → 0 own results; repo/site query → 0; "free meeting poll guests vote in their own time zone no sign up" → **Vote & Meet (surfaced via its AlternativeTo page)**, meetergo, SavvyCal (free polls, own zone, no voter account), Koalendar, Zoom Scheduler (free, no account), TerminFinder (zap-hosting, free, no sign-up, 60 people).
Finding (skeptical): our §8 wedge "guests vote in their own time zone, no sign-up" is **not unique** — at least 4 free tools claim it, and one is a young tool that ranks *through AlternativeTo*. Two consequences: (a) AlternativeTo is confirmed again as the entry path young tools use; (b) listing copy must lead with what is verifiably ours: **organizer picks hours on a grid already shaded with each guest's local working hours (see who'd be asleep before you send)** + per-guest one-tap email links + no ads/no cookies/open source. Do not claim "only"/"first".
Answers: (1) sufficiency: No (unchanged); realistic DAU now 0 (Overlap 0, clock 0, guides 0). (2) prune: none (no exposure yet; pair-page review 12-19). (3) loop unchanged; lever = 1 directory link with the corrected wedge. Bottlenecks: ① 0 external links/indexing ② founder attention ③ undifferentiated headline in a crowded "free poll" SERP.
Experiment for next distribution fire (agent-doable): rewrite START-HERE ① AlternativeTo text + L01/O01/D01 first line to the grid-shading wedge; add Vote & Meet, SavvyCal, Zoom Scheduler to the "alternative to" list; claims only from verified product behavior.
DAU 0 → **gap 10,000**. Week's top lever: AlternativeTo listing (now with a differentiated first line).
Next checkpoint: first planner fire after the 12-13 kpi run; 12-15 E3 decision.
