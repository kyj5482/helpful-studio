# 검색 노출·경쟁 점검 (distribution fire 기록; 매주 1회 갱신)

## 2026-12-11 07:55 AM PT (15:55 UTC) — 웹 검색 3회 (에이전트 WebSearch, 일반 검색)
| 검색어 | 우리 페이지 노출 | 상위 경쟁 |
|---|---|---|
| "kyj5482.github.io" helpful-studio meet overlap | 없음 (색인 흔적 0) | phoca.cz, timelykit, koalendar, toolpick, timeanddate 등 *.pages.dev 도구 다수 |
| best time to meet between Los Angeles and Seoul | 없음 | universaltimedate.com, alltimezone.com (도시쌍 수백 개), worldtimeserver, cal.com |
| when2meet alternative different time zones no signup | 없음 | AlternativeTo 목록(TimeSyncer, EZ Timezones, Meetingslotfinder, myMeetingTime, World Time Buddy), Rallly, Meetor, 블로그 비교글 |

## 해석
- 사이트 ~250페이지가 아직 검색에 안 보임 (Search Console 사이트맵 제출은 12-06 완료, IndexNow 핑도 매 배포). 새 github.io 하위 경로는 색인이 몇 주 걸리는 게 보통 → 기다리되, **외부 링크 1개(AlternativeTo 등록)가 색인을 가장 앞당김**.
- 도시쌍 페이지("best time to meet X and Y")는 이미 대형 프로그램 사이트가 선점. 우리 강점은 (1) DST 정확도 — 일부 경쟁 페이지는 LA–서울을 연중 16시간으로 표기, 실제로는 겨울 17시간 / (2) **투표(poll)** — 경쟁 대부분은 겹침 '보기'만 제공, 게스트가 각자 현지 시간으로 투표하는 건 Rallly/When2meet 쪽인데 이들은 시간대 중심이 아님.
- 결정 제안(성장 부서): 도시쌍 수 늘리기보다 "투표 + 시간대" 의도 검색어에 집중 — 예: "when2meet alternative for time zones", "doodle poll different time zones", "group availability poll across time zones" 가이드 1개씩. AlternativeTo 등록 시 'Alternative to'에 When2meet·Doodle 외 Rallly·World Time Buddy 추가.

## 다음 점검: 2026-12-18 (같은 3개 검색어 재확인)

## E2 색인 점검 2026-12-12 03:30 UTC (7:30 PM PT 12-11) — 웹 검색 3회
- `site:kyj5482.github.io helpful-studio meet` → 0건 (전부 Google Meet 문서)
- `"Overlap" free meeting poll time zones no signup` → 0건 (TimeOverlap·Koalendar·Morgen·Calendly가 선점; TimeOverlap은 AlternativeTo에 등록돼 있음)
- `los angeles and seoul meeting time overlap` → 0건 (universaltimedate·alltimezone·cal.com·24timezones)
- 결론: 여전히 미색인. 외부 링크(AlternativeTo) 없이는 진전 없음. E3 기준(조회 0 3일) 확인은 meet-views.csv 첫 행 이후.

## E2 색인 점검 2026-12-12 05:00 UTC (9:00 PM PT 12-11, PLANNER) — 웹 검색 3회
- `kyj5482.github.io helpful-studio` → 0건
- `group availability poll across time zones free` → 0건 (Calendly·Zoom·Morgen·Doodle·Koalendar·Timespree·SurveyMonkey)
- `world clock compare multiple cities time now free no app` → 0건 (앱/확장 + AlternativeTo 목록 + hivly-time.pages.dev — 무료 서브도메인 신생 도구도 디렉터리 등록 후 노출됨)
- 결론: 여전히 미색인. 무료 서브도메인 자체는 문제 아님 → 외부 링크(AlternativeTo)가 핵심.

## E2 색인 점검 2026-12-12 06:00 UTC (10:00 PM PT 12-11, growth) — 웹 검색 3회
- `kyj5482.github.io helpful-studio meet` → 0건 (Google Meet 문서뿐)
- `doodle poll different time zones free no signup` → 0건 (Doodle 자체 글, Koalendar meeting-poll, zap-hosting 무료 폴, Morgen)
- `convert specific date and time to multiple time zones world clock` → 0건 (timeanddate, omnicalculator, cal.com, dqydj, koalendar, masswerk) → 시계 페이지 제목/설명을 'World Clock & Time Zone Converter'로 바꿈(변환기 기능 이미 있음)
- 결론: 여전히 미색인. 외부 링크가 레버.

