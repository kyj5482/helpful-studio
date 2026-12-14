- 12-14 05:25 UTC PRODUCT (N4): /meet/clock/ #dst card 'Recurring meeting? Check daylight-saving shifts' — reuses converter city+time, weekday chips, lists each date in next 12 months when any city's local time moves (Seoul 2:30 PM Wed → NY Mar 17, London Mar 31, Sydney Apr 7/Oct 6, back Nov 3/10), pin-switch via converter chips, invite-zone tip, 'Make a poll for this meeting' ref=dst (worker+app REFS += dst).
- 12-14 05:25 Look: 390 screenshot read — chips wrap to 2 rows, list readable, no overflow; Intl formatter cache added (54 weeks × cities per draw). City chip tap without Convert now redraws (was chips-only).
- 12-14 05:25 Test: new meet/dst.playwright.js in qa-all (20); local qa-all 20/20 + ux + resize PASS. Next: link #dst from DST guides (growth), observe ref=dst.
2026-12-14 06:25 UTC (10:25 PM PT 12-13) QA (clock #dst card, LIVE light/dark 390/1000): the a11y suite only saw the clock at load, never a picked weekday chip or the dated shift list.
  Now: a11y.playwright.js clock pass taps Wed on 4 cities → audits #dst text contrast (incl. .on chip), overflow, exactly one aria-pressed chip. All 4 views PASS — no fix needed.
  Guard: runs in qa-all via a11y (A11Y_ONLY=meet/clock/ for a quick single-page run).
2026-12-14 08:10 UTC (12:10 AM PT) PRODUCT (N6 team clock + 2b): clock rows showed only cities; a shared clock link could not say who is where, and clock visits from posts had no source (static beacon).
  Now: '+ Name' per row → inline input → 'Mina · Seoul' in rows and #dst list; names live only in localStorage + link (#c=…&n=…), never sent; beacon from app.js with ?ref whitelist. 390 light / 1000 dark list + editor screenshots read (editor stays open across 15 s tick).
  Guard: meet/names.playwright.js (beacon r=reddit, sanitise, hash, shared link, clear drops &n=, no overflow, not sent) in qa-all.
2026-12-14 08:55 UTC (12:55 AM PT) QA (clock share-link trust): N6 names arrive from anyone's shared link (#n=) but tests only fed friendly names.
  Now: hostile-link case in names.playwright.js (markup, fake zone, over-long name) at 390/1000 → plain text, ≤24 chars, zone dropped; 390 screenshot read (clock fine).
  Guard: qa-all LIVE 21/21 PASS; no product code change (clean() + textContent + strict CSP already hold).
2026-12-14 10:25 UTC (2:25 AM PT) PRODUCT (first-screen polish, clock→/meet/ landing): at 390 'Your time zone' card for Los Angeles pushed the 'auto-detected' badge onto its own line (city + badge + 'Change ▼' > ~290px), card looked broken right where both 12-13 visitors landed.
  Now: ≤420px badge reads 'auto' (full 'auto-detected' kept visually-hidden for screen readers); 1000px unchanged. 390 + 1000 screenshots of ?ref=clock#/?tz=LA&g=London&g=Seoul read (one line, no errors).
  Guard: touch.playwright.js asserts badge on the city line + full name (LIVE before fix FAIL → local PASS); local qa-all 20/20 + ux/resize PASS.
