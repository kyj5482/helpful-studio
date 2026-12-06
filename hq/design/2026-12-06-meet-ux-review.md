# Overlap UX design review (2026-12-06)
Trigger: founder feedback — clicks felt unresponsive, time zone not searchable, not auto-detected visibly, dropdown-only; suggested map picking and richer visuals (three.js / motion graphics / typography).
Format: one design pass with explicit roles (not separate agents), each judged against "can a first-time guest finish in under 30 seconds on a phone?".

## Findings (what was actually wrong)
- No feedback on actions: buttons had no pressed/saved state; validation message sat below the fold. (UX)
- Time zone was a 400-item native <select> with raw IANA ids: unsearchable, no city/abbr aliases, detected zone not shown. (UX/Research)
- Date entry used a raw date input + "add" button: 3+ clicks per date. (UX)
- Voting used small chips with no drag, no sticky save bar. (Mobile)

## Options considered
| Option | Verdict |
|---|---|
| three.js 3D globe for zone picking | REJECT: 500KB+ JS, slow on phones/low-end laptops, harder to make accessible, no faster than a map for picking a city. |
| Motion graphics / big animated typography | REJECT as decoration; KEEP 120–180 ms CSS transitions and press states (feedback), honor prefers-reduced-motion. |
| Searchable combobox (city / country / abbreviation) | ADOPT: fastest path for people who know their city/abbr. |
| 2D SVG world map with city dots, click-to-pick, hover shows local time | ADOPT: intuitive for exploring; ~65 KB total; keyboard path = the search box. |
| Auto-detect via Intl, shown as the default with a clear "change" action | ADOPT. |
| Month calendar tap-to-select dates + one-tap time presets | ADOPT. |
| Drag-to-paint availability (touch + mouse) with sticky save bar | ADOPT. |

## Acceptance checks
- Create a poll in ≤ 5 taps with defaults; guest votes in ≤ 3 taps + name.
- Search "seoul", "KST", "india", "pacific" each find the right zone.
- Detected zone is visible without opening anything.
- Every action shows feedback within 100 ms (pressed state, "Copied ✓", "Saved ✓").
- Works at 360 px width; focus rings; reduced-motion respected.
