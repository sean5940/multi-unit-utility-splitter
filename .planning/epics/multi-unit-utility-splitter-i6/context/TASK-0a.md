# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 코드 블록은 원문 그대로다. TASK-0d·1·2 context 도 ADR-0006 6절 전문으로 이 파일 2절을 가리킨다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 타입과 상수는 2절 원문 그대로다.

| export | 자리 | 스텁 본문 |
|---|---|---|
| `HistoryPlacement` | `apps/web/lib/analytics.ts` | 2절 원문 타입 그대로(`'after_notice' \| 'next_month'`) |
| `HISTORY_CLICK_SESSION_KEY` | 같은 파일 | ADR 값 `'muus.history_door_click.v1'` |
| `HISTORY_CLICK_SESSION_TTL_MS` | 같은 파일 | ADR 값 `30 * 60 * 1000` |
| `trackHistoryDoorView(placement)` | 같은 파일 | 아무것도 하지 않는다 |
| `trackHistoryDoorClick(placement, now?)` | 같은 파일 | 아무것도 하지 않는다(이벤트도 세션 표지도 쓰지 않는다) |
| `hasRecentHistoryDoorClick(now?)` | 같은 파일 | `false` |
| `AnalyticsEvent`(합집합) | 같은 파일 | `pricing_view`·`next_month_pricing_view` 의 `source` 에 `'history'` 를 더하고 새 항목 셋(`history_door_view`·`history_door_click`·`history_preregister_submit`)을 더한다(타입만, 보내는 코드 없음) |
| `sendPricingPageView(source, now?)` | `apps/web/components/pricing-view.tsx` | 아무것도 하지 않는다. `PricingView` 의 마운트 효과는 지금 코드 그대로 두고 이 함수를 부르지 않는다 |

- `pricing_view` 의 `source` 를 넓혀도 지금 코드에 `source` 를 빠짐없이 가르는 `switch`·`never` 가 없다(계획 세션이 `apps/web/lib/plan.ts`·`components/**` 를 본 결과). 타입 검사가 깨지는 곳이 있으면 컴파일만 맞춘다.
- `sendPricingPageView` 는 ADR 이 `components/pricing-view.tsx` 에 두라고 정했다. 인수 시험(TC-008)이 그 경로에서 import 한다. 스텁 함수 하나를 export 로 더할 뿐 `PricingView` 의 동작은 바꾸지 않는다(TASK-2 가 채운다).
- 2절 원문의 `components/history-door.tsx`·`components/subscribe-dialog.tsx`·`settlement-form.tsx`·`notice-card.tsx`·`app/notice/page.tsx` 항목은 이 task 에서 만들거나 고치지 않는다(TASK-1). 인수 시험은 화면을 DOM 으로만 본다.
- `SettlementInput`·`splitBill`·정산 파일 꼴은 바꾸지 않는다.

### UX Key 여섯

`apps/web/lib/ux-keys.ts` 의 `uxKeys` 에 레지스트리 순서대로 더한다. 이름 규칙은 기존과 같다(값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase).

| 상수 이름 | 값 |
|---|---|
| `multiUnitUtilitySplitterI601HistoryDoor` | `ux.multi_unit_utility_splitter_i6.01.history_door` |
| `multiUnitUtilitySplitterI601HistoryTitle` | `ux.multi_unit_utility_splitter_i6.01.history_title` |
| `multiUnitUtilitySplitterI601HistoryDesc` | `ux.multi_unit_utility_splitter_i6.01.history_desc` |
| `multiUnitUtilitySplitterI602HistoryDoor` | `ux.multi_unit_utility_splitter_i6.02.history_door` |
| `multiUnitUtilitySplitterI602HistoryTitle` | `ux.multi_unit_utility_splitter_i6.02.history_title` |
| `multiUnitUtilitySplitterI602HistoryDesc` | `ux.multi_unit_utility_splitter_i6.02.history_desc` |

