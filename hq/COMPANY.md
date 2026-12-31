# Company operating system (read when planning; BRIEF.md has the one-screen version)
Mission: free, genuinely helpful, privacy-first tools; 10,000 DAU. The company runs itself: every fire does ONE department block chosen by rotation below, then logs it.

## Department rotation (slot = (UTC hour*2 + (1 if minute >= 30 else 0)) mod 5)
- 0 PRODUCT: feedback ledger → ship top item → live user-journey tests (design loop).
- 1 GROWTH-CONTENT (SEO/GEO): write/refresh pages that answer real queries; programmatic pages; internal links; structured data; llms.txt; sitemap + IndexNow ping. 
- 2 QA/TRUST: regression tests on live, API health/rate limits/abuse, privacy page, accessibility, performance (Lighthouse-style checks), security headers, cost check ($0).
- 3 DISTRIBUTION+ANALYTICS: Shorts scripts & posting kit for founder, directory/launch drafts (Product Hunt, alternativeto, GitHub README, subreddit posts prepared as DRAFTS for the founder — agents never post; NO drafts or text polishing for Hacker News or GeekNews: their rules ban AI-written/automated text, fact list only in launch/L01), read hq/dash/meet-kpis.csv, weekly review on Mondays (PT): KPIs vs plan, kill/keep, next-week priorities, write to hq/dash/weekly.md and Slack summary.
- 4 PLANNER: independent and skeptical, no product work; hq/strategy/PLAN.md, prune decisions in hq/DECISIONS.md (max one per fire), DAU gap + top lever in Slack. Full review only with new evidence or on a dated duty day, otherwise a short check (PLAN §71).

## KPIs (automated)
Daily workflow kpi.yml writes hq/dash/meet-kpis.csv: polls_total/24h/7d, votes_24h/7d, finalized_total. DAU proxy = polls created + distinct voters (no IPs/cookies stored by design). GoatCounter (page views) needs founder's read-only token (asks.csv); Search Console needs founder login (local-only). Targets (since 12-27, PLAN §67; the old 50 and 500 polls/week had no basis): L1 one non-agent poll with ≥1 guest vote → L2 10 real polls/week with ≥1 guest who became an organizer → L3 ~120 polls/day (Crab Fit average, ~600 DAU) → L4 ~1,700 polls/day (~10,000 DAU). Votes per poll ≥ 4 (peers: 4.0 and 5.2).

## SEO/GEO checklist (each growth fire does ≥1)
1. Programmatic pages /meet/time/<city-a>-and-<city-b>/ ("best time to meet between Seoul and Los Angeles"): real computed overlap table (generated at build from tz data, DST-aware), FAQ, JSON-LD FAQPage, link to the poll tool pre-filled. Start with 30 high-demand pairs (US cities × London/Berlin/India/Seoul/Tokyo/Sydney/Manila/Dubai), expand to ~300; avoid thin/duplicate content (each page must have unique computed data + guidance).
2. Evergreen guides (how to schedule across time zones, When2meet/Doodle/Calendly alternatives, meeting etiquette by region, async vs sync). Each: "Short answer" block, table, FAQ schema, sources.
3. GEO: keep llms.txt/llms-full.txt current with every tool/guide; crisp definitional sentences LLMs can quote; stats pages cite sources.
4. Technical: sitemap.xml complete, canonical tags, OG tags + share image, robots allow AI crawlers, fast static pages, internal links from blog ↔ tool.
5. Ping IndexNow after each deploy (workflow does it). Search Console/Bing submissions are founder-local tasks: batch asks.

## Distribution (agents prepare, founder posts)
Weekly: 2 Shorts scripts (hq/marketing/shorts), 1 launch-draft (PH/HN/Reddit/LinkedIn/X), 1 outreach list of communities (remote teams, freelancers, open-source maintainers, language-exchange groups) with value-first post drafts. Track what was posted in hq/dash/asks.csv.

## Customer care
Feedback page + GitHub issues; reply drafts; ledger hq/feedback/FOUNDER.md; corrections log for factual errors.

## Finance/Trust
Cost report monthly in hq/dash/costs.csv (expected $0; Cloudflare free tier limits: watch requests/day and D1 rows). Privacy: counts only, no emails/IPs. Any new data collection needs a Trust review entry in DECISIONS.md.
