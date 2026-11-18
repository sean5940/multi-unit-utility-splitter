# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC 원문은 `TASK-0d.md` 2절(TC-001~007), ADR-0007 6절 시그니처 전문은 `TASK-0a.md` 2절이다. 화면 상태·보이는 문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.4·4.5절이다.

## 1. ADR-0007 2절 결정과 부연

- 원본: Product `decisions/adr/0007-midmonth-door-intent.md` (git_blob `88e0c2d6e7746396372712530ee76064bd9617a4`)

> **결정**: 달 중간 입구(`MidmonthDoor`)는 정산 입력 화면에 늘 그리고, 부품 안 IntersectionObserver(threshold 0.5)가 처음 절반 이상 보인 순간을 기억해 순수 상태 객체 `createMidmonthViewTracker` 에 알리며, 그 객체가 「보였음」 과 「동의 granted」 가 처음 함께 성립한 순간(보인 순간이나 같은 방문의 동의 순간)에 `midmonth_door_view` 를 방문당 한 번 보내고, 입구를 누르면 `trackMidmonthDoorClick` 이 동의 granted 일 때만 `midmonth_door_click`·`pricing_view{source:'midmonth'}` 와 세션 표지를 남긴 뒤 `SubscribeDialog` 를 `{ kind: 'midmonth' }` 로 열고, 가격 화면은 표지가 30분 안이면 사전 등록 성공 때 파생 `midmonth_preregister_submit` 을 함께 보낸다.
>
> 부연:
>
> - 등록부를 따른 줄: 호스팅 「Firebase Hosting」, 저장 「Firestore + 에뮬레이터」(사전 등록, 2차 그대로), 지표 「GA4」. 공용 계정(deploy.json `firebase_account`·`ga4_account`)과 절차는 1~6차 그대로다. 입구·창은 서버를 부르지 않고 날짜를 받지 않는다(viability collects 그대로).
> - 자리: `components/settlement/settlement-form.tsx` 가 호실 목록 면 바로 아래(계산 결과가 있으면 참고 금액 문장 다음)에 `<MidmonthDoor>` 를 조건 없이 그린다. 첫 방문·계산 전후·「다음 달 정산 시작」 뒤·눈금 오류·호실 4개 모두 하나다. 6차 이력 입구(하단 바 맨 위 줄)는 그대로 둔다. 입구·창은 `input`·`splitBill` 결과·`saveDraft` 를 건드리지 않는다.
> - 노출(보임 판정): `MidmonthDoor` 의 첫 effect 가 `IntersectionObserver(cb, { threshold: 0.5 })` 로 버튼을 관찰하고 `intersectionRatio >= 0.5` 가 처음 오면 `tracker.markVisible()` 뒤 관찰을 끊는다. 하단 바·동의 띠가 덮어도 따로 판정하지 않는다(UXDR-0007). `IntersectionObserver` 가 없는 환경(jsdom, 오래된 브라우저)이면 마운트 때 보인 것으로 친다. 부품이 다시 그려져도(계산·호실 추가·「다음 달 정산 시작」) 같은 tracker 를 ref 로 들고 있어 다시 보내지 않는다. 새로 고치거나 가격 화면에서 돌아오면 새 방문이라 다시 센다(UX-i7-01 5절).
> - 노출(동의): tracker 는 `onConsentChange` 를 구독해 `origin === 'this_tab'` 이고 granted 이면 `tracker.onConsentGranted()` 를 부른다. 보였고 아직 보내지 않았으면 그때 한 번 보낸다. 아직 안 보였으면 뒤에 처음 보일 때 보낸다. 다른 탭 동의(`other_tab`)는 spec N절대로 따라잡지 않는다. 거절이면 보내지 않는다. 언마운트 때 구독과 관찰을 푼다.
> - 누름(마우스·Enter·Space): 여는 쪽이 `trackMidmonthDoorClick()` 다음 `setDialog({ kind: 'midmonth' })` 를 부른다. `trackMidmonthDoorClick` 은 그 순간 동의 granted 일 때만 누를 때마다 `midmonth_door_click`·`pricing_view{source:'midmonth'}` 를 한 번씩 보내고, ADR-0005 규칙대로 `hasNextMonthStarted()` 면 `next_month_pricing_view{source:'midmonth'}` 도 보내며, `sessionStorage` `muus.midmonth_door_click.v1` 에 시각을 쓴다. 동의 전·거절 뒤 누름은 아무것도 쌓지 않아 나중에 동의해도 나가지 않는다. `unit_limit_hit` 는 보내지 않는다.
> - 창: `SubscribeDialog` 의 변형 합집합에 `{ kind: 'midmonth' }` 를 더한다. 머리 두 줄만 `i7.01.midmonth_title`(창의 `aria-labelledby`)·`i7.01.midmonth_desc`(`aria-describedby`)에 UX-i7-01 3절 문구를 그리고 한도 문구·날짜 칸은 없다. 열 때만 그리고 닫으면 DOM 에서 빠지며(6차 TASK-1 구조) 닫으면 `returnFocusRef` 로 입구에 포커스를 돌린다. 창은 열 때 이벤트를 보내지 않는다. 「월/연 구독 시작」 은 2차 그대로 `subscribe_intent_click{plan}` 뒤 `pricingHref(plan)` 로 간다. 이메일 칸은 두지 않는다(UXDR-0007).
> - 창의 구독 시작으로 들어온 가격 화면은 ADR-0006 과 같이 자기 노출을 `pricing_view{source:'page'}` 로 낸다. 입구 클릭은 창이 열린 순간 이미 `source=midmonth` 로 셌다.
> - MET-02 파생 `midmonth_preregister_submit`: 가격 화면이 `preregister_submit{plan}` 을 보내는 순간 `hasRecentMidmonthDoorClick()`(표지가 30분, GA4 세션 제한 시간 안)이면 같은 `plan` 으로 한 번 함께 보낸다. 표지는 지우지 않는다. ADR-0006 `history_preregister_submit` 과 같은 꼴이고 두 표지는 따로라 두 입구를 다 누른 사용자는 둘 다 낸다. hypothesis 의 「같은 세션에서 그 뒤」 를 같은 탭 30분 안으로 좁혀 엄격하다.
> - UX Key: 이번 에픽 Key 3개를 `lib/ux-keys.ts` 의 `uxKeys` 에 더한다. 1~6차 항목은 그대로다.