지금 `uxKeys` 는 2차 53개·3차 38개·4차 8개·5차 2개, 모두 101개다. 더한 뒤 107개다. `lib/ux-keys.test.ts` 의 「이번 에픽」 묶음(5차 2개)을 「5차」 로 이름만 바꾸고 기대값은 그대로 둔다. 이번 에픽 묶음(6개, 화면 01 3개·02 3개, 목록 `01.history_door`·`01.history_title`·`01.history_desc`·`02.history_door`·`02.history_title`·`02.history_desc` 순서)과 접두 `ux.multi_unit_utility_splitter_i6.` 를 더하고, 묶음 합이 전체와 같다는 단언에 이번 묶음을 넣는다.

레지스트리 원문(Product `epics/multi-unit-utility-splitter-i6/ux/keys.md`, git_blob `7a3a91583a0ef40c18f87b243ef1cf6eff21bbd3`):

> | UXKEY | 화면 UX ID | 설명 |
> |---|---|---|
> | uxkey:ux.multi_unit_utility_splitter_i6.01.history_door | UX-multi-unit-utility-splitter-i6-01 | 「다음 달 정산 시작」 뒤 하단 바 맨 위 줄의 잠긴 「월별 정산 이력」 입구 버튼(placement=next_month). 누르면 구독 안내 창을 이력 머리 문구로 연다 |
> | uxkey:ux.multi_unit_utility_splitter_i6.01.history_title | UX-multi-unit-utility-splitter-i6-01 | 정산 입력 화면에서 이력 입구로 연 구독 안내 창의 제목 |
> | uxkey:ux.multi_unit_utility_splitter_i6.01.history_desc | UX-multi-unit-utility-splitter-i6-01 | 같은 창의 설명 문장(출시 예정·결제하지 않음) |
> | uxkey:ux.multi_unit_utility_splitter_i6.02.history_door | UX-multi-unit-utility-splitter-i6-02 | 안내문을 만든 뒤(문자 복사 성공이나 PDF 인쇄) 하단 바 맨 위 줄의 잠긴 「월별 정산 이력」 입구 버튼(placement=after_notice) |
> | uxkey:ux.multi_unit_utility_splitter_i6.02.history_title | UX-multi-unit-utility-splitter-i6-02 | 안내문 화면에서 이력 입구로 연 구독 안내 창의 제목 |
> | uxkey:ux.multi_unit_utility_splitter_i6.02.history_desc | UX-multi-unit-utility-splitter-i6-02 | 같은 창의 설명 문장(출시 예정·결제하지 않음) |

## 2. ADR-0006 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0006-history-door-intent.md` (git_blob `cf4f25fe1381b5115d9ed3b84969b2e3bb5a4db6`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001~0005 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 창 틀·가격·구독 시작·닫기·동의 띠·정산 입력·안내문·가격 화면의 기존 요소는 2·5차 Key 그대로다.

