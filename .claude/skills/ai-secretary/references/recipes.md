# AI 비서 30명 전체 표

상태 표기: **가능** = 연결된 커넥터로 바로 실행 / **대체** = 원래 도구는 없지만 다른 경로로 같은 결과 / **연결 필요** = 커넥터를 연결해야 함.
상태는 2026-11 기준이다. 실행할 때 이번 세션의 도구 목록으로 다시 확인한다.

| # | 비서 | 조합 | 입력 → 출력 | 상태 | 절차 |
|---|---|---|---|---|---|
| 01 | 메일 자동 분류 | Gmail + Claude | 받은 메일 → 종류별 라벨 | 가능 | mail.md |
| 02 | 회의록 자동 정리 | Claude + Notion | 회의 내용 → 결정사항·할 일 문서 | 가능 | meetings.md |
| 03 | 약속 자동 등록 | Claude + 캘린더 | 메일·메시지 속 약속 → 일정 + 알림 | 가능 | calendar.md |
| 04 | 외부 메모 저장 | 텔레그램 + Claude | 밖에서 보낸 메모 → 자동 보관 | 대체 (Claude 앱에서 직접 입력) | capture.md |
| 05 | 웹 정보 자동 수집 | 시트 + Claude | 필요한 정보 → 표 | 가능 | web-collect.md |
| 06 | 숫자 자동 집계 | Claude + 시트 | 데이터 → 계산·분석 | 가능 | numbers.md |
| 07 | 정기 리포트 자동 | Gmail + Claude + 시트 | 주간 실적 → 표 + 리포트 메일 | 가능 | mail.md |
| 08 | 자료 자동 보관 | Claude + Notion | 중요 자료 → 노션 저장 | 가능 | capture.md |
| 09 | 영상 핵심 요약 | 유튜브 + Claude | 긴 영상 → 핵심 문장 | 가능 | video-notes.md |
| 10 | 밖에서 입력 | 텔레그램 + Claude + 시트 | 외부 메모 → 시트 기록 | 대체 (Claude 앱에서 직접 입력) | capture.md |
| 11 | 영상 내용 요약 | 유튜브 + Claude | 긴 영상 → 핵심 문장 | 가능 (09와 같음) | video-notes.md |
| 12 | 파일 자동 정리 | 드라이브 + Claude | 쌓인 파일 → 폴더별 분류 | 가능 | files.md |
| 13 | 팀 메시지 정리 | Slack + Claude | 놓친 대화 → 핵심 요약 | 연결 필요 (Slack) | not-connected.md |
| 14 | 정기 리포트 자동 | Gmail + Claude + 시트 | 주간 실적 → 표 + 리포트 메일 | 가능 (07과 같음) | mail.md |
| 15 | 가격·트렌드 수집 | Apify + Claude + 시트 | 관심 항목 가격 → 매일 수집 | 대체 (웹 수집 커넥터) | web-collect.md |
| 16 | 디자인 가이드 정리 | Figma + Claude + Notion | 디자인 시스템 → 문서 | 연결 필요 (Figma) | not-connected.md |
| 17 | 외부 메모 저장 | 텔레그램 + Claude + Notion | 외부 메모 → 노션 보관 | 대체 (Claude 앱에서 직접 입력) | capture.md |
| 18 | 영상 핵심 노트화 | 유튜브 + Claude + Notion | 본 영상 → 노션 노트 | 가능 | video-notes.md |
| 19 | 파일 표로 정리 | 드라이브 + Claude + 시트 | 문서 속 데이터 → 표 | 가능 | numbers.md |
| 20 | 팀 결정 자동 기록 | Slack + Claude + Notion | 정해진 내용 → 노션 기록 | 대체 (붙여 넣은 대화·메일·회의록 기준) | meetings.md |
| 21 | 영상 데이터 정리 | 유튜브 + Claude + 시트 | 영상·리뷰 수치 → 표 | 가능 | numbers.md |
| 22 | 트리거 → 자동 실행 | Zapier + Claude | 앱 이벤트 → 자동 처리 | 대체 (시간 기준 예약 실행) / 이벤트 기준은 연결 필요 | not-connected.md |
| 23 | 폼 제출 → 맞춤 답장 | Zapier + Claude + Gmail | 상담 폼 → 개인화 메일 초안 | 대체 (폼 알림 메일 기준) | mail.md |
| 24 | 경쟁사 가격 수집 | Apify + Claude | 원하는 사이트 가격 → 비교 | 대체 (웹 수집 커넥터) | web-collect.md |
| 25 | 트렌드 리서치 자동화 | Apify + Claude + Notion | 웹 데이터 → 트렌드 정리 | 대체 (웹 수집 커넥터) | web-collect.md |
| 26 | 글 → 쇼츠 영상 자동 | Claude + 영상툴 | 대본 → AI 영상 | 가능 (Runway, 크레딧 사용) | create.md |
| 27 | 광고 카피 → 영상 | Claude + 영상툴 | 카피 → 광고 영상 | 가능 (Runway, 크레딧 사용) | create.md |
| 28 | 디자인 → 개발 명세서 | Figma + Claude | 피그마 → 코드 기준 문서 | 연결 필요 (Figma) | not-connected.md |
| 29 | 데이터 → 발표 자료 | Claude + PPT | 숫자·메모 → 슬라이드 | 가능 | create.md |
| 30 | 회의록 → 슬라이드 | Claude + PPT | 회의 내용 → 발표 구조 | 가능 | create.md |

중복 정리: 07=14, 09=11, 04·10·17은 저장 위치(보관함·시트·노션)만 다르다. 실제로 서로 다른 일은 26가지다.

## 11월 재정리판에서 달라진 조합

채널은 2026-11-06에 같은 30명을 팀별로 다시 묶으면서 일부 조합을 바꿨다. 번호가 같아도 내용이 다른 것만 적는다.

| # | 재정리판 | 조합 | 이 스킬에서 |
|---|---|---|---|
| 03 | 일정 자동 관리 | Claude + 캘린더 | calendar.md (등록에 더해 겹침 확인, 일정 변경) |
| 04 | 어디서나 지시 | 텔레그램 + Claude | capture.md (Claude 앱에서 직접 지시) |
| 05 | 웹 정보 자동 수집 | Playwright + Claude | web-collect.md (브라우저 자동화 도구가 있으면 그것, 없으면 웹 수집 커넥터) |
| 07 | 메일 속 약속 등록 | Gmail + Claude + 캘린더 | calendar.md의 "메일 속 약속 등록" |
| 08 | 웹 리서치 자동 보관 | Playwright + Claude + Notion | web-collect.md의 25와 capture.md의 08을 이어서 |
| 26 | 글 → 릴스 영상 자동 | Claude + Higgsfield | create.md (연결된 영상 생성 도구로) |

## 목록 밖의 조합

| 비서 | 조합 | 입력 → 출력 | 상태 | 절차 |
|---|---|---|---|---|
| 뉴스 브리핑 | 네이버 검색 API + Claude + Notion | 키워드 기사 → 날짜별 브리핑 | 가능 (API 키가 없으면 웹 검색으로 대체) | news-briefing.md |

출처: 인스타그램 @ai_margin_ 「24시간 일하는 AI 비서 30명」(2026-07-04), 「자리 비워도 일하는 AI 비서 30명」(2026-11-06). 원 게시물은 조합 이름과 한 줄 설명만 제시하며, 세부 절차와 기본값은 이 스킬에서 정한 것이다.
