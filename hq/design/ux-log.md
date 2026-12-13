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
