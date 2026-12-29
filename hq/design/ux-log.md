- 2026-12-28 19:15 UTC QA/W155: a guest opens a deleted poll's link, 390 + 1000 (screenshots read, local build):
  Leak: 'Check that the whole link was copied' only; nothing about a deleted poll or a meeting still in the calendar.
  Fix: names deletion as a possible reason and says to ask if the meeting is still on. Guard: lost.playwright.js.
- 2026-12-28 21:10 UTC GROWTH/W156: an organizer comes back when some guests replied and others did not, 390 + 1000 (screenshots read, local build):
  Leak: nothing to send to the rest but the first invitation again.
  Fix: 'Still waiting for someone? Copy a reminder' under the replies, for a group chat. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 22:12 UTC DISTRIBUTION/W157: an organizer comes back and nobody has answered, 390 + 1000 (screenshots read, local build):
  Leak: the page still said 'Your poll is ready — share it', as if new, with nothing to send but the first invitation.
  Fix: 'No answers yet' + 'Already sent it? Copy a reminder' under the share buttons. Guard: reminder.playwright.js (FAIL on old LIVE).
- 2026-12-28 23:16 UTC PRODUCT/W158: the organizer returns to the tab that made the poll, two days later, 390 + 1000 (screenshots read, local build):
  Leak: that tab went on saying 'Your poll is ready — share it', also after a reload, without the reminder (left open by W157).
  Fix: one hour after creating it counts as coming back. Guard: reminder.playwright.js (new checks FAIL on old LIVE).
- 2026-12-29 01:12 UTC GROWTH/W160: a searcher in the second city reads a city pair page, 390 + 1000 (screenshots read, local build):
  Leak: the short answer gave the hours on the first city's clock only; the reader had to convert, and the next day was not named.
  Fix: '3 PM–9 PM Los Angeles time (8 AM–2 PM the next day in Seoul)' in short answer, FAQ, 9-to-5. Guard: windows.test.py (FAIL on old LIVE).