ADR-0007 3절 Risks 첫 줄:

> | 입구가 절반 넘게 보이기 전에 키보드로 포커스해 누른다(Tab 이동은 보통 스크롤해 보이게 하지만 하단 바가 덮는 자리) | 클릭이 노출보다 먼저 나 MET-01 분자가 분모 밖 사용자를 조금 센다 | 겹침 판정이 없어 바가 덮어도 뷰포트 안으로 치므로 드물다. GA4 탐색에서 `midmonth_door_click` 사용자 가운데 `midmonth_door_view` 가 없는 사용자 수를 본다 |

## 2. 화면 명세 UX-i7-01 1절

- 원본: Product `epics/multi-unit-utility-splitter-i7/ux/screens/UX-multi-unit-utility-splitter-i7-01.md` (git_blob `2b8151c80c5aacd03764d32921d84ba0bcec786e`)

> ### 달 중간 입주·퇴실 입구
>
> - **보이는 때**: 늘. 첫 방문(저장된 정산 없음), 계산 전, 계산 뒤, 「다음 달 정산 시작」 뒤, 눈금 오류가 난 동안, 호실이 4개일 때 모두 같은 자리에 하나 있다. 입구가 있다고 입력·호실 목록·금액·정산 월이 바뀌지 않는다.
> - **자리**: 본문 흐름 안, 호실 목록 면(「호실 추가」 가 든 올린 면) 바로 아래. 계산 결과가 있으면 그 아래 참고 금액 문장(「사설 계량기 눈금으로 나눈 참고 금액입니다.」) 다음에 둔다. 결과와 참고 문장 사이를 끊지 않으려는 것이다. 하단 고정 바 안에 두지 않는다(6차 이력 입구는 바 맨 위 줄에 그대로 있고 두 입구는 따로 보인다).
> - **꼴**: 보조 버튼 모양의 한 줄 넓이 버튼(올린 면 바탕, ink 글자, hairline 경계, radius 8px, 최소 높이 64px). 왼쪽에 자물쇠 선 아이콘(20px, 장식이라 `aria-hidden`), 오른쪽에 두 줄: 위는 「달 중간 입주·퇴실 날짜 반영」(16px 500), 아래는 「구독·출시 예정」 알약 표지(13px, ink-muted 글자와 hairline 경계). 이름이 길어 6차 이력 입구처럼 표지를 같은 줄 끝에 두면 390 폭에서 넘친다. 표지는 색이 아닌 글로 잠김을 알린다. 접근 이름은 버튼 글 전체 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다.
> - **누르면**(마우스·Enter·Space 모두): 구독 안내 창을 달 중간 머리 문구로 연다(아래). 정산 입력·호실 목록·금액은 바뀌지 않는다. Tab 순서는 문서 순서다(호실 추가 → 입구 → 하단 바).
> - **측정**(정본은 엔지니어 analytics-spec): 「화면에 보인 순간」 은 입구 높이의 절반 이상이 뷰포트 안에 처음 들어온 순간이다(UXDR-0007). 그 순간 분석에 동의돼 있으면 `midmonth_door_view` 를 그 페이지 방문에 한 번 보낸다. 동의 전에 이미 보였으면 보냈다고 치지 않고 기억만 해 두었다가, 같은 방문에서 동의하는 순간 한 번 보낸다. 동의 때 아직 보이지 않았으면 뒤에 처음 보일 때 한 번 보낸다. 계산·호실 추가·「다음 달 정산 시작」·스크롤 왕복은 다시 보내지 않는다. 누르면 동의한 사용자에게만 `midmonth_door_click` 과 `pricing_view`(source=midmonth)를 한 번씩 보낸다. 동의 전이나 거절 뒤의 누름은 나중에 동의해도 따라잡지 않는다. `unit_limit_hit` 는 보내지 않는다. 이벤트에 고지서 총액·눈금·금액·호실 이름을 싣지 않는다.
>
> ### 구독 안내 창(달 중간 머리 문구)
>
> - 2차 무료 한도 창(`i2.01.limit_dialog`)과 같은 부품이다. 하단에서 올라온 대화 창, 같은 가림막·그림자·닫기, 월 4,900원·연 39,000원 두 줄과 「월 구독 시작」·「연 구독 시작」 을 그대로 쓴다. 바뀌는 것은 머리 두 줄(제목과 설명)뿐이다. 한도 문구(「5번째 호실부터는 구독으로 계산합니다」 와 무료 한도 설명)는 나오지 않고 날짜 입력 칸도 없다.
> - 창은 열 때만 그려지고 닫으면 화면에서 사라진다(6차 TASK-1 구조 그대로).
> - 닫기·ESC·가림막 누르기로 닫히고 포커스는 달 중간 입구로 돌아간다. 창이 열린 동안 포커스는 창 안에 갇힌다.
> - 「월 구독 시작」·「연 구독 시작」 은 2차 그대로 결제 없이 그 요금제를 고른 가격 화면(`/pricing?plan=monthly|yearly`, UX-i2-03)으로 가고 `subscribe_intent_click` 을 2차 정의 그대로 보낸다. 사전 등록 이메일은 창에서 받지 않고 가격 화면에서 2차 그대로 받는다(UXDR-0007). 가격 화면은 이번 증분에 바뀌지 않는다.

