# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 코드 블록은 원문 그대로다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 타입과 상수는 2절 원문 그대로다.

| export | 스텁 본문 |
|---|---|
| `FIXED_BASIS_DAYS` | `30`(ADR 값) |
| `emptyMoveoutInput()` | 2절 주석의 빈 입력 그대로(unitName `''`, 날짜 `''`, utility `'electric'`, basis `'meter'`, dayRule `'actual'`, 숫자 칸 모두 `null`) |
| `calcMoveout(input)` | `{ ok: false, reason: 'invalid', errors: [] }` |
| `daysInMonth(date)` | `0` |
| `occupiedDays(start, end)` | `0` |
| `firstDayOfMonth(date)` | `''` |
| `utilityUnit(utility)` | `''` |
| `MOVEOUT_REFERENCE_NOTE`·`MOVEOUT_PATH` | ADR 값 |
| `buildMoveoutNotice(result, pageUrl)` | `''` |
| `moveoutPageUrl(siteUrl)` | `null` |
| `MOVEOUT_REFERRAL_KEY`·`MOVEOUT_REFERRAL_TTL_MS` | ADR 값 |
| `markMoveoutReferral(now?)` | 아무것도 하지 않는다 |
| `consumeMoveoutReferral(now?)` | `false` |
| `isOrganicSearchLanding(referrer, search)` | `false` |
| `moveoutParams(input)` | `{ basis: 'meter', utility: 'electric' }` |
| `AnalyticsEvent`(합집합) | 2절 원문대로 항목 여덟을 더하고 `pricing_view.source` 에 `'moveout'` 을 더한다(타입만, 보내는 코드 없음) |
| `onConsentChange(listener)` | listener 를 부르지 않고 아무것도 하지 않는 해제 함수 `() => {}` 를 돌려준다 |
| `PricingSource`·`MOVEOUT_PRICING_HREF` | ADR 값 |
| `parsePricingSource(value)` | `null` |

- `calcMoveout` 이 `incomplete` 를 돌려주지 않는 까닭은 task N절에 있다.
- 2절 원문의 `apps/web/app/**`·`apps/web/components/**` 항목(라우트, `MoveoutCalculator`, `MoveoutNoticePanel`, `ConsentBanner`·`PricingView` 의 prop, `PricingPage`, sitemap·llms.txt, `app/page.tsx`)은 이 task 에서 만들거나 고치지 않는다(TASK-1·2). 인수 시험은 화면을 DOM 으로만 본다.
- `lib/analytics.ts` 의 기존 `Utility`·`Method` import 는 `./split` 에서 온다. 새 항목의 `MoveoutBasis`·`MoveoutUtilityChoice`·`DayRule` 은 `./moveout` 에서 타입으로만 import 한다(순환 import 가 되면 `import type`).

## 2. ADR-0003 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0003-moveout-page.md` (git_blob `555c72327cace70d825f509ee1dee7080e3cb2ec`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001·0002 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 정산 입력·가격 화면·쿠키 동의 띠의 기존 요소는 2차 Key 그대로다. 되풀이 요소(`01.utility_group`·`01.bill_total`·`01.bill_usage`·`01.meter_prev`·`01.meter_moveout`·`01.meter_error`·`01.month_share`·`01.result_unit_price`·`01.result_usage`·`01.result_share`)는 같은 Key 를 여러 번 달고 전기, 수도 순서로 찾는다.

