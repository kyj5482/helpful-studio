- 2027-01-02 00:19 UTC QA/H23: a host wants only Ana's cleanings in April, to send or to hang up, 390 + 1000 (simulated clock; LIVE before, local after; screenshots read):
  Leak: every copy and the paper were fixed to the next 30 days, and the paper had all cleaners; the question box knew the answer but it could not be taken along.
  Fix: 'Copy this list' and 'Print this list' under the answer, with the real dates. Guard: hostsome.playwright.js.
- 2027-01-02 01:15 UTC GROWTH/H24: a host with 20 stays at four rentals looks up guests' clocks, 390 + 1000 (simulated clock; local before and after; screenshots read):
  Leak: the page ended with 'Showing the next 15 of 20 stays' and no way to the other five, so those guests could not get a city there; one rental's stays were spread over a 4,110 px page.
  Fix: pick one rental, one list per week, 'Show more stays' with the focus on the first new one. Guard: hoststays.playwright.js.
- 2027-01-02 02:13 UTC DISTRIBUTION/H25: a host with 20 stays asks 'Can I write to my guests now?', 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the answer listed the first five guests and did not say that there are more; nothing said for how many it is a good time.
  Fix: 'Good time now for 12 of 16 guests', one line per home city, stays without a city counted. Guard: hostwrite.playwright.js.
- 2027-01-02 03:14 UTC PRODUCT/H26: a host asks 'Can I write to my guests from Seoul tomorrow?' and 21 more writing and arrival questions, 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the day, the city and 'arriving' were dropped without a word: the answer was for all guests and for now; 'What time does the guest arrive?' got writing hours.
  Fix: all three are used and named in the first line; an unknown city is said; hours per day, also over a clock change. Guard: hostwhen.playwright.js.
- 2027-01-02 04:24 UTC QA/H27: a host asks 'Can I call my guests at 5 PM tomorrow?' and some 40 more questions with a clock time, 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the time was dropped without a word; the answer listed good hours and left the host to work out each city.
  Fix: yes or no per home city with the time there, better hours when it is a no; 'at 5' is asked back. Guard: hostclock.playwright.js.
- 2027-01-02 05:57 UTC GROWTH: Overlap on a tablet, 768x1024, 834x1112 and 640x900 with touch (simulated API; 768 pictures read): form, share, guest in Seoul, pick, final card, pair page: no fault, nothing wider than the page; with 2 guests the 5th day is cut, but fade, arrows and '1 more day: swipe or tap' say so. No change made.
