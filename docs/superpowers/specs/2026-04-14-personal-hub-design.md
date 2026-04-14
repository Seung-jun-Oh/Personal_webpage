# Personal Hub — Design Spec

- **Date**: 2026-04-14
- **Owner**: Seungjun
- **Status**: Draft v2 (Codex review 반영)

## 1. Purpose

개인 작업물이 여기저기 흩어지지 않도록 한 곳에 모으는 **개인 아카이브 허브**.
직접 만든 정적 데모·외부 프로젝트·글·영상 큐레이션을 Seungjun 자신이 정리·확인하는 용도가 1순위. 자료가 쌓여 의미 있어질 때 공개 중심으로 자연스럽게 확장.

### Goals

- 콘텐츠 추가가 파일 하나 추가하는 수준으로 가볍다
- 직접 만든 정적 HTML 데모를 손실 없이 그대로 호스팅할 수 있다
- 초기 콘텐츠가 적어도 허전하지 않은 홈 구조
- 미감(Warm Archive)은 한 곳(디자인 토큰)만 바꾸면 전체에 반영된다
- 확장 시 스키마 필드를 추가해도 기존 항목이 깨지지 않는다 (핵심 필드 strict + `meta` 확장 슬롯)

### Non-goals

- 댓글·인증·동적 API (정적 사이트로 충분)
- 방문자 분석·마케팅 최적화 (현재는 개인용)
- 복잡한 자동화 테스트

## 2. Architecture

- **Framework**: Astro v5 (정적 SSG)
- **Styling**: Tailwind CSS + CSS 변수 기반 디자인 토큰
- **Hosting**: Vercel (git push 기반 자동 배포, PR 프리뷰 포함)
- **Content**: Astro Content Collections (v5 Content Layer, `src/content.config.ts` + `glob()` loader) + Zod 스키마
- **Build format**: `build.format: 'directory'` (Astro 기본)

### Directory layout

```
src/
  content.config.ts            # Astro v5 collections 정의 (glob loader + Zod 스키마)
  content/
    demos/*.mdx
    projects/*.mdx
    writings/*.mdx
    watchlist/*.mdx
  layouts/
    BaseLayout.astro           # <head>, 네비, 푸터
  components/
    Nav.astro
    Footer.astro
    Card.astro                 # Demos/Projects/Watchlist 공용
    WritingListItem.astro
    SectionLink.astro          # 홈의 섹션 인덱스
    YouTubeThumbnail.astro     # URL 파싱 + onerror fallback
  pages/
    index.astro                # Home (Minimal Index)
    demos/index.astro
    demos/[slug].astro         # 상세 페이지 (맥락 설명 + "데모 열기" 버튼)
    projects/index.astro
    projects/[slug].astro
    writings/index.astro
    writings/[slug].astro
    writings/rss.xml.ts
    watchlist/index.astro
    about.astro
    404.astro
  lib/
    youtube.ts                 # URL → videoId 파싱, thumbnail URL 생성
    slug.ts                    # slug 파생/검증
  styles/
    tokens.css                 # Warm Archive 색·타이포 변수
public/
  demo-run/<slug>/             # 정적 HTML 데모 런타임 (상세 페이지와 URL 충돌 방지)
  fonts/pretendard/            # self-host WOFF2 subset
  images/og-default.png
  images/thumb-fallback.svg    # 썸네일 로드 실패 시 대체
```

**중요 (Codex 리뷰 반영):** `/demos/<slug>` 상세 페이지와 정적 데모 파일 URL이 충돌하지 않도록 정적 데모는 **`/demo-run/<slug>/`** 네임스페이스로 분리. Astro의 `build.format: 'directory'`가 `pages/demos/[slug].astro`를 `/demos/<slug>/index.html`로 출력하기 때문에 `public/demos/<slug>/index.html`과 겹칠 위험이 있어서임.

### Build / deploy

- `git push` → Vercel 자동 배포
- PR은 자동 프리뷰 URL 생성
- CI에서 `astro build` + 내부 링크 체크 실행

## 3. Content model

Astro v5 Content Collections, 각 컬렉션은 `glob()` loader + Zod 스키마. 핵심 필드는 `z.strictObject()`로 오타 차단, 확장용 `meta: z.record(z.unknown()).optional()` 슬롯으로 미래 필드 추가 자유.

**확장 원칙:**
- 정식 필드는 스키마 업데이트로 추가 (마이그레이션 없음 — 옵션 필드로 시작)
- 임시/실험용 메타데이터는 `meta: { ... }` 아래에 자유롭게 — 스키마 미검증

### Demos (`src/content/demos/*.mdx`)

```yaml
title: string            # 필수
description: string      # 필수 (한 줄)
demoPath: string         # 필수. "/demo-run/<slug>/" 형식만 허용 (정규식 검증)
date: date               # 필수. YYYY-MM-DD
thumbnail: string?       # 옵션
draft: boolean = false
meta: Record<string, unknown>?  # 확장 슬롯
```

