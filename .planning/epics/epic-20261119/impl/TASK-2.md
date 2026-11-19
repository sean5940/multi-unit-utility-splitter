<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 공통 틀 PageShell, 첫 페인트 전 data-consent 로 가르는 하단 바 고정, 폭 600·960 넓은 화면 구성

## 판정 요약

- 만드는 것: `consent-layout.ts` 스텁을 채우고 `SiteHeader`·`PageShell`·`ActionBar` 를 새로 만든다. 네 페이지를 `PageShell` 로 싸고 옛 하단 틀 `BottomDock` 과 `--dock-h` 를 지운다. 정산 입력은 960 이상에서 두 단, 안내문은 세 열, 가격은 두 단이다. 계산·문구·Key 값·이벤트 호출은 그대로다. 영향 파일은 25개(신규 7·삭제 1)이고 batch 는 8개다. 화면 파일을 바꾸는 batch 는 4~7이다.
- 지금 판정할 것:
  - batch 순서: 새 부품(batch 2)을 화면 없이 먼저 커밋한다. `skills/commit` 「UI 커밋 단위」 와 어긋난다. 오케스트레이터가 정한 순서와 파일 5개 상한 때문이다. 부품은 batch 4 에서 화면에 나온다. 한 PR 로 나가 사용자에게 중간 상태가 보이지 않는다.
  - 호실 줄 폭 600 미만: 지금 두 줄을 한 줄 grid(이름·지난달·이번 달·삭제)로 바꾼다. 화면 명세 01 「폭 구간」 과 DESIGN.md Layout 이 둘 다 한 줄이다. 삭제 버튼은 DOM 자리(이름 뒤)를 두고 CSS 로 줄 끝에 놓는다(context 5절 「CSS 로만」). 그래서 보이는 순서와 Tab 순서(이름·삭제·지난달·이번 달)가 다르다.
  - 퇴실 페이지 본문 폭: task 는 「배치는 3·4차 그대로」 다. `<main>` 이 1120px 틀이라 본문을 30rem 열(`max-w-moveout`)로 감싼다. 머리줄과 왼쪽 선을 맞추려고 가운데 정렬 대신 왼쪽에 둔다.
  - 바 높이 기본값: ADR 2절은 「없는 환경은 160px·68px」, 6절은 `var(--action-bar-h, 0px)` 다. `html[data-consent="decided"]:has([data-action-bar])` 일 때만 68px 기본값을 쓴다. 바 없는 화면은 16px 만 둔다.
  - 본문 아래 여백 자리: ADR 6절은 `main` 이다. `main` 뒤에 바닥 법적 링크가 와서 `main` 에 두면 링크가 고정 바 밑에 깔린다. `body` 의 padding-bottom 에 둔다.
  - 동의 띠 줄 높이: DESIGN.md 계산(다섯 줄 91px, 띠 159px)은 줄 높이 약 1.4 다. 지금 `text-meta` 줄 높이 20px 로는 다섯 줄 띠가 168px 다. 띠 글에 `leading-snug`(1.375)를 단다. 글자 크기·문구는 그대로다.
  - 안내문 서버 HTML: hydration 전에는 지금처럼 본문 없이 머리줄·띠·빈 `<main>` 만 그린다. h1 은 hydration 뒤 두 갈래 모두에 단다(context 5절). `/notice` 의 `seo_static` 결과는 지금과 같다.
  - ADR 6절 자리와 다른 곳(context 5절대로): 안내문 틀은 `notice-view.tsx`, 가격 틀·h1·두 단 감싸개는 `app/pricing/page.tsx` 다. `PricingView` 는 고치지 않는다.
  - 퇴실 동의 문장 상수 `CONSENT_DATA_NOTE` 를 "use client" 파일에서 `app/moveout/page.tsx` 로 옮긴다. 서버 부품이 클라이언트 모듈 상수를 가져오면 값 대신 참조가 온다.
  - 화면 제목 h1 셋에 `tabIndex={-1}` 을 단다(ADR 6절 `PageShellProps` 주석).
- 남은 위험:
  - 폭 375 동의 띠가 다섯 줄을 넘어 고정 요소 높이 합이 166px 를 넘으면 멈춘다(`BLOCK_REASON=spec_gap`). 1~7차 인수 시험이 새 배치로 깨지면 시험을 고치지 않고 멈춘다. 둘 다 task N절 멈춤 조건이다.
  - `lib/consent-layout.ts` 는 서버 부품 `layout.tsx` 가 가져온다. 같은 파일이 `react` 에서 `useEffect` 를 이름으로 가져오면 Next 빌드가 서버 그래프 훅 금지로 실패할 수 있다(5절 리스크 1).
  - 스크롤 여백을 포커스 이동에 반영하지 않는 브라우저(Safari)는 인수 시험이 못 본다. S5 화면 검토가 한 번 본다.
  - 배치가 바뀌어 달 중간 입구가 첫 화면 안에 드는 방문이 늘 수 있다(7차 MET-01 분모). 시험 대상이 아니다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task 의 V 줄이 `V1 (integration, vitest):` 꼴이라 검사기가 V 를 못 읽었다(형식 밖). 통과로 세지 않고 V1~V10 배정 누락 없음과 게이트 값을 손으로 확인했다. `seo_static`·`ui_lint` 는 batch 8 에서 처음 돈다.
  - 래퍼 `--only` 가 e2e 를 받지 않으면(TASK-1 실측, 종료 코드 2) Playwright V 는 워커가 못 돌린다. 메인이 task V 의 에뮬레이터 명령으로 돌린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 쓰기 범위는 2절 표의 25개 경로와 이 문서다. V10 금지 경로(`test/`·`e2e/`·`.github/`·`lib/ux-keys.ts`·`analytics.ts`·`split.ts`·`storage.ts`·`notice.ts`·`preregister.ts`·`theme.ts`·`og.png/`·`sitemap.ts`·`robots.ts`·`package.json`)는 열지 않는다.
- A2: 판은 Next 16.4.6, React 19.3.1, Tailwind 4.3.5 다. 기준점은 `globals.css` 의 `@theme` 에 `--breakpoint-*: initial; --breakpoint-mid: 600px; --breakpoint-wide: 960px;` 로 둔다. 기본 기준점을 지워 `sm:`·`md:`·`lg:` 가 생기지 않게 한다. 지금 코드에 그 접두가 0건이다(grep 확인).
- A3: 색·면·선은 brief 4.9절 「프로젝트 DESIGN.md」 를 따른다. 새 색 값을 만들지 않고 TASK-1 의 역할 토큰(`bg-panel`·`bg-raised`·`border-divider` 등)만 쓴다. 치수는 `:root` 의 `--content-max: 1120px`·`--bill-col: 344px`·`--prereg-col: 448px` 와 `globals.css` 의 배치 유틸로 둔다. 화면 코드에 임의 값 클래스(`[...]`)를 쓰지 않는다. `w-70`(280px)·`h-12`·`h-14` 같은 기본 눈금 클래스는 쓴다.
- A4: 경계. `PageShell`·`SiteHeader` 는 지시문 없이 둔다. 서버 페이지(가격·퇴실)와 클라이언트 부품(정산 폼·안내문)이 함께 쓴다. `ActionBar`·`ConsentBanner` 는 "use client" 다. `SiteHeader` 는 `next/link` 의 `Link` 로 `/` 에 간다.
- A5: `ConsentBanner` 는 `useSyncExternalStore(subscribeConsent, getConsent, () => undefined)` 를 그대로 쓴다. 서버 스냅숏이 `undefined` 라 정적 HTML 에 띠가 늘 그려지고 hydration 뒤 동의가 정해져 있으면 빠진다. 띠가 빠지기 전 `<main>` top 은 `onConsentChange` 리스너 안에서 잰다. `setConsent` 가 리스너를 동기로 부르고 React 는 그 뒤에 커밋하므로 이 순서가 선다(5절 리스크 2).
- A6: 새 배치로 깨질 1~7차 인수 시험을 계획 세션이 찾지 못했다(context 0d 6절). 옆 단위 시험 가운데 틀 변경에 닿는 것은 `settlement-form.test.ts` 하나다(`ResizeObserver` stub 있음). 나머지 부품 시험은 부품을 직접 그려 무관하다.
- A7: 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다. 결함 수정 task 도 아니다.
- A8: 게이트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 로만 돌린다. 러너(vitest·playwright·eslint·tsc)를 직접 부르지 않는다. 중간 확인은 같은 래퍼의 `--only <시험 파일>` 이다.

