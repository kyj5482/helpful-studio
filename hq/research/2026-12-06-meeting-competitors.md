# Group meeting-scheduling poll tools: competitor comparison

Researched 2026-12-06 via web search (standard mode). Many facts come from third-party sites or a competitor's own blog, and Doodle's own pages conflict with each other. Anything I could not confirm is marked **unverified**. Check each vendor's live pricing page before quoting externally.

## Comparison table

| Tool | Invitee signup needed? | Time zones | Ads / paywall limits | Privacy notes | Email voting | Pricing (as found) |
|---|---|---|---|---|---|---|
| **When2meet** | No. Participants open the link, enter a name and mark availability (third-party sources). | Third-party sources disagree. One says zone selection exists for specific dates but recurring day-of-week events assume one zone. Another says the grid adjusts to local time, and that picking the wrong zone can create a duplicate participant entry. Official FAQ not checked: **unverified**. | Ads: **unverified**. No finalize step and no calendar invite, so the organizer announces the winning time. | No email or password collected (third-party). Official privacy policy: **unverified**. | Not found: **unverified**. | Free per third-party sources. Paid tiers: **unverified**. |
| **Doodle** | **Unverified** for voting. Sources checked did not say. | Doodle has a help article on time zones (https://help.doodle.com/en/articles/7793783-how-does-doodle-manage-time-zones). I did not read it, so the behavior is **unverified**. | Free plan shows ads to the organizer and to participants without a paid account. Free plan lists 1 group poll (Doodle's blog says "unlimited", so Doodle's own pages conflict), 10 time slots per poll (an older FAQ says 20), 1 booking page, 1 one-to-one, 20 sign-up sheet sessions. No reminders or deadlines on free. | **Unverified.** | **Unverified.** | Free. Pro $11 per seat per month billed yearly, about $15 billed monthly (per Rallly's blog quoting Doodle pages). Other sites quote different figures, including $6.95 on Capterra. |
| **LettuceMeet** | Appears optional. Link responses work without an account (secondary sources). Google sign-in is optional and shows your calendar events while you add availability. | Secondary source says it detects each participant's zone and converts the grid. | Free per secondary sources. Ads and caps: **unverified**. Does not book the meeting or send invites. | **Unverified.** Google sign-in reads calendar events to display them. | Not found: **unverified**. | Free per secondary sources (**unverified** against official site). |
| **Rallly** | No. Creating a poll needs no login. The pricing page does not say directly whether voters need an account. Rallly's blog says participants vote with just the link. | **Unverified** (not found in sources read). | No ads (Rallly's blog). Free Hobby plan: 3 open polls at a time, polls kept 30 days after the final date, unlimited participants. Blog says 1 open poll without an account and up to 100 options per poll. Hobby lacks email invites, branding, advanced settings, API. | Open source, self-hostable with Docker. Pro can hide participant names and votes. Pro email invites track who opened and responded via personal links. Self-hosting is free for personal use, and multi-user setups need a paid license key (official support docs). | Pro only (email invites). | Hobby free ("not a trial"). Pro $6 per seat per month billed yearly, described as an early adopter rate that will rise. |
| **Calendly Meeting Polls** | No. Anyone with the poll link can vote without a Calendly account (search summary of Calendly pages). | **Unverified** for polls specifically. Calendly has a time zones help page. | Polls are on all plans including free, unlimited on free. Caps of 40 time slots and 40 participants. Slots can't be added after publishing. No workflows or rescheduling. Free plan connects 1 calendar, and paid plans connect up to 6. | **Unverified.** | **Unverified** (polls are shared by link). | Free. A pricing page snippet lists Standard $10 and Teams $16 (billing basis **unverified**). Enterprise is custom. |
| **Cal.com** | No native group poll or voting feature found. Cal.com has team event types where all members must be free (collective availability), which is not invitee voting. | n/a | n/a | Open-source scheduling infrastructure (2026 review). | n/a | Not researched: **unverified**. |
| **Microsoft FindTime / Scheduling Poll** | No for voters. Only the organizer needs the add-in and a Microsoft 365 account. Invites can go to any address (Gmail, Yahoo and others). The organizer can require authentication before voting. | **Unverified.** | Add-in installs only on Microsoft 365 Apps for business or enterprise with Exchange Online. Microsoft says FindTime will be replaced by the native Scheduling Poll in Outlook. | Voters not on the org tenant verify via a secure web link, with manual email verification if their account can't be matched. See the Microsoft privacy page. | Yes. Invites are emailed and voting happens through a link. | Included with the eligible Microsoft 365 plan. Standalone price: **unverified**. |
| **Google Calendar Find a time** | Not a poll. "Find a time" compares calendars for up to 50 guests, and only guests who shared their calendars with you appear. Guests without a Google account can book appointment schedules. | **Unverified.** | Gemini time suggestions need an eligible Workspace plan. Appointment schedules have premium features (multi-calendar checks, payments, email verification) needing an eligible Workspace or Google One subscription. | **Unverified.** | n/a (no voting). | Free for basic use. Premium features are in Workspace or Google One tiers (prices **unverified**). |

