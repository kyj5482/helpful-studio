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