## 2. 영향 파일

모든 경로를 Read·Glob 으로 확인했다. 신규 파일은 부모 디렉토리가 있는 것을 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/consent-layout.ts` | 수정 | 스텁 다섯 본문 채우기(ADR 6절) | read |
| `apps/web/lib/consent-layout.test.ts` | 신규 | V6 unit: 판정·속성·부트 스크립트·보정값·`useRootSizeVar` | read |
| `apps/web/components/site-header.tsx` | 신규 | 머리줄 `SiteHeader`(`01.site_name`) | read |
| `apps/web/components/page-shell.tsx` | 신규 | `PageShell`·`PageShellProps` | read |
| `apps/web/components/action-bar.tsx` | 신규 | `ActionBar`·`ActionBarProps`, `--action-bar-h` | read |
| `apps/web/components/page-shell.test.ts` | 신규 | 문서 순서, `actionBar` 없으면 바 없음, `consentNote` 전달 | read |
| `apps/web/app/globals.css` | 수정 | 기준점·치수 변수·틀 유틸·동의 배치 규칙·스크롤 여백·인쇄·배치 grid, 옛 `--dock-h`·`--container-content` 삭제 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 띠 자리(sticky)·Key·data 속성·마운트 effect·닫힘 순서·보정 | read |
| `apps/web/components/consent-banner.test.ts` | 신규 | V6 widget: 첫 렌더 띠, 정해진 저장소에서 마운트 뒤 없음 | read |
| `apps/web/app/layout.tsx` | 수정 | `<head>` 부트 스크립트 | read |
| `apps/web/components/subscribe-dialog.tsx` | 수정 | `max-w-content` → 창 전용 `max-w-dialog`(클래스 하나) | read |
| `apps/web/app/page.tsx` | 수정 | `<main>` 벗기기(JSON-LD 그대로) | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | `PageShell`·`ActionBar`, Key 셋, 두 단 grid, 제목 줄, `showBar` 삭제, 호실 표 머리 | read |
| `apps/web/components/settlement/bottom-bar.tsx` | 수정 | `01.bar_total_label`, 바 안쪽 여백, wide 오른쪽 280px | read |
| `apps/web/components/settlement/settlement-form.test.ts` | 수정 | V6 widget: 입력 없고 동의 전에도 `01.action_bar` | read |
| `apps/web/components/settlement/unit-row.tsx` | 수정 | 폰 한 줄·600 이상 한 줄 표, 라벨 시각 숨김 | read |
| `apps/web/components/settlement-file-bar.tsx` | 수정 | wide 제목 줄에서 버튼 폭(클래스만) | read |
| `apps/web/app/notice/page.tsx` | 수정 | `<main>` 벗기기 | read |
| `apps/web/components/notice/notice-view.tsx` | 수정 | `PageShell`·`ActionBar`(결과 있을 때), h1 두 갈래, 열 grid | read |
| `apps/web/components/notice/notice-view.test.ts` | 신규 | V6 widget: 결과 없으면 `02.action_bar` 없음 | read |
| `apps/web/app/pricing/page.tsx` | 수정 | `PageShell`, h1 Key, 두 단 grid, `BottomDock`·`ConsentBanner` 삭제 | read |
| `apps/web/app/moveout/page.tsx` | 수정 | `PageShell consentNote`, 30rem 열 | read |
| `apps/web/components/moveout-calculator.tsx` | 수정 | `BottomDock`·`ConsentBanner`·`CONSENT_DATA_NOTE` 삭제 | read |
| `apps/web/components/site-footer.tsx` | 수정 | 내용 틀 폭(`content-frame`) | read |
| `apps/web/components/settlement/bottom-dock.tsx` | 삭제 | `ActionBar` 로 바뀜(V10) | read |

**손대지 말 것**: A1 의 V10 금지 경로. TASK-1 이 정한 색 변수 값(TC-002 가 어긋난 쌍을 잡으면 그 쌍만 DESIGN.md 표 안에서 고친다). `components/pricing-view.tsx`·`components/pricing/*.tsx`·`notice-card.tsx`·`history-door.tsx`·`midmonth-door.tsx`·`settlement-screen.tsx`(틀과 무관해 고칠 것이 없다). 이벤트 호출 자리(`changeUnit` 의 `calc_start`, `HistoryDoor` 마운트, `MidmonthDoor` IntersectionObserver, `notice-card.tsx`·`lib/print.ts` 의 `notice_generate`, `pricing-view.tsx`·`settlement-form.tsx` 의 `pricing_view`). 2차 동의 Key·`data-sdlc-consent="accept"`·`loadGtag()` effect·`dataNote` prop. 모든 문구. `print:break-after-page`·`print:hidden`. 정산 파일 버튼 줄의 동작.

## 3. Commit 로드맵

batch 마다 파일 5개 이하다. 모든 batch 끝에 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 가 `GATE_VERIFY_RESULT=green` 이어야 커밋한다. 중간 확인은 같은 래퍼의 `--only <시험 파일>` 이다. e2e 를 받지 않으면(종료 코드 2) 미실행으로 적고 메인에 넘긴다. **[화면]** batch 는 끝에 `web_shot.py` 로 375·1280 을 찍어 brief 4.1~4.3 원문과 대조한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 배치 속성 로직과 단위 시험 | `apps/web/lib/consent-layout.ts`, `apps/web/lib/consent-layout.test.ts` | 래퍼 green. `--only apps/web/lib/consent-layout.test.ts` green(V6 unit). `--only apps/web/test/acceptance/epic-20261119-consent-layout.test.ts` green(TC-010) |
| 2 | 머리줄·공통 틀·하단 바 부품 | `apps/web/components/site-header.tsx`, `apps/web/components/page-shell.tsx`, `apps/web/components/action-bar.tsx`, `apps/web/components/page-shell.test.ts`, `apps/web/app/globals.css` | 래퍼 green. `--only apps/web/components/page-shell.test.ts` green |
| 3 | 동의 띠 자리·부트 스크립트·전역 배치 규칙 | `apps/web/components/consent-banner.tsx`, `apps/web/components/consent-banner.test.ts`, `apps/web/app/layout.tsx`, `apps/web/app/globals.css`, `apps/web/components/subscribe-dialog.tsx` | 래퍼 green. `--only apps/web/components/consent-banner.test.ts` green. `--only` 로 `test/acceptance/i5-consent-tab.test.ts`·`i6-pricing-consent.test.ts` green |
| 4 | [화면] 정산 입력 틀·두 단·늘 그리는 하단 바 | `apps/web/app/page.tsx`, `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement/bottom-bar.tsx`, `apps/web/components/settlement/settlement-form.test.ts`, `apps/web/app/globals.css` | 래퍼 green. `--only apps/web/components/settlement/settlement-form.test.ts` green. e2e `epic-20261119-fixed.spec.ts`(TC-005·006 의 `/`)·`epic-20261119-unchanged.spec.ts` |
| 5 | [화면] 호실 줄 표와 제목 줄 버튼 | `apps/web/components/settlement/unit-row.tsx`, `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/app/globals.css` | 래퍼 green. `--only apps/web/components/settlement-file-bar.test.ts`·`settlement-form.test.ts` green. e2e `epic-20261119-wide.spec.ts`(TC-003)·`i2-settlement.spec.ts` |
| 6 | [화면] 안내문 틀·열 grid | `apps/web/app/notice/page.tsx`, `apps/web/components/notice/notice-view.tsx`, `apps/web/components/notice/notice-view.test.ts` | 래퍼 green. `--only apps/web/components/notice/notice-view.test.ts` green. e2e `i2-notice.spec.ts`(인쇄 3쪽)·`i6-history-door.spec.ts`·`epic-20261119-wide.spec.ts`(TC-004 안내문) |
| 7 | [화면] 가격 두 단·퇴실 틀·바닥 링크 | `apps/web/app/pricing/page.tsx`, `apps/web/app/moveout/page.tsx`, `apps/web/components/moveout-calculator.tsx`, `apps/web/components/site-footer.tsx`, `apps/web/app/globals.css` | 래퍼 green. `--only apps/web/components/pricing-view.test.ts` green. e2e `epic-20261119-wide.spec.ts`(TC-004 가격)·`i3-moveout.spec.ts`·`i4-moveout.spec.ts`·`i6-pricing-consent.spec.ts` |
| 8 | 옛 하단 틀 지우기와 전체 검증 | `apps/web/components/settlement/bottom-dock.tsx`(삭제), `apps/web/app/globals.css` | 래퍼 전체 green(V9). V10 diff·grep 0. V8 `seo_static`·`ui_lint` 종료 코드 0. V1~V7 task 명령 전부 |

### Batch 1 상세 (로직)

- `consentLayoutFor`: `consent === "granted" || consent === "denied"` 면 `"decided"`, 아니면 `"pending"`.
- `applyConsentLayout`: `document.documentElement.setAttribute(CONSENT_LAYOUT_ATTR, consentLayoutFor(consent))`.
- `CONSENT_BOOT_SCRIPT`: `CONSENT_STORAGE_KEY`(analytics.ts 값 import)와 `CONSENT_LAYOUT_ATTR` 를 `JSON.stringify` 로 끼운 IIFE 한 줄. `try { v = localStorage.getItem(key) } catch {}` 뒤 `v === "granted" || v === "denied" ? "decided" : "pending"` 을 속성에 쓴다. 다른 문장은 넣지 않는다(gtag·dataLayer·script 삽입 없음).
- `scrollCompensation`: `mainTopAfter - mainTopBefore`.
- `useRootSizeVar`: `useEffect` 안에서 `typeof ResizeObserver === "undefined"` 이거나 `ref.current` 가 없으면 돌아간다. 있으면 관찰해 요소의 `offsetHeight` 를 px 값으로 `documentElement.style.setProperty(name, …)` 에 쓴다. 정리 때 `disconnect` 와 `removeProperty(name)`.
- 서버 그래프 주의(5절 리스크 1): batch 3 빌드가 「needs useEffect」 로 실패하면 batch 3 에서 이 파일을 `import * as React` 와 `React.useEffect` 로 바꾼다. 이 파일을 batch 3 에 더하고 `subscribe-dialog.tsx` 를 batch 7 로 옮긴다.
- 시험 `lib/consent-layout.test.ts`(`// @vitest-environment jsdom`): `consentLayoutFor` 세 값, `scrollCompensation(208, 48)` -160·`(48, 48)` 0·`(48, 208)` 160, `applyConsentLayout` 세 값 뒤 `dataset.consent`, 부트 스크립트를 `new Function` 으로 없음·granted·denied·`xyz`·`getItem` 예외별 실행한 뒤 속성, 실행 뒤 `window.dataLayer` 그대로와 `script[src]` 수 그대로, `ResizeObserver` 를 지운 전역에서 `useRootSizeVar` 를 쓰는 작은 부품을 `createRoot` 로 그려도 던지지 않고 변수가 없는 것. 있는 전역(가짜 관찰자)에서는 마운트 뒤 값이 써지고 언마운트 뒤 지워지는 것.

### Batch 2 상세 (부품)

- `globals.css`: `@theme` 기준점(A2), `:root` 치수 변수 셋, `@utility content-frame { width: 100%; margin-inline: auto; max-width: calc(var(--content-max) + 2 * var(--frame-pad)); padding-inline: var(--frame-pad); }`. `--frame-pad` 는 `:root` 16px, `@media (width >= 600px)` 24px, `(width >= 960px)` 32px. 폭 1280 에서 틀 안쪽 왼쪽이 80px 가 된다((1280 − 1184) / 2 + 32).
- `site-header.tsx`: `<header data-site-header className="border-b border-divider">` 안 `<div className="content-frame flex h-12 items-center wide:h-14">` 안 `<Link href="/" data-ux-key={uxKeys.epic2026111901SiteName} className="inline-flex min-h-11 items-center gap-2 text-label font-bold text-ink">`. 앞에 20px 선 아이콘(원과 바늘, `strokeWidth={1.75}`, `aria-hidden="true"`), 글은 `SERVICE_NAME`. 고정하지 않는다(sticky·fixed 금지, TC-005 가 고정 요소를 띠 하나로 센다).
- `page-shell.tsx`: 조각으로 `<SiteHeader />`, `<ConsentBanner dataNote={consentNote} />`, `<main data-ux-key={contentKey} className="content-frame pt-6 pb-8">{children}</main>`, `{actionBar}` 를 이 순서로 돌려준다. 감싸는 `div` 를 두지 않는다. 띠의 sticky 가 `body` 를 기준으로 붙게 하려는 것이다.
- `action-bar.tsx`: `<div ref data-action-bar data-ux-key={uxKey} className="z-10 bg-panel text-on-panel focus-on-panel dark:border-t dark:border-divider">` 안 `<div className="content-frame flex flex-col">{children}</div>`. `useRootSizeVar(ref, "--action-bar-h")`. 위치 클래스를 달지 않는다(CSS 가 정한다). 그림자 없음.
- 시험 `page-shell.test.ts`(jsdom): 문서 순서 `01.site_name` → 띠 버튼 `i2.01.consent_reject` → `main[data-ux-key]` → `[data-action-bar]`; `actionBar` 없으면 `[data-action-bar]` 0개; `consentNote` 가 띠 글에 있다; `01.site_name` 의 `href` `/`·글 「호실 공과금 정산기」; `ResizeObserver` 없이도 `ActionBar` 가 던지지 않는다.

### Batch 3 상세 (동의 띠·부트 스크립트·전역 규칙)

- `consent-banner.tsx`:
  - 뿌리 `<div ref data-consent-band data-ux-key={uxKeys.epic2026111901ConsentBand} className="sticky top-0 z-10 border-b border-divider bg-raised text-ink focus-on-paper">` 안 `<div className="content-frame flex flex-col gap-2 py-2">`. 글 `<p data-ux-key={uxKeys.epic2026111901ConsentText} className="text-meta leading-snug text-ink-muted">`. 버튼 둘은 클래스·Key·속성 그대로다.
  - 마운트 effect 하나 더: `applyConsentLayout(getConsent())`. `loadGtag()` effect 는 그대로 둔다.
  - `onConsentChange` 리스너: 지금 포커스 규칙을 그대로 먼저 한다. 이어서 `beforeRef.current = document.querySelector("main")?.getBoundingClientRect().top ?? null`.
  - `useLayoutEffect([consent])`: `consent` 가 granted·denied 이고 `beforeRef.current !== null` 이면 `applyConsentLayout(consent)`, `<main>` top 을 다시 재고 `window.scrollBy(0, scrollCompensation(before, after))` 를 한 번 부른 뒤 ref 를 비운다.
  - `useRootSizeVar(bannerRef, "--consent-band-h")`. 맨 위 주석(「하단에 붙는 띠」·「그리지 않는다」)을 새 동작으로 고쳐 쓴다.
- `layout.tsx`: `<html lang="ko" suppressHydrationWarning>` 안에 `<head><script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} /></head>`. metadata 그대로. `suppressHydrationWarning` 은 부트 스크립트가 hydration 전에 `<html>` 속성을 바꾸기 때문이다.
- `globals.css` 더하기:
  - `html[data-consent="decided"] [data-consent-band] { display: none }`
  - `html[data-consent="decided"] [data-action-bar] { position: fixed; bottom: 0; left: 0; right: 0 }`
  - `html:not([data-consent="decided"]) { scroll-padding-top: calc(var(--consent-band-h, 160px) + 8px) }`
  - `html[data-consent="decided"]:has([data-action-bar]) { scroll-padding-bottom: calc(var(--action-bar-h, 68px) + 16px) }`, 같은 조건의 `body { padding-bottom: 같은 값 }`(판정 요약). 바 없는 decided 페이지는 `scroll-padding-bottom: 16px`.
  - `body { overflow-anchor: none }`, `@layer base { main p { max-width: 40em } }`.
  - `@media print` 에 `[data-site-header], [data-consent-band], [data-action-bar] { display: none }`.
  - `@theme inline` 에 `--container-dialog: 30rem`. 옛 `--container-content` 와 `--dock-h` 규칙은 batch 8 까지 둔다(아직 옮기지 않은 화면이 쓴다).
- `subscribe-dialog.tsx`: `max-w-content` → `max-w-dialog`. 다른 글자는 바꾸지 않는다.
- 시험 `consent-banner.test.ts`(jsdom): ① 저장소에 granted 를 두고 `renderToString(createElement(ConsentBanner))` 에 `data-consent-band` 가 있다. 이어 `createRoot` 로 그리면 `[data-consent-band]` 0개, `dataset.consent` 가 `"decided"`. ② 빈 저장소에서 그리면 띠가 있고 `dataset.consent` 가 `"pending"`. ③ 「거절」 에 포커스를 두고 누르면 띠가 0개, `dataset.consent` 가 `"decided"`, `scrollBy` 호출 1회, 포커스가 `main h1`. ④ `dataNote` 를 주면 띠 글 끝 문장이 바뀐다.

### Batch 4 상세 (정산 입력 틀) [화면]

- `app/page.tsx`: `<main …>` 을 벗기고 `<SettlementScreen />` 만 둔다. JSON-LD `<script>` 그대로.
- `settlement-form.tsx`:
  - `<PageShell contentKey={uxKeys.epic2026111901Content} actionBar={<ActionBar uxKey={uxKeys.epic2026111901ActionBar}>…</ActionBar>}>` 로 돌려준다.
  - 바 안은 이력 입구 줄(`historyDoorShown` 일 때, `pt-2`)과 `<BottomBar>` 다. `consent`·`consentDecided`·`showBar`·`hasAnyInput`·`useSyncExternalStore` import 가운데 이제 안 쓰는 것을 지운다.
  - `ConsentBanner`·`BottomDock` import 를 지운다. `SubscribeDialog` 는 `<main>` 안 끝에 둔다.
  - 본문 구조(DOM 순서 그대로):
    - `<div className="settle-layout">` 안에 `settle-head` 묶음, 고지서 `section`, 호실 단 `div.settle-units` 를 둔다.
    - `settle-head` 묶음은 h1, 「다음 달 정산 시작」, 첫 방문 설명, `SettlementFileBar` 다. 지금의 `<header>` 를 `div` 로 바꾼다.
    - `settle-units` 는 호실 `section`, 오류·공용분 문장, 참고 금액 문장, 달 중간 입구, 퇴실 링크 문단을 싼다.
  - h1 에 `data-ux-key={uxKeys.epic2026111901ScreenTitle}`·`tabIndex={-1}`. 호실 h2 에 `uxKeys.epic2026111901UnitTitle`.
- `globals.css`: `.settle-layout` 은 600 미만·이상 모두 블록이다. `(width >= 960px)` 에서는 `display: grid; grid-template-columns: var(--bill-col) minmax(0, 1fr); column-gap: 48px; grid-template-areas: "head head" "bill units"; align-items: start`. `.settle-head` 는 grid 다(폰 `"title next" "desc desc" "files files"`, wide `"title next files" "desc desc desc"`). 자식 자리는 클래스로 건다.
- `bottom-bar.tsx`: 바깥 `div` 를 `flex items-center gap-4 py-2 wide:justify-end` 로 바꾼다(좌우 여백은 틀이 준다). 「합계」 `span` 에 `data-ux-key={uxKeys.epic2026111901BarTotalLabel}`. 버튼에 `wide:w-70 wide:flex-none` 을 더한다. 금액 노드 Key·문구·`disabled` 판정은 그대로다.
- `settlement-form.test.ts`: 시험 둘을 더한다. ① 빈 저장소에서 `01.action_bar` 1개, 그 안 `i2.01.notice_open` 이 `disabled`, 합계 글 「계산 전」. ② `01.screen_title` 은 `01.content` 안, `01.action_bar` 는 `main` 밖. 기존 시험이 머리줄·띠가 함께 그려져 깨지면 그 시험만 Key 로 찾게 고친다.
- 위험: TC-005 는 빈 첫 화면 375 에서 `i2.01.bill_month` 가 667 안에 온전히 있기를 본다. 계산상 약 460px 이다. `web_shot.py` 375 로 확인한다.

### Batch 5 상세 (호실 줄 표·제목 줄 버튼) [화면]

- `unit-row.tsx`:
  - `li` 에 `unit-row` 클래스를 단다. 이름·삭제 묶음 `div` 와 지난달·이번 달 묶음 `div` 에 `contents` 를 걸어 칸들을 `li` grid 의 직접 항목으로 만든다.
  - 폰 grid: `minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) 44px`, 자리 `"name prev curr remove" "error error error error" "result result result result"`.
  - 600 이상 grid: `120px 132px 132px minmax(0,1fr) 44px`, 자리 `"name prev curr result remove" "error …"`.
  - 칸 라벨 셋은 600 이상에서 `mid:sr-only` 다. 결과 줄 글 「사용량 {n}」 은 그대로다.
- `settlement-form.tsx`: 호실 표 윗선 `div` 안 `ul` 앞에 표 머리 `div`(`aria-hidden="true"`, `hidden mid:grid unit-row-head`)를 둔다. 글은 「이름」·「지난달」·「이번 달」 셋뿐이다(N절, 새 라벨 없음).
- `settlement-file-bar.tsx`: 버튼 둘에 `wide:flex-none wide:px-4`, 바깥 줄 `mt-3` 에 `wide:mt-0`. 동작·Key 그대로.
- `globals.css`: `.unit-row`·`.unit-row-head` grid 와 `.settle-head` 의 wide 버튼 자리. 칸 폭은 `globals.css` 안에서만 숫자로 쓴다.
- 위험: 7자리 눈금은 폰 한 줄 칸(약 90px)에서 칸 안으로 밀려 보인다. 값은 그대로다. 문서 가로 넘침이 생기면 멈추고 보고한다.

### Batch 6 상세 (안내문) [화면]

- `app/notice/page.tsx`: `<main>` 을 벗기고 `<NoticeView />` 만 둔다. metadata 그대로.
- `notice-view.tsx`:
  - `NoticeView` 가 hydration 전에는 `<PageShell contentKey={uxKeys.epic2026111902Content}>{null}</PageShell>` 을 그린다. 뒤에는 `<NoticeContent />` 를 그린다.
  - `NoticeContent` 의 두 갈래는 모두 `PageShell contentKey={…02Content}` 로 싼다. 결과 있음 갈래만 `actionBar` 를 준다.
  - `actionBar` 는 `<ActionBar uxKey={uxKeys.epic2026111902ActionBar}>` 다. 안은 `div.flex flex-col gap-2 py-2 wide:flex-row wide:items-center wide:justify-end` 이고 이력 입구, 「PDF 인쇄」(`wide:w-70`) 순서다.
  - h1 「세입자 안내문」(`02.screen_title`, `tabIndex={-1}`)을 결과 없음 갈래 맨 앞에도 둔다.
  - 안내문 `ul` 은 `mt-6 grid gap-4 mid:grid-cols-2 wide:grid-cols-3 print:block` 이다(`space-y-4` 삭제). `print:block` 은 grid 안에서 `break-after: page` 가 안 먹는 일을 막는다. `BottomDock`·옛 `print:hidden` 래퍼를 지운다(바 숨김은 전역 인쇄 규칙).
- 시험 `notice-view.test.ts`(jsdom): ① 빈 저장소 → `02.screen_title` 1개, `02.action_bar` 0개, `i2.02.notice_back` 있음. ② 계산되는 정산을 `saveSettlement` 로 둔 저장소 → `02.action_bar` 1개, 그 안에 `i2.02.notice_print`, `i2.02.notice_card` 가 호실 수만큼.

### Batch 7 상세 (가격·퇴실·바닥) [화면]

- `app/pricing/page.tsx`:
  - `<PageShell contentKey={uxKeys.epic2026111903Content}>` 로 싼다. 돌아가기 `Suspense`, h1(`03.screen_title`, `tabIndex={-1}`), 출시 예정 문장은 그대로다.
  - 그 뒤 `<div className="pricing-layout"><Suspense fallback={<PlanList selected={null} />}><PricingView /></Suspense></div>` 를 둔다.
  - `BottomDock`·`ConsentBanner` import 와 그 주석을 지운다.
- `globals.css`: `.pricing-layout` 은 960 이상에서 `display: grid; grid-template-columns: minmax(0, 1fr) var(--prereg-col); column-gap: 64px; align-items: start`. `PricingView` 조각의 `PlanList`·`PreregForm` 이 두 칸에 든다. 둘 다 `mt-6` 이라 윗선이 맞는다. `--container-moveout: 30rem` 을 `@theme inline` 에 더한다.
- `app/moveout/page.tsx`: `<main>` 을 벗기고 `<PageShell consentNote={CONSENT_DATA_NOTE}>` 로 싼다. 안을 `<div className="max-w-moveout">` 로 감싼다(판정 요약). `contentKey` 는 주지 않는다. 문장 상수를 이 파일로 옮긴다(글자 그대로).
- `moveout-calculator.tsx`: 끝의 `<BottomDock><ConsentBanner …/></BottomDock>`, 두 import, `CONSENT_DATA_NOTE` 상수를 지운다. 다른 줄은 손대지 않는다.
- `site-footer.tsx`: `footer` 의 `mx-auto w-full max-w-content px-4` → `content-frame`, `pb-8` 그대로.

### Batch 8 상세 (정리·전체 검증)

- `bottom-dock.tsx` 를 `git rm` 한다. `globals.css` 에서 `--dock-h` 주석·`html { scroll-padding-bottom: var(--dock-h…) }`·`body { padding-bottom: var(--dock-h…) }` 와 `--container-content`·그 주석을 지운다. `@media print` 의 `body { padding-bottom: 0 }` 은 남긴다.
- 끝 확인: V10 두 명령, 래퍼 전체(V9), `seo_static`·`ui_lint`(V8). V1~V7 은 4절 명령을 메인이 에뮬레이터로 돌린다.

## 4. 검증 매핑

래퍼가 `ultra.config.json` `gates`(release `build.command`·eslint·tsc·단위 vitest)를 한 번에 돌린다. 인수 시험은 래퍼 `--only` 나 task V 의 에뮬레이터 명령으로 돈다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 8 | integration | batch 1 에서 `--only` 로 TC-010 green. batch 8 에서 `npm run build` 뒤 에뮬레이터 감싸기로 한 번 더 | 검증의 tc_runners vitest 인수 시험 실행에서 TC-epic-20261119-010 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/epic-20261119-consent-layout.test.ts"`. |
| V2 | 5, 6, 7, 8 | integration | `epic-20261119-wide.spec.ts`. batch 5 에서 TC-003(정산 입력 1280 두 단·왼쪽 선·순서·주 행동 800 안), batch 6·7 에서 TC-004(안내문 세 열·가격 두 단·문단 80자 미만·가로 넘침 없음). batch 8 에서 파일 전체 | 같은 검증의 Playwright 실행에서 TC-epic-20261119-003·004 가 green 이다(must AC-epic-20261119-003·004). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-wide.spec.ts"`. |
| V3 | 3, 4, 6, 7, 8 | integration | `epic-20261119-fixed.spec.ts`. 세 화면 빈 저장소 375×667 에서 고정 요소가 띠 하나·높이 합 166 이하, `/` 의 바 `static`, Tab 순회 겹침 0, 거절 뒤 `fixed`·호실 줄 top 차 1 이하, 재방문 `toBeHidden`. 166 초과면 멈춤(`spec_gap`) | 같은 실행에서 TC-epic-20261119-005·006 이 green 이다(must AC-epic-20261119-005·006). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-fixed.spec.ts"`. |
| V4 | 4, 8 | integration | `epic-20261119-contrast.spec.ts`. 두 테마에서 글자 4.5:1, 입력 칸 경계 3:1, 포커스 링 `outlineWidth`·`outlineOffset` 2px. 머리줄 링크는 바탕 위 ink 링. 어긋난 쌍은 DESIGN.md 표 안에서만 고친다 | 같은 실행에서 TC-epic-20261119-002 가 green 이다(must AC-epic-20261119-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-contrast.spec.ts"`. |
| V5 | 4, 6, 7, 8 | integration | `epic-20261119-unchanged.spec.ts`. 375·1280 에서 호실 금액 셋, 달 중간 입구·창·Escape, 안내문 3장, 동의 뒤 `calc_start`·`notice_generate`·`pricing_view` 각 1개와 이름 집합 | 같은 실행에서 TC-epic-20261119-007 과 TC-epic-20261119-008(EVT-epic-20261119-01·02·03)이 green 이다(must AC-epic-20261119-007·008). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-unchanged.spec.ts"`. |
| V6 | 1 | unit | `lib/consent-layout.test.ts`: `consentLayoutFor` 세 값, `scrollCompensation` 반환값(-160·0·160), `applyConsentLayout` 뒤 속성, 부트 스크립트 저장 값 다섯 갈래와 gtag 미적재, `ResizeObserver` 없을 때 `useRootSizeVar` 무예외 | `cd apps/web && npx vitest run lib/consent-layout.test.ts components` 가 green 이고 새 단위 시험이 다음을 각각 본다. `consentLayoutFor` 세 값, `scrollCompensation` 반환값, `applyConsentLayout` 뒤 `<html>` 속성, `CONSENT_BOOT_SCRIPT` 를 저장 값(없음·granted·denied·깨진 값·읽기 예외)별로 실행한 뒤의 속성과 gtag 를 싣지 않는 것, `ResizeObserver` 가 없을 때 `useRootSizeVar` 가 던지지 않는 것, `ConsentBanner` 가 첫 렌더에 띠를 그리고 동의가 정해진 저장소에서는 마운트 뒤 띠가 DOM 에 없는 것, 정산 입력 화면의 하단 바가 입력이 없고 동의를 정하지 않았을 때도 그려지는 것, 안내문 화면에 결과가 없으면 `02.action_bar` 가 없는 것. |
| V6 | 2, 3, 4, 6 | widget | `page-shell.test.ts`(순서·바 조건부), `consent-banner.test.ts`(`renderToString` 띠 있음 → 정해진 저장소에서 마운트 뒤 0개, 거절 뒤 decided·`scrollBy` 1회·포커스 h1), `settlement-form.test.ts`(빈 저장소에서 `01.action_bar` 와 비활성 주 버튼), `notice-view.test.ts`(결과 없으면 `02.action_bar` 0개, 있으면 1개) | `cd apps/web && npx vitest run lib/consent-layout.test.ts components` 가 green 이고 새 단위 시험이 다음을 각각 본다. `consentLayoutFor` 세 값, `scrollCompensation` 반환값, `applyConsentLayout` 뒤 `<html>` 속성, `CONSENT_BOOT_SCRIPT` 를 저장 값(없음·granted·denied·깨진 값·읽기 예외)별로 실행한 뒤의 속성과 gtag 를 싣지 않는 것, `ResizeObserver` 가 없을 때 `useRootSizeVar` 가 던지지 않는 것, `ConsentBanner` 가 첫 렌더에 띠를 그리고 동의가 정해진 저장소에서는 마운트 뒤 띠가 DOM 에 없는 것, 정산 입력 화면의 하단 바가 입력이 없고 동의를 정하지 않았을 때도 그려지는 것, 안내문 화면에 결과가 없으면 `02.action_bar` 가 없는 것. |
| V7 | 4~8 | integration | 각 화면 batch 끝에 3절 e2e 를 `--only` 로(안 되면 메인). batch 8 에서 task 두 명령 전체. 특히 `i5-consent-tab`·`i6-history-door`(Tab·안내문 밀림 없음)·`i7-midmonth-door`·`i2-notice`(인쇄 3쪽). 깨지면 시험을 고치지 않고 이름·단언을 PR 에 적고 멈춤 | `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 에서 실패가 0 이다(1~7차 인수 시험과 TC-epic-20261119-001~010 전부. 특히 5·6차 다른 탭 동의, 6차 이력 입구 Tab·포커스·안내문 밀림 없음, 7차 달 중간 입구 노출, 2차 인쇄 쪽 나눔). |
| V8 | 8 | static | `seo_static.py`(정적 HTML h1 하나·본문 글·바닥 법적 링크)와 `ui_lint.py`(색 글자·임의 값) 종료 코드 0 | `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V9 | 1~8 | static | batch 마다 래퍼 `--base origin/epic/epic-20261119` 가 `GATE_VERIFY_RESULT=green`(build·eslint·tsc·단위 vitest). batch 8 에서 전체 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부(ADR-0008 7절 CIC-0029~0031 명령. release.json `build.command` 가 그 가운데 있다)가 green 이다. |
| V10 | 1~8 | static | batch 마다 `git diff --name-only` 가 2절 표 안인지 본다. batch 8 에서 task 두 명령 결과 0 | `git diff --name-only epic/epic-20261119...HEAD` 에 `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/analytics.ts`·`apps/web/lib/split.ts`·`apps/web/lib/storage.ts`·`apps/web/lib/notice.ts`·`apps/web/lib/preregister.ts`·`apps/web/lib/theme.ts`·`apps/web/app/og.png/`·`apps/web/app/sitemap.ts`·`apps/web/app/robots.ts`·`apps/web/package.json` 이 없다. `git grep -n -E "BottomDock\|--dock-h" -- apps/web/app apps/web/components` 의 결과가 없다. 부트 스크립트가 측정을 싣지 않는 것은 V1(TC-010)과 V6 단위 시험이 본다. |

## 5. 리스크·트레이드오프

- 리스크 1(서버 그래프의 훅 import): `layout.tsx` 가 `consent-layout.ts` 를 가져오고 그 파일에 `useRootSizeVar` 가 있다. Next 는 서버 그래프 모듈의 `import { useEffect } from "react"` 를 빌드 오류로 막을 수 있다. 대응: batch 3 래퍼의 build 단계가 판별한다. 실패하면 batch 1 상세의 대안(`React.useEffect`)으로 바꾸고 파일을 batch 3 에 더한다. `"use client"` 를 붙이는 길은 택하지 않는다. 그러면 서버가 받는 `CONSENT_BOOT_SCRIPT` 가 문자열이 아니게 된다.
- 리스크 2(닫힘 순서): `before` 는 띠가 DOM 에 있을 때 재야 한다. 같은 탭은 클릭 처리 안에서 리스너가 먼저 돌고 커밋은 처리 끝에 난다. 다른 탭은 외부 저장소 갱신이 microtask 에서 커밋된다. 대응: `consent-banner.test.ts` ③ 과 TC-006 「누르기 전후 호실 줄 top 차 1 이하」 가 판별한다.
- 리스크 3(띠 높이): 서체 대체로 글이 다섯 줄을 넘을 수 있다. 대응: `leading-snug` 와 `py-2`·`gap-2` 로 DESIGN.md 계산(159px)에 맞춘다. 넘으면 문구·글자 크기를 줄이지 않고 멈춘다.
- 리스크 4(인쇄 쪽 수): 안내문 grid 와 새 머리줄이 인쇄에 남으면 2차 PDF 3쪽 시험이 깨진다. 대응: `print:block` 과 전역 인쇄 숨김 규칙. 메인 실행 목록에 `i2-notice.spec.ts` 를 넣는다.
- 리스크 5(Tab 순서): 머리줄 링크가 Tab 맨 앞에 든다. 6·7차 `tabUntil(…, 30)` 은 Key 로 찾을 때까지 넘겨 28번 안이다(context 0d 6절).
- 리스크 6(공용 심볼 fan-in): graphify skip 사유는 MCP 연결 실패(`CONNECTION_CLOSED`)와 `.planning/graphify-out/graph.json` 부재다. 호출 수는 grep·Read 로 셌다. `BottomDock` 4곳(`settlement-form.tsx`·`notice-view.tsx`·`app/pricing/page.tsx`·`moveout-calculator.tsx`)은 모두 옮기고 batch 8 에서 지운다. `ConsentBanner` 3곳은 `PageShell` 한 곳으로 모이고 props 는 그대로다. `consent-layout.ts` export 호출은 인수 시험 하나다(대조군: 같은 grep 에 `lib/site` 호출 4곳이 잡혔다). `SettlementFileBar`·`BottomBar`·`UnitRow` 는 각 1곳이고 props 를 바꾸지 않는다. 모두 5 이하다.
- 리스크 7(에뮬레이터 포트): 8080·4173 충돌로 워커가 Playwright 를 못 돌릴 수 있다(TASK-1 실측). 6절에 미실행으로 적고 메인이 돌린다.
- 트레이드오프: 배치 치수를 `globals.css` 의 배치 클래스(`settle-layout`·`settle-head`·`unit-row`·`pricing-layout`)로 둔다. 화면 코드에서 grid 정의가 안 보이지만 임의 값 클래스 금지(ADR 2절)를 지킨다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `--only apps/web/test/acceptance/epic-20261119-consent-layout.test.ts` green(TC-010, batch 8 재확인 남음)<br>V6 충족(batch 1 몫: 판정 세 값·보정값·속성·부트 스크립트 다섯 갈래·gtag 미적재·ResizeObserver 없음) · unit `apps/web/lib/consent-layout.test.ts` 17개 green<br>V9 충족(batch 1 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 1 몫) · `git status` 변경 두 파일과 이 문서뿐 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 스텁 시그니처는 그대로 두고 본문만 채웠다. 호출처는 인수 시험 1곳(계획 5절 리스크 6) | 판별자 셋을 한꺼번에 망가뜨렸다(부트 스크립트 denied 빼기, 보정값 뺄셈 방향 뒤집기, 정리 때 `removeProperty` 빼기) → 4개 red(보정 -160·160, 부트 denied, 변수 지움) 뒤 복원해 green | 테스트: apps/web/lib/consent-layout.test.ts ← V6 — 케이스 17개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 5·화면 동작 11<br>테스트 이름: 제목 9개(표 4개 포함) 대조, "바를 내리면" → "바를 화면에서 빼면"<br>케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V6·결함 종류 대응. 속성 쓰기는 판정 함수와 겹치지 않게 두 값(decided·pending)만 남겼다. gtag 미적재 케이스는 V6 가 이름으로 요구한 동의 전 측정 차단이라 남겼고 같은 실행의 decided 속성을 양성 대조로 둔다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V6 충족(batch 2 몫: 틀 순서·바 조건부·띠 문장 전달) · widget `apps/web/components/page-shell.test.ts` 4개 green<br>V9 충족(batch 2 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 2 몫) · 바꾼 파일이 이 batch 다섯 개와 이 문서뿐 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 새 export 셋(`SiteHeader`·`PageShell`·`ActionBar`)이라 기존 호출처가 없다 | `PageShell` 을 두 군데 망가뜨렸다(띠 문장 전달 끊기, 하단 바를 본문 앞에도 그리기) → 순서·문장 2개 red 뒤 복원해 green | 테스트: apps/web/components/page-shell.test.ts ← V6 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V6·결함 종류 대응. 계획의 「ResizeObserver 없이 ActionBar 가 던지지 않는다」 케이스는 뺐다 — jsdom 에 ResizeObserver 가 없어 첫 케이스가 이미 그 조건에서 바를 그리고, 훅 판정은 `lib/consent-layout.test.ts` 가 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V6 충족(batch 3 몫: 서버 HTML 띠·정해진 저장소 마운트 뒤 띠 없음·거절 뒤 decided·보정 스크롤·포커스) · widget `apps/web/components/consent-banner.test.ts` 6개 green<br>V3 미충족 · 미실행 — 래퍼 `--only apps/web/e2e/acceptance/epic-20261119-fixed.spec.ts` 가 exit 2(partial_gate 가 e2e 를 받지 않음). 틀을 화면에 놓는 batch 4·6·7 전에는 TC-005·006 이 green 일 수 없다. 메인이 task V3 명령으로 돌린다<br>인수 vitest `i5-consent-tab.test.ts`·`i6-pricing-consent.test.ts`·`epic-20261119-consent-layout.test.ts` green(래퍼 `--only`)<br>V9 충족(batch 3 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`(첫 회 build red: 리스크 1 그대로 「needs useEffect」. 1절 대안대로 `consent-layout.ts` 를 `import * as React` 로 바꾸고 이 batch 에 더했다. `subscribe-dialog.tsx` 는 batch 7 로 넘겼다)<br>V10 충족(batch 3 몫) · 바꾼 파일이 `consent-banner.tsx`·`consent-banner.test.ts`·`layout.tsx`·`globals.css`·`consent-layout.ts` 와 이 문서뿐 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). `ConsentBanner` props 는 그대로다. `git grep` 호출처 4곳(`page-shell.tsx`·`settlement-form.tsx`·`moveout-calculator.tsx`·`app/pricing/page.tsx`), 시그니처 변경 없음 | 네 군데를 한꺼번에 망가뜨렸다(정해진 동의면 서버에서도 띠를 안 그리던 옛 판정 `consent !== null`, 마운트 때 배치 쓰기 빼기, 닫힌 뒤 배치 쓰기 빼기, `scrollBy` 빼기) → 5개 red(서버 HTML 띠·마운트 decided·마운트 pending·거절 뒤 decided·보정 스크롤), 포커스 시험만 green(그대로 둔 동작) 뒤 복원해 green | 테스트: apps/web/components/consent-banner.test.ts ← V6 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 6개 대조, "띠가 닫히고 배치가 decided 로 바뀐 뒤 스크롤을 한 번 맞추고 포커스가 화면 제목으로 간다" → 결과별 세 제목으로 나눔<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V6·결함 종류 대응. 계획 ③(거절 뒤 띠·decided·scrollBy·포커스)은 변이 하나가 한 묶음만 깨서 세 시험으로 나눴다. 계획 ④(dataNote 로 띠 끝 문장 바뀜)는 뺐다 — `page-shell.test.ts` 의 퇴실 문장 케이스가 같은 변이를 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V6 충족(batch 4 몫: 입력 없고 동의 전에도 정산 입력 하단 바를 그림) · widget `apps/web/components/settlement/settlement-form.test.ts` 21개 green(새 1개)<br>V3·V4·V5·V7 미충족 · 미실행 — 래퍼 `--only apps/web/e2e/acceptance/epic-20261119-fixed.spec.ts` 가 exit 2(partial_gate 가 e2e 를 받지 않음). 메인이 task V 명령으로 돌린다. 대신 인수 vitest 7개(`i2-settlement-file`·`i4-settlement-month`·`i5-consent-tab`·`i5-next-month`·`i6-history-door`·`i7-midmonth-door`·`epic-20261119-ui-lint`)를 래퍼 `--only` 로 돌려 green<br>V9 충족(batch 4 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 4 몫) · 바꾼 파일이 이 batch 다섯 개와 이 문서뿐<br>화면: `web_shot.py` 375·1280·375 다크 모두 가로 넘침 0·scrollY 0·콘솔 0. 375 첫 화면에 정산 월 칸이 온전히 든다(TC-005 위험 줄). 1280 제목 줄의 파일 버튼 글이 두 줄로 접힌다 — batch 5 의 `wide:flex-none` 몫 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). `BottomBar` props 는 그대로이고 호출처는 `settlement-form.tsx` 1곳. export 시그니처 변경 없음 | `BottomBar` 를 옛 조건처럼 입력이 있을 때만 그리게 망가뜨렸다(`form.billTotal !== ""` 감싸기) → 새 시험 1개 red(「안내문 만들기」 없음) 뒤 복원해 green | 테스트: apps/web/components/settlement/settlement-form.test.ts ← V6 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V6·조건부 렌더 대응. 계획 ②(「`01.screen_title` 은 `01.content` 안, `01.action_bar` 는 `main` 밖」)은 쓰지 않았다 — 자식 트리 모양 단언이라 test-conventions 「쓰지 않는 것」 이고 틀 순서는 `page-shell.test.ts` 가 본다. 기존 시험 20개는 머리줄·띠가 함께 그려져도 고칠 것이 없었다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 미충족 · 미실행 — `epic-20261119-wide.spec.ts`(TC-003)는 e2e 라 래퍼 `--only` 가 받지 않는다(batch 4 와 같은 exit 2). 메인이 task V2 명령으로 돌린다<br>V7 미충족 · 미실행 — `i2-settlement.spec.ts` 도 같은 사유. 대신 인수 vitest 7개(`i2-settlement-file`·`i4-settlement-month`·`i5-consent-tab`·`i5-next-month`·`i6-history-door`·`i7-midmonth-door`·`epic-20261119-ui-lint`)와 단위 `settlement-file-bar.test.ts`·`settlement-form.test.ts` 를 래퍼 `--only` 로 돌려 green<br>V9 충족(batch 5 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 5 몫) · 바꾼 파일이 이 batch 네 개와 이 문서뿐<br>화면: `web_shot.py` 375·1280·375 다크 모두 가로 넘침 0·scrollY 0·콘솔 0. 1280 에서 표 머리(이름·지난달·이번 달)와 칸이 맞고 제목 줄 오른쪽 파일 버튼 글이 한 줄이다. 결과가 든 줄은 캡처 경로에 입력을 넣을 수 없어 못 봤다(TC-003 이 본다)<br>계획과 다르게 간 곳: 호실 줄 grid 를 이름 자리(grid-template-areas) 대신 줄 번호로 놓았다. 이름 자리면 오류가 없을 때도 빈 줄 간격 12px 가 남는다. 폭 600 이상 칸 폭은 `minmax(72px,120px) minmax(88px,132px) minmax(88px,132px) minmax(112px,1fr) 44px` 다. 폭 600(본문 552)과 960(호실 단 504)에서는 고정 120·132·132 로 결과 칸이 76px·28px 까지 줄어 금액이 넘친다. 그래서 앞 세 칸이 줄고 결과 칸은 112px 를 남긴다. 1280 에서는 120·132·132 그대로다. 결과 줄 두 묶음에 `flex-wrap` 을 더해 좁은 칸에서 줄을 바꾼다. 오류 문장(`FieldError`)은 props 를 바꾸지 않으려고 `div.unit-error` 로 감쌌다 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). `UnitRow`·`SettlementFileBar`·`FieldError` props 그대로, export 시그니처 변경 없음 | 안 돌림: 이 batch 는 배치 클래스와 라벨 시각 숨김만 바꿨고 새 판정·새 시험이 없다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정을 새로 쓰거나 고치지 않았다(CSS 배치와 `mid:sr-only` 뿐). 칸 접근 이름은 라벨 요소를 그대로 두어 바뀌지 않았고 기존 단위·인수 vitest 가 green 이다. 폭 1280 배치는 V2 e2e(TC-003) 몫<br>주석 문체: 직역·의인화·자리 0건(`unit-row.tsx` 「grid 가 정한다」 → 「규칙에 있다」, `globals.css` 「이름으로 자리를 나누면」 → 「grid-template-areas 로 나누면」 으로 고쳤다) |
| 6 | V6 충족(batch 6 몫: 결과 없는 안내문은 `02.action_bar` 없음, 결과 있으면 바와 「PDF 인쇄」) · widget `apps/web/components/notice/notice-view.test.ts` 2개 green<br>V2·V3·V5·V7 미충족 · 미실행 — `i2-notice.spec.ts` 를 래퍼 `--only` 에 넣으니 exit 2(partial_gate 가 e2e 를 받지 않음). `epic-20261119-wide.spec.ts`(TC-004 안내문)·`epic-20261119-fixed.spec.ts`·`epic-20261119-unchanged.spec.ts`·`i6-history-door.spec.ts` 도 같은 사유다. 메인이 task V 명령으로 돌린다. 대신 인수 vitest 5개(`i2-notice`·`i6-history-door`·`notice`·`i5-consent-tab`·`epic-20261119-ui-lint`)를 래퍼 `--only` 로 돌려 green<br>V9 충족(batch 6 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 6 몫) · 바꾼 파일이 이 batch 세 개와 이 문서뿐<br>화면: `web_shot.py` `/notice` 375·1280·375 다크 모두 가로 넘침 0·scrollY 0·콘솔 0. 결과 없음 갈래에 머리줄·띠·h1·문장·노란 「입력으로 돌아가기」 순서. 결과 있는 세 열 화면은 캡처 경로에 저장소를 채울 수 없어 못 봤다(TC-004 가 본다)<br>계획과 다르게 간 곳: 결과 없음 갈래의 「입력으로 돌아가기」 에 `wide:w-70` 을 달았다. 폭 1280 에서 노란 버튼이 1120px 로 늘어났다. 결과 있음 바의 이력 입구는 `div.wide:flex-none` 으로 감쌌다. `HistoryDoor` 버튼이 `w-full` 이라 감싸지 않으면 폭 960 이상 한 줄에서 바 폭 대부분을 차지한다 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). `NoticeView` export 이름·props(없음) 그대로, 호출처 `app/notice/page.tsx` 1곳 | 결과 없음 갈래에도 `actionBar` 를 넘기게 망가뜨렸다 → 「계산한 정산이 없는 저장소로 안내문을 열면 하단 바를 그리지 않는다」 1개 red(바 1개) 뒤 복원해 green. 결과 있음 시험은 양성 대조라 따로 망가뜨리지 않았다 | 테스트: apps/web/components/notice/notice-view.test.ts ← V6 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V6·결함 종류 대응. 계획 ①의 `02.screen_title` 단언과 ②의 「카드가 호실 수만큼」 단언은 뺐다 — 둘 다 바 유무와 다른 결과이고 이 batch 가 바꾼 판정이 아니다. 결과 없음 문장 단언은 빈 갈래가 그려졌다는 확인(단언 시점)으로 남겼다<br>주석 문체: 직역·의인화·자리 0건(`notice-view.tsx` 「규칙이 먹게 한다」 → 「규칙이 듣지 않아 인쇄 때 grid 를 푼다」) |
| 7 | V2·V3·V5·V7 미충족 · 미실행 — `epic-20261119-wide.spec.ts`(TC-004 가격)·`i3-moveout.spec.ts`·`i4-moveout.spec.ts`·`i6-pricing-consent.spec.ts` 는 e2e 라 래퍼 `--only` 가 받지 않는다(batch 6 과 같은 exit 2). 메인이 task V 명령으로 돌린다. 대신 단위 `pricing-view.test.ts` 와 인수 vitest 6개(`i6-pricing-consent`·`i3-moveout`·`i4-moveout`·`i5-consent-tab`·`i3-build`·`epic-20261119-ui-lint`)를 래퍼 `--only` 로 돌려 green. 같은 실행의 `i2-pricing.test.ts` 1개는 red 다 — `FIRESTORE_EMULATOR_HOST` 가 없어 사전 등록 저장을 못 읽었다. 에뮬레이터 감싸기가 필요한 시험이고 이 batch 가 바꾼 배치와 무관하다<br>V9 충족(batch 7 몫) · static 래퍼 `GATE_VERIFY_RESULT=green checks=4`<br>V10 충족(batch 7 몫) · 바꾼 파일이 이 batch 다섯 개와 batch 3 에서 넘어온 `subscribe-dialog.tsx`(`max-w-content` → `max-w-dialog` 한 단어), 이 문서뿐<br>화면: `web_shot.py` `/pricing`·`/moveout` 375·1280·375 다크 모두 가로 넘침 0·scrollY 0·콘솔 0. 가격 1280 은 왼쪽 단 80~688(608px), 64px 띄우고 사전 등록 단 752~1200(448px), 두 단 윗선이 같다. 퇴실 1280 은 30rem 열이 머리줄과 같은 80px 선에서 시작한다. 바닥 링크도 두 화면에서 80px 선이다 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). export 시그니처 변경 없음(`MoveoutCalculator` props 그대로). 지운 것은 파일 안 상수 `CONSENT_DATA_NOTE`(export 아님)와 `BottomDock`·`ConsentBanner` 호출 두 곳 | 안 돌림: 새 판정·새 시험이 없다. 배치 클래스와 감싸개, 문장 상수 옮기기뿐이다 | 테스트: 미작성 — 결함 종류 다섯에 드는 판정을 새로 쓰거나 고치지 않았다(가격 두 단 grid·퇴실 열 폭·바닥 링크 틀 클래스·띠 문장 상수 자리 옮김). 퇴실 띠 끝 문장 전달은 `page-shell.test.ts` 의 문장 케이스가 이미 본다. 폭 1280 두 단은 V2 e2e(TC-004) 몫<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V8 충족 · static `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`, `ui_lint.py apps/web` 종료 코드 0(출력 없음). 빌드는 래퍼 build 단계가 했다<br>V9 충족 · static 래퍼 `--only` 없이 `GATE_VERIFY_RESULT=green checks=4`(build·eslint·tsc·단위 vitest)<br>V10 충족 · `git grep -n -E "BottomDock\|--dock-h" -- apps/web/app apps/web/components` 결과 없음. `git diff --name-only origin/epic/epic-20261119...HEAD` 에 금지 경로 없음(2절 표 파일과 이 문서뿐)<br>V1 부분 충족 · 인수 vitest `epic-20261119-consent-layout.test.ts`(TC-010) green(래퍼 `--only`). 에뮬레이터 감싸기 명령은 메인 몫<br>V2·V3·V4·V5·V7 미충족 · 미실행 — Playwright 인수 시험은 래퍼 `--only` 가 받지 않는다(exit 2). 메인이 task V 명령으로 돌린다. 대신 에뮬레이터가 필요 없는 인수 vitest 16개를 래퍼 `--only` 로 돌려 green. `i2-pricing`·`preregister`·`rules` 는 `FIRESTORE_EMULATOR_HOST` 가 있어야 돌아 넣지 않았다<br>화면: `web_shot.py` 네 화면 375·1280·375 다크 모두 가로 넘침 0·scrollY 0·콘솔 0(`WEB_SHOT_RESULT=ok shots=12`). 폭 375 동의 띠는 세 화면 모두 세 줄, 약 123px 로 166px 안이다 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 지운 export `BottomDock` 의 호출처는 batch 4·6·7 에서 모두 옮겨 0곳(`git grep` 결과 없음). 대조군으로 같은 grep 에 `PageShell` 을 넣으면 호출처 4곳이 잡힌다 | 안 돌림: 지우기만 한 batch 라 새 판정·새 시험이 없다 | 테스트: 미작성 — 옛 하단 틀 파일과 쓰이지 않는 CSS 변수·규칙을 지웠을 뿐 결함 종류 다섯에 드는 판정을 새로 쓰거나 고치지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/infra/firebase-gcp.md`.
- 점검한 줄과 클래스는 착수 시점 `a9be50f`(TASK-1 머지) 기준이다. 앞 batch 가 줄을 옮기면 클래스 문자열로 찾는다.
- task 2절이 범위로 적었지만 고칠 것이 없는 파일: `notice-card.tsx`(폭·위치 클래스가 없다. grid 항목으로 그대로 든다), `components/pricing-view.tsx`·`components/pricing/*.tsx`(두 단 grid 는 `page.tsx` 의 감싸개가 맡고 `PlanList`·`PreregForm` 의 `mt-6` 이 같아 윗선이 맞는다).
- 멈춤 조건은 판정 요약 남은 위험 첫 줄이다. 통과시키려고 띠나 바를 옛 자리에 남기지 않는다.
