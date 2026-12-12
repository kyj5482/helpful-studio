2026-12-12 06:25 UTC (10:25 PM PT 12-11) QA: no UI change; crawl now guards what every shared/search snippet shows — all 226 pages have a unique title, description, OG image and CSP; a future page missing one now turns qa-all red instead of silently passing.
2026-12-12 06:55 UTC (10:55 PM PT 12-11) distribution: no UI change; founder kit opened with 7 sections of equal weight → one bold line on top says which single 5-min step matters (AlternativeTo).
2026-12-12 07:25 UTC (11:25 PM PT 12-11) planner: no UI change; first visit data says nobody has seen any page yet (12-11 = 0) — design polish is not the constraint until one external link exists.
2026-12-12 07:55 UTC (11:55 PM PT 12-11) product: a Seoul organizer inviting Berlin got an email listing LA/New York/London/UTC times — none of them the guest's → email now lists the poll's own cities ('Seoul: Tue, Jan 12, 9:00 AM GMT+9 / Berlin: …'), so each guest finds their line without math.
  Rendered the email HTML at 390 px and read it: 3 cities per option wrap cleanly, 'Works for me' link column intact; organizer card at 390 unchanged apart from hint copy ('in your guests’ cities').
  Test debt: two-minute 'slow' path assumed ≥21 selectable days left in the month — fails Dec 12+ in PT; now taps the last selectable day.
2026-12-12 08:25 UTC (12:25 AM PT 12-12) growth: no visible UI change; search engines/AI read the tool as 'Overlap' (collides with another Overlap) → structured data now says 'Overlap: Time Zone Meeting Poll' by Helpful Studio with a feature list, matching the listing name.
  Home page had no structured data at all → Organization + WebSite + list of the 3 tools, so an AI answer can cite the right entity.
  Checked LIVE: CSP 11 pages, crawl (unique titles/OG/JSON-LD), two-minute 8/7 actions all PASS.
