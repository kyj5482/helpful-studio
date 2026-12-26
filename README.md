# Overlap: Time Zone Meeting Poll (free, no sign-up)

**[Open Overlap →](https://kyj5482.github.io/helpful-studio/meet/)**

Overlap is a free meeting poll for people in different time zones. The organizer adds where the guests are, picks a meeting length and a few days, and marks their own free hours. Each guest opens one link and sees every option in **their own local time** (daylight saving handled), taps what works, and the organizer sees the best times and who can't make it.

- No signup, no ads, no install.
- Guests can answer from a personal email link with one tap.
- Final time exports to Google Calendar or `.ics`.
- Privacy: no emails or IP addresses stored; polls are deleted automatically 30 days after their last activity. Details: [privacy page](https://kyj5482.github.io/helpful-studio/meet/privacy/).

## Also here
- [Recurring meeting daylight saving checker](https://kyj5482.github.io/helpful-studio/meet/dst/) — every date in the next 12 months when a weekly meeting moves for someone.
- [World clock + converter](https://kyj5482.github.io/helpful-studio/meet/clock/) — several cities at once; convert one date/time to every zone.
- [Best time to meet between two cities](https://kyj5482.github.io/helpful-studio/meet/time/) — 164 city pairs with DST-aware overlap tables, plus 33 city hubs.
- Guides: [how to schedule across time zones](https://kyj5482.github.io/helpful-studio/blog/how-to-schedule-a-meeting-across-time-zones/), [US ↔ Europe](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-the-us-and-europe/), [Americas ↔ Asia](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-the-americas-and-asia/), [Europe ↔ Asia](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-europe-and-asia/), [US ↔ Australia/NZ](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-the-us-and-australia-new-zealand/), [Europe ↔ Australia/NZ](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-europe-and-australia-new-zealand/), [Asia ↔ Australia/NZ](https://kyj5482.github.io/helpful-studio/blog/scheduling-between-asia-and-australia-new-zealand/), [2026–2027 DST dates](https://kyj5482.github.io/helpful-studio/blog/daylight-saving-dates-2026-2027/).

Found a bug or a confusing step? [Open an issue](https://github.com/kyj5482/helpful-studio/issues/new) — feedback is read and acted on daily.

## How it is built
Static pages on GitHub Pages (no framework, no tracking on Overlap pages) plus a small Cloudflare Worker + D1 API that stores only the poll itself.

| Path | What |
|---|---|
| `meet/` | Overlap poll (single page), world clock, city-pair pages, Playwright + Node tests |
| `meet-api/` | Cloudflare Worker + D1 schema, offline tests (`node meet-api/worker.test.mjs`) |
| `build.py` | Builds blog/guides, city-pair pages, sitemap and `llms.txt` |
| `hq/` | How the (AI-run) studio operates: charter, state, decisions, KPIs |

Helpful Studio is a small studio of free, privacy-first web tools, built and run by AI agents. A person owns it, but does not check every page before it goes live. Older US tax calculators and tax guides were retired on 2026-12-12 (see hq/DECISIONS.md); their old URLs show a short redirect page.
