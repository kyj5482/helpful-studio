# 창업자용 15분 게시 키트 (여기서만 시작하세요)
> **시간이 5분뿐이면 딱 하나: ① AlternativeTo 등록.** 사이트는 아직 검색 노출 0건이고, 외부 링크 1개가 색인을 가장 빨리 앞당겨요. 나머지는 전부 선택이에요.
업데이트: 2026-12-18 4:00 AM PT (② 1월 게시용 본문을 통째로 준비 — 1/5 이후엔 아래 '1월판 본문'을 그대로 복붙, 수정 불필요 · ④ 연말 휴일 답변에 사용 기한(1/4까지) 표시) · 이전: 2026-12-17 11:00 PM PT (② 게시 창 12/16–17 경과 → 다음 창 1/5–1/7 오전, 1월 게시용 서머타임 문장 추가 · ①/②/④ 문구 재점검: 셰이딩 그리드를 '유일'로 암시하는 표현 없음, meetergo 등 플래너 존재는 ④에서 인정) · 이전 2026-12-15 11:30 AM PT (④ '데이터 파는 거 아냐?' 답변에 GoatCounter 사실 1문장 — 가이드·홈에만 있고 폴·시계·도시 페이지엔 외부 스크립트 0, 12-15 QA privacy 공개 기준) · 이전 2026-12-15 9:05 AM PT (② 제목을 차별 조합 쪽으로, 본문에 연말 휴일 안내 1문장 — 12-15 라이브 holiday 테스트 PASS 기준, 게시 창 12/16–17 안내) · 이전 2026-12-14 11:30 AM PT (① Description에 세계시계·팀 시계·정기 회의 서머타임 점검 한 문장 추가 — World Time Buddy 대안으로도 맞게) · 이전 2026-12-12 6:30 AM PT (차별점 문구 교체 — ①·⓪½·② 첫 설명을 "게스트별 편한 현지 시간으로 칠해진 그리드"로, AlternativeTo 대안 목록에 Vote & Meet·SavvyCal·Zoom Scheduler·Morgen 추가) · 에이전트는 게시하지 않아요. ⓪ + 아래 3개만 하면 됩니다. (이전 업데이트 기록은 맨 아래)
왜: 12-11 KPI 기준 실제 게스트 투표(real_votes_24h) 0 — 폴 대부분은 저희 자동 테스트 → 병목은 제품이 아니라 "첫 실제 사용자 유입"이에요.
모든 사실 확인됨 (12-12 라이브): 가입 없음 · 광고 없음 · 30일 비활성 시 자동 삭제(매일 삭제 작업) · 주최자가 공유 카드 맨 아래 "Delete this poll"로 폴과 답변을 언제든 즉시 삭제 · 이메일/IP 저장 안 함.

## ⓪ 1분: 진짜 미팅 1개를 Overlap으로 잡기 (가장 빠른 첫 실제 사용자)
다른 시간대에 있는 지인·동료·가족과 잡을 일이 있으면, 그 약속 하나를 https://kyj5482.github.io/helpful-studio/meet/?ref=friend 에서 만들어 링크를 보내 주세요. 게시글보다 이게 먼저예요: 실제 게스트 투표 1건이 생기고, 남이 처음 써 보는 모습(헷갈린 곳)을 바로 들을 수 있어요.
보낼 문구 (그대로 복붙, 링크만 바꾸기):
- 한국어: "시간대가 달라서 시간 맞추기 어렵네요. 여기 누르면 각자 현지 시간으로 보여요 — 되는 시간만 눌러 주세요 (가입 없음): <폴 링크>"
- English: "Picking a time across our time zones — this shows each slot in your local time. Just tap what works, no signup: <poll link>"
상대가 헷갈려 한 점이 있으면 Slack에 한 줄 남겨 주세요 → 다음 제품 실행에서 고쳐요. (에이전트가 만든 테스트 폴과 섞이지 않도록 제목에 [hs-test]만 넣지 않으면 KPI에 실제 사용으로 잡혀요.)

