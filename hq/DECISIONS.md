# Decisions
- 2026-12-06 · Structure: one company with role agents (not a group of companies) — simpler, cheaper on usage limits; revisit at 5+ live tools.
- 2026-12-06 · Hosting: GitHub Pages (free) — no new accounts; custom domain later (~$12/yr, needs founder).
- 2026-12-06 · Analytics: GoatCounter (free, cookie-less) — matches privacy rule.
- 2026-12-06 · First tool: new-deductions calculator — timely, under-served, clearly helpful.
- 2026-12-06 · Do not publish to founder's personal site (kyj5482.github.io / test repo) — different brand and audience; ask for a dedicated repo instead.
- 2026-12-06 · Search Console via HTML-file verification (keeps site static; file must stay in repo and in the Pages workflow copy list).
- 2026-12-06 · Bing: site added by founder (sitemap imported from Search Console); IndexNow key file + workflow ping added so Bing/Copilot learn about new pages at each deploy.
- 2026-12-06 · Org v2: added Planning, Research, QA, Customer Care teams (hq/teams/ORG.md). Reason: founder request to scale; separates fact-finding from building to protect accuracy.
- 2026-12-06 · Not building SNAP/Medicaid eligibility checkers: state variation + conflicting sources → harm risk if wrong.

## 2026-12-06 — PIVOT: from US tax tools to a cross-timezone meeting scheduler (founder idea)
- Reasons: tax content has low/seasonal DAU potential and legal/liability risk if wrong; founder has a real daily pain (scheduling 3+ people across companies/time zones by email). Poll tools have a built-in viral loop.
- Tax site: FROZEN (stay live with disclaimers; no new tax posts/tools; re-verify only on IRS changes). Backlog items RAP/Trump Accounts/2027 refund guide are cancelled.
- New product spec: hq/products/MEETING.md. Needs founder: Cloudflare account + repo secrets (asks.csv).
- 2026-12-06: Comparison blog post makes NO competitor claims until facts are verified from vendor pages (research file marks most as unverified).
- 2026-12-10 QA: Pages deploys failed ~1 in 3 with artifact-not-found race; added in-workflow wait+retry instead of manual reruns (no cost, no new deps).
- 2026-12-11 QA: worker accepts any 15-min multiple 15–240 (matches UI stepper) instead of a fixed list; auto-merge dispatches meet-api.yml because GITHUB_TOKEN pushes don't trigger push workflows.
- 2026-12-11 distribution: real_* KPI also excludes known untagged test titles created before 2026-12-11 01:00 UTC (tagging start); after 12-18 that clause is inert. Accepts tiny risk of undercounting a real pre-cutoff poll with an identical title.
- 2026-12-11 product: attribution = one whitelisted word per poll (no URL/referrer/UTM strings stored), first touch per browser session; referrer classified client-side so the server never sees the referrer. Per-channel KPI in a separate CSV so meet-kpis.csv keeps its 10 columns.
- 2026-12-11 QA: GitHub Pages cannot send security headers → /meet/, /meet/clock/, /meet/privacy/ carry a strict <meta> CSP (script-src 'self', connect-src self + overlap API, object-src none); their inline scripts moved to meet/app.js and meet/clock/app.js so no 'unsafe-inline' for scripts. Generated pair/hub/guide pages have no app JS; CSP for them later via build scripts. API CORS stays '*': no cookies/credentials, Origin is forgeable by non-browsers, per-IP rate limit is the real guard. Votes keyed by name (anyone can overwrite a name) = accepted no-signup tradeoff, same as When2meet.
- 2026-12-11 distribution: with founder posting stalled, prefer in-product organic loops (exports/invites carry a link back) over more drafts; the export text contains only times, zones and the poll link (no names/emails) — no new data collected, no Trust review needed.
- 2026-12-12 distribution/analytics: real-use KPIs (polls/votes) are 0, but we could not tell whether the ~250 SEO pages get ANY visitors (GoatCounter only on blog, dashboard founder-only). Added a cookieless view counter: worker GET /api/v?p=<meet|poll|clock|pair|hub|time>&r=<ref enum> → D1 views(day,page,ref,n) += 1; no IP/UA/URL/referrer/ID stored; bot/headless UAs not counted (our Playwright tests stay out); own 30/min/IP bucket so browsing never blocks poll writes. Pair/hub/index/clock use a 1×1 img (CSP img-src + API origin); /meet/ uses fetch (body consumed — unread fetch bodies keep Playwright 'networkidle' from settling). kpi.yml appends completed UTC days to hq/dash/meet-views.csv. Counts views, not unique users (DAU proxy = meet+poll views/day).
