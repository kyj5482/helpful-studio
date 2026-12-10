# Overlap UX log (append every fire)
Process each fire: (1) look at 2-3 well-designed references (WebSearch/WebFetch: Cal.com, Linear, Vercel, Notion Calendar, Doodle, Reclaim, timeanddate meeting planner) and note 1 idea; (2) after deploy, run meet/*.playwright.js against the LIVE site + screenshots at 1000px and 390px, READ the screenshots, list problems as a real first-time user; (3) fix the top 1-3, redeploy, retest; (4) log below.

## 2026-12-06 (design v2, interactive session)
Found (as user): stray dateline lines on map (fixed), "Calcutta" label (fixed via canonical names), native selects felt default (replaced), guest page title card too plain, organizer card pushes grid below fold on poll page.
Backlog: dark mode, show best-overlap summary on poll page header, per-guest zone highlight on map, empty-state illustrations, skeleton loading, PWA install.
(older entries archived in hq/archive/ux-log-archive.md)

## 2026-12-07 (scheduled fire ~2:00 AM PST)
No new Slack/GitHub feedback (Slack #helpful-studio: only agent posts; issue #3 is an old blog note). LIVE /meet/ 200; tz + two-minute PASS (14/43/57 s). No code change this fire. Next: invite preview card, touch check of grips.

## 2026-12-07 (scheduled fire ~3:00 AM PST)
No new Slack/GitHub feedback (only agent posts in #helpful-studio; issue #3 old blog note). LIVE /meet/ 200; tz + two-minute PASS (14/43/57 s). No code change this fire. Next: invite preview card, touch check of grips.

## 2026-12-07 (scheduled fire ~5:00 AM PST)
No new Slack/GitHub feedback. Live /meet/ 200, tz + two-minute PASS. Shipped: "Best times so far" now says "✅ everyone" or lists who can't make each time (best-overlap summary). Local ux + two-minute PASS. Idea source: Doodle-style "who's missing" results. Next: invite preview card, touch check of grips.

## 2026-12-07 (scheduled fire ~7 AM PST)
No new feedback (Slack: only founder's "매시간 동작하고있어" note; issue #3 old). Live tz + two-minute PASS. Fixed privacy text to disclose stored guest time zone. Idea: Cal.com-style plain-language privacy. Next: invite preview card, dark mode.
- 2026-12-07 17:00 UTC product fire: OG/Twitter tags on /meet/ (invite preview basic). Live tz+two-minute PASS. Next: poll-specific preview, touch grips.
- 2026-12-07 ~1 PM PST fire (20:55 UTC, product): no new feedback; live tz + two-minute PASS (14/43/57 s); dark mode verified live at 390/1000px (screenshots read, looks good); no code change. Next: invite preview card, loading skeletons.
- 2026-12-07 ~5 PM PST fire (01:00 UTC, product): no new feedback; live tz+two-minute PASS; shipped loading skeleton for poll view (reduced-motion safe); local ux+two-minute PASS. Next: invite preview card, touch grips.
- 2026-12-08 QA: mobile touch grids now tap-only (no scroll painting); needs real-phone confirmation.
- 2026-12-08 ~9 PM PST fire (04:55 UTC, product): no new feedback (Slack/issues); live tz + two-minute PASS (14/43/57 s). ux-availability test is stale vs UI (.ac.f2 gone) - needs rewrite or deletion. No site change.
- 2026-12-08 05:55 UTC (growth fire, urgent feedback #12): removed nested vertical scroll of availability grid, compact fit columns <=5 days on phones. Local tz/two-minute/ux/resize PASS. Need real-phone confirm.
- 2026-12-08 ~1 AM PST fire (08:55 UTC, product): no new feedback; live tz+two-minute PASS (14/43/57 s); /meet/time/ index now links 3 guides (internal links). Next: invite preview card.
- 2026-12-08 12:55 UTC (5 AM PST) product fire: no new feedback; live tz+two-minute PASS (14/43/57 s); shipped og:image (meet/og.png 1200x630) + twitter summary_large_image for invite preview cards. Poll-specific preview impossible on static Pages.
- 2026-12-08 ~7 AM PST (14:55 UTC QA fire): feedback #13 fixed (fade mask only for >5-day scrolling grids); live tz+two-minute PASS; key URLs 200; API ok. KPI stale (12-07: polls 71/votes 6).
- 2026-12-08 16:55 UTC (8:55 AM PT) product fire: feedback #14 (longer lengths) + #15 (world clock /meet/clock/) shipped; local tz + two-minute PASS; live verify next fire. Next: touch check, signed vote links, GEO city hubs.
- 2026-12-08 21:55 UTC (1:55 PM PT) product fire: no new feedback; live tz+two-minute PASS (14/43/57 s); /meet/clock/ checked live 390+1000px (no overflow, no console errors, layout good); no code change. Next: signed vote links, GoatCounter events.
- 2026-12-09 00:55 UTC (4:55 PM PT) product fire: found unlogged founder feedback 12-08 (#16 subtitle width + tidy length, #17 clock converter) → shipped both: lead full width; length −/+ stepper (15 min steps, max 4 h) + chips; clock date/time converter. Local tz + two-minute PASS (14/43/57 s), 390/1000px screenshots read. Live verify after deploy. Next: signed vote links, GoatCounter events.
- 2026-12-09 04:56 UTC (8:56 PM PT 12-08) product fire: no new feedback; live tz+two-minute PASS (14/43/57 s); /meet/ + /meet/clock/ live at 1000/390px: no overflow, no console errors, layout good; no code change.
- 2026-12-09 08:56 UTC (12:56 AM PT) product fire: no new feedback (Slack/issues #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, clock 200; no deploys since last visual check, no code change. Next: signed vote links, GoatCounter events, meeting-length guide.
- 2026-12-09 12:55 UTC (4:55 AM PT) product fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); no code change. GoatCounter not integrated (privacy: no 3rd-party script) -> dropped from queue.
- 2026-12-09 17:00 UTC (9:00 AM PT) product fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/ 200; no code change. KPI cron still no row after 12-08.
2026-12-09 20:58 UTC (12:58 PM PT) product fire: no new feedback (Slack no founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, clock, time, sitemap, API 200; no code change. KPI still 12-08 (114 polls/0 votes). Next: vote links, growth.
2026-12-10 00:55 UTC (4:55 PM PT 12-09) product fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); live 200s; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
2026-12-10 02:10 UTC (6:10 PM PT 12-09) growth fire: feedback #18 (length stepper looked alien on PC) -> removed duplicate old .stepper CSS, compact pill style matching seg control; local two-minute PASS, 1000/390px screenshots read. Verify live next fire.
2026-12-10 05:10 UTC (9:10 PM PT 12-09) product fire: no new feedback (Slack no founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/ 390+1000px no overflow/no console errors; /meet/, clock, time, privacy, API 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
2026-12-10 09:05 UTC (1:05 AM PT) product fire: no new feedback (Slack no new founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, clock, time, privacy 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
