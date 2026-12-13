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
