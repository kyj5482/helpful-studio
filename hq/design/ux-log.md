- 2026-12-25 22:08 UTC DISTRIBUTION slot/W89: the world clock list with 9 cities and two names, 320/390/1000; 3 screenshots read.
  Leak: '−9' and 'h' on two lines, '+ Name' at a different indent in every row, the ✕ floating mid-column.
  Fix: unbreakable parts, name button under the city, ✕ on the right edge; rows shorter on phones. Guard: clockrows.playwright (FAIL pre-fix, PASS fix). Open: 'yesterday' often sits alone on a second line at 390 (readable, left as is).
- 2026-12-25 23:10 UTC PRODUCT/W90: someone with Windows high contrast on answers a poll, makes one, opens the clock and the clock-change check, light + dark, 390/1000; 5 screenshots read.
  Leak: the system drops backgrounds and shadows, and we showed 'chosen' only with those: 5 AM picked looked like 5 AM not picked; buttons were bare words.
  Fix: real borders + the system's highlight for what is chosen; good/early/asleep hours = solid/dashed/dotted edge. Guard: contrast.playwright (FAIL pre-fix, PASS fix). Open: guides, pair pages, home and /feedback/ not looked at in this mode.
- 2026-12-26 00:20 UTC QA/W91: someone with Windows high contrast on lands on the home page, New York-London, Cairo, a guide, the feedback box; dark + light, 390/1000; screenshots read.
  Leak: 'Make a free poll', 'Poll your … group' and 'Send note' were bare words: the fill was the only thing that made them buttons.
  Fix: a system-colour border in that mode only. Guard: contrast.playwright (FAIL pre-fix, PASS fix). Open: not tried on real Windows.
- 2026-12-26 01:15 UTC GROWTH/W92: a search visitor opens a guide on a phone; New York-London, Africa, rotation, date line, gap weeks; 390 light/dark, 1000; print view of 2 pages looked at (readable); screenshots read.
  Leak: 4 guides were 22-102 px wider than the phone, so the whole page slid sideways; '(3' / 'h)' and '28' / 'Mar' on two lines; no date or author anywhere.
  Fix: tighter tables on phones, units stay with their number, 'By Helpful Studio · Published … · Updated …'. Guard: guides.playwright (FAIL pre-fix, PASS fix). Open: not tried on a real phone.
