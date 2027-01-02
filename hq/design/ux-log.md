- 2027-01-02 04:24 UTC QA/H27: a host asks 'Can I call my guests at 5 PM tomorrow?' and some 40 more questions with a clock time, 390 + 1000 (simulated clock; new check on LIVE before, local after; screenshots read):
  Leak: the time was dropped without a word; the answer listed good hours and left the host to work out each city.
  Fix: yes or no per home city with the time there, better hours when it is a no; 'at 5' is asked back. Guard: hostclock.playwright.js.
- 2027-01-02 05:57 UTC GROWTH: Overlap on a tablet, 768x1024, 834x1112 and 640x900 with touch (simulated API; 768 pictures read): form, share, guest in Seoul, pick, final card, pair page: no fault, nothing wider than the page; with 2 guests the 5th day is cut, but fade, arrows and '1 more day: swipe or tap' say so. No change made.
- 2027-01-02 07:16 UTC DISTRIBUTION/W221: a guest and an organizer in a chat app's browser, 390 + 1000 (simulated, no clipboard, share or downloads; screenshots read):
  Leak: 'Download .ics' said nothing when no file came; the rest of the path works.
  Fix: each press shows 'No file? Use Google Calendar'. Guard: where.playwright.js.
- 2027-01-02 07:57 UTC PRODUCT: Overlap at 1366x650, 1024x768 and 1180x820 with touch, 1920x1080, 2560x1300 with reduced motion (simulated API; pictures of 1366, 1180 and 2560 read): form, share, guest in Seoul, pick, final card:
  No fault: nothing wider than the page, no script error, save bar and buttons in reach. No change made.
  Left, optional: at 1366x650 the day names of the hours grid scroll away in the lower rows.
- 2027-01-02 11:16 UTC GROWTH/W222: organizer in Auckland, guest in Honolulu, form to final card, 390 + 1000, then the hours grid at 360 to 430 with five guest sets (simulated API; screenshots read):
  Leak: the dates are right, but 'KOL We 10:30a' stuck out 7 px into the next day at 390: 60 of 85 labels for Los Angeles with India.
  Fix: long times are squeezed on every phone width, not only up to 380 px. Guard: gridlabels.playwright.js.
- 2027-01-02 12:00 UTC DISTRIBUTION/walk: the .ics file from the final card, organizer in Los Angeles and guest in Seoul, 390 + 1000, six polls (simulated API; one 390 screenshot read):
  Start, end, title, place, text and link right in 24 of 24 files: commas, semicolons, backslash, Korean + emoji, Arabic, a 4-hour meeting, the US change night.
  No fault, no change made. Not opened in Outlook, Apple Calendar or Google Calendar.
- 2027-01-02 12:58 UTC PRODUCT: organizer in Berlin, guests New York + Sydney, 7 days across two clock changes (28 March, 4 April), 390 + 1000 (simulated API; form at both widths, guest card at 390 and organizer card at 1000 read):
  119 grid cells, all guest times, chat text, Google link and .ics agree with the browser's own time zone data, also after 'Change the time'.
  No fault, no change made. Days that get no hours after the change are named above Create.
- 2027-01-02 15:57 UTC GROWTH/walk: a guest in Seoul whose device clock is 8 h or 2 days ahead, or 1 day behind, answer page and final card, 390 + 1000 (simulated API; one 390 and one 1000 screenshot read):
  Leak (left, optional): clock 2 days ahead = 'All times in this poll have passed', 8 h ahead = coming times hidden and 'This meeting is over'. The only clue is the small 'Fri 2:00 AM' under the city.
  No change: rare, and 13 bytes are left in /meet/. 1 day behind: nothing odd for times still to come.
- 2027-01-02 16:57 UTC DISTRIBUTION/walk: organizer in Kathmandu (+5:45) with a Chatham (+13:45) guest, and the reverse, 390 + 1000 (simulated API; 390 form and 1000 guest page read):
  Form to final card: all 30 guest times, the final time and the .ics start agree with the browser's own time zone data; no sideways overflow.
  No fault, no change made. 'Every 30 min', voting from the third city and the Google link not tried.
