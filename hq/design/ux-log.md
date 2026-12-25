- 2026-12-25 18:07 UTC PRODUCT/W86: someone converts Tue 9 AM New York in the world clock, copies the link, a reader in London opens it (page clock fixed), 390/1000; 2 screenshots read.
  Leak: the link held only the cities; the reader saw the time now, with nothing to say a time was meant.
  Fix: &at= in the link + 'Time in this link' card with the reader's local time. Guard: clocklink.playwright (FAIL pre-fix, PASS fix). Open: opening a link replaces the reader's own saved cities (seen in code).
- 2026-12-25 19:15 UTC QA/W87: someone with 4 saved cities and a name opens a colleague's clock link with a time in it, 390/1000; 2 screenshots read.
  Leak: the link's cities silently replaced the reader's saved list and names.
  Fix: own list kept + card with two ways out. Guard: ownlist.playwright (FAIL pre-fix, PASS fix). Open: 'Add to my clock' with 12 saved cities (seen in code). With a time in the link, two cards sit above the clocks on a phone.
- 2026-12-25 21:10 UTC GROWTH/W88: someone with 12 saved cities taps 'See the current time in Cairo' on the Cairo page, 390/1000; 3 screenshots read.
  Leak: the clock opened without Cairo and said nothing; their own zone jumped to the front.
  Fix: 'Your clock is full' card: Cairo's time, tap the city to take out, or keep the 12. Guard: clockfull.playwright (FAIL pre-fix, PASS fix). Open: on a phone the rows break badly ('−7' / 'h' on two lines, '+ Name' indented differently per row).
- 2026-12-25 22:08 UTC DISTRIBUTION slot/W89: the world clock list with 9 cities and two names, 320/390/1000; 3 screenshots read.
  Leak: '−9' and 'h' on two lines, '+ Name' at a different indent in every row, the ✕ floating mid-column.
  Fix: unbreakable parts, name button under the city, ✕ on the right edge; rows shorter on phones. Guard: clockrows.playwright (FAIL pre-fix, PASS fix). Open: 'yesterday' often sits alone on a second line at 390 (readable, left as is).
