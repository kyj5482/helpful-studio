- 2026-12-28 17:14 UTC DISTRIBUTION/W153: the organizer opens the plain poll link on a second device, 390 + 1000 (screenshots read, local build):
  Leak: the guest page, without 'Pick this time' and without a word why; the poll looked as if it could not be finished.
  Fix: folded 'Did you make this poll?' says where the buttons are and names 'Copy organizer link'. Guard: orghelp.playwright.js (FAIL on old LIVE).
- 2026-12-28 18:15 UTC PRODUCT/W154: the organizer calls the meeting off, 390 + 1000 (screenshots read, local build):
  Leak: only 'Change the time' or Delete; nobody is told, the page did not say so, the meeting stays in the guests' calendars.
  Fix: 'Copy a cancellation message' on the final card and next to Delete. Guard: calloff.playwright.js (FAIL on old LIVE).
- 2026-12-28 19:15 UTC QA/W155: a guest opens a deleted poll's link, 390 + 1000 (screenshots read, local build):
  Leak: 'Check that the whole link was copied' only; nothing about a deleted poll or a meeting still in the calendar.
  Fix: names deletion as a possible reason and says to ask if the meeting is still on. Guard: lost.playwright.js.
- 2026-12-28 21:10 UTC GROWTH/W156: an organizer comes back when some guests replied and others did not, 390 + 1000 (screenshots read, local build):
  Leak: nothing to send to the rest but the first invitation again.
  Fix: 'Still waiting for someone? Copy a reminder' under the replies, for a group chat. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 22:12 UTC DISTRIBUTION/W157: an organizer comes back and nobody has answered, 390 + 1000 (screenshots read, local build):
  Leak: the page still said 'Your poll is ready — share it', as if new, with nothing to send but the first invitation.
  Fix: 'No answers yet' + 'Already sent it? Copy a reminder' under the share buttons. Guard: reminder.playwright.js (FAIL on old LIVE).
