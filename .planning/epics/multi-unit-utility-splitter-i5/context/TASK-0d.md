# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 표는 `../brief.md` 4.1·4.2절 사본을 본다. TASK-1·TASK-2 context 도 TC 원문으로 이 파일 2·3절을 가리킨다. ADR-0005 6절 시그니처 전문은 `TASK-0a.md` 2절이다.

- 원본: Product `epics/multi-unit-utility-splitter-i5/test-plan.md` (git_blob `68e1e0b684d14473946d3a61c53261a6cd241732`). 머리말 원문: 「`baseline: green` 은 TC-010 만 달고 `phase: post_deploy` 를 단 TC 는 없다(N절).」

## 1. 테스트 계획 1절 범위와 전략

> - 기준 입력은 spec 2절 그대로다.
>   - 정산 기준 입력: `i2.01.bill_month` 2026-11, `i2.01.utility_electric`, `i2.01.bill_total` 90000, 호실 101·102·201, `i2.01.unit_prev` 1000·1000·1000, `i2.01.unit_curr` 1100·1150·1200, `i2.01.method_proportional`.
>   - 다음 달 눈금: 「다음 달 정산 시작」 뒤 `i2.01.unit_curr` 1200·1300·1400.
>   - 일수 기준 입력(퇴실): 4차 테스트 계획 1절 그대로(102호, 수도, 거주 일수, 한 달 몫 31000, 시작일 2026-12-01, 퇴실일 2026-12-10).
>   - 20,000원·30,000원·40,000원·90,000원·「지난달 총액 90,000원」 의 금액은 계산·저장 결과로 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 「계산한 뒤 탭을 닫고 다시 연다」 는 같은 `BrowserContext` 에서 정산 기준 입력을 넣은 페이지를 닫고 새 `Page` 로 `/` 를 여는 것이다(저장소는 context 가 지닌다, ADR-0005 6절 관측 방법).
> - 순수 함수와 저장 함수(`startNextMonth`·`prevTotalHintFor`·`savePrevTotalHint`·`loadPrevTotalHint`·`clearPrevTotalHint`·`isAwaitingBillTotal`·`trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`·`onConsentChange`)는 vitest 인수 시험(`apps/web/test/acceptance/`, jsdom)으로 본다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 찾는다. 본문에서는 Key 를 에픽 앞머리 없이 `i5.01.prev_total_hint`(이번 에픽 `ux.multi_unit_utility_splitter_i5.`), `i2.01.bill_total`(2차), `i3.01.result_share`(3차)처럼 적는다. 되풀이 요소(`i2.01.unit_prev`·`unit_curr`·`result_amount`, `i2.02.notice_card` 안의 버튼)는 호실 순서(101·102·201)로 찾는다.
> - 보이는 문구는 화면 명세 UX-i5-01 3절과 글 전체로 견준다. 그 밖의 문구는 UX-i2-01·UX-i3-01·UX-i4-01·UX-i4-02 3절 그대로다.
> - 지표 이벤트는 쿠키 동의 띠 수락(`[data-sdlc-consent=accept]`) 뒤 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 페이지를 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 이동을 넘어 모은 목록을 본다(3·4차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막고 그 수를 센다. 이번 에픽 이벤트의 params 는 통째로 견준다(`toEqual`) — 금액·눈금·호실 이름이 실리지 않았는지도 함께 본다. 이벤트 목록 전체를 통째로 견주지 않고 이름별 개수와 params 만 본다(ADR-0005 6절 「응답 타입 변경」).
> - 인쇄는 `addInitScript` 로 `window.print` 를 호출 횟수를 적는 함수로 바꿔 본다(ADR-0002·ADR-0005 6절 관측 방법).
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(참고 문구, 대기 문장, 이벤트, 첫 안내문 시각)을 단언하거나 기다리지 않는다. 도우미가 기다리는 요소는 입력 Key 와 2차 결과 Key(`i2.01.result_amount`)뿐이다.
> - 이번 증분에는 새 저장·서버·외부 연동이 없어 운영 배포 뒤에만 보이는 것이 없다. 모든 TC 가 자동이다.

## 2. 테스트 계획 2절 테스트 케이스

> ### TC-multi-unit-utility-splitter-i5-001 탭을 닫고 다시 열어 다음 달 정산을 시작하면 지난달 눈금이 채워지고 두 칸이 비며 총액 칸 아래 지난달 총액 문구가 보인다
> verifies: AC-multi-unit-utility-splitter-i5-001; oracle: integration
>
> - 전제·동작·관측: 새 컨텍스트의 `/` 에 「공과금 정산」 글이 보인다(release.json 스모크 문구). 정산 기준 입력을 넣어 `i2.01.result_amount` 가 「20,000원」「30,000원」「40,000원」 이 된 뒤 그 페이지를 닫고 같은 컨텍스트의 새 페이지로 `/` 를 연다. `i2.01.next_month` 를 누르면 `i2.01.unit_prev` 값이 차례로 1100·1150·1200, `i2.01.unit_curr` 세 칸 값이 모두 빈 문자열, `i2.01.bill_total` 값이 빈 문자열, `i2.01.bill_month` 값이 2026-12 다. `i5.01.prev_total_hint` 가 하나이고 글 전체가 「지난달 총액 90,000원」 이며 `i2.01.bill_total` 의 `aria-describedby` 가 그 노드의 id 를 담는다. 그 노드는 `button`·`a` 가 아니고 그 안에도 없으며 누른 뒤 `i2.01.bill_total` 값은 빈 문자열 그대로다. `i2.01.bill_total` 의 placeholder 에 「90,000」·「90000」 이 없다. `i2.01.result_amount` 는 0개, `i2.01.total_amount` 는 「계산 전」, `i2.01.notice_open` 은 `disabled` 다. 페이지를 새로 고친 뒤에도 `i5.01.prev_total_hint` 가 「지난달 총액 90,000원」 이다(Playwright). 근거: AC-multi-unit-utility-splitter-i5-001, UX-multi-unit-utility-splitter-i5-01 1절·2절 started·3절, UXDR-0005 2절.
>
> ### TC-multi-unit-utility-splitter-i5-002 startNextMonth 가 총액을 비운 다음 달 입력과 지난달 총액을 돌려주고 참고 문구 표지는 같은 달에만 값을 낸다
> verifies: AC-multi-unit-utility-splitter-i5-001; oracle: integration
>
> - 전제·동작·관측: 정산 기준 입력의 `SettlementInput` 으로 `startNextMonth` 를 부르면 `prevTotal` 이 90000 이고 `input` 이 `{ ...nextMonthInput(base), billTotal: null }` 과 같으며(`toEqual`) 그 정산 월이 '2026-12', 호실 지난달 눈금이 1100·1150·1200, 이번 달 눈금이 모두 null 이다. 인자 객체는 바뀌지 않는다. `billTotal` 이 null 인 바탕이면 `prevTotal` 이 null 이다. `prevTotalHintFor({ month: '2026-12', total: 90000 }, '2026-12')` 는 90000, `'2027-01'` 이면 null, 첫 인자 null 이면 null 이다. `savePrevTotalHint({ month: '2026-12', total: 90000 })` 뒤 `localStorage['muus.prev_total.v1']` 을 JSON 으로 읽으면 `{ month: '2026-12', total: 90000 }` 이고 `loadPrevTotalHint()` 가 같은 값이다. `clearPrevTotalHint()` 뒤나 그 키에 `'not json'`·`'{"month":"2026-12"}'` 를 넣으면 `loadPrevTotalHint()` 가 null 이다(vitest). 근거: AC-multi-unit-utility-splitter-i5-001, ADR-0005 2절·6절 `apps/web/lib/storage.ts`.
>
> ### TC-multi-unit-utility-splitter-i5-003 이번 달 눈금만 넣으면 금액 대신 대기 문장이 보이고 총액을 넣으면 세 호실 금액이 나온다
> verifies: AC-multi-unit-utility-splitter-i5-002; oracle: integration
>
> - 전제·동작·관측: TC-001 처럼 정산 기준 입력을 계산하고 새 페이지에서 `i2.01.next_month` 를 누른다. `i2.01.unit_curr` 첫 칸에 1200 만 넣으면 `i5.01.total_wait` 가 없다. 나머지 두 칸에 1300·1400 을 넣으면 `i5.01.total_wait` 가 하나이고 글 전체가 「고지서 총액을 넣으면 호실 금액이 나옵니다.」, role 이 status 이며 `i2.01.bill_total` 의 `aria-describedby` 가 그 노드 id 와 `i5.01.prev_total_hint` id 를 함께 담는다. 이때 `i2.01.result_amount`·`i2.01.result_row` 가 0개이고 페이지 글 어디에도 「20,000원」「30,000원」「40,000원」 이 없으며 `i2.01.total_amount` 가 「계산 전」, `i2.01.notice_open` 이 `disabled`, `i2.01.bill_total` 에 `aria-invalid="true"` 가 없고 `i2.01.reading_error` 가 없다. `i2.01.bill_total` 에 90000 을 넣으면 `i5.01.total_wait` 가 0개, `i2.01.result_amount` 가 차례로 「20,000원」「30,000원」「40,000원」, `i2.01.total_amount` 가 「90,000원」 이고 `i2.01.notice_open` 이 누를 수 있다. 새 페이지에서 같은 흐름으로 이번 달 눈금을 1200·1300·1050(셋째가 지난달 1200 보다 작음)으로 넣으면 `i2.01.reading_error` 가 보이고 `i5.01.total_wait` 는 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i5-002, UX-multi-unit-utility-splitter-i5-01 1절 「총액이 빈 동안」·2절 waiting·3절, UXDR-0005 2절.
>
> ### TC-multi-unit-utility-splitter-i5-004 isAwaitingBillTotal 이 총액만 빈 입력에만 true 다
> verifies: AC-multi-unit-utility-splitter-i5-002; oracle: integration
>
> - 전제·동작·관측: 정산 기준 입력에서 지난달 눈금을 1100·1150·1200, 이번 달 눈금을 1200·1300·1400, 정산 월을 '2026-12', `billTotal` 을 null 로 둔 입력을 「대기 입력」 이라 한다. `isAwaitingBillTotal(대기 입력)` 은 true 이고 `splitBill(대기 입력).ok` 는 false 다. `billTotal` 을 90000 으로 바꾸면 false 이고 그때 `splitBill` 이 ok 이며 호실 금액이 20000·30000·40000 이다. 대기 입력에서 이번 달 눈금 하나를 null 로 바꾸면 false, 셋째 이번 달 눈금을 1050(지난달보다 작음)으로 바꾸면 false 다. 대기 입력 객체는 부른 뒤에도 바뀌지 않는다(vitest). 근거: AC-multi-unit-utility-splitter-i5-002, ADR-0005 2절 「총액 대기」·6절 `apps/web/lib/split.ts`.
>
> ### TC-multi-unit-utility-splitter-i5-005 지난달 총액 문구는 이번 달 총액을 넣은 뒤에도 남고 파일 불러오기나 정산 월 변경에는 사라진다
> verifies: AC-multi-unit-utility-splitter-i5-001; oracle: integration
>
> - 전제·동작·관측: TC-001 처럼 다음 달 정산을 시작하고 이번 달 눈금 1200·1300·1400 과 `i2.01.bill_total` 85000 을 넣으면 `i5.01.prev_total_hint` 가 「지난달 총액 90,000원」 그대로이고 새로 고친 뒤에도 같다. 그 페이지를 닫고 새 페이지로 `/` 를 열어 `i2.01.next_month` 를 다시 누르면 `i5.01.prev_total_hint` 가 「지난달 총액 85,000원」 이고 `i2.01.bill_month` 가 2027-01 이다. `i2.01.bill_month` 를 2026-11 로 바꾸면 `i5.01.prev_total_hint` 가 없다. 새 컨텍스트에서 정산 기준 입력을 넣고 `i2.01.file_export` 로 받은 파일을 보관한 뒤, TC-001 의 컨텍스트에서 다음 달 정산을 시작해 문구가 보이는 상태로 그 파일을 `i2.01.file_import` 로 불러오면 `i2.01.import_done` 이 보이고 `i5.01.prev_total_hint` 가 없으며 `localStorage['muus.prev_total.v1']` 이 없고 `i2.01.bill_total` 값이 90000 이다. 같은 파일을 JSON 으로 읽으면 `version` 이 1 이다(파일 꼴 그대로, ADR-0005 2절 「정산 파일」)(Playwright). 근거: UXDR-0005 2절 「남는 동안」, UX-multi-unit-utility-splitter-i5-01 1절 「문구가 남는 동안」, ADR-0005 2절 「참고 문구를 보일 때」·「정산 파일」.
>
> ### TC-multi-unit-utility-splitter-i5-006 동의한 브라우저의 다음 달 정산 시작에 next_month_start 가 개인 값 없이 한 번 나고 거절·동의 전에는 나지 않는다
> verifies: AC-multi-unit-utility-splitter-i5-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i5-01
>
> - 전제·동작·관측: 새 컨텍스트의 `/` 에서 `[data-sdlc-consent=accept]` 를 누르고 정산 기준 입력을 계산한 뒤 `i2.01.next_month` 를 누르면 `window.dataLayer` 의 `next_month_start` 항목이 하나이고 params 가 `{ prev_total_hint: 'shown' }` 이다(`toEqual`, 90000·1100·「101호」 같은 값이 없다). 이때 `sessionStorage['muus.next_month_start.v1']` 과 `localStorage['muus.next_month_started.v1']` 에 ISO 시각이 있다. `i2.01.next_month` 를 한 번 더 누르면 `next_month_start` 가 모두 두 개이고 둘째도 `{ prev_total_hint: 'shown' }` 이다(ADR-0005 2절, 누를 때마다). 새 컨텍스트에서 `i2.01.consent_reject` 를 누르고 같은 순서로 누르면 `window.dataLayer` 에 `next_month_start` 항목이 없고(`dataLayer` 가 없어도 된다) 두 저장소 키가 없으며 `googletagmanager.com` 요청이 0건이다. 새 컨텍스트에서 동의하지 않은 채 같은 순서로 누른 뒤 `[data-sdlc-consent=accept]` 를 누르면 `next_month_start` 가 없다(나중에 동의해도 따라잡지 않는다)(Playwright). 근거: AC-multi-unit-utility-splitter-i5-003, EVT-multi-unit-utility-splitter-i5-01, MET-multi-unit-utility-splitter-i5-01·02 분모, criteria.json 표본·조기 중단 지표.
>
> ### TC-multi-unit-utility-splitter-i5-007 trackNextMonthStart 는 동의 granted 일 때만 이벤트와 두 표지를 쓰고 hasRecentNextMonthStart 는 30분 안에만 true 다
> verifies: AC-multi-unit-utility-splitter-i5-003; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 jsdom 에서 동의를 정하지 않은 채 `trackNextMonthStart('shown', t)` 를 부르면 `window.dataLayer` 에 `next_month_start` 가 없고 `muus.next_month_start.v1`(sessionStorage)·`muus.next_month_started.v1`(localStorage)이 없으며 `hasRecentNextMonthStart(t)`·`hasNextMonthStarted()` 가 false 다. `setConsent('denied')` 뒤에도 같다. `setConsent('granted')` 뒤 `trackNextMonthStart('none', t)` 를 부르면 `['event', 'next_month_start', { prev_total_hint: 'none' }]` 꼴 항목이 하나 들어오고 두 표지가 생기며 `hasNextMonthStarted()` 가 true, `hasRecentNextMonthStart(t + 29분)` 이 true, `hasRecentNextMonthStart(t + 31분)` 이 false 이고 부른 뒤에도 표지가 남는다. `NEXT_MONTH_SESSION_TTL_MS` 는 1800000 이다(vitest). 근거: AC-multi-unit-utility-splitter-i5-003, ADR-0005 2절 「`next_month_start`」·「판정 파생 이벤트」·6절 `apps/web/lib/analytics.ts`.
>
> ### TC-multi-unit-utility-splitter-i5-008 다음 달 정산 시작 뒤 30분 안의 안내문 생성에는 notice_generate 와 next_month_notice_generate 가 함께 난다
> verifies: AC-multi-unit-utility-splitter-i5-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i5-02, EVT-multi-unit-utility-splitter-i5-03
>
> - 전제·동작·관측: 클립보드 권한을 준 컨텍스트에서 동의 뒤 정산 기준 입력을 계산하고 `i2.01.next_month` 를 누른 다음 이번 달 눈금 1200·1300·1400 과 `i2.01.bill_total` 90000 을 넣고 `i2.01.notice_open` 으로 `/notice` 에 간다. 첫 `i2.02.notice_copy` 를 누르면 `notice_generate` 와 `next_month_notice_generate` 가 한 번씩 나고 params 가 둘 다 `{ format: 'sms', units: 3 }` 이다. `i2.02.notice_print` 를 누르면 `window.print` 가 한 번 불리고 그 전에 `notice_generate` 와 `next_month_notice_generate` 가 `{ format: 'pdf', units: 3 }` 으로 한 번씩 더 난다. 「다음 달 정산 시작」 을 누르지 않은 새 컨텍스트에서 동의 뒤 정산 기준 입력으로 `/notice` 에 가 복사하면 `notice_generate` 만 나고 `next_month_notice_generate` 는 없다. `addInitScript` 로 `sessionStorage['muus.next_month_start.v1']` 에 31분 전 시각을 넣은 새 컨텍스트에서 동의 뒤 같은 복사를 하면 `next_month_notice_generate` 가 없고 29분 전 시각이면 한 번 난다. `writeText` 가 reject 하는 새 컨텍스트에서는 다음 달 정산을 시작했어도 복사 때 두 이벤트 모두 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i5-02·03, MET-multi-unit-utility-splitter-i5-01 분자, criteria.json MET-01·조기 중단 지표, ADR-0005 6절 `notice-card.tsx`·`print.ts`.
>
> ### TC-multi-unit-utility-splitter-i5-009 다음 달 정산 시작 표지가 있는 브라우저의 가격 안내 조회에는 pricing_view 와 next_month_pricing_view 가 함께 난다
> verifies: AC-multi-unit-utility-splitter-i5-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i5-04, EVT-multi-unit-utility-splitter-i5-05
>
> - 전제·동작·관측: 동의 뒤 정산 기준 입력을 계산하고 `i2.01.next_month` 를 누른 다음 같은 페이지에서 `/pricing` 으로 가면 `pricing_view` 와 `next_month_pricing_view` 가 한 번씩 나고 params 가 둘 다 `{ source: 'page' }` 다. 그 페이지를 닫고 같은 컨텍스트의 새 페이지로 `/pricing` 을 열어도 두 이벤트가 한 번씩 난다(표지가 localStorage 라 탭·세션을 넘는다). 같은 컨텍스트에서 `/moveout` 을 열어 `i3.01.pricing_link` 를 누르면 `/pricing?source=moveout` 에서 두 이벤트가 `{ source: 'moveout' }` 으로 한 번씩 난다. 「다음 달 정산 시작」 을 누르지 않은 새 컨텍스트에서 동의 뒤 `/pricing` 을 열면 `pricing_view` 만 나고 `next_month_pricing_view` 는 없다. 동의를 거절한 컨텍스트에서는 둘 다 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i5-04·05, MET-multi-unit-utility-splitter-i5-02 분자, criteria.json MET-02, ADR-0005 6절 `pricing-view.tsx`.
>
> ### TC-multi-unit-utility-splitter-i5-010 동의 전 문자 복사는 첫 안내문 시각을 남기지 않고 동의 뒤 첫 복사만 남기며 그 뒤 인쇄는 값을 바꾸지 않는다
> verifies: AC-multi-unit-utility-splitter-i5-004; oracle: integration; baseline: green
>
> - 전제·동작·관측: 클립보드 권한을 주고 `window.print` 를 기록 함수로 바꾼 새 컨텍스트(저장소 빔)에서 동의하지 않은 채 정산 기준 입력을 계산하고 `i2.01.notice_open` 으로 `/notice` 에 가 첫 카드(101호)의 `i2.02.notice_copy` 를 누르면 `i2.02.notice_copied` 가 보이고 `localStorage['muus.first_notice_at.v1']` 이 없다. `i2.02.notice_back` 으로 `/` 에 돌아가 `[data-sdlc-consent=accept]` 를 누르고 다시 `i2.01.notice_open` 으로 가 첫 카드의 `i2.02.notice_copy` 를 누르면 그 키에 ISO 시각이 있고 누르기 직전·직후 시각 사이다. 이어서 `i2.02.notice_print` 를 누르면 `window.print` 가 한 번 불리고 그 키 값이 바로 앞 값과 같다. 새 컨텍스트에서 `i2.01.consent_reject` 뒤 같은 복사·인쇄를 하면 그 키가 끝까지 없다. `addInitScript` 로 그 키에 '2026-10-01T00:00:00.000Z' 를 넣은 새 컨텍스트에서 동의 뒤 복사·인쇄를 해도 값이 그대로다(Playwright). 근거: AC-multi-unit-utility-splitter-i5-004, REQ-multi-unit-utility-splitter-i5-003, spec N절 「첫 안내문 시각」, ADR-0005 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i5-011 recordFirstNotice 는 동의 granted 이고 시각이 비었을 때만 한 번 쓴다
> verifies: AC-multi-unit-utility-splitter-i5-004; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 jsdom 에서 동의를 정하지 않은 채 `recordFirstNotice(t1)` 을 부르면 `localStorage['muus.first_notice_at.v1']` 이 없고, `setConsent('denied')` 뒤에도 없다. `setConsent('granted')` 뒤 `recordFirstNotice(t1)` 이면 값이 `t1.toISOString()` 이고, 이어서 `recordFirstNotice(t2)`(t2 > t1)를 불러도 `t1.toISOString()` 그대로다. 값이 이미 있는 상태에서 동의를 denied 로 바꾸고 불러도 값은 그대로다(vitest). 근거: AC-multi-unit-utility-splitter-i5-004, ADR-0005 2절 「첫 안내문 시각」·6절 `recordFirstNotice`.
>
> ### TC-multi-unit-utility-splitter-i5-012 다른 탭에서 동의하면 열려 있던 퇴실 페이지의 띠가 닫히고 moveout_view 가 한 번 나며 거절이면 띠만 닫힌다
> verifies: AC-multi-unit-utility-splitter-i5-005; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 컨텍스트에서 탭 A 로 `/moveout` 을 열면 `i2.01.consent_accept` 가 보이고 `window.dataLayer` 에 `moveout_view` 가 없다. 탭 A 에 일수 기준 입력을 넣어 `i3.01.result_share` 가 「10,000원」 이 되게 하고 탭 A 의 `i2.01.consent_accept` 에 `focus()` 를 둔다. 같은 컨텍스트의 탭 B 로 `/` 를, 탭 C 로 `/` 를 연 뒤 탭 B 의 `[data-sdlc-consent=accept]` 를 누르면 탭 A 에서 `i2.01.consent_accept`·`i2.01.consent_reject` 가 0개가 될 때까지 기다린 뒤(새로 고치지 않음) `window.dataLayer` 의 `moveout_view` 가 하나이고 `moveout_calc_complete` 는 없으며, `document.activeElement` 가 페이지 `h1` 이고 `i3.01.result_share` 는 「10,000원」 그대로다. 탭 A 의 가로챈 `googletagmanager.com` 요청이 1건 이상이다. 그 뒤 탭 A 의 `i3.01.dayrule_fixed30` 을 누르고 2초 기다려도 `moveout_view` 는 하나 그대로다. 탭 C 도 동의 띠가 닫히고 `window.dataLayer` 에 `event` 항목이 없다(정산 입력 화면은 노출을 따라잡지 않는다, spec 6절). 같은 순서의 새 컨텍스트에서 탭 B 가 `i2.01.consent_reject` 를 누르면 탭 A 의 동의 띠 두 버튼이 0개가 되고 `moveout_view` 가 없으며(`dataLayer` 가 없어도 된다) 탭 A 의 `googletagmanager.com` 요청이 0건이다(Playwright). 근거: AC-multi-unit-utility-splitter-i5-005, REQ-multi-unit-utility-splitter-i5-004, UX-multi-unit-utility-splitter-i5-02 1절·2절 default·rejected, UXDR-0005 2절, ADR-0005 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i5-013 onConsentChange 가 다른 탭의 동의 저장 변경을 other_tab 으로, 같은 탭 setConsent 를 this_tab 으로 알린다
> verifies: AC-multi-unit-utility-splitter-i5-005; oracle: integration
>
> - 전제·동작·관측: jsdom 에서 `onConsentChange` 에 기록 리스너를 단다. `window` 에 `new StorageEvent('storage', { key: 'muus.consent.v1', newValue: 'granted' })` 를 보내면 리스너가 `('granted', 'other_tab')` 으로 한 번 불리고 `localStorage['muus.consent.v1']` 을 이 탭이 다시 쓰지 않는다(보내기 전 값 그대로). `newValue: 'denied'` 면 `('denied', 'other_tab')`, `newValue: null` 이나 `newValue: 'maybe'`, 다른 키(`'muus.settlement.v1'`)면 불리지 않는다. 같은 탭 `setConsent('granted')` 는 `('granted', 'this_tab')` 이다. 돌려받은 해제 함수를 부른 뒤에는 어느 경우에도 불리지 않는다. 인자 하나만 받는 기존 리스너도 같은 이벤트에 `'granted'` 로 불린다(vitest). 근거: AC-multi-unit-utility-splitter-i5-005, ADR-0005 2절 「다른 탭 동의」·6절 `onConsentChange`·`ConsentOrigin`.

## 3. 테스트 계획 3·4·5절

> ## 3. 비기능 검증
>
> spec 에 NFR 이 없다. analytics-spec 의 지표 이벤트(EVT)와 criteria.json 이 쓰는 이벤트가 실제로 나는지는 2절의 TC-006·008·009 가 `observes` 로 보고, 그 TC 는 이벤트를 일으키는 화면 동작의 AC(AC-003)를 `verifies` 로 함께 가리킨다.
>
> ## 4. 실행 환경
>
> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0005 7절 CIC-0020). 둘 다 CIC-0018 단위 시험에서 경로로 빠지고 CIC-0020(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0005 7절 CIC-0020 명령 그대로. Firestore 에뮬레이터 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트·동의 TC(006·008·009·012)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다.
> - 브라우저: Playwright Chromium, 뷰포트 390×844, 클립보드 권한 `clipboard-read`·`clipboard-write`, 내려받기 허용(`acceptDownloads: true`, TC-005). 정적 서버는 확장자 없는 `/notice`·`/pricing`·`/moveout` 을 `.html` 로 연다(4차 `playwright.config.ts` 그대로, `workers: 1`). 다른 탭 TC(012)는 한 `BrowserContext` 에 `Page` 셋을 연다. 같은 context 의 페이지는 `localStorage` 와 `storage` 이벤트를 공유한다.
> - vitest 인수 시험은 jsdom 환경이고 시각은 인자(`now`)로 넘겨 고정한다. 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다.
> - 도구 판: Node·firebase·firebase-tools 판과 Java 21(`.tool-versions` `java zulu-21.54.109`)은 4차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
>
> ## 5. 회귀 보존
>
> - 1차 TC-multi-unit-utility-splitter-001~020, 2차 TC-multi-unit-utility-splitter-i2-001~016, 3차 TC-multi-unit-utility-splitter-i3-001~014, 4차 TC-multi-unit-utility-splitter-i4-001~014 인수 시험은 그대로 green 이어야 한다. `SettlementInput`·`splitBill`·`SplitError`·정산 파일 꼴·`MoveoutResult` 가 바뀌지 않는다(ADR-0005 6절 「응답 타입 변경」).
> - 특히 깨지기 쉬운 자리:
>   - 1·2차 「다음 달 정산 시작」 시험: 지난달 눈금 채우기·이번 달 눈금과 총액 비우기·정산 월 올리기는 그대로이고 총액 칸 아래 문구 한 줄이 더해질 뿐이다. 그 시험이 화면 글 전체나 `aria-describedby` 를 통째로 견주면 이번 에픽 시험 작성 task 가 필요한 항목만 보는 꼴로 고친다.
>   - 총액이 빈 입력의 화면: 2차까지는 금액도 대기 문장도 없었고 이번에는 `i5.01.total_wait` 가 더해진다. 결과 줄이 없고 「계산 전」 인 것은 그대로다.
>   - `dataLayer` 목록 통째 비교: `notice_generate`·`pricing_view` 뒤에 파생 이벤트가 붙는 것은 「다음 달 정산 시작」 을 누른 경우뿐이다. 그런 시험이 있으면 시험 작성 task 가 이름별 항목만 보는 꼴로 고친다(ADR-0005 6절).
>   - 동의 띠: 같은 탭 동의·거절 동작(2차 TC, 3차 TC-i3 동의 시험, 4차 TC-i4-013)은 그대로다. 4차 TC-i4-013(`moveout_view` 한 번)은 그대로 green 이어야 한다.
>   - 첫 안내문 시각을 정산 파일에 담지 않는 2차 결정(ADR-0002)과 2차 `cycle_return` 동작은 그대로다.

## 4. 테스트 계획 N절 해당 줄

> - `baseline: green` 은 TC-010 하나다: spec N절과 ADR-0005 2절대로 2차 구현이 이미 동의한 사용자에게만 첫 안내문 시각을 남기고 이미 남은 시각을 그대로 두므로, 그 동작을 브라우저로 고정하는 이 TC 는 구현 전에도 green 이다(기존 동작 보존 확인). TC-011 은 같은 AC 를 보지만 `recordFirstNotice` 가 새 심볼이라 구현 전에는 red 다. 나머지는 참고 문구·대기 문장·새 이벤트·파생 이벤트·탭 간 동의가 모두 새 동작이라 red 다. TC-012 의 거절 장면(이벤트 없음)은 지금도 맞지만 같은 TC 의 띠 닫힘·따라잡기 단언과 함께 red 다.
> - 2차 구현이 실제로는 동의 전 시각을 남기고 있어 TC-010 이 작성 task 에서 red 로 나오면 baseline 판단이 틀린 것이다. 그때는 S3 를 다시 열어 이 칸을 빼야 한다(S4b 는 이 칸을 고치지 못한다).
> - 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꾸는 경우의 따라잡기(ADR-0005 2절)는 AC 밖이라 TC 를 두지 않았다.

## 5. ADR-0005 6절 관측 방법

- 원본: Product `decisions/adr/0005-next-month-cycle.md` (git_blob `54ab714742e193e424fe161ba04baa71de3f2ed8`)

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 다음 달 정산 시작: 정산 기준 입력을 계산한 뒤 새 페이지(같은 context)로 `/` 를 열어 `i2.01.next_month` 를 누른다. `i2.01.unit_prev` 값 1100·1150·1200, `i2.01.unit_curr`·`i2.01.bill_total` 값 빈 문자열, `i5.01.prev_total_hint` 글자 「지난달 총액 90,000원」, `localStorage['muus.prev_total.v1']`. 새로 고친 뒤에도 같은 글자. 단위 시험은 `startNextMonth`·`prevTotalHintFor` 반환값.
> - 총액 대기: 이번 달 눈금만 넣은 뒤 `i5.01.total_wait` 가 있고 `i2.01.result_amount` 가 0개이며 `i2.01.total_amount` 글자가 「계산 전」. 총액 90,000 을 넣은 뒤 `i5.01.total_wait` 0개, `i2.01.result_amount` 글자 20,000원·30,000원·40,000원. 단위 시험은 `isAwaitingBillTotal`.
> - 이벤트: 동의 뒤 `window.dataLayer` 의 `['event', name, params]` 항목(ADR-0001 6절). `next_month_start` 개수와 `params` 가 `{ prev_total_hint: 'shown' }` 하나뿐인지(금액·눈금·이름 값이 없는지), 거절 브라우저에서 `next_month_start` 가 없음(거절이면 `dataLayer` 자체가 없다). 파생 이벤트는 같은 탭에서 `/notice` 로 가 복사·인쇄하거나 `/pricing` 을 연 뒤 본다.
> - 첫 안내문 시각: `localStorage['muus.first_notice_at.v1']` 의 있음·값. 동의 전 복사 뒤 없음, 동의 뒤 복사 뒤 ISO 시각, 인쇄 뒤 같은 값. 인쇄는 ADR-0002 대로 `window.print` 를 기록 함수로 바꿔 본다. 단위 시험은 `recordFirstNotice` 를 동의 값별로 부른 뒤 저장소.
> - 다른 탭 동의: Playwright 같은 `BrowserContext` 의 두 `Page`(탭 A `/moveout`, 탭 B `/`). 탭 B 의 `[data-sdlc-consent="accept"]`(또는 `i2.01.consent_reject`)를 누른 뒤 탭 A 에서 `i2.01.consent_accept` 가 0개가 될 때까지 기다리고 `window.dataLayer` 의 `moveout_view` 개수(동의 1, 거절 0이고 `dataLayer` 없음)를 본다. 같은 context 의 두 탭은 `localStorage` 와 `storage` 이벤트를 공유한다.

## 6. 계획 세션이 지금 코드에서 본 것(시험 작성에 필요한 사실)

- vitest 에서 `track` 은 `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 가 있고 동의 granted 일 때만 `window.gtag` 로 `dataLayer` 에 쓴다(`apps/web/lib/analytics.ts` 의 `canTrack`). TC-007 처럼 `dataLayer` 항목을 보는 vitest 시험은 시험 안에서 `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')` 로 측정 ID 를 준다(빌드 환경값을 바꾸는 것이 아니다). `gtag` 는 `arguments` 객체를 `push` 하므로 항목을 `Array.from` 으로 펴서 견준다.
- Playwright `webServer` 는 4차 그대로 `npm run build:acceptance`(에뮬레이터 주소와 `G-TEST000000`)로 띄운다. 2차 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams`·`acceptConsent`·`enterTc001`·`waitForSavedSettlement`·`readDataLayer`·`clickVisible`·`fillVisible`·`byKey`·`K`(2차 Key)가 `apps/web/e2e/support/app.ts` 에 있다.
- 지금 첫 안내문 시각은 `apps/web/lib/notice.ts` 의 `trackNoticeGenerate` 가 동의 granted 일 때만 남긴다. 그래서 TC-010 은 진입 웨이브 동안 green 이다.
- 지금 `ConsentBanner` 와 `MoveoutCalculator` 는 `subscribeConsent`(같은 탭 setConsent 와 다른 탭 storage 이벤트를 모두 알림)로 동의 값을 읽는다. 다른 탭 동의 때 띠가 이미 닫힐 수 있다. TC-012 는 그래도 같은 TC 안의 `moveout_calc_complete` 없음·포커스·gtag 요청 단언 가운데 하나 이상이 지금 코드에서 실패해야 red-first 다. TC-012 가 진입 웨이브에서 green 으로 나오면 작업을 멈추고 PR 에 어느 단언이 이미 맞는지 적는다(baseline 판단은 S3 몫이다).