```text
apps/web/lib/moveout.ts                              // 새로. 순수 함수
  export type MoveoutUtility = 'electric' | 'water'
  export type MoveoutUtilityChoice = 'electric' | 'water' | 'both'
  export type MoveoutBasis = 'meter' | 'days'
  export type DayRule = 'actual' | 'fixed30'
  export const FIXED_BASIS_DAYS = 30
  export interface MeterInput { billTotal: number | null; billUsage: number | null; prev: number | null; moveout: number | null }
  export interface MoveoutInput {
    unitName: string                // 40자 이하(MAX_UNIT_NAME_LENGTH). 빈 문자열 허용
    moveoutDate: string             // 'YYYY-MM-DD' 또는 ''
    utility: MoveoutUtilityChoice
    basis: MoveoutBasis
    startDate: string               // 'YYYY-MM-DD' 또는 ''. basis 'days' 에서만 본다
    dayRule: DayRule                // basis 'days' 에서만 본다
    meter: { electric: MeterInput; water: MeterInput }
    monthShare: { electric: number | null; water: number | null }   // 원
  }
  export function emptyMoveoutInput(): MoveoutInput
    // unitName '', 날짜 '', utility 'electric', basis 'meter', dayRule 'actual', 숫자 칸 모두 null (UX-i3-01 empty)
  export interface MeterShare {
    kind: 'meter'; utility: MoveoutUtility
    billTotal: number; billUsage: number
    unitPriceWon: number            // floor(billTotal / billUsage). 표시용
    prev: number; moveout: number; usage: number    // usage = moveout - prev
    amount: number                  // floor(billTotal * usage / billUsage)
  }
  export interface DaysShare {
    kind: 'days'; utility: MoveoutUtility
    monthShare: number
    startDate: string; moveoutDate: string
    occupiedDays: number            // 양끝 포함
    basisDays: number               // actual: 퇴실일이 속한 달의 날 수, fixed30: 30
    amount: number                  // floor(monthShare * occupiedDays / basisDays)
  }
  export type UtilityShare = MeterShare | DaysShare
  export interface MoveoutResult {
    unitName: string; moveoutDate: string
    basis: MoveoutBasis
    dayRule: DayRule | null         // basis 'meter' 면 null
    shares: UtilityShare[]          // utility 'both' 면 [전기, 수도], 아니면 하나
    total: number                   // shares[].amount 의 합
  }
  export type MoveoutError =
    | { kind: 'meter_decreased'; utility: MoveoutUtility }   // AC-i3-003, 01.meter_error
    | { kind: 'date_out_of_range' }                           // AC-i3-003, 01.date_error
  export type MoveoutOutcome =
    | { ok: true; result: MoveoutResult }
    | { ok: false; reason: 'incomplete' }                     // 01.result_empty
    | { ok: false; reason: 'invalid'; errors: MoveoutError[] } // 01.result_blocked, 금액 Key 없음, 복사 비활성
  export function calcMoveout(input: MoveoutInput): MoveoutOutcome
    // 2절 계산과 검사. 오류가 있으면 incomplete 보다 invalid 를 먼저 돌려준다(눈금 오류는 그 공과금 칸이 다 차 있을 때만 판정)
  export function daysInMonth(date: string): number          // '2026-12-10' -> 31
  export function occupiedDays(start: string, end: string): number   // ('2026-12-01','2026-12-10') -> 10
  export function firstDayOfMonth(date: string): string      // '2026-12-10' -> '2026-12-01'
  export function utilityUnit(utility: MoveoutUtility): string        // 'electric' -> 'kWh', 'water' -> 'm³'

apps/web/lib/moveout-notice.ts                       // 새로
  export const MOVEOUT_REFERENCE_NOTE = '사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.'
  export const MOVEOUT_PATH = '/moveout'
  export function buildMoveoutNotice(result: MoveoutResult, pageUrl: string): string
    // UX-i3-01 1절 본문 틀의 줄을 '\n' 으로 잇는다. 금액은 formatWon, 사용량·눈금은 쉼표 없이, 날짜는 'YYYY-MM-DD'.
    // 둘 다면 '<전기|수도> 몫 <금액>' 줄들과 '퇴실 몫 합계 <금액>', 하나면 '퇴실 몫 <금액>'. 끝 두 줄은 MOVEOUT_REFERENCE_NOTE, '계산한 곳 <pageUrl>'
  export function moveoutPageUrl(siteUrl: string | undefined): string | null
    // siteUrl 이 있으면 new URL(MOVEOUT_PATH, siteUrl).toString(), 없으면 null(클라이언트가 location.origin + MOVEOUT_PATH)

apps/web/lib/moveout-analytics.ts                    // 새로
  export const MOVEOUT_REFERRAL_KEY = 'muus.moveout_ref.v1'   // sessionStorage, 「매달 호실 정산하기」 클릭 시각(ISO)
  export const MOVEOUT_REFERRAL_TTL_MS = 1_800_000            // 30분(GA4 세션 제한 시간)
  export function markMoveoutReferral(now?: Date): void
  export function consumeMoveoutReferral(now?: Date): boolean
    // 표지가 있고 now 와 30분 안이면 true. 결과와 상관없이 표지를 지운다
  export function isOrganicSearchLanding(referrer: string, search: string): boolean
    // referrer 호스트가 google.*·naver.com·daum.net·bing.com·yahoo.*·duckduckgo.com·zum.com(하위 도메인 포함)이고
    // search 에 utm_medium·gclid 가 없으면 true. referrer 가 비면 false
  export function moveoutParams(input: MoveoutInput): { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule }
    // basis 'meter' 면 day_rule 칸이 없다

apps/web/lib/analytics.ts                            // ADR-0001 위에 더한다
  export type AnalyticsEvent =
    | ...ADR-0001 6절의 항목 그대로, 단 pricing_view 만 아래로 바뀐다
    | { name: 'pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' } }
    | { name: 'moveout_view'; params: Record<string, never> }
    | { name: 'moveout_organic_view'; params: Record<string, never> }
    | { name: 'moveout_calc_complete'; params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule } }
    | { name: 'moveout_notice_copy'; params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule } }
    | { name: 'moveout_to_main_click'; params: Record<string, never> }
    | { name: 'moveout_main_calc_start'; params: { utility: Utility; method: Method } }   // calc_start 와 같은 값
    | { name: 'moveout_pricing_view'; params: Record<string, never> }
    | { name: 'moveout_preregister_submit'; params: { plan: 'monthly' | 'yearly' | 'none' } }
  export function onConsentChange(listener: (consent: Consent) => void): () => void
    // setConsent 가 부를 때마다 listener 를 부른다. 돌려준 함수로 해제한다

apps/web/app/moveout/page.tsx                        // 새로. 라우트 '/moveout' (UX-i3-01), 서버 컴포넌트
  export const metadata: Metadata
    // title: { absolute: '퇴실 공과금 일할 계산기 | 호실 공과금 정산기' },
    // description: '달 중간에 나가는 호실의 전기·수도 몫을 사설 계량기 눈금이나 거주 일수로 나눠 계산하고 퇴실 정산 안내 문자를 복사합니다.',
    // alternates.canonical '/moveout', openGraph 같은 제목·설명. robots 칸 없음
  export default function MoveoutPage(): JSX.Element
    // 머리·계산 방법 절·WebApplication JSON-LD 는 서버에서 그린다. MoveoutCalculator 에 moveoutPageUrl(SDLC_SITE_URL ?? SITE_BASE_URL) 을 넘긴다

apps/web/components/moveout-calculator.tsx           // 새로. 'use client'
  export interface MoveoutCalculatorProps { pageUrl: string | null }
  export function MoveoutCalculator(props: MoveoutCalculatorProps): JSX.Element
    // 입력·공과금 묶음·결과 면(01.result, aria-live=polite)·안내 문자 절·구독 안내 줄. 상태는 메모리에만 둔다.
    // 마운트(또는 동의가 granted 로 바뀐 순간) 한 번 moveout_view, isOrganicSearchLanding 이면 moveout_organic_view.
    // calcMoveout 이 처음 ok 가 된 순간(또는 ok 인 채 동의가 granted 로 바뀐 순간) 페이지 보기당 한 번 moveout_calc_complete(moveoutParams).
    // 01.main_link: href '/', 클릭 때 markMoveoutReferral() 과 moveout_to_main_click. 01.pricing_link: href '/pricing?source=moveout'.
    // moveoutDate 가 바뀌고 startDate 가 '' 면 startDate = firstDayOfMonth(moveoutDate)

apps/web/components/moveout-notice-panel.tsx         // 새로. 'use client'
  export interface MoveoutNoticePanelProps {
    text: string | null                                // null 이면 01.notice_empty 와 비활성 01.notice_copy
    params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule } | null
  }
  export function MoveoutNoticePanel(props: MoveoutNoticePanelProps): JSX.Element
    // 01.notice_preview(white-space: pre-line), 01.notice_copy. 성공: 01.notice_copied(role=status, 3초) + moveout_notice_copy(params).
    // 실패(copyText false): 01.notice_copy_error(role=alert) + 01.copy_fallback(textarea readonly, value=text, 포커스와 전체 선택). 이벤트 없음

apps/web/components/consent-banner.tsx               // ADR-0001 위에 선택 prop 하나
  export function ConsentBanner(props?: { dataNote?: string }): JSX.Element | null
    // dataNote 가 있으면 본문 마지막 문장을 그 문장으로 바꾼다. 퇴실 페이지는
    // '퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다.' 를 넘긴다. 그 밖은 2차 그대로

apps/web/app/page.tsx                                // 정산 입력(UX-i3-02 = UX-i2-01)
  // 참고 금액 문장 아래(첫 방문이면 호실 면 아래) 본문 맨 끝에 '달 중간에 나가는 호실이 있으면' + 링크 02.moveout_link('퇴실 일할 계산기', href '/moveout').
  // calc_start 를 보내는 자리에서 consumeMoveoutReferral() 이 true 면 moveout_main_calc_start(calc_start 와 같은 params) 를 함께 보낸다

apps/web/lib/plan.ts                                 // ADR-0002 위에 더한다
  export type PricingSource = 'moveout'
  export function parsePricingSource(value: string | null): PricingSource | null   // 'moveout' 말고는 null
  export const MOVEOUT_PRICING_HREF = '/pricing?source=moveout'

apps/web/components/pricing-view.tsx                 // UX-i3-03 = UX-i2-03
  export function PricingView(props: { plan: Plan | null; source?: PricingSource | null }): JSX.Element | null
    // 마운트 때 source 가 'moveout' 이면 pricing_view{source:'moveout'} 와 moveout_pricing_view, 아니면 2차 그대로 pricing_view{source:'page'}.
    // source 'moveout' 이면 「계산으로 돌아가기」 href '/moveout', 아니면 '/'. 사전 등록 성공 때 preregister_submit 에 더해
    // source 'moveout' 이면 moveout_preregister_submit{plan: plan ?? 'none'}. 화면 문구·Key 는 2차 그대로
apps/web/app/pricing/page.tsx
  export default function PricingPage(): JSX.Element  // Suspense 안에서 plan(parsePlan)과 source(parsePricingSource)를 읽어 PricingView 에 넘긴다

apps/web/app/sitemap.ts                              // '/', '/pricing', '/moveout' (SDLC_SITE_URL 기준)
apps/web/app/llms.txt/route.ts                       // 퇴실 공과금 일할 계산기 한 줄과 '/moveout' 주소를 더한다
apps/web/app/robots.ts                               // 그대로('/notice' 만 제외)

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 37개를 더한다(예: 'ux.multi_unit_utility_splitter_i3.01.main_link' -> multiUnitUtilitySplitterI301MainLink).
    // 2차 항목과 남아 있는 1차 항목은 그대로 둔다
```

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `AnalyticsEvent` 는 합집합에 항목을 더하고 `pricing_view.source` 값 하나를 넓힐 뿐이라 2차 시험이 그대로 컴파일된다. `PricingView`·`ConsentBanner` 에 더한 prop 은 선택 칸이다. 새 타입(`MoveoutOutcome` 등)은 인수 시험이 통째 비교(`toEqual`)해도 되지만 `MoveoutResult`·`UtilityShare` 는 뒤에 칸이 늘 수 있어 `toMatchObject` 로 본다(ADR-0001 과 같은 규칙).