```text
apps/web/lib/analytics.ts                            // ADR-0001·0003·0004·0005 위에 바꾸고 더한다
  export type HistoryPlacement = 'after_notice' | 'next_month'
  export const HISTORY_CLICK_SESSION_KEY = 'muus.history_door_click.v1'   // sessionStorage, history_door_click 을 보낸 시각(ISO)
  export const HISTORY_CLICK_SESSION_TTL_MS = 30 * 60 * 1000
  export function trackHistoryDoorView(placement: HistoryPlacement): void
    // getConsent() === 'granted' 일 때만 track(history_door_view{placement}). 아니면 아무것도 하지 않고 쌓지도 않는다
  export function trackHistoryDoorClick(placement: HistoryPlacement, now?: Date): void
    // granted 일 때만: track(history_door_click{placement}), track(pricing_view{source:'history'}),
    //   hasNextMonthStarted() 면 track(next_month_pricing_view{source:'history'}), HISTORY_CLICK_SESSION_KEY 에 now 의 ISO 시각.
    //   unit_limit_hit 는 보내지 않는다. 아니면 아무것도 하지 않는다
  export function hasRecentHistoryDoorClick(now?: Date): boolean   // 세션 표지가 있고 30분 안이면 true. 지우지 않는다
  export type AnalyticsEvent =
    | ...ADR-0001·0003·0004·0005 6절의 항목 그대로, 단 아래 둘만 source 가 넓어진다
    | { name: 'pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' | 'history' } }
    | { name: 'next_month_pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' | 'history' } }
    | { name: 'history_door_view'; params: { placement: HistoryPlacement } }
    | { name: 'history_door_click'; params: { placement: HistoryPlacement } }
    | { name: 'history_preregister_submit'; params: { plan: 'monthly' | 'yearly' | 'none' } }   // 같은 순간 preregister_submit 과 같은 값
  // onConsentChange·ConsentOrigin·track·getConsent·setConsent·hasNextMonthStarted 는 ADR-0001·0005 그대로

apps/web/components/history-door.tsx                 // 새로. UX-i6-01·02 이력 입구
  export interface HistoryDoorProps {
    placement: HistoryPlacement
    screen: '01' | '02'                 // data-ux-key 'ux.multi_unit_utility_splitter_i6.<screen>.history_door'
    onOpen: () => void                  // 누르면(click·Enter·Space) 부른다
  }
  export const HistoryDoor: React.ForwardRefExoticComponent<HistoryDoorProps & React.RefAttributes<HTMLButtonElement>>
    // <button type="button"> 안에 자물쇠 아이콘(aria-hidden), '월별 정산 이력', 알약 표지 '구독·출시 예정'.
    // 접근 이름 '월별 정산 이력 구독·출시 예정'. 첫 effect 에서 ref 로 한 번만 trackHistoryDoorView(placement)
  export const HISTORY_DOOR_LABEL = '월별 정산 이력'
  export const HISTORY_DOOR_BADGE = '구독·출시 예정'

apps/web/components/subscribe-dialog.tsx             // 새로. 2차 한도 창을 이 부품으로 옮긴다(구현에 따로 있는 한도 창 부품이 있으면 이 이름과 꼴로 바꾼다)
  export type SubscribeDialogVariant = { kind: 'limit' } | { kind: 'history'; screen: '01' | '02' }
  export interface SubscribeDialogProps {
    variant: SubscribeDialogVariant
    open: boolean
    onClose: () => void                                   // 닫기·ESC·가림막
    returnFocusRef?: React.RefObject<HTMLElement | null>  // 닫힌 뒤 포커스를 돌릴 요소(이력이면 입구, 한도면 2차 그대로)
  }
  export function SubscribeDialog(props: SubscribeDialogProps): JSX.Element | null
    // open 이 false 면 null. 틀 i2.01.limit_dialog(role=dialog, aria-modal), 가격 i2.01.limit_price_monthly·yearly,
    // 구독 시작 i2.01.limit_start_monthly·yearly(누르면 track subscribe_intent_click{plan} 뒤 pricingHref(plan) 로 이동), 닫기 i2.01.limit_close.
    // limit: 2차 머리 문구 그대로. history: i6.<screen>.history_title = HISTORY_DIALOG_TITLE(aria-labelledby),
    //   i6.<screen>.history_desc = HISTORY_DIALOG_DESC(aria-describedby). 한도 문구는 없다. 열 때 이벤트를 보내지 않는다
  export const HISTORY_DIALOG_TITLE = '월별 정산 이력은 구독 기능입니다'
  export const HISTORY_DIALOG_DESC = '지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.'

apps/web/components/settlement/settlement-form.tsx   // ADR-0005 위에 더한다
  // 「다음 달 정산 시작」 핸들러(ADR-0005 그대로)에서 setHistoryDoorShown(true). 저장하지 않는다
  // historyDoorShown 이면 하단 고정 바 맨 위 줄에 <HistoryDoor placement="next_month" screen="01" ref={doorRef}
  //   onOpen={() => { trackHistoryDoorClick('next_month'); setDialog({ kind: 'history', screen: '01' }) }} />
  // 한도 창은 <SubscribeDialog variant={{ kind: 'limit' }} …>, 여는 쪽이 2차 그대로 unit_limit_hit·pricing_view{source:'dialog'} 를 보낸다
  // 입구·창은 input·splitBill 결과·saveDraft 를 건드리지 않는다

apps/web/components/notice-card.tsx                  // ADR-0002·0005 위에 선택 prop 하나를 더한다
  export interface NoticeCardProps { text: string; unitCount: number; onGenerated?: () => void }
    // 복사 성공 때(notice_generate 를 부르는 자리, 동의와 상관없이) onGenerated?.() 를 부른다. 실패 때는 부르지 않는다
apps/web/app/notice/page.tsx                         // 안내문 화면을 그리는 클라이언트 부품(구현이 다른 파일로 나눴으면 그 파일)
  // 카드마다 onGenerated={() => setHistoryDoorShown(true)}. 「PDF 인쇄」 핸들러는 setHistoryDoorShown(true) 다음 printNotices(n)
  // historyDoorShown 이면 「PDF 인쇄」 바로 위 바 줄에 <HistoryDoor placement="after_notice" screen="02" …>,
  //   onOpen 은 trackHistoryDoorClick('after_notice') 다음 <SubscribeDialog variant={{ kind: 'history', screen: '02' }} …> 를 연다.
  //   입구는 @media print 에서 바와 함께 숨긴다

apps/web/components/pricing-view.tsx                 // 3~5차 구현 꼴 PricingView() 그대로
  export function sendPricingPageView(source: 'page' | 'moveout', now?: Date): void
    // 마운트 때 보내던 묶음 그대로: track(pricing_view{source}), source 'moveout' 이면 moveout_pricing_view 와
    //   hasRecentMoveoutCalc(now) 일 때 moveout_calc_pricing_view, hasNextMonthStarted() 면 next_month_pricing_view{source}
  // 마운트: getConsent() === 'granted' 면 sendPricingPageView(source) 뒤 sentRef = true
  // onConsentChange((consent, origin)): origin 'other_tab' 이고 consent 'granted' 이고 !sentRef 면 sendPricingPageView(그 방문의 source) 한 번, sentRef = true.
  //   'denied' 나 'this_tab' 이면 보내지 않는다. 언마운트 때 구독을 푼다
  // 사전 등록 성공 때 track(preregister_submit{plan}) 뒤 hasRecentHistoryDoorClick() 면 track(history_preregister_submit{plan}) 한 번.
  //   3차 moveout_preregister_submit 규칙은 그대로

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 6개를 더한다(예: 'ux.multi_unit_utility_splitter_i6.02.history_door' -> multiUnitUtilitySplitterI602HistoryDoor).
    // 1~5차 항목은 그대로 둔다
```

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `SettlementInput`·`SplitResult`·정산 파일 꼴은 그대로다. `NoticeCardProps.onGenerated` 와 새 부품의 prop 은 선택 칸이거나 새 타입이다. `AnalyticsEvent` 는 합집합에 항목 셋을 더하고 `pricing_view`·`next_month_pricing_view` 의 `source` 값 하나를 넓힐 뿐이라 1~5차 시험이 그대로 컴파일된다. `dataLayer` 이벤트 목록을 통째로 견주는 시험이 사전 등록 뒤 `history_preregister_submit` 을 만나는 경우는 이력 입구를 누른 시험뿐이라 1~5차 시험에는 나지 않는다.

## 3. ADR N절 5차 발견 처리 가운데 analytics 줄

> - `analytics.test.ts` 단언 인자 `("granted", "this_tab")`, `next_month_start`·표지를 측정 ID 가 있을 때만 쓰는 조건, 띠 닫힘 때 포커스 이동, 입력 객체 비교는 5차 구현대로 받아들인다. 이 ADR 의 새 `track*` 함수도 `track` 과 같은 조건(동의 granted 이고 측정 ID 가 있음)에서만 세션 표지를 쓴다.
