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
