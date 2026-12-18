- 12-15 18:15 UTC PRODUCT (first-user pass, LIVE 390 dark, no guests): card 4 button said '✨ Select what suits everyone (9a–5p)' with no guests added and 9a–5p already pre-selected → tapping it did nothing and 'everyone' meant only the organizer.
  Fix: autoLabel() with 0 guests → '↺ Reset to 9a–5p' + toast 'Reset to 9a–5p in your time zone. Add guest cities above to shade their hours.'; with guests unchanged.
  Guard: touch.playwright.js +2 checks (no-guest label honest; relabels to 'everyone' after + London) — FAIL on pre-fix LIVE, PASS local; local qa-all 24/24 PASS.
- 12-15 18:55 UTC QA: privacy page claimed no page address/referrer/IP leaves the browser, yet home, guides and /feedback/ load the GoatCounter script (third party) — undisclosed.
  Fix: privacy 'What we do not do' + GoatCounter item (what is sent, GoatCounter's no-IP-storage claim, link to its privacy page, pages that do NOT load it).
  Guard: meet/thirdparty.test.py (repo scan of <script src> hosts vs privacy text; app/clock must stay GoatCounter-free) FAIL pre-fix / PASS post; in qa-all.
- 12-15 20:30 UTC PRODUCT (first-guest pass, voter view, 390 light, New York guest, 4-day poll × 6 times): the '↔ 2 more days — swipe sideways →' cue sat BELOW the day strip; the fixed 'Your name / Save my times' bar (top 767px) covered it (cue 756–776px) on first view → guests may vote only on the visible days.
  Fix: cue moved above the strip under 'Tap every time that works for you' (app.js order h2, vhint, grid; .vhint margin -4px 0 8px).
  Guard: scrollcue.playwright.js +'cue above the strip and not under the save bar' — FAIL on pre-fix LIVE (hb 587 > strip top 337), PASS local; local qa-all 26/26 PASS.
- 12-18 08:20 UTC PRODUCT (first-guest pass, voter view, 390/1000, guest who can make NO time): tapping Save with nothing picked opened the browser's native confirm() ('Save anyway?') — default-looking system dialog, reads like an error on phones; guests who can't make any time are exactly the answers organizers need.
  Fix: in-app two-tap — 1st tap: button 'None work · tap to save' + toast; 2nd tap saves an empty answer; picking any time disarms (app.js noneArm).
  Guard: quickvote.playwright.js 'empty save' checks (no dialog event, nothing saved on 1st tap, [] saved on 2nd) — FAIL on pre-fix LIVE (2 dialogs), PASS local; LIVE qa-all 27/27 pre-change, local 26/26 post.
