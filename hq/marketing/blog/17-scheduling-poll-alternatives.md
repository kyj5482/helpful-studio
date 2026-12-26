---
title: "When2meet and Doodle Alternatives for Different Time Zones (2026 Comparison)"
slug: when2meet-doodle-alternatives
description: "Which group polls show every voter their own local time? 11 tools compared on time zones, accounts, ads and price, checked in December 2026."
head: "When2meet and Doodle Alternatives for Different Time Zones"
topic: meet
---
# When2meet and Doodle Alternatives for Different Time Zones

**Short answer:** For a group spread across time zones, the question that matters is not "which poll is prettiest" but **does every voter see the options in their own local time, on their own calendar date?** When2meet does this only in its *Specific Dates* mode. Doodle, Rallly, Morgen, Calendly and SavvyCal meeting polls and Overlap convert automatically. If you also want no account for anyone and no ads, [Overlap](../../meet/?ref=guide), Morgen's free scheduling poll and Rallly (open source, 3 open polls on its free plan) are the ones to try first. Below: a comparison checked against each tool's own help pages in December 2026, then four mistakes that break cross-time-zone polls no matter which tool you use.

## 1. Comparison: time zones, accounts, cost

Checked on 11 December 2026 (SavvyCal, Zoom and meetergo on 13 December) from each tool's help pages, pricing page or page source. The account and plan facts for Doodle, Rallly, Morgen, meetergo, Calendly, SavvyCal, Zoom and Outlook were read again on 26 December, as was When2meet's page source. Plans change, so check the tool's own site before you rely on a limit.

| Tool | Each voter sees own zone? | Accounts, free plan, ads |
|---|---|---|
| When2meet | Only in "Specific Dates" mode | No accounts; free; Google Ads tag in page |
| Doodle | Yes (account or browser setting) | Organizer account; free plan has one group poll; ads unless Pro; voters no account |
| Rallly | Yes; voter can switch | No accounts; 3 open polls free; open source |
| Crab Fit | Yes; one click to event zone | No accounts; free (donations); open source |
| Morgen scheduling poll | Yes; voter can switch | No accounts; free, no poll limit, no ads; up to 200 people per poll; answers close after 90 days unless you set a deadline |
| meetergo meeting poll | Not documented | No accounts; free, no participant cap, no ads; no-account polls expire after 90 days of inactivity |
| Calendly polls | Yes | Organizer account; all plans; 40 slots, 40 people |
| SavvyCal polls | Yes | Organizer free account; voters no account (give name + email); free, no poll or voter limit, no ads |
| Zoom Scheduler poll | Not documented | Organizer Zoom account (free Scheduler Basic); voters no account |
| Outlook poll | Not documented | Organizer Microsoft 365 business or enterprise plan; people outside the company vote through a web link; 15 time options |
| [Overlap](../../meet/?ref=guide) | Yes; voter can switch | No accounts; free, no poll limit; no ads |

A converter such as World Time Buddy is not a poll: it shows several zones side by side but collects no votes. It is useful to plan the options, not to collect answers. Our own [world clock](../../meet/clock/) does the same job without sign-in.

## 2. Mistake 1: a "days of the week" poll across time zones

A poll with columns like "Monday, Tuesday" instead of real dates cannot convert correctly, for two reasons.

- **Tuesday is not the same day everywhere.** Tuesday 12 January 2027 at 5 PM in Los Angeles is **Wednesday** 13 January at 10 AM in Seoul and noon in Sydney. Tuesday 9 AM in Seoul is **Monday** 4 PM in Los Angeles. A weekday-only column puts these slots in the wrong column for half the group.
- **The offset depends on the date.** Without a date the tool cannot know whether daylight saving applies.

When2meet says this itself: in "Days of the Week" mode the time-zone menu disappears and the page states that all participants are expected to be in a single time zone. For a cross-zone group, always use specific dates.

## 3. Mistake 2: a poll that spans a daylight-saving change

The US moves its clocks on 14 March 2027, the UK and EU on 28 March, and Korea not at all. Here is the same option, **8 AM in New York**, on three Tuesdays (computed with the IANA time zone rules):

