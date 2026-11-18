# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 2절 코드 블록은 원문 그대로다. TASK-1·TASK-2 context 도 ADR-0008 6절 시그니처 전문으로 이 파일 2절을 가리킨다.

- 원본: Product `decisions/adr/0008-theme-tokens-page-shell-consent-layout.md` (git_blob `eac6c05562b03eafac59eb5e30d539d3e781d4e0`)
- 원본: Product `epics/epic-20261119/ux/keys.md` (git_blob `7a45b4be2b5bb679c97f0dea1225a71e156450a8`)

## 1. 스텁 규칙(이 task 가 만드는 것)

ADR-0008 6절 시그니처 가운데 인수 시험이 import 하는 것만 스텁으로 만든다. 스텁은 타입 기본값을 돌려주고 던지지 않는다. 인수 시험(TC-epic-20261119-010)이 이 값으로 assertion 실패가 나야 한다.

| export (`apps/web/lib/consent-layout.ts`) | 스텁 본문 |
|---|---|
| `type ConsentLayout = 'pending' \| 'decided'` | 타입 그대로 |
| `const CONSENT_LAYOUT_ATTR = 'data-consent'` | ADR 값 그대로(상수) |
| `consentLayoutFor(consent: Consent \| null): ConsentLayout` | 늘 `'pending'` |
| `applyConsentLayout(consent: Consent \| null): void` | 아무것도 하지 않는다 |
| `const CONSENT_BOOT_SCRIPT: string` | `''`(빈 글자) |
| `scrollCompensation(mainTopBefore: number, mainTopAfter: number): number` | 늘 `0` |
| `useRootSizeVar(ref, name): void` | 아무것도 하지 않는다(훅을 부르지 않는다) |

- `Consent` 는 `apps/web/lib/analytics.ts` 의 `export type Consent = "granted" | "denied"` 를 타입으로만 가져온다(`import type`). `CONSENT_STORAGE_KEY`(`"muus.consent.v1"`)도 그 파일에 있다. 스텁은 쓰지 않는다.
- `apps/web/lib/site.ts` 에는 `export const SITE_NAME = "호실 공과금 정산기"` 가 이미 있다. `export const SERVICE_NAME = SITE_NAME` 을 더한다.
- `apps/web/lib/theme.ts`·`components/site-header.tsx`·`page-shell.tsx`·`action-bar.tsx` 는 인수 시험이 import 하지 않아 이 task 가 만들지 않는다(TASK-1·TASK-2).

## 2. ADR-0008 6절 공개 API 시그니처(전문)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001~0007 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 달고 앞 증분 Key 는 값 그대로다.

