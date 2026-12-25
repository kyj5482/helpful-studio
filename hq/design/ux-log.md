- 2026-12-25 14:05 UTC QA/W83: a team clock with names read through the browser's translate (simulated), 390/1000; clock-change card screenshots read.
  Leak: names in the list and in the clock-change card were open to translation.
  Fix: names carry translate="no". Guard: translate.playwright (FAIL pre-fix, PASS fix). Open: Google's own translate not tried.
- 2026-12-25 16:09 UTC GROWTH slot/W84: a guest answers a poll on the night the clocks go back (mock API, 7 zones), 390/1000; 3 screenshots read.
  Leak: two buttons read '1:00 AM', and the one-tap card named only the zone at the start.
  Fix: only those starts carry EDT/EST (or the UTC offset). Guard: twicehour.playwright (FAIL pre-fix, PASS fix). Open: the world clock's converter on that night not walked.
- 2026-12-25 17:10 UTC DISTRIBUTION slot/W85: someone converts 1:30 or 2:30 AM on a clock-change night in the world clock (5 zones that change + India), 390/1000; 3 screenshots read.
  Leak: a doubled hour was shown as one of the two at random by zone; a skipped hour moved forward in New York, back in Berlin; no word about either.
  Fix: a note under Convert; both times as buttons, or 'does not exist … Showing 3:30 AM instead'. Guard: convnight.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 18:07 UTC PRODUCT/W86: someone converts Tue 9 AM New York in the world clock, copies the link, a reader in London opens it (page clock fixed), 390/1000; 2 screenshots read.
  Leak: the link held only the cities; the reader saw the time now, with nothing to say a time was meant.
  Fix: &at= in the link + 'Time in this link' card with the reader's local time. Guard: clocklink.playwright (FAIL pre-fix, PASS fix). Open: opening a link replaces the reader's own saved cities (seen in code).