## ⓪½ 30초: GitHub 저장소 "About" 채우기 (로그인만, 게시 아님)
README는 에이전트가 Overlap 소개로 바꿔 두었어요. 저장소 오른쪽 위 About 톱니(⚙)에서 아래 3개만 붙여넣기 → GitHub 검색·AI 크롤러가 저장소를 Overlap으로 인식해요 (현재 설명·웹사이트·토픽 모두 비어 있음).
- Description: `Overlap – free meeting poll across time zones. Pick hours on a grid shaded by each guest's comfortable local hours; no signup, no ads.`
- Website: `https://kyj5482.github.io/helpful-studio/meet/`
- Topics: `time-zones meeting-scheduler scheduling-poll world-clock privacy-first cloudflare-workers`

## ① AlternativeTo 등록 (5분, 로그인 필요, 검색 유입이 오래 남음)
왜 1순위: 12-11 검색 점검(hq/dash/search-check.md) 결과 우리 페이지는 아직 구글/빙에 0건 노출. 외부 링크 1개가 색인을 가장 빨리 앞당겨요.
1. https://alternativeto.net → Add application. "Alternative to" 에 When2meet, Doodle, Rallly, World Time Buddy + (12-12 경쟁 점검으로 추가) Vote & Meet, SavvyCal, Zoom Scheduler, Morgen 선택. 목록에 있으면 timeanddate Meeting Planner, Every Time Zone도 추가. 주의: "게스트가 각자 시간대로 투표 + 가입 없음"은 Vote & Meet·SavvyCal·Morgen도 해요 → 차별점은 "주최자가 보내기 전에, 게스트별 편한 현지 시간(오전 8시~오후 9시)으로 이미 칠해진 그리드에서 시간을 고름(누가 새벽 3시인지 먼저 보임) + 게스트별 원탭 답장 이메일 링크 + 광고·쿠키 없음". "유일/최초" 표현은 쓰지 않아요.
2. 아래 그대로 붙여넣기:
- Name: Overlap: Time Zone Meeting Poll  (12-13 확인: AlternativeTo에 이미 'Overlap'(맥/아이폰 세계시계 앱)과 'TimeOverlap'이 있어요 → 중복으로 보이지 않게 반드시 전체 이름으로. 이름만 'Overlap'이면 다른 프로젝트와 겹쳐요 — peerlist에 같은 이름의 가용시간 그리드 도구가 있어요. 꼭 이 전체 이름으로)
- URL: https://kyj5482.github.io/helpful-studio/meet/?ref=alt
- Short description: Meeting poll that shades your grid by each guest's local hours. No signup.
- Description: Free, privacy-first meeting poll for people in different time zones. Add your guests' cities and pick your hours on a grid that is already shaded by each guest's local day (comfortable 8 AM–9 PM, early/late, asleep), so you see who would be up at 3 AM before you send anything. Share one link: each guest answers in their own time zone, and optional personal email links let a guest answer with one tap. The best-time view shows who can't make each slot and each guest city's local time under every candidate (night hours marked), so nobody does time zone math before picking; the final time exports to Google Calendar or .ics. DST-aware. No accounts, no ads, no tracking cookies; the organizer can delete a poll anytime, and polls auto-delete 30 days after last activity. Also included: a world clock (https://kyj5482.github.io/helpful-studio/meet/clock/?ref=alt) with a converter, shareable team clocks with names, and a recurring-meeting DST check that lists the date each city's local meeting time shifts in the next 12 months.
- Tags: scheduling, time-zones, meeting-planner, remote-work, privacy
- (댓글/설명에서 "왜 When2meet 대신?"이 나오면 근거 글: https://kyj5482.github.io/helpful-studio/blog/when2meet-doodle-alternatives/?ref=alt — 12-11 각 회사 도움말로 확인한 사실만 담음)
- License: Free · Platform: Web

## ② Reddit r/SideProject 글 1개 (5분, 자기홍보 허용 서브)
화~목 오전 8–10시 PT 추천. (12-18 갱신) 연말 전 창(12/16–17)은 지났어요 → **다음 추천 창은 1/5(화)·1/6(수)·1/7(목) 오전 8–10시 PT**. 크리스마스~새해 주간은 레딧 반응이 줄어드는 편이에요. 1/5 이후에 올리면 본문의 연말 휴일 문장(`One thing I added for this time of year…`)을 아래 '1월용 문장'으로 바꿔 주세요. 첫 1시간 댓글에 답해 주세요 → 자주 나올 질문 답변은 아래 ④에 미리 써 뒀어요 (그 외 댓글은 Slack에 붙여 주시면 다음 실행에서 초안 작성).
제목: I built a free meeting poll that shows who'd be up at 3 AM before you send it (no signup)
(12-15 변경: 예전 제목 "every guest sees times in their own time zone"은 Vote & Meet·SavvyCal·Morgen도 하는 기본 기능이라, 보내기 전에 보이는 그리드를 앞세웠어요. 원하면 예전 제목도 사실이에요.)
본문:
> Every "does 9am work for everyone?" thread across time zones turned into mental time zone math.
> So I made Overlap: you add the cities your guests are in, then pick your free hours on a grid that's already shaded by each guest's comfortable local hours — you see who'd be up at 3 AM before you send anything. Share one link. Each guest sees the options in their own local time (DST handled), taps what works, and you get a best-time view that shows who can't make each slot, with each guest city's local time right under it (e.g. London 3:00 AM 🌙).
> One thing I added for this time of year: if the days you pick include Dec 25, Jan 1 or a substitute day off (Mon Dec 28 for London/Dublin/Sydney/Auckland guests, Mon Jan 4 for Auckland), it says so and offers a one-tap "Skip it".
> No accounts, no ads, nothing to install. You can delete your poll anytime, polls auto-delete 30 days after the last activity, and it stores no emails or IPs.
> https://kyj5482.github.io/helpful-studio/meet/?ref=reddit
> I'd love blunt feedback, especially on mobile. What's the most annoying part of scheduling across time zones for you?
(본인 상황이 다르면 첫 문장만 사실대로 바꿔 주세요 — 사실이 아닌 사연은 쓰지 않아요.)
**1월판 본문 (1/5 이후 이걸 통째로 복붙 — 제목은 위와 동일, 고칠 곳 없음):**
> Every "does 9am work for everyone?" thread across time zones turned into mental time zone math.
> So I made Overlap: you add the cities your guests are in, then pick your free hours on a grid that's already shaded by each guest's comfortable local hours — you see who'd be up at 3 AM before you send anything. Share one link. Each guest sees the options in their own local time (DST handled), taps what works, and you get a best-time view that shows who can't make each slot, with each guest city's local time right under it (e.g. London 3:00 AM 🌙).
> One thing I added for the spring clock change: the US moves on Mar 14, 2027 and Europe on Mar 28, so recurring meetings drift for two weeks. A free checker on the same site lists the date each city's local meeting time shifts over the next 12 months: https://kyj5482.github.io/helpful-studio/meet/clock/?ref=reddit#dst
> No accounts, no ads, nothing to install. You can delete your poll anytime, polls auto-delete 30 days after the last activity, and it stores no emails or IPs.
> https://kyj5482.github.io/helpful-studio/meet/?ref=reddit
> I'd love blunt feedback, especially on mobile. What's the most annoying part of scheduling across time zones for you?
(사실 확인 12-18 4 AM PT: 2027 미국 3월 둘째 일요일=3/14, EU 3월 마지막 일요일=3/28 (zoneinfo); clock/?ref=reddit 라이브 200, ref 'reddit'은 API 허용 목록에 있음; #dst 카드는 dst.playwright.js가 qa-all에서 검증)

## ③ Shorts 1개만: S16 "서울 ↔ LA, 겹치는 시간은 딱 하나" (5분 녹화)
파일: hq/marketing/shorts/S16-seoul-la-overlap.md. 화면: https://kyj5482.github.io/helpful-studio/meet/time/los-angeles-and-seoul/ 페이지 → 겹침 표 15초 녹화 + 대본 읽기. 설명란 링크: https://kyj5482.github.io/helpful-studio/meet/?ref=shorts
반응이 있으면 다음은 S34(시드니 금요일 함정), S17(3개 시간대) 순서.

## ④ 댓글 답변 초안 (복붙용, 모두 사실 확인됨 12-10 · 차별점 문구 12-12 갱신 · 서머타임 점검·팀 시계·밴쿠버(BC)·모두 깨어 있는 시간 없음 답변 12-14 추가 · 연말 휴일 답변 12-15 추가, 시계 링크 ref=social)
- "When2meet/Doodle이랑 뭐가 달라요?" → Similar idea, but built around time zones: you start from your guests' cities, and the grid where you pick your hours is already shaded by how each hour feels for your guests (comfortable / early-late / asleep), so you can see who'd be asleep before you send anything. Every guest sees the slots in their own local time (DST handled), and the results show who can't make each slot. No account for anyone, no ads or cookies.
- "다른 무료 도구도 자기 시간대로 보여주잖아요?" → True, several do (Rallly, Vote & Meet and others are good), and a few planners also overlay people's hours. What I wanted was the whole chain in one free flow with no account: a grid shaded by each guest's local hours before you send → one poll link → a personal email per guest whose links open a one-tap answer → a final card with everyone's local time. Use whichever fits your group.
- "돈은 어떻게 벌어요? / 데이터 파는 거 아냐?" → It's free, with no ads and no tracking cookies. It stores only what the poll needs (title, offered times, the names guests type, their picks and time zone), no emails, IPs or device IDs. The poll, world clock and city pages load no third-party scripts at all; only the home page, the written guides and the feedback page use cookieless GoatCounter for page counts (disclosed on the privacy page). The organizer can delete the poll and all answers in one step, and polls auto-delete 30 days after the last activity. Privacy page: https://kyj5482.github.io/helpful-studio/meet/privacy/
- "캘린더 연동돼요?" → No calendar login on purpose. Once you pick the final time you can add it to Google Calendar or download an .ics file; the invite lists the time in each attendee's zone plus a link back to the poll.
- "게스트가 이메일로 바로 답할 수 있어요?" → Yes, sort of: the organizer can copy a personal email per guest. Each "Works for me" link opens a one-tap confirm, so mail scanners can't fake votes.
- "모바일은?" → Built mobile-first; on phones you tap cells (scrolling never selects). If anything feels off on your phone, I'd love a screenshot.
- (12-14 추가, 서머타임 시즌 1–3월에 특히 유용) "정기 회의가 서머타임 때문에 1시간 밀렸어요 / 언제 바뀌어요?" 글에 → Recurring invites are anchored to the organizer's time zone, so when the US (Mar 14, 2027) and Europe (Mar 28, 2027) switch on different dates, everyone else's local time moves for those weeks. I made a free checker for exactly this: pick your meeting's city, time and weekday, and it lists the date each attendee's local time shifts over the next 12 months. No sign-up: https://kyj5482.github.io/helpful-studio/meet/clock/?ref=social#dst (사실 확인 12-14: 카드는 도시·시간·요일 → 도시별 변경 날짜 53주, 기준 도시 바꾸기, 폴 만들기 버튼 ref=dst로 집계)
- (12-14 추가) "팀원 시간대 어떻게 챙겨요? / 지금 누가 깨어 있어요?" 글에 → I keep a shared team clock: one link that shows each teammate's name next to their city and current local time, with day/night bars. Names live only in the link and your browser, nothing is sent to a server, no sign-up. Example: https://kyj5482.github.io/helpful-studio/meet/clock/?ref=social#c=Asia/Seoul,Europe/London,America/New_York&n=Mina,Sam,Tom (edit the names with "+ Name", then "Copy link"). (사실 확인 12-14 LIVE: 위 링크 → "Mina · Seoul / Sam · London / Tom · New York" 표시, 방문은 ref=social로 집계. 경쟁 많음(Toki·TimePeek 등) → 질문 글에만 답으로, 홍보 글 금지)
- (12-14 15:00 UTC 추가, 시의성 높음: 지금~3월) "밴쿠버(BC) 시간이 이상해요 / 밴쿠버랑 하는 회의가 1시간 밀렸어요 / 밴쿠버는 PST예요 PDT예요?" 글에 → British Columbia stopped changing its clocks: it moved forward on Mar 8, 2026 and did not fall back on Nov 1, so Vancouver now stays at UTC−7 all year (updated devices label it "MST"). Right now (Nov–Mar) that puts Vancouver 1 hour ahead of Los Angeles/Seattle; from Mar 14, 2027 they line up again. Recurring invites made in a US Pacific calendar will show Vancouver attendees an hour later this winter. If a device still shows Vancouver on PST, it needs an OS/browser update. Quick check (adds Vancouver to a free world clock, no sign-up): https://kyj5482.github.io/helpful-studio/meet/clock/?ref=social#add=America/Vancouver (사실 확인 12-14: Python/Chromium tz 2026e — Vancouver UTC−7 on 11-02·12-15·2027-03-15, LA UTC−8→−7 on 3/14; LIVE 390 링크 → 기존 도시 유지 + "Vancouver UTC−7 · +1 h"(LA 기준), 오류 0. 에드먼턴 UTC−6·위니펙 UTC−5도 같은 방식으로 고정. 질문 글에만 답으로)
- (12-14 16:55 UTC 추가) "팀이 미국·유럽·아시아에 흩어져 있어서 모두 깨어 있는 시간이 없어요" 글에 → With LA, London and India/Korea in one meeting there's honestly no hour where everyone is awake, so the goal is the least-bad hour and sharing the pain. I use a free poll that handles this case: add the guests' cities and it pre-selects only the hours with the fewest people asleep (for LA + London + Seoul + Kolkata that's roughly 6–8 AM or 7–11 PM Pacific) and says so, instead of pretending a perfect slot exists. Each guest then sees the options in their own time zone, no sign-up: https://kyj5482.github.io/helpful-studio/meet/?ref=social — if it's a recurring meeting, rotating the early/late slot is fairer: https://kyj5482.github.io/helpful-studio/blog/rotate-meeting-times-fairly-across-time-zones/?ref=social (사실 확인 12-14 LIVE iPhone 13: LA + London/Seoul/Kolkata 딥링크 → 차분한 안내 카드 "Someone is asleep at every hour here, so we pre-selected the hours with the fewest guests asleep…", 미리 선택 30칸, 오류 0. 질문 글에만 답으로)
- (12-15 14:40 UTC 추가, ⏰ 사용 기한 1/4(월)까지 — 그 이후엔 쓰지 마세요) "연말에 해외 팀/고객이랑 미팅 잡는데 누가 쉬는지 모르겠어요 / 새해 첫 주 회의 언제 잡아요?" 글에 → Worth checking more than Dec 25 and Jan 1 this year: Boxing Day falls on a Saturday, so the UK, Ireland, New Zealand and most Australian states take Monday Dec 28 off instead, and New Zealand also takes Monday Jan 4, 2027 off (its Jan 2 holiday lands on a Saturday). Japan is mostly off ~Dec 29–Jan 3. The free poll I use flags this when you pick days: if the week you pick includes Dec 25/26 or Jan 1, or one of those substitute days for a London/Dublin/Sydney/Auckland guest, it names the day with a one-tap "Skip it". No sign-up: https://kyj5482.github.io/helpful-studio/meet/?ref=social (사실 확인 12-15 LIVE: holiday 테스트 PASS — 시계를 12-15로 고정하면 "Dec 25 is a holiday for many guests. Skip it", 12-29 + 오클랜드 게스트면 "Jan 4 (day off in Auckland)", 게스트 없으면 안내 없음. 영국 12/28은 gov.uk 기준. 일본 날짜는 회사마다 달라 '~'로 표기. 질문 글에만 답으로)
- 버그 제보 → Thanks, that's really useful. Which device/browser? I'll look into it. (→ Slack에 그대로 붙여 주세요, 다음 실행에서 수정)

## 그 다음 (선택)
- Show HN: hq/marketing/launch/L01 (①② 반응 확인 후, 한 번에 한 곳만)
- 한국 커뮤니티 (선택, 한국어): GeekNews "Show GN" — 직접 만든 서비스 소개 허용. 제목: `Show GN: Overlap – 시간대가 다른 사람들과 미팅 시간 잡는 무료 투표 (가입 없음)` / 본문:
  > 해외 동료·가족과 "몇 시가 괜찮아요?"를 주고받을 때마다 시차 계산이 번거로워서 만들었습니다.
  > 게스트가 있는 도시를 먼저 넣으면, 내 가능 시간을 고르는 표에 게스트 기준 편한 시간(8시–21시)·이른/늦은 시간·자는 시간이 미리 색으로 칠해져 있어서 보내기 전에 "이 시간이면 누가 자고 있는지" 바로 보입니다. 링크를 보내면 각 게스트는 자기 현지 시간으로 보고(서머타임 반영) 되는 시간만 누르고, 결과 화면에서 시간대별로 누가 안 되는지 보입니다. 게스트별 개인 이메일 문구도 복사할 수 있는데, 그 안의 링크는 한 번 탭으로 답이 저장돼요.
  > 가입·광고·설치 없음, 이메일/IP 저장 안 함, 주최자가 언제든 직접 삭제할 수 있고 마지막 활동 후 30일 지나면 자동 삭제됩니다. 확정 시간은 구글 캘린더/.ics로 추가할 수 있어요.
  > https://kyj5482.github.io/helpful-studio/meet/?ref=gn
  > 모바일에서 불편한 점이나 솔직한 피드백 부탁드립니다.
- 기타 디렉터리: hq/marketing/launch/D01 (Product Hunt, SaaSHub 등)
링크 끝의 `?ref=…`는 지우지 말아 주세요: 어느 게시물에서 실제 사용자가 왔는지 KPI(hq/dash/meet-refs.csv)에 경로별로 집계돼요 (단어 하나만 저장, 개인정보 없음).
게시했으면 Slack #helpful-studio 에 "게시: ①" 처럼 한 줄만 남겨 주세요 → 에이전트가 다음 날 KPI(폴/투표 수) 변화를 추적해요.

<sub>이전 업데이트 기록: 2026-12-11 11:30 PM PT (① 이름 충돌 방지: 'Overlap: Time Zone Meeting Poll') · 이전: 11:05 PM PT (맨 위 '딱 하나' 추가 · ① 대체 도구 목록 보강) · 이전: 12:10 PM PT (①에 비교 글 링크 · ④ 캘린더 답변 갱신) · 이전: 7:55 AM PT (① 이유·대체 도구 보강) · 이전: 4:10 AM PT (⓪½ GitHub 소개 30초 추가 · README를 Overlap 소개로 교체) · 이전: ⓪ 지인 1명 단계 + GeekNews 한국어 초안 · 에이전트는 게시하지 않아요. ⓪ + 아래 3개만 하면 됩니다 (Shorts 스크립트가 S14~S34로 쌓였지만, 전부 할 필요 없음).</sub>
