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
