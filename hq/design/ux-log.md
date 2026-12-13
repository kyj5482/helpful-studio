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