## 3. UX Key 이름 규칙과 목록

- 원본: Product `epics/multi-unit-utility-splitter-i3/ux/keys.md` (git_blob `090aefbbf1dc7f8a8a7568f2986cd1ca4da31d70`)
- 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(2차 `lib/ux-keys.test.ts` 의 `deriveName` 과 같다). 예: `ux.multi_unit_utility_splitter_i3.01.result_unit_price` → `multiUnitUtilitySplitterI301ResultUnitPrice`.
- 화면 01(37개, 앞머리 `ux.multi_unit_utility_splitter_i3.01.`): `main_link`, `unit_name`, `moveout_date`, `utility_electric`, `utility_water`, `utility_both`, `basis_meter`, `basis_days`, `start_date`, `dayrule_actual`, `dayrule_fixed30`, `date_error`, `utility_group`, `bill_total`, `bill_usage`, `meter_prev`, `meter_moveout`, `meter_error`, `month_share`, `result`, `result_empty`, `result_blocked`, `result_unit_price`, `result_usage`, `result_days`, `result_basis_days`, `result_share`, `result_total`, `reference_note`, `notice_preview`, `notice_empty`, `notice_copy`, `notice_copied`, `notice_copy_error`, `copy_fallback`, `sub_notice`, `pricing_link`.
- 화면 02(1개): `ux.multi_unit_utility_splitter_i3.02.moveout_link`.
- ADR 의 「37개」 는 화면 01 만 센 값이다. 레지스트리가 정본이라 38개를 모두 더한다(task N절).
