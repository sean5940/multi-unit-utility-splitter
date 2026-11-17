# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 코드 블록은 원문 그대로다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 타입과 상수는 2절 원문 그대로다.

| export | 스텁 본문 |
|---|---|
| `MoveoutSpan`·`MoveoutDateField`·`DateTouch`·`DaySegment` | 2절 원문 타입 그대로 |
| `DaysShare`·`MoveoutResult` | 2절 원문대로 칸을 더한다(`basisDays: number \| null`, `span`, `segments`, `capped`) |
| `MoveoutError` | 2절 원문의 세 종류(`date_format`·`moveout_before_start`·`start_too_early`)를 더한다. 3차 `date_out_of_range` 는 이 task 에서 남겨 두고 TASK-1 이 뺀다 |
| `calcMoveout(input, opts?)` | `opts` 를 받기만 하고 3차 계산을 그대로 한다. ok 결과의 새 칸은 `span: 'one_month'`, `capped: false`, 거주 일수 몫의 `span: 'one_month'`·`segments: []`·`capped: false` 다 |
| `isIsoDate(value)` | `false` |
| `prevMonthStart(date)` | `''` |
| `monthSegments(start, end)` | `[]` |
| `moveoutSpan(result)` | `'one_month'` |
| `FIXED30_CAP_NOTE` | ADR 값 |
| `segmentBasisLabel(segment)` | `''` |
| `MOVEOUT_CALC_MARK_KEY` | ADR 값 |
| `markMoveoutCalc(now?)` | 아무것도 하지 않는다 |
| `hasRecentMoveoutCalc(now?)` | `false` |
| `moveoutCalcParams(input, result)` | `{ basis: 'meter', utility: 'electric', span: 'one_month' }` |
| `AnalyticsEvent`(합집합) | `moveout_calc_complete` params 에 `span: MoveoutSpan` 을 더하고 새 항목 셋을 더한다(타입만) |
| `isSettlementMonthMissing(input)` | `false` |

- `moveout-calculator.tsx` 의 `moveout_calc_complete` 호출은 컴파일을 위해 params 에 `span: "one_month"` 만 더한다. 3차는 늘 한 달 계산이라 뜻이 같다.
- 2절 원문의 `apps/web/components/**`·`apps/web/app/**` 항목(`MoveoutCalculator` 동작, `MoveoutNoticePanelProps.twoMonthSent`, `SettlementFileBarProps` 두 칸, 정산 입력 화면, `pricing-view.tsx`)은 이 task 에서 만들거나 고치지 않는다(TASK-1·2). 인수 시험은 화면을 DOM 으로만 본다.
- `lib/analytics.ts` 의 새 타입 import 는 `./moveout` 에서 `import type` 으로 한다.
- 지금 코드에 ADR 이 적지 않은 export(`fillStartDate`·`parseCount`)가 있다. 그대로 둔다.

## 2. ADR-0004 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0004-two-month-moveout-calc.md` (git_blob `e8f209b7bb431d9acf06444a49dee14239994a22`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001·0002·0003 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 퇴실 페이지·정산 입력 화면의 기존 요소는 3차·2차 Key 그대로다. 되풀이 요소 `i4.01.segment_row`·`segment_basis`·`segment_share` 는 공과금마다(전기, 수도 순서) 앞 달, 퇴실 달 순서로, `i4.01.month_share_hint` 는 공과금 묶음 순서로 찾는다.

