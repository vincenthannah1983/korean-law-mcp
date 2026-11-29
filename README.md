# Korean Law MCP — 대한민국 법령 검색 MCP 서버

Claude·ChatGPT 같은 AI 어시스턴트가 **대한민국 현행 법령을 직접 검색**하도록 해 주는
[MCP(Model Context Protocol)](https://modelcontextprotocol.io) 서버입니다.
법제처 **국가법령정보 공동활용 Open API**(law.go.kr)를 사용하므로, AI가 법령 이름이나
조문을 지어내지 않고 실제 데이터를 근거로 답할 수 있습니다.

- 🔎 법령명·키워드로 현행 법령 검색 (`search_korean_law`)
- ⚡ Streamable HTTP 전송, 무상태(stateless) 구조 — 배포가 간단
- 🔐 선택형 Bearer 토큰 인증, API 타임아웃, 입력값 검증
- 🆓 무료·자체 호스팅 (Node.js 18.17 이상)

## 빠른 시작

```bash
git clone https://github.com/vincenthannah1983/korean-law-mcp.git
cd korean-law-mcp
npm install
cp .env.example .env   # LAW_API_OC 값을 채우세요
npm start              # → http://localhost:3000/mcp
```

`LAW_API_OC`는 [국가법령정보 공동활용](https://open.law.go.kr)에서 무료로 신청하는
인증값(보통 가입 이메일의 아이디 부분)입니다.

## 환경 변수

| 변수 | 필수 | 설명 |
|---|---|---|
| `LAW_API_OC` | ✅ | 국가법령정보 공동활용 API 인증값 |
| `MCP_AUTH_TOKEN` | 공개 배포 시 권장 | 설정하면 `/mcp`에 `Authorization: Bearer <토큰>` 필요 |
| `ALLOWED_HOSTS` | 권장 | 허용할 Host 이름(쉼표 구분). DNS 리바인딩 방어 |
| `PORT` | | 서버 포트 (기본 `3000`) |
| `LAW_API_TIMEOUT_MS` | | 법령 API 대기 시간 (기본 `10000`) |

## 보안 권장 설정

- 인터넷에 공개할 때는 `MCP_AUTH_TOKEN`을 꼭 설정하세요. 미설정 시 누구나 내 OC 키로 검색할 수 있습니다.
- 내 PC에서만 쓸 때는 `ALLOWED_HOSTS=localhost,127.0.0.1`로 악성 웹페이지의 DNS 리바인딩 공격을 막으세요.
- 배포 환경에서는 `NODE_ENV=production`을 설정하세요.
- 응답에 OC 값이 섞여 오면 자동으로 `***`로 가리고, 잘못된 JSON·과대 요청은 JSON-RPC 오류로 응답합니다.

## Claude에 연결하기

**Claude Code**

```bash
claude mcp add --transport http korean-law http://localhost:3000/mcp
# 토큰을 설정했다면
claude mcp add --transport http korean-law https://<배포주소>/mcp \
  --header "Authorization: Bearer <MCP_AUTH_TOKEN>"
```

**claude.ai / Claude 데스크톱** — 설정 → 커넥터 → 사용자 지정 커넥터 추가에서
배포한 서버의 `https://<배포주소>/mcp`를 입력합니다.

## 제공 도구

### `search_korean_law`

| 인자 | 타입 | 설명 |
|---|---|---|
| `query` | string (1~100자) | 검색할 법령명 또는 검색어 |
| `display` | number (1~100) | 결과 수, 기본 20 |
| `page` | number (≥1) | 페이지 번호, 기본 1 |

예시 질문: "근로기준법 찾아줘", "개인정보 관련 현행 법령 목록 보여줘"

## 엔드포인트

| 메서드 | 경로 | 설명 |
|---|---|---|
| `POST` | `/mcp` | MCP JSON-RPC 요청 |
| `GET` | `/mcp` | SSE 요청엔 405(무상태 서버), 브라우저엔 안내 문구 |
| `GET` | `/health` | 상태 확인 `{"status":"ok"}` |

## 개발

```bash
npm test   # node:test 기반, 외부 네트워크 없이 실행
```

## 라이선스

ISC

---

키워드: 한국 법령 API, 법제처 오픈API, 국가법령정보센터, MCP 서버, Model Context Protocol,
Claude 커넥터, AI 법률 검색, Korean law search, legal AI
