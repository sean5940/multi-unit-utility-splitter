# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC 원문은 `TASK-0d.md` 2절(TC-001~011), ADR-0005 6절 시그니처 전문은 `TASK-0a.md` 2절이다. 화면 상태·보이는 문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.6·4.7절이다.

## 1. ADR-0005 2절 해당 부연

- 원본: Product `decisions/adr/0005-next-month-cycle.md` (git_blob `54ab714742e193e424fe161ba04baa71de3f2ed8`)

> **결정**: 지난달 총액은 `SettlementInput` 과 정산 파일 꼴을 바꾸지 않고 `localStorage` 표지 `muus.prev_total.v1`(`{ month, total }`)로만 남겨 지금 정산 월과 같을 때 보이고, 총액 대기는 순수 함수 `isAwaitingBillTotal` 로 판정하며, 다른 탭의 동의 변경은 `window` 의 `storage` 이벤트로 `onConsentChange` 에 알려 동의 띠를 닫고 퇴실 페이지에서만 `moveout_view` 를 따라잡는다.
>
> - 다음 달 정산 시작: 바탕은 1차대로 저장된 완결 정산(`loadSettlement()`)이다. `startNextMonth(base)` 가 `nextMonthInput(base)`(지난달 눈금 = 직전 이번 달 눈금, 이번 달 눈금 null, 정산 월 + 1)에 `billTotal: null` 을 더한 입력과 `prevTotal = base.billTotal` 을 돌려준다. 화면은 그 입력으로 상태를 바꾸고 `saveDraft` 를 부른다(1차 그대로). `prevTotal` 이 null 이 아니면 `savePrevTotalHint({ month: 새 정산 월, total: prevTotal })`, null 이면 `clearPrevTotalHint()` 다.
>   - 연달아 다시 누르면 바탕이 같은 완결 정산이라 같은 입력과 같은 문구가 다시 나온다(UX-i5-01 N절이 적은 「두 번째는 none」 은 이 결정으로 생기지 않는다. 문구는 바탕 정산에 총액이 있으면 늘 보인다).
>   - `prev_total_hint` 가 none 이 되는 것은 바탕 정산의 `billTotal` 이 null 일 때뿐이다. 완결 정산은 총액이 있어야 저장되므로 이번 꼴에서는 거의 나지 않는다. spec N절대로 AC 는 shown 만 고정한다.
> - 참고 문구를 보일 때: `loadPrevTotalHint()` 가 있고 그 `month` 가 지금 입력의 정산 월과 같을 때만 `i5.01.prev_total_hint` 를 「지난달 총액 <formatWon(total)>」 로 보인다. 그래서 이번 달 총액을 넣은 뒤에도, 새로 고친 뒤(draft)에도, 탭을 닫고 다시 열어 완결 정산을 연 뒤에도 같은 달이면 남는다. 다음 「다음 달 정산 시작」 이 표지를 갈아 끼운다. 「파일 불러오기」 가 성공하면 `clearPrevTotalHint()` 로 지운다(UXDR-0005). 정산 월을 손으로 바꾸면 달이 달라 보이지 않는다. 표지는 계산·파일 어디에도 쓰지 않는다.
> - 정산 파일: 지난달 총액을 담지 않는다. 파일 꼴과 판 번호(ADR-0002 `version: 1`)를 바꾸지 않아 1~4차 파일과 시험이 그대로다.
> - 총액 대기: `isAwaitingBillTotal(input)` 은 `input.billTotal === null` 이고 `splitBill({ ...input, billTotal: 0 }).ok` 일 때 true 다(총액 칸 말고는 다 들어와 오류가 없다). 그때 화면은 결과 줄을 그리지 않고(`splitBill(input)` 이 `incomplete` 라 1차 그대로 금액이 없다) 호실 목록 아래 `i5.01.total_wait`(role=status)를 보이며 총액 칸의 `aria-describedby` 에 그 id 를 더한다. 하단 합계는 「계산 전」, 「안내문 만들기」 는 비활성이다(1차 그대로). `splitBill`·`SplitError` 는 바꾸지 않는다.
> - `next_month_start`: 「다음 달 정산 시작」 을 눌러 지난달 눈금이 채워진 순간 누를 때마다 한 번 `track({ name: 'next_month_start', params: { prev_total_hint } })` 를 부른다(문구가 보이면 shown, 아니면 none). `track` 이 동의 granted 일 때만 보내므로 동의 전·거절이면 아무것도 나지 않고 쌓지도 않는다(나중에 동의해도 따라잡지 않는다, spec N절). 실제로 보낸 경우에만 아래 두 표지를 쓴다. 금액·눈금·호실 이름은 싣지 않는다.
> - 판정 파생 이벤트(S7 이 이름별 고유 사용자로 셀 수 있게, ADR-0004 와 같은 방식):
>   - `next_month_notice_generate`(MET-01 분자): `next_month_start` 를 보낸 순간 `sessionStorage` `muus.next_month_start.v1` 에 시각을 쓴다. `notice_generate` 를 보내는 순간 그 표지가 30분(GA4 세션 제한 시간) 안이면 함께 한 번 보낸다(매개변수 `format`·`units` 는 같은 값). 표지는 지우지 않는다.
>   - `next_month_pricing_view`(MET-02 분자): `next_month_start` 를 보낸 순간 `localStorage` `muus.next_month_started.v1` 에 시각을 쓴다. `pricing_view` 를 보내는 순간(어느 `source` 든) 그 표지가 있으면 함께 한 번 보낸다(매개변수 `source` 는 같은 값).
> - 첫 안내문 시각: `recordFirstNotice(now)` 한 함수가 `getConsent() === 'granted'` 이고 `muus.first_notice_at.v1` 이 비어 있을 때만 시각을 쓴다. 문자 복사 성공(`NoticeCard`)과 PDF 인쇄 직전(`printNotices`)이 `notice_generate` 를 부르는 자리에서 이 함수를 부른다. 2차 발견대로 지금도 동의한 사용자에게만 쓰면 동작은 그대로이고 그 판단을 이 함수 하나로 모은다. 이미 남은 시각은 그대로 둔다(spec N절). 파일에 담지 않는 2차 결정(ADR-0002)도 그대로다.
> - UX Key: 이번 에픽 Key 2개를 `lib/ux-keys.ts` 의 `uxKeys` 에 더한다. 1~4차 항목은 그대로 둔다.

