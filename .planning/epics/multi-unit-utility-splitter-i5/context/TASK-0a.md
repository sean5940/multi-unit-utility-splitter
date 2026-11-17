# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 코드 블록은 원문 그대로다. TASK-0d·1·2 context 도 ADR-0005 6절 전문으로 이 파일 2절을 가리킨다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 타입과 상수는 2절 원문 그대로다.

| export | 스텁 본문 |
|---|---|
| `PREV_TOTAL_STORAGE_KEY` | ADR 값 `'muus.prev_total.v1'` |
| `PrevTotalHint`·`NextMonthStart` | 2절 원문 타입 그대로 |
| `startNextMonth(base)` | `{ input: base, prevTotal: null }` |
| `savePrevTotalHint(hint)` | 아무것도 하지 않는다 |
| `loadPrevTotalHint()` | `null` |
| `clearPrevTotalHint()` | 아무것도 하지 않는다 |
| `prevTotalHintFor(hint, month)` | `null` |
| `isAwaitingBillTotal(input)` | `false` |
| `ConsentOrigin` | 2절 원문 타입 그대로 |
| `onConsentChange(listener)` | 리스너 타입을 `(consent: Consent, origin: ConsentOrigin) => void` 로 넓힌다. 같은 탭 `setConsent` 는 `(consent, 'this_tab')` 로 부른다. `window` 의 `storage` 이벤트 리스너는 이 task 에서 달지 않는다(TASK-2) |
| `NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS` | ADR 값 |
| `trackNextMonthStart(prevTotalHint, now?)` | 아무것도 하지 않는다 |
| `hasRecentNextMonthStart(now?)` | `false` |
| `hasNextMonthStarted()` | `false` |
| `recordFirstNotice(now?)` | 아무것도 하지 않는다 |
| `AnalyticsEvent`(합집합) | 새 항목 셋(`next_month_start`·`next_month_notice_generate`·`next_month_pricing_view`)을 더한다(타입만) |

- 지금 첫 안내문 시각은 `apps/web/lib/notice.ts` 의 `trackNoticeGenerate` 가 남긴다(동의 granted 이고 비었을 때만). 이 task 는 그 함수를 고치지 않는다. 스텁 `recordFirstNotice` 를 그 함수에서 부르지 않는다. 그래서 TC-010(`baseline: green`)은 진입 웨이브 동안 green 이고 TC-011 은 red 다.
- 지금 `apps/web/components/moveout-calculator.tsx` 의 `onConsentChange((value) => …)` 는 인자 하나짜리 리스너다. 리스너 타입을 넓혀도 그대로 컴파일된다. 그 파일을 고치지 않는다.
- 2절 원문의 `apps/web/components/**` 항목(`NoticeCard`·`printNotices`·`PricingView`·`ConsentBanner`·`MoveoutCalculator`·`SettlementForm` 동작)은 이 task 에서 만들거나 고치지 않는다(TASK-1·2). 인수 시험은 화면을 DOM 으로만 본다.
- `SettlementInput`·`splitBill`·`SplitError`·정산 파일 꼴·`nextMonthInput` 은 바꾸지 않는다. 지금 `nextMonthInput` 은 이미 `billTotal: null` 을 둔다.

### UX Key 두 개

`apps/web/lib/ux-keys.ts` 의 `uxKeys` 에 레지스트리 순서대로 더한다. 이름 규칙은 기존과 같다(값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase).

| 상수 이름 | 값 |
|---|---|
| `multiUnitUtilitySplitterI501PrevTotalHint` | `ux.multi_unit_utility_splitter_i5.01.prev_total_hint` |
| `multiUnitUtilitySplitterI501TotalWait` | `ux.multi_unit_utility_splitter_i5.01.total_wait` |

지금 `uxKeys` 는 2차 53개·3차 38개·4차 8개, 모두 99개다. 더한 뒤 101개다. `lib/ux-keys.test.ts` 의 「이번 에픽」 묶음을 「4차」 로 이름만 바꾸고 이번 에픽 묶음(2개, 화면 01 2개, 목록 `01.prev_total_hint`·`01.total_wait` 순서)을 더한다.

레지스트리 원문(Product `epics/multi-unit-utility-splitter-i5/ux/keys.md`, git_blob `522e13ab0f57363c2ed8c02817aa806e6d31b01a`):

