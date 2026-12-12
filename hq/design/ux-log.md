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