```text
apps/web/app/globals.css                             // 테마 파일. 색 값이 있는 유일한 자리
  :root { --canvas --raised --ink --ink-muted --action --on-action --hairline --divider --error
          --panel --on-panel --on-panel-muted --panel-raised --selected --on-selected --scrim --dialog-shadow }
    // 값은 DESIGN.md 색 역할 표 라이트 열. @media (prefers-color-scheme: dark) 의 :root 가 같은 이름에 다크 열을 넣는다
  shadcn 변수: --background=canvas --foreground=ink --card·--popover=raised --primary=action --primary-foreground=on-action
               --muted-foreground=ink-muted --border·--input=hairline --ring=ink --destructive=error
  폭 기준점: mid 600px, wide 960px (Tailwind 테마에 더한다)
  치수 변수: --content-max: 1120px, --bill-col: 344px, --prereg-col: 448px
  html[data-consent="decided"] [data-consent-band] { display: none }
  html[data-consent="decided"] [data-action-bar]   { position: fixed; bottom: 0; left: 0; right: 0 }
  html:not([data-consent="decided"]) { scroll-padding-top: calc(var(--consent-band-h, 160px) + 8px) }
  html[data-consent="decided"]       { scroll-padding-bottom: calc(var(--action-bar-h, 0px) + 16px) }
    // main 의 padding-bottom 도 decided 일 때 같은 값. body { overflow-anchor: none }
  @media print: 머리줄·동의 띠·버튼·하단 바를 숨기고 라이트 값으로 찍는다(2차 인쇄 규칙 그대로)

apps/web/lib/theme.ts                                // 새로. 테마 파일(색 리터럴 허용). 메타 색이 필요할 때만 쓴다
  export const THEME_COLOR_LIGHT = '#E3E6E8'         // DESIGN.md canvas
  export const THEME_COLOR_DARK = '#22282E'          // DESIGN.md dark-canvas

apps/web/lib/consent-layout.ts                       // 새로. DOM 속성 하나만 다루는 작은 모듈
  export type ConsentLayout = 'pending' | 'decided'
  export const CONSENT_LAYOUT_ATTR = 'data-consent'  // <html> 에 단다
  export function consentLayoutFor(consent: Consent | null): ConsentLayout
    // 'granted' | 'denied' -> 'decided', null -> 'pending'. 순수 함수
  export function applyConsentLayout(consent: Consent | null): void
    // document.documentElement 의 data-consent 를 consentLayoutFor(consent) 로 쓴다
  export const CONSENT_BOOT_SCRIPT: string
    // <head> 인라인 스크립트 본문. localStorage[CONSENT_STORAGE_KEY] 가 'granted'|'denied' 면 data-consent='decided',
    //   아니거나 읽다가 예외면 'pending'. 다른 일은 하지 않는다(gtag 를 싣지 않는다)
  export function scrollCompensation(mainTopBefore: number, mainTopAfter: number): number
    // 반환값 = mainTopAfter - mainTopBefore (띠가 빠져 main 이 올라간 만큼 음수). window.scrollBy(0, 값) 에 그대로 넘긴다. 순수 함수
  export function useRootSizeVar(ref: React.RefObject<HTMLElement | null>, name: '--consent-band-h' | '--action-bar-h'): void
    // ResizeObserver 로 ref 요소의 높이(px)를 documentElement.style 의 name 에 쓴다. 언마운트 때 그 변수를 지운다.
    //   ResizeObserver 가 없으면 아무것도 하지 않는다(CSS 기본값을 쓴다)

apps/web/lib/site.ts                                 // 새로(같은 값의 상수가 이미 있으면 그것을 여기로 옮겨 내보낸다)
  export const SERVICE_NAME = '호실 공과금 정산기'

apps/web/components/site-header.tsx                  // 새로. 세 화면과 퇴실 페이지 공통 머리줄
  export function SiteHeader(): JSX.Element
    // <header> 안에 <a href="/" data-ux-key="ux.epic_20261119.01.site_name"> 계량기 아이콘(aria-hidden) + SERVICE_NAME </a>.
    //   고정하지 않는다. 높이 48px(wide 56px). 머리줄의 첫 요소이고 왼쪽 끝이 내용 틀 왼쪽 끝과 같다

apps/web/components/page-shell.tsx                   // 새로
  export interface PageShellProps {
    contentKey?: string            // <main> 의 data-ux-key (예: 'ux.epic_20261119.01.content'). 퇴실 페이지는 주지 않는다
    consentNote?: string           // ConsentBanner 의 dataNote 로 넘긴다(3차 퇴실 페이지 문장). 없으면 2차 문구
    actionBar?: React.ReactNode    // <ActionBar> 요소. 없으면 바를 그리지 않는다
    children: React.ReactNode      // <main> 안. 화면 제목(h1, tabIndex -1)부터
  }
  export function PageShell(props: PageShellProps): JSX.Element
    // 문서 순서: <SiteHeader /> → <ConsentBanner dataNote={consentNote} /> → <main data-ux-key={contentKey}> → {actionBar}

apps/web/components/action-bar.tsx                   // 새로. 2차 하단 고정 바의 바깥 틀을 이 부품으로 옮긴다
  export interface ActionBarProps {
    uxKey: string                  // 'ux.epic_20261119.01.action_bar' | 'ux.epic_20261119.02.action_bar'
    children: React.ReactNode      // 이력 입구 줄(있으면 맨 위), 합계, 주 버튼. 안쪽 요소의 Key 는 앞 증분 그대로
  }
  export function ActionBar(props: ActionBarProps): JSX.Element
    // <div data-action-bar data-ux-key={uxKey}>. panel 바탕. 위치는 CSS 가 정한다(pending: static, decided: fixed bottom 0).
    //   useRootSizeVar(ref, '--action-bar-h'). 안쪽은 내용 틀 폭, wide 에서 합계·주 버튼(280px)을 오른쪽에 둔다

apps/web/components/consent-banner.tsx               // ADR-0003·0005 시그니처 그대로, 그리는 자리와 첫 렌더만 바뀐다
  export function ConsentBanner(props?: { dataNote?: string }): JSX.Element | null
    // 첫 렌더(정적 HTML 포함)는 늘 띠를 그린다: <div data-consent-band data-ux-key="ux.epic_20261119.01.consent_band">
    //   안에 <p data-ux-key="ux.epic_20261119.01.consent_text"> 와 같은 꼴의 보조 버튼 둘(i2.01.consent_reject,
    //   i2.01.consent_accept + data-sdlc-consent="accept"). position: sticky; top: 0.
    // 마운트 effect: applyConsentLayout(getConsent()). getConsent() !== null 이면 null 을 그린다(DOM 에서 빠진다).
    // 버튼·onConsentChange(어느 origin 이든): ADR-0005 포커스 규칙 → main top 을 잰다 → 띠를 뺀다 →
    //   applyConsentLayout(consent) → layout effect 에서 window.scrollBy(0, scrollCompensation(before, after)).
    // useRootSizeVar(ref, '--consent-band-h')

apps/web/app/layout.tsx
  // <head> 에 <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} /> 를 스타일보다 앞에 둔다.
  // metadata·JSON-LD·사이트맵은 그대로(spec 5절)

apps/web/components/settlement/settlement-form.tsx   // ADR-0005~0007 위에 틀만 바꾼다
  // <PageShell contentKey="ux.epic_20261119.01.content" actionBar={<ActionBar uxKey="ux.epic_20261119.01.action_bar">…</ActionBar>}>
  // h1 에 data-ux-key 'ux.epic_20261119.01.screen_title', 호실 절 h2 에 '…01.unit_title', 바 안 「합계」 에 '…01.bar_total_label'.
  // 문서 순서는 UX-epic-20261119-01 1절 「폭 구간」 그대로. 고지서 묶음과 호실 묶음을 grid 두 칸에 놓는다(wide).
  // 계산·저장·입구·창·이벤트 호출은 한 줄도 바꾸지 않는다
apps/web/app/notice/page.tsx                         // 안내문 화면을 그리는 클라이언트 부품(ADR-0006 과 같은 자리)
  // <PageShell contentKey="ux.epic_20261119.02.content" actionBar={결과가 있으면 <ActionBar uxKey="ux.epic_20261119.02.action_bar">}>
  // h1 에 '…02.screen_title'. 안내문 목록은 한 열 / mid 두 열 / wide 세 열 grid, 호실 순서 그대로
apps/web/components/pricing-view.tsx                 // ADR-0006·0007 위에 틀만 바꾼다
  // <PageShell contentKey="ux.epic_20261119.03.content">. h1 에 '…03.screen_title'. wide 에서 가격표·목록 단과 사전 등록 단
apps/web/app/moveout/page.tsx                        // <PageShell consentNote={3차 문장}>. 배치는 3·4차 그대로(이번 AC 는 재지 않는다)

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 13개를 더한다(예: 'ux.epic_20261119.01.site_name' -> epic2026111901SiteName).
    // 1~7차 항목은 그대로 둔다
```

