# 창업자용 15분 게시 키트 (여기서만 시작하세요)
업데이트: 2026-12-10 8:00 PM PT (댓글 답변 초안 ④ 추가, 기능 문구 최신화) · 에이전트는 게시하지 않아요. 아래 3개만 하면 됩니다 (Shorts 스크립트가 S14~S34로 쌓였지만, 전부 할 필요 없음).
왜: 12-11 KPI 기준 실제 게스트 투표(real_votes_24h) 0 — 폴 대부분은 저희 자동 테스트 → 병목은 제품이 아니라 "첫 실제 사용자 유입"이에요.
모든 사실 확인됨 (12-10): 가입 없음 · 광고 없음 · 30일 비활성 시 자동 삭제(워커 크론 매일 09:17 UTC) · 이메일/IP 저장 안 함.

## ① AlternativeTo 등록 (5분, 로그인 필요, 검색 유입이 오래 남음)
1. https://alternativeto.net → Add application. "Alternative to" 에 When2meet, Doodle 선택.
2. 아래 그대로 붙여넣기:
- Name: Overlap
- URL: https://kyj5482.github.io/helpful-studio/meet/
- Short description: Find a meeting time across time zones. No signup.
- Description: Free, privacy-first meeting poll. Add your guests' cities, pick your free hours, share one link. Each guest votes in their own time zone, and the best-time view shows who can't make each slot. Optional personal email links let a guest answer with one tap. The final time exports to Google Calendar or .ics. DST-aware. No accounts, no ads; polls auto-delete 30 days after last activity.
- Tags: scheduling, time-zones, meeting-planner, remote-work, privacy
- License: Free · Platform: Web

## ② Reddit r/SideProject 글 1개 (5분, 자기홍보 허용 서브)
화~목 오전 8–10시 PT 추천. 첫 1시간 댓글에 답해 주세요 → 자주 나올 질문 답변은 아래 ④에 미리 써 뒀어요 (그 외 댓글은 Slack에 붙여 주시면 다음 실행에서 초안 작성).
제목: I built a free meeting poll where every guest sees times in their own time zone (no signup)
본문:
> Every "does 9am work for everyone?" thread across time zones turned into mental time zone math.
> So I made Overlap: you add the cities your guests are in, pick your free hours, and share one link. Each guest sees the options in their own local time (DST handled), taps what works, and you get a best-time view that shows who can't make each slot.
> No accounts, no ads, nothing to install. Polls auto-delete 30 days after the last activity, and it stores no emails or IPs.
> https://kyj5482.github.io/helpful-studio/meet/
> I'd love blunt feedback, especially on mobile. What's the most annoying part of scheduling across time zones for you?
(본인 상황이 다르면 첫 문장만 사실대로 바꿔 주세요 — 사실이 아닌 사연은 쓰지 않아요.)

## ③ Shorts 1개만: S16 "서울 ↔ LA, 겹치는 시간은 딱 하나" (5분 녹화)
파일: hq/marketing/shorts/S16-seoul-la-overlap.md. 화면: https://kyj5482.github.io/helpful-studio/meet/time/los-angeles-and-seoul/ 페이지 → 겹침 표 15초 녹화 + 대본 읽기.
반응이 있으면 다음은 S34(시드니 금요일 함정), S17(3개 시간대) 순서.

## ④ 댓글 답변 초안 (복붙용, 모두 사실 확인됨 12-10)
- "When2meet/Doodle이랑 뭐가 달라요?" → Similar idea, but built around time zones: you start from your guests' cities, every guest sees the slots in their own local time (DST handled), and the results show who can't make each slot. No account for anyone.
- "돈은 어떻게 벌어요? / 데이터 파는 거 아냐?" → It's free, with no ads and no tracking cookies. It stores only what the poll needs (title, offered times, the names guests type, their picks and time zone), no emails, IPs or device IDs, and polls auto-delete 30 days after the last activity. Privacy page: https://kyj5482.github.io/helpful-studio/meet/privacy/
- "캘린더 연동돼요?" → No calendar login on purpose. Once you pick the final time you can add it to Google Calendar or download an .ics file.
- "게스트가 이메일로 바로 답할 수 있어요?" → Yes, sort of: the organizer can copy a personal email per guest. Each "Works for me" link opens a one-tap confirm, so mail scanners can't fake votes.
- "모바일은?" → Built mobile-first; on phones you tap cells (scrolling never selects). If anything feels off on your phone, I'd love a screenshot.
- 버그 제보 → Thanks, that's really useful. Which device/browser? I'll look into it. (→ Slack에 그대로 붙여 주세요, 다음 실행에서 수정)

## 그 다음 (선택)
- Show HN: hq/marketing/launch/L01 (①② 반응 확인 후, 한 번에 한 곳만)
- 기타 디렉터리: hq/marketing/launch/D01 (Product Hunt, SaaSHub 등)
게시했으면 Slack #helpful-studio 에 "게시: ①" 처럼 한 줄만 남겨 주세요 → 에이전트가 다음 날 KPI(폴/투표 수) 변화를 추적해요.