> ## 5. 닫힘 경로
>
> - 창 닫기·ESC·가림막 → 같은 화면, 입력 그대로, 창은 화면에서 사라지고 포커스는 달 중간 입구.
> - 창 「월 구독 시작」·「연 구독 시작」 → 가격 화면(UX-i2-03, push). 「계산으로 돌아가기」 로 돌아오면 새 페이지 방문이라 입구 노출은 그 방문에서 다시 한 번 센다.

## 3. analytics-spec 이벤트 넷

- 원본: Product `epics/multi-unit-utility-splitter-i7/analytics-spec.md` (git_blob `92287f2bf1c6df541cd5275daf84ba880c3c5bac`)

> ### EVT-multi-unit-utility-splitter-i7-01 달 중간 입구 노출(MET-01 분모)
> instruments: MET-multi-unit-utility-splitter-i7-01; event-name: midmonth_door_view; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: 없음
> 세는 시점: 정산 입력 화면(`/`)의 입구 높이 절반 이상이 뷰포트 안에 처음 들어온 순간, 그 페이지 방문에 한 번(UXDR-0007, ADR-0007 2절). 그 순간 동의가 granted 면 바로 보낸다. 동의 전에 이미 보였으면 같은 방문 같은 탭에서 동의하는 순간 한 번 보낸다. 동의 때 아직 안 보였으면 뒤에 처음 보일 때 보낸다. 계산·호실 추가·「다음 달 정산 시작」·스크롤 왕복은 다시 보내지 않는다. 거절이나 다른 탭 동의는 따라잡지 않는다. 입구가 첫 화면 안에 드는지가 창 높이에 달려 S6 스모크의 load 로 늘 난다고 할 수 없어 `trigger: flow` 로 두었고 인수 시험이 입구를 보이게 스크롤한 뒤 확인한다.
>
> ### EVT-multi-unit-utility-splitter-i7-02 달 중간 입구 클릭(North Star 분자, MET-02 분모)
> instruments: MET-multi-unit-utility-splitter-i7-01, MET-multi-unit-utility-splitter-i7-02; event-name: midmonth_door_click; trigger-path: /; trigger: click:[data-ux-key="ux.multi_unit_utility_splitter_i7.01.midmonth_door"]; conversion: true; collects: ga4_cookie
>
> 매개변수: 없음
> 세는 시점: 입구를 누른 순간(마우스·Enter·Space), 누를 때마다 한 번. 같은 순간 기존 이벤트 `pricing_view` 를 `source`=midmonth 로 한 번 보내고(창이 열려 가격 두 줄이 보이는 순간이다), 같은 브라우저에 5차 `next_month_start` 표지가 있으면 5차 규칙 그대로 `next_month_pricing_view`(source=midmonth)도 한 번 보낸다. `unit_limit_hit` 는 보내지 않는다. 동의 granted 일 때만 보내고 실제로 보낸 순간 `sessionStorage` `muus.midmonth_door_click.v1` 에 시각을 쓴다(EVT-03 판단용). 동의 전·거절 뒤 누름은 쌓지 않아 나중에 동의해도 나가지 않는다. 입구가 정산 입력 화면에 늘 있어 S6 스모크가 동의 뒤 한 번 눌러 확인할 수 있다.
>
> ### EVT-multi-unit-utility-splitter-i7-03 달 중간 입구 클릭 뒤 사전 등록(MET-02 분자)
> instruments: MET-multi-unit-utility-splitter-i7-02; event-name: midmonth_preregister_submit; trigger-path: /pricing; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan`=monthly|yearly|none(같은 순간 보내는 EVT-04 와 같은 값)
> 세는 시점: EVT-04 를 보내는 순간, 같은 탭의 `muus.midmonth_door_click.v1` 표지가 30분(GA4 세션 제한 시간) 안이면 함께 한 번. hypothesis 의 「`midmonth_door_click` 뒤 같은 세션의 `preregister_submit`」 을 이벤트 하나로 옮겼고 다른 탭·30분 넘는 세션은 빠져 더 엄격하다. 이메일 값은 싣지 않는다.
>
> ### EVT-multi-unit-utility-splitter-i7-04 사전 등록 제출 성공
> instruments: MET-multi-unit-utility-splitter-i7-02; event-name: preregister_submit; trigger-path: /pricing; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan`=monthly|yearly|none(2차 그대로)
> 세는 시점: 2차 그대로다. 가격 화면에서 사전 등록 이메일 저장이 성공한 순간. hypothesis MET-02 가 이름으로 가리키는 이벤트이고 판정 숫자는 EVT-03 으로 센다. 2차의 전환 표시는 2차 그대로 두고 이 문서가 새로 걸지 않는다.

