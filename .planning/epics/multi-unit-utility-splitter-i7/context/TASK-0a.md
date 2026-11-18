# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄과 코드 블록은 원문 그대로다. TASK-0d·1 context 도 ADR-0007 6절 전문으로 이 파일 2절을 가리킨다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 타입과 상수는 2절 원문 그대로다.

| export | 자리 | 스텁 본문 |
|---|---|---|
| `MIDMONTH_CLICK_SESSION_KEY` | `apps/web/lib/analytics.ts` | ADR 값 `'muus.midmonth_door_click.v1'` |
| `MIDMONTH_CLICK_SESSION_TTL_MS` | 같은 파일 | ADR 값 `30 * 60 * 1000` |
| `MidmonthViewTracker` | 같은 파일 | 2절 원문 인터페이스 그대로(`markVisible()`·`onConsentGranted()`·`readonly sent: boolean`) |
| `createMidmonthViewTracker()` | 같은 파일 | `markVisible`·`onConsentGranted` 는 아무것도 하지 않고 `sent` 는 늘 `false` 인 객체를 돌려준다 |
| `trackMidmonthDoorClick(now?)` | 같은 파일 | 아무것도 하지 않는다(이벤트도 세션 표지도 쓰지 않는다) |
| `hasRecentMidmonthDoorClick(now?)` | 같은 파일 | `false` |
| `AnalyticsEvent`(합집합) | 같은 파일 | `pricing_view`·`next_month_pricing_view` 의 `source` 에 `'midmonth'` 를 더하고 새 항목 셋(`midmonth_door_view`·`midmonth_door_click` 은 `params: Record<string, never>`, `midmonth_preregister_submit` 은 `params: { plan: 'monthly' \| 'yearly' \| 'none' }`)을 더한다(타입만, 보내는 코드 없음) |

- `pricing_view` 의 `source` 를 넓혀도 지금 코드에 `source` 를 빠짐없이 가르는 `switch`·`never` 는 계획 세션이 찾지 못했다. 타입 검사가 깨지는 곳이 있으면 컴파일만 맞춘다.
- 2절 원문의 `components/midmonth-door.tsx`·`components/subscribe-dialog.tsx`·`settlement-form.tsx`·`pricing-view.tsx` 항목은 이 task 에서 만들거나 고치지 않는다(TASK-1). 인수 시험은 화면을 DOM 으로만 보고 이 부품들을 import 하지 않는다.
- `SettlementInput`·`splitBill`·정산 파일 꼴은 바꾸지 않는다. 6차 함수(`trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`)와 `onConsentChange`·`setConsent`·`track`·`canTrack` 은 그대로 둔다.

### UX Key 셋

`apps/web/lib/ux-keys.ts` 의 `uxKeys` 에 레지스트리 순서대로 더한다. 이름 규칙은 기존과 같다(값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase).

| 상수 이름 | 값 |
|---|---|
| `multiUnitUtilitySplitterI701MidmonthDoor` | `ux.multi_unit_utility_splitter_i7.01.midmonth_door` |
| `multiUnitUtilitySplitterI701MidmonthTitle` | `ux.multi_unit_utility_splitter_i7.01.midmonth_title` |
| `multiUnitUtilitySplitterI701MidmonthDesc` | `ux.multi_unit_utility_splitter_i7.01.midmonth_desc` |

지금 `uxKeys` 는 2차 53개·3차 38개·4차 8개·5차 2개·6차 6개, 모두 107개다(계획 세션이 `apps/web/lib/ux-keys.test.ts` 33~35행에서 확인). 더한 뒤 110개다. `lib/ux-keys.test.ts` 의 「이번」 묶음(6차 6개)은 「6차」 로 이름만 바꾸고 기대값은 그대로 둔다. 이번 에픽 묶음(3개, 화면 01 3개, 목록 `01.midmonth_door`·`01.midmonth_title`·`01.midmonth_desc` 순서)과 접두 `ux.multi_unit_utility_splitter_i7.` 를 더하고, 묶음 합이 전체와 같다는 단언에 이번 묶음을 넣는다.

레지스트리 원문(Product `epics/multi-unit-utility-splitter-i7/ux/keys.md`, git_blob `5738f10c23147e083b5ec2f10db3d9a5e6d2bc21`):