## 2. UX-i5-01 1절 바뀌는 곳

- 원본: Product `epics/multi-unit-utility-splitter-i5/ux/screens/UX-multi-unit-utility-splitter-i5-01.md` (git_blob `7d369f9fc2f60a36735c80de9c25af92eb14092f`)

> ### 다음 달 정산 시작(바뀌는 곳)
>
> 누르면 1차 동작 그대로 각 호실의 지난달 눈금 칸을 직전 이번 달 눈금으로 채우고 이번 달 눈금 칸을 비우며 정산 월을 다음 달로 올린다. 고지서 총액 칸도 1차 그대로 비운다. 여기에 아래를 더한다.
>
> - **지난달 총액 참고 문구**(AC-i5-001): 직전 정산에 고지서 총액이 있었으면 고지서 총액 칸 바로 아래에 「지난달 총액 <금액>원」 을 보조 글(13px, ink-muted, tabular 숫자)로 보인다. 금액은 `Intl.NumberFormat('ko-KR')` 천 단위 쉼표 꼴이다. 칸과 `aria-describedby` 로 잇는다. 2열 격자의 왼쪽 칸 안에 붙어 칸 너비를 넘지 않는다.
>   - 문구는 칸의 값도 자리 표시(placeholder)도 아니다. 계산에 쓰지 않고 눌러도 아무 일이 없다(링크·버튼이 아니다). 총액 칸을 채워 주는 기능을 두지 않는다(spec N절, A-03).
>   - 직전 정산에 총액이 없었으면(빈 총액으로 저장된 상태에서 다시 누른 경우, 옛 저장 꼴) 문구를 보이지 않는다. 이때 이벤트 매개변수는 `prev_total_hint=none` 이다.
> - **문구가 남는 동안**: 이번 달 고지서 총액을 넣은 뒤에도 남는다(이번 달과 견주는 단서다). 새로 고쳐도 남는다(저장된 이번 정산에 지난달 총액이 함께 남는다). 다음 「다음 달 정산 시작」 을 누르면 그때의 총액으로 바뀐다. 「파일 불러오기」 로 입력을 바꾸면 사라진다(정산 파일은 지난달 총액을 담지 않는다. 담을지는 엔지니어 ADR 이 정하고, 담지 않으면 사라지는 것이 맞다).
> - 포커스는 옮기지 않는다. 건물주는 계량기를 읽어 이번 달 눈금부터 넣는다.
>
> ### 총액이 빈 동안 금액을 내지 않음(AC-i5-002)
>
> - 모든 호실의 이번 달 눈금이 들어오고 눈금 오류가 없는데 고지서 총액 칸만 비어 있으면, 호실 결과 줄(사용량·비율·금액)을 보이지 않고 호실 목록 아래(호실 면 안)에 「고지서 총액을 넣으면 호실 금액이 나옵니다.」 를 `role=status` 로 보인다. 이 문장은 고지서 총액 칸에도 `aria-describedby` 로 잇는다.
> - 하단 바 합계는 「계산 전」, 「안내문 만들기」 는 비활성이다(1차 눈금 오류 때와 같은 모양).
> - 총액 칸은 오류 테두리를 쓰지 않는다. 빈 칸은 틀린 값이 아니라 아직 넣지 않은 값이다.
> - 총액을 넣는 순간 문장이 사라지고 호실 결과 줄과 합계가 나온다. 정산 기준 입력이면 20,000원·30,000원·40,000원, 합계 90,000원이다.
> - 이번 달 눈금이 아직 하나라도 비어 있으면 2차 그대로(결과 줄 없음, 이 문장 없음)다. 눈금 오류가 있으면 1차 오류 표시(「표시한 칸을 고치면 호실 금액이 나옵니다.」)가 먼저다.
> - 이 규칙은 「다음 달 정산 시작」 뒤만이 아니라 총액이 빈 모든 경우에 같다.
>
> ### 측정과 첫 안내문 시각(화면 변화 없음)
>
> - `next_month_start`(AC-i5-003): 분석에 동의한 사용자가 「다음 달 정산 시작」 을 눌러 지난달 눈금이 채워진 순간 한 번 보낸다. 매개변수 `prev_total_hint` 는 위 참고 문구가 보였으면 shown, 아니면 none 이다. 금액·눈금·호실 이름을 싣지 않는다. 동의 전이거나 거절했으면 보내지 않고, 나중에 동의해도 따라잡아 보내지 않는다. 정본은 엔지니어 analytics-spec 이다.
> - 첫 안내문 시각(AC-i5-004): 안내문 화면(UX-i2-02)의 문자 복사 성공·PDF 인쇄 직전에 남기는 첫 안내문 시각은 분석에 동의한 상태에서만 남기고 한 번 남으면 바뀌지 않는다. 화면 문구와 버튼은 바뀌지 않는다.

