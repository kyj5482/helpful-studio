# PLAN — Planner (strategy agent). Skeptical, evidence-first. Updated 2026-12-24 10:10 UTC; read §54, §62, §63 and §64 FIRST (§54 corrects site age + sitemap claim; §60 corrected '48 fires/day' to ~24 and holds the W36 text); all other reviews (§10–§53, §55–§61) are in hq/archive/PLAN-reviews.md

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

## 62. Review 2026-12-23 19:57 UTC (12-23 PT Wed, noon) — PLANNER: the DST checker gets its own page now, not after 01-11
(§10–§51 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. KPI unchanged since §59 (row 12-23: real polls 7d 0; 12-22 = 0 human views, streak 3; Crawlers none). W41 already done today (§61) → not repeated.
QUESTION: which of our tools has the least competition, and does it have a URL a searcher or a post can land on?
EVIDENCE (3 searches on 'recurring meeting + daylight saving + checker/tool'):
 - Results = help pages (Doodle, Microsoft, Zoom, Webex, Teamup, Google Calendar) and articles (universaltimedate, converttime, cal.com, Fortune). Same picture as the 12-14 probe. Polls and pair pages: every search finds 5+ established tools.
 - Nearest tool, opened in a browser: 'Recurring Meeting Planner' (worldtime-6t3.pages.dev) looks 3/7/14 days ahead and lists good hours; no list of dates when the meeting moves. zonecross.pages.dev = guide + ordinary planner (its page read, tool not opened). prod-time-tools.pages.dev and wisechecker.com: seen in results, NOT opened. So: 'we found no equal', never 'the only one'.
 - Two of these are free *.pages.dev sites, so a small new site can appear for this topic.
 - Ours (LIVE check, 390 px): #dst on the clock lists the right 2027 dates (US 03-14 and 11-07, Europe 03-28 and 10-31, seen as the first Wednesday after each). But it is a card about 1,900 px down a page titled 'World Clock'; a #fragment has no title or description of its own, so nothing can rank or be shared as 'DST checker'.
DECISION: one logged exception to the E3 page freeze: build /meet/dst/ (W46). PLAN §23 set this decision for 01-11; moved up because the use peaks around 03-14 and a page needs time to be found (81 days left today).
AGAINST IT (taken seriously): none of our 228 URLs is known to be indexed, so page 229 may get 0 visits too. The checker is seasonal. It does not remove bottleneck ①. Accepted because it is about one fire of work, reuses finished code, and gives the founder a hook the crowded poll does not have ('your weekly call may move on March 14').
W46 SPEC (next GROWTH or PRODUCT fire):
 1. /meet/dst/index.html, title 'Will daylight saving move your recurring meeting? Free checker'. Tool on the first screen: weekday, time, cities → dates + old → new local time. Share link holds the choices.
 2. Move the card's logic (meet/clock/app.js 'N4 DST check') into one shared file used by both pages; do not copy it. The clock card stays and links to the page.
 3. Without JavaScript: a real table built from tz data (New York, London, Los Angeles, Seoul, weekly 9 AM New York, next 12 months) + 3 FAQs (JSON-LD). Not a repeat of the gap-weeks guide: link to it.
 4. View beacon: add a page word to the worker (deploy the worker first), report.py, sitemap, llms, pages that now link to clock/#dst, privacy text if its page list changes. Tap targets, 390/1000 screenshots, one new playwright guard wired into qa-all.
 5. No new Shorts or posts until the founder posts; one line in START-HERE only.
MEASURE: views of the page and polls with ref=dst. KEEP if by 04-11 it has ≥20 human views or ≥1 search visit; otherwise merge it back into the clock with a redirect stub.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges unchanged, guesses (poll 20–150, clock 20–200, pair/guides 50–500; DST page 0–200 and only around March; top end still ~10% of the goal). (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged, one more entry: DST page → poll → guests. Metric = first non-agent poll by 01-11.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one (① Search Console status + Request indexing ② '해도 돼'). Top lever = ①.

## 63. Review 2026-12-24 04:57 UTC (12-23 8:55 PM PT Wed) — PLANNER: a real, current need our checker already answers but our page never names
(§60 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. KPI row 12-24: real polls 7d 0, votes 0; 12-23 = 0 human views, streak 4 (last 12-19); Crawlers none.
W41 (12-24): kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Same as 12-23. IndexNow: /meet/dst/ was sent at its first deploy (12-23 21:03 UTC), status 200. 200 = received, not indexed.
FOUND (pages read, 12-24): Canada's change on 2026-11-01 put calendar entries one hour late.
 - Google has a user help page and an admin page only for this: events made before the rule change (BC 07-20, Alberta 09-08, Manitoba mid-October) show 1 h late from 11-01. It says it moves most of them back itself, but not series with exceptions, nor invitations from Outlook users.
 - Microsoft: calendars and existing series need the new zones 'Pacific Time (British Columbia)', 'Mountain Time (Alberta)', 'Manitoba'.
 - Calendly thread (859 views, 22 replies, from 07-08): BC treated as US Pacific; staff announced a BC fix 09-30, an Alberta zone was still pending then; one user reported a new problem 10-17. Current state NOT checked.
WHY IT MATTERS HERE: part one (broken old entries) is served by Google and Microsoft. Part two is not: on 2027-03-14 the US moves and these provinces do not, so weekly US–Canada calls move by one hour, many for the first time.
 LIVE check, /meet/dst/ at 390 px: Los Angeles+Vancouver, both ways round, and New York+Winnipeg+Edmonton are right (first Wednesday after = 03-17; back 11-10). But the page does not contain the words Vancouver, Calgary, Edmonton or Winnipeg without a visitor choosing them.
W54 (next GROWTH fire; existing page only, so the E3 freeze holds):
 1. /meet/dst/: FAQ + JSON-LD 'Will my weekly call between the US and Vancouver, Calgary or Winnipeg move in March 2027?' with the dates, and one ready link that opens the checker with Los Angeles + Vancouver. Edit build_dst.py, not the built table.
 2. FAQ 'Why does my meeting with Vancouver, Calgary or Winnipeg show one hour late?' = short answer + links to the Google and Microsoft pages. We explain; we do not claim to fix calendars. Re-read both pages first.
 3. BC wording as in W31 ('As of December 2026 … no reversal has been decided'); add the page to bcrule.test.py's file list. One line in llms.txt; link from guide 22.
 Target: FAQ present on LIVE, dates equal to zoneinfo, qa-all green. Result measure = the W46 rule (≥20 human views or ≥1 search visit by 04-11).
AGAINST IT: nobody finds the page today, so this changes 0 views now. It is one fire, and it makes the page more specific than the help pages that fill the general query.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges unchanged, guesses (poll 20–150, clock 20–200, pair/guides 50–500, DST page 0–200 around March; top end ~10% of the goal). (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; metric = first non-agent poll by 01-11.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.

## 64. Review 2026-12-24 10:10 UTC (12-24 2:10 AM PT Thu) — PLANNER: what a launch post is worth (peer data), so what we should expect from ours
(§61 moved to hq/archive/PLAN-reviews.md.)
Founder Slack 24 h: none (all 🤖); #3 moot; notes 0. No new KPI data since §63 (row 12-24: real polls 7d 0; 12-23 = 0 human views, streak 4; Crawlers none). The 05:56 kpi run log prints today's partial views too: none so far.
W41 already done today, but both queries were repeated in the search tool's slower, fresher mode: ours 0 pages, control 2. So a stale quick index does not explain our 0. Still not Google.
QUESTION: the kit's later step is a Show HN post. What did the same kind of tool get there?
EVIDENCE (public Hacker News search API, 10 queries, titles about time zones / group scheduling; one snapshot, points only, no visit numbers):
 - 37 Show HN posts: median 2 points; 3 reached 10; none reached 50. Since 2024: 23 posts, median 2, 2 reached 10.
 - Best: Kukkee 41 (2022), Time Keep 26 and Timezone App 19 (both March 2026).
 - Rallly got 4 points (2015), Crab Fit 2 (2021), LettuceMeet 2 (2018). All three are known tools today, so that post is not what made them known. How they did grow: searched twice, NOT found.
 - Big posts exist only for time references, long ago: Time.is 661 (2012), Every Time Zone 386 (2012), World Time Buddy 239 (2011).
 Limits: title filter, max 100 hits per query, survivors only; 2 points can still bring some visits and a link.
WHAT CHANGES:
 1. Show HN = a lottery ticket (about 1 in 12 got 10+ points). No forecast may count on it; it stays optional and last. Line added in START-HERE.
 2. The first real user most likely comes from one real meeting (START-HERE ⓪), because each poll shows the product to its guests. This is reasoning, not data: our k≈0.2 is a guess, no real poll exists yet.
 3. Reaching 10,000 DAU needs a channel that repeats (search or guests), and both are at 0. No launch closes the gap.
W58 (DISTRIBUTION, weekly Mon 12-28 PT): in the weekly message, offer ONE thing for Jan 5–7: START-HERE ⓪ (one real meeting through Overlap). It replaces ask ② in that message only, so there are never more than two asks. Target: ≥1 real poll with ≥1 real guest vote by 01-11.
W59 (PLANNER, from now): one full review per UTC day. A later PLANNER fire the same day with no founder message and no new KPI row or view = a short check (5 lines in STATE, no new § here). Reason: §61–§64 used four fires in 20 hours on unchanged KPI data.
Answers: (1) No; DAU est 0 → gap 10,000. Ranges unchanged, guesses (poll 20–150, clock 20–200, pair/guides 50–500, DST page 0–200 around March; top end ~10% of the goal). (2) PRUNE: none (no new traffic data; re-judge 01-11). (3) Loop unchanged: clock/pair/DST page → poll → guests → invite card; metric = first non-agent poll by 01-11.
Bottlenecks: ① discovery (Google status unknown) ② holiday lull to 01-05 ③ ~24 fires/day vs 0 visitors.
Asks: the same two, no new one. Top lever = ① Search Console status + Request indexing.
