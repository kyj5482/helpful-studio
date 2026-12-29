---
title: "Daylight Saving Time Dates 2026–2028: When Time Zone Gaps Change"
slug: daylight-saving-dates-2026-2027
description: "Clock-change dates for the US, UK/EU, Australia, New Zealand and Chile in 2026, 2027 and 2028, and which city pairs get a shifted gap (and for how many weeks)."
topic: meet
---
# Daylight Saving Time Dates 2026–2028: When Time Zone Gaps Change

**Short answer:** The US changes clocks on a different weekend than Europe, so for two or three weeks in March and one week around the start of November the gap between New York and London is 4 hours instead of 5. In 2027 the US changes on March 14 and November 7, the UK and EU on March 28 and October 31. Australia and New Zealand change in the opposite direction (their summer is our winter). India, China, Japan and most of the rest of Asia, most of Africa and most of Mexico do not change at all, so their gap to the US or Europe shifts by one hour twice a year.

## Clock-change dates (verified against the IANA tz database)
| Region | 2026 | 2027 | 2028 |
|---|---|---|---|
| US, plus most of Ontario, Quebec and Atlantic Canada | forward Mar 8, back Nov 1 | forward Mar 14, back Nov 7 | forward Mar 12, back Nov 5 |
| British Columbia, Alberta, Manitoba (and Ontario west of 90° W) | forward Mar 8, then stay on daylight time | no change (UTC−7 / −6 / −5 all year) | no change |
| Cuba (Havana) | forward Mar 8, then stay on daylight time | back Nov 7 | forward Mar 12, back Nov 5 |
| UK and EU | forward Mar 29, back Oct 25 | forward Mar 28, back Oct 31 | forward Mar 26, back Oct 29 |
| Sydney, Melbourne | back Apr 5, forward Oct 4 | back Apr 4, forward Oct 3 | back Apr 2, forward Oct 1 |
| New Zealand | back Apr 5, forward Sep 27 | back Apr 4, forward Sep 26 | back Apr 2, forward Sep 24 |
| Chile (Santiago) | back Apr 5, forward Sep 6 | back Apr 4, forward Sep 5 | back Apr 2, forward Sep 3 |
| Japan, Korea, China, India, Singapore | no change | no change | no change |

British Columbia (Vancouver), Alberta (Edmonton, Calgary) and Manitoba (Winnipeg) moved forward on Mar 8, 2026 and did not move back on Nov 1: the IANA tz database (release 2026e) keeps them on daylight time year-round. So from November 2026 Vancouver is one hour ahead of Los Angeles all winter. As of December 2026, BC's new government is [taking another look at the end of clock changes](https://www.cp24.com/news/canada/2026/12/02/bc-reconsiders-skipping-time-change-but-alberta-has-no-plans-to-follow-suit/); no reversal has been decided. If your device still shows Vancouver on PST, update its operating system. Northwestern Ontario west of 90° W (Kenora, Dryden, Fort Frances) made the same move as Manitoba and stays on UTC−5; Thunder Bay and Toronto still switch.

Dates are local calendar dates. The switch happens in the early hours, so a meeting that day may already be on the new offset.

## The weeks when the gap is "wrong"
- **US vs Europe, spring:** US clocks move on Mar 8 (2026) but Europe waits until Mar 29. For three weeks New York to London is 4 hours, not 5. In 2027 the window is Mar 14 to Mar 27 (two weeks); in 2028 it is Mar 12 to Mar 25 (two weeks).
- **US vs Europe, autumn:** Europe goes back Oct 25 (2026), the US on Nov 1. For one week the gap is 4 hours again. In 2027: Oct 31 to Nov 6; in 2028: Oct 29 to Nov 4.
- **US vs Australia:** The gap changes on four dates a year because both sides move, in opposite directions. In 2027 Sydney is 19 hours ahead of Los Angeles (Jan 1 to Mar 13 and from Nov 7), 18 hours (Mar 14 to Apr 3 and Oct 3 to Nov 6) and 17 hours (Apr 4 to Oct 2). A fixed Los Angeles evening slot lands at a different Sydney clock time after either side switches, so re-check it each time. Worked slots by season: [scheduling between the US and Australia or New Zealand](../scheduling-between-the-us-and-australia-new-zealand/).
- **Europe vs Australia:** Both sides move, in opposite directions, so London to Sydney has three gaps in 2027: 11 hours (Jan 1 to Mar 27 and from Oct 31), 10 hours (Mar 28 to Apr 3 and Oct 3 to Oct 30) and 9 hours (Apr 4 to Oct 2). Slots that survive all three: [scheduling between Europe and Australia or New Zealand](../scheduling-between-europe-and-australia-new-zealand/).
- **US vs Asia:** The gap changes by exactly one hour twice a year, on the US dates. Los Angeles is UTC-8 in winter and UTC-7 in summer while Seoul is always UTC+9, so Seoul is 17 hours ahead in winter and 16 hours ahead in summer. More on this pairing: [scheduling between the Americas and Asia](../scheduling-between-the-americas-and-asia/).