## 3. analytics-spec 이벤트 다섯

- 원본: Product `epics/multi-unit-utility-splitter-i5/analytics-spec.md` (git_blob `f9d87ce149d9c23ba243657bc2ac218fb54cc93c`)

> ### EVT-multi-unit-utility-splitter-i5-01 다음 달 정산 시작(MET-01·02 분모)
> instruments: MET-multi-unit-utility-splitter-i5-01, MET-multi-unit-utility-splitter-i5-02; event-name: next_month_start; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `prev_total_hint`=shown|none(고지서 총액 칸 아래 「지난달 총액 ○○원」 참고 문구가 보였으면 shown, 아니면 none)
> 세는 시점: 「다음 달 정산 시작」 을 눌러 지난달 눈금이 이번 달 시작 눈금으로 옮겨진 순간, 누를 때마다 한 번. 같은 브라우저에 저장된 정산이 있어야 버튼이 보여 `trigger: flow` 다. 동의 전이거나 거절했으면 보내지 않고 나중에 동의해도 따라잡지 않는다. 실제로 보낸 순간 `sessionStorage` `muus.next_month_start.v1` 과 `localStorage` `muus.next_month_started.v1` 에 시각을 쓴다(EVT-02·04 판단용).
>
> ### EVT-multi-unit-utility-splitter-i5-02 다음 달 정산 시작 뒤 안내문 생성(North Star 분자)
> instruments: MET-multi-unit-utility-splitter-i5-01; event-name: next_month_notice_generate; trigger-path: /notice; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `format`=sms|pdf, `units`(같은 순간 보내는 EVT-03 과 같은 값)
> 세는 시점: EVT-03 을 보내는 순간, 같은 탭의 `muus.next_month_start.v1` 표지가 30분(GA4 세션 제한 시간) 안이면 함께 한 번. hypothesis 의 「`next_month_start` 뒤 같은 세션의 `notice_generate`」 를 이벤트 하나로 옮겼고 다른 탭·30분 넘는 세션은 빠져 더 엄격하다.
>
> ### EVT-multi-unit-utility-splitter-i5-03 세입자 안내문 생성
> instruments: MET-multi-unit-utility-splitter-i5-01; event-name: notice_generate; trigger-path: /notice; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `format`=sms|pdf, `units`(2차 그대로)
> 세는 시점: 2차 그대로다. 문자 복사가 클립보드 쓰기에 성공한 순간(sms) 또는 「PDF 인쇄」 를 눌러 인쇄 미리보기를 부르기 직전(pdf). hypothesis MET-01 이 이름으로 가리키는 이벤트이고 판정 숫자는 EVT-02 로 센다. 같은 순간 첫 안내문 시각을 동의한 상태에서만 한 번 남긴다(REQ-i5-003, 이벤트는 아니다).
>
> ### EVT-multi-unit-utility-splitter-i5-04 다음 달 정산 시작 뒤 가격 안내 조회(MET-02 분자)
> instruments: MET-multi-unit-utility-splitter-i5-02; event-name: next_month_pricing_view; trigger-path: /pricing; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `source`=dialog|page|moveout(같은 순간 보내는 EVT-05 와 같은 값)
> 세는 시점: EVT-05 를 보내는 순간(어느 `source` 든), 같은 브라우저에 `muus.next_month_started.v1` 표지가 있으면 함께 한 번. hypothesis 의 「`next_month_start` 뒤 판정 기간 안의 `pricing_view`」 를 이벤트 하나로 옮겼고 다른 기기는 빠져 더 엄격하다. 표지가 이번 증분에서 처음 쓰는 키라 배포 전 행동은 섞이지 않는다.
>
> ### EVT-multi-unit-utility-splitter-i5-05 가격 안내 조회
> instruments: MET-multi-unit-utility-splitter-i5-02; event-name: pricing_view; trigger-path: /pricing; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `source`=dialog|page|moveout(1~3차 그대로)
> 세는 시점: 1~3차 그대로다. 가격 화면이 화면에 들어온 순간이나 구독 안내 창이 열린 순간. 동의 전에 열린 가격 화면은 동의 뒤 따라잡지 않아(1~3차 그대로) `trigger: flow` 로 둔다. hypothesis MET-02 가 이름으로 가리키는 이벤트이고 판정 숫자는 EVT-04 로 센다.

