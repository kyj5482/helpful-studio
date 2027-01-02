
## 2026-12-06 (flow reorder, "2-minute rule")
Founder: organizers think about the OTHER PEOPLE first, not about their own free days; whole creation should take under 2 minutes.
Change: order is now 1 Who are you meeting (guest city chips, your zone auto-detected) → 2 name (optional) + length → 3 days (next 5 weekdays pre-selected; next week/clear) → 4 grid pre-filled with hours that suit everyone → Create. Name optional (auto "Meeting with Seoul, London").
Budget test: meet/two-minute.playwright.js (simulated human timing: 2.5 s/tap, 0.35 s/char, reading pauses; budget 120 s). Result: fast 2 actions ~14 s, typical 8 actions ~43 s, slow 7 actions ~57 s. RULE: any change that makes a path exceed 120 s, or the fast path exceed 6 actions, must be redesigned. Run it against the LIVE url after each deploy.
Next ideas: remember guest cities/length in localStorage for repeat organizers; one-tap "same as last time"; mobile hero collapsed (done).

## 2026-12-06 (discoverability)
Founder: dragging across time-zone bands works but users won't discover it → clicking must be the obvious path. Done: click a column picks instantly; ◀ Earlier / Later ▶ buttons; copy says "Tap a column"; voting hint says "Tap a time" with drag as a tip. Principle: every gesture feature needs a visible tap-only equivalent and a hint.

## 2026-12-06 (Teams-style range blocks, scheduled fire)
Reference idea: Teams/Outlook scheduling assistant shows one continuous block with a time-range label rather than a pile of cells. Founder asked (Slack 9:53 AM PST) for that feel on "When can YOU meet?".
Shipped: contiguous selected hours per day merge into one block (flat joins) with label "10 AM–2 PM"; hint says drag down a day. Verified locally (Playwright drag at 1000px/390px, 2-minute test passes 14/43/57 s). Found: on 390px the drag stops at screen edge scroll (3 of 4 cells) — acceptable, tap still works. Next: edge resize handles, live retest after deploy, dark mode, best-overlap summary.

## 2026-12-06 (dark mode, scheduled fire ~11:00 AM PST)
Live retest before change: tz tests + two-minute test PASS on live (14/43/57 s). No new Slack/GitHub feedback.
Reference idea: Linear/Vercel-style dark surfaces with elevated cards instead of inverted colors.
Shipped: prefers-color-scheme dark theme for /meet/ (tokens + surface overrides; green/amber comfort colors retuned). Screenshots 1000/390 read: calendar, segmented control, time axis fixed after first pass. Next: dark-mode check of poll/vote page, resize handles, best-overlap summary.