## Gaps Overlap can win on

These are inferences from the table above, not claims found in sources.

- **Free tools stop at "find the time".** When2meet and LettuceMeet don't send invites or book the meeting (per sources). Closing the loop (finalize, calendar invite, reminders) is open ground against them. FindTime does this but only for Microsoft 365 organizers.
- **Doodle's free tier is tight and ad-supported.** 10 slots, 1 group poll (per Doodle's help centre) and ads shown to organizers and participants. A no-ads free tier with generous options is a clear contrast.
- **Voting by email without an account is mostly paid or org-locked.** Rallly gates email invites behind Pro, and FindTime needs an organizer on Microsoft 365. Email invite plus no-signup voting on the free tier would be differentiated.
- **Time zone handling is unclear or fragile.** When2meet reportedly gets recurring events wrong across zones and can create duplicate entries. Showing each voter their own zone clearly is a possible edge. Doodle, Rallly and Calendly behavior is unverified, so check them before claiming this.
- **Privacy controls sit behind paywalls.** Rallly hides names and votes only on Pro. Anonymous or hidden voting on the free tier is a possible edge.
- **Calendar integrations are limited.** Google's Find a time requires guests to share calendars. Calendly's free plan has one calendar connection. A lightweight option that works across providers is an opening.
- **Cal.com has no poll.** It is team-availability booking infrastructure, so it is not a direct competitor for voting polls.

## Sources

- Rallly, "Is Doodle still free?": https://rallly.co/blog/is-doodle-still-free (competitor's own blog, October 2026)
- Rallly pricing: https://rallly.co/pricing
- Rallly self-hosting license docs: https://support.rallly.co/self-hosting/licensing
- Doodle pricing (via Capterra): https://capterra.com/p/142620/Doodle/pricing/
- Doodle time zones help article (not read): https://help.doodle.com/en/articles/7793783-how-does-doodle-manage-time-zones
- Doodle pricing, Koalendar: https://koalendar.com/blog/doodle-pricing
- When2meet, Toolradar: https://www.toolradar.com/tools/when2meet
- When2meet how-to, Carly: https://www.usecarly.com/blog/how-to-use-when2meet/
- When2meet, nologin-tools: https://nologin-tools.pages.dev/blog/when2meet-com
- LettuceMeet, Toolradar: https://www.toolradar.com/tools/lettucemeet
- LettuceMeet, Gappsy: https://gappsy.com/tools/lettucemeet/
- Calendly Meeting Polls help center: https://calendly.com/help/meeting-polls-overview
- Calendly Meeting Polls page: https://calendly.com/scheduling/meeting-polls
- Calendly pricing: https://calendly.com/pricing
- Calendly time zones help: https://calendly.com/help/time-zones-overview
- Cal.com on When2meet alternatives: https://cal.com/pt-BR/blog/when2meet-alternatives
- FindTime, Montana State: https://www.montana.edu/office365/findtime.html
- FindTime, UW-Madison KB: https://kb.wisc.edu/161970
- FindTime install, Microsoft Support: https://support.office.com/article/Install-FindTime-2501ff38-0a47-4dc5-999f-bcca329f0f63
- FindTime privacy, Microsoft Support: https://support.microsoft.com/en-us/topic/privacy-and-personal-data-protection-in-findtime-7dbbeb41-245c-4573-97ea-50fcb8610cde
- Google Calendar, find times to meet: https://support.google.com/calendar/answer/6294878
- Google Calendar, appointment schedules: https://support.google.com/calendar/answer/10729749
