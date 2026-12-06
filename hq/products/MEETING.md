# Product #2 (PIVOT, founder idea 2026-12-06): cross-company, cross-timezone meeting scheduler
Working name: "Overlap" (rename allowed). Founder pain: scheduling with 3+ people outside one company, across time zones, via email reply chains.

## Why pivot
- Tax tools: low DAU potential (seasonal, search-dependent, few repeat visits) and legal/liability risk if a number is wrong. Decision: FREEZE tax site (keep live, add no new tax content, monthly IRS re-verify only if cheap).
- Scheduling polls have a built-in viral loop (1 organizer -> 3-10 invitees per poll), repeat use, year-round, no liability, no regulated data.

## Honest market check (Research to confirm with WebSearch, cite sources)
Existing: When2meet, Doodle, LettuceMeet, Rallly (open source), Calendly/Cal.com group polls, Outlook FindTime, Google Calendar "find a time" (same org only). Gaps to win on: zero signup for invitees, timezone shown in each person's local time by default, mobile-friendly, ads-free/privacy-first, ONE-CLICK voting from the email, organizer sees best overlap instantly, "pick final time" sends calendar file (.ics) links.

## Email reality (do not overpromise)
Interactive HTML/forms/JS do not work in most email clients (Gmail/Outlook strip them). AMP for Email needs sender registration and is Gmail/Yahoo only. So:
1. Organizer creates poll (no account) -> gets share link + organizer link + copy-paste email snippet.
2. Email snippet = plain HTML table of 3-8 candidate slots, EACH SLOT A ONE-CLICK LINK ("Works for me") that records the vote on click and lands on a confirmation page where the invitee can add more slots. No reply email needed.
3. Poll page itself: grid like When2meet, auto-converts to viewer's timezone, tap/drag to mark availability, live overlap heatmap.
4. Organizer taps best slot -> "Finalize": page shows final time in everyone's timezone, downloadable .ics and Google/Outlook add-to-calendar links, shareable text.

## Architecture (budget $0, no paid services)
- Frontend: static vanilla HTML/JS on GitHub Pages under /meet/ (keep Pages deploy).
- Backend: Cloudflare Workers + D1 (free tier) — tiny JSON API: create poll, get poll, upsert vote, finalize. Poll ID = 12+ char random; organizer secret token separate. Store only: poll title, slots (UTC), participant display names, votes. NO emails, NO IPs stored; auto-delete polls 30 days after last activity. Rate limit per IP in worker memory/KV.
- Code in repo under /meet/ (frontend) and /meet-api/ (worker + schema.sql + wrangler.toml). Deploy via GitHub Action with wrangler using repo secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID (FOUNDER sets these; agents never see them).
- Until the backend exists: build the frontend + a local/mock mode (localStorage) so it can be tested, and unit-test timezone logic (DST edges, half-hour zones like India/Nepal, date line).

## Milestones
M0 spec + research (market check, competitor teardown, privacy policy draft)
M1 frontend with mock mode + tests (timezone math QA is the gate)
M2 Worker+D1 API + schema + Action; founder adds Cloudflare secrets
M3 live beta: /meet/, home-page card, llms.txt, 3 blog posts ("how to schedule across time zones", "When2meet vs Doodle alternatives", "scheduling a meeting with people outside your company") and Shorts scripts
M4 email snippet + one-click vote links + .ics finalize
Success metric: polls created/day, invitees/poll (viral coefficient), returning organizers. 10,000 DAU target stays.

## Non-negotiables
Free, no ads in the tool, no account required, minimal data, honest limits ("polls expire in 30 days"), accessible, no dark patterns. Founder ask list: Cloudflare account + 2 repo secrets (account/money-free).
