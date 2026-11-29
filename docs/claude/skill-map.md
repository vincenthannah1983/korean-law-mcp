# 일 종류별로 어떤 스킬이 맡는지

채널의 「혼자서 7개 부서 다 돌리는 클로드 AI 회사 세팅법」(42개 스킬)과 「클로드 필수설치 24가지」를 이 계정 기준으로 다시 정리한 표다. 이미 설치돼 있는 스킬은 이름을 적었다. 없는 것은 대체 수단이나 "없음"으로 적었다. 스킬은 요청 내용에 맞으면 자동으로 쓰이므로 이름을 외울 필요는 없다. 특정 스킬을 쓰게 하고 싶으면 이름을 말하면 된다.

## 이 저장소에서 만든 스킬

| 스킬 | 맡는 일 |
|---|---|
| ai-secretary | 메일·일정·노션·시트·드라이브를 잇는 반복 업무 30가지, 뉴스 브리핑, 예약 실행 |
| ai-dream-team | 팀장·조사·검수로 역할을 나눠 결과물 만들기, 업무 보드 |
| scorecard-prompt | 쓰기 전에 채점표부터 세우고 합격안만 추천 |
| learn-first | "넌 전문가야" 대신 실무 방법을 먼저 조사한 뒤 적용 |
| suffix-codes | /ELI5, /PREMORTEM, /TABLE 같은 접미 코드 |
| straight-talk | 아첨 없는 평가, 레드팀, 기획 검증 7단계 |
| writing-toolkit | 쉬운 말, 스토리, 첫 줄, AI 티 빼기, 내 말투 |
| naver-blog | 네이버 블로그 6단계와 프롬프트 20개 |
| card-news | 카드뉴스 대본 → 1080x1350 이미지 |
| ppt-two-step | 발표 자료: 내용 먼저, 디자인 규칙 고정 |
| brand-page | 브랜드 소개 문장, 디자인 기준, 소개 웹페이지 |
| audience-pain | 고객 불만 조사 → 콘텐츠 주제 |
| privacy-sweep | 내 개인정보 노출 점검과 삭제 요청문 |

## 채널의 7개 부서와 이 계정의 스킬

| 부서 | 채널이 든 스킬 | 이 계정에서 같은 일을 하는 것 |
|---|---|---|
| 개발 | Superpowers, Context7, MCP Builder, Skill Creator, Webapp Testing, Claude-Mem | mcp-builder, skill-creator 설치됨. 실수 기록은 `.claude/MEMORY.md`. Superpowers·Context7·Claude-Mem은 없음(외부 설치 필요, 점검 안 함) |
| 디자인 | UI UX Pro Max, Taste, Frontend Design, Transitions, Web Artifacts, Brand Guidelines | ui-ux-pro-max, web-artifacts-builder, brand-guidelines, design 계열 설치됨. Taste·Transitions는 없음 |
| 마케팅 | Copywriting, AI SEO, CRO, Ad Creative, Customer Research, Lead Magnets | 여섯 개 모두 같은 이름으로 설치됨 |
| 소셜미디어 | Post Writer, Profile Optimizer, Reels Scripting, Hook Generator, Voice Builder, YouTube Thumbnail | social, writing-toolkit(첫 줄·내 말투), card-news. 프로필 채점·릴스 대본은 외부 플러그인 instagram-agent-skill(`external-plugins.md`) |
| 재무 | Financial Statements, Journal Entry, Reconciliation, Variance Analysis, Audit Support, Close Management | finance 플러그인에 같은 이름으로 모두 있음 |
| 영업·비즈니스 | Cash Flow Snapshot, Invoice Chase, Plan Payroll, Margin Analyzer, Tax Prep, Run Campaign | small-business 플러그인에 cash-flow-snapshot, invoice-chase, plan-payroll, tax-prep 있음. 캠페인은 marketing:campaign-plan. Margin Analyzer는 없음 |
| 법무 | Review Contract, Triage NDA, Compliance Check, Legal Risk Assessment, Vendor Check, Signature Request | legal 플러그인에 같은 이름으로 모두 있음. 한국 법령 확인은 korean-law 커넥터 |

## 「필수설치 24가지」 중 이 계정 상태

| 구분 | 있음 | 없음(외부 설치 필요) |
|---|---|---|
| 플러그인 | brand-voice, marketing 계열 | superpowers, claude-skills(263개 팩), social-media-skills, context7, codex, gstack |
| 스킬 | skill-creator, office(docx·pptx·xlsx), frontend 계열, SEO 계열 | find-skills, hyperframes, web-design-guidelines, caveman |
| 커넥터 | Notion, Gmail, Google Calendar, Google Drive 연결됨. Canva는 설치됐지만 연결 미완료 | Slack, Asana, Zapier |

없는 것 중 쓰고 싶은 것이 있으면 이름을 알려 주면 된다. 설치하기 전에 위 두 플러그인처럼 코드와 지시문을 먼저 점검한다. 대형 묶음(263개 팩 등)은 스킬끼리 겹치고 자주 잘못 잡히므로 필요한 것만 고르는 편이 낫다. 채널도 "필요한 것만 골라 설치하세요"라고 안내한다.
