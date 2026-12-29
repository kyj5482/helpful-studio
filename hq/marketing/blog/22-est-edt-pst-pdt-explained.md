---
title: "EST vs EDT, PST vs PDT: Which One to Write in a Meeting Invite"
slug: est-vs-edt-pst-vs-pdt
description: "What EST, EDT, CST, MST, PST and PDT mean, the UTC offsets and 2026-2027 switch dates, and why writing a city is safer than writing an abbreviation."
topic: meet
---
# EST vs EDT, PST vs PDT: Which One to Write in a Meeting Invite

**Short answer:** EST and PST are the *winter* (standard) times of the US Eastern and Pacific zones; EDT and PDT are the *summer* (daylight) versions, one hour later on the clock. If you are not sure which one is in effect on the meeting date, write "ET" or "PT", or better, the city: "9:00 AM Los Angeles".

## The abbreviations and their UTC offsets

| Zone | Winter | Offset | Summer | Offset |
|---|---|---|---|---|
| US Eastern | EST | UTC−5 | EDT | UTC−4 |
| US Central | CST | UTC−6 | CDT | UTC−5 |
| US Mountain | MST | UTC−7 | MDT | UTC−6 |
| US Pacific | PST | UTC−8 | PDT | UTC−7 |

The generic names ET, CT, MT and PT cover both halves of the year, so they are the safe choice for the US. Two exceptions: most of Arizona does not follow MT in summer, and western Canada is different (see below).

## When the US switches

Clocks go forward on the second Sunday of March and back on the first Sunday of November.

| Year | Spring forward (to EDT/PDT) | Fall back (to EST/PST) |
|---|---|---|
| 2026 | Sunday March 8 | Sunday November 1 |
| 2027 | Sunday March 14 | Sunday November 7 |

Europe switches on the last Sunday of March and October, so the New York to London gap is 4 hours for a few weeks instead of the usual 5. See the [daylight saving dates guide](../daylight-saving-dates-2026-2027/) for the exact weeks.

## Common mistakes

- **Writing EST in July.** New York is on EDT in summer. Most calendar apps will still convert correctly if you send an invite, but a plain-text time will mislead people.
- **Arizona and Hawaii do not change clocks.** Phoenix is MST all year, so in summer it matches Los Angeles (PDT), not Denver.
- **"PT" and "MT" no longer cover western Canada.** British Columbia, Alberta and Manitoba moved forward on March 8, 2026 and did not move back on November 1, 2026 (IANA tz database 2026e). Vancouver now stays on UTC−7 all year, so from November to March it is one hour ahead of Los Angeles ([Vancouver–Los Angeles overlap table](../../meet/time/vancouver-and-los-angeles/)), and an updated phone may label it "MST". As of December 2026, BC's new government is [taking another look at the end of clock changes](https://www.cp24.com/news/canada/2026/12/02/bc-reconsiders-skipping-time-change-but-alberta-has-no-plans-to-follow-suit/); no reversal has been decided. For a guest in Vancouver, Calgary or Winnipeg, name the city, not PT, MT or CT. The same shift hits Calgary and Winnipeg: from November to mid-March, Calgary is one hour ahead of Denver and Winnipeg is one hour ahead of Chicago (Winnipeg then matches New York and Toronto).
- **CST is not only US Central.** It also means China Standard Time and Cuba Standard Time (Cuba itself is staying on daylight time, UTC−4, until November 7, 2027). IST can mean India, Israel or Ireland.
- **Recurring meetings drift.** A weekly "9 AM PT" call stays at 9 AM for Los Angeles but moves by an hour for London or Berlin when only one side changes clocks.

## A safe format

"Thursday <!--until:2027-02-11-->Feb 11<!--/until--><!--span:2027-02-12:2027-06-10-->Jun 10<!--/span--><!--from:2027-06-11-->Dec 2<!--/from-->, 9:00 AM Los Angeles (5:00 PM London, <!--until:2027-02-11-->2:00 AM Seoul<!--/until--><!--span:2027-02-12:2027-06-10-->1:00 AM Seoul<!--/span--><!--from:2027-06-11-->2:00 AM Seoul<!--/from--> next day)". Weekday, date, city. More habits are in [time zone meeting etiquette](../time-zone-meeting-etiquette/).

## Skip the conversion

With an [Overlap poll](../../meet/) every guest sees the options in their own zone automatically, and the [world clock](../../meet/clock/) converts a specific date and time between cities. If the meeting repeats weekly, the [recurring-meeting DST check](../../meet/dst/) shows the dates when EST becomes EDT (and back) shift each attendee's local time. For two cities, the [city pair guides](../../meet/time/) show the overlap hours for winter and summer.

## FAQ

**Is it EST or EDT right now?** From the first Sunday of November to the second Sunday of March the US East Coast is on EST (UTC−5); the rest of the year it is on EDT (UTC−4).

**Should I write PST or PT?** Write PT if you mean "Pacific time, whichever applies". Write PST or PDT only when you are certain which one is in effect on that date.