## 2026-12-12 06:55 UTC (distribution fire) — community-question scan
- Goal: find live public questions (Reddit/Q&A) where a founder reply with Overlap would genuinely help.
- Result: our search tool cannot reach reddit.com or superuser.com (crawler-blocked); 2 open-web searches returned only vendor listicles (Doodle, ClickUp, OnceHub, Koalendar, timeanddate, worldtimeserver, phoca, Every Time Zone). No question threads found.
- Takeaways: (1) reply-draft distribution requires the founder to browse Reddit themselves → keep START-HERE ④ generic answers, don't promise thread links; (2) top "time zone meeting tool" results are overlap *planners* (no voting) → Overlap's wedge = per-guest local-time poll; added timeanddate/Every Time Zone to AlternativeTo "alternative to" list.
- Don't repeat this scan before 12-19 (same tool limits).

## 2026-12-12 07:25 UTC (PLANNER) — E2 + name check
- 'kyj5482.github.io helpful-studio Overlap meeting poll' → 0 own results; BUT peerlist.io/jacklky/project/overlap = another "Overlap" (shared availability grid, no account) → bare name "Overlap" is ambiguous for branded search/AI answers. Listing name changed to "Overlap: Time Zone Meeting Poll" in START-HERE ①.
- 'free meeting poll guests vote in their own time zone no signup' → Calendly, Koalendar, Zoom, meetergo, Jotform, zap-hosting terminfinder, SavvyCal, Kukkee (GitHub), **SyncWhen via its AlternativeTo page** → a no-signup poll gets surfaced by AI search through its AlternativeTo listing. Our exact wedge query; we are absent.
- Views: kpi.yml manual dispatch 07:26 UTC appended 0 rows for 12-11 (counter live since ~02:00 UTC 12-11) → 0 human visits on any page. Counter verified working: real-UA GET /api/v?p=time → 200 image/gif (D1 insert path ok; NOTE 12-12 page=time count includes 1 agent verification hit).

## E2 색인 점검 2026-12-12 08:35 UTC (12:35 AM PT, growth) — 웹 검색 3회
- `"Overlap: Time Zone Meeting Poll"` → 0건 (Doodle·Calendly·Koalendar·YCBM·SurveyMonkey·Zoom·Morgen)
- `find a time that works for everyone in different time zones free poll` → 0건 (Calendly·Zoom·Doodle·zap-hosting terminfinder·OnceHub·HubSpot)
- `helpful-studio github.io meet time zone` → 0건; 대신 **awesome.ecosyste.ms**가 GitHub 저장소(bramus/meetingzone 등)를 설명·토픽 기준으로 색인해 노출 → 저장소 About/토픽이 채워지면 0-노력 외부 노출 경로가 하나 더 생김 (asks의 '해도 돼' 근거 보강)
- 이번 실행 조치: /meet/·시계 JSON-LD 이름을 전체 이름(Overlap: Time Zone Meeting Poll, alternateName Overlap)으로 통일 + publisher/featureList, 홈에 Organization/WebSite/ItemList JSON-LD, llms 링크 이름 통일 (이름 충돌 대응)
- 2026-12-12 09:55 UTC: 2 queries (repo/name, exact listing name) → 0 own results. New in SERP: tzoverlap-7lc.pages.dev, takeonepiece.pages.dev, phoca.cz/meeting-time (free overlap finders indexed).