> | UXKEY | 화면 UX ID | 설명 |
> |---|---|---|
> | uxkey:ux.multi_unit_utility_splitter_i7.01.midmonth_door | UX-multi-unit-utility-splitter-i7-01 | 호실 목록 아래(참고 금액 문장 뒤) 본문 안에 늘 있는 잠긴 「달 중간 입주·퇴실 날짜 반영」 입구 버튼. 누르면 구독 안내 창을 달 중간 머리 문구로 연다 |
> | uxkey:ux.multi_unit_utility_splitter_i7.01.midmonth_title | UX-multi-unit-utility-splitter-i7-01 | 달 중간 입구로 연 구독 안내 창의 제목 |
> | uxkey:ux.multi_unit_utility_splitter_i7.01.midmonth_desc | UX-multi-unit-utility-splitter-i7-01 | 같은 창의 설명 문장(거주 일수 반영·출시 예정·결제하지 않음) |

## 2. ADR-0007 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0007-midmonth-door-intent.md` (git_blob `88e0c2d6e7746396372712530ee76064bd9617a4`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001~0006 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다. 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 창 틀·가격·구독 시작·닫기·동의 띠·정산 입력·가격 화면의 기존 요소는 2·5·6차 Key 그대로다.

```text
apps/web/lib/analytics.ts                            // ADR-0001·0003~0006 위에 바꾸고 더한다
  export const MIDMONTH_CLICK_SESSION_KEY = 'muus.midmonth_door_click.v1'   // sessionStorage, midmonth_door_click 을 보낸 시각(ISO)
  export const MIDMONTH_CLICK_SESSION_TTL_MS = 30 * 60 * 1000
  export interface MidmonthViewTracker {
    markVisible(): void          // 입구가 처음 절반 이상 보였다. getConsent() === 'granted' 이고 아직 안 보냈으면 track(midmonth_door_view) 한 번
    onConsentGranted(): void     // 같은 탭 동의 순간. 이미 보였고 아직 안 보냈으면 track(midmonth_door_view) 한 번. 안 보였으면 아무것도 안 한다
    readonly sent: boolean       // 이 방문에서 보냈는가
  }
  export function createMidmonthViewTracker(): MidmonthViewTracker
    // 방문(부품 인스턴스)마다 하나. 두 번째 보냄은 없다. 동의 거절·미정이면 보내지 않고 쌓지도 않는다
  export function trackMidmonthDoorClick(now?: Date): void
    // granted 일 때만: track(midmonth_door_click), track(pricing_view{source:'midmonth'}),
    //   hasNextMonthStarted() 면 track(next_month_pricing_view{source:'midmonth'}), MIDMONTH_CLICK_SESSION_KEY 에 now 의 ISO 시각.
    //   unit_limit_hit 는 보내지 않는다. 아니면 아무것도 하지 않는다
  export function hasRecentMidmonthDoorClick(now?: Date): boolean   // 세션 표지가 있고 30분 안이면 true. 지우지 않는다
  export type AnalyticsEvent =
    | ...ADR-0001·0003~0006 6절의 항목 그대로, 단 아래 둘만 source 가 넓어진다
    | { name: 'pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' | 'history' | 'midmonth' } }
    | { name: 'next_month_pricing_view'; params: { source: 'dialog' | 'page' | 'moveout' | 'history' | 'midmonth' } }
    | { name: 'midmonth_door_view'; params: Record<string, never> }      // 매개변수 없음
    | { name: 'midmonth_door_click'; params: Record<string, never> }     // 매개변수 없음
    | { name: 'midmonth_preregister_submit'; params: { plan: 'monthly' | 'yearly' | 'none' } }   // 같은 순간 preregister_submit 과 같은 값
  // onConsentChange·ConsentOrigin·track·getConsent·setConsent·hasNextMonthStarted 는 ADR-0001·0005 그대로

apps/web/components/midmonth-door.tsx                // 새로. UX-i7-01 달 중간 입구
  export interface MidmonthDoorProps {
    onOpen: () => void                  // 누르면(click·Enter·Space) 부른다
  }
  export const MidmonthDoor: React.ForwardRefExoticComponent<MidmonthDoorProps & React.RefAttributes<HTMLButtonElement>>
    // <button type="button" data-ux-key="ux.multi_unit_utility_splitter_i7.01.midmonth_door"> 안에 자물쇠 아이콘(aria-hidden),
    //   MIDMONTH_DOOR_LABEL, 그 아래 줄 알약 표지 MIDMONTH_DOOR_BADGE. 접근 이름 '달 중간 입주·퇴실 날짜 반영 구독·출시 예정'.
    // 첫 effect: tracker = createMidmonthViewTracker()(ref 로 방문 동안 유지),
    //   IntersectionObserver(threshold 0.5) 첫 intersectionRatio >= 0.5 에 tracker.markVisible() 뒤 disconnect.
    //   IntersectionObserver 가 없으면 마운트 때 markVisible().
    //   onConsentChange((consent, origin) => origin === 'this_tab' && consent === 'granted' && tracker.onConsentGranted()).
    //   언마운트 때 관찰·구독을 푼다
  export const MIDMONTH_DOOR_LABEL = '달 중간 입주·퇴실 날짜 반영'
  export const MIDMONTH_DOOR_BADGE = '구독·출시 예정'

apps/web/components/subscribe-dialog.tsx             // ADR-0006 위에 변형 하나를 더한다
  export type SubscribeDialogVariant = { kind: 'limit' } | { kind: 'history'; screen: '01' | '02' } | { kind: 'midmonth' }
  // SubscribeDialogProps·SubscribeDialog 는 ADR-0006 그대로(open 이 false 면 null, 열 때 이벤트 없음).
  // midmonth: i7.01.midmonth_title = MIDMONTH_DIALOG_TITLE(aria-labelledby), i7.01.midmonth_desc = MIDMONTH_DIALOG_DESC(aria-describedby).
  //   한도 문구·날짜 입력은 없다. 틀·가격·구독 시작·닫기는 2차 Key 그대로
  export const MIDMONTH_DIALOG_TITLE = '달 중간 입주·퇴실 날짜 반영은 구독 기능입니다'
  export const MIDMONTH_DIALOG_DESC = '달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.'

apps/web/components/settlement/settlement-form.tsx   // ADR-0005·0006 위에 더한다
  // 호실 목록 면 바로 아래(결과가 있으면 참고 금액 문장 다음)에 늘 <MidmonthDoor ref={midmonthDoorRef}
  //   onOpen={() => { trackMidmonthDoorClick(); setDialog({ kind: 'midmonth' }) }} />
  // <SubscribeDialog variant={dialog} open={dialog !== null} onClose={…} returnFocusRef={dialog?.kind === 'midmonth' ? midmonthDoorRef : …} />
  // 입구·창은 input·splitBill 결과·saveDraft 를 건드리지 않는다. 6차 HistoryDoor 는 그대로

apps/web/components/pricing-view.tsx                 // ADR-0006 위에 더한다
  // 사전 등록 성공 때 track(preregister_submit{plan}) 뒤 hasRecentMidmonthDoorClick() 면 track(midmonth_preregister_submit{plan}) 한 번.
  //   ADR-0006 history_preregister_submit·3차 moveout_preregister_submit 규칙은 그대로

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 3개를 더한다(예: 'ux.multi_unit_utility_splitter_i7.01.midmonth_door' -> multiUnitUtilitySplitterI701MidmonthDoor).
    // 1~6차 항목은 그대로 둔다
```

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `SettlementInput`·`SplitResult`·정산 파일 꼴은 그대로다. `SubscribeDialogVariant` 와 `AnalyticsEvent` 는 합집합에 항목을 더하고 `pricing_view`·`next_month_pricing_view` 의 `source` 값 하나를 넓힐 뿐이라 1~6차 시험이 그대로 컴파일된다. `dataLayer` 이벤트 목록을 통째로 견주는 1~6차 시험은 정산 입력 화면에서 입구가 보이면 `midmonth_door_view` 를 하나 더 만난다. 그런 시험이 있으면 S4a 가 이름으로 거른 단언으로 바꾸는 일을 그 시험을 고치는 task 범위에 넣는다(통째 비교를 피하려고 노출을 늦추지 않는다).

## 3. 계획 세션이 지금 코드에서 본 것

- `apps/web/lib/analytics.ts` 의 `AnalyticsEvent` 는 14~87행 합집합이고 `pricing_view`·`next_month_pricing_view` 의 `source` 가 지금 `"dialog" | "page" | "moveout" | "history"` 다. 6차 상수 `HISTORY_CLICK_SESSION_KEY`·`HISTORY_CLICK_SESSION_TTL_MS` 가 94~95행에 있다. 새 상수는 그 옆에 둔다.
- 6차 구현은 ADR-0006 6절과 이름이 조금 다르다: 창 변형 타입 이름이 `SubscribeVariant`(`components/subscribe-dialog.tsx`)이고 `open` prop 없이 부모가 열 때만 그린다. 이 task 는 그 파일을 고치지 않는다(TASK-1 몫).