응답 타입 변경 문단 원문:

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `SettlementInput`·`SplitResult`·정산 파일 꼴·`AnalyticsEvent`·`SubscribeDialogVariant` 는 그대로다. 새 부품의 prop 은 새 타입이고 `ConsentBanner` 의 prop 은 그대로다. 그래서 값을 통째로 견주는 1~7차 시험은 컴파일과 값이 그대로다. 깨지는 것은 화면 꼴을 단언한 시험이다: (가) `ConsentBanner` 가 동의 전에만 그려진다고 보고 첫 렌더 결과가 `null` 인지 동기로 본 단위 시험, (나) 동의 띠나 하단 바의 위치(`fixed`·화면 아래)를 본 시험, (다) 옛 색 클래스·480px 한 단을 본 시험, (라) 스크린샷 비교. S4a 는 이런 시험을 고치는 일을 그 화면을 바꾸는 task(QA 소유 시험이면 QA task) 범위에 넣는다. 통과시키려고 띠를 옛 자리에 남기지 않는다.

## 3. 이번 에픽 UX Key 13개(레지스트리 순서)와 상수 이름

이름 규칙은 `lib/ux-keys.test.ts` 의 `deriveName` 과 같다: 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다. 값은 `ux/keys.md` 2절 UXKEY 칸에서 `uxkey:` 를 뗀 글자다.

