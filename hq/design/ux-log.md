- 2026-12-23 13:05 UTC PRODUCT/W39: organizer picks the wrong time, guest opens the final card and saves the .ics, organizer changes it (faked API) at 390/1000; screenshots read.
  Leak: one tap set the final time for good; the only way out was a new poll, and guests kept the old time in their calendar.
  Fix: 'Change the time' on the final card + 'The time changed. It was …' for whoever saw the old one. Guard: retime.playwright (FAIL pre-fix, PASS fix). Open: guests cannot answer again after a final time; only times with a yes can be picked.
- 2026-12-23 14:05 UTC QA/W40: a guest who has not answered opens the poll after the final time is set (plain link, personal link; faked API + one real poll) at 390/1000; screenshots read.
  Leak: no word that answers are closed, no night mark on a 2 AM final time, no way to tell the organizer 'I can't come'.
  Fix: one line on the final card + '🌙 night for you' + 'Copy a message for the organizer'. Guard: lateguest.playwright (FAIL pre-fix, PASS fix). Open: 'Best times so far' still shows under the final card and its no. 1 may not be the final time.
- 2026-12-23 16:05 UTC GROWTH/W42: a poll with 30-min starts after the final time is set, organizer and guest (faked API), 390/1000; screenshots read.
  Leak: 'Best times so far' stayed under the final card, headed by a time that was not the final one.
  Fix: folded 'Other times people said yes to', marked not chosen, final time left out. Guard: others.playwright (FAIL pre-fix, PASS fix). Open: keyboard only from opening a poll to the final card; creation with 30-min starts not walked.
- 2026-12-23 17:09 UTC DISTRIBUTION/W43: whole poll by keyboard only, create → answer → final → change (faked API), 390/1000; screenshots read.
  Leak: Space/Enter did nothing on both time grids; focus jumped to the page top after each step; slots were named only '2:00 PM'.
  Fix: any click flips a cell, focus stays or lands on the result, names carry the day. Guard: keyboard.playwright (FAIL pre-fix, PASS fix). Open: guest chips and the time zone panel by keyboard; real screen reader.
