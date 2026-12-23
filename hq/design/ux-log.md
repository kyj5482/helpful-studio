- 2026-12-23 11:05 UTC GROWTH/W37: organizer whose guests all said 'none work', and organizer whose times all passed, tap 'Make a new poll' (faked API) at 390/1000; screenshots read.
  Leak: the new form was empty; name, length and cities had to be typed again.
  Fix: the link carries them; days and hours are filled in fresh. Guard: again.playwright (FAIL pre-fix, PASS fix). Open: 30-minute start option and invited guests' names are not carried.
- 2026-12-23 12:10 UTC DISTRIBUTION/W38: organizer fills the guest list, guest on a personal link answers 'none work' (faked API) at 390/1000; screenshots read.
  Leak: 'Mina, Tom' (the placeholder's own example) became one guest with one shared link.
  Fix: commas, semicolons and new lines all separate names. Guard: guestlist.playwright (FAIL pre-fix, PASS fix). Open: none seen on the 'none work' path.
- 2026-12-23 13:05 UTC PRODUCT/W39: organizer picks the wrong time, guest opens the final card and saves the .ics, organizer changes it (faked API) at 390/1000; screenshots read.
  Leak: one tap set the final time for good; the only way out was a new poll, and guests kept the old time in their calendar.
  Fix: 'Change the time' on the final card + 'The time changed. It was …' for whoever saw the old one. Guard: retime.playwright (FAIL pre-fix, PASS fix). Open: guests cannot answer again after a final time; only times with a yes can be picked.
- 2026-12-23 14:05 UTC QA/W40: a guest who has not answered opens the poll after the final time is set (plain link, personal link; faked API + one real poll) at 390/1000; screenshots read.
  Leak: no word that answers are closed, no night mark on a 2 AM final time, no way to tell the organizer 'I can't come'.
  Fix: one line on the final card + '🌙 night for you' + 'Copy a message for the organizer'. Guard: lateguest.playwright (FAIL pre-fix, PASS fix). Open: 'Best times so far' still shows under the final card and its no. 1 may not be the final time.