## E2 2026-12-12 11:05 UTC (3:05 AM PT, growth) — 웹 검색 3회
- `time zone meeting poll guests vote in their own time zone` → 0건 (Calendly·meetergo·Zoom·YCBM·Doodle·Loomio·Outlook)
- `"helpful-studio" overlap meet` → 0건 (peerlist Overlap, producthunt overlap-cc — 이름 충돌 재확인)
- `los angeles and seoul meeting time overlap working hours` → 0건 (universaltimedate·alltimezone·cal.com·24timezones)
- 조치: sitemap 227개 URL 전부 lastmod=빌드 당일이었음 → Google은 부정확한 lastmod를 무시 → git 커밋 날짜 기반으로 변경 (가이드 12-06~12-11, 생성기 기반 페이지는 생성기 변경일)
## PLANNER 2026-12-12 12:25 UTC (4:25 AM PT) — 웹 검색 3회
- `"Overlap: Time Zone Meeting Poll"` → 0건 (Doodle·Calendly·Koalendar·phoca.cz)
- `kyj5482.github.io helpful-studio meet` → 0건
- `free meeting poll where guests vote in their own time zone no sign up` → 0건; Vote & Meet(AlternativeTo 경유)·meetergo·SavvyCal·Koalendar·Zoom·TerminFinder → '각자 시간대+가입 없음'은 차별점 아님
## E2 2026-12-12 13:30 UTC (5:30 AM PT, growth) — 웹 검색 2회
- `meeting poll grid shaded by guests working hours time zones free` → 0건; Morgen 스케줄링 폴(무료·계정 없음·각자 시간대 그리드), Koalendar 시간대 플래너(근무시간 겹침 표시, 폴 아님), Calendly·Doodle·Outlook·Zoom
- `kyj5482.github.io overlap meeting poll` → 0건 (jotform·koalendar·zcal·calendly)
- 조치: /meet/ meta description·JSON-LD featureList·llms.txt 첫 문장을 §9 차별점(게스트 근무시간이 칠해진 주최자 그리드 + 원탭 링크)으로 교체. 경쟁 목록에 Morgen 추가 필요(배포 키트)
## PLANNER 2026-12-12 14:55 UTC (6:55 AM PT) — 웹 검색 2회
- `"helpful-studio" meet time zone poll github.io` → 0건; mgifford.github.io/timezone-helper(github.io 하위경로 도구)와 Samay(awesome.ecosyste.ms 경유) 노출 → github.io 하위경로는 문제 아님, 저장소 About/토픽이 노출 경로
- `los angeles and seoul meeting time overlap working hours` → 0건; universaltimedate×5·alltimezone·travelandtime·24timezones·cal.com·days.to·city-time.vercel.app → 도시쌍 SERP 포화(동결 유지)
## E2 2026-12-12 15:58 UTC (7:58 AM PT, growth) — 웹 검색 2회
- `group availability poll across time zones free no sign up` → 0건; Calendly·Koalendar·Morgen(4개 언어)·FindOurTime(PH)·Zoom·Rallly(가입 없음+각자 시간대)·Doodle
- `"kyj5482.github.io"` → 0건 (사이트 미색인 계속)
- 조치: 폴 의도 가이드 3개(how-to / 3+ 시간대 / when2meet 대안)가 다른 가이드에서 거의 링크되지 않음(when2meet 대안 0건) → build.py가 모든 회의 가이드(23개) 하단에 'Planning a group meeting?' 관련 링크 블록 생성

### 2026-12-12 17:25 UTC (PLANNER)
- `"Overlap: Time Zone Meeting Poll"` → 0건 (Doodle·Calendly·Koalendar·Zoom·phoca.cz·Loomio)
- `kyj5482.github.io helpful-studio meet` → 0건 (7일째 미색인)