## 4. 계획 세션이 지금 코드에서 본 자리(ADR 6절과 다른 곳)

- 첫 안내문 시각과 `notice_generate` 는 지금 `apps/web/lib/notice.ts` 의 `trackNoticeGenerate(format, units)` 한 곳에 모여 있다. `components/notice-card.tsx`(복사 성공)와 `lib/print.ts`(`printNotices`)가 그 함수를 부른다. ADR 6절의 「notice-card.tsx·print.ts 에서 recordFirstNotice·next_month_notice_generate」 는 `trackNoticeGenerate` 안에서 `recordFirstNotice()` 를 부르고 `hasRecentNextMonthStart()` 면 `next_month_notice_generate`(같은 params)를 보내는 꼴로 채워도 같은 뜻이다. 인쇄 순서(이벤트 다음 `window.print()`)는 그대로다.
- `pricing_view` 는 두 곳에서 나간다. `components/pricing-view.tsx` 마운트(source page|moveout)와 `components/settlement/settlement-form.tsx` 의 `addUnit`(한도 창, source dialog). 둘 다 `hasNextMonthStarted()` 면 `next_month_pricing_view`(같은 source)를 한 번 더 보낸다.
- `components/settlement/settlement-form.tsx` 에 이미 지역 함수 `startNextMonth()` 가 있다(`loadSettlement()` → `nextMonthInput` → `setForm`). 새 lib 함수 `startNextMonth` 와 이름이 겹치므로 지역 함수 이름을 바꾸거나 import 를 다른 이름으로 받는다. 파일 불러오기 성공은 같은 파일의 `importSettlement` 다.
- 지금 `nextMonthInput` 은 이미 `billTotal: null`·`billUsage: null` 을 둔다.
- `lib/analytics.ts` 는 TASK-2 도 고친다(`onConsentChange`·`setConsent`·`storage` 리스너 자리). 이 task 는 다음 달 함수 넷(`trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`)의 본문만 채우고 동의 리스너 자리는 고치지 않는다.