| 순서 | 값 | 상수 이름 | 화면 |
|---|---|---|---|
| 1 | `ux.epic_20261119.01.site_name` | `epic2026111901SiteName` | 01 |
| 2 | `ux.epic_20261119.01.screen_title` | `epic2026111901ScreenTitle` | 01 |
| 3 | `ux.epic_20261119.01.content` | `epic2026111901Content` | 01 |
| 4 | `ux.epic_20261119.01.unit_title` | `epic2026111901UnitTitle` | 01 |
| 5 | `ux.epic_20261119.01.consent_band` | `epic2026111901ConsentBand` | 01 |
| 6 | `ux.epic_20261119.01.consent_text` | `epic2026111901ConsentText` | 01 |
| 7 | `ux.epic_20261119.01.action_bar` | `epic2026111901ActionBar` | 01 |
| 8 | `ux.epic_20261119.01.bar_total_label` | `epic2026111901BarTotalLabel` | 01 |
| 9 | `ux.epic_20261119.02.screen_title` | `epic2026111902ScreenTitle` | 02 |
| 10 | `ux.epic_20261119.02.content` | `epic2026111902Content` | 02 |
| 11 | `ux.epic_20261119.02.action_bar` | `epic2026111902ActionBar` | 02 |
| 12 | `ux.epic_20261119.03.screen_title` | `epic2026111903ScreenTitle` | 03 |
| 13 | `ux.epic_20261119.03.content` | `epic2026111903Content` | 03 |

- 화면별 개수: 01 여덟, 02 셋, 03 둘. 값 꼴은 `^ux\.epic_20261119\.(01|02|03)\.[a-z][a-z0-9_]*$` 다.
- Key 설명과 문구는 `../brief.md` 4.1~4.3절 표다.

## 4. 지금 코드에서 본 것(계획 세션)

- `apps/web/lib/ux-keys.ts` 는 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개로 110개이고 맨 끝 묶음이 `// UX-i7-01 정산 입력 달 중간 입구 (3)` 이다. 객체는 `as const satisfies { readonly [id: string]: string }` 로 닫힌다.
- `apps/web/lib/ux-keys.test.ts` 는 접두 상수 `I2_PREFIX`~`I7_PREFIX` 로 묶음을 나누고 「이번 에픽 UX Key」 describe 가 7차 셋을 본다. 전체 개수(110), 「어느 묶음에도 들지 않는 값이 없다」, 이름 규칙, 값 중복 없음을 본다. 이번 접두는 `ux.epic_20261119.` 이다.
- Tailwind 는 v4(`tailwindcss` 4.3.5, `globals.css` 의 `@theme inline`), Next 16.4.6 정적 내보내기, React 19 다.
