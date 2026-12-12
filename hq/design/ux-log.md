2026-12-12 08:55 UTC (12:55 AM PT 12-12) QA: an organizer who regrets a poll (typo'd title, wrong people) had no way to remove it except posting the link in a public GitHub issue → 'Delete this poll' disclosure at the bottom of the share card.
  Destructive action uses a two-tap arm/confirm on our own button ('Tap again to delete for everyone') instead of a native confirm() dialog; closed by default so the 2-minute path is untouched.
  Read the 390px dark screenshot: disclosure matches the other <details> rows, hint text wraps cleanly, button stays within the card.
2026-12-12 10:25 UTC (2:25 AM PT 12-12) product: home page (domain root) cards — only the blue title was tappable; a visitor tapping the description did nothing → whole card is the link now, primary card gets an accent border + 'Make a free poll →' button.
  Read 390 light + 1000 dark screenshots: CTA is the first thing below the intro, cards tighter (no empty band above titles), dark mode added (home was white at night).
  Live walk of /meet/ at 390/1000: no console errors, no horizontal scroll; step 1 still above the fold.
2026-12-12 11:25 UTC (3:25 AM PT 12-12) QA: no visible change; read quick-done-390 (LIVE one-tap answer): 'Saved, Mina' card, 2 chosen times green-checked, sticky 'Save 2 times' bar — fine.
  Page weight now guarded: /meet/ first visit = 52 KB gzipped total (half is the band-map data geo.js) — a future heavy lib/font would fail qa-all.
  Candidate later (not now, freeze): lazy-load geo.js only when the map opens would halve /meet/ first load.
2026-12-12 12:55 UTC (4:55 AM PT 12-12) product: grid block start read '9 AM / 9 AM–5 PM' (hour twice, 3 lines on a 60px cell at 390px) → start cell shows only the range '9 AM–5 PM'.
  Dark mode: picked cells had green text on purple (low contrast, looked broken) — a later dark '.ac.f2' color beat '.ac.on'; now white like light mode.
  a11y.playwright.js checks contrast but not pressed grid cells — candidate: add '.ac.on' text contrast to it next QA fire.
