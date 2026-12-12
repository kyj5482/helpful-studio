2026-12-12 08:25 UTC (12:25 AM PT 12-12) growth: no visible UI change; search engines/AI read the tool as 'Overlap' (collides with another Overlap) → structured data now says 'Overlap: Time Zone Meeting Poll' by Helpful Studio with a feature list, matching the listing name.
  Home page had no structured data at all → Organization + WebSite + list of the 3 tools, so an AI answer can cite the right entity.
  Checked LIVE: CSP 11 pages, crawl (unique titles/OG/JSON-LD), two-minute 8/7 actions all PASS.
2026-12-12 08:55 UTC (12:55 AM PT 12-12) QA: an organizer who regrets a poll (typo'd title, wrong people) had no way to remove it except posting the link in a public GitHub issue → 'Delete this poll' disclosure at the bottom of the share card.
  Destructive action uses a two-tap arm/confirm on our own button ('Tap again to delete for everyone') instead of a native confirm() dialog; closed by default so the 2-minute path is untouched.
  Read the 390px dark screenshot: disclosure matches the other <details> rows, hint text wraps cleanly, button stays within the card.
2026-12-12 10:25 UTC (2:25 AM PT 12-12) product: home page (domain root) cards — only the blue title was tappable; a visitor tapping the description did nothing → whole card is the link now, primary card gets an accent border + 'Make a free poll →' button.
  Read 390 light + 1000 dark screenshots: CTA is the first thing below the intro, cards tighter (no empty band above titles), dark mode added (home was white at night).
  Live walk of /meet/ at 390/1000: no console errors, no horizontal scroll; step 1 still above the fold.
