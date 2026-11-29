# JSON 덱 형식

`scripts/render_cards.mjs`가 읽는 형식이다.

```json
{
  "title": "전세 계약 전 확인할 것",
  "theme": { "handle": "@계정명", "accent": "#2F5BEA" },
  "cards": [
    { "role": "cover",   "kicker": "전세 계약 체크", "headline": "계약서에 도장 찍기 전\n이것만 보세요", "body": "5분이면 끝나는 확인 3가지" },
    { "role": "body",    "kicker": "01", "headline": "등기부등본부터 뗀다", "body": ["집주인이 **실제 소유자**인지 확인한다.", "근저당이 얼마나 잡혀 있는지 본다."] },
    { "role": "summary", "kicker": "정리", "headline": "계약 전 3가지", "body": ["소유자·근저당 확인", "보증금과 시세 비교", "전입신고·확정일자"] },
    { "role": "cta",     "kicker": "도움이 됐다면", "headline": "저장해 두고\n계약 날 꺼내 보세요", "body": "팔로우하면 다음 체크리스트도 받아요" }
  ]
}
```

## 카드 필드

| 필드 | 뜻 |
|---|---|
| `role` | `cover`(표지), `body`(본문), `summary`(정리, 항목마다 점), `cta`(저장·팔로우 유도, 강조색 배경). 한글 `표지`·`본문`·`정리`도 받는다. 모르는 값은 `body` |
| `kicker` | 헤드라인 위 작은 글씨(번호, 분류). 선택 |
| `headline` | 줄바꿈은 `\n` |
| `body` | 문자열 또는 문단 배열. 문자열 안의 줄바꿈은 문단으로 나뉜다 |

`**강조**`는 강조색 굵은 글씨가 된다. 다른 마크업은 글자 그대로 찍힌다(HTML은 이스케이프된다).

## 테마 키 (guide.md → theme)

| guide.md 항목 | theme 키 | 기본값 |
|---|---|---|
| 배경 | `bg` | `#F7F5F0` |
| 글자 | `text` | `#1D1D1F` |
| 흐린 글자 | `muted` | `#8A8A8E` |
| 강조색 / 강조색 위 글자 | `accent` / `accentText` | `#2F5BEA` / `#FFFFFF` |
| 표지 배경 / 표지 글자 | `coverBg` / `coverText` | `#1D1D1F` / `#FFFFFF` |
| 여백 | `margin` | `96px` |
| 표지 제목 / 본문 제목 / 본문 | `coverSize` / `headlineSize` / `bodySize` | `104px` / `72px` / `40px` |
| 작은 글씨 / 페이지 번호 | `kickerSize` / `smallSize` | `32px` / `26px` |
| 글꼴 스택 | `font` | `--font-dir`에서 읽은 글꼴이 맨 앞 |
| 계정 표시 | `handle` | 없음(빈칸이면 안 찍음) |

값은 CSS 그대로 들어간다(`"48px"`, `"#000"`). 가이드에 없는 키는 기본값을 쓴다.

## 렌더러 출력 읽기

```
card-03.png  1080x1350  확인 필요: 내용이 카드보다 큼(scroll 1080x2567); 넘침: <div class="body"> "보증금이 매매 시세에..."
불러온 글꼴: Noto Sans KR
```

- 줄마다 PNG 헤더에서 읽은 실제 크기와 넘침 검사 결과가 나온다. 페이지 번호 줄에 닿거나 카드 밖으로 나간 요소를 넘침으로 본다.
- `불러온 글꼴`에 한글 웹폰트 이름이 없으면 `--font-dir`가 잘못된 것이다.
- `--allow-overflow`는 검사 결과와 상관없이 종료 코드 0을 낸다. 사용자가 일부러 넘치는 디자인을 원할 때만 쓴다.