## 4. 계획 세션이 지금 코드에서 본 자리(ADR 6절과 다른 곳)

- 6차 구현은 ADR-0006 6절 꼴과 이름이 조금 다르고, ADR-0007 6절은 ADR-0006 꼴로 적었다. 지금 코드에 맞춰 넣는다. 인수 시험은 이 부품들을 import 하지 않고 DOM 으로만 본다.
  - 창 변형 타입은 `apps/web/components/subscribe-dialog.tsx` 의 `SubscribeVariant`(`{ kind: "limit" } | { kind: "history"; screen: "01" | "02" }`)다. 여기에 `{ kind: "midmonth" }` 를 더하고 `MIDMONTH_DIALOG_TITLE`·`MIDMONTH_DIALOG_DESC` 를 export 한다. 이름을 `SubscribeDialogVariant` 로 바꾸지 않는다(6차 코드·시험 회귀). `SubscribeDialog` 는 `open` prop 없이 부모가 열 때만 그리고(`{dialog && <SubscribeDialog …/>}`), props 는 `variant`·`returnFocusRef`·`onClose` 다. 지금 머리 두 줄은 `history ? … : 한도 문구` 두 갈래라 세 갈래로 바꾼다. `aria-describedby` 는 history 일 때만 달려 있으니 midmonth 일 때도 단다. limit 변형의 머리 문구·`aria-describedby` 없음은 2차 그대로 둔다.
  - 6차 `HistoryDoor` 는 forwardRef 가 아니라 `buttonRef` prop 을 받는다. 새 `MidmonthDoor` 는 ADR 6절 이름(`MidmonthDoor`·`MIDMONTH_DOOR_LABEL`·`MIDMONTH_DOOR_BADGE`)으로 `apps/web/components/midmonth-door.tsx` 에 두되 ref 를 forwardRef 로 받든 prop 으로 받든 정산 입력 화면이 그 버튼으로 포커스를 돌릴 수 있으면 된다. `data-ux-key` 는 `uxKeys.multiUnitUtilitySplitterI701MidmonthDoor`(TASK-0a 가 더한다)로 단다.