### Projects (`src/content/projects/*.mdx`)

```yaml
title: string
description: string
date: date               # YYYY-MM-DD
thumbnail: string?
links:                   # 배열. 빈 배열 허용
  - type: "live" | "github" | "writeup" | "other"
    url: string (URL 검증)
    label: string?       # 옵션. 기본은 type별 고정 레이블
draft: boolean = false
meta: Record<string, unknown>?
```

### Writings (`src/content/writings/*.mdx`)

```yaml
title: string
description: string?     # 없으면 본문 첫 paragraph fallback
date: date               # YYYY-MM-DD
tags: string[]?
draft: boolean = false
meta: Record<string, unknown>?
```

본문은 MDX — 코드 블록, 이미지, 필요시 React 컴포넌트 삽입.

### Watchlist (`src/content/watchlist/*.mdx`)

```yaml
title: string            # 영상 제목 또는 라벨
url: string              # 필수. YouTube URL (watch/shorts/youtu.be만 허용. 플레이리스트 `list=` 파라미터만 있는 URL은 빌드 에러)
note: string?            # 한 줄 추천 이유
date: date               # YYYY-MM-DD
thumbnail: string?       # 없으면 url 파싱하여 자동 생성 (아래 YouTube 썸네일 규칙 참고)
tags: string[]?
draft: boolean = false
meta: Record<string, unknown>?
```

Watchlist는 **개별 상세 페이지 없음** — 카드 클릭 시 YouTube 새 탭.

#### YouTube 썸네일 규칙 (Codex 리뷰 반영)

`src/lib/youtube.ts`에서 다음 로직:

1. URL 파싱으로 videoId 추출
   - `https://www.youtube.com/watch?v=<id>` → `<id>`
   - `https://youtu.be/<id>` → `<id>`
   - `https://www.youtube.com/shorts/<id>` → `<id>`
   - 그 외(플레이리스트 only, 채널 링크 등) → **빌드 에러** (스키마 단계에서 거부)
2. 썸네일 URL: `https://i.ytimg.com/vi/<id>/hqdefault.jpg`
3. `<img onerror>`로 `/images/thumb-fallback.svg`로 자동 대체 — 삭제·비공개·지역 제한 대응

## 4. Pages

### `/` Home (Minimal Index)

- 이름 / 한 줄 소개
- 섹션 링크 5개: Demos · Projects · Watchlist · Writings · About
- 각 링크 옆 항목 수 표시 (`Demos  3 →`). **빈 섹션도 숨기지 않음** — 값은 0으로 표기
- 스크롤 없이 한 화면에 끝나는 밀도

### `/demos`, `/projects`, `/writings`, `/watchlist` (목록)

- 최신순 정렬 (`date` 내림차순, 동일 날짜는 slug 오름차순)
- `draft: true` 항목은 프로덕션 빌드에서 제외
- 빈 섹션은 "아직 없어요" 문구만 표시 (숨기지 않음)
- Demos/Projects: 썸네일 + 제목 + 한 줄 설명 + 날짜 카드 그리드
- Writings: 날짜 + 제목 + 설명 리스트 (블로그 인덱스 스타일)
- Watchlist: 썸네일 + 제목 + note + 날짜 카드 그리드. 카드 클릭 시 `url` 새 탭

### `/demos/<slug>`

- 메타 + 본문(맥락 설명 MDX) + "데모 열기" 버튼 → `demoPath` (예: `/demo-run/<slug>/`) 새 탭
- iframe 미사용 — 데모의 자체 스타일·스크립트 격리

### `/projects/<slug>`

- 메타 + 본문(배경·역할·배운 점 등) + 링크 버튼들(type별 아이콘 표시)

### `/writings/<slug>`

- 제목 · 날짜 · 본문 · (태그 있으면 하단 표시)

### `/about`

- MDX 한 장. 자기소개 · 연락처 · 외부 링크. 형식 자유

### Common

- 상단: Nav (이름/로고 + 5 섹션 링크)
- 하단: Footer (연도 + GitHub 링크)
- 모든 페이지에 `<title>`, `description`, OG 메타 자동 조립
- `/404.astro` — Warm Archive 톤, "여기엔 없어요 → 홈" 링크
- `/writings/rss.xml` — `@astrojs/rss` 사용
- `sitemap.xml` — `@astrojs/sitemap` 사용

## 5. Conventions (구현 전 확정)

### 5.1 Slug 규칙

- **source**: 파일명 (stem). 예: `hello-world.mdx` → slug = `hello-world`
- **형식**: `[a-z0-9-]+` (kebab-case). 대문자·공백·한글·점 금지
- **길이**: 1–60자
- **충돌**: 동일 컬렉션 내 동일 slug는 Astro가 빌드 시 에러 (기본 동작)
- **검증**: `src/lib/slug.ts`에서 파일명 정규화 + 경고 출력. 잘못된 이름은 build 시 fail