### 2026-12-12 18:25 UTC (growth)
- `find a meeting time that works for everyone in 3 time zones poll` → 0건 (Doodle·Calendly·RingCentral·timeanddate·Koalendar·Zoom)
- `"helpful-studio" Overlap time zone meeting poll` → 0건 (8일째 미색인; phoca.cz·Morgen 노출)
| 2026-12-12 19:55 UTC | planner | kyj5482.github.io helpful-studio; meeting poll guests' local hours no sign-up | 0 own (Calendly, Koalendar, Morgen, Zap TerminFinder, meetergo, WhenAvailable) |
| 2026-12-12 20:58 UTC | growth | "kyj5482.github.io"; how to find a time that works for everyone in different time zones poll | 0 own (10th day). Calendly×5, Zoom Scheduler polls, Doodle, Koalendar, SurveyMonkey, Product Hunt 'TimezoneNinja' (new name for competitor list) |
| 2026-12-12 23:35 UTC | growth | best time to meet Seoul and London overlap hours; group meeting poll different time zones no signup | 0 own (11th day). Pair SERP = universaltimedate×6, routine.co, 24timezones, days.to, distancefyi; poll SERP = Koalendar, Calendly, Zoom, Zap TerminFinder, Doodle |
| 2026-12-13 01:05 UTC | growth | schedule meeting US and Europe time zones group poll no sign up; "Overlap" time zone meeting poll kyj5482 | 0 own (12th day). meetergo, TerminFinder, Koalendar, Calendly, Doodle, Zoom; phoca.cz overlap finder |
| 2026-12-13 03:35 UTC | growth | time difference Seoul London best meeting time overlap; kyj5482.github.io helpful-studio | 0 own (14th day). Pair SERP = universaltimedate×8, routine.co, 24timezones, days.to, distancefyi + free-subdomain sites whatisthetime-v2.pages.dev & city-time.vercel.app (subdomain is not the blocker) |
| 2026-12-13 06:05 UTC | growth | group availability poll across time zones each guest own time zone free; kyj5482.github.io helpful-studio meet | 0 own (16th day). Calendly, YouCanBookMe, WhenAvailable, Morgen, Zoom Scheduler |
| 2026-12-13 08:30 UTC | growth | world clock compare cities convert time meeting poll no sign up; "helpful-studio" github.io meet time zone | 0 own (18th day). Koalendar, meetergo (per-pair converter URLs), mappr, travelandtime, timeanddate; awesome.ecosyste.ms surfaces GitHub repos bramus/meetingzone, multi-timezone-appointment-scheduler, vladkens/timewiz (repo About = real index path) |
| 2026-12-13 10:58 UTC | growth | group availability poll across time zones free no sign up | 0 own (20th day). Calendly, Koalendar, Morgen (no account for anyone, own zone, no poll limit — verified on morgen.so 12-13), Product Hunt findourtime, Zoom, Rallly, Doodle → Morgen added to alternatives guide table/FAQ |
| 2026-12-13 12:27 UTC | planner | "Overlap" time zone meeting poll kyj5482 github.io | 0 own (21st day). Koalendar, Calendly, Doodle, Morgen, Loomio, meetergo, phoca; GitHub repos samay-app + Kukkee + mgifford.github.io rank (repo About = index path) |
| 2026-12-13 13:35 UTC | growth | how to find a time that works for everyone in different time zones poll | 0 own (22nd day). Calendly (meeting polls + blog), Zoom Scheduler, Doodle guides, Koalendar poll, Product Hunt TimezoneNinja, SurveyMonkey → answered this exact question as FAQ (JSON-LD) on our how-to guide |
| 2026-12-13 16:05 UTC | growth | best free meeting poll for international team different time zones | 0 own (24th day). Calendly polls ×4, Zoom Scheduler poll ×6 (free Basic, voters no account; own-zone not documented), Koalendar, Zap TerminFinder, HubSpot, Morgen, SavvyCal (free polls, voters no account, own zone stated), Outlook, Doodle → SavvyCal + Zoom rows + FAQ added to alternatives guide |
| 2026-12-13 18:28 UTC | growth | how to find a time that works for everyone in different time zones | 0 own (26th day). RingCentral, timeanddate meeting planner, dev.to AppointmentThing, Superhuman, Doodle ×2, worldtimeserver, Bitrix24 (rotate times), Smartsheet, OnceHub, Nylas CLI → our how-to FAQ already covers ask/overlap/rotate; llms.txt entry updated |
| 2026-12-13 21:05 UTC | growth | find meeting time two time zones poll without sign up guest local time | 0 own (28th day). Calendly ×4, Zoom ×6, Koalendar, TerminFinder, Doodle ×2, meetergo (free, no accounts, no ads; own-zone NOT documented on its page), Morgen → meetergo row + FAQ mention added to alternatives guide |
| 2026-12-13 23:30 UTC | growth | meeting poll that shows each guest's local time before sending invite | 0 own (30th day). Calendly polls blog+feature, Zoom devforum/community requests 'display time zone for each participant', Koalendar planner, Doodle help (per-viewer zone) |
| 2026-12-14 00:58 UTC | growth (NEEDS probe) | share my working hours in other people's time zones link tool | 0 own. TimePeek, Working Hours, When They Work (Product Hunt), Koalendar + Laxis planners, Upwork/Doodle/timeanddate tips → NEEDS N5 updated (crowded) |
| 2026-12-14 03:35 UTC | growth | schedule meeting Los Angeles Tokyo different date next day overlap hours | 0 own (31st day). universaltimedate ×6, alltimezone ×3, savvytime, routine.co, days.to, 24timezones + free-subdomain pages.dev sites (worldtime-6t3, meetspan). SERP summary stresses 'Tokyo side is the next calendar day — confirm the date' → our new date-line links on 41 pair pages answer exactly that |
| 2026-12-14 06:15 UTC | growth | recurring meeting daylight saving time shift checker different time zones | 0 own (32nd day). Doodle DST rules, Zoom community complaints, MS/Teamup/Google Canada docs; summary: no dedicated checker found → #dst card now linked from 3 DST guides |
| 2026-12-14 08:30 UTC | growth (E6) | Vancouver Los Angeles time difference winter 2026 permanent daylight time BC | 0 own (33rd day). gov.bc.ca ×5, dailyhive, CTV, Weather Network, Yahoo (WA an hour behind). AI summary: Vancouver 1 h ahead of LA Nov–Mar — matches our new FAQ |
| 2026-12-14 11:05 UTC | growth | Los Angeles Mumbai meeting time only one overlap hour async | 0 own (34th day). universaltimedate ×5, Superhuman blog, converttime, free pages.dev tools. Summary: 'async-first or rotated early/late call' → async (≤1 h, 16 links) + rotate (1–3 h, 44 links) guides now linked from exactly those pair pages |
| 2026-12-14 21:10 UTC | growth | best time for a meeting between Los Angeles and Seoul overlap hours | 0 own (38th day). universaltimedate ×5, alltimezone ×2, 24timezones, travelandtime, cal.com, days.to, savvycal. AI summary: ~9 AM Seoul = 5 PM LA prev day; 16 vs 17 h DST shift → our llms line now states exactly this per season |
| 2026-12-14 23:26 UTC | growth | New York London meeting time difference March 2027 daylight saving 4 hours | 0 own (39th day). universaltimedate, omnicalculator, timeanddate, time.is ×10, yahoo. AI summary leads with 'Mar 14–27 gap 4 h, 9 AM NY = 1 PM London' → 28 pair short answers + llms lines now state odd-gap weeks with a 9 AM example |
| 2026-12-15 01:00 UTC | growth | when does London change clocks 2027 time difference Seoul | 0 own (40th day). timeanddate ×3, gov.uk ×3, RAC, Time Out, visitlondon, 24timezones + a workers.dev mirror. Summary: Mar 28 forward / Oct 31 back, Seoul 8/9 h ahead → our 33 hub short answers now state each city's own 2027 clock-change dates (London matches gov.uk) |
| 2026-12-15 03:26 UTC | growth | Sydney London meeting time difference 2027 best overlap hours | 0 own (42nd day). 24timezones ×2, alltimezone ×2, savvytime ×2, universaltimedate ×5, routine, nocal, days.to, meetergo, travelandtime, findtime. Summary: sources disagree 9/10/11 h, no 2027 windows → our london-and-sydney already states them; DST-dates guide (178 inbound) now carries the 3 London–Sydney 2027 windows + FAQ and links 4 deep-dive guides (zoneinfo-verified) |
| 2026-12-15 13:40 UTC | growth | Boxing Day 2026 substitute holiday December 28 UK Australia meeting schedule | 0 own (45th day). timeanddate, officeholidays ×3, britbrief ×3, joe.co.uk, ibtimes, holidaycalendar.pages.dev, calendarlabs. Confirms UK Mon Dec 28 substitute (gov.uk); no result links holidays to meeting scheduling → our llms year-end fact + guide list are a gap-filler |
| 2026-12-15 15:58 UTC | growth | 2 January 2027 Saturday substitute bank holiday Monday 4 January Scotland New Zealand | 0 own (45th day). thegazette, privycouncil proclamation (Scotland Mon Jan 4 2027), gov.scot ×3, timeanddate, lbc, wikipedia. No NZ results → NZ from Holidays Act Mondayisation (already in product). Added Jan 4 bullet+FAQ to etiquette guide + llms facts |
| 2026-12-15 17:27 UTC | planner | kyj5482.github.io helpful-studio Overlap meeting poll | 0 own (45th day). youcanbook, jotform, koalendar ×2, lucidmeetings, zcal, morgen, calendly ×3, 8x8, peerlist.io/jacklky/project/overlap (unrelated 'Overlap' shared-grid scheduler = 3rd name collision), surveymonkey |
| 2026-12-15 18:35 UTC | growth | which days to schedule meeting Saudi Arabia UAE workweek Sunday Thursday | 0 own (45th day). bloomberg, ACCA, time.com, NPR, thenationalnews ×3, csmonitor, gulfbusiness, culturalatlas. Confirms Saudi Sun–Thu (Fri–Sat since 2013), UAE Mon–Fri since 2022-01-01 → etiquette guide's vague 'Latin America/Middle East Thu–Sat' line replaced with sourced workweek + FAQ + llms fact |
| 2026-12-18 06:10 UTC | growth | how to find a time that works for everyone in different time zones without sign up | 0 own (48th day). alternativeto meetingslotfinder, fireflies, meetergo planner, hubspot, clickup, timeanddate, doodle, magica. Domain query also 0 own. → DST guide gets 2028 dates (Jan searchers) |
- 2026-12-18 11:05 UTC: 'meeting poll different time zones no sign up guests local working hours' → 0 own (50th day); results Calendly, Koalendar (free no-sign-up poll + separate working-hour planner = new similar tool), Zoom, Doodle, Morgen, meetergo.
| 2026-12-18 16:05 UTC | growth | Waitangi Day 2027 Saturday Mondayised Monday 8 February | not own-visibility check (fact check): newswire.co.nz, nztax.tools, employment.govt.nz confirm observed Mon Feb 8 2027 → etiquette guide Jan–Feb 2027 section |
- 2026-12-18 20:55 UTC GROWTH: Vancouver–LA SERP = all 'same time' (wrong since BC kept UTC−7); own 0. → added that pair page.
- 2026-12-19 00:57 UTC GROWTH: 'Calgary Denver time difference' SERP = 24timezones/aviability 'same time' (wrong in winter); own 0. → EST/PST guide FAQs Calgary–Denver + Winnipeg–Chicago, llms line.
- 2026-12-23 04:57 UTC PLANNER: name + repo; 'Vancouver Calgary time difference winter 2026 2027…'; 'Morocco permanent GMT … Casablanca Paris' → 0 own in all three (Doodle/Koalendar/Calendly; CTV + gov.bc.ca; time.is + moroccoworldnews).
- 2026-12-23 09:58 UTC PLANNER: own URL + name → 0 own, 5 of 9 = GitHub repos with the same job; 'When2meet alternative different time zones no sign up' → 0 own (ClickUp, cal.com, Jotform, Rallly, AlternativeTo).
- 2026-12-23 14:58 UTC PLANNER (W41, host-only via allowed_domains): kyj5482.github.io → 0 pages (3 queries); control junpingkoch-web.github.io → 2 pages. github.com → our repo IS found, as the old US tax project + tax pull requests #1, #2, #4. 'free time zone meeting poll tool no sign up' → 0 own (Koalendar, meetergo, TerminFinder, Calendly, Morgen, TimeOverlap).
- 2026-12-23 19:57 UTC PLANNER: 3 searches 'recurring meeting daylight saving checker/tool' → 0 own; help pages (Doodle, Microsoft, Zoom, Webex) + articles; nearest tool worldtime-6t3.pages.dev/recurring-meeting-planner (looks 3–14 days ahead, no shift dates). W41 not repeated (done 14:58).
- 2026-12-24 04:57 UTC PLANNER (W41): host-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. 'does daylight saving change my weekly recurring meeting … checker' (with our name) → 0 own (Microsoft, Doodle, Google Calendar's Canada page, Zoom forum, Webex). 'calendar meetings wrong by one hour Alberta BC Manitoba' → Google, Microsoft, Calendly forum, Neowin, Office Watch, UVic, local IT blogs = real demand (N9).
- 2026-12-24 09:55 UTC PLANNER (W41 repeated in 'extended' = fresher mode): host-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Hacker News API: 37 peer Show HN posts, median 2 points, 3 with ≥10 (PLAN §64).
- 2026-12-25 04:57 UTC PLANNER (W41): host-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. AlternativeTo FAQ read: queue of several thousand apps without a date, simple single-purpose tools declined, nofollow by default, no URLs in descriptions, no tracking tags (PLAN §65).
- 2026-12-26 04:57 UTC PLANNER (W41): host-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Also host-only notdown-app.workers.dev (a peer poll tool in the MCP registry since at least 2026-09-04) → 0 pages. (PLAN §66)
- 2026-12-27 04:56 UTC PLANNER (W41): host-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Peer usage read: Rallly 371,307 people / 71,426 polls in 30 days; Crab Fit 1,022,396 people / 255,145 events all time (PLAN §67).
- 2026-12-28 04:57 UTC PLANNER (W41): site-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Extension stores read: Firefox API + 20 Chrome listings (PLAN §68).
- 2026-12-30 04:57 UTC PLANNER (W41): site-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Host market sources read (PLAN §70).
- 2026-12-31 04:56 UTC PLANNER (W41): site-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. First users of comparable tools read (PLAN §71).
- 2027-01-01 05:00 UTC PLANNER (W41): site-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. Cost of login + AI chat for the Host Kit read (PLAN §72).
- 2027-01-02 04:57 UTC PLANNER (W41): site-only kyj5482.github.io → 0 pages; control junpingkoch-web.github.io → 2 pages. The 7 views of 01-01 reviewed (PLAN §73).