## 2026-12-06 (scheduled fire ~12:00 PM PST, dark-mode poll page)
No new Slack/GitHub feedback (issue #3 is an old blog item). Live tz + two-minute tests PASS (14/43/57 s). Reference idea: Linear-style tinted (not white) status chips in dark UI.
Found: poll page dark OK, but "auto-detected" badge and time-zone button hover stayed light-mode colors. Fixed with dark overrides. Next: resize handles, skeletons, remember guest cities.

## 2026-12-06 (scheduled fire ~1:00 PM PST)
No new Slack/GitHub feedback. Reference idea: Cal.com remembers last-used settings for repeat organizers.
Shipped: "recent guest cities" — after creating a poll, those zones are pinned first in the quick-add chips next time (localStorage, max 8 chips). Local tz + two-minute tests PASS (14/43/57 s). Next: live retest after deploy, resize handles, best-overlap summary, privacy page/rate limit.

## 2026-12-06 (scheduled fire ~2:00 PM PST)
No new Slack/GitHub feedback. Live tz + two-minute tests PASS (14/43/57 s). Reference idea: Linear-style skeleton placeholders instead of "Loading…" text.
Shipped: shimmering skeleton card on poll page load (respects reduced-motion). Next: resize handles, privacy page/rate limit, live retest of skeleton.

## 2026-12-06 (scheduled fire ~3:00 PM PST)
No new Slack/GitHub feedback. Reference idea: Cal.com-style quiet footer privacy note. Shipped: collapsible Privacy note in /meet/ footer; API best-effort rate limit (30 writes/min/IP, 429). Local tz + two-minute tests PASS (14/43/57 s). Next: live retest after deploy, resize handles.

## 2026-12-06 (scheduled fire ~4:00 PM PST)
No new Slack/GitHub feedback (last founder item #10 DONE). Best-overlap summary already live ("Best times so far"). Local + LIVE tz/two-minute tests PASS. No code change this fire; next: resize handles, final-time card showing guests' own zones.

## 2026-12-07 (scheduled fire ~5:00 PM PST)
No new Slack/GitHub feedback. Reference idea: Google/Outlook calendar events have edge grips for resizing.
Shipped: resize grips on top/bottom of each selected block in the organizer grid (drag to extend/shrink; tap cells remains the tap-only path; hint updated). Found+fixed during test: stale range label ("9 AM–1 PM") stayed on a deselected cell after resizing. New test meet/resize.playwright.js PASS; tz + two-minute (14/43/57 s) PASS. Next: live retest after deploy, touch-device check of grips, final-time card showing guests' zones.

## 2026-12-07 (scheduled fire ~6:00 PM PST)
No new Slack/GitHub feedback (GitHub issue #3 is a blog note, no action). Reference idea: Cal.com booking-confirmed screen lists who is attending and offers copy-to-clipboard.
Shipped: final-time card now shows "Can make it: <names>" and a "Copy times for chat" button (multi-zone text). Mock-mode journey (organizer → vote → pick final) PASS at 390px; tz test PASS. Not yet done: storing guests' real zones (needs API field) so the card can list their own zones; live retest after deploy.

## 2026-12-07 (scheduled fire ~7:00 PM PST)
No new Slack/GitHub feedback. Reference idea: Cal.com confirmation lists attendees with their own local time.
Shipped: API stores each guest's real time zone (votes.tz column, validated; workflow adds the column with ALTER); final card now shows "Can make it: Name (their local time)". Local two-minute (14/43/57 s) + resize + tz tests PASS. Next: live retest after API+Pages deploy, touch check of grips.

## 2026-12-07 (scheduled fire ~8:00 PM PST)
No new Slack/GitHub feedback (Slack #helpful-studio read; only issue #3 is an old blog note). LIVE two-minute PASS (14/43/57 s), tz test PASS. No code change this fire. Next: touch check of resize grips, invite preview card.

## 2026-12-06 (scheduled fire ~9:00 PM PST)
No new Slack/GitHub feedback. LIVE tz + two-minute PASS (14/43/57 s). Reference idea: Linear/Cal.com enlarge invisible hit areas on touch. Shipped: on coarse pointers resize grips get a ~40px invisible hit area (grips were 6px tall). Local resize + two-minute PASS. Next: invite preview card (needs per-poll OG; static host limits it), live retest after deploy.

## 2026-12-07 (scheduled fire ~9:55 PM PST)
No new Slack/GitHub feedback (Slack #helpful-studio: only agent posts; issue #3 is an old blog note). LIVE two-minute PASS (14/43/57 s) + tz test PASS. No code change this fire. Note: two-minute test takes the URL as argv[2], not an env var. Next: invite preview card (static host limits per-poll OG), touch check of grips.

## 2026-12-07 (scheduled fire ~11:55 PM PST)
No new Slack/GitHub feedback. LIVE two-minute + tz PASS. Mobile screenshot (390px) read: availability grid is clipped on the right with no cue that it scrolls. Shipped: right-edge fade + "↔ Swipe sideways to see more days." hint on narrow screens. Local tz/resize/two-minute PASS. Next: invite preview card, touch check of grips.

## 2026-12-07 (scheduled fire ~12:55 AM PST)
No new Slack/GitHub feedback (Slack #helpful-studio: only agent posts; issue #3 is an old blog note). LIVE tz + two-minute PASS (14/43/57 s); /meet/ returns 200; swipe-hint fix is live. No code change this fire. Next: invite preview card, touch check of grips.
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
2026-12-10 12:55 UTC (4:55 AM PT) product fire: no new feedback (Slack no founder msgs; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/ 390+1000px no overflow/no console errors, screenshot read OK (city input placeholder slightly clipped at 390px, minor); /meet/, clock, time, privacy 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
2026-12-10 17:05 UTC (9:05 AM PT) product fire: no new feedback (Slack only agent posts; issue #3 old); live tz+two-minute PASS (14/43/57 s); /meet/, clock, time, privacy 200; no code change. KPI 12-09 polls 159/votes_24h 0. Next: vote links, growth.
2026-12-10 21:15 UTC (1:15 PM PT) product: #9 one-tap personal vote links shipped (confirm card, merge, no auto-save on GET for scanner safety); screenshots 390/1000 read: card clean, guest greeted by name; organizer per-guest copy buttons. Minor debt: native <details> summaries look default.
2026-12-10 21:58 UTC (1:58 PM PT) growth: added muted 'Questions' FAQ under /meet/ tool (4 Q&A, bold UI labels, hidden on poll view); 390/1000 screenshots read: readable, no overflow. Debt unchanged: native <details> Privacy summary.
2026-12-10 22:57 UTC (2:57 PM PT) QA: new 404 page in house style (cards, dark mode); reversed city-pair URLs now redirect instead of dead-ending; 390px screenshot read, no overflow.
2026-12-11 00:10 UTC (4:10 PM PT 12-10) product debt: native <details> summaries ('Preview email HTML', 'Personal emails per guest', footer 'Privacy') now custom: 48px rounded rows with accent chevron that flips, tinted open state, footer pill; light/dark 390/1000 screenshots read, no overflow.
2026-12-11 00:58 UTC (4:58 PM PT 12-10) product: at 1000px the fixed save bar was a full-bleed white band wider than the 852px cards → now a floating rounded dock (same width as cards, 14px off bottom, soft shadow); mobile unchanged. Live <details> rows confirmed in house style; quick-vote card 390 read clean.
2026-12-11 01:55 UTC (5:55 PM PT 12-10) growth: new US-Europe guide tables read at 390px — 2-col tables wrap cleanly, no overflow; guide template still uses frozen tax nav (Deductions calculator link) — consider meet nav for topic:meet posts.
2026-12-11 03:02 UTC (7:02 PM PT 12-10) QA: 75-min poll now creatable (stepper and API agree); poll header still prints '75 min' while the stepper says '1 hr 15 min' — align with durFmt next product fire. Title field gets an accessible name.
2026-12-11 04:59 UTC (8:59 PM PT 12-10) product: poll header '1 hr 15 min · N replied' matches stepper; final card calendar actions now a tidy button row (.ics primary, Google Calendar secondary) — 1000 light + 390 dark screenshots read, no overflow.
2026-12-11 05:55 UTC (9:55 PM PT 12-10) growth: meet guides now show Overlap nav (poll/clock/city pairs/guides); 'City pairs' wrapped mid-link at 390px → nav links nowrap; new guide 4-col tables dense but readable at 390, no overflow.
2026-12-11 06:55 UTC (10:55 PM PT 12-10) QA: shared guide links will now unfurl as a large Overlap card (og.png 1200x630) instead of a bare URL; no visual page change; live tests at 390/1000 (duration/quickvote/notfound) PASS.
2026-12-11 09:20 UTC (1:20 AM PT 12-11) product: live 1000/390 read — clean, no overflow; added quick chip stayed '+ Seoul' (only faintly dimmed) so it looked un-added → now '✓ Seoul' tinted+outlined, tap toggles off; 390 placeholder was clipped ('…India' cut) → 'Or type a city or zone — Seoul, KST…' fits (dark 390 screenshot read).
2026-12-11 10:10 UTC (2:10 AM PT 12-11) growth: new guide's 5-col period table overflowed 31px at 390 → 4 cols (Berlin = London −1 noted); hub tables scroll inside their own .w box at 390 (ok), gap column now signed (−5 h / +9 h).
2026-12-11 10:55 UTC (2:55 AM PT 12-11) QA: dark-mode selected chips ('✓ Seoul', '1 hr') and clock 'Convert' were white on lavender (2.7–3.0:1) → dark ink on lavender, crisper; Overlap links a shade deeper blue (AA). Pair pages still have no dark mode — candidate for a product fire.
2026-12-11 12:58 UTC (4:58 AM PT 12-11) product: pair/hub/guide pages were light-only (white glare at night next to dark /meet/) → full dark palette; read pair 390 dark (light-blue CTA, dark ink, readable), hub 1000 dark table (rows bordered #323a4b), guide period table 390 dark — no overflow; nav now Overlap-first instead of tax 'Home'.
2026-12-11 13:55 UTC (5:55 AM PT 12-11) growth: new Asia–Oceania guide's 5-col period table overflowed 22px at 390 → Brisbane/Perth (constant) moved to text, 3 cols fit; hubs end with a 'Regional guides' list (1000 read, tidy).
2026-12-11 15:00 UTC (7:00 AM PT 12-11) QA: iPhone-13 touch run — tapping a lone selected hour did nothing (grip hit area covered the cell) → now toggles; finger drag on grip still resizes; range label '2 PM–7 PM' overflowed the 60 px cell at 390 → '2–7 PM' fits on one line under the grip (crop read).
2026-12-11 16:55 UTC (8:55 AM PT 12-11) product: as organizer, typed 3 guest names then changed 'Times shown in' → the list vanished (panel rebuilt on every redraw) → names persist per poll; nothing showed who had already answered → green '✓ Copy email for Mina' + '1 of 3 replied'; chat users had no per-guest link → 'Copy links for 2 still waiting' (Name: link?as=Name lines). 1000/390 read: tidy, no overflow.
2026-12-11 17:55 UTC (9:55 AM PT 12-11) growth: new comparison table had 5 columns → 155 px sideways overflow at 390 → 3 short columns, read 390 dark crop: all rows wrap cleanly, Overlap link visible in last row.
2026-12-11 19:02 UTC (11:02 AM PT 12-11) QA: moved /meet/ JS to app.js under a strict CSP — read 390 live after chip tap: identical layout, '✓ Seoul' chip + 'Seoul · GMT+9 ×' tag render, no console errors; no visual change intended.
2026-12-11 20:10 UTC (12:10 PM PT 12-11) distribution: final card's 'In other zones' listed fixed LA/NY/London/Kolkata/Tokyo even when voters were elsewhere → voters' own zones with city names; calendar invites had no way back to the poll → link + per-zone times in details; 390 read: hint wraps cleanly, no overflow.
2026-12-11 21:05 UTC (1:05 PM PT 12-11) growth: new guide's 13-row overlap table at 390 dark — 3 columns wrap to 2–4 lines per cell but stay inside the viewport (scrollWidth 390); 'same (7.5 h)' shorthand keeps July column narrow; 5-col period tables also 0 px overflow.
2026-12-11 21:55 UTC (1:55 PM PT 12-11) distribution: as a guest who just tapped 'Yes, save', the page dead-ended (only 'close this page') → one quiet outline-button card under Best times: 'Make your own poll: free, no sign-up'; 390 dark read: fits one line, matches .calbtn style, no overflow.
2026-12-11 22:55 UTC (2:55 PM PT 12-11) product: a returning organizer had no way back to a poll except the original tab/link → collapsed 'Your polls on this device (N)' card above step 1 (absent on first visit so fastest path unchanged); 390 dark read: 658 px overflow from a long nowrap title (grid min-width:auto) → minmax(0,1fr) + min-width:0, now ellipsis; × 44 px tap target.
2026-12-11 23:45 UTC (3:45 PM PT 12-11) growth: 4-col 'least-bad hour' table for 3-city groups at 390 dark — cells wrap to 3–5 lines but scrollWidth 390, readable; kept 'Group | Jan | Jul | Worst-off' instead of per-city columns (9 cols would overflow).
2026-12-12 00:25 UTC (4:25 PM PT 12-11) product: an organizer who re-checks a poll on the train had no app icon and a dead page offline → installable PWA (manifest + overlapping-circles icon) + offline shell; 390 dark/1000 light LIVE read: layout unchanged, first paint same; icon v1 overlap region was invisible (single alpha layer) → two composited layers so the intersection reads brighter.
2026-12-12 00:55 UTC (4:55 PM PT 12-11) growth: Africa guide's 5-col period tables overflowed 41 px at 390 dark because the 'Johannesburg' header can't wrap → 'Jo’burg' in those headers only (21-row overlap table keeps full names, wraps fine); scrollWidth 390, table screenshot read.
2026-12-12 01:25 UTC (5:25 PM PT 12-11) QA: meeting guides were the last Overlap pages without a CSP → added one allowing only GoatCounter; reading LIVE guide: no visual change, tables/links intact, 0 CSP console errors.
2026-12-12 01:55 UTC (5:55 PM PT 12-11) distribution: the beacon must be invisible — 1×1 img at left:-9px with alt="" (decorative), no layout shift; a11y 28/28 unchanged; /meet/ fetch reads its body so 'loading' never lingers in devtools.
2026-12-12 02:55 UTC (6:55 PM PT 12-11) product: a clock user who wanted to schedule had to re-enter every city on /meet/ → CTA now carries the clock's cities ('Make a free poll with these 3 cities →'); 390 dark/1000 light LIVE read: one line, no overflow; clock is now installable and opens offline. Spotted: clock converter still uses native date/time inputs (default-looking) → next product item.
2026-12-12 03:25 UTC (7:25 PM PT 12-11) growth: a hub reader who wanted London's current time had no path but the nav → 'Time now in London' block (UTC+0 Jan / UTC+1 Jul) + link clock/#add=<zone> that MERGES into their saved clock (old #c= would have wiped it); 390 dark read: no overflow (sw 390), link wraps cleanly under the CTA.
2026-12-12 03:55 UTC (7:55 PM PT 12-11) QA: home/guide index/feedback were the last pages without a CSP → same GoatCounter-only meta; no visual change, 0 console CSP errors on 11 pages; an injected inline script is now blocked site-wide.
2026-12-12 04:25 UTC (8:25 PM PT 12-11) distribution: no UI change; the founder-facing number should be one line — report.py prints 'DAU proxy N → gap to 10,000' so Slack/weekly can quote it directly instead of raw CSV rows.
2026-12-12 05:25 UTC (9:25 PM PT 12-11) product: clock converter used browser-default date/time inputs (look differs per OS, fiddly on phones) → custom steppers ‹ Sat, Dec 12 › and − 9:00 AM + (30-min steps, midnight wraps the date) + quick time chips 9 AM–9 PM; after Convert, every step/city chip re-converts live.
  390 dark read: side-by-side truncated the date ("Sat, De…") → steppers stack below 440 px, full label visible; 1000 light read: two steppers in one row, chips below; no overflow, 0 console errors.
  New test meet/converter.playwright.js (in qa-all, 15 tests): no native inputs, quick time, wrap, LA 9 AM → Seoul 2 AM, live update, overflow.
2026-12-12 05:55 UTC (9:55 PM PT 12-11) growth: sharing the home page, guide index or feedback link in chat showed a bare URL → same 1200×630 Overlap card as guides; no visual change on page.
  Clock page said 'Quick Time Zone Check' though it now converts any date/time → title/OG 'World Clock & Time Zone Converter' so the search snippet matches what the page does.
  Checked: CSP 11 pages still PASS, converter 18/18, PWA 12/12 locally.
2026-12-12 06:25 UTC (10:25 PM PT 12-11) QA: no UI change; crawl now guards what every shared/search snippet shows — all 226 pages have a unique title, description, OG image and CSP; a future page missing one now turns qa-all red instead of silently passing.
2026-12-12 06:55 UTC (10:55 PM PT 12-11) distribution: no UI change; founder kit opened with 7 sections of equal weight → one bold line on top says which single 5-min step matters (AlternativeTo).
2026-12-12 07:25 UTC (11:25 PM PT 12-11) planner: no UI change; first visit data says nobody has seen any page yet (12-11 = 0) — design polish is not the constraint until one external link exists.
2026-12-12 07:55 UTC (11:55 PM PT 12-11) product: a Seoul organizer inviting Berlin got an email listing LA/New York/London/UTC times — none of them the guest's → email now lists the poll's own cities ('Seoul: Tue, Jan 12, 9:00 AM GMT+9 / Berlin: …'), so each guest finds their line without math.
  Rendered the email HTML at 390 px and read it: 3 cities per option wrap cleanly, 'Works for me' link column intact; organizer card at 390 unchanged apart from hint copy ('in your guests’ cities').
  Test debt: two-minute 'slow' path assumed ≥21 selectable days left in the month — fails Dec 12+ in PT; now taps the last selectable day.
2026-12-12 08:25 UTC (12:25 AM PT 12-12) growth: no visible UI change; search engines/AI read the tool as 'Overlap' (collides with another Overlap) → structured data now says 'Overlap: Time Zone Meeting Poll' by Helpful Studio with a feature list, matching the listing name.
  Home page had no structured data at all → Organization + WebSite + list of the 3 tools, so an AI answer can cite the right entity.
  Checked LIVE: CSP 11 pages, crawl (unique titles/OG/JSON-LD), two-minute 8/7 actions all PASS.
2026-12-12 08:55 UTC (12:55 AM PT 12-12) QA: an organizer who regrets a poll (typo'd title, wrong people) had no way to remove it except posting the link in a public GitHub issue → 'Delete this poll' disclosure at the bottom of the share card.
  Destructive action uses a two-tap arm/confirm on our own button ('Tap again to delete for everyone') instead of a native confirm() dialog; closed by default so the 2-minute path is untouched.
  Read the 390px dark screenshot: disclosure matches the other <details> rows, hint text wraps cleanly, button stays within the card.
2026-12-12 10:25 UTC (2:25 AM PT 12-12) product: home page (domain root) cards — only the blue title was tappable; a visitor tapping the description did nothing → whole card is the link now, primary card gets an accent border + 'Make a free poll →' button.
  Read 390 light + 1000 dark screenshots: CTA is the first thing below the intro, cards tighter (no empty band above titles), dark mode added (home was white at night).
  Live walk of /meet/ at 390/1000: no console errors, no horizontal scroll; step 1 still above the fold.
2026-12-12 11:25 UTC (3:25 AM PT 12-12) QA: no visible change; read quick-done-390 (LIVE one-tap answer): 'Saved, Mina' card, 2 chosen times green-checked, sticky 'Save 2 times' bar — fine.
  Page weight now guarded: /meet/ first visit = 52 KB gzipped total (half is the band-map data geo.js) — a future heavy lib/font would fail qa-all.
  Candidate later (not now, freeze): lazy-load geo.js only when the map opens would halve /meet/ first load.
2026-12-12 12:55 UTC (4:55 AM PT 12-12) product: grid block start read '9 AM / 9 AM–5 PM' (hour twice, 3 lines on a 60px cell at 390px) → start cell shows only the range '9 AM–5 PM'.
  Dark mode: picked cells had green text on purple (low contrast, looked broken) — a later dark '.ac.f2' color beat '.ac.on'; now white like light mode.
  a11y.playwright.js checks contrast but not pressed grid cells — candidate: add '.ac.on' text contrast to it next QA fire.
2026-12-12 13:55 UTC (5:55 AM PT 12-12) QA: no visible change; read LIVE touch-grip (390): selected block shows one '2–7 PM' range label, white on purple, grips visible — the 12:55 fix is live.
  Automated guard: a11y test now picks a guest + next week and checks contrast INSIDE selected grid cells (light/dark × 390/1000); it fails at 3.27 if the dark green-on-purple bug returns.
  Previously gradients were skipped by the contrast check, so every selected cell was invisible to it — any future gradient-backed control needs this stateful-pass pattern.
2026-12-12 15:25 UTC (7:25 AM PT 12-12) product: walked the VOTER side on LIVE (Seoul guest, LA organizer poll, 390/1000, light/dark) — in dark mode a voter's tapped times became pale-green cards with white text (contrast 1.08: '12:00 AM' invisible) → dark .slot.mine now deep green, white text, bright green ring + ✓.
  Light mode voter view fine; heat cells (1 yes blue) vs my picks (green ring + ✓) are distinct; no console errors, no h-scroll.
  a11y.playwright.js now has a VOTER pass (mocked poll GET, taps a slot, audits .slot.mine): FAILs on LIVE-before-fix (1.08), PASSes on fix. Light '.ac.f0/.tag.g0' chips have no dark variant (contrast OK, looks light-on-dark) — candidate.
2026-12-12 15:55 UTC (7:55 AM PT 12-12) growth: every meeting guide now ends with 'Planning a group meeting?' (3 links to the poll-intent guides, self skipped) — before, the when2meet/Doodle alternatives guide had no links from other guides.
  390px render read: block sits after FAQ, before the footer note; plain underlined links, no h-scroll, no console errors.
  Candidate (after freeze): mention Rallly/FindOurTime in the alternatives guide if not already covered.
2026-12-12 16:25 UTC (8:25 AM PT 12-12) QA: no visible change; LIVE qa-all 16/16 (two-minute, touch, a11y light/dark incl. voter + grid passes, csp, perf, crawl).
  Data trust: same-day duplicate KPI rows made the report show '(none) 0, (none) 0' and could double DAU proxy once views arrive → report.py dedups (last row wins).
  Candidate (product, funnel polish): dark variants for '.ac.f0/.tag.g0' chips still pending.
- 12-12 16:55 fixed wording in /meet/ meta + JSON-LD featureList + llms + all kit drafts → 'comfortable local hours'.
- 12-12 16:55 next: read first meet-views.csv row (12-13) and judge funnel vs discovery per PLAN §10.
- 12-12 16:55 distribution: copy audit vs LIVE app.js legend — 'working hours' overclaimed (grid shades comfortable 8a–9p / early-late / asleep, not work hours).
2026-12-12 17:55 UTC (9:55 AM PT 12-12) product: dark-mode grid 'asleep' hours (SEO 11p…6a) were pale pink cards — the only light blocks on a dark page, louder than the selected blue block.
  Now deep plum #2e2230 with #d3b6c8 text (8.1:1), matching the dark green/amber 'comfortable'/'early-late' chips; legend chip too. 390 screenshot read: grid reads calm, selection stands out.
  Candidate (funnel polish): '✨ Select what suits everyone (9a–5p)' wraps to 2 lines at 390 — shorten label?
2026-12-12 18:25 UTC (10:25 AM PT 12-12) growth: /meet/ footer 'Guides:' now 3 links (schedule across time zones · 3+ time zones · When2meet & Doodle alternatives).
  390px render read: wraps to 4 lines, plain underlined links, no h-scroll, no console errors.
  Note for agents: a shallow clone makes build.py date every sitemap page 'today' — git fetch --unshallow before building.
2026-12-12 18:55 UTC (10:55 AM PT 12-12) QA: LIVE dark 390 grid read — plum 'asleep' cells, green/amber chips, blue selection all calm and legible; no h-scroll, no console errors.
  Defect: autofill button label wrapped as '(9a–' / '5p)'. Fix: U+2060 word joiners around the en dash → '✨ Select what suits everyone' / '(9a–5p)'.
  Candidate (funnel polish): grid header 'Tue, Dec 15' wraps to 2 lines per column at 390 — fine, but 'Mon 14' short form would save a row.
2026-12-12 20:25 UTC (12:25 PM PT 12-12) product: grid day headers 'Tue, Dec 15' wrapped unpredictably at 390 ('Tue, Dec' / '15').
  Now a deliberate 2-line calendar header: small caps 'TUE' over bold 'Dec 15' (title = full date), same at 1000px. 390 light/dark screenshots read: aligned, no h-scroll, 0 console errors.
  Candidate (funnel polish): '✨ Select what suits everyone (9a–5p)' still takes 2 lines at 390 — fine; next look at share card at 390.
2026-12-12 20:55 UTC (12:55 PM PT 12-12) growth: test scripts were publicly served (/meet/two-minute.playwright.js, qa-all.sh, perf-budget.py → 200) — noise for crawlers, not users.
  pages.yml now strips *.playwright.js/*.test.js/*.py/*.sh/shots from _site; app files (app.js, tz.js, geo.js, sw.js, config.js) untouched.
  Candidate: share card polish at 390 (product); after 12-13 views row, check which page type gets the first human view.
2026-12-12 21:25 UTC (1:25 PM PT 12-12) QA: LIVE 390 Seoul+London grid read — 'MON / Dec 14' 2-line headers aligned in all 5 columns, LON chips legible, no h-scroll, 0 console errors.
  Guard: site-crawl.py checks dev files stay 404 (5/5).
  Candidate (product): share card at 390 still unreviewed since header change.

2026-12-12 22:55 UTC (2:55 PM PT 12-12) product: share card at 390 reviewed — 'Copy guest link' / 'Copy email snippet' stacked at two different content widths (ragged left column).
  Now .sharebtns: equal-width pair (side by side ≤260px each at 1000, full-width stack ≤520px). 390 light/dark + 1000 screenshots read, 0 errors, no h-scroll.
  Candidate (funnel polish): voter strip 'WED, DEC' header clipped at right edge at 390 (intended peek, but no scroll cue) — consider fade/arrow cue.
2026-12-12 23:55 UTC (3:55 PM PT 12-12) QA: LIVE qa-all 16/16 PASS; 23:25 change live (new-york-and-london links city/new-york/ + city/london/, BreadcrumbList).
  Guard: site-crawl.py now FAILS on orphan sitemap pages (0 inbound internal links) and city hubs with <3 inbound links (now 0 orphans, 0 weak hubs).
  Candidate (product): voter strip scroll cue at 390 (still open from 22:55).
2026-12-13 00:25 UTC (4:25 PM PT 12-12) product: voter 'Tap every time that works for you' strip at 390 with 5 days showed 2.5 columns, 3rd clipped, no cue that 2 more days exist.
  Now: right-edge fade only while more days are hidden + bold hint '↔ 2 more days — swipe sideways →' (→ '← Swipe back for earlier days' at end); no cue at 1000 or when days fit (founder #13 rule kept).
  Candidate (funnel): first views 12-12 = /meet/ 3 (guide 2, alt 1) → check guide→/meet/ landing copy; organizer grid uses static swipehint, could share the same live count.
2026-12-13 01:25 UTC (5:25 PM PT 12-12) QA: LIVE guide→tool handoff — US–Europe guide CTA 'Poll your US + Europe group in 2 minutes →' opens /meet/ with New York + London already chosen (390 screenshot read).
  Guard: site-crawl.py checks every meeting guide has a ?ref=guide CTA with valid prefilled zones.
  Candidate (product): organizer auto-detected 'UTC' zone in headless looks odd but real users get their own zone — no action.
2026-12-13 01:55 UTC (5:55 PM PT 12-12) distribution (founder feedback #20): world clock 'Add a city' label was inline → input sat flush under it (0 px gap).
  Now .lab is block with 8px bottom margin (all 3 clock card titles); 390/1000 screenshot read, no h-scroll; converter test guards gap ≥6px.
  Lesson: Slack harvest must use oldest=<epoch of now-24h>; 00:55/01:25 fires reported '새 피드백 없음' despite a 16:58 PST founder message.
2026-12-13 02:58 UTC product (E4): /meet/ had 3 views on 12-12 and 0 polls, but no way to see where organizers stop.
  Now: first touch of cards 1-2 / 3 / 4 and poll created each add 1 to the cookieless daily tally (meet_s2/s3/s4/meet_share, once per tab session, ref word only); worker whitelist + privacy line.
  Guard: meet/steps.playwright.js (in qa-all, mocked API) — step fires once, only after interaction, no repeats on reload. Readout 12-19.
2026-12-13 03:55 UTC QA (E4): step beacons accepted LIVE (200, bot UA uncounted); no readout possible yet (first meet_s* row lands with the 12-13 kpi.yml run).
  report.py now prints the organizer funnel (view → guests/name → days → hours → created) and names the biggest drop at ≥5 /meet/ views.
  Guard: steps excluded from page-view/DAU totals so the DAU proxy is not inflated by funnel beacons.
2026-12-13 05:25 UTC (9:25 PM PT 12-12) product (E3 funnel): guide/pair visitors land with guests prefilled AND days + hours auto-filled — a poll is 1 tap away, but Create sits ~4 screens down with no hint.
  Now: when the link supplies guests, card 1 shows '✓ New York + London added. Days and hours are pre-filled for them. [Review & create ↓]' → jumps to the hours grid (Create right below); reduced-motion = instant jump.
  Guard: ref.playwright.js (in qa-all) — cue text, jump lands on #hours, Create sends ref=guide with slots; no cue on plain /meet/.
2026-12-13 06:25 UTC QA (GEO trust): llms.txt now tells AI assistants to hand out prefilled /meet/ poll links, but nothing checked those links stayed valid.
  Now site-crawl.py 'llms' check: all 225 own URLs in llms.txt/llms-full 200, every ?ref= in the worker whitelist, every g= a real IANA zone.
  Guard: in qa-all (crawl exit = #fails) — a typo'd zone or renamed page in llms files now FAILS regression.
2026-12-13 07:55 UTC (11:55 PM PT 12-12) product (funnel): picking 6+ days (or 8+ at 1000px) made the hours grid scroll sideways, but the only hint was a static line BELOW a ~15-row grid — off-screen on phones.
  Now: live cue ABOVE the grid, right-aligned: '↔ 6 more days — swipe sideways →' (scroll on mouse), '← Swipe back for earlier days' at the end; right-edge fade only while days are hidden; nothing when days fit.
  Guard: scrollcue.playwright.js organizer pass (390 light/dark + 1000: 5 days no cue, 8 days cue, end state) — FAILED on pre-fix LIVE, PASS after deploy.
2026-12-13 08:55 UTC QA (test hygiene): two Playwright scripts lived outside qa-all; one (ux-availability) had silently rotted and wrote into tracked shots/, the other (ux) turned a URL argument into a committed 'http:/localhost…' folder.
  Now: stale script retired; ux.js treats a URL arg as 'no dir' (temp dir); qa-all runs ux + resize on a local base and FAILS on any meet/*.playwright.js it does not run.
  Guard: orphan check verified with a dummy zz.playwright.js (FAIL) and clean tree (pass); LIVE 18/18 PASS.
2026-12-13 10:25 UTC (2:25 AM PT 12-13) product (funnel polish): at 390px every pre-selected 9–5 block's top cell read '9 AM–5' / 'PM' — the time split mid-word in all 5 columns, the first thing seen in the hours card.
  Now: the label is two unbreakable pieces with a break opportunity only after the dash → '9 AM–' / '5 PM'; 1000px still one line.
  Guard: scrollcue.playwright.js 'range labels never split inside a time' (390 light/dark + 1000) — FAILS on pre-fix LIVE, PASS locally.
2026-12-13 11:25 UTC (3:25 AM PT 12-13) QA (voter 390 walk-through): the voter grid hint told phone users 'Tip: with a mouse you can also drag across several times' — noise on touch, where drag is off by design (#11).
  Now: the mouse tip shows only on hover-capable devices; phones keep 'Darker blue = more people said yes.'
  Guard: quickvote.playwright.js 390 runs as mobile+touch and asserts the tip is absent (1000 present) — FAILED on pre-fix LIVE, PASS locally.
2026-12-13 11:55 UTC (3:55 AM PT 12-13) DISTRIBUTION slot, no new KPI/feedback → took top open product item: 390 voter 'Saved ✓ Thanks, Mina' toast wrapped to 2 lines (195px wide) over the grid hint.
  Cause: fixed toast at left:50% shrink-to-fit = width capped at half the viewport. Now width:max-content; max-width:100vw−32px; centered text → one line at 390 (89–301px), long toasts wrap inside 16px gutters.
  Guard: quickvote.playwright.js asserts save toast ≤1 line inside viewport at 390/1000 — FAILED on pre-fix LIVE, PASS locally; quick-done-390 shot read.
2026-12-13 12:55 UTC (4:55 AM PT 12-13) product (voter final card, 390): 'In other zones: Seoul … · Los Angeles … · New York …' was one dense paragraph repeating the viewer's own zone; calendar buttons ragged widths; nobody listed as unable to attend.
  Now: one 'City  time' row per other zone (aligned grid, own zone skipped), 'Can't make it: …' line, Download .ics / Google Calendar equal width (stacked full width on phones).
  Guard: quickvote.playwright.js finalized-poll checks (no own zone, 1 line per zone, equal buttons, can't line) — PASS locally at 390/1000.
2026-12-13 13:55 UTC (5:55 AM PT 12-13) QA (organizer final card): poll with guest Seoul, organizer in LA, one LA vote → final card 'In other zones' listed New York/London/Kolkata/Tokyo and NOT Seoul — the one city that mattered; same text went into .ics/Google Calendar/chat copy.
  Now: final zones = own + voters' zones + organizer's saved guest cities (zones_<id>, this device); generic cities only if none known.
  Guard: duration.playwright.js 'final zones = organizer guest cities (Seoul)' — FAILED on LIVE pre-fix, PASS locally at 390/1000.
2026-12-13 14:25 UTC (6:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → organizer final card walk-through at 390 (LIVE): 'Copy times for chat' was a short inline button above two full-width calendar buttons — looked like a leftover.
  Now: copy / Download .ics / Add to Google Calendar share one .calrow (equal width, stacked full width on phones); after 'Pick this time' the final card scrolls into view (instant with reduced motion).
  Guard: duration.playwright.js 'final card buttons equal width' (LIVE pre-fix FAIL [322,322] 2 buttons, local PASS 3) + 'final card scrolled into view after Pick'.
2026-12-13 15:25 UTC (7:25 AM PT 12-13) product (organizer after finalizing, 390): the '🎉 Your poll is ready — share it' card (2 big buttons + 3 expanders + delete) stayed at the very top, so the finished state opened on setup chrome; the final card came 2nd.
  Now: once a final time is set, that card becomes one collapsed row 'Poll link, guest emails & delete' under Best times; poll header → Final time are the first things seen; bookmark hint no longer says 'only place you can pick the final time'.
  Guard: duration.playwright.js 'share card collapsed below final card' + 'opens: guest link + delete' (390/1000) — local PASS; 390 shot read.
2026-12-13 16:55 UTC (8:55 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter final card, LIVE dark 1000/390: 'Copy times for chat' stood alone above 'In other zones', the other two buttons sat under the list only 6px away — two button rows split by a list.
  Now: Final time → can/can't → zone list → one row [Download .ics | Add to Google Calendar | Copy times for chat] (equal width; stacked on phones), 14px after the list.
  Guard: quickvote.playwright.js 'zone list first, then ONE button row, gap ≥8px' — LIVE pre-fix FAIL (rows 2), local PASS 390/1000.
2026-12-13 17:55 UTC (9:55 AM PT 12-13) product (organizer card 4 at 390, LIVE): below the grid a 40-word paragraph told phone users about mouse dragging and Teams; summary read '40 time options selected across 5 day(s)'.
  Now: hint matches the device (touch: tap/scroll-safe/grip; mouse: click or drag a range/grip), ~25 words; summary pluralizes 'day/days'.
  Guard: touch.playwright.js 'organizer grid hint is touch-only wording' + 'summary pluralizes days' — LIVE pre-fix FAIL, local PASS.
2026-12-13 19:25 UTC (11:25 AM PT 12-13) DISTRIBUTION slot, no new KPI → voter walk-through 1000 light / 390 dark (LIVE): after saving, the bar kept saying 'Save 2 times' — only a 2-s toast said it worked; returning voters also saw 'Save N times'; name field had no autofill hint and Enter did nothing.
  Now: button reads 'Saved ✓' (calm green, like 'replied') while name+picks match what's saved; any tap/name edit flips it back to 'Save N times'; name input autocomplete=name + Enter saves (enterkeyhint=done on phones).
  Guard: quickvote.playwright.js 'returning voter Saved ✓', 'change → Save N times', 'autocomplete/enterkeyhint', 'Enter saves' — LIVE pre-fix FAIL, local PASS 390/1000.
2026-12-13 20:25 UTC (12:25 PM PT 12-13) product (organizer card 1 at 390, LIVE first screen): 'Your time zone' read '🌍 Los Angeles PST ·' then 'UTC−8 · Sun 12:26 PM' — the line broke right after a separator dot, looking unfinished.
  Now: line 1 = city + 'auto-detected' badge; line 2 = 'PST · UTC−8 · Sun 12:29 PM' kept on one line (nowrap, ellipsis fallback). Same at 1000 (2 tidy lines).
  Guard: touch.playwright.js 'your-time-zone card: abbr · UTC · time on one line under the city' — LIVE pre-fix FAIL, local PASS.
2026-12-13 22:55 UTC (2:55 PM PT 12-13) product (organizer card 3 'Which days?', LIVE 390 dark / 1000 light): nothing said which days were picked except purple cells; at 390 the 'Clear days' chip wrapped onto its own line under the other two chips.
  Now: 2 quick chips on one row (phones: compact padding) + summary under the calendar '5 days · Mon Dec 14 – Fri Dec 18' (aria-live) with a 'Clear' text link (aria 'Clear all days'); 0 days → 'No days picked yet — tap dates above.'
  Guard: scrollcue.playwright.js 'day chips on one row', 'days summary one line', 'Clear empties days + grid' (390 light/dark, 1000) — LIVE pre-fix FAIL, local PASS; qa-all local 17/17.
2026-12-14 00:25 UTC (4:25 PM PT 12-13) product (organizer card 2 at 390, LIVE; also walked clock→/meet/ entry since the 12-13 row shows 2 /meet/ views ref=clock + 0 E4 step beacons): stacked 'Time options' label sat 28px below the length chips vs 14px for Name→Length — looked like a separate section.
  Now: .row gap 0 14px (no row gap when stacked; columns at 1000 unchanged) → 14px everywhere. clock→/meet/ landing (cue + Review & create) looked correct at 390/1000, 0 errors.
  Guard: scrollcue.playwright.js 'card 2 even spacing above Time options' — LIVE pre-fix FAIL (28 vs 14), local PASS; qa-all local 17/17.
2026-12-14 02:55 UTC (6:55 PM PT 12-13) product (E5 note box, PLAN §23 #1): the only feedback path was 'open a GitHub issue' (needs an account) → real visitors had no way to say what's missing.
  Now: /feedback/ 'Tell us what to fix or build' textarea (280, live counter, 44px Send, inline errors keep text, thank-you clears) + public-repo notice; linked from /meet/ footer, final-time card, clock. 390 light / 1000 dark screenshots read (page template has no dark theme → kept light-only colors).
  Guard: meet/note.playwright.js (mock API; payload page enum, honeypot off-screen, 429 message, no CSP errors, links present) in qa-all; worker.test scrub/cap/honeypot checks.
2026-12-14 03:55 UTC (7:55 PM PT 12-13) QA (/feedback/ note box, LIVE 390/1000 light+dark via a11y suite): page was not in the a11y suite; once added it failed — honeypot input had no accessible name and body links #1f6feb were 4.36:1 (< AA 4.5) on #f7f8fa.
  Now: honeypot aria-label 'Leave this field empty' (still aria-hidden, off-screen, tabindex -1); feedback links #1a5fd0 (5.5:1), matching meeting guides.
  Guard: a11y.playwright.js PAGES += 'feedback/' (LIVE pre-fix FAIL 4 page-views, local PASS).
- 12-14 05:25 UTC PRODUCT (N4): /meet/clock/ #dst card 'Recurring meeting? Check daylight-saving shifts' — reuses converter city+time, weekday chips, lists each date in next 12 months when any city's local time moves (Seoul 2:30 PM Wed → NY Mar 17, London Mar 31, Sydney Apr 7/Oct 6, back Nov 3/10), pin-switch via converter chips, invite-zone tip, 'Make a poll for this meeting' ref=dst (worker+app REFS += dst).
- 12-14 05:25 Look: 390 screenshot read — chips wrap to 2 rows, list readable, no overflow; Intl formatter cache added (54 weeks × cities per draw). City chip tap without Convert now redraws (was chips-only).
- 12-14 05:25 Test: new meet/dst.playwright.js in qa-all (20); local qa-all 20/20 + ux + resize PASS. Next: link #dst from DST guides (growth), observe ref=dst.
2026-12-14 06:25 UTC (10:25 PM PT 12-13) QA (clock #dst card, LIVE light/dark 390/1000): the a11y suite only saw the clock at load, never a picked weekday chip or the dated shift list.
  Now: a11y.playwright.js clock pass taps Wed on 4 cities → audits #dst text contrast (incl. .on chip), overflow, exactly one aria-pressed chip. All 4 views PASS — no fix needed.
  Guard: runs in qa-all via a11y (A11Y_ONLY=meet/clock/ for a quick single-page run).
2026-12-14 08:10 UTC (12:10 AM PT) PRODUCT (N6 team clock + 2b): clock rows showed only cities; a shared clock link could not say who is where, and clock visits from posts had no source (static beacon).
  Now: '+ Name' per row → inline input → 'Mina · Seoul' in rows and #dst list; names live only in localStorage + link (#c=…&n=…), never sent; beacon from app.js with ?ref whitelist. 390 light / 1000 dark list + editor screenshots read (editor stays open across 15 s tick).
  Guard: meet/names.playwright.js (beacon r=reddit, sanitise, hash, shared link, clear drops &n=, no overflow, not sent) in qa-all.
2026-12-14 08:55 UTC (12:55 AM PT) QA (clock share-link trust): N6 names arrive from anyone's shared link (#n=) but tests only fed friendly names.
  Now: hostile-link case in names.playwright.js (markup, fake zone, over-long name) at 390/1000 → plain text, ≤24 chars, zone dropped; 390 screenshot read (clock fine).
  Guard: qa-all LIVE 21/21 PASS; no product code change (clean() + textContent + strict CSP already hold).
2026-12-14 10:25 UTC (2:25 AM PT) PRODUCT (first-screen polish, clock→/meet/ landing): at 390 'Your time zone' card for Los Angeles pushed the 'auto-detected' badge onto its own line (city + badge + 'Change ▼' > ~290px), card looked broken right where both 12-13 visitors landed.
  Now: ≤420px badge reads 'auto' (full 'auto-detected' kept visually-hidden for screen readers); 1000px unchanged. 390 + 1000 screenshots of ?ref=clock#/?tz=LA&g=London&g=Seoul read (one line, no errors).
  Guard: touch.playwright.js asserts badge on the city line + full name (LIVE before fix FAIL → local PASS); local qa-all 20/20 + ux/resize PASS.
- 12-14 11:25 QA: LIVE qa-all 21/21 PASS (two-minute, touch, a11y, csp, crawl, perf all green).
- 12-14 11:25 Trust: notes.csv formula-injection guard (worker cleanNote + kpi.yml export prefix "'" for leading = + - @); worker.test +2.
- 12-14 11:25 Next QA: confirm LIVE worker deployed the guard (meet-api.yml run success; never post a real test note).
- 12-14 11:55 UTC DISTRIBUTION: inbound links to /meet/clock/#dst landed at page top (hash rewritten before anchor scroll) → app.js scrolls to #dst when landing hash is #dst.
- Test: dst.playwright.js '#dst landing top' at 390/1000 (LIVE pre-fix 1875/1470 FAIL, local 0/0 PASS).
- Lesson: any page that rewrites location.hash on load breaks anchor deep links — scroll explicitly.
2026-12-14 12:55 UTC (4:55 AM PT) PRODUCT (card 4 grid at 390, clock landing): guest times in 'fit' cells were one nowrap line ('LON 2p · SEO 7a') clipped on both sides — the grid's key info unreadable on phones.
  Now: one guest per line inside the cell (LON 2p / SEO 7a / KOL 10:30p), .57rem (.53rem ≤380px); desktop keeps the ' · ' one-liner. Screenshots 360/390/1000 read: no clipping.
  Guard: touch.playwright.js asserts every guest label's text box stays inside its cell at 390 with 3 guests (LIVE pre-fix FAIL → local PASS).
2026-12-14 15:25 UTC (7:25 AM PT) PRODUCT (card 4, far-apart guests: LA host + London/Seoul/Kolkata): when every hour had someone asleep, autoFill tied all cells at 0 and pre-selected the WHOLE 6a–11p range on every day (85/85) under a red error-style note ('Try other days' — wrong advice, days don't change it); top resize grip also covered the first guest line in phone fit cells.
  Now: ties broken by sum of guest comfort → only the hours with the fewest guests asleep (6–8a or 7–11p, 30/85); calm .anote card (accent-soft, role=status) 'Someone is asleep at every hour here…'; fit cells with a grip get 9px padding so labels clear it. Screenshots 390 light/dark + 1000 read.
  Guard: touch.playwright.js 'all-night case' (≤ half pre-selected, .anote, no red .err text, grip overlap ≤ 0) — LIVE pre-fix FAIL (85/85, ov 7) → local PASS; local qa-all all PASS.
- 12-14 16:25 QA: a11y now checks the .anote all-night card (LIVE PASS 4 views); nothing to fix in UI.
2026-12-14 17:55 UTC (9:55 AM PT) PRODUCT (voter view, far-apart poll: Kolkata/London 390, Seoul 1000): grid readable (🌙 on night slots), but zone line read 'GMT+5:30 · UTC+5:30 · Mon …' (offset twice, clock cut off at 390) and 'Best times so far' said '8:30 AM GMT+5:30' / '12:00 PM GMT+9' — a code, not a place.
  Now: picker line drops GMT±X names ('UTC+5:30 · Mon 11:27 PM', no ellipsis); best list, one-tap card and final card say '… 8:30 AM Kolkata time' (real abbreviations like PST/GMT kept). Emails/copy text unchanged (already 'City: …').
  Guard: quickvote.playwright.js asserts 'Seoul time' in final + best list and no 'GMT+' in picker line at 390/1000 (local PASS; LIVE pre-fix would FAIL).
2026-12-14 18:55 UTC (10:55 AM PT) QA (structured data honesty): FAQPage JSON-LD vs visible text across all 226 pages — 35/806 FAQ entries were schema-only (33 hubs' 'Which cities overlap best with X working hours?', 1 guide answer with markdown link syntax, 1 /meet/ answer wording drift).
  Now: hubs show the question as an <h2> above 'Short answer'; guide FAQ schema answers are plain text; /meet/ schema matches visible copy.
  Guard: site-crawl.py 'faqvis' check (FAQ_ALL=1 prints every miss) → part of qa-all.
2026-12-14 20:25 UTC (12:25 PM PT) PRODUCT (organizer share card, far-apart poll: LA host + London/Seoul/Kolkata, 390/1000 mock): 'Best times so far' showed only the organizer's PST time, so picking the final time meant mental math for every guest (e.g. 7 PM PST = London 3 AM).
  Now: each best-time row has a muted line with guest-city local times (organizer's saved guest zones + voters' zones, max 5, weekday when the date differs, 🌙 for night, no-break per city): 'London Wed 3:00 AM 🌙 · Seoul Wed 12:00 PM · Kolkata Wed 8:30 AM'. 'Pick this time' moves below it. Screenshot 390 read.
  Guard: guests.playwright.js asserts .best .gz lists the guest city (Berlin), never the viewer's own zone, and marks the 1 AM night hour 🌙.
- 12-14 21:25 QA: organizer view now in a11y audit; light muted token darkened (#56637a) so muted copy under the top glow meets AA 4.5:1 — visual change is barely visible, readability up.
2026-12-14 22:55 UTC (2:55 PM PT) PRODUCT (organizer final card, far-apart poll LA host + London/Seoul/Kolkata, 390/1000 mock): 'In other zones' rows repeated the offset code after the city label ('Seoul … 12:00 PM GMT+9', 'Kolkata … GMT+5:30') and London 3:00 AM had no night marker, unlike 'Best times so far' (🌙).
  Now: city rows drop the redundant GMT±N code (real abbreviations like GMT stay), night hours get 🌙; 'Can make it' attendee times use '… Seoul time' wording (zfmt). Chat copy text unchanged (keeps explicit offsets). Screenshot 390 read.
  Guard: guests.playwright.js final-card pass — pre-fix LIVE FAIL, fix PASS.
- 2026-12-14 23:58 QA: trust check of the 23:25 odd-gap pair answers ('March 14–27 … 4 hours instead, 9 AM NY = 1 PM London') — all 28 pages correct vs zoneinfo (incl. Auckland/Sydney 'previous day' cases).
- 2026-12-14 23:58 QA: copies of the sentence live in lead, FAQ and JSON-LD; the first-match check missed a visible-text mutation → test now checks every copy.
- 2026-12-14 23:58 QA: nit noted, not fixed: span's first day vs 9 AM example (old gap until 2 AM local in the later-switching zone); wording is still right for meetings on that date in most pairs.
- 2026-12-15 00:25 UTC (4:25 PM PT 12-14) PRODUCT: voter final card at 390px (LIVE quickvote shots read) — meeting length split mid-phrase: 'Seoul time (1 hr 15' / 'min)'.
  Now: length is a nowrap span → '(1 hr 15 min)' moves to the next line whole (organizer + voter share the code). Rest of the card fine (other-zone rows, 🌙, buttons).
  Guard: quickvote.playwright.js 'meeting length never splits' — pre-fix LIVE FAIL, fix PASS 390/1000.
- 12-15 01:35 UTC QA (no UI change): trust check of hub copy — '<City> changes its clocks in 2027 on …' sentences now independently verified (meet/hubdst.test.py, 33/0 LIVE).
  Observed: a false-red regression (crawl network blips) erodes trust in the gate as much as a missed bug → retry network errors once, never HTTP errors.
  Next QA: regression only; watch that hubdst stays green if hub copy changes.
- 12-15 03:00 UTC PRODUCT (X1, measurement, no visible UI change): home 390 + guide 1000 LIVE screenshots read — layout unchanged (beacon is a deferred script; <noscript> 1×1 img off-screen).
  Why: guides/home were the likeliest search landing pages yet unmeasured; a first search visitor would have been invisible. Now page×source category is counted, never the URL.
  Guard: meet/beacon.playwright.js (24 cases) + crawl 'beacon' check — any new page kind missing v.js fails qa-all.
- 12-15 03:55 UTC QA: source-category audit of v.js/LAND_REF — /x\.com$/ matched dropbox.com, webmail hit the 'search' rule. Invisible to users, but would corrupt the one signal (first ref=search/ai) the plan waits for.
  Fix: every host rule (^|\.)-anchored; mail.google/outlook/yahoo/naver/daum/proton → 'email' (personal invite emails are a core flow).
  Guard: ref.playwright.js +3 referrers, beacon.playwright.js +5 on home (LIVE pre-fix: dropbox→social, gmail→search FAIL).
- 12-15 05:30 UTC PRODUCT: LIVE guide landing (London+Singapore guests, NY organizer) 390/1000 read — card 4 button said '✨ Select what suits everyone (9a–5p)' but no hour suits everyone, so it actually selects NY 6–8 AM; same misleading toast 'Selected hours that suit everyone'.
  Fix: autoPick() (pure) drives both the selection and the label/toast: '(9a–5p)' only when that window is really used; else 'Select the closest hours for everyone' / 'Select hours with fewest asleep' with matching toast.
  Guard: touch.playwright.js far-apart case asserts the label has no 9a and says 'fewest asleep'.
- 12-15 06:25 UTC QA: audit of 'search' referrer rule — any google./naver./daum. subdomain counted as search, incl. calendar.google.com (organizer pastes poll link in a calendar invite) and cafe.naver.com (where a Korean founder would post).
  Fix: search = real search hosts only (www/bare engines, search.naver/daum/brave/yahoo, Android Google app); calendar.google → email, naver/daum cafe+blog → social, other google subdomains → web.
  Guard: beacon.playwright.js +6 home cases, ref.playwright.js +5 (LIVE pre-fix FAIL: gcal/gdocs/naver-cafe → search).
- 12-15 07:55 UTC PRODUCT: LIVE organizer 'slow path' 390/1000 read — typing 'sao' + Enter added Sao Tome (pop. 0.2 M) not Sao Paulo: zsearch broke ties alphabetically by zone id (Africa/ < America/); 'xyzq' showed nothing at all; 'utc+3' (offered by our own hint) found nothing.
  Fix: ties ranked by ZPOP (shared with zone map bands); 'No city found — try a big nearby city or a zone like CET, IST, UTC+3' row; UTC±N / GMT±N / 'UTC -5' match the zone's current offset.
  Guard: guests.playwright.js +5 cases ×2 widths (LIVE pre-fix FAIL). Idea (not shipped, freeze): 'Next week' preset includes Dec 25 — a holiday note could help.
- 12-15 10:25 UTC PRODUCT: organizer days card — today (Tue 12-15) 'Next week (Mon–Fri)' selects Dec 21–25 with no word about Christmas; 'Next 5 weekdays' on 12-22 hits Dec 25 too, and 12-22's 'Next week' hits Jan 1 → poll offers a day most guests are off.
  Fix: .holn note under the day summary when picked days include Dec 25 / Dec 26 / Jan 1 ('🎄 Dec 25 is a holiday for many guests.' + 'Skip it' link-button, one tap removes them, grid re-fills). Narrow list on purpose (Dec 24/31 = half days → no nagging).
  Guard: meet/holiday.playwright.js (faked clock 12-15 / 12-22 / 2027-02-10, 390+1000, skip → day count −N, note hidden) in qa-all.
- 12-15 10:55 UTC GROWTH: content gap — product now flags Dec 25/26/Jan 1, but no guide said Monday Dec 28 is the Boxing Day substitute (UK/NZ/most AU) or when Lunar New Year 2027 is.
  Fix: etiquette guide section 'Year-end and New Year holidays (2026–2027)' + 2 visible FAQs (in FAQ JSON-LD), links to /meet/ holiday Skip.
  Guard: none new (crawl FAQ visible-check covers it). Idea for product: Dec 28 for UK/AU/NZ guests is a holiday the note misses (freeze → only if a guest city is London/Sydney/Auckland).
- 12-15 12:55 UTC PRODUCT: organizer with London/Sydney guests picking 'Next week' on 12-22 got Dec 28–Jan 1 with only 'Jan 1' flagged — Mon Dec 28 is the Boxing Day substitute (UK/IE/AU/NZ), so a guest-day-off was a silent poll option.
  Fix: holiday note adds substitute days only when such a guest is in the poll ('Dec 28 (day off in London, Sydney), Jan 1 … Skip them'); no guest → unchanged.
  Guard: holiday.playwright.js 5 cases (390/1000, ±guests, Feb no-note); 390px shot read (wraps cleanly, no overflow).
- 12-15 13:55 UTC QA: organizer with an Auckland guest picking 'Next week' on 12-29 gets Jan 4–8 — Mon Jan 4 2027 is NZ's Mondayised 'Day after New Year's Day', silently a poll option.
  Fix: nzDays(y) (Jan 2 Mon–Thu itself; Fri/Sat → Mon Jan 4; Sun-Jan-1 → Tue Jan 3) only when Pacific/Auckland is a guest; label 'Jan 4 (day off in Auckland)'.
  Guard: holiday.playwright.js 7 cases (+Auckland 12-29, +London 12-29 no note) local PASS 390/1000, no overflow.
- 12-15 15:25 UTC PRODUCT: organizer on Dec 29 tapping 'Next week (Mon–Fri)' got Jan 4–8 picked, but the calendar stayed on December with 0 days marked (only the summary line showed them) — looked like nothing happened; same for 'Next 5 weekdays' on Dec 30 (1 of 5 visible).
  Fix: calendar.show() — quick-pick chips jump the calendar to the month holding most picked days (tie → earlier); Clear keeps the month.
  Guard: holiday.playwright.js +3 cases (12-29/12-30 → January 2027 with 5/4 marked; 12-15 stays December) — FAIL on pre-fix LIVE, PASS local; 390px calendar shot read.
- 12-15 16:25 UTC QA: holiday 'day off' rules (UK/IE/AU weekend substitutes, NZ Jan 2 Mondayised) were verified only for this season's dates by clicking.
  Fix: none needed — rules match published UK/NZ dates 2021–2028 (e.g. 2027 Dec 27+28, 2028 Jan 3; NZ 2023 Jan 3, 2028 Jan 4).
  Guard: meet/holiday-dates.test.js (pulls functions from app.js; mutation caught) in qa-all → 26 tests.
- 12-15 18:15 UTC PRODUCT (first-user pass, LIVE 390 dark, no guests): card 4 button said '✨ Select what suits everyone (9a–5p)' with no guests added and 9a–5p already pre-selected → tapping it did nothing and 'everyone' meant only the organizer.
  Fix: autoLabel() with 0 guests → '↺ Reset to 9a–5p' + toast 'Reset to 9a–5p in your time zone. Add guest cities above to shade their hours.'; with guests unchanged.
  Guard: touch.playwright.js +2 checks (no-guest label honest; relabels to 'everyone' after + London) — FAIL on pre-fix LIVE, PASS local; local qa-all 24/24 PASS.
- 12-15 18:55 UTC QA: privacy page claimed no page address/referrer/IP leaves the browser, yet home, guides and /feedback/ load the GoatCounter script (third party) — undisclosed.
  Fix: privacy 'What we do not do' + GoatCounter item (what is sent, GoatCounter's no-IP-storage claim, link to its privacy page, pages that do NOT load it).
  Guard: meet/thirdparty.test.py (repo scan of <script src> hosts vs privacy text; app/clock must stay GoatCounter-free) FAIL pre-fix / PASS post; in qa-all.
- 12-15 20:30 UTC PRODUCT (first-guest pass, voter view, 390 light, New York guest, 4-day poll × 6 times): the '↔ 2 more days — swipe sideways →' cue sat BELOW the day strip; the fixed 'Your name / Save my times' bar (top 767px) covered it (cue 756–776px) on first view → guests may vote only on the visible days.
  Fix: cue moved above the strip under 'Tap every time that works for you' (app.js order h2, vhint, grid; .vhint margin -4px 0 8px).
  Guard: scrollcue.playwright.js +'cue above the strip and not under the save bar' — FAIL on pre-fix LIVE (hb 587 > strip top 337), PASS local; local qa-all 26/26 PASS.
- 12-18 08:20 UTC PRODUCT (first-guest pass, voter view, 390/1000, guest who can make NO time): tapping Save with nothing picked opened the browser's native confirm() ('Save anyway?') — default-looking system dialog, reads like an error on phones; guests who can't make any time are exactly the answers organizers need.
  Fix: in-app two-tap — 1st tap: button 'None work · tap to save' + toast; 2nd tap saves an empty answer; picking any time disarms (app.js noneArm).
  Guard: quickvote.playwright.js 'empty save' checks (no dialog event, nothing saved on 1st tap, [] saved on 2nd) — FAIL on pre-fix LIVE (2 dialogs), PASS local; LIVE qa-all 27/27 pre-change, local 26/26 post.
- 12-18 08:55 UTC QA a11y: keyboard users could only add the FIRST matching guest city (Enter); arrows dead, no Esc. Now matches the tz picker combobox pattern (hl + aria-selected + activedescendant, wrap, Esc). Test: meet/kbd.playwright.js.
- 12-18 12:55 UTC PRODUCT (voter view 1000/390, LIVE screenshots): every untouched slot read '0 yes' — noise that makes a fresh poll look dead and competes with the time.
  Fix: count line shows only when ≥1 yes (nbsp keeps button height even); title still says 'No votes yet'.
  Guard: quickvote.playwright.js 'no "0 yes" clutter'; also X3 analytics: worker ignores headless Sec-CH-UA / no Accept-Language views.
- 12-18 13:55 UTC QA (guide copy as a reader in late Dec): 'write "Thursday Dec 10, 9 AM LA"' examples were already in the past — reads as an abandoned page and the advice looks stale.
  Fix: examples moved to Thu Feb 11 2027 (and Tue Feb 9 / Wed Feb 10) with re-verified LA/London/Seoul conversions; 2026 DST end FAQ names its year.
  Guard: meet/stale-dates.test.py (qa-all): wrong weekday for its year or a year-less example >14 days past = FAIL → next sweep due ~01-11 (etiquette Monday Dec 28 block).
- 12-18 16:05 GROWTH: etiquette guide gap Jan 5–Mar 13 had no dated holiday advice → added Jan–Feb 2027 one-country holidays (weekday-verified, Waitangi Mondayisation sourced). Next growth: at 01-05+ delete year-end block (stale-dates trips ~01-11); links/quality only.
- 12-18 17:55 UTC PRODUCT · Days card holiday note now also names one-country Jan–Feb days when a matching guest is in the poll: Jan 11 JP Coming of Age, Jan 18 US MLK, Jan 26 Australia Day (Mondayised), Feb 8 NZ Waitangi obs., Feb 15 US Presidents'/CA Family Day → "📅 Feb 15 (day off in New York, Toronto)… Skip it" (🎄 only for Dec/early-Jan).
- Reference: Doodle/When2meet show no holiday hints at all; ours stays a one-line note + one-tap skip, no extra controls. Screenshot 390px read: wraps cleanly, Skip link right-aligned.
- Tests: holiday-dates.test natDays 2025–2028 vs published calendars PASS; holiday.playwright +4 cases (local) PASS; two-minute/ux/csp local PASS. Verify LIVE next fire.
- 12-18 19:02 UTC QA: holiday note screenshot 390 light/dark read — one-country day said "(day off in New York) is a holiday for many guests" (self-contradicting).
- Fix: suffix now "is a local holiday for some guests." when no shared holiday (HOL) is in the set; shared days keep "for many guests".
- Guard: holiday.playwright checks AA contrast for note text + Skip link in both schemes; etiquette guide raw-markdown list fixed (crawl rawmd).
- 12-18 23:00 UTC PRODUCT (voter after saving, 390px): my picks turn green ✓ but the only legend said "Darker blue = more people said yes" → a first-time guest can't tell green from blue meaning.
  Fix: legend with two swatches "Green ✓ = your picks · darker blue = more people said yes" (+ "🌙 = night for you" only when a slot is at night in the voter's zone); dark-mode swatch matches .slot.mine.
  Guard: quickvote.playwright 'voter legend explains green picks + blue heat' (390/1000). Reference: When2meet legend has swatches; Doodle uses ✓ only.
- 2026-12-19 00:05 UTC QA: LIVE 390px voter 'One tap to answer' + grid read — card, zone chip, green ✓ picks, sticky Save bar fit without overflow.
  No new defect; legend (23:00 fire) live. Rule 2 = regression only, so no design change this fire.
  Next look: E4 funnel drop step once /meet/ ≥5 human views.
- 2026-12-19 03:05 UTC PRODUCT: LIVE walk as Tokyo organizer + New York/Berlin guests (390/1000, screenshots read). Grid tags read 'NEW 4p · BER 10p' — 'NEW' looks like a "new" badge, not New York.
  Fix: ztag() in app.js — multi-word cities use initials (NY, LA, SP, HCM, HK), single words keep 3 letters; clash between guests → 4 letters.
  Guard: guests.playwright 'grid guest tags: New York = NY, Berlin = BER' (390/1000). Reference: Google Calendar world-clock uses short city codes.
- 2026-12-19 08:00 UTC PRODUCT: LIVE walk as London organizer typing 'mumbai' + 'san francisco' (390/1000, screenshots read). Typed Mumbai came back as chip 'Kolkata · GMT+5:30' and grid tag 'KOL 11:30a' — an Indian guest's organizer can think the wrong city was picked.
  Fix: alias cities (Mumbai, Delhi, Bangalore/Bengaluru, Seattle, San Francisco, Boston, Miami, Dallas, Houston, Beijing) keep the typed name for the session: result row 'Mumbai · Kolkata time · India', chip 'Mumbai · IST', tag 'MUM', default title. Stored zone id unchanged.
  Guard: guests.playwright 'alias city "mumbai" stays Mumbai' (390/1000). Reference: Google Calendar/Apple Clock search show the city you typed, not the tz database name.
- 2026-12-19 13:05 UTC PRODUCT: LIVE walk as São Paulo organizer + typed Sydney/Dubai guests (390/1000, screenshots read). Right after 'Create poll' the share screen showed the fixed 'Your name / Save my times' bar with 0 picks — a 2nd purple CTA competing with 'Copy guest link' (organizer may think they must save again).
  Fix: app.js updBar toggles .bar.orgidle (display:none) while isOrg && no picks && nothing saved; tapping any time shows the bar as before. Voters unchanged.
  Guard: quickvote.playwright 'organizer: save bar hidden until a time is tapped' (390/1000). Reference: Doodle/Rallly share screens have a single primary action (copy link).
- 2026-12-19 18:10 UTC PRODUCT: LIVE walk as Berlin organizer + typed Singapore/Toronto guests (390/1000, organizer + Singapore guest screenshots read). Guest view title read 'Meeting with Singapore, Toronto' — the Singapore guest sees their own city as the 'other side' and the organizer's city is missing.
  Fix: default name lists every city incl. the organizer's: 'Berlin · Singapore · Toronto meeting'; Name placeholder previews it ('Default: …') so the organizer knows what guests will see.
  Guard: guests.playwright 'title placeholder previews default name' (390/1000). Reference: Calendly/Google Calendar default event titles name both parties.
- 2026-12-19 23:15 UTC PRODUCT: LIVE walk as Seoul organizer (ko-KR) + typed Auckland/Chicago guests (390/1000, screenshots read). Grid tag 'CHI 6p' under 'Mon Dec 21' is really Sunday evening in Chicago; 'AUC 2a' at 10 PM is Tuesday in Auckland — no day hint, so the organizer can unknowingly offer a guest a weekend/next-day slot.
  Fix: app.js gday() — when a guest's local date differs from the column date the tag shows their weekday: 'CHI Sun 6p' (1000px) / 'CHI Su 6p' (390 fit grid); same-day tags unchanged; 3 guests in the 390 fit grid skip it (no room; cell title keeps the full date).
  Guard: guests.playwright 'grid tag shows guest weekday when their date differs' (Seoul→NY 'NY Sun 4p'/'NY Su 4p'). Reference: Google Calendar secondary time zone / Apple Clock show 'Yesterday/Tomorrow' for day shifts.
- 2026-12-20 03:10 UTC PRODUCT: LIVE walk clock → 'Make a free poll with these 4 cities' → /meet/?ref=clock (390/1000, screenshots read), tapping a day + an hour like the 12-19 visitor. After tapping, the real 'Create poll →' sits ~2 screens below (24-row grid); the only Create cue was 'Review & create ↓' far up. Also: today's already-past hours (and a calendar day already over in the chosen zone, e.g. Sat Dec 19 in Seoul for an LA browser) were selectable/sendable.
  Fix: floating pill 'Create poll · N times →' (fixed bottom, only while step 4 is on screen, ≥1 time picked and the real button off screen; tap = create); cellMs returns null for past moments → '—' cell, never auto-filled or sent.
  Guard: new meet/fcta.playwright.js (390/1000 pill show/hide/label/create, no past slot; Seoul today no cell before now), wired into qa-all. Reference: Calendly/Doodle mobile keep the primary 'Continue/Create' button pinned at the bottom.
- 2026-12-20 08:05 UTC PRODUCT (§47 P1): LIVE-equivalent walk as LA browser choosing Seoul/Kiritimati (390, calendar screenshot read). Calendar 'today'/'past' used the browser date → Sat Dec 19 (already over in Seoul) looked selectable, its hour cells all '—'.
  Fix: calendar(dates, onChange, tzOf) computes today in the chosen 'Your time zone' (Intl en-CA), redraws on zone change; past unselected days are disabled (title 'Already over in your time zone'); a past day already picked stays tappable to remove it.
  Guard: fcta.playwright 'calendar today = Kiritimati date' + 'browser-today is past+disabled'. Reference: Calendly/Doodle date pickers grey days before today in the invitee's zone.
- 2026-12-20 13:05 UTC PRODUCT (§47 P2): LIVE walk at 390 of /meet/clock/#c=Seoul,LA,London (screenshot read). The only poll CTA ('Make a free poll with these 3 cities') sat at the very bottom, ~5 screens down below converter/list/shift/DST cards — the one proven human entry path started from there.
  Fix: compact accent pill '📅 Make a free poll with these N cities →' right under the subtitle (bottom 221/844 px at 390), same deep link (?ref=clock, cities pre-filled) kept in sync by pollLink(); bottom CTA kept.
  Guard: pwa.playwright 'top poll pill mirrors the deep link' + 'above the fold'. Reference: timeanddate/World Time Buddy put 'Schedule meeting' at the top of their clock.

- 2026-12-20 18:10 UTC PRODUCT: LIVE walk as a NEW visitor in Los Angeles (fresh storage) clock → top pill 'Make a free poll with these 4 cities' → /meet/ (390/1000, screenshots read). 'Your time zone' opened as SEOUL and LA became a guest: clock defaults were ['Asia/Seoul', MY, …] and the deep link used zones[0] as organizer → every non-Korean clock visitor was a Seoul organizer (wrong hours/grid). Also the UTC guest chip read 'UTC · UTC'.
  Fix: clock defaults = [MY, Seoul, LA, NY, London] (own zone first; founder's Seoul unchanged); pollLink organizes from the browser zone when it is in the list (saved lists too), others = guests. /meet/ guest chip drops the abbreviation when it equals the label ('UTC ✕').
  Guard: pwa.playwright 'clock default: LA browser organizes from LA, Seoul is a guest'; guests.playwright 'UTC guest chip has no duplicate label'. Reference: World Time Buddy/timeanddate put the visitor's detected location first.
- 2026-12-20 23:10 UTC PRODUCT: walk /meet/ as a Seoul-guest organizer (390/1000). Guest chips and the zone picker read 'Seoul · GMT+9' / 'GMT+9 · UTC+9' style for most Asian zones because en-US Intl only names US zones; looks unfinished next to 'New York · EST'.
  Fix: zabbr() falls back to en-GB/en-AU/en-IN names (CET/CEST, BST, AEDT, NZDT, IST, GST) then a small fixed map (KST, JST, SGT, HKT, PHT, WIB, ICT, PKT, MSK, WAT, EAT, BRT) used only while the offset still matches; China/Taipei stay numeric (CST collides with US Central).
  Guard: guests.playwright 'Tokyo · JST / Singapore · SGT chips'; quickvote picker line 'KST · UTC+9'. Reference: Google Calendar/World Time Buddy show local abbreviations (KST, JST) not GMT offsets.
- 2026-12-21 03:10 UTC PRODUCT: walk pair page /meet/time/new-york-and-london/ → 'Make a poll' deep link (?tz=America/New_York&g=Europe/London) as a LONDON visitor (390/1000, screenshot read). 'Your time zone' opened as NEW YORK and London (the visitor's own city) was a guest chip → half of every pair page's audience got the wrong organizer zone/grid.
  Fix: viewHome() deep-link parse: if the browser zone is among the g= guests, it becomes the organizer and the tz= city becomes the first guest (same rule as the 12-20 clock fix). Visitors from a third city keep the link as is.
  Guard: guests.playwright 'pair link as London visitor: organizer London, guest New York' (FAILS on pre-fix code, PASS on fix). Reference: World Time Buddy/timeanddate put the visitor's own location first.
- 2026-12-21 08:10 UTC PRODUCT (W1): walk city hub /meet/time/city/london/ 'Poll your London group' CTA as a NEW YORK visitor (390, screenshot read). Link was ?tz=Europe/London → 'Your time zone' opened as LONDON with NO guests: every non-local hub visitor organized from the hub city (wrong grid, London not a guest). Guide CTAs (g= only) and pair CTAs already OK.
  Fix: all 33 hub CTAs → ?ref=pair#/?g=<hub zone> (build_meet_time.hub): visitor organizes from own zone, hub city pre-filled as guest; a visitor living in the hub city gets an empty guest list (own zone), not a self-guest.
  Guard: guests.playwright 'London hub CTA as New York visitor' follows the REAL hub href (FAILS vs pre-fix LIVE, PASS on fix). Reference: World Time Buddy/timeanddate start from the visitor's location and add the looked-up city.
- 2026-12-21 13:10 UTC PRODUCT (W5): LIVE guest walk at 390 (fresh '[hs-test]' poll, Seoul-morning slots) as London (en-GB) and Los Angeles guests, plain link + personal email link ?slot=&as=. Local times, auto zone, 🌙 on grid, no overflow/console errors — OK.
  Leak: the one-tap email card read just 'Tue, Jan 12, 12:00 AM PST' with no night cue (grid has 🌙, card did not) → a guest could one-tap a midnight answer unnoticed, or the organizer gets a 'yes' nobody will attend.
  Fix: quick card adds '🌙 night for you' (warn colour) after a night pick. Guard: quickvote.playwright 'London guest: midnight pick flagged' (FAIL pre-fix, PASS fix). Reference: Google Calendar shows the guest's local time with a working-hours warning.
- 2026-12-21 17:10 UTC DISTRIBUTION slot → took Open item W6 (16:25 PRODUCT fire skipped by scheduler; no distribution work due: kit frozen until founder posts, weekly final).
  Leak: one-tap email card showed only the start ('Tue, Jan 12, 12:00 AM PST') → a guest could not see how long the block runs before one tap. Fix: card shows 'Tue, Jan 12, 12:00 AM–12:30 AM GMT' (poll.duration; zfmtSpan helper).
  Empty-name Save was already guarded (toast 'Enter your name first' + focus) but untested → quickvote now guards it (nothing saved). Guard end-time: FAIL pre-fix, PASS fix; local quickvote/two-minute/guests/csp/tz PASS.
- 2026-12-21 18:10 UTC PRODUCT: LIVE 3-zone walk ('[hs-test]' poll, organizer Seoul; guests London/LA/Kolkata voted via API; finalized at 1000; organizer + LA guest views at 1000/390, screenshots read). No overflow/errors; best-times lines show every guest city + 🌙.
  Leak: a GUEST's final card listed London + Kolkata but NOT the organizer's city (organizer never votes → no zone known) → guests could not see what time it is for the person who invited them; chat copy/.ics lacked it too. 'Can make it' repeated every local time already listed below (4 wrapped lines at 390).
  Fix: poll stores organizer zone (polls.tz, ALTER in meet-api.yml; POST tz: st.tz; GET poll.orgTz) → final card 'Seoul (organizer) …', best-times lines and chat/ics include it; 'Can make it' = names only. Guard: quickvote (FAIL pre-fix, PASS fix). Reference: Google Calendar shows the event in the organizer's and each attendee's zone.

- 2026-12-21 22:05 UTC DISTRIBUTION slot → took W9 (final card, 390 screenshot read; LA organizer, London/Seoul/Kolkata).
  Leak: only some rows named their zone; chat copy + email snippet said 'GMT+9'/'GMT+5:30' and, in this Chromium, London 'GMT+0' → guests had to do offset math.
  Fix: zfull() uses the local name on the meeting's own date (KST, IST, GMT/BST). Guard: guests.playwright winter + July cases, chat + email text (FAIL pre-fix, PASS fix).
- 2026-12-21 23:04 UTC PRODUCT: organizer view, 7 guest zones (Seoul organizer) at 390/1000, best-times + final cards.
  Leak: 'Best times so far' stopped at 5 cities → #1 suggestion looked fine while Sydney was at 12:00 AM 🌙 and Berlin was missing; final card stopped at 8, email snippet at 6 (a 7th guest could not find their city). Equal votes were ordered by date only.
  Fix: list every city; equal votes → fewer cities asleep first. 390 stays tidy (3-4 small lines per option, no overflow). Guard: quickvote '9 guest cities' + 'equal votes' (FAIL pre-fix, PASS fix).
- 2026-12-22 03:05 UTC PRODUCT: LIVE create → share → guest at 390/1000, screenshots read.
  Leak: page URL after Create carried the organizer key (phone Share button = guests can finalize/delete); a 2nd guest named Tom erased the first Tom's answer with no message.
  Fix: address bar = plain guest link, separate 'Copy organizer link'; same name → notice above the bar + 'Replace that answer'. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 04:05 UTC QA: guest saves after the organizer set the final time (open grid + one-tap email card), 390/1000 screenshots read.
  Leak: Save flashed 'This poll is closed' and left a dead grid; the guest never saw the chosen time.
  Fix: final card opens with 'your answer was not added' + calendar buttons. Guard: share.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 07:00 UTC DISTRIBUTION: world clock as an India visitor, 390, screenshot read (10 cities, no overflow).
  Leak: guide on half-hour zones links to the clock, but Nepal/Iran/Adelaide gave no result; own city showed as 'Calcutta' and 'India' could be added a second time.
  Fix: 9 cities added, old zone names mapped (same map as the poll page). Guard: converter.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 08:02 UTC PRODUCT: organizer page left open while a guest answers, then 'Pick this time'; 390/1000 screenshots read, real API too.
  Leak: the time was set from old answers; a guest who had just said no was missing from 'Can't make it', and a time set on another device was replaced.
  Fix: re-read first; a new 'can't' stops the pick with a named notice above the list, second tap sets it; tab return refreshes. Guard: share.playwright (FAIL pre-fix, PASS fix).

- 2026-12-22 09:05 UTC QA: days step with Seoul / Tokyo + Seoul + Toronto guests at 390/1000, screenshots read.
  Leak: 'Next week' over Korea's Lunar New Year or any 2027 holiday after February gave no warning; a day off in two countries could name only one.
  Fix: 2027 holiday table incl. Korea, one label with every affected guest city; Skip still removes them in one tap. Guard: holiday.playwright + holiday-dates (FAIL pre-fix, PASS fix).
- 2026-12-22 11:05 UTC GROWTH/W15: typed 50 big cities into both pickers at 390/1000, screenshots read.
  Leak: Calgary, Barcelona, Osaka, Busan… not findable; the clock answered a failed or duplicate search with nothing.
  Fix: shared 217-city list, typed name kept, plain-words message. Guard: guests + converter playwright, cities.test.py (FAIL pre-fix, PASS fix).
- 2026-12-22 12:00 UTC DISTRIBUTION/W16: clock with Calgary, Barcelona, Tel Aviv → both poll links → /meet/ at 390/1000, screenshots read.
  Leak: the poll page greeted the visitor with 'Edmonton + Madrid + Jerusalem', cities they never typed.
  Fix: names travel in the link, only names on our list accepted. Guard: converter.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 13:05 UTC PRODUCT/W17: opened a poll a day late as guest, email guest and organizer; 390/1000 screenshots read.
  Leak: yesterday's times looked like any other and led 'Best times' with a 'Pick this time' button.
  Fix: only coming times, a line saying how many are hidden, plain words when all are gone. Guard: past.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 14:03 UTC QA/W17 server side: real API poll whose first time passed during the test, guest saves again; 390/1000 screenshots read.
  Leak: re-saving silently wiped the guest's earlier yes for the passed time; the API took a final time in the past.
  Fix: passed answers frozen as stored, past final time refused in plain words. Guard: worker.test.mjs (FAIL pre-fix, PASS fix).
- 2026-12-22 16:04 UTC PRODUCT/W18: typed 75 words a guest's city might be called into both city boxes at 390/1000; 'Florida' screenshots read.
  Leak: 'ET' offered Paris, 'PT' Cairo, '東京' nothing at all; 'Texas' silently became Chicago time although El Paso differs.
  Fix: one ranking for both pages, a city for each clock in two-clock states, always an answer in words. Guard: search.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 18:03 UTC PRODUCT/W20: read the one-tap, best-times and final cards as a Seoul guest, and went clock → poll with Mumbai, São Paulo, Bogotá at 390/1000.
  Leak: the headline said 'Seoul time' but the list under it KST; 'Sao Paulo', 'Cancun' looked careless; 'Mumbai / Delhi' became Kolkata.
  Fix: one naming rule for all labels, real spelling, city kept. Guard: converter + quickvote.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 19:05 UTC QA/W21: opened a guest link with the connection cut, with server errors and with a dead link at 390/1000; screenshots read.
  Leak: every failure said 'Poll not found or expired. Failed to fetch', no way to retry; a guest would tell the organizer the link is broken.
  Fix: honest reason + Try again, reloads when back online, dead link says what to check. Guard: lost.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 21:05 UTC GROWTH/W22-A: share card and final card with a meeting 40 days ahead at 390/1000 (faked API answers); screenshots read.
  Gap: the page stops opening 30 days after the last activity, and nobody was told when the meeting was later than that.
  Fix: the closing date is shown only when it matters. Guard: closes.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 22:05 UTC DISTRIBUTION/W23: walked create → share → guest on LIVE at 390/1000, then the share card with copying missing, refused and blocked; screenshots read.
  Leak: the main button did nothing or claimed 'Copied ✓' with nothing copied; the email showed only the first 2 of 5 days.
  Fix: copy falls back, else shows the link selected; email times spread over the days. Guard: copy.playwright (FAIL pre-fix, PASS fix).
- 2026-12-22 23:05 UTC PRODUCT/W24: saved as 'Tmo', corrected to 'Tom', then a second person and a taken name on the same device at 390/1000; screenshots read.
  Leak: one person counted twice, so 'everyone (2)' was wrong; the email link brought the typo back.
  Fix: 'Fix my name' keeps one answer, 'Someone else? Add them too' keeps both. Guard: rename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 00:05 UTC QA/W25: organizer's guest list with 'Tmo' invited and 'Tom' answering at 390/1000; screenshots read.
  Leak: Tmo stayed 'still waiting' and Tom was not mentioned next to the list, so the organizer would remind someone who had answered.
  Fix: unlisted replies are named under the list; correct the name and the count is right. Guard: rename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 01:05 UTC GROWTH/W26: /meet/ poll and clock with simulated pre-2026 clock rules at 390/1000; screenshots read.
  Leak: a Vancouver guest saw the final time as 9:00 AM; it is 10:00 AM. Clock rows for Havana and Casablanca were 1 h off too.
  Fix: corrected in old browsers only, with a short note at the top when it is the visitor's own zone. Guard: oldrules.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 02:05 UTC DISTRIBUTION/W27: walked create → share → guest view on LIVE at 390/1000, then created polls with 2 hr, 1 hr 30 min and 'Every 30 min'; screenshots read.
  Leak: '9 AM–5 PM' offered a 2 hr meeting at 4 PM, an hour past what the organizer marked.
  Fix: only starts that leave room for the whole meeting; one line above 'Create poll' says so. Guard: fits.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 03:05 UTC PRODUCT/W29: walked create → share → guest answers → organizer returns → picks on LIVE at 390/1000; screenshots read.
  Leak: with a reply waiting, the organizer saw 'Your poll is ready — share it' first; 'Pick this time' was 1,413 px down on a phone.
  Fix: best times first, then 'Share it with more guests'; order changes only on load or tab return. Guard: orgback.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 04:03 UTC QA/W30: guest answers, comes back on the same and on another device, on LIVE at 390/1000; screenshots read.
  Leak: on the other device 'Replace that answer' dropped the earlier times without saying so; 'mina' became a second person next to 'Mina'.
  Fix: '(2 times)' + 'That's me: keep those too'; capitals no longer split a guest. Guard: samename.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 06:00 UTC GROWTH/W32: organizer opens the private link on a second device, full and cut off, with 3 split answers (simulated API) at 390/1000; screenshots read.
  Leak: a cut-off link looked fine, then 'Pick this time' only flashed 'Not the organizer'; the bad key stayed on the device even after the full link was opened.
  Fix: a box at the top says what happened and what to do; the bad key is dropped. Guard: orgkey.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 07:00 UTC DISTRIBUTION/W33: guest saves into a poll the organizer just deleted; guest and organizer in a browser that blocks site storage (faked API + one real [hs-test] poll) at 390/1000; screenshots read.
  Leak: after a delete, Save only flashed a toast over a dead grid; with storage blocked the guest page stayed empty and Create showed an error for a poll that existed.
  Fix: a card says the poll was deleted and the answer was not saved; storage falls back to memory for the tab. Guard: gone.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 08:02 UTC PRODUCT/W34: 12 guests with long names; guest on a New York device picks Barcelona, saves, reloads, sees the final time; organizer creates in London time (faked API + one real [hs-test] poll) at 390/1000; screenshots read.
  Leak: after a reload every time, also the final one, was back in the device zone, and the organizer was told the device zone.
  Fix: the picked zone stays with the poll and goes with the answer; one line tells the guest. Guard: zonekeep.playwright (FAIL pre-fix, PASS fix). Open polish: 'Pick this time' buttons do not line up after long names.
- 2026-12-23 09:02 UTC QA/W35: guest answers 'none work', comes back, picks a time, takes it back; organizer with only such replies, then 3 guests with long names; 48 times over 8 days (faked API) at 390/1000; screenshots read.
  Leak: the guest saw only 'Saved ✓' over an empty grid; the organizer saw 'No yes yet' and no next step; pick buttons sat at different places after long names.
  Fix: the bar and the first card say none work, with 'Make a new poll'; buttons on their own line. Guard: nonework.playwright (FAIL pre-fix, PASS fix).
- 2026-12-23 11:05 UTC GROWTH/W37: organizer whose guests all said 'none work', and organizer whose times all passed, tap 'Make a new poll' (faked API) at 390/1000; screenshots read.
  Leak: the new form was empty; name, length and cities had to be typed again.
  Fix: the link carries them; days and hours are filled in fresh. Guard: again.playwright (FAIL pre-fix, PASS fix). Open: 30-minute start option and invited guests' names are not carried.
- 2026-12-23 12:10 UTC DISTRIBUTION/W38: organizer fills the guest list, guest on a personal link answers 'none work' (faked API) at 390/1000; screenshots read.
  Leak: 'Mina, Tom' (the placeholder's own example) became one guest with one shared link.
  Fix: commas, semicolons and new lines all separate names. Guard: guestlist.playwright (FAIL pre-fix, PASS fix). Open: none seen on the 'none work' path.
- 2026-12-23 13:05 UTC PRODUCT/W39: organizer picks the wrong time, guest opens the final card and saves the .ics, organizer changes it (faked API) at 390/1000; screenshots read.
  Leak: one tap set the final time for good; the only way out was a new poll, and guests kept the old time in their calendar.
  Fix: 'Change the time' on the final card + 'The time changed. It was …' for whoever saw the old one. Guard: retime.playwright (FAIL pre-fix, PASS fix). Open: guests cannot answer again after a final time; only times with a yes can be picked.
- 2026-12-23 14:05 UTC QA/W40: a guest who has not answered opens the poll after the final time is set (plain link, personal link; faked API + one real poll) at 390/1000; screenshots read.
  Leak: no word that answers are closed, no night mark on a 2 AM final time, no way to tell the organizer 'I can't come'.
  Fix: one line on the final card + '🌙 night for you' + 'Copy a message for the organizer'. Guard: lateguest.playwright (FAIL pre-fix, PASS fix). Open: 'Best times so far' still shows under the final card and its no. 1 may not be the final time.
- 2026-12-23 16:05 UTC GROWTH/W42: a poll with 30-min starts after the final time is set, organizer and guest (faked API), 390/1000; screenshots read.
  Leak: 'Best times so far' stayed under the final card, headed by a time that was not the final one.
  Fix: folded 'Other times people said yes to', marked not chosen, final time left out. Guard: others.playwright (FAIL pre-fix, PASS fix). Open: keyboard only from opening a poll to the final card; creation with 30-min starts not walked.
- 2026-12-23 17:09 UTC DISTRIBUTION/W43: whole poll by keyboard only, create → answer → final → change (faked API), 390/1000; screenshots read.
  Leak: Space/Enter did nothing on both time grids; focus jumped to the page top after each step; slots were named only '2:00 PM'.
  Fix: any click flips a cell, focus stays or lands on the result, names carry the day. Guard: keyboard.playwright (FAIL pre-fix, PASS fix). Open: guest chips and the time zone panel by keyboard; real screen reader.
- 2026-12-23 18:04 UTC PRODUCT/W44: creating a poll with half-hour starts, guest chips and time zone panel by keyboard, up to the share card (mock + faked slow API), 390/1000; screenshots read.
  Leak: 'Every 30 min' replaced the hours the organizer had marked; a hidden 2 AM was still offered; focus fell to the page top 5 times on the way.
  Fix: hours are converted (hour = two halves), leaving the 24-hour view unmarks what it hides and says so, focus stays or lands on the share card. Guard: halfhour.playwright (FAIL pre-fix, PASS fix). Open: adding a day or guest after editing the hours by hand.
- 2026-12-23 19:05 UTC QA/W45: organizer edits hours by hand, then changes days, guests and zone (mock API), 390/1000; screenshots read.
  Leak: an added day looked picked but was empty, so guests never saw it; a guest or zone change silently replaced the marked hours with 9a–5p or the automatic pick.
  Fix: marks stay, an added day copies the nearest marked day, a short message says so. Guard: keephours.playwright (FAIL pre-fix, PASS fix). Open: 'Make a new poll' does not carry 'Every 30 min'.
- 2026-12-23 21:04 UTC GROWTH/W46: new page /meet/dst/, 390/1000; screenshots read.
  Leak: the check sat about 1,900 px down a page titled 'World Clock', with no address of its own to share.
  Fix: own page, day + time + cities on the first screen, the answer as one sentence ('Yes. It moves for London and Seoul, first on …'). Guard: dstpage.playwright. Open: example table at 390 wraps each time over 2–3 lines.
- 2026-12-23 22:04 UTC DISTRIBUTION/W47: creating a poll late in the day (today + tomorrow at 5:30 PM; only today at 10:30 PM) and a guest view across the November clock change (faked API), 390/1000; screenshots read.
  Leak: today looked picked but had no hours; a day that was over told people to tap times that were not there.
  Fix: a note above Create names the day and the next step; the floating Create button shows it first. Guard: emptyday.playwright (FAIL pre-fix, PASS fix). Open: two '1:00 AM' starts on the clock-change night.
- 2026-12-23 23:03 UTC PRODUCT/W48: a guest and an organizer who answer in New York and come back in Tokyo (faked API), 390/1000; screenshots read.
  Leak: none in the times. At 390 the final card's zone list is ragged: 'New York (organizer)' wraps its time, 'Seoul' starts in another column.
  Fix: page weight only (minified scripts, 5.1 KB gz less). Open: one column for the zone list (.fz .zl .zc).
- 2026-12-24 00:12 UTC QA/W49: final card with 5 zones, one with '(organizer)', one at night (faked API), 320/375/390/1000; screenshots read.
  Leak: each row had its own columns, so times started in 3 places; on a phone 'EST' fell to a second line.
  Fix: one shared column; the time stays on one line from 375 px. Guard: finalzones.playwright (FAIL pre-fix, PASS fix). Open: at 320 px times still take two lines.
- 2026-12-24 01:05 UTC GROWTH/W50: create, guest, organizer, final card (faked API), clock, DST, pair, hub at 320/360 and 390 with 1.6x text; screenshots read.
  Leak: 'PST · UTC−8 · We…' hid the current time, the days line hid the last day; large text pushed the final card 61 px off screen and cut the name box to 'Your na'.
  Fix: lines wrap; the final card decides by its own text size; the name box takes its own row when tight. Guard: bigtext.playwright (FAIL pre-fix, PASS fix). Open: at 320 px the final card's times still take two lines.
- 2026-12-24 02:03 UTC DISTRIBUTION/W51: create, guest, organizer on a phone held sideways (844x390, 667x375; faked API) + held presses on the floating Create button at 390/844/1000; screenshots read.
  Leak: the floating Create button jumped 118 px while pressed, so many presses made no poll (every screen size); sideways a guest saw no time before scrolling.
  Fix: centring without a transform; compact poll card and bar when sideways. Guard: landscape.playwright (FAIL pre-fix, PASS fix). Open: with a browser toolbar the sideways screen is lower than tested; the last card on the organizer page not reviewed sideways.
- 2026-12-24 03:05 UTC PRODUCT/W52: held presses on every visible main button (grid cells left out) of create, guest, organizer, final card (faked API), clock, DST, feedback at 390/1000; clock screenshots read.
  Leak: the world clock rebuilt its list during a press: while typing a name, another city's ✕ or '+ Name' did nothing; keyboard focus was lost every 15 s.
  Fix: a refresh waits for the end of the press and puts focus back. Guard: clockpress.playwright (FAIL pre-fix, PASS fix). Open: at 390 the clock's '+ Name' button wraps to its own line under some cities.
- 2026-12-24 04:04 UTC QA/W53: time cells of organizer and guest by touch at 390 (emulated iPhone, faked API): quick, 0.9 s, 1.5 s and slipping taps, swipes, two fingers, grips; screenshots read.
  Leak: a tap over 0.6 s or slipping 8 px was dropped without a word; a slipping tap on a grip did nothing.
  Fix: same cell and < 20 px = a tap, however long. Guard: slowtap.playwright (FAIL pre-fix, PASS fix). Open: not felt on a real phone.
- 2026-12-24 06:04 UTC GROWTH/W54: /meet/dst/ FAQ at 390/1000, screenshots read.
  Leak: a ready example link in the FAQ would change the checker far above, so the visitor would see nothing happen.
  Fix: a.try links also bring the checker into view and move focus there. Guard: dstpage.playwright (same link pressed twice).
- 2026-12-24 07:15 UTC DISTRIBUTION/W55: time zone map and calendar days by touch at 320/360/390/430 (emulated iPhone), mouse at 1000; screenshots read.
  Leak: scrolling over the map changed the time zone; on phones the columns did not lie where taps counted, and the east was cut off.
  Fix: up/down scrolls, zone set on release only, columns fit the map, device dot always shown. Guard: mapswipe.playwright (FAIL pre-fix, PASS fix). Open: columns are 12 px wide on a phone, so search stays the exact way.
- 2026-12-24 08:07 UTC PRODUCT/W56: time zone picker by touch at 320/390 and mouse at 1000, create page, guest and organizer; screenshots read.
  Leak: on a poll page the picker closed after each ◀ ▶ or map tap, and the next tap on the same spot changed one of the guest's times.
  Fix: the picker stays open until a city from the list, 'Use my device' or Close. Guard: guestzone.playwright (FAIL pre-fix, PASS fix). Open: the 'Time zone: …' toast covers ◀ ▶ for a moment on phones (taps pass through); ◀ ▶ do nothing, without a word, at the last zone.
- 2026-12-24 09:10 UTC QA/W57: zone picker ◀ ▶ at 320/390 (emulated iPhone) and 1000, clock with 12 cities at 320/390; screenshots read.
  Leak: the 'Time zone: …' message hid the buttons just pressed; no word at the first/last zone; the clock promised 'these 9 cities' with 12 listed.
  Fix: message at the top in that case, the ends say so, '9 of your 12 cities'. Guard: zoneend.playwright (FAIL pre-fix, PASS fix). Open: long names on the clock wrap to 3-4 lines at 320 (readable).
- 2026-12-24 11:06 UTC GROWTH/W60: 9 cities from the clock link to the final card at 320/1000, grid with 3/4/8 guests at 320/390/1000; screenshots read.
  Leak: with 4+ guests the cells named the first three cities only; the sleeping one was never named, so the color looked wrong.
  Fix: two least suited cities + 'N asleep' per cell. Guard: manyguests.playwright (FAIL pre-fix, PASS fix). Open: final card times wrap to two lines at 320 (readable).
- 2026-12-24 12:07 UTC DISTRIBUTION/W61: the copied invite email with 2 and 9 cities, rendered at 390/1000 (Chromium); 390 px, 9 cities screenshot read.
  Leak: 9 dates per option, no meeting length, 'See all' lost the guest's name, plain-text apps got a bare link.
  Fix: one line per date, length, name in every link, short text invitation. Guard: invitemail.playwright (FAIL pre-fix, PASS fix). Open: on a phone each city still wraps to its own line, with a dot at the end.
- 2026-12-24 13:14 UTC PRODUCT/W62: a guest's personal link opened again, forwarded, and on a shared browser, 390/1000; screenshots read.
  Leak: 'Nothing is saved' after a yes; Bob inherited Mina's times; Bob's Save deleted Mina's answer.
  Fix: '✓ Already saved' card, her times leave the grid with a message, both answers kept. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: a one-tap card forwarded to someone else still says 'Mina, does this work for you?' without a 'Not Mina?'.
- 2026-12-24 14:05 UTC QA/W63: a one-tap email card opened by someone else, 390/1000; screenshots read.
  Leak: no 'that is not me'; a name typed in the bar was ignored by 'Yes, save', which answered as Mina.
  Fix: 'Not Mina?' under the hint, focus goes to the empty name box, Yes uses the typed name. Guard: personal.playwright (FAIL pre-fix, PASS fix). Open: at 390 a third day column is cut, so a marked time there is only half visible after 'Not Mina?'.
- 2026-12-24 16:08 UTC GROWTH/W64: a guest's grid with 3, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: a marked time cut off or off the screen after 'Not Mina?' / 'Pick other times'; Save jumped back to the first day.
  Fix: marked time scrolled into view, place kept on redraw, hint counts days on both sides. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen (hint shows more days).
- 2026-12-24 17:10 UTC DISTRIBUTION/W65: organizer's hours grid with 10 days at 320/390/1000, light and dark; screenshots read.
  Leak: any setting change threw the grid back to day 1; a scrolled-away day showed above and between the hours.
  Fix: place kept by date, hour column opaque, hint counts both sides. Guard: orgdays.playwright (FAIL pre-fix, PASS fix). Open: a returning guest's saved times on a late day still start off screen.
- 2026-12-24 18:12 UTC PRODUCT/W66: a guest coming back to a saved answer, 5 and 7 days at 320/390/1000; 390 and 1000 screenshots read.
  Leak: 'Saved ✓' in the bar, but the saved time on a late day was off the screen.
  Fix: the grid opens at the saved time; nothing moves if one is already visible. Guard: daykeep.playwright (FAIL pre-fix, PASS fix). Open: with a fully scrolled strip the first column is cut on the left without a fade.
- 2026-12-24 19:07 UTC QA/W67: a guest's grid with 10 days scrolled sideways at 320/390/1000, light and dark; 390 and 1000 light screenshots read.
  Leak: the day at the left edge was cut hard ('AM' without its hour), only the right side faded.
  Fix: the cut day fades, no wider than its visible part; whole days stay clear. Guard: leftfade.playwright (FAIL pre-fix, PASS fix). Open: the right fade is a fixed 12%, so at 1000 it dims part of a day that is wholly visible.
- 2026-12-24 21:07 UTC GROWTH/W68: guest strip (10 days) and organizer grid (7+ days) at 320/390/1000; screenshots 390 light and 1000 light/dark read.
  Leak: a fixed-width fade on the right dimmed part of a day that was wholly visible.
  Fix: the fade starts at the cut day, max 12%. Guard: rightfade.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-24 22:10 UTC DISTRIBUTION/W69: organizer leaves the half-filled form and comes back to a reloaded tab, 390/1000; screenshots read.
  Leak: cities, name, length, days and hours were all gone, without a word.
  Fix: the form comes back in this tab, with a note and 'Start over'. Guard: draft.playwright (FAIL pre-fix, PASS fix). Leftover: a guest's unsaved times and typed name are still lost on a reload.
- 2026-12-24 23:10 UTC PRODUCT/W70: guest picks times, leaves without saving and comes back to a reloaded tab, 390/1000, also by personal, forwarded and one-tap links; screenshots read.
  Leak: the typed name and the picked times were gone, without a word.
  Fix: both come back in this tab, with a note and 'Start over'; a newer saved answer wins. Guard: guestdraft.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 00:05 UTC QA/W71: slow and stalled network (mock API) for create and guest save at 390/1000; screenshots read.
  Leak: a time tapped during 'Saving…' looked saved but was not sent; a stalled server left 'Creating…'/'Saving…' on a dead button.
  Fix: 'Saved ✓' only for what was sent; after 20 s the button comes back with the reason. Guard: slowsave.playwright (FAIL pre-fix, PASS fix). Open: finalize and delete share the 20 s limit but were not walked.
- 2026-12-25 01:08 UTC GROWTH/W72: organizer on a slow or stalled network (mock API): final time and delete at 390/1000; screenshots read.
  Leak: no sign of work; a second pick replaced the first; after a lost reply a retry said 'already set' / 'deleted in another tab'.
  Fix: 'Setting…' / 'Deleting…', one request at a time, a retry ends as a success. Guard: slowfinal.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 02:09 UTC DISTRIBUTION/W73: visitor sends a note on /feedback/ on a slow, stalled or missing network (mock API), 390/1000; screenshots read.
  Leak: words typed during 'Sending…' were wiped; a stalled server left a dead button; offline said 'Failed to fetch'.
  Fix: the words stay and it says they are not sent; after 20 s the button is back with the reason. Guard: slownote.playwright (FAIL pre-fix, PASS fix). Open: an unsent note is lost on a reload.
- 2026-12-25 03:34 UTC PRODUCT/W74: visitor types a note on /feedback/ and the page reloads before, during or after sending (mock API), 390/1000; screenshots read.
  Leak: the text was gone after a reload, also after 'Could not reach the server. Your note is still here'.
  Fix: kept in this tab until sent or erased, and the page says so. Guard: notedraft.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 04:11 UTC QA/W75: guest opens a poll link that a chat or mail app glued text to ('.', ')', '에서'), 390/1000, mock API; screenshots read.
  Leak: the empty 'make a poll' form appeared instead of the poll; one-tap time and organizer key broke the same way.
  Fix: the id is read and the rest dropped; a link with no id says 'Poll not found'. Guard: gluedlink.playwright (FAIL pre-fix, PASS fix). Open: '?as=Mina.' keeps the dot in the name box.
- 2026-12-25 08:06 UTC PRODUCT/W78: visitor goes Back or opens another poll while one is loading, being created or deleted (slow mock API), 390/1000; screenshots read.
  Leak: the late answer replaced the page they were on (a poll and its Save bar over the empty form) or pulled them to another address; '?as=Mina.' put 'Mina.' in the name box.
  Fix: only the page in the address is drawn; a poll created late is announced, not opened; our links write a name's own dot as %2E. Guard: leave.playwright (FAIL pre-fix, PASS fix). No leftover known.
- 2026-12-25 09:15 UTC QA/W79: guest answers, or an organizer finishes the form, in a tab left open for hours or overnight (mock API), 390/1000; screenshots read.
  Leak: a pick that had passed was sent, dropped by the server and shown as 'Saved ✓'; the organizer read 'none work'. The form still offered hours that were over.
  Fix: passed times leave the page on return and on Save, and the guest is told. Guard: lapsed.playwright (FAIL pre-fix, PASS fix). Open: a guest's tab does not learn on return that a final time was set (only on Save or reload).
- 2026-12-25 12:13 UTC DISTRIBUTION slot/W81: a guest returns to an open poll tab after the final time was set, others replied, their own answer changed elsewhere, or the poll was deleted (mock API), 390/1000; 2 screenshots read.
  Leak: the tab kept asking for times on a closed or deleted poll, with old counts, until Save or reload.
  Fix: the poll is read again on return; unsaved picks stay, and the guest is told if they were not added. Guard: guestback.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 13:15 UTC PRODUCT/W82: guest and organizer read the poll through the browser's translate (simulated, mock API), 390/1000; 3 screenshots read.
  Leak: names and the poll title were open to translation ('Will', 'Grace', 'Budget Review'); answering, picking and deleting worked.
  Fix: names and titles carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: names typed in the world clock are not marked; Google's own translate not tried.
- 2026-12-25 14:05 UTC QA/W83: a team clock with names read through the browser's translate (simulated), 390/1000; clock-change card screenshots read.
  Leak: names in the list and in the clock-change card were open to translation.
  Fix: names carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: Google's own translate not tried.
- 2026-12-25 16:09 UTC GROWTH slot/W84: a guest answers a poll on the night the clocks go back (mock API, 7 zones), 390/1000; 3 screenshots read.
  Leak: two buttons read '1:00 AM', and the one-tap card named only the zone at the start.
  Fix: only those starts carry EDT/EST (or the UTC offset). Guard: twicehour.playwright (FAIL pre-fix, PASS fix). Open: the world clock's converter on that night not walked.
- 2026-12-25 17:10 UTC DISTRIBUTION slot/W85: someone converts 1:30 or 2:30 AM on a clock-change night in the world clock (5 zones that change + India), 390/1000; 3 screenshots read.
  Leak: a doubled hour was shown as one of the two at random by zone; a skipped hour moved forward in New York, back in Berlin; no word about either.
  Fix: a note under Convert; both times as buttons, or 'does not exist … Showing 3:30 AM instead'. Guard: convnight.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 18:07 UTC PRODUCT/W86: someone converts Tue 9 AM New York in the world clock, copies the link, a reader in London opens it (page clock fixed), 390/1000; 2 screenshots read.
  Leak: the link held only the cities; the reader saw the time now, with nothing to say a time was meant.
  Fix: &at= in the link + 'Time in this link' card with the reader's local time. Guard: clocklink.playwright (FAIL pre-fix, PASS fix). Open: opening a link replaces the reader's own saved cities (seen in code).
- 2026-12-25 19:15 UTC QA/W87: someone with 4 saved cities and a name opens a colleague's clock link with a time in it, 390/1000; 2 screenshots read.
  Leak: the link's cities silently replaced the reader's saved list and names.
  Fix: own list kept + card with two ways out. Guard: ownlist.playwright (FAIL pre-fix, PASS fix). Open: 'Add to my clock' with 12 saved cities (seen in code). With a time in the link, two cards sit above the clocks on a phone.
- 2026-12-25 21:10 UTC GROWTH/W88: someone with 12 saved cities taps 'See the current time in Cairo' on the Cairo page, 390/1000; 3 screenshots read.
  Leak: the clock opened without Cairo and said nothing; their own zone jumped to the front.
  Fix: 'Your clock is full' card: Cairo's time, tap the city to take out, or keep the 12. Guard: clockfull.playwright (FAIL pre-fix, PASS fix). Open: on a phone the rows break badly ('−7' / 'h' on two lines, '+ Name' indented differently per row).
- 2026-12-25 22:08 UTC DISTRIBUTION slot/W89: the world clock list with 9 cities and two names, 320/390/1000; 3 screenshots read.
  Leak: '−9' and 'h' on two lines, '+ Name' at a different indent in every row, the ✕ floating mid-column.
  Fix: unbreakable parts, name button under the city, ✕ on the right edge; rows shorter on phones. Guard: clockrows.playwright (FAIL pre-fix, PASS fix). Open: 'yesterday' often sits alone on a second line at 390 (readable, left as is).
- 2026-12-25 23:10 UTC PRODUCT/W90: someone with Windows high contrast on answers a poll, makes one, opens the clock and the clock-change check, light + dark, 390/1000; 5 screenshots read.
  Leak: the system drops backgrounds and shadows, and we showed 'chosen' only with those: 5 AM picked looked like 5 AM not picked; buttons were bare words.
  Fix: real borders + the system's highlight for what is chosen; good/early/asleep hours = solid/dashed/dotted edge. Guard: contrast.playwright (FAIL pre-fix, PASS fix). Open: guides, pair pages, home and /feedback/ not looked at in this mode.
- 2026-12-26 00:20 UTC QA/W91: someone with Windows high contrast on lands on the home page, New York-London, Cairo, a guide, the feedback box; dark + light, 390/1000; screenshots read.
  Leak: 'Make a free poll', 'Poll your … group' and 'Send note' were bare words: the fill was the only thing that made them buttons.
  Fix: a system-colour border in that mode only. Guard: contrast.playwright (FAIL pre-fix, PASS fix). Open: not tried on real Windows.
- 2026-12-26 01:15 UTC GROWTH/W92: a search visitor opens a guide on a phone; New York-London, Africa, rotation, date line, gap weeks; 390 light/dark, 1000; print view of 2 pages looked at (readable); screenshots read.
  Leak: 4 guides were 22-102 px wider than the phone, so the whole page slid sideways; '(3' / 'h)' and '28' / 'Mar' on two lines; no date or author anywhere.
  Fix: tighter tables on phones, units stay with their number, 'By Helpful Studio · Published … · Updated …'. Guard: guides.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real phone.
- 2026-12-26 02:12 UTC DISTRIBUTION/W93: an organizer pastes a video-call link as the meeting name; guest, one-tap card, organizer, your polls, final card; 320/390/1000; screenshots read.
  Leak: the page became 496 px wider than a 390 px phone, so it slid sideways on 5 of 6 screens.
  Fix: names and titles break anywhere when they must. Guard: longword.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real phone.
- 2026-12-26 03:09 UTC PRODUCT/W94: a team with Hebrew and Arabic names answers a poll with a Hebrew title; guest, one-tap card, organizer, your polls, final card, copied email and chat text; 390/1000; screenshots read.
  Leak: neighbouring Hebrew names swapped places, a Hebrew title read in the wrong order, '(1 hr)' got mixed into the title in copied text.
  Fix: every name and title is its own <bdi>; copied text gets invisible isolate marks; name and title fields follow the letters typed. Guard: rtlname.playwright (FAIL pre-fix, PASS fix). Open: not tried in real mail or chat apps.
- 2026-12-26 04:10 UTC QA/W95: someone prints or saves as PDF a poll, final time, clock, clock-change check, city pair, city, guide, home; Letter paper; PDFs read.
  Leak: buttons became pale text, the Save bar lay over the text, shaded times and day/night bars vanished, hour tables split over two pages.
  Fix: fills are kept on paper, fixed bars hidden, tables stay whole, dark theme only on screen. Guard: print.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real printer, Safari or Firefox.
- 2026-12-26 06:13 UTC GROWTH/W96: someone asks an AI assistant for a meeting time and opens the poll link it gives; Barcelona, Seoul, San Francisco, 45 min; 390/1000; screenshots read (local build).
  Leak: none found: cities, typed names and length are filled in, days and hours preselected, nothing is created before 'Create poll'.
  Guard: ref.playwright (assistant link), mcp.test. Open: not tried inside a real assistant.
- 2026-12-26 07:09 UTC DISTRIBUTION/W97: someone checks a weekly 4 PM call on /meet/dst/ on a phone, then removes a city; 320/390/1000; screenshots read (local build).
  Leak: 14 taps on + to reach 4 PM; removing a city moved the cursor to the search box (a phone opens its keyboard then).
  Fix: quick times in one row, focus stays on the cities. Guard: dsttaps.playwright (FAIL pre-fix, PASS fix). Open: times at :15/:45 only by link; not tried on a real phone.
- 2026-12-26 08:09 UTC PRODUCT/W98: a visitor in Berlin with a German browser makes a poll, answers one, opens the final card, the clock and the daylight saving checker; 390/1000; screenshots read (local build).
  Leak: every time was AM/PM (12 AM = midnight is easy to misread for a 24-hour reader).
  Fix: times follow the browser's clock style. Guard: clock24.playwright (FAIL pre-fix, PASS fix). Open: no manual switch; quick times wrap to 2 rows at 390 in 24-hour mode; not tried on a real phone.
- 2026-12-26 09:10 UTC QA (W99), organizer who deletes a poll and reads what happens to the data, 390 + 1000:
  Leak: the panel and the privacy page promised instant erasure; the host keeps a 7-day restore history.
  Fix: both say so in plain words. Guard: thirdparty.test.py (FAIL on the old text, PASS after).
- 2026-12-26 11:12 UTC GROWTH/W101: a guest opens a poll link and our script does not start (off, or a file fails), 390 + 1000:
  Leak: only the organizer's intro, no poll and no reason; the clock had dead buttons, the note box a Send that went nowhere.
  Fix: a plain message (at once, or after 6 s). Guard: noscript.playwright.js (FAIL on old LIVE, PASS after). Open: the h1 above it still speaks to organizers.
- 2026-12-26 12:12 UTC DISTRIBUTION/W102: a guest whose privacy browser hides the time zone opens a poll, 390 + 1000 (zone faked; screenshots read, local build):
  Leak: an unknown zone gave an empty poll page and a clock without cities; a stand-in zone (Reykjavik) was shown as 'auto-detected' without a hint.
  Fix: unknown = UTC, plus a line on how to pick the real zone. Guard: hiddenzone.playwright.js (FAIL on old LIVE, PASS after). Open: not tried in Firefox or Tor.
- 2026-12-26 13:12 UTC PRODUCT/W103: an organizer offers three work weeks with half-hour starts, 390 + 1000 (faked API; screenshots read, local build):
  Leak: 225 times looked fine until Create, then an error without the limit or a way out.
  Fix: a note while picking (limit 200, how many to unmark) + 'Use full hours only'. Guard: toomany.playwright.js (FAIL on old LIVE, PASS after). Open: a guest's view of a poll with 200 times was not walked.
- 2026-12-26 14:13 UTC QA/W104: a guest opens a poll with 200 times over 14 days, 390 + 1000 (faked API; screenshots read, local build):
  Leak: days off the screen needed a swipe; with a mouse there was no visible way, and dragging marks times. Same in the organizer grid.
  Fix: ‹ › buttons that move by the days in view. Guard: daypager.playwright.js (FAIL on old LIVE, PASS after). Open: not tried on a real phone or mouse.
- 2026-12-26 15:10 UTC PLANNER/W105: an organizer opens a poll with 200 times that two guests said yes to, 390 + 1000 (faked API; screenshots read, local build):
  Leak: 'Best times so far' stopped at 5 without a word, all 5 on the first day, and it is the only place to pick a final time: 195 times could not be picked.
  Fix: a line with the number of ties or times with a yes + 'Show 10 more times'. Guard: manybest.playwright.js (FAIL on old LIVE, PASS after). Open: all 200 take 20 presses; no day filter; not tried on a real phone.
- 2026-12-26 17:15 UTC DISTRIBUTION/W108: a visitor reads the Mumbai hub on a phone, 390 + 1000 (LIVE before, local build after; screenshots read):
  Leak: the July column was cut at the screen edge and times broke in the middle ('9:30 / AM–9 / PM').
  Fix: all five columns fit from 360 up and a time stays whole. Guard: hubphone.playwright.js (FAIL on old LIVE). Open: 320 px still scrolls sideways in the table; not tried on a real phone.
- 2026-12-26 18:10 UTC PRODUCT/W109: an organizer tidies 'Your polls on this device', 390 + 1000 (faked API; screenshots read, local build):
  Leak: one tap on ×, next to the poll's link, hid the poll for good; even opening its own link did not list it again. A poll opened 13 hours ago the same day read 'yesterday'.
  Fix: 'Removed: <title> · Undo' in place, and opening the link lists it again. Guard: mypolls.playwright.js (FAIL on old LIVE). Open: after leaving the page the only way back is the poll's link; not tried on a real phone.
- 2026-12-26 19:25 UTC QA/W110: an organizer in Los Angeles with guests in Seoul/Auckland/Tokyo at the turn of the year, 390 + 1000 (faked API and clock; screenshots read, local build):
  Leak: the default Friday hours were Saturday for the guests; only tiny cell text said so, and nothing on a phone with 3 guests.
  Fix: 'Some marked times fall on Saturday in Seoul, Auckland' + 'Unmark them' above Create. Guard: weekend.playwright.js (FAIL on old LIVE). Open: a guest's holiday on their own date (Dec 31 in LA = Jan 1 in Auckland) is not named; '✨ Select' still marks weekend hours; not tried on a real phone.
- 2026-12-26 22:20 UTC DISTRIBUTION/W113: someone shares a poll with the browser's Share menu, and a guest sees the link in a chat, 390 + 1000 (faked API; screenshots + preview picture read, local build):
  Leak: iPhone Safari shares the canonical address, which had no poll in it: the receiver would get the empty form. The preview text spoke only to organizers.
  Fix: the canonical follows the poll/list; preview says 'Got a poll link? Tap the times that work for you'. Guard: shareurl.playwright.js (FAIL on old LIVE). Open: not tried on a real iPhone or in real chat apps; Facebook may still drop what follows '#'.
- 2026-12-26 23:12 UTC PRODUCT/W114: a guest and an organizer lose the connection and get it back, 390 + 1000 (faked API; screenshots read, local build):
  Leak: /meet/dst/ showed the browser's own error page offline while the poll form and clock opened. The poll itself: no leak (says why, reopens by itself, keeps name + picks after an offline reload).
  Fix: the page is part of the offline copy, also for a visitor who only ever opens that page. Guard: pwa.playwright.js (FAIL on old LIVE). Open: Wi-Fi without internet; a final time already seen cannot be read offline; not tried on a real phone.
- 2026-12-27 00:12 UTC QA/W115: a guest opens a poll while our server is broken, and a guest wants an answer gone, 390 + 1000 (screenshots read):
  Leak: a server fault read as 'Check your internet'; nothing told a guest how to take back an answer.
  Fix: 'Our server had a problem. It is not your internet.' + Try again; the way to clear an answer is on the privacy page. Guard: worker.test.mjs. Open: no one-tap 'Remove my answer' (needs ~500 bytes on /meet/ and an API route).
- 2026-12-27 01:12 UTC GROWTH/W116: a guest wants an answer gone, before and after the final time, 390 + 1000 (screenshots read, local build; walked on LIVE with a test poll):
  Leak: no way to do it on the poll; the privacy page described a trick that left an empty answer behind.
  Fix: 'You answered as Mina. Remove my answer', two taps, then a fresh poll. Guard: remove.playwright.js (FAIL on old LIVE). Open: no button when the answer was last saved in another browser; the organizer is not told; not tried on a real phone.
- 2026-12-27 02:15 UTC DISTRIBUTION/W117: a Korean organizer in LA types the guest's city in Korean, a guest in Seoul answers, 390 + 1000 (screenshots read):
  Leak: Enter to finish '서울' added Seoul and left '서울' in the box; '시애틀', '엘에이', '영국' found nothing.
  Fix: the pickers wait until the word is finished; 35 more Korean names. Guard: ime.playwright.js, search.playwright.js (FAIL on old LIVE). Open: Safari and real phone keyboards not tried.
- 2026-12-27 03:10 UTC PRODUCT/W118: an organizer plans a dinner with people in the same city, no guest city added, 390 + 1000 (screenshots read, local build):
  Leak: the final card announced it in New York, London, Kolkata and Tokyo time; the email did the same with London and UTC.
  Fix: only cities someone is in; 'All in your time zone? Skip this step.' Guard: samezone.playwright.js (FAIL on old LIVE). Open: guests in one zone still read a page that talks about time zones.
- 2026-12-27 04:11 UTC QA/W119: a guest pastes a name with a hidden character, an organizer pastes a guest list from a chat, 390 + 1000 (screenshots read, local build):
  Leak: a second 'Mina' that looks the same, blank guests, and 'not replied' next to someone who had.
  Fix: hidden characters are dropped in the page and the API. Guard: hiddenchars.playwright.js (FAIL on old LIVE). Open: look-alike letters from another alphabet.
- 2026-12-27 06:18 UTC GROWTH/W121: an organizer types a guest's city the way people write it, 390 + 1000 (screenshots read, local build):
  Leak: 'Paris, France', 'Boston, MA', 'Washington DC', 'Brooklyn' = 'No city found' in step 1.
  Fix: city + country/state understood, 137 more cities, same names show both places. Guard: search.playwright.js (FAIL on old LIVE). Open: 'Berlin, DE' (DE = Delaware), some smaller cities.
- 2026-12-27 07:12 UTC DISTRIBUTION/W122: an organizer types a guest's city with a country code, 390 + 1000 (screenshots read, local build):
  Leak: 'Berlin, DE', 'Tokyo, JP', 'Seoul, KR' = 'No city found' in step 1 (DE was only Delaware).
  Fix: the code means the state or the country, whichever has the city. Guard: search.playwright.js (FAIL on old LIVE). Open: codes of some small territories on the poll page.
- 2026-12-27 08:11 UTC PRODUCT/W123: an organizer changes their mind on the form: days off and on, 24 hours, half hours, 390 + 1000 (screenshots read, local build):
  Leak: a day tapped off by mistake and on again came back with another day's hours, or empty if it was the only marked day.
  Fix: the day gets its own marked hours back. Guard: dayback.playwright.js (FAIL on old LIVE). Open: a reload between 'off' and 'on' still loses them.
- 2026-12-27 12:15 UTC DISTRIBUTION/W126: a visitor opens /meet/ and, sometimes, the time zone map, 390 + 1000 (screenshots read, local build):
  Leak: everyone downloaded the map's world outline (10% of the page) though most never open the map.
  Fix: it loads when the map opens; blocked or offline is covered. Guard: lazymap.playwright.js. Open: no path walked this time; next PRODUCT item = one not walked lately.
- 2026-12-27 13:14 UTC PRODUCT/W127: an organizer changes their own time zone on the form, with the map and by typing, 390 + 1000 (screenshots read, local build):
  Leak: every guest city passed on the map silently fell off the guest list, so the hours were chosen without them.
  Fix: the guest comes back with the next change; a message when the own zone equals a guest's. Guard: zonebrowse.playwright.js (FAIL on old LIVE). Open: a reload while the guest is off loses them.
- 2026-12-27 14:10 UTC QA/W128: an organizer picks the final time after a guest took their answer back, 390 + 1000 (screenshots read, local build):
  Leak: the open page kept counting that guest, and the final time was set on a yes that no longer existed.
  Fix: the list follows on return to the tab; the pick stops once and names the guest. Guard: withdrawn.playwright.js. Open: the organizer hears of it only on the poll page.
- 2026-12-27 17:12 UTC DISTRIBUTION/W130: an organizer pastes guests from an email's To line, a sheet or a list, 390 + 1000 (screenshots read, local build):
  Leak: 'Last, First' names split into two guests each, and a bare email address became the guest's name in the link.
  Fix: names only, turned the right way round. Guard: guestlist.playwright.js (FAIL on old LIVE). Open: 'Mina, Tom <…>' on one line is read as one person, 'Tom Mina'.
- 2026-12-27 18:20 UTC PRODUCT/W131: an organizer makes a second poll right after the first and reloads, 390 + 1000 (screenshots read, local build):
  Leak: 'Boston' typed in step 1 became 'New York' in the invite email and on the final card, and '+ Boston' in the next form added New York.
  Fix: the typed name stays with its own poll. Guard: cityname.playwright.js (FAIL on old LIVE). Open: guests on their own device still see the zone's main city.
- 2026-12-27 19:16 UTC QA/W132: a visitor has the world clock open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: a city or name added in one tab was erased by the next change in the other.
  Fix: tabs follow each other at once; typing a name is not disturbed. Guard: twoclocks.playwright.js (FAIL on old LIVE). Open: the poll form in two tabs not walked.
- 2026-12-27 22:13 UTC DISTRIBUTION/W134: an organizer has Overlap open in two tabs, 390 + 1000 (screenshots read, local build):
  Leak: guest names typed in one tab were erased by the first key in the other; the start page did not list a poll made in the other tab.
  Fix: both follow at once, the half-made form is not disturbed. Guard: twotabs.playwright.js (FAIL on old LIVE). Open: a duplicated half-made form can create the poll twice.
- 2026-12-27 23:25 UTC PRODUCT/W135 + W136: the organizer sees a wrong name, city, day or hour right after creating the poll, 390 + 1000 (screenshots read, local build):
  Leak: the only way out was to delete the poll and fill in an empty form again, days and hours included. Also: names typed in one tab could lose a character while a second tab was open.
  Fix: 'Fix it' under the share buttons brings the form back; the first version can be deleted in two taps unless someone answered. Guards: fixpoll, twotabs. Open: typed guest names do not move along.
- 2026-12-28 00:05 UTC QA/W137: the organizer taps 'Fix it' after typing guest names, 390 + 1000 (screenshots read, local build):
  Leak: the corrected poll started with an empty guest list, and deleting the first version erased the names for good.
  Fix: the names move along, list open, one personal email per guest. Guard: fixpoll.playwright.js (FAIL on old LIVE). Open: personal links already sent for the first version still lead there.
- 2026-12-28 00:55 UTC GROWTH W138: guides 30, 31, 32, 35 corrected (text only). Guide 35 at 390 px and guide 32 at 1000 px read: clean; the four pages have no sideways scroll at 390 or 1000.
- 2026-12-28 02:15 UTC DISTRIBUTION/W139: a Los Angeles organizer picks days around a guest's public holiday, 390 + 1000 (screenshots read, local build):
  Leak: the holiday note used the organizer's date, so it named the wrong day (Tokyo's Monday holiday on LA's Monday evening) and missed the right one.
  Fix: 'Feb 10 (Feb 11 in Tokyo, a day off)' + Skip; partly affected days get 'Unmark them'. Guard: guestholiday.playwright.js (FAIL on old LIVE). Open: the guest's own page does not mention holidays.
- 2026-12-28 03:25 UTC PRODUCT/W140: a Tokyo guest answers a Los Angeles organizer's poll that includes Feb 11, a holiday in Tokyo, 390 + 1000 (screenshots read, local build):
  Leak: the holiday looked like any other day, in the list and on the one-tap card.
  Fix: '📅 holiday' under the day + 'public holiday in Tokyo' on the card; other guests see nothing extra. Guard: ownholiday.playwright.js (FAIL on old LIVE). Open: the organizer's best-times list does not name holidays.
- 2026-12-28 04:15 UTC QA/W141: the organizer presses 'Create poll', the connection drops before the reply, and they press again, 390 + 1000 (screenshots read, local build):
  Leak: two polls; the first had a title and times on our server that nobody could delete for 30 days. Same after a reload while 'Creating…' and in a copied tab.
  Fix: the same form gives the same poll and the same organizer key. Guard: onepoll.playwright.js (FAIL on old LIVE). Open: a form changed after the lost reply makes a second poll.
- 2026-12-28 07:10 UTC DISTRIBUTION/W144: the organizer in Los Angeles picks a final time with a Tokyo guest, 390 + 1000 (screenshots read, local build):
  Leak: Wed Feb 10, 4 PM looked like any other time, though it is Feb 11, a public holiday, in Tokyo; the final card was silent too.
  Fix: '📅 Public holiday in Tokyo' under that time and on the final card. Guard: pickholiday.playwright.js (FAIL on old LIVE). Open: the ranking and the copied texts (chat, .ics, email) do not use holidays.
- 2026-12-28 08:12 UTC PRODUCT/W145: the organizer in Los Angeles sends the invite and the final time to a Tokyo guest, 390 + 1000 (screenshots read, local build):
  Leak: the page warned of the holiday on Feb 11 in Tokyo, but the email, the chat text and the calendar entry did not.
  Fix: '(public holiday)' after that city's time in all four. Guard: textholiday.playwright.js (FAIL on old LIVE). Open: the ranking of best times does not use holidays; not tried in real Gmail or Outlook.
- 2026-12-28 09:15 UTC QA/W146: a guest saves, the server refuses (poll full, too many requests) or the reply is lost, 390 + 1000 (one screenshot read per width, local build):
  Leak: the reason faded after 1.8 s; then 'does this work for you?' stood there as if nothing had been pressed.
  Fix: the reason stays above the name field until a save works. Guard: notsaved.playwright.js (FAIL on old LIVE). Open: the organizer's failed final time / delete.
- 2026-12-28 11:15 UTC GROWTH/W147: the organizer picks the final time or deletes the poll, a guest removes an answer, and the server refuses or the reply is lost, 390 + 1000 (screenshots read, local build):
  Leak: the reason faded after 1.8 s; then the button stood there as if nothing had been pressed.
  Fix: the reason stays next to the button until the next press; 'We can't tell' when the reply was lost. Guard: orgfail.playwright.js (FAIL on old LIVE).
- 2026-12-28 12:12 UTC DISTRIBUTION/W148: create a poll, Back, Forward, the same poll in a second tab, 390 (LIVE page, mock API); 390 + 1000 screenshots read (local build):
  Leak: the tab, bookmark and history entry of every poll read 'Overlap — Find a Meeting Time…', the same as the start page.
  Fix: '<poll name> · Overlap'; no guest name in it. Guard: tabtitle.playwright.js (FAIL on old LIVE). Back brings the whole form back: no bug.
- 2026-12-28 13:24 UTC PRODUCT/W149: organizer and guest open the poll after the meeting, 390 + 1000 (organizer screenshots read, local build):
  Leak: the page still said 'Final time' with calendar buttons; the organizer had no button for the next poll once a guest had replied.
  Fix: 'This meeting is over' + 'Make a new poll' with name, length and cities. Guard: over.playwright.js (FAIL on old LIVE). Open: invited guest names are not carried over.
- 2026-12-28 14:14 UTC QA/W150: the organizer taps 'Make a new poll' on a finished meeting, 390 + 1000 (form screenshots read, local build):
  Leak: name, length and cities came along, the guest names typed under Personal emails did not.
  Fix: the list is copied in the browser and the form says 'Your list of 2 guest names comes along too'. Guard: over.playwright.js (FAIL on old LIVE). Open: guests who only answered are not put on the list.
- 2026-12-28 16:20 UTC GROWTH/W152: the form opened at the end of a month (clock set to Wed 30 Dec), 390 + 1000 (calendar screenshots read, local build):
  Leak: the calendar opens on January with 4 days marked; the day marked in December is out of sight.
  Fix: '+ 1 more picked in December' under the calendar, one tap there and back. Guard: twomonths.playwright.js (FAIL on old LIVE).
- 2026-12-28 17:14 UTC DISTRIBUTION/W153: the organizer opens the plain poll link on a second device, 390 + 1000 (screenshots read, local build):
  Leak: the guest page, without 'Pick this time' and without a word why; the poll looked as if it could not be finished.
  Fix: folded 'Did you make this poll?' says where the buttons are and names 'Copy organizer link'. Guard: orghelp.playwright.js (FAIL on old LIVE).
- 2026-12-28 18:15 UTC PRODUCT/W154: the organizer calls the meeting off, 390 + 1000 (screenshots read, local build):
  Leak: only 'Change the time' or Delete; nobody is told, the page did not say so, the meeting stays in the guests' calendars.
  Fix: 'Copy a cancellation message' on the final card and next to Delete. Guard: calloff.playwright.js (FAIL on old LIVE).
- 2026-12-28 19:15 UTC QA/W155: a guest opens a deleted poll's link, 390 + 1000 (screenshots read, local build):
  Leak: 'Check that the whole link was copied' only; nothing about a deleted poll or a meeting still in the calendar.
  Fix: names deletion as a possible reason and says to ask if the meeting is still on. Guard: lost.playwright.js.
- 2026-12-28 21:10 UTC GROWTH/W156: an organizer comes back when some guests replied and others did not, 390 + 1000 (screenshots read, local build):
  Leak: nothing to send to the rest but the first invitation again.
  Fix: 'Still waiting for someone? Copy a reminder' under the replies, for a group chat. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 22:12 UTC DISTRIBUTION/W157: an organizer comes back and nobody has answered, 390 + 1000 (screenshots read, local build):
  Leak: the page still said 'Your poll is ready — share it', as if new, with nothing to send but the first invitation.
  Fix: 'No answers yet' + 'Already sent it? Copy a reminder' under the share buttons. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 23:16 UTC PRODUCT/W158: the organizer returns to the tab that made the poll, two days later, 390 + 1000 (screenshots read, local build):
  Leak: that tab went on saying 'Your poll is ready — share it', also after a reload, without the reminder (left open by W157).
  Fix: one hour after creating it counts as coming back. Guard: reminder.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 01:12 UTC GROWTH/W160: a searcher in the second city reads a city pair page, 390 + 1000 (screenshots read, local build):
  Leak: the short answer gave the hours on the first city's clock only; the reader had to convert, and the next day was not named.
  Fix: '3 PM–9 PM Los Angeles time (8 AM–2 PM the next day in Seoul)' in short answer, FAQ, 9-to-5. Guard: windows.test.py (FAIL on old LIVE).
- 2026-12-29 02:13 UTC DISTRIBUTION/W161: a first visit to the world clock, then 'Make a free poll' (the path of the 12-28 session), 390 + 1000 (screenshots read, local build):
  Leak: the clock's example cities became 3-4 guests nobody chose; the grid showed someone asleep at every hour.
  Fix: an untouched example list opens the form without guests; a changed or shared list is carried. Guard: clockexample.playwright.js (FAIL on old LIVE).
- 2026-12-29 03:15 UTC PRODUCT/W162: a first visit to the world clock, one city added, then 'Make a free poll', 390 + 1000 (screenshots read, local build):
  Leak: the untouched example cities still became guests next to the one city the visitor added.
  Fix: only added or named cities go along and the button names them. Guard: clockexample.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 04:15 UTC QA/W163: new Korean time difference calculator, 390 + 1000 (screenshots read, local build):
  Seen: the phone table had very tall rows and the result broke in the middle of the date.
  Fix: wider last column, city and date wrap as whole parts. Guard: koreatime.playwright.js.
- 2026-12-29 06:17 UTC GROWTH/W165: from a Seoul city page to the Korean calculator, 390 + 1000 (screenshots read, local build):
  Leak: no way there from the pages about Seoul, and the calculator always opened on LA.
  Fix: a link in Related that opens it on the page's city. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 07:16 UTC DISTRIBUTION/W166: a Korean living in New York opens the Korean calculator, then the poll, 390 + 1000 (screenshots read, local build):
  Leak: it opened on LA, and after picking London the poll form said 'your time zone: Seoul', without New York.
  Fix: own city first, own zone as organizer. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 08:20 UTC PRODUCT/W167: pick a day in a converter, then make a poll, 390 + 1000 (screenshots read, local build):
  Leak: the picked day was dropped; the form showed the next 5 weekdays.
  Fix: that day is picked in the calendar, by the organizer's date. Guard: dayalong.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 09:14 UTC QA/W168: Monday 9 AM in Seoul against LA, 390 + 1000 (screenshots read, local build):
  Leak: LA was on Sunday 4 PM and the page said it was working hours there.
  Fix: the line names the Saturday or Sunday, on either side; table note + FAQ say it too. Guard: koreatime.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 11:16 UTC GROWTH/W169: LA and Seoul, New York and Manila pages, 390 + 1000 (screenshots read, local build):
  Leak: 'the next day in Seoul' without saying that LA's Friday is then Saturday there.
  Fix: a short 'Days' line above the button, which stays on the first phone screen. Guard: windows.test.py (42 checks FAIL on old LIVE).
- 2026-12-29 12:13 UTC DISTRIBUTION/W170: Americas-Asia guide, 390 + 1000 (screenshots read, local build):
  Leak: 'next day in Asia' without saying that a Friday evening is then Saturday there.
  Fix: weekdays in the short answer, a rule and an FAQ. Guard: guidetext.test.py (3 checks FAIL on the old guide).
- 2026-12-29 13:15 UTC PRODUCT/W171: 3-hour meeting past midnight, final card, 390 + 1000 (screenshots read, local build):
  Leak: only the start in each city; everybody had to work out the end.
  Fix: '11:00 PM–2:00 AM GMT' on the card, in the chat and calendar text. Guard: finalend.playwright.js (FAILS on old LIVE).
- 2026-12-29 14:20 UTC QA/W172: 3-hour meeting from 8 PM, vote page 390 + 1000, final card 390 (screenshots read, local build):
  Leak: no night mark, because only the start was judged; the best-times list hid the end.
  Fix: mark + 'runs into your night', end times in the list, times without a night first. Guard: longnight.playwright.js (FAILS on old LIVE).
- 2026-12-29 18:17 UTC PRODUCT/W175: New York with Tokyo, 3-hour meeting, the form, 390 + 1000 (screenshots read, local build):
  Leak: our pre-selected 6 AM is a green 8 PM in Tokyo, but the meeting ends there at 11 PM; nothing said so.
  Fix: a note names the city, one tap unmarks those hours. Guard: longpick.playwright.js (FAILS on old LIVE).
- 2026-12-29 22:15 UTC DISTRIBUTION/W178: a guest votes on a 3-hour (390) and a 90-minute (1000) meeting (screenshots read, local build):
  Leak: hourly buttons look like one-hour slots; nothing said a yes to 4 PM means free until 7 PM.
  Fix: one line above the times names length and end, screen readers hear the end. Guard: startnote.playwright.js (FAILS on old LIVE).
- 2026-12-29 23:15 UTC PRODUCT/H1: Host Kit beta, empty, example and full kit, 390 + 1000 (screenshots read, local build):
  Leak: 'Done' broke over two lines on a phone; checklist ticks were lost on every redraw.
  Fix: buttons keep one line, ticks are kept, 'Untick all'. Guard: host.playwright.js.
- 2026-12-30 00:15 UTC QA/H2: Host Kit with two linked calendars, a typed booking and the example, 390 + 1000 (screenshots read, local build):
  Leak: linked calendars raised a false 'Bookings overlap'; typed dates vanished when a rental was chosen; two tabs wiped each other.
  Fix: same dates count once with a calm note, typing stays, 'Remove' per typed booking. Guard: host.playwright.js.
- 2026-12-30 02:00 UTC DISTRIBUTION/W180: city list /meet/time/ for a visitor whose city is missing, 390 + 1000 (screenshots read, local build):
  Leak: 33 cities, then guides and 164 pairs; nothing said what to do with another city.
  Fix: 'City not listed?' line + poll button, on the first phone screen (844 px high). Guard: titles.test.py.
- 2026-12-30 03:21 UTC PRODUCT/W181: city hub pages, reader who wants the best partner city, 390 + 1000 (screenshots read, local build):
  Leak: the page's own question had no answer (a count, no names), best cities low in the table, no word on the other date, nothing for a city not listed.
  Fix: cities named with hours, most shared hours first, date note, link into the poll. Guard: windows.test.py, titles.test.py.
- 2026-12-30 04:09 UTC QA/H3: Host Kit with all five tools, 390 + 1000, normal + high contrast, keyboard only (screenshots read, local build):
  Leak: the cleaner's text said 'today' for a later date; focus jumped to the page top; chosen rental not visible in high contrast; old tab showed past cleanings.
  Fix: H3 in BUILD-NOTES. Guard: host, contrast and a11y.playwright.js.
- 2026-12-30 H4 /host/: a checklist could only be copied; now one tap prints one rental on one page with empty boxes (390 + 1000 + PDF read, local).
- 2026-12-30 W182 /blog/: 23 guides in one run, regions between etiquette and clock changes; 5 phone screens, no way to jump, no poll button (390 light + dark, 1000 light read, local).
  Fix: 4 headed groups, jump links, 'Make a free meeting poll' on the first screen, dark colours like the guides.
  Guard: titles.test.py; a11y and contrast.playwright.js now open /blog/.
- 2026-12-30 08:15 UTC PRODUCT/W183: a guest asks 'who sees my answer?', vote page + privacy page, 390 light + dark, 1000 light (screenshots read, local; clicked LIVE):
  Leak: nothing on the vote page; the privacy page named only the organizer although everyone with the link sees names, answers and zones; 7 phone screens, kept data under 'What we do not do'.
  Fix: one line + link beside the poll, corrected texts, 'In short', jump links. Guard: thirdparty.test.py, quickvote.playwright.js.
- 2026-12-30 09:15 UTC QA/W184: note box page /feedback/, 390 light + dark, 1000 dark (screenshots read, local build):
  Leak: white on dark devices; the hint promised names are removed (they are not, and notes are public); host, clock-change and Korean notes lost their page.
  Fix: dark colours, honest hint, fitting example per page. Guard: note.playwright.js, worker.test.mjs.
- 2026-12-30 11:10 UTC GROWTH/W185: a visitor on an address that does not exist, 390 light + 1000 dark (screenshots read, local files):
  Leak: asked for Bangkok and Warsaw, got a bare Overlap link; 3 links, no guides or home; capitals and glued punctuation = dead end.
  Fix: poll with both cities filled in, the two city pages, repaired addresses, 6 links. Guard: notfound.playwright.js, titles.test.py.
- 2026-12-30 12:09 UTC DISTRIBUTION/W186: home page as a first visitor, 390 light + dark, 1000 dark (LIVE screenshots, dark ones read):
  Leak: the Korean card broke a word in two (바 / 꿔); no other fault found; views of the guide list and the 404 page left no trace.
  Fix: Korean text breaks between words; both pages counted by kind. Guard: beacon + notfound.playwright.js, worker.test.mjs (the line break has no guard).
- 2026-12-30 13:20 UTC PRODUCT/W187: organizer with a final time, wants to send it, 390 + 1000 (local screenshots read):
  Leak: the calendar entry and 'Copy times for chat' said when but not where; the page did not say that the link was missing.
  Fix: optional 'Call link or place' above the buttons, kept in this browser, never in the poll. Guard: where.playwright.js.
- 2026-12-30 14:20 UTC QA/W188: guest opens the final time, dark 390 + 1000, and on paper (local screenshots read):
  Leak: 'night for you', the one warning on the card, was hard to read in dark mode (3.5:1).
  Fix: lighter red in dark mode; print look of the calendar button; name for the email HTML box. Guard: a11y + contrast + print.
- 2026-12-30 16:13 UTC GROWTH/W189: someone with '3 PM PST' in an email opens a city pair page, 390 + 1000 (local screenshots read):
  Leak: the page said 'US Pacific time' and never PST, PDT or KST, so the reader had to know the letters.
  Fix: letters + UTC offset under Time difference, 'How do I convert PST to KST?' with an example. Guard: oddgap.test.py.
- 2026-12-30 17:08 UTC DISTRIBUTION/W190: someone gets a link to Host Kit, the daylight saving checker, the clock or the Korean calculator in a chat (4 preview pictures read):
  Leak: every link showed 'Find a meeting time that works in every time zone', so a host or a Korean reader saw the wrong product.
  Fix: each tool has its own picture with one example. Guard: shareurl.playwright.js.
- 2026-12-30 18:15 UTC PRODUCT/W191: someone finds 8 AM LA = 4 PM London in the clock's converter for a set day, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: the poll form had the day but marked 9 AM-1 PM; the hour they had just chosen was missing. Same from the Korean calculator.
  Fix: that hour is marked too, with one line saying why; '✨ Select' goes back to the suggestion. Guard: dayalong.playwright.js.
- 2026-12-30 19:25 UTC QA/W192: a guest reads how many said yes on each time, 390 light + 1000 dark (local screenshots read):
  Leak: the more people said yes, the darker the button and the harder the small count was to read (2.94:1); night and early/late labels a little under the minimum too.
  Fix: darker text in light, lighter in dark; layout unchanged. Guard: a11y.playwright.js now mixes see-through colours.
- 2026-12-30 21:12 UTC GROWTH/W193: someone picks 1 PM London = 5 AM LA in the converter, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: 5 AM was dropped without a word, because the form shows 6 AM-11 PM only; 7:15 PM (9 AM in Nepal) too.
  Fix: all 24 hours open with 5 AM marked and the reason; for 7:15 PM a line says why it cannot be marked. Guard: dayalong.playwright.js.
- 2026-12-30 22:11 UTC DISTRIBUTION/W194: someone opens the daylight saving checker for the first time, sets Thu 3 PM, then makes a poll, 390 + 1000 (local screenshots read):
  Leak: New York, London and Seoul, which the page shows as an example, became guests; the form then said no hour suits everyone.
  Fix: only added cities go along and the button names them ('with Tokyo'). Guard: dstexample.playwright.js.
- 2026-12-30 23:12 UTC PRODUCT/W195: a Paris reader of the US + Europe guide presses 'Poll your US + Europe group', 390 + 1000 (local screenshots read):
  Leak: London became a guest next to New York, though the reader is the European side; an extra city narrows the hours and is polled for nobody.
  Fix: only New York is added; the note says 'Meeting someone in London too? Add them below.' (one tap). Guard: guidepoll.playwright.js.
- 2026-12-31 01:20 UTC GROWTH/W197: a Paris reader of the Los Angeles + Seoul page presses 'Poll your Los Angeles + Seoul group', 390 + 1000 (local screenshots read):
  Leak: 'Your time zone' said Los Angeles and only Seoul was a guest; the reader marked hours on a clock that is not theirs.
  Fix: Paris (auto-detected) organizes, Los Angeles + Seoul are guests; a city on the reader's own clock is offered with one tap. Guard: pairpoll.playwright.js.
- 2026-12-31 02:11 UTC DISTRIBUTION/W198: someone in LA picks 8 AM in the clock's converter, no day, then makes a poll with London, 390 + 1000 (local screenshots read):
  Leak: the form marked 9 AM-1 PM and said nothing about the 8 AM that was just checked; the same from the Korean calculator.
  Fix: 8 AM is marked on all 5 days with the reason; Select drops it. Guard: dayalong.playwright.js.
- 2026-12-31 03:11 UTC PRODUCT/W199: a Paris reader opens a friend's clock link (Los Angeles + Seoul) and makes a poll, 390 + 1000 (local screenshots read):
  Leak: 'Your time zone' said Los Angeles and only Seoul was a guest; the daylight saving checker did the same, also when the meeting was set in another city.
  Fix: Paris (auto-detected) organizes, Los Angeles + Seoul are guests and the button names them. Guard: sharedpoll.playwright.js.
- 2026-12-31 04:06 UTC QA/W200: someone in LA opens the poll form at 10 PM on New Year's Eve, 390 + 1000 (local screenshots read):
  No leak: the calendar opens on January 2027, 5 weekdays from Fri Jan 1 are marked, and Jan 1 is named as a holiday with 'Skip it'.
  Clock and Korean calculator show the right day on both sides of midnight (text read at 390).
- 2026-12-31 06:12 UTC GROWTH/W202: someone opens a ready-poll link an AI assistant wrote, 23 ways of writing it, 390 + 1000 (local screenshots read):
  Leak: a comma, a city name or '?g=' before the '#' and the guests were gone; the form looked empty, without a word.
  Fix: these are read; a place that cannot be read is said ('One place in your link could not be read. Add it below.'). Guard: ailink.playwright.js.
- 2026-12-31 07:14 UTC DISTRIBUTION/W203: someone presses Copy on the clock, the daylight saving checker, the Korean calculator or Host Kit where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy from address bar' where there may be no address bar; two tools only said it failed; three never tried the old copy command.
  Fix: old command first, else the text appears under the button, selected. Guard: chatcopy.playwright.js.
- 2026-12-31 08:08 UTC PRODUCT/W204: an organizer presses 'Copy times for chat' on the final card where the browser refuses the clipboard, 390 + 1000 (local screenshots read):
  Leak: 'Copy not allowed here' and nothing to copy; the first version of the fix put the text half below the edge of a phone screen, showing its end.
  Fix: the text is selected, starts at its first line and is scrolled into view; editing the place hides the old text. Guard: where.playwright.js.
- 2026-12-31 09:16 UTC QA/W205: a visitor pastes a phone number from a web page into the feedback box (server code only, no page changed, no screenshots):
  Leak: '010‑1234‑5678' with a non-breaking hyphen, '02/1234/5678' and Arabic digits would have been stored and exported readable (no note received so far).
  Fix: they become [number]; dates, date ranges and hours stay. Guard: worker.test.mjs.
- 2026-12-31 11:21 UTC GROWTH/W206: an organizer types all guest cities at once, 390 and 1000 (screenshots read):
  Leak: 'London, Tokyo' in the first box said 'No city found', although both cities are known; same on the clock and in the checker.
  Fix: one row 'Add London and Tokyo'; an unknown name is called out and stays in the box; 'Paris, Texas' stays unknown. Guard: manycities.playwright.js.
- 2026-12-31 11:57 UTC DISTRIBUTION/W207: the founder sets up one real meeting with a friend in Seoul from the kit, 390 + 1000 (local, simulated API; 390 screenshots read for every step but the final card, 1000 for the share page):
  No leak in the tool: poll, reply, 'Best times so far', final time all work; a tapped but unsaved answer is kept and named on return.
  Leak in our text to paste: it never mentioned name and Save, so a friend could tap, leave, and the poll shows 0 replies. Fixed. Guard: thirdparty.test.py.
- 2026-12-31 13:07 UTC PRODUCT/W208: an organizer marks hours by hand, then changes length, time options, 24 hours and the days, 390 + 1000 (LIVE + local, simulated API; screenshots read):
  No leak: hand marks survive every change and come back after 'Next week' → 'Next 5 weekdays'; a dropped half hour is said; a night hour goes when 24 hours are hidden.
  The guest's page offers exactly the starts that fit the length (1 hr 30 min: 3 PM and 4 PM from a 3–6 PM block). Nothing changed.
- 2026-12-31 16:13 UTC GROWTH/W210: a guest taps a second one-tap link from the same email, 390 + 1000 (local, simulated API; screenshots read):
  Leak: both times are saved, but the card only said '✓ Saved'; a guest who meant to switch days could be given the wrong one.
  Fix: 'You already said yes to 1 other time. It stays too, unless you take it off below.' before, the total after. Guard: secondlink.playwright.js.
- 2026-12-31 17:18 UTC DISTRIBUTION/W211: an organizer types in answers of several guests, 390 + 1000 (local, simulated API; screenshots read):
  Leak: the second name replaced the first guest's answer; the first guest's green marks stayed on for the second.
  Fix: 'Mina's answer stays saved. Now mark this guest's times.' + 'Same guest? Only fix the name'; marks start empty. Guard: orgenters.playwright.js.
- 2026-12-31 18:17 UTC PRODUCT/W212: a poll for later today at 2:20 PM and at 10:20 PM, 390 + 1000 (local, simulated API; screenshots read):
  Leak: nine '—' rows (6 AM to 2 PM) stood above the first hour that can be tapped.
  Fix: hours over on every picked day are not drawn; adding tomorrow brings the morning back. Guard: todayonly.playwright.js.
- 2026-12-31 21:15 UTC GROWTH/W214: an organizer opens Mina's link in the browser that made the poll, 390 + 1000 (local, simulated API; screenshots read):
  Leak: the usual organizer page, 'Mina' and her time filled in; a trial save counted as Mina's yes.
  Fix: a note at the top says whose link it is, what saving does and how to see the guest's page (first try below the panel was off the first phone screen). Guard: trylink.playwright.js.
- 2026-12-31 22:15 UTC DISTRIBUTION/W215: a guest and an organizer with a poll that offers one time, 390 + 1000 (local, simulated API; screenshots read):
  Leak: 'Tap every time that works', a tip about dragging across several times, and no word on how to say no.
  Fix: 'Does this time work for you?' and 'Can’t make it? Save without picking any.' under the time, on the first screen. Guard: onetime.playwright.js.
- 2026-12-31 23:15 UTC PRODUCT/W216: a guest says no to a poll with one time, then the organizer looks, 390 + 1000 (LIVE page, simulated API; screenshots read):
  Leak: the page asked 'Does this time work for you?', but the button answered 'None work' and the organizer read 'None of these times'.
  Fix: 'Can’t make it · tap to save', 'Saved ✓ Can’t make it', 'This time does not work for Mina.' Guard: onetime.playwright.js.
- 2027-01-01 01:10 UTC GROWTH/W218: a converter tab left open until the next days, 390 + 1000 (simulated clock; screenshots read: Korean page 390, clock 1000):
  Leak: the Korean calculator still showed a day that was over, and 'next day' turned 9 AM into midnight; the world clock converted the day the tab was opened.
  Fix: the day moves on to today and the time stays; a day the visitor picked is not touched. Guard: nextday.playwright.js.
- 2027-01-01 02:10 UTC DISTRIBUTION/W219: the world clock opened at 11:54 PM, 390 + 1000 (simulated clock; screenshots read):
  Leak: the converter said 'Sun, Jan 31, 12:00 PM' (noon), the rows showed Mon, Feb 1, midnight, and the copied link lost the time.
  Fix: 'Mon, Feb 1, 12:00 AM' everywhere, and the link opens on it. Guard: nextday.playwright.js.
- 2027-01-01 03:30 UTC PRODUCT/H5: a host with guests abroad, 390 + 1000 (simulated clock; local screenshots read):
  Leak: one long page; nothing said what time check-in is for a guest in Seoul, or when to write to them.
  Fix: a menu with one view at a time, 'Today', guest times and questions over the same data. Left: on a phone the menu scrolls sideways. Guard: hostwork.playwright.js.
- 2027-01-01 04:22 UTC QA/W220: a host asks about a rental called 'Guest House' or 'Clean Cabin', 390 + 1000 (simulated clock):
  Leak: 'When is Guest House free?' listed arrivals, 'Who arrives at Clean Cabin?' listed cleanings, 'Who checks out this week?' was not understood.
  Fix: the name only says which rental; the other words pick the answer. Guard: hostwork.playwright.js.
- 2027-01-01 06:12 UTC GROWTH/H6: a host set up on a computer wants the same workspace on a phone, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: no way to take the data along; everything had to be typed again.
  Fix: 'Save and move': one file out, one file in, both sides shown before anything is replaced. Guard: hostfile.playwright.js.
- 2027-01-01 07:14 UTC DISTRIBUTION/H7: a host types a booking instead of filling in the form, 390 + 1000 (simulated clock, local; screenshots read):
  Leak: the box could only add a repair; 'who is staying tonight?' listed nothing useful, and no change could be taken back.
  Fix: bookings, guests' cities and steps by sentence, the result spelled out with Undo; anything unclear changes nothing. Guard: hostsay.playwright.js.
- 2027-01-01 08:16 UTC PRODUCT/H10: a new host adds a first rental and a booking two months ahead, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: no way on after naming the rental; the saved booking was answered with 'Add bookings'; a normal press on the menu right after typing the name did nothing.
  Fix: 'Next: add bookings', the next arrival or cleaning is named, the menu stays still under a finger. Guard: hoststart.playwright.js.
- 2027-01-01 09:18 UTC QA/H11: a host loads calendar files for two rentals, adds a guest's city, copies a message, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: both files are called listing.ics; choosing one twice gave cleanings on wrong days and no hint. A changed stay lost its guest's city without a word.
  Fix: 'Same dates at two rentals' on the plan and on Today; the message says what was removed. Guard: hostcal.playwright.js.
- 2027-01-01 11:14 UTC GROWTH/H12: a host's week: two calendars, the plan and checklist to the cleaner, two repairs, four days later, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the cleaner got days but no hours; repairs had no copy button and a full rental only 'No free day'; on a phone the notice covered the copy button and ate the tap.
  Fix: checkout and arrival hours, 'Copy repairs', 'Between guests: Mon, Mar 15, 10:30 AM to 4 PM', taps go through notices. Guard: hostweek.playwright.js.
- 2027-01-01 12:14 UTC DISTRIBUTION/H13: a host cleans two rentals in one week and ticks the list, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the next cleaning opened already ticked; nothing said which cleaning the ticks were for.
  Fix: '3 of 9 ticked, last on Fri, Mar 12. Ticks clear by themselves on the next checkout day, Tue, Mar 16.' Guard: hosttick.playwright.js.
- 2027-01-01 13:14 UTC PRODUCT/H14: plans change after the cleaner got the plan: one night longer, a cancellation, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a typed booking could only be removed and typed again, without the guest's city; nothing told the host or the cleaner what was different; one tap on Remove deleted it.
  Fix: 'Change' next to each booking; 'Plan changed since you copied it on Wed, Mar 10' and the same list on top of the copied text; 'Remove?'. Guard: hostmove.playwright.js.
- 2027-01-01 14:29 UTC QA/H15: two plan changes on one day, and a rental removed after the plan was copied, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the second text of the day named only the second change, so a cleaner who never got the first one missed a moved cleaning; a removed rental's cleanings vanished without a word.
  Fix: every text names all changes since the last plan of an earlier day; removing a rental opens the plan with 'No cleaning any more: Fri, Mar 19 · Oak Barn'. Guard: hosttwice.playwright.js.
- 2027-01-01 16:20 UTC GROWTH/H16: the plan changes from elsewhere after the cleaner got it: newer calendar file, checkout hour, rental renamed, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: a renamed rental reached the cleaner as an unknown name; new hours left the plan on 'All on one page' old; a stay cancelled on one site stayed in the plan because a linked calendar still had it, without a word.
  Fix: 'New name: Oak Barn is now Harbor House'; the message after a file, an hour or a name says the plan changed; 'Still here from another calendar'. Guard: hostlater.playwright.js.
- 2027-01-01 17:16 UTC DISTRIBUTION/H17: a host with three rentals and two cleaners, one rental goes to the other cleaner, 390 + 1000 (simulated clock; local after; screenshots read):
  Leak: one plan for everyone: each cleaner got the other one's rentals and changes, or the host cut the text by hand.
  Fix: a name per rental; 'Copy for Ana' and 'Copy for Ben'; 'Plan changed … Copy it again for Ben'; a cleaner who loses a rental is told. Guard: hostcrew.playwright.js.
- 2027-01-01 18:15 UTC PRODUCT/H18: a host with two named cleaners asks about one of them and sends the checklists, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: 'What does Ana clean this week?' answered with everyone's cleanings, also for a name nobody has; each checklist had to be copied alone.
  Fix: answers for one cleaner, 'Who cleans Oak Barn?', an unknown name is said; 'Copy 2 checklists for Ana'. Guard: hostask.playwright.js.
- 2027-01-01 19:20 UTC QA/H19: a host asks about one day ('Who cleans on Friday?', 'Is Beach Loft free next weekend?'), 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every such question got the next 7 days; on a phone the answer stood below seven example buttons, off the screen.
  Fix: the day is read and named in the answer; answers stand directly under the input. Guard: hostday.playwright.js.
- 2027-01-01 21:14 UTC GROWTH/H20: pressing every Host Kit button on a phone screen with many bookings, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the new booking and 'Plan changed' stood off the screen and the message named neither; repairs, Clear and Untick all said nothing; one tap deleted all own steps.
  Fix: the message names the rental, the dates and the cleaner who needs the new plan; a second tap before own steps or ticks go. Guard: hostseen.playwright.js.
- 2027-01-01 22:12 UTC DISTRIBUTION/H21: a host plans ahead with the question box ('Who cleans in April?', 'Is Beach Loft free next month?', 'How many towels in April?'), 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every month and 'in 3 days' got the next 7 or 30 days; towels always the next 14 days.
  Fix: the time is read and its dates named; a partly booked month says how many nights are free. Guard: hostmonth.playwright.js.
- 2027-01-01 23:14 UTC PRODUCT/H22: a host with 4 rentals and 40 typed bookings opens the turnover plan, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the copy buttons stood under 30 cleanings (2,311 px down at 390); typed bookings in typing order, 4,400 px long; no way to print only the plan.
  Fix: buttons first, a heading per week, one rental's bookings at a time in date order, a print sheet. Guard: hostlong.playwright.js.
- 2027-01-02 00:19 UTC QA/H23: a host wants only Ana's cleanings in April, to send or to hang up, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every copy and the paper were fixed to the next 30 days, and the paper had all cleaners; the question box knew the answer but it could not be taken along.
  Fix: 'Copy this list' and 'Print this list' under the answer, with the real dates. Guard: hostsome.playwright.js.
- 2027-01-02 01:15 UTC GROWTH/H24: a host with 20 stays at four rentals looks up guests' clocks, 390 + 1000 (simulated clock; local before and after; screenshots read):
  Leak: the page ended with 'Showing the next 15 of 20 stays' and no way to the other five, so those guests could not get a city there; one rental's stays were spread over a 4,110 px page.
  Fix: pick one rental, one list per week, 'Show more stays' with the focus on the first new one. Guard: hoststays.playwright.js.
- 2027-01-02 02:13 UTC DISTRIBUTION/H25: a host with 20 stays asks 'Can I write to my guests now?', 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the answer listed the first five guests and did not say that there are more; nothing said for how many it is a good time.
  Fix: 'Good time now for 12 of 16 guests', one line per home city, stays without a city counted. Guard: hostwrite.playwright.js.
- 2027-01-02 03:14 UTC PRODUCT/H26: a host asks 'Can I write to my guests from Seoul tomorrow?' and 21 more writing and arrival questions, 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the day, the city and 'arriving' were dropped without a word: the answer was for all guests and for now; 'What time does the guest arrive?' got writing hours.
  Fix: all three are used and named in the first line; an unknown city is said; hours per day, also over a clock change. Guard: hostwhen.playwright.js.