```text
apps/web/lib/moveout.ts                              // ADR-0003 위에 바꾸고 더한다. 순수 함수
  export type MoveoutSpan = 'one_month' | 'two_month'
  export type MoveoutDateField = 'moveoutDate' | 'startDate'
  export interface DateTouch { moveoutDate: boolean; startDate: boolean }
  export interface DaySegment {
    month: string                   // 'YYYY-MM'
    start: string; end: string      // 'YYYY-MM-DD', 양끝 포함
    days: number
    basisDays: number               // actual: 그 달의 날 수, fixed30: 30
    rawAmount: number               // floor(monthShare * days / basisDays)
    amount: number                  // capped 면 monthShare, 아니면 rawAmount
    capped: boolean                 // dayRule 'fixed30' 이고 days > 30
  }
  export interface DaysShare {      // ADR-0003 의 칸에 더한다
    kind: 'days'; utility: MoveoutUtility
    monthShare: number
    startDate: string; moveoutDate: string
    occupiedDays: number            // 구간 days 의 합
    basisDays: number | null        // one_month 면 그 구간의 basisDays, two_month 면 null
    span: MoveoutSpan
    segments: DaySegment[]          // one_month 하나, two_month [앞 달, 퇴실 달]
    capped: boolean                 // 구간 하나라도 capped
    amount: number                  // segments[].amount 의 합
  }
  export interface MoveoutResult {  // ADR-0003 의 칸에 더한다
    unitName: string; moveoutDate: string
    basis: MoveoutBasis
    dayRule: DayRule | null
    span: MoveoutSpan               // basis 'meter' 면 'one_month'
    capped: boolean                 // shares 가운데 하나라도 capped
    shares: UtilityShare[]
    total: number
  }
  export type MoveoutError =
    | { kind: 'meter_decreased'; utility: MoveoutUtility }   // 3차 그대로
    | { kind: 'date_format'; field: MoveoutDateField }        // AC-i4-003, i4.01.moveout_date_error | i4.01.start_date_error
    | { kind: 'moveout_before_start' }                        // AC-i4-002, i4.01.moveout_date_error
    | { kind: 'start_too_early' }                             // AC-i4-002, i4.01.start_date_error
    // 3차 'date_out_of_range' 는 없앤다
  export function calcMoveout(input: MoveoutInput, opts?: { touched?: DateTouch }): MoveoutOutcome
    // MoveoutOutcome 꼴은 3차 그대로. touched 기본값은 두 칸 모두 true.
    // 검사 순서: date_format(touched 인 칸만) → 두 날짜가 올바르면 moveout_before_start, start_too_early → meter_decreased.
    // 오류가 하나라도 있으면 invalid(금액 없음). touched 가 아닌 칸의 꼴 오류만 있으면 incomplete
  export function isIsoDate(value: string): boolean         // '2026-12-10' true, '2026-12-32'·'20261201'·'' false
  export function prevMonthStart(date: string): string      // '2026-12-10' -> '2026-11-01', '2027-01-05' -> '2026-12-01'
  export function monthSegments(start: string, end: string): Array<{ month: string; start: string; end: string; days: number }>
    // 같은 달이면 하나, end 의 바로 앞 달에서 시작하면 둘. 그 밖(범위 오류)은 호출하지 않는다
  export function moveoutSpan(result: MoveoutResult): MoveoutSpan   // result.span
  // daysInMonth·occupiedDays·firstDayOfMonth·utilityUnit·emptyMoveoutInput 은 3차 그대로

apps/web/lib/moveout-notice.ts                       // ADR-0003 위에 더한다
  export const FIXED30_CAP_NOTE = '30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.'
  export function buildMoveoutNotice(result: MoveoutResult, pageUrl: string): string
    // 시그니처 그대로. 본문은 UX-i4-01 1절 「안내 문자 본문 틀」. 구간 줄은 '<M>월 <n>일 ÷ <기준>일 <formatWon(amount)>'.
    // 달은 앞 0 없는 숫자('11월', '1월'). result.capped 면 MOVEOUT_REFERENCE_NOTE 바로 앞에 FIXED30_CAP_NOTE 줄
  export function segmentBasisLabel(segment: DaySegment): string     // '11월 10일 ÷ 30일'

apps/web/lib/moveout-analytics.ts                    // ADR-0003 위에 더한다
  export const MOVEOUT_CALC_MARK_KEY = 'muus.moveout_calc.v1'   // sessionStorage, moveout_calc_complete 를 보낸 시각(ISO)
  export function markMoveoutCalc(now?: Date): void
  export function hasRecentMoveoutCalc(now?: Date): boolean
    // 표지가 있고 now 와 MOVEOUT_REFERRAL_TTL_MS(30분) 안이면 true. 표지를 지우지 않는다
  export function moveoutCalcParams(input: MoveoutInput, result: MoveoutResult):
    { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule; span: MoveoutSpan }
    // moveoutParams(input) 에 span 을 더한 값. moveoutParams 는 3차 그대로(moveout_notice_copy 용)

apps/web/lib/analytics.ts                            // ADR-0003 위에 바꾸고 더한다
  export type AnalyticsEvent =
    | ...ADR-0003 6절의 항목 그대로, 단 moveout_calc_complete 만 아래로 바뀐다
    | { name: 'moveout_calc_complete'; params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule; span: MoveoutSpan } }
    | { name: 'moveout_calc_two_month'; params: { utility: MoveoutUtilityChoice; day_rule: DayRule } }
    | { name: 'moveout_two_month_notice_copy'; params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule } }  // moveout_notice_copy 와 같은 값
    | { name: 'moveout_calc_pricing_view'; params: Record<string, never> }

apps/web/components/moveout-calculator.tsx           // 'use client'. props 그대로
  export function MoveoutCalculator(props: MoveoutCalculatorProps): JSX.Element
    // 날짜 칸 i3.01.moveout_date·i3.01.start_date: input type="text", autocomplete="off", inputMode 없음, 자리 표시 '2026-12-10'·'2026-12-01'.
    // blur 때 그 칸 touched=true. calcMoveout(input, { touched }). 오류는 i4.01.moveout_date_error·i4.01.start_date_error(칸 아래, aria-describedby, aria-invalid).
    // 거주 일수 방식의 한 달 몫 칸 아래 i4.01.month_share_hint.
    // two_month 면 i3.01.result_basis_days 대신 i4.01.segment_row(안에 segment_basis·계산 예시 글·segment_share), 합계는 i3.01.result_share(하나)·i3.01.result_total(둘 다), 라벨 '<호실> 퇴실 몫 합계'.
    // capped 면 i4.01.cap_note(금액 줄 바로 위).
    // ok 결과의 span 이 이번 페이지 보기에서 처음이면 moveout_calc_complete(moveoutCalcParams) 와 markMoveoutCalc(), two_month 면 moveout_calc_two_month 도.
    // moveoutDate 가 isIsoDate 이고 startDate 가 '' 면 startDate = firstDayOfMonth(moveoutDate)

apps/web/components/moveout-notice-panel.tsx         // 'use client'
  export interface MoveoutNoticePanelProps {
    text: string | null
    params: { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule } | null
    twoMonthSent?: boolean          // 새 선택 칸. true 면 복사 성공 때 moveout_two_month_notice_copy(params) 도 보낸다
  }
  export function MoveoutNoticePanel(props: MoveoutNoticePanelProps): JSX.Element   // 그 밖 3차 그대로

apps/web/lib/settlement-file.ts                      // ADR-0002 위에 더한다
  export function isSettlementMonthMissing(input: SettlementInput): boolean
    // input.month 가 /^\d{4}-(0[1-9]|1[0-2])$/ 가 아니면 true('' 포함)

apps/web/components/settlement-file-bar.tsx          // ADR-0002 위에 선택 칸 둘
  export interface SettlementFileBarProps {
    input: SettlementInput
    onImport: (input: SettlementInput) => void
    onExportBlocked?: (reason: 'month_missing') => void   // 새 선택 칸
    exportDescribedBy?: string                              // 새 선택 칸. i2.01.file_export 의 aria-describedby
  }
  export function SettlementFileBar(props: SettlementFileBarProps): JSX.Element
    // i2.01.file_export 를 누르면 isSettlementMonthMissing(input) 이면 downloadSettlement 를 부르지 않고 onExportBlocked?.('month_missing'),
    // 아니면 2차 그대로 downloadSettlement(input). 비활성 규칙(isEmptyInput)은 그대로

apps/web/app/page.tsx                                // 정산 입력(UX-i4-02 = UX-i2-01)
  // onExportBlocked: 정산 월 막힘 상태를 켜고 i2.01.bill_month 로 포커스. 막힘 상태면 정산 월·공과금 줄 아래 i4.02.month_error(role=alert),
  // i2.01.bill_month 에 aria-invalid=true 와 aria-describedby, SettlementFileBar 에 exportDescribedBy. input.month 가 'YYYY-MM' 이 되면 막힘 상태를 끈다

apps/web/components/pricing-view.tsx                 // 3차 구현 꼴 PricingView() 그대로
  // source 가 'moveout' 이라 pricing_view{source:'moveout'}·moveout_pricing_view 를 보내는 마운트 때 hasRecentMoveoutCalc() 면 moveout_calc_pricing_view 를 함께 한 번

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 8개를 더한다(예: 'ux.multi_unit_utility_splitter_i4.01.moveout_date_error' -> multiUnitUtilitySplitterI401MoveoutDateError).
    // 3차·2차·1차 항목은 그대로 둔다(i3.01.date_error 항목 포함, 화면 요소에서만 뗀다)
```