- 정산 입력 화면 `apps/web/components/settlement/settlement-form.tsx`:
  - 호실 면(`<section … aria-labelledby={`${id}-units`}>`, 「호실 추가」 버튼 포함)이 473~518행, 공용분 문장이 525~535행, 참고 금액 문장 「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 536~538행(늘 그려진다), 퇴실 일할 계산기 링크 문단이 539~548행이다. 입구는 참고 금액 문장 바로 다음, 퇴실 링크 문단 앞에 둔다. 그래야 Tab 순서가 「호실 추가 → 입구」 이고 결과·참고 문장 사이를 끊지 않는다.
  - 지금 창 상태는 `const [dialog, setDialog] = useState<SubscribeVariant | null>(null)` 이고 창은 `returnFocusRef={dialog.kind === "limit" ? unitAddRef : doorRef}` 다. midmonth 이면 새 입구 ref 로 돌린다. 한도 창의 「호실 추가」 복귀와 이력 창의 이력 입구 복귀는 그대로다.
  - 한도 창 여는 쪽(`addUnit`)의 `unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}` 와 이력 입구 `openHistory` 는 그대로 둔다.
  - 6차 이력 입구는 `BottomDock` 안(`ConsentBanner` 다음, `BottomBar` 위)에 있다. 달 중간 입구는 하단 바에 넣지 않는다.
- 사전 등록 성공 이벤트는 ADR 이 적은 `components/pricing-view.tsx` 가 아니라 `apps/web/components/pricing/prereg-form.tsx` 의 `handleSubmit` 이 보낸다(`preregister_submit` 다음 `hasRecentHistoryDoorClick()` 이면 `history_preregister_submit`, 다음 `source === "moveout"` 이면 `moveout_preregister_submit`). `midmonth_preregister_submit` 은 그 자리에서 `preregister_submit` 뒤에 같은 꼴로 둔다. 그래서 이 task 는 `pricing-view.tsx` 를 고치지 않는다.
- `lib/analytics.ts` 에는 TASK-0a 가 두 상수·`MidmonthViewTracker`·함수 셋 스텁과 이벤트 타입을 둔다. 이 task 는 본문만 채운다. 본문은 6차 `trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`(276~312행)과 같은 꼴(`canTrack()` 조건, 저장소 예외 삼킴, 세션 표지는 실제로 보낸 때만)으로 쓴다. tracker 의 「보냈다」 는 `track` 을 실제로 부른 때만 켠다(측정 ID 가 없거나 동의가 granted 가 아니면 켜지 않는다). 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)는 고치지 않는다.
- 입구 effect 는 React 개발 모드의 effect 두 번 실행(Strict Mode)에도 tracker 하나로 한 번만 보내도록 tracker 를 ref 에 둔다(정리 함수가 관찰·구독을 풀고 다시 걸어도 tracker 의 `sent` 가 막는다).
- 옆 단위 시험: `apps/web/lib/analytics.test.ts`, `apps/web/components/pricing/prereg-form.test.ts`, `apps/web/components/settlement/settlement-form.test.ts`, `apps/web/components/history-door.test.ts`(6차 입구 단위 시험, 새 `midmonth-door.test.ts` 의 꼴 참고)가 있다. jsdom 에는 IntersectionObserver 가 없어 단위 시험에서는 마운트 때 보인 것으로 치는 갈래를 탄다.
