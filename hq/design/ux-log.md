- 2027-01-01 22:12 UTC DISTRIBUTION/H21: a host plans ahead with the question box ('Who cleans in April?', 'Is Beach Loft free next month?', 'How many towels in April?'), 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every month and 'in 3 days' got the next 7 or 30 days; towels always the next 14 days.
  Fix: the time is read and its dates named; a partly booked month says how many nights are free. Guard: hostmonth.playwright.js.
- 2027-01-01 23:14 UTC PRODUCT/H22: a host with 4 rentals and 40 typed bookings opens the turnover plan, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: the copy buttons stood under 30 cleanings (2,311 px down at 390); typed bookings in typing order, 4,400 px long; no way to print only the plan.
  Fix: buttons first, a heading per week, one rental's bookings at a time in date order, a print sheet. Guard: hostlong.playwright.js.
- 2027-01-02 00:19 UTC QA/H23: a host wants only Ana's cleanings in April, to send or to hang up, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every copy and the paper were fixed to the next 30 days, and the paper had all cleaners; the question box knew the answer but it could not be taken along.
  Fix: 'Copy this list' and 'Print this list' under the answer, with the real dates. Guard: hostsome.playwright.js.
- 2027-01-02 01:15 UTC GROWTH/H24: a host with 20 stays at four rentals looks up guests' clocks, 390 + 1000 (simulated clock; local before and after; screenshots read):
  Leak: the page ended with 'Showing the next 15 of 20 stays' and no way to the other five, so those guests could not get a city there; one rental's stays were spread over a 4,110 px page.
  Fix: pick one rental, one list per week, 'Show more stays' with the focus on the first new one. Guard: hoststays.playwright.js.
- 2027-01-02 02:13 UTC DISTRIBUTION/H25: a host with 20 stays asks 'Can I write to my guests now?', 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the answer listed the first five guests and did not say that there are more; nothing said for how many it is a good time.
  Fix: 'Good time now for 12 of 16 guests', one line per home city, stays without a city counted. Guard: hostwrite.playwright.js.
