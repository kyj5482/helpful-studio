# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-31 05:00 UTC; read §68 (rule for 01-11), §69, §70 and §71 FIRST; all other reviews (§10–§67, incl. §54 = corrections on site age + sitemap, §60 = W36 text) are in hq/archive/PLAN-reviews.md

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

## 68. Review 2026-12-28 05:00 UTC (12-27 9:00 PM PT Sun) — PLANNER: could the clock (our daily-use surface) grow through browser extension stores? New ones mostly do not
(§65 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot. KPI re-run 04:56: real polls 7d 0, votes 0; 12-27 = 0 human views, streak 8 (last 12-19); Crawlers none.
W41 (12-28): kyj5482.github.io → 0 pages; control → 2 pages. Same as 12-23 … 12-27. Not Google.
QUESTION: §67 said a daily-use surface (clock) could shorten the way to 10,000. An extension stays in the browser and stores publish user numbers. Is that a channel?
EVIDENCE (read 12-28):
 - Firefox (addons.mozilla.org public API, average daily users; 4 searches, first 2 pages each; 113 clock/time zone extensions left after a keyword filter took out location/time spoofers, alarm apps and similar): median 1 daily user. Created since 2025: 80, best 24. All 113 together 11,171, of which FoxClocks (2005) 9,240.
 - The filter hides one counterexample: Clock Max (created 2026-03; alarm + timer + world clock) has 166 daily users. Location/time zone SPOOFERS do grow (one from 2026-03: 6,387), but that is another job.
 - Chrome Web Store (20 listings from two searches, rounded 'users' = installs, not daily): FoxClocks 50K, one at 20K, two at 10K, one at 5K; 11 of the 19 with a number are below 500. Creation dates were not read, so 'new ones stay small' is shown for Firefox only.
 - Entry: Chrome needs a one-time registration fee (= paid item) and a developer account in the founder's name; the Mozilla page we read names no fee, also an account.
 Limits: the keyword filter is rough, search results are not the whole store, reasons for the small numbers are unknown.
WHAT THIS MEANS:
 1. People do use a clock daily, but on Firefox they are with one 21-year-old product. A store listing alone brought almost nobody to the 80 new ones. Extension = REJECTED: no work, no ask.
 2. Third 'just list it somewhere' channel with weak evidence after AlternativeTo (§65) and assistant directories (§66). Stop looking for a fourth in this family.
 3. Clock range at +3 months: 20–200 → 0–50 (still a guess), same reasoning as for the poll in §67.
PEER RATE, first reading (W120): Crab Fit 255,360 events / 1,023,184 people = +215 / +788 in the 24 h since 12-27 04:59, a holiday weekend, above its lifetime average (120 / 480). One day only; correct L3 on 01-11 as planned. Rallly 30 days: 70,039 polls / 362,230 people (12-27: 71,426 / 371,307). Demand exists right now; it does not reach us.
DECISION RULE FOR 01-11, written before the data (W142), using human views 12-28 … 01-10:
 A. ≥1 non-agent poll with ≥1 guest vote → L1 reached: find its source, put the next week on that source only.
 B. human views, but no such poll → funnel: E4 readout, fix the step where they stop.
 C. 0 human views → more building cannot help. Say so plainly and recommend that the founder cut the schedule to ~2 fires a day (1 QA, 1 PLANNER/fact check) until the Google status is known or a first person comes. The founder decides; agents cannot edit the schedule. This replaces the older '줄여' ask, it is not a third one.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges, all guesses: poll 0–50, clock 0–50, pair/guides 50–500 (only if Google indexes us), DST page 0–200 around March, assistants 0, extensions 0. Even all top ends together = 8% of the goal. (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; primary channel = search; this week's experiment = L1.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.

## 69. Review 2026-12-29 04:57 UTC (12-28 8:57 PM PT Mon) — PLANNER: the founder asked for wider topics and whether search can work. Which topic has an opening?
(§66 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: 12-28 19:50 PT (no DAU → widen topics, check whether search via the blog can work, keep checking SEO/GEO). No answer yet to our question about the page freeze. #3 moot; notes 0. KPI: real polls 7d 0, votes 0; 12-28 = 2 clock + 2 /meet/ views, visitor unknown; Crawlers none.
W41 (12-29): kyj5482.github.io → 0 pages (also in Korean, 'extended' mode); control → 2 pages. Not Google.
EVIDENCE (12-29; one search per topic in our search tool, plus Google autocomplete, which shows that people type a phrase, not how many):
 - '2027 long weekends' Philippines / India / Singapore: autocomplete full; results full of banks, news, travel sites (BPI, SunStar, Trip.com, Esquire India, Business Today, Time Out, MoneySmart) and leave planners that already exist (madegooddesigns, datehubtools). REJECTED: this was the 'next candidate'; crowded, and dates disagree between sources = risk of wrong facts.
 - Jet lag calculator: autocomplete full; at least 5 free tools, two say 'no sign-up' (SleepShift, Aerobase), and it is health advice. REJECTED.
 - Korean, meeting + time difference ('시차 회의', '해외 회의 시간', '회의 시간 투표'): 0 completions. A Korean poll page has no search case today.
 - Korean, time difference calculator: results are mostly small sites (devcomma, mimmi, a wikidocs blog) + a newspaper = an opening; W163 is already there. '미국 서머타임' has 10 completions, one is about stock market hours; results NOT checked for that one (checked 12-29 14:56: mostly newspapers, partly US stock hours; REJECTED as an own page).
 - Japanese, meeting + time difference: '時差 会議' 9 completions (first: '時差 会議 調整'), '日程調整 時差' 3, '時差 計算' 10. Results: Laxis (Japanese page), timeanddate (English), App Store apps, Lifehacker articles from 2014 and 2018. The only language of the three where people type OUR job and the results are thin. BEST CANDIDATE.
 - Host: our search tool shows at least 10 calculator sites on other github.io addresses, so the host alone does not keep a site out. It does not say those sites get visitors.
CAN SEARCH VIA THE BLOG WORK? Not shown. ~230 pages exist and no visit from search is recorded; more English articles would test nothing new. Whether Google has indexed us is still visible only to the founder.
NEXT EXPERIMENT (W164, PROPOSED; needs the founder's answer on the page freeze first): ONE Japanese page 'time difference for meetings' (Japan ↔ main cities, shared working hours, link to the poll). Build on build_ko.py; offsets computed, not typed. Say on the page that the poll itself is in English. No one here is a native reader: keep sentences few and say so to the founder.
 Measure: page kind + ref in our own view counts. Judge W163 and W164 together 30 days after each ships: ≥1 view with ref=search or ≥20 human views → next language/topic; else no third language page.
Answers: (1) No; DAU est 0–2 → gap ~10,000. Ranges, all guesses: poll 0–50, clock 0–50, pair/guides 50–500 (only if Google indexes us), DST page 0–200 around March, Korean page no basis for a number (counted 0). (2) PRUNE: none (re-judge 01-11 with W142). (3) Loop unchanged; primary channel = search, now also in languages with thinner results.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0–2 visitors.
Asks: ① Search Console status + Request indexing (now with /meet/korea-time/) ② the answer on new topics. The Jan 5–7 meeting ask waits for its dates. Top lever = ①.

## 70. Review 2026-12-30 05:00 UTC (12-29 9:00 PM PT Tue) — PLANNER: can the Host Kit (founder idea, NEEDS N11) carry DAU? Not to 10,000; it is a small paid-service idea at best
(§67 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: only the host idea (12-29 14:21 PT), already handled by H1. No answer yet on country / test hosts, new topics, Search Console. #3 moot. KPI: real polls 7d 0, votes 0; 12-29 = 0 human views; Crawlers none.
W41 (12-30): kyj5482.github.io → 0 pages; control → 2 pages. Not Google.
SOURCES BEHIND N11, now opened:
 - PriceLabs (read in shorttermrentalz.com's article, not the report): 1,400+ hosts with ONE TO FOUR listings; 8.3 h a week; admin incl. accounting and tax is the top time sink (76%), cleaning + maintenance 72%; 48% use spreadsheets.
 - Hospitable 2026 report page: 554 hosts, November 2025. The '35.5% struggle with staff' line of N11 is NOT on that page → unconfirmed. 80.9% use AI for guest messages (their own survey, probably close to their customers).
 - Superhog/Truvi survey: old link now leads to a page for a PDF; numbers NOT confirmed at the source.
 - Airbnb (May 2026): 5.5M+ hosts, 9M+ listings. Share with several: one study of the whole marketplace from 2017 (arXiv 1701.01645, seen in a search summary): 78.4% one listing, 12.2% two, 9.4% three or more. Other studies differ a lot (38% to 95% with one).
PRICES AND RIVALS:
 - Hospitable Essentials = free, unlimited properties (help.hospitable.com): calendar sync, one inbox, scheduled messages, tasks; iCal import per their pricing page. Paid plans from $29 a month. This is the main finding: our 'free' is no advantage; a free product with real sync already does more than /host/.
 - Turno: about $8–10 per property a month, one property free (search summaries, they disagree; its own page refused us). Its US host app, out since 2018, has 617 ratings.
 - Rental Summary = the nearest twin (free, no sign-up, iCal): launched on Product Hunt in 2025, 8 points, 4 followers, 0 reviews.
MATH: 5.5M × 21.6% ≈ 1.2M hosts with 2+ listings worldwide (2017 share on a 2026 total: rough). 10,000 DAU = 1 in ~120 of ALL of them, every day. Not credible for a new tool without calendar sync. Range at +3 months: 0–20 (a guess). A host is worth more as a paying customer than as a daily visitor, but that is another goal than DAU, and it needs accounts, support and connections we do not have.
WHAT IS LEFT FOR US: only the founder's own angle, 'made to fit one host'. That is proven or not by 1–2 real hosts, not by more tools. So: no second tool batch, no extra /host/ pages, kill rule N11 (01-28) stays.
SEARCH: autocomplete is full for 'airbnb cleaning checklist' (template, printable, pdf, excel, free), 10 completions; 'airbnb turnover' 10. Uplisting already offers a free bundle; competition otherwise not checked. Korean 'airbnb cleaning' completions are about jobs, firms and fees, not tools; '에어비앤비 관리 프로그램' has 1.
NEXT EXPERIMENT (H4, for a PRODUCT fire, same page, not a new page or tool): the checklist in /host/ has no print button or print layout. Add 'Print this checklist' (one rental, one page). Measure: human views with page=host by 01-28, the N11 rule. Honest expectation: low; it serves a visitor who comes, it brings nobody by itself.
PEER RATE (W120): Crab Fit 255,996 events / 1,025,340 people = +318 / +1,078 a day over the 48 h since 12-28 04:56. Rallly 30 days: 70,260 polls / 363,392 people.
Answers: (1) No; DAU est 0–2 → gap ~10,000. Ranges, all guesses: poll 0–50, clock 0–50, pair/guides 50–500 (only if Google indexes us), DST page 0–200 around March, Korean page counted 0, Host Kit 0–20. (2) PRUNE: none today; next dates 01-11 (W142) and 01-28 (Host Kit). (3) Loop unchanged: time-zone search → clock/pair → poll → guests; primary channel = search. The Host Kit is a side test, not part of the loop.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0–2 visitors.
Asks (two, no new one): ① Search Console status + Request indexing ② Host Kit: country + 1–2 hosts. 'New topics' waits in third place. Top lever = ①.

## 71. Review 2026-12-31 05:00 UTC (12-30 9:00 PM PT Wed) — PLANNER: how did comparable tools get their FIRST users, and can we copy it? Mostly not: the open-source route is shut to us
(§54 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. KPI (run 03:56): real polls 7d 0, votes 0; no human view on 12-29 and 12-30 UTC; Crawlers none.
W41 (12-31): kyj5482.github.io → 0 pages; control → 2 pages. Not Google.
QUESTION: §67 found peer sizes but not how they grew. Where did the first users come from?
EVIDENCE (12-31):
 - Schej, now Timeful (Product Hunt page, read): launched 2023-10-20, 162 points, #5 of the day. The co-founder says they are college students and had shown it to 'college students who typically use When2Meet or Lettucemeet (on Reddit, in-person, or otherwise)'. So: their own circle, in person and on Reddit. Repo: AGPL-3.0, 1,765 stars (ecosyste.ms, read). r/opensource posts in 2024 and 2025, the second with 405 upvotes: search summary only.
 - Rallly: 'no marketing', organic growth: search summary of a small news site, which refused us (403). Open source (AGPL), ~5,000 stars: search summary. Show HN 2015: 4 points (HN API).
 - Crab Fit: Show HN 2021: 2 points (HN API). Its origin story: not found.
 - r/opensource today: since 2026-10-24 no projects that use, are made by or are meant for AI; a project must be a year old with an open licence, an existing community and 3+ contributors; asking for an exception after trying to post = permanent ban (Help Net Security 10-26, Linux Magazine 10-30, both read; the rule page itself cannot be opened from here).
 - awesome-selfhosted (its CONTRIBUTING file, read): first release more than 4 months ago, a free licence, no LLM-made submissions (ban), no software that depends on a specific cloud provider (ours runs on Cloudflare D1).
 - Our repo: public, but NO licence file, so it is not open source; 0 stars; About empty.
 Limits: three tools, two of them only through summaries; survivors only; 'open source helped' is likely, not proven.
WHAT THIS MEANS:
 1. The open-source route = REJECTED as a channel: we are AI-made, 25 days old, without a licence and tied to one cloud provider. A licence alone would open none of these doors, so no ask for one.
 2. The only first step with a direct quote behind it is people the makers know, who already have the problem. That is START-HERE ⓪ (one real meeting), the cheapest ask we have, and agents cannot do it.
 3. More search for 'places to post' has now ended the same way in §64 (launch posts), §65 (AlternativeTo), §66 (assistant directories), §68 (extensions) and here. Do not open a sixth.
EXPERIMENT (W201, for the Monday weekly 01-04 PT, DISTRIBUTION): put ⓪ FIRST in the founder message, above Search Console, with the ready text to copy and the link /meet/?ref=friend. Measure: L1 (one non-agent poll with ≥1 guest vote) by 01-11, visible as ref=friend in meet-refs.csv. Feeds W142.
RHYTHM (changes W59): the last reviews mostly had no new data of our own. From now on a full review only when there is new evidence (founder message, a human view or poll, a crawler hit) or on the UTC day of a dated duty: 01-04, 01-11, 01-28. All other PLANNER fires = short check. W41 next on 01-04.
PEER RATE (W120): Crab Fit 256,252 events / 1,026,301 people = +256 / +961 in ~24 h since 12-30 04:57. Rallly 30 days: 67,095 polls / 344,741 people (12-30: 70,260 / 363,392), falling as the holidays enter its window.
Answers: (1) No; DAU est 0–2 → gap ~10,000. Ranges unchanged, all guesses: poll 0–50, clock 0–50, pair/guides 50–500 (only if Google indexes us), DST page 0–200 around March, Korean page counted 0, Host Kit 0–20. (2) PRUNE: none; next dates 01-11 (W142) and 01-28 (Host Kit). (3) Loop unchanged: time-zone search → clock/pair → poll → guests; primary channel = search.
Bottlenecks: ① discovery (Google status unknown) ② no first real user, and only the founder can bring one ③ ~24 fires/day vs 0–2 visitors.
Asks (two, no new one): ① Search Console status + Request indexing ② Host Kit: country + 1–2 hosts. From 01-04 PT ⓪ goes first. Top lever = ①, from 01-04 PT ⓪.