### 5.2 날짜/시간대

- **저장 포맷**: `YYYY-MM-DD` (date-only, 시각 없음). YAML date 타입
- **해석 시간대**: **KST (Asia/Seoul)** 고정. 정렬·RSS `pubDate`·구조화 데이터 모두 KST 자정 기준으로 ISO 확장
- **표시**: 한국어 날짜 포맷 (`2026년 4월 14일`) 또는 ISO (`2026-04-14`). 페이지별 상수
- **근거**: 개인용 단일 timezone, 배포 환경(Vercel) UTC 노이즈 방지

### 5.3 예약 프론트매터 키

컬렉션 간 충돌/Astro 예약 방지를 위해 다음 키는 사용자 정의 필드로 쓰지 않음:

- Astro 예약: `slug`, `id`, `body`, `collection`, `data`, `render`
- 허브 예약: 각 섹션 스키마에 정의된 필드 + `meta`
- `meta.*` 하위는 자유

### 5.4 이미지 정책

- **`src/` (최적화 대상)**: 본문 이미지, 썸네일 원본 → Astro `Image` 컴포넌트 경유. 자동 리사이즈·WebP 변환
- **`public/` (passthrough)**: OG 이미지, fallback SVG, 데모 런타임 자산, 폰트. 변환 없이 그대로 서빙
- 규칙: 썸네일·본문 이미지는 **`src/` 우선**. 정적 데모 내부 자산은 `public/demo-run/<slug>/` 아래에

### 5.5 폰트 로딩 (Pretendard)

- **self-host WOFF2 subset** (`public/fonts/pretendard/`) — CDN 의존성 제거, 프라이버시·안정성
- `<link rel="preload" as="font" crossorigin>`로 본문 weight(400, 600, 700) 3종만 프리로드
- `@font-face` `font-display: swap`
- JetBrains Mono도 동일 방식 (코드 weight 1종)
- fallback: `Inter` → system-ui

## 6. Operational concerns

- **빌드 실패 방지**: 로컬 `astro build` 확인 후 푸시. 스키마 검증·slug 형식·YouTube URL 파싱 실패가 모두 빌드 에러
- **Draft flow**: `draft: true` 프로덕션 제외, dev 서버에선 표시
- **SEO**: 공통 OG 이미지 + 페이지별 title/description 자동 조립. sitemap, RSS 기본 세팅. 트래킹 코드는 초기엔 없음
- **커스텀 도메인**: 결정되면 Vercel에 연결 (초기는 `*.vercel.app`)

## 7. Testing & CI

- **단위 테스트 없음** — 정적 콘텐츠 사이트라 비용 대비 가치 낮음. 단, `src/lib/youtube.ts`와 `src/lib/slug.ts`는 순수 함수라 가벼운 단위 테스트(vitest) 포함 (URL 파싱·엣지 케이스 회귀 방지)
- CI에서 실행:
  - `astro build` 성공 (스키마·타입·slug·URL 검증 포함)
  - 내부 링크 체크 (`astro-link-checker` 등 경량 도구)
  - `vitest run` (lib 함수만)
- 로컬 시각 확인은 `npm run dev`

## 8. Extensibility notes

- 새 콘텐츠 타입 추가 = `src/content.config.ts`에 컬렉션 + 스키마 추가 → `pages/<type>/*.astro` 작성
- 기존 스키마에 필드 추가 = 옵션 필드로 추가. `meta`에 있던 임시 필드를 정식 필드로 승격하는 절차
- 홈 레이아웃을 Minimal Index → Editorial/Dashboard로 바꾸는 건 `pages/index.astro` 하나만 교체
- 톤 변경은 `tokens.css`와 폰트 교체

## 9. Out of scope (now)

- 검색 기능 (콘텐츠 적을 땐 불필요, 많아지면 Pagefind 경량 추가)
- 다국어 — 필요해질 때 Astro i18n 라우팅으로 추가
- 댓글·리액션
- 뉴스레터·구독 관리
- 방문자 분석 도구 (필요해지는 시점에 별도 결정)
- Watchlist→Shelf 같은 섹션 리브랜딩 (실제 결정 시점에 별도 처리)

## 10. Implementation phasing (구현 플랜 단계에서 세부화)

Codex 리뷰 제안을 반영한 단계:

1. **Phase 1 — Foundation**: Astro v5 프로젝트 스캐폴드, `content.config.ts`, 라우트 구조, `demo-run` 네임스페이스, 404, Nav/Footer/BaseLayout
2. **Phase 2 — Content ingestion**: 네 컬렉션 스키마 + lib/youtube, lib/slug + 목록·상세 페이지, 썸네일 fallback
3. **Phase 3 — Design & polish**: Warm Archive 토큰, Pretendard self-host, 이미지 최적화, OG/sitemap/RSS, CI 링크 체크

각 Phase 말미에 `astro build` + Vercel 프리뷰 확인.