> | UXKEY | 화면 UX ID | 설명 |
> |---|---|---|
> | uxkey:ux.multi_unit_utility_splitter_i5.01.prev_total_hint | UX-multi-unit-utility-splitter-i5-01 | 고지서 총액 칸 바로 아래 지난달 총액 참고 문구(「지난달 총액 <금액>원」, 금액만이 아니라 문구 전체를 담는다) |
> | uxkey:ux.multi_unit_utility_splitter_i5.01.total_wait | UX-multi-unit-utility-splitter-i5-01 | 이번 달 눈금은 다 들어오고 고지서 총액만 빈 동안 호실 목록 아래 안내 문장 |

## 2. ADR-0005 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0005-next-month-cycle.md` (git_blob `54ab714742e193e424fe161ba04baa71de3f2ed8`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001~0004 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 정산 입력 화면·퇴실 페이지·동의 띠의 기존 요소는 2~4차 Key 그대로다.

```text
apps/web/lib/storage.ts                              // ADR-0001 위에 더한다
  export const PREV_TOTAL_STORAGE_KEY = 'muus.prev_total.v1'      // localStorage, JSON { month: 'YYYY-MM', total: number }
  export interface PrevTotalHint { month: string; total: number } // month 는 이 문구를 보일 정산 월(다음 달), total 은 직전 정산 billTotal
  export interface NextMonthStart { input: SettlementInput; prevTotal: number | null }
  export function startNextMonth(base: SettlementInput): NextMonthStart
    // input = { ...nextMonthInput(base), billTotal: null }, prevTotal = base.billTotal. 순수 함수
  export function savePrevTotalHint(hint: PrevTotalHint): void
  export function loadPrevTotalHint(): PrevTotalHint | null       // 없거나 꼴이 틀리면 null
  export function clearPrevTotalHint(): void
  export function prevTotalHintFor(hint: PrevTotalHint | null, month: string): number | null
    // hint 가 있고 hint.month === month 면 hint.total, 아니면 null. 순수 함수
  // nextMonthInput·nextMonth·saveSettlement·loadSettlement·saveDraft·loadDraft 는 ADR-0001 그대로

apps/web/lib/split.ts                                // ADR-0001 위에 더한다
  export function isAwaitingBillTotal(input: SettlementInput): boolean
    // input.billTotal === null && splitBill({ ...input, billTotal: 0 }).ok. splitBill·SplitError 는 그대로

apps/web/lib/analytics.ts                            // ADR-0001·0003·0004 위에 바꾸고 더한다
  export type ConsentOrigin = 'this_tab' | 'other_tab'
  export function onConsentChange(listener: (consent: Consent, origin: ConsentOrigin) => void): () => void
    // 같은 탭 setConsent 는 'this_tab', 다른 탭의 muus.consent.v1 변경(window 'storage' 이벤트)은 'other_tab' 으로 부른다.
    // other_tab granted 면 부르기 전에 이 탭에도 gtag 를 싣는다(저장소에는 쓰지 않는다). 새 값이 granted|denied 가 아니면 무시한다
  export const NEXT_MONTH_SESSION_KEY = 'muus.next_month_start.v1'   // sessionStorage, next_month_start 를 보낸 시각(ISO)
  export const NEXT_MONTH_STARTED_KEY = 'muus.next_month_started.v1' // localStorage, next_month_start 를 보낸 시각(ISO)
  export const NEXT_MONTH_SESSION_TTL_MS = 30 * 60 * 1000
  export function trackNextMonthStart(prevTotalHint: 'shown' | 'none', now?: Date): void
    // 동의 granted 일 때만 track(next_month_start) 와 두 표지 쓰기. 아니면 아무것도 하지 않는다
  export function hasRecentNextMonthStart(now?: Date): boolean      // 세션 표지가 있고 30분 안이면 true. 지우지 않는다
  export function hasNextMonthStarted(): boolean                     // localStorage 표지가 있으면 true
  export function recordFirstNotice(now?: Date): void
    // getConsent() === 'granted' 이고 FIRST_NOTICE_STORAGE_KEY 가 비었을 때만 now 의 ISO 시각을 쓴다. 이미 있으면 그대로
  export type AnalyticsEvent =
    | ...ADR-0001·0003·0004 6절의 항목 그대로
    | { name: 'next_month_start'; params: { prev_total_hint: 'shown' | 'none' } }
    | { name: 'next_month_notice_generate'; params: { format: 'sms' | 'pdf'; units: number } }        // 같은 순간 notice_generate 와 같은 값
    | { name: 'next_month_pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' } }         // 같은 순간 pricing_view 와 같은 값

apps/web/components/notice-card.tsx                  // ADR-0002 시그니처 그대로
  // 복사 성공 때 notice_generate{format:'sms'} 뒤 recordFirstNotice(), hasRecentNextMonthStart() 면 next_month_notice_generate 도 한 번
apps/web/lib/print.ts                                // ADR-0002 시그니처 그대로
  export function printNotices(unitCount: number): void
    // notice_generate{format:'pdf'}, recordFirstNotice(), hasRecentNextMonthStart() 면 next_month_notice_generate 다음 window.print()

apps/web/components/pricing-view.tsx                 // 3·4차 구현 꼴 그대로
  // pricing_view 를 보내는 모든 자리(마운트 source page|moveout, 한도 창 source dialog)에서 hasNextMonthStarted() 면 next_month_pricing_view(같은 source) 한 번

apps/web/components/consent-banner.tsx               // ADR-0003 시그니처 그대로
  export function ConsentBanner(props?: { dataNote?: string }): JSX.Element | null
    // onConsentChange 를 구독해 origin 과 상관없이 동의가 정해지면 띠를 닫는다(i2.01.consent_accept·consent_reject 가 사라진다).
    // 닫기 직전 document.activeElement 가 띠 안이면 페이지 main h1(tabIndex -1)로 포커스를 옮긴다

apps/web/components/moveout-calculator.tsx           // ADR-0003·0004 props 그대로
  // onConsentChange((consent, origin)): granted 이고 이번 페이지 보기에서 moveout_view 를 아직 안 보냈으면 moveout_view 한 번(3차 organic 규칙 포함).
  // origin 'other_tab' 이면 moveout_calc_complete 는 따라잡지 않는다. 'this_tab' 은 3·4차 그대로

apps/web/components/settlement/settlement-form.tsx   // 정산 입력 화면을 그리는 곳(4차 발견: ADR-0004 의 app/page.tsx 자리)
  // 「다음 달 정산 시작」(i2.01.next_month): const { input, prevTotal } = startNextMonth(loadSettlement()!) → 상태 교체, saveDraft(input),
  //   prevTotal !== null ? savePrevTotalHint({ month: input.month, total: prevTotal }) : clearPrevTotalHint(),
  //   trackNextMonthStart(prevTotal !== null ? 'shown' : 'none'). 포커스는 옮기지 않는다
  // prevTotalHintFor(loadPrevTotalHint(), input.month) 가 number 면 i2.01.bill_total 바로 아래 i5.01.prev_total_hint
  //   '지난달 총액 ' + formatWon(total), 칸의 aria-describedby 에 그 id. 누를 수 없는 글이다
  // isAwaitingBillTotal(input) 이면 호실 목록 아래 i5.01.total_wait(role=status) '고지서 총액을 넣으면 호실 금액이 나옵니다.',
  //   i2.01.bill_total 의 aria-describedby 에 그 id 도 더한다. 눈금 오류 표시는 1차 그대로 먼저다
  // 파일 불러오기 성공(onImport) 때 clearPrevTotalHint()

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 2개를 더한다(예: 'ux.multi_unit_utility_splitter_i5.01.prev_total_hint' -> multiUnitUtilitySplitterI501PrevTotalHint).
    // 1~4차 항목은 그대로 둔다
```

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `SettlementInput`·`SplitResult`·`SplitError`·정산 파일 꼴·`MoveoutResult` 는 그대로다. `AnalyticsEvent` 는 합집합에 항목 셋을 더할 뿐이고, `onConsentChange` 리스너의 둘째 인자는 기존 리스너(인자 하나)가 그대로 컴파일된다. 그래서 응답을 통째로 견주는 1~4차 인수 시험이 깨지지 않는다. 다만 `dataLayer` 의 이벤트 목록을 통째로 견주는 시험이 `pricing_view`·`notice_generate` 뒤에 파생 이벤트가 붙는 경우를 만나면 이번 에픽 시험 작성 task 가 필요한 항목만 보는 꼴로 고친다(다음 달 정산 시작을 누르지 않은 시험에는 파생 이벤트가 나지 않는다).