**Why does my calendar show a different time than the invite text?** Calendars convert using the city's rules for that exact date, while a typed abbreviation may be wrong for that date. Trust the calendar entry.

**Which US states do not observe daylight saving?** Arizona (except the Navajo Nation) and Hawaii stay on standard time all year, as do US territories such as Puerto Rico.

**Is Phoenix on Mountain or Pacific time?** Phoenix (and most of Arizona) stays on MST, UTC−7, all year. From November to mid-March it shows the same clock time as Denver; from mid-March to early November it shows the same time as Los Angeles. The Navajo Nation in northeast Arizona does switch clocks with Denver, while the Hopi Reservation inside it does not. Since November 2026 Phoenix also matches Vancouver and Whitehorse all year (all three keep UTC−7, tz database 2026e). In an invite, write "Phoenix" or "Arizona time", not MT or PT.

**How far behind is Hawaii?** Honolulu stays on HST, UTC−10, all year. That makes it 2 hours behind Los Angeles and 5 hours behind New York from November to mid-March, and 3 hours behind Los Angeles and 6 hours behind New York from mid-March to early November (next switch: March 14, 2027). A 9 AM Honolulu call is 11 AM in Los Angeles in winter but noon in summer.

**Is Vancouver on PST or PDT?** Neither label fits any more. Since November 2026 British Columbia keeps UTC−7 all year (tz database 2026e), the same clock time as Los Angeles in summer but one hour ahead of it in winter. As of December 2026, BC's new government is taking another look at the end of clock changes; no reversal has been decided. Write "9:00 AM Vancouver" and let the calendar convert; if a device still shows Vancouver on PST, update its operating system.

**Is Mexico City on Central time?** Only in winter. Mexico ended daylight saving in October 2022, so Mexico City (and most of Mexico) stays on UTC−6 all year: from November to mid-March it matches Chicago, and from mid-March to early November it is one hour behind Chicago (the same clock as Denver). Cancún stays on UTC−5 all year. Border cities such as Tijuana, Ciudad Juárez and Matamoros still switch on the US dates. For a poll with Mexico City guests, write the city, not "CT" (see [Mexico City and London](../../meet/time/mexico-city-and-london/) for how the gap to Europe shifts by season).

**Is Calgary on the same time as Denver?** Only from mid-March to early November. Since November 2026 Alberta keeps UTC−6 all year (tz database 2026e), while Denver drops back to MST (UTC−7). So Calgary is one hour ahead of Denver from November 1, 2026 to March 14, 2027 and again from November 7, 2027; between March 14 and November 7, 2027 they show the same clock time.

**Is Winnipeg on the same time as Chicago?** Only in summer. Manitoba keeps UTC−5 all year since November 2026, so in winter (November 1, 2026 to March 14, 2027) Winnipeg is one hour ahead of Chicago and on the same clock time as New York and Toronto. From March 14 to November 7, 2027 Winnipeg matches Chicago again and is one hour behind New York. A weekly call between the US and Winnipeg, Calgary or Vancouver therefore moves by an hour for one side on those dates: [check yours](../../meet/dst/).

**Does northwestern Ontario still change its clocks?** Not west of 90° W. Ontario Regulation 333/26 keeps that part of the province (Kenora, Dryden, Sioux Lookout, Fort Frances) on UTC−5 all year from November 1, 2026, in step with Manitoba. Thunder Bay and the rest of Ontario still switch with Toronto. So Kenora shows the same clock time as Thunder Bay and Toronto in winter, and is one hour behind them from March 14 to November 7, 2027 (tz database 2026f notes). Kenora also matches Winnipeg all year, so pick Winnipeg if your calendar does not list it.

**Do Saskatchewan and Yukon change their clocks?** No. Saskatchewan (Regina, Saskatoon) has stayed on UTC−6 all year for decades, and Yukon (Whitehorse) has stayed on UTC−7 all year since 2020. Since November 2026 that means Regina shows the same clock time as Calgary and Edmonton all year, and Whitehorse the same as Vancouver all year (tz database 2026e). Compared with the US, Regina matches Chicago in winter and Denver in summer; Whitehorse matches Denver in winter and Los Angeles in summer. In a poll, pick the city rather than typing "CST" or "MST".

**Do the Northwest Territories and Nunavut change their clocks?** The Northwest Territories no longer do: Yellowknife and Inuvik kept UTC−6 when the rest of North America fell back on November 1, 2026, and stay there all year (tz database 2026e), so they show the same clock time as Calgary and Edmonton. Almost all of Nunavut still switches (Coral Harbour stays on UTC−5 all year), and its three regions follow different neighbours: Iqaluit keeps Toronto time (UTC−5 in winter, UTC−4 in summer), Rankin Inlet keeps Chicago time (UTC−6 / UTC−5) and Cambridge Bay keeps Denver time (UTC−7 / UTC−6), changing on the US dates (March 14 and November 7, 2027). So in winter Yellowknife is one hour ahead of Cambridge Bay, even though both are in the same Arctic time band on most maps.
