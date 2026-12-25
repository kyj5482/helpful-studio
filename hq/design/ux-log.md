- 2026-12-25 17:10 UTC DISTRIBUTION slot/W85: someone converts 1:30 or 2:30 AM on a clock-change night in the world clock (5 zones that change + India), 390/1000; 3 screenshots read.
  Leak: a doubled hour was shown as one of the two at random by zone; a skipped hour moved forward in New York, back in Berlin; no word about either.
  Fix: a note under Convert; both times as buttons, or 'does not exist … Showing 3:30 AM instead'. Guard: convnight.playwright (FAIL pre-fix, PASS fix). Open: none known.
- 2026-12-25 18:07 UTC PRODUCT/W86: someone converts Tue 9 AM New York in the world clock, copies the link, a reader in London opens it (page clock fixed), 390/1000; 2 screenshots read.
  Leak: the link held only the cities; the reader saw the time now, with nothing to say a time was meant.
  Fix: &at= in the link + 'Time in this link' card with the reader's local time. Guard: clocklink.playwright (FAIL pre-fix, PASS fix). Open: opening a link replaces the reader's own saved cities (seen in code).
- 2026-12-25 19:15 UTC QA/W87: someone with 4 saved cities and a name opens a colleague's clock link with a time in it, 390/1000; 2 screenshots read.
  Leak: the link's cities silently replaced the reader's saved list and names.
  Fix: own list kept + card with two ways out. Guard: ownlist.playwright (FAIL pre-fix, PASS fix). Open: 'Add to my clock' with 12 saved cities (seen in code). With a time in the link, two cards sit above the clocks on a phone.
- 2026-12-25 21:10 UTC GROWTH/W88: someone with 12 saved cities taps 'See the current time in Cairo' on the Cairo page, 390/1000; 3 screenshots read.
  Leak: the clock opened without Cairo and said nothing; their own zone jumped to the front.
  Fix: 'Your clock is full' card: Cairo's time, tap the city to take out, or keep the 12. Guard: clockfull.playwright (FAIL pre-fix, PASS fix). Open: on a phone the rows break badly ('−7' / 'h' on two lines, '+ Name' indented differently per row).