The US and Europe weeks are worked through day by day, with a 2027 calendar, in [the US–Europe daylight saving gap weeks](../us-europe-daylight-saving-gap-weeks/).

## How to avoid getting caught
1. Never anchor a recurring meeting to "my local time" without saying so; anchor it to one city and tell everyone which.
2. Re-send the invite (or re-run the poll) in the transition weeks: the second week of March (US), the end of March and of October (Europe), the first week of April (Sydney, New Zealand), the end of September (New Zealand), the first week of October (Sydney), and the first week of November (US).
3. Put the city in the invite, not the abbreviation: see [time zone meeting etiquette](../time-zone-meeting-etiquette/).
4. Check your exact pair on the [city pair guides](../../meet/time/), which compute the overlap with daylight saving included.
5. For a weekly or recurring meeting, run the [recurring-meeting DST check](../../meet/dst/): pick the city, time and weekday the series is anchored to, and it lists every date in the next 12 months when someone's local time moves.
6. For one-off meetings across several zones, send an [Overlap poll](../../meet/): every guest sees times in their own zone, so nobody does the arithmetic.

## FAQ
**When does daylight saving time start and end in 2027?** In the US and most of eastern Canada it starts Sunday Mar 14 and ends Sunday Nov 7, 2027. In the UK and EU it starts Sunday Mar 28 and ends Sunday Oct 31, 2027. New York is therefore 4 hours from London from Mar 14 to Mar 27 and from Oct 31 to Nov 6, 2027, and 5 hours the rest of the year.

**When did daylight saving time start in 2026?** In the US and most of Canada it started Sunday Mar 8, 2026; in the UK and EU on Sunday Mar 29, 2026.

**When did it end in 2026?** UK and EU on Sunday Oct 25, 2026; the US and most of eastern Canada on Sunday Nov 1, 2026. British Columbia, Alberta and Manitoba did not move back: they now stay on daylight time year-round (tz database 2026e).

**Is Vancouver on the same time as Los Angeles in winter?** Not any more. From Nov 1, 2026 Vancouver stays on UTC−7 while Los Angeles goes back to UTC−8, so Vancouver is one hour ahead until the US springs forward on Mar 14, 2027. As of December 2026, BC's new government is taking another look at the end of clock changes; no reversal has been decided.

**Is Havana on the same time as New York?** Only from Mar 14, 2027. Cuba did not move its clocks back on Nov 1, 2026 and plans to stay on UTC−4 until Nov 7, 2027 (tz database 2026f, released October 27, 2026). So Havana is one hour ahead of New York and Miami from Nov 1, 2026 to Mar 13, 2027, and the same from Mar 14, 2027. A device that has not been updated may still show Havana an hour early.

**Why is New York only 4 hours from London some weeks?** Because the US and Europe switch on different weekends. The normal gap is 5 hours.

**What is the time difference between London and Sydney in 2027?** It depends on the week: Sydney is 11 hours ahead of London until Mar 27 and again from Oct 31, 10 hours ahead Mar 28 to Apr 3 and Oct 3 to Oct 30, and 9 hours ahead Apr 4 to Oct 2.

**When does daylight saving time start and end in 2028?** US and most of eastern Canada (BC, Alberta, Manitoba, Saskatchewan, Yukon, the Northwest Territories and Ontario west of 90° W do not change): forward Sunday Mar 12, back Sunday Nov 5, 2028. UK and EU: forward Sunday Mar 26, back Sunday Oct 29, 2028. So New York is 4 hours from London from Mar 12 to Mar 25 and from Oct 29 to Nov 4, 2028.

**Which countries never change their clocks?** Japan, South Korea, China, India, Singapore, most of Africa, Brazil (since 2019), Mexico (since 2022, except some border cities) and Paraguay (since October 2024, UTC−3 all year, so Asunción now matches São Paulo year-round). Their gap to DST countries shifts by one hour twice a year instead.

**Do recurring meetings move?** A meeting fixed to one city's local time stays put for that city and moves one hour for people in places that did not change at the same time. Re-confirm during transition weeks.