> 응답 타입 변경: `DaysShare`·`MoveoutResult` 에 필수 칸(`span`·`segments`·`capped`)이 늘고 `DaysShare.basisDays` 가 `number | null` 이 된다. ADR-0003 이 두 타입을 `toMatchObject` 로 보게 정해서 기존 단위 시험은 그대로 통과한다. 통째 비교(`toEqual`)를 쓴 3차 시험이 있으면 이번 에픽 시험 작성 task 가 함께 고친다. `MoveoutError` 의 `date_out_of_range` 를 없애므로 그 이름을 쓰는 3차 시험과, `moveout_calc_complete` 의 `params` 를 통째로 견준 3차 이벤트 시험(이제 `span` 이 붙는다)도 같은 task 가 고친다(AC-i3-003 날짜 부분은 AC-i4-002 시험으로 바꾼다, spec N절). `calcMoveout` 의 둘째 인자, `MoveoutNoticePanelProps.twoMonthSent`, `SettlementFileBarProps` 의 두 칸은 선택 칸이라 기존 호출이 그대로 컴파일된다.

## 3. UX Key 이름 규칙과 목록

- 원본: Product `epics/multi-unit-utility-splitter-i4/ux/keys.md` (git_blob `0340ff098c66ef149a7e1d6cfab3477d80c7e354`)
- 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(`lib/ux-keys.test.ts` 의 `deriveName` 과 같다). 예: `ux.multi_unit_utility_splitter_i4.01.segment_row` → `multiUnitUtilitySplitterI401SegmentRow`.
- 화면 01(7개, 앞머리 `ux.multi_unit_utility_splitter_i4.01.`), 레지스트리 순서: `moveout_date_error`, `start_date_error`, `month_share_hint`, `segment_row`, `segment_basis`, `segment_share`, `cap_note`.
- 화면 02(1개): `ux.multi_unit_utility_splitter_i4.02.month_error`.
- 3차 `ux.multi_unit_utility_splitter_i3.01.date_error` 는 지도에서 지우지 않는다(ADR-0004 2절). 화면 요소에서 떼는 일은 TASK-1 이다.