| Date (2027) | New York | London | Seoul | Los Angeles |
|---|---|---|---|---|
| Tue 9 Mar | 8:00 | 13:00 | 22:00 | 5:00 |
| Tue 16 Mar | 8:00 | **12:00** | **21:00** | 5:00 |
| Tue 30 Mar | 8:00 | 13:00 | 21:00 | 5:00 |

A poll that converts per date shows London voters 1 PM, then noon, then 1 PM again, which is correct. A poll built from one fixed offset cannot be right for all three weeks: with the 9 March offset, London's hour is wrong on 16 March and Seoul's is wrong on both later dates. If your options cross mid-March, late March, late October or early November, open the poll as a guest in another zone and check one option before you send it. More in [US–Europe daylight saving gap weeks](../us-europe-daylight-saving-gap-weeks/) and [DST dates for 2026 and 2027](../daylight-saving-dates-2026-2027/).

## 4. Mistake 3: offering only your own office hours

If you list 9 AM to 5 PM in your zone, a guest eight or more hours away sees nothing but late nights and early mornings, and either declines or votes "if needed" for everything. Start from the guests: check where their working day overlaps yours, then offer only those hours, even if some are early or late for you. Overlap asks **who you are meeting first** for this reason and shades the hours that are night for your guests before you pick. For specific city pairs, the [city pair pages](../../meet/time/) list the overlap for both seasons.

## 5. Mistake 4: trusting the detected time zone blindly

Every tool that converts automatically has to guess the voter's zone, usually from the browser (Doodle may also use account settings). A VPN, a laptop still set to its home zone after a trip, or a stale account setting gives a voter the wrong times. Doodle's own advice is to check account or browser settings. In practice:

- Name the zone in the poll title or invite when it matters ("times shown in your local zone").
- Pick a tool where the voter can see and change the zone. Rallly, Crab Fit and Overlap show it on the voting page.
- For an **in-person** event, everyone should see the venue's local time instead. Rallly has an organizer switch for this; in Overlap, voters can set "Times shown in" to the venue's city.

## 6. Which one to choose

- **Recurring team rituals inside one company on Microsoft 365:** Outlook's built-in scheduling poll keeps it all in the calendar you already use.
- **You already pay for Calendly or Doodle:** use their polls; both convert per voter.
- **Open source or self-hosting matters:** Rallly (AGPL) or Crab Fit (GPL).
- **One-off call with people at other companies, nobody wants an account, guests on phones:** [Overlap](../../meet/?ref=guide). You add guest cities first, see which of your hours are daytime for them, pick days and hours (under two minutes in our own timed test), and share one link or per-guest "Works for me" email links that answer in one tap. Once you pick the final time, everyone gets their local time plus a calendar file.

## FAQ

**Does When2meet handle different time zones?** Yes, but only for events created with "Specific Dates". In "Days of the Week" mode the time-zone menu is hidden and When2meet expects everyone to be in one zone.

**Does Doodle show times in each participant's time zone?** Yes. According to Doodle's help center, each participant sees the options in their own zone, taken from account or browser settings, regardless of the organizer's zone.

**What is a free Doodle alternative without ads or sign-up?** Rallly, Crab Fit, Morgen's scheduling poll, meetergo's meeting poll and Overlap all let guests vote without an account when we checked in December 2026. Morgen, meetergo and Overlap also need no account or email from the organizer (meetergo's page does not say whether voters see options in their own time zone); Overlap additionally shades your own hour grid with each guest's local time before you send the poll.

**What is the best free meeting poll for an international team?** It depends on who has accounts. If everyone already uses Zoom or SavvyCal, their free polls work and voters need no account (SavvyCal states that every voter sees their own time zone; Zoom's poll page does not say). If the guests are at other companies and nobody wants to sign up, use a poll where neither side needs an account: Morgen, Rallly or [Overlap](../../meet/?ref=guide). In every case, offer real dates, not weekdays, and check one option from the farthest guest's zone before you send.

**Why does my poll show the wrong time for someone in another country?** Usually the poll used weekdays instead of dates, the options span a daylight-saving change, or the voter's device is set to the wrong zone. Check one option from that voter's zone before sending.

**How long does Overlap keep a poll?** Polls are deleted 30 days after the last activity. Overlap stores the title, meeting length, time options and final time, the names and votes people type, the time zones of the organizer and each voter, and one general word for how the organizer found it (such as search or reddit). It stores no emails and no IP addresses. The privacy page lists every field.
