# NEEDS — continuous user-need discovery (founder directive #21, 12-13 15:40 PST)
Founder: "DAU 목표는 하나의 서비스가 아니라 묶음으로 달성. 사용자들이 원하는 것을 지속 발굴·체크하며 니즈를 더 파고들어라."
→ 10,000 DAU = a BUNDLE of small, genuinely helpful, privacy-first tools around one audience (people coordinating across time zones / remote & international work), not Overlap alone.
Owner: PLANNER fires (add ≥1 evidence row per full review); every other fire may append a row when it sees evidence. Never invent demand: each row needs a source.

## How we discover (all $0, no tracking of individuals)
1. Search-demand probes: WebSearch the job phrase; note who ranks and whether answers are thin/ad-heavy.
2. Public complaint mining: feature-request threads / forums (Zoom community, Reddit, HN) — read only, never post.
3. Our own D1 counts: views per page/ref, E4 funnel steps, clock vs meet usage (meet-views.csv).
4. Founder's own needs (FOUNDER.md #15, #17 came from real use).
5. Feedback page (/feedback/) — currently needs a GitHub account (high friction) → candidate: anonymous one-line "what else would help?" box (planner to decide; abuse limits + no PII).

## Need backlog (status: SEEN = evidence only · TEST = cheap experiment running · BUILT · DROP)
| # | Need (job-to-be-done) | Evidence (source, date) | Existing asset | Status / next check |
|---|---|---|---|---|
| N1 | Pick a meeting time where nobody is asleep, before sending | Zoom community requests per-participant time zones; SERP search summary says no poll shows who'd be asleep (search-check 12-13) | /meet/ | BUILT; 0 search visibility (30 days) |
| N2 | "What time is it there now?" for several cities at once | Founder #15 (12-08); clock got 1 view 12-12 | /meet/clock/ | BUILT; watch clock views |
| N3 | Convert one specific date/time to other zones | Founder #17 (12-09); pair SERPs owned by timeanddate/universaltimedate | clock converter + 166 pair pages | BUILT; pair prune review 12-19 |
| N4 | Know when DST shifts the meeting | DST guides exist; recurring "EST vs EDT" queries | DST guides | SEEN; candidate tool: "DST alert for my recurring meeting" (planner) |
| N5 | Share my working hours with others in their time | Search probe 12-14 00:55 UTC 'share my working hours in other people's time zones link': demand is real but crowded — TimePeek (PH, no-login share link), Working Hours (PH), When They Work (PH), Koalendar + Laxis planners (link holds cities+hours), Google Calendar working hours | /meet/clock/ share link (cities only, no hours) | SEEN, crowded → planner: only worth it as a cheap add-on to clock (#hours= in share link), not a new product |
| N6 | See my teammates' local time / who is awake now (a "team clock" with names, not just cities) | Probe 12-14 01:55 UTC (distribution fire) 'remote team different time zones biggest pain tool': top pain = scheduling across zones + few overlapping hours (Product Hunt discussions 'Tools for overcoming time zone differences in remote teams', ClickUp, WWR); named tools: Every Time Zone, World Time Buddy, Teleport Sundial (team map), Time Zone Ninja; indie 'Toki' (PH) built a free team-time tool and asks if it's a real pain → crowded at the free end; no Reddit thread surfaced | /meet/clock/ (cities, share link) | SEEN → planner: cheapest test = optional person label per clock city ("Mina · Seoul") kept in the share link; same audience as /meet/ = bundle fit |
