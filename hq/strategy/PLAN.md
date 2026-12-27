# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-27 05:00 UTC; read §54, §65, §66 and §67 FIRST (§54 corrects site age + sitemap claim; §60 corrected '48 fires/day' to ~24 and holds the W36 text); all other reviews (§10–§53, §55–§64) are in hq/archive/PLAN-reviews.md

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

## 54. Review 2026-12-21 19:55 UTC (12-21 11:55 AM PT Mon) — PLANNER: two standing claims were WRONG
Founder Slack 24 h: none (all 🤖); issues: #3 moot; notes 0. kpi 12-21: real_* 0; no 12-21 views row yet (12-20 = 0 human).
CORRECTION 1 (site age): "52–59 days unindexed" is false. Repo created 2026-12-06 03:23 UTC (GitHub API) → site is 15 days old. Little or no indexing at 15 days with 0 inbound links is not unusual, so it is weaker evidence of a defect than §43–§53 made it sound.
CORRECTION 2 (sitemap): "sitemap never submitted / unconfirmed" (§44–§53) is false. hq/archive/LOG-archive.md + STATE-archive.md (12-06): property verified AND sitemap submitted, status "Couldn't fetch", to re-check in 1–2 days. No re-check is recorded. We asked the founder to redo a finished task.
CORRECTION 3: "no user-site repo" (§44) is false: https://kyj5482.github.io/ = 200 (founder's personal site); only its robots.txt/sitemap.xml are 404.
Evidence on "Couldn't fetch": Google help (support.google.com/webmasters/answer/7451001): Google retries a few days, then stops; a new submit is needed. One GitHub Pages owner (dev.to/hexisteme): stuck 25 days, resubmits did not help, 11 of 289 URLs known to Google, found via links; suggests Request indexing on hubs (~10/day). Single anecdote, cause unconfirmed.
Our side today: sitemap 200, application/xml, parses, 228 unique URLs all on our prefix; verification file live. No fault found. CURRENT Search Console status = UNKNOWN (founder login only).
Limit of our search checks: WebSearch is not Google's index; "0 own results" = not ranking there, NOT proof of 0 indexed pages. Only Search Console can say.
Search (2): 'find a meeting time across time zones poll link … no account free privacy' → 0 own; SERP Koalendar, Zoom, Calendly, meetergo, Morgen, Rallly. Name + repo query → 0 own.
Answers: (1) No; DAU est 0 → gap 10,000. Per-product ranges unchanged and still guesses (no traffic to calibrate): poll 20–150, clock 20–200, pair/guides 50–500 after indexing + 1 listing. (2) PRUNE: none (re-judge 01-11). (3) Loop unchanged: clock/pair → poll → guests → invite card.
Bottlenecks: ① discovery: 0 inbound links, Google status unknown ② holiday lull to 01-05 ③ fire count vs 0 visitors.
Ask ① REPLACED: not "submit" but LOOK + request: Search Console → (a) Sitemaps: tell us the status (b) URL Inspection → Request indexing for /meet/, /meet/clock/, /meet/time/, /blog/. If status is still "Couldn't fetch", resubmit once, then rely on Request indexing + links. ② '줄여' unchanged. Alternative kept in reserve (founder's own site and call): one link to /meet/ from https://kyj5482.github.io/.
W8 (GROWTH): roll 'Winter (12 Jan 2027)' headers in guides 29/30/31 to Jan 2028, recomputed with zoneinfo, before 01-27. Target: stale-dates 0 FAIL with a simulated 2027-01-28.
W9 (PRODUCT): final card zone list uses zabbr for every city (London 'GMT' vs Seoul/Kolkata blank). Target: all rows labelled or none; quickvote guard FAIL→PASS.
Rule: a founder ask must cite the log line showing it is NOT already done (grep hq/archive first).

## 65. Review 2026-12-25 05:00 UTC (12-24 9:00 PM PT Thu) — PLANNER: our 'most likely first link' (AlternativeTo) does not do what §4 assumed
(§62 moved to hq/archive/PLAN-reviews.md; the /meet/dst/ keep rule, ≥20 human views or ≥1 search visit by 04-11, is also in BRIEF.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. KPI re-run 04:56: real polls 7d 0, votes 0; 12-24 = 0 human views, streak 5 (last 12-19); Crawlers none.
W41 (12-25): kyj5482.github.io → 0 pages; control → 2 pages. Same as 12-23 and 12-24. Not Google.
QUESTION: since 12-12 the kit said 'only 5 minutes? → AlternativeTo', as the link most likely to trigger indexing. Do that site's own rules support this?
EVIDENCE (alternativeto.net/faq, read twice 12-25 through a page reader that gives short quotes, not the full text):
 - Review: the free queue holds 'several thousand apps and is growing faster than we can review it'; no date given. A paid review is faster, without a promise of approval.
 - Declined: 'simple single-purpose online tools' (calculators, converters …), a suite of them too; crowded categories may be declined.
 - Links are nofollow unless their editors decide otherwise.
 - Descriptions must not contain website links; tracking tags on the official URL are generally not allowed.
OUR KIT BROKE THE LAST RULE TWICE (a clock URL in the description, ?ref=alt on the official URL), and its 'converter' sentence made us look like the declined kind. Never submitted, so no harm done.
FIXED NOW: START-HERE ① + D01: clean URL, no URL and no clock/converter text in the description, limits stated, 'do not pay'. We lose no measurement: v.js and app.js already map the referrer alternativeto.net to 'alt'.
WHAT CHANGES:
 1. AlternativeTo = optional, slow, uncertain. §4's 'single external link most likely to trigger indexing' is withdrawn. A nofollow listing may still bring visitors, so it stays in the kit.
 2. First line of the kit = ⓪ one real meeting (agrees with §64 and W58).
 3. '1 listing' in the range notes is no longer a planning assumption: pair/guides 50–500 depends on Google indexing alone, still a guess.
W76 (next DISTRIBUTION fire): the same check for the other steps BEFORE the Jan 5–7 window: read the current rules of r/SideProject, GeekNews Show GN and Show HN from their own pages and compare them with our drafts (links, tags, new-account limits, text written with AI help). Target: every remaining kit step has a rule source + date, or says 'rules not readable from here'. Drafts only; nobody posts.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges unchanged, guesses (poll 20–150, clock 20–200, pair/guides 50–500, DST page 0–200 around March; top end ~10% of the goal). (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; metric = first non-agent poll by 01-11.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.

## 66. Review 2026-12-26 04:58 UTC (12-25 8:58 PM PT Fri) — PLANNER: is there a repeatable channel that does not wait for Google? AI-assistant tool directories, checked for the first time
(§63 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot. KPI re-run 04:56: real polls 7d 0, votes 0; 12-25 = 0 human views, streak 6 (last 12-19); Crawlers none.
W41 (12-26): kyj5482.github.io → 0 pages; control → 2 pages. Same as 12-23 … 12-25. Not Google.
QUESTION: search and guests are both at 0. Assistants (ChatGPT, Claude) can call outside tools ('MCP servers') listed in public directories. Could that bring people to Overlap?
EVIDENCE (read 12-26):
 - Crowded: a few name searches in the official MCP Registry already show at least 11 poll/availability servers (colleague, whenly, overlap.notdown-app, pollendar, doodates, timergy, datepoll, date-poll.zovo, strawpoll, pollunit, 42min) and several time zone meeting finders (mobayilo, timeofmeeting, theluckystrike, zovo). One of them is also called 'overlap'.
 - Use: no public user numbers found for any of them. Only proxy: Timergy's npm package, 281–1,352 downloads a month since March 2026; downloads include robots, so this is not people.
 - Search effect of a listing: whenly.notdown-app.workers.dev has been in the registry since at least 2026-09-04, and our search tool shows 0 pages for that host. One case only; it does not promise us links or indexing.
 - Entry: Claude directory = any paid Claude plan, automatic scan, then listed as 'Community' (claude.com docs). ChatGPT = identity verification + domain challenge. Official registry = GitHub login; no review step mentioned on the page read. All three publish under the founder's identity, so they need the founder's yes.
WHAT THIS MEANS: a weak, unproven channel. No DAU is planned from it. But it is the only channel found so far that agents can prepare completely, costs $0, and leaves the founder one step. The other use of a fire today is rarer and rarer edge cases for 0 visitors.
W96 (one PRODUCT fire, HARD CAP one fire): a small MCP endpoint (/mcp) on our existing Worker with two read-only tools: (1) best meeting hours for given cities + date (DST-aware, says who would be asleep); (2) a prefilled /meet/ link the person opens and finishes alone. The server stores nothing, takes no names or emails, creates no poll; same rate limit idea as the API; tool titles + read-only marks. New source word 'mcp' in the 4 ref lists (v.js, meet/app.js, meet-api/worker.js, report.py if it lists them), Trust review + privacy page line in the same commit. Our difference to show in the answer: comfortable hours per person, clock-change warning.
 Pass = tests for both tools (hours compared with the pair pages), qa-all LIVE, two-minute PASS. If it does not fit in one fire: stop, revert, write why.
 NOT allowed without the founder's yes: any registry or directory listing. That ask comes only after W96 works AND after the Jan 5–7 ask (W58), never as a third ask.
 Kill rule: 30 days after a listing, fewer than 20 human views with ref=mcp → remove the endpoint. No yes by 02-15 → remove it too.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges unchanged, guesses (poll 20–150, clock 20–200, pair/guides 50–500, DST page 0–200 around March; assistants: no basis for a number, counted as 0; top end ~10% of the goal). (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; primary channel = search; metric = first non-agent poll by 01-11.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.

## 67. Review 2026-12-27 05:00 UTC (12-26 9:00 PM PT Sat) — PLANNER: what does 10,000 DAU look like at tools that already have users? First real peer numbers
(§64 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. KPI re-run 04:56: real polls 7d 0, votes 0; 12-26 = 0 human views, streak 7 (last 12-19).
W41 (12-27): kyj5482.github.io → 0 pages; control → 2 pages. Same as 12-23 … 12-26. Not Google.
QUESTION: our ranges and the KPI targets in COMPANY.md were guesses. What do comparable tools publish?
EVIDENCE (read 12-27 from their own pages):
 - Rallly (rallly.co, 'last 30 days'): 371,307 people voted on 71,426 polls = 5.2 per poll, ~12,400 votes + ~2,400 polls a day. The window includes the holidays; a search summary of their press kit showed a higher, undated 433,363 on 80,908.
 - Crab Fit (api.crab.fit/stats, all time): 255,145 events, 1,022,396 people = 4.0 per event. Its Show HN was 2021-03-05: averaged over the 2,123 days since, ~120 events + ~480 people a day.
 - When2meet: 3.0–4.4 million visits a month in April–June (Semrush estimate seen in a search summary; a model, not their data).
 Limits: 'people' may count one person once per poll, so these are upper bounds for DAU. The Crab Fit figure is a lifetime average, not today's rate; old copies of its counter could not be opened from here, so its growth is NOT known. How either tool grew: not found in primary sources.
WHAT THIS MEANS:
 1. Our assumption '~4 voters per poll' holds (4.0 and 5.2).
 2. 10,000 DAU from polls alone = ~1,600–2,000 polls a day = about two thirds of all of Rallly today, a tool first shown in 2015. Crab Fit's lifetime average is ~600 a day.
 3. So 20–150 DAU for the poll at +3 months was too high for a site with 0 visits: now 0–50 (still a guess). The other ranges have no new evidence.
 4. The COMPANY.md targets (50 polls a week in week 4, 500 in week 8) had no basis: 500 a week is over half of Crab Fit's lifetime average (~840). Replaced by the ladder below.
LADDER (one rung at a time; the next rung is not planned before the current one is reached):
 L1 one non-agent poll with ≥1 real guest vote (by 01-11) · L2 10 real polls a week for 2 weeks running, with ≥1 organizer who first came as a guest · L3 ~120 polls a day (Crab Fit's average, ~600 DAU) · L4 ~1,700 polls a day (~10,000 DAU). A daily-use surface (clock) can shorten L4; no evidence for that yet.
W120 (DISTRIBUTION, weekly 12-28, 01-04, 01-11): add one line to weekly.md with Rallly's 30-day numbers and Crab Fit's two totals (one request each). The difference between two Crab Fit readings gives its real current rate and shows whether demand comes back after 01-05. Target: 3 readings by 01-11, then correct L3 and the poll range.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges, all guesses: poll 0–50, clock 20–200, pair/guides 50–500, DST page 0–200 around March, assistants 0. (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; primary channel = search; metric = L1.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.
