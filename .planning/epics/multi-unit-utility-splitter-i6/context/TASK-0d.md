# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 표는 `../brief.md` 4.1~4.3절 사본을 본다. TASK-1·TASK-2 context 도 TC 원문으로 이 파일 2·3절을 가리킨다. ADR-0006 6절 시그니처 전문은 `TASK-0a.md` 2절이다.

- 원본: Product `epics/multi-unit-utility-splitter-i6/test-plan.md` (git_blob `9ffa3b966b317b9561d2ae3e3f838b0eef7fc08c`). 머리말 원문: 「lite 경로라 TC 마다 전제·동작·관측을 한 줄 묶음으로 적는다. `baseline: green` 과 `phase: post_deploy` 를 단 TC 는 없다(N절).」

## 1. 테스트 계획 1절 범위와 전략

> - 기준 입력은 spec 2절 그대로다.
>   - 정산 기준 입력: `i2.01.bill_month` 2026-11, `i2.01.utility_electric`, `i2.01.bill_total` 90000, 호실 101·102·201, `i2.01.unit_prev` 1000·1000·1000, `i2.01.unit_curr` 1100·1150·1200, `i2.01.method_proportional`.
>   - 20,000원·30,000원·40,000원·월 4,900원·연 39,000원은 계산 결과와 2차 가격 화면에서 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 「정산 입력 화면을 새로 열어 다음 달 정산 시작」 은 같은 `BrowserContext` 에서 정산 기준 입력을 계산한 페이지를 닫고 새 `Page` 로 `/` 를 연 뒤 `i2.01.next_month` 를 누르는 것이다(저장소는 context 가 지닌다, ADR-0005·ADR-0006 6절 관측 방법).
> - 「안내문을 만든다」 는 `i2.01.notice_open` 으로 `/notice` 에 가 `i2.02.notice_copy` 를 눌러 `i2.02.notice_copied` 가 보인 것(문자 복사 성공)이나 `i2.02.notice_print` 를 누른 것이다. 복사 실패는 `navigator.clipboard.writeText` 가 reject 하도록 `addInitScript` 로 바꾼 컨텍스트에서 만든다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 찾는다. 본문에서는 Key 를 에픽 앞머리 없이 `i6.02.history_door`(이번 에픽 `ux.multi_unit_utility_splitter_i6.`), `i2.01.limit_dialog`(2차)처럼 적는다. 되풀이 요소(`i2.01.unit_prev`·`unit_curr`, `i2.02.notice_card` 와 그 안의 버튼)는 호실 순서(101·102·201)로 찾는다.
> - 보이는 문구는 화면 명세 UX-i6-01·02 3절과 글 전체로 견준다. 창의 가격·버튼·닫기 문구와 가격 화면 문구는 UX-i2-01·UX-i2-03 3절 그대로다.
> - 순수 함수(`trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`·`sendPricingPageView`)는 vitest 인수 시험(`apps/web/test/acceptance/`, jsdom)으로 본다.
> - 지표 이벤트는 쿠키 동의 띠 수락(`[data-sdlc-consent=accept]`) 뒤 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 페이지를 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 이동을 넘어 모은 목록을 본다(3~5차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막고 그 수를 센다. 이번 에픽 이벤트의 params 는 통째로 견준다(`toEqual`). 이벤트 목록 전체를 통째로 견주지 않고 이름별 개수와 params 만 본다(ADR-0006 6절 「응답 타입 변경」).
> - 「개인 값이 없다」 는 이번 에픽 이벤트 세(`history_door_view`·`history_door_click`·`pricing_view`)의 params 를 `JSON.stringify` 로 이은 문자열에 `90000`·`90,000`·`20000`·`30000`·`40000`·`1000`·`1100`·`1150`·`1200`·`101`·`102`·`201` 이 들어 있지 않은 것으로 본다.
> - 인쇄는 `addInitScript` 로 `window.print` 를 호출 횟수를 적는 함수로 바꿔 본다(ADR-0002·ADR-0005 6절 관측 방법).
> - 사전 등록은 Firestore 에뮬레이터를 쓰는 빌드(`NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST`)에서 본다(2차 그대로).
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(입구, 창 머리 문구, 이벤트, 세션 표지, 가격 화면 따라잡기)을 단언하거나 기다리지 않는다. 도우미가 기다리는 요소는 입력 Key 와 2차 결과 Key(`i2.01.result_amount`)뿐이다.
> - 이번 증분에는 새 저장·서버·외부 연동이 없어 운영 배포 뒤에만 보이는 것이 없다. 모든 TC 가 자동이다.

## 2. 테스트 계획 2절 테스트 케이스

> ### TC-multi-unit-utility-splitter-i6-001 안내문을 만든 뒤에만 이력 입구가 나타나고 누르면 이력 머리 문구의 구독 안내 창이 뜨며 닫아도 호실·금액이 그대로다
> verifies: AC-multi-unit-utility-splitter-i6-001; oracle: integration
>
> - 전제·동작·관측: 클립보드 권한을 준 새 컨텍스트의 `/` 에 「공과금 정산」 글이 보인다(release.json 스모크 문구). 정산 기준 입력을 넣어 `i2.01.result_amount` 가 「20,000원」「30,000원」「40,000원」 이 되면 `/` 에 `i6.01.history_door` 가 0개다. `i2.01.notice_open` 으로 `/notice` 에 가면 `i6.02.history_door` 가 0개다. 101호 카드의 `i2.02.notice_copy` 를 누르고 `i2.02.notice_copied` 가 보이면 `i6.02.history_door` 가 1개이고 `button` 이며 글 전체(공백 접음)가 「월별 정산 이력 구독·출시 예정」, 접근 이름이 「월별 정산 이력 구독·출시 예정」 이다. 102호 `i2.02.notice_copy` 를 더 누르고 `i2.02.notice_copied` 가 사라질 때까지(3초 넘게) 기다려도 `i6.02.history_door` 는 1개다. 그때 `i2.02.notice_card` 101호 카드의 화면 위치(`boundingBox().y`)는 입구가 나타나기 전 값과 같다. 입구를 누르면 `i2.01.limit_dialog` 가 하나 보이고 role 이 dialog, `aria-modal="true"` 이며 `aria-labelledby` 가 `i6.02.history_title` 노드 id, `aria-describedby` 가 `i6.02.history_desc` 노드 id 를 가리킨다. `i6.02.history_title` 글이 「월별 정산 이력은 구독 기능입니다」, `i6.02.history_desc` 글이 「지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.」 이고 `i2.01.limit_price_monthly`·`i2.01.limit_price_yearly` 에 「4,900원」·「39,000원」, `i2.01.limit_start_monthly`·`i2.01.limit_start_yearly` 가 하나씩 있다. 창 안 글 전체에 UX-i2-01 3절 한도 창 머리 문구가 없다. `i2.01.limit_close` 를 누르면 `i2.01.limit_dialog` 가 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i6.02.history_door` 이며 `i2.02.notice_card` 가 3장이고 부담액이 차례로 「20,000원」「30,000원」「40,000원」 이다. `i2.02.notice_back` 으로 `/` 에 돌아가면 호실 이름 101·102·201 과 `i2.01.result_amount` 가 그대로다. `writeText` 가 reject 하는 새 컨텍스트에서 같은 입력으로 `/notice` 에 가 101호 `i2.02.notice_copy` 를 누르면 2차 복사 실패 표시가 보이고 `i6.02.history_door` 는 0개다. `window.print` 를 기록 함수로 바꾼 새 컨텍스트에서 같은 입력으로 `/notice` 에 가 `i2.02.notice_print` 를 누르면 `window.print` 가 한 번 불리고 `i6.02.history_door` 가 1개다. 그 페이지에 `page.emulateMedia({ media: 'print' })` 를 걸면 `i6.02.history_door` 가 보이지 않는다(Playwright). 근거: AC-multi-unit-utility-splitter-i6-001, UX-multi-unit-utility-splitter-i6-02 1절·2절·3절, UXDR-0006 2절, ADR-0006 2절 「입구가 보이는 때」·6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i6-002 다음 달 정산 시작 뒤 이력 입구를 키보드로 열고 ESC 로 닫으면 포커스가 입구에 있고 월 구독 시작에서 사전 등록까지 간다
> verifies: AC-multi-unit-utility-splitter-i6-002; oracle: integration
>
> - 전제·동작·관측: 새 컨텍스트에서 `[data-sdlc-consent=accept]` 를 누르고 정산 기준 입력을 계산한 뒤 그 페이지를 닫고 같은 컨텍스트의 새 페이지로 `/` 를 연다. `i6.01.history_door` 는 0개다. `i2.01.next_month` 를 누르면 `i2.01.unit_prev` 값이 차례로 1100·1150·1200 이고 `i6.01.history_door` 가 1개, 글 전체가 「월별 정산 이력 구독·출시 예정」 이다. `i2.01.next_month` 를 한 번 더 누르면 `i6.01.history_door` 는 1개 그대로다. 페이지를 `keyboard.press('Tab')` 으로 넘겨 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i6.01.history_door` 가 될 때까지 간 뒤(30번 안) `Enter` 를 누르면 `i2.01.limit_dialog` 가 보이고 `i6.01.history_title` 이 「월별 정산 이력은 구독 기능입니다」, `i6.01.history_desc` 가 UX-i6-01 3절 설명 문장이며 `i2.01.limit_price_monthly`·`limit_price_yearly`·`limit_start_monthly`·`limit_start_yearly` 가 있다. 창이 열린 동안 `Tab` 을 열 번 눌러도 `document.activeElement` 가 `i2.01.limit_dialog` 안에 있다. `Escape` 를 누르면 `i2.01.limit_dialog` 가 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i6.01.history_door` 이며 `i2.01.unit_prev` 가 1100·1150·1200, `i2.01.unit_curr` 세 칸이 빈 문자열, `i2.01.bill_month` 가 2026-12 그대로다. 입구에 포커스를 둔 채 `Space` 를 눌러도 창이 열린다. 그 창에서 `i2.01.limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `i2.03.plan_selected` 가 월 구독 줄에 하나 있으며 `i2.03.coming_soon`·`i2.03.prereg_email` 이 보인다. `i2.03.prereg_email` 에 `history-door@example.com` 을 넣고 `i2.03.prereg_submit` 을 누르면 `i2.03.prereg_done` 이 보이고 2차 등록 완료 문장이다(에뮬레이터 빌드, Playwright). 근거: AC-multi-unit-utility-splitter-i6-002, UX-multi-unit-utility-splitter-i6-01 1절·2절·3절·5절, UX-multi-unit-utility-splitter-i6-03 1절, UXDR-0006 2절, ADR-0006 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i6-003 동의한 브라우저의 안내문 뒤 입구는 노출을 방문당 한 번, 클릭 때 history_door_click 과 pricing_view(history)를 한 번씩 개인 값 없이 낸다
> verifies: AC-multi-unit-utility-splitter-i6-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i6-01, EVT-multi-unit-utility-splitter-i6-02
>
> - 전제·동작·관측: 클립보드 권한을 준 새 컨텍스트의 `/` 에서 `[data-sdlc-consent=accept]` 를 누르고 정산 기준 입력을 계산한 뒤 `i2.01.notice_open` 으로 `/notice` 에 간다. 이때 `history_door_view` 가 0개다. 101호 `i2.02.notice_copy` 를 누르고 `i6.02.history_door` 가 보이면 `history_door_view` 가 하나이고 params 가 `{ placement: 'after_notice' }` 다(`toEqual`). 102호 `i2.02.notice_copy` 를 누르고 1초 기다려도 하나 그대로다. `i6.02.history_door` 를 누르면 `history_door_click` 이 하나이고 params 가 `{ placement: 'after_notice' }`, `pricing_view` 가 하나이고 params 가 `{ source: 'history' }` 이며 `unit_limit_hit` 는 0개, `subscribe_intent_click` 도 0개다. 세 이벤트 params 를 이은 문자열에 1절의 개인 값이 없다. `i2.01.limit_close` 로 닫고 입구를 한 번 더 누르면 `history_door_click`·`pricing_view{source:'history'}` 가 둘씩이고 `history_door_view` 는 하나 그대로다(누를 때마다, ADR-0006 2절). 이때 `sessionStorage['muus.history_door_click.v1']` 이 ISO 시각이다. `window.print` 를 기록 함수로 바꾼 새 컨텍스트에서 동의 뒤 같은 입력으로 `/notice` 에 가 `i2.02.notice_print` 를 누르면 `history_door_view` 가 `{ placement: 'after_notice' }` 로 하나다. 클립보드 쓰기가 reject 하는 새 컨텍스트에서 동의 뒤 복사하면 `history_door_view` 가 0개다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: AC-multi-unit-utility-splitter-i6-003, EVT-multi-unit-utility-splitter-i6-01·02, MET-multi-unit-utility-splitter-i6-01 분자·분모, criteria.json MET-01·표본·조기 중단 지표, ADR-0006 2절 「노출 이벤트」·「입구를 누르면」.
>
> ### TC-multi-unit-utility-splitter-i6-004 다음 달 입구는 next_month 자리로 노출·클릭을 내고 동의를 거절한 브라우저에서는 같은 화면에 이벤트가 하나도 없다
> verifies: AC-multi-unit-utility-splitter-i6-004; oracle: integration; observes: EVT-multi-unit-utility-splitter-i6-01, EVT-multi-unit-utility-splitter-i6-02
>
> - 전제·동작·관측: 새 컨텍스트의 `/` 에서 동의하고 정산 기준 입력을 계산한 뒤 그 페이지를 닫고 새 페이지로 `/` 를 열어 `i2.01.next_month` 를 누르면 `history_door_view` 가 하나이고 params 가 `{ placement: 'next_month' }` 다. `i2.01.next_month` 를 한 번 더 눌러도 하나 그대로다. `i6.01.history_door` 를 누르면 `history_door_click` 이 하나이고 `{ placement: 'next_month' }`, `pricing_view` 가 하나이고 `{ source: 'history' }` 이며 `unit_limit_hit` 는 0개다. 5차 표지(`localStorage['muus.next_month_started.v1']`)가 생긴 컨텍스트라 `next_month_pricing_view` 가 하나이고 `{ source: 'history' }` 다(ADR-0006 2절). 세 이벤트 params 를 이은 문자열에 1절의 개인 값이 없다. 클립보드 권한을 준 새 컨텍스트에서 `i2.01.consent_reject` 를 누르고 TC-003 의 순서(계산 → `/notice` → 101·102호 복사 → 입구 → 닫기)와 이 TC 앞의 순서(새 페이지 → `i2.01.next_month` → 입구 → 닫기)를 그대로 따르면 `i6.02.history_door`·`i6.01.history_door` 와 `i2.01.limit_dialog`·`i6.02.history_title`·`i6.01.history_title` 이 동의한 경우와 똑같이 보이고, 모은 `window.dataLayer` 에 `history_door_view`·`history_door_click`·`pricing_view` 가 하나도 없으며(`dataLayer` 가 없어도 된다) `sessionStorage['muus.history_door_click.v1']` 이 없고 `googletagmanager.com` 요청이 0건이다. 동의를 정하지 않은 새 컨텍스트에서 같은 다음 달 순서로 입구를 그리고 누른 뒤 `[data-sdlc-consent=accept]` 를 누르면 `history_door_view`·`history_door_click` 이 0개다(나중에 동의해도 따라잡지 않는다, spec N절 「동의 전 행동」)(Playwright). 근거: AC-multi-unit-utility-splitter-i6-004, EVT-multi-unit-utility-splitter-i6-01·02, analytics-spec 2절, ADR-0006 2절.
>
> ### TC-multi-unit-utility-splitter-i6-005 trackHistoryDoorView·trackHistoryDoorClick 은 동의 granted 일 때만 보내고 hasRecentHistoryDoorClick 은 클릭 뒤 30분 안에만 true 다
> verifies: AC-multi-unit-utility-splitter-i6-003, AC-multi-unit-utility-splitter-i6-004; oracle: integration
>
> - 전제·동작·관측: 저장소와 `window.dataLayer` 를 비운 jsdom 에서 동의를 정하지 않은 채 `trackHistoryDoorView('after_notice')`·`trackHistoryDoorClick('after_notice', t)` 를 부르면 `dataLayer` 에 `event` 항목이 없고 `sessionStorage['muus.history_door_click.v1']` 이 없으며 `hasRecentHistoryDoorClick(t)` 가 false 다. `setConsent('denied')` 뒤에도 같다. `setConsent('granted')` 뒤 `trackHistoryDoorView('next_month')` 는 `['event', 'history_door_view', { placement: 'next_month' }]` 꼴 항목 하나를 더한다. `trackHistoryDoorClick('next_month', t)` 는 `history_door_click{ placement: 'next_month' }` 과 `pricing_view{ source: 'history' }` 를 하나씩 더하고 `unit_limit_hit`·`next_month_pricing_view` 는 더하지 않으며(5차 표지 없음) 세션 표지가 `t.toISOString()` 이다. `localStorage['muus.next_month_started.v1']` 에 ISO 시각을 넣고 다시 부르면 `next_month_pricing_view{ source: 'history' }` 가 하나 더해진다. `hasRecentHistoryDoorClick(t + 29분)` 이 true, `hasRecentHistoryDoorClick(t + 31분)` 이 false 이고 부른 뒤에도 표지가 남는다. 표지에 `'not a date'` 를 넣으면 false 다. `HISTORY_CLICK_SESSION_KEY` 는 `'muus.history_door_click.v1'`, `HISTORY_CLICK_SESSION_TTL_MS` 는 1800000 이다(vitest). 근거: AC-multi-unit-utility-splitter-i6-003·004, ADR-0006 2절·6절 `apps/web/lib/analytics.ts`.
>
> ### TC-multi-unit-utility-splitter-i6-006 이력 입구를 누른 뒤 30분 안에 같은 탭에서 사전 등록하면 preregister_submit 과 history_preregister_submit 이 같은 plan 으로 함께 난다
> verifies: AC-multi-unit-utility-splitter-i6-002; oracle: integration; observes: EVT-multi-unit-utility-splitter-i6-03, EVT-multi-unit-utility-splitter-i6-04
>
> - 전제·동작·관측: 에뮬레이터 빌드에서 클립보드 권한을 준 새 컨텍스트로 동의 뒤 정산 기준 입력을 계산하고 `/notice` 에서 101호를 복사한 뒤 `i6.02.history_door` 를 누르고 `i2.01.limit_start_monthly` 로 `/pricing?plan=monthly` 에 간다. `i2.03.prereg_email` 에 형식이 맞는 이메일을 넣고 `i2.03.prereg_submit` 을 눌러 `i2.03.prereg_done` 이 보이면 `preregister_submit` 이 하나이고 params 가 `{ plan: 'monthly' }`, `history_preregister_submit` 이 하나이고 params 가 `{ plan: 'monthly' }` 다. 두 이벤트 params 를 이은 문자열에 넣은 이메일 문자열이 없다. 이 가격 화면 방문의 `pricing_view` 는 `{ source: 'page' }` 로 하나 더해지고(구독 시작으로 들어온 가격 화면, ADR-0006 2절) `{ source: 'history' }` 는 입구를 누른 때의 하나 그대로다. 입구를 누르지 않은 새 컨텍스트에서 동의 뒤 `/pricing` 을 바로 열어 같은 사전 등록을 하면 `preregister_submit{ plan: 'none' }` 만 나고 `history_preregister_submit` 은 0개다. `addInitScript` 로 `sessionStorage['muus.history_door_click.v1']` 에 31분 전 시각을 넣은 새 컨텍스트에서 동의 뒤 `/pricing` 을 열어 사전 등록하면 `history_preregister_submit` 이 0개이고, 29분 전 시각이면 `{ plan: 'none' }` 으로 하나다. 동의를 거절한 컨텍스트에서 입구 → 구독 시작 → 사전 등록을 하면 `i2.03.prereg_done` 은 보이고 두 이벤트 모두 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i6-03·04, MET-multi-unit-utility-splitter-i6-02 분자, criteria.json MET-02, ADR-0006 2절 「MET-02 파생」·6절 `pricing-view.tsx`.
>
> ### TC-multi-unit-utility-splitter-i6-007 다른 탭에서 동의하면 열려 있던 가격 화면의 띠가 닫히고 pricing_view(page)가 한 번 나며 거절이면 띠만 닫힌다
> verifies: AC-multi-unit-utility-splitter-i6-005; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 컨텍스트에서 탭 A 로 `/pricing` 을 열면 `i2.01.consent_accept` 가 보이고 `window.dataLayer` 에 `pricing_view` 가 없다(`dataLayer` 가 없어도 된다). 탭 A 의 `i2.03.prereg_email` 에 `tab-a@example.com` 을 적고 탭 A 의 `i2.01.consent_accept` 에 `focus()` 를 둔다. 같은 컨텍스트의 탭 B 로 `/` 를 열어 `[data-sdlc-consent=accept]` 를 누르면 탭 A 에서 `i2.01.consent_accept`·`i2.01.consent_reject` 가 0개가 될 때까지 기다린 뒤(새로 고치지 않음) 탭 A 의 `window.dataLayer` 에 `pricing_view` 가 하나이고 params 가 `{ source: 'page' }` 이며 `document.activeElement` 가 페이지 `h1` 이고 `i2.03.prereg_email` 값이 `tab-a@example.com` 그대로, `i2.03.plan_selected` 는 0개다. 탭 A 의 가로챈 `googletagmanager.com` 요청이 1건 이상이다. 2초 기다리고 탭 A 의 `i2.03.prereg_email` 을 한 번 눌러도 `pricing_view` 는 하나 그대로다. 같은 순서의 새 컨텍스트에서 탭 B 가 `i2.01.consent_reject` 를 누르면 탭 A 의 동의 띠 두 버튼이 0개가 되고 `pricing_view` 가 없으며 탭 A 의 `googletagmanager.com` 요청이 0건이다. 저장소를 비운 새 컨텍스트에서 탭 A 로 `/moveout` 을 열어 `i3.01.pricing_link` 로 `/pricing?source=moveout` 에 간 뒤 탭 B 가 동의하면 탭 A 의 `pricing_view` 가 `{ source: 'moveout' }` 으로 하나다(spec N절 「가격 화면 따라잡기 source」)(Playwright). 근거: AC-multi-unit-utility-splitter-i6-005, REQ-multi-unit-utility-splitter-i6-003, UX-multi-unit-utility-splitter-i6-03 1절·2절 default·empty·rejected, UXDR-0006 2절, ADR-0006 2절 「가격 화면 다른 탭 동의」·6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i6-008 sendPricingPageView 가 마운트 때와 같은 노출 묶음을 동의 granted 일 때만 보낸다
> verifies: AC-multi-unit-utility-splitter-i6-005; oracle: integration
>
> - 전제·동작·관측: 저장소와 `window.dataLayer` 를 비운 jsdom 에서 동의를 정하지 않은 채 `sendPricingPageView('page', t)` 를 부르면 `event` 항목이 없다. `setConsent('denied')` 뒤에도 없다. `setConsent('granted')` 뒤 `sendPricingPageView('page', t)` 는 `pricing_view{ source: 'page' }` 하나만 더한다(`moveout_pricing_view`·`next_month_pricing_view` 없음). `sendPricingPageView('moveout', t)` 는 `pricing_view{ source: 'moveout' }` 와 `moveout_pricing_view` 를 하나씩 더하고, 3·4차 퇴실 계산 세션 표지를 `t` 의 10분 전으로 넣어 다시 부르면 `moveout_calc_pricing_view` 도 하나 더한다. `localStorage['muus.next_month_started.v1']` 에 ISO 시각을 넣고 `sendPricingPageView('page', t)` 를 부르면 `next_month_pricing_view{ source: 'page' }` 가 하나 더해진다. 각 이벤트의 params 는 ADR-0003·0004·0005 6절 꼴과 `toEqual` 로 같다(vitest). 근거: AC-multi-unit-utility-splitter-i6-005, ADR-0006 2절 「가격 화면 다른 탭 동의」·6절 `apps/web/components/pricing-view.tsx`.

## 3. 테스트 계획 3·4·5절

> ## 3. 비기능 검증
>
> spec 에 NFR 이 없다. analytics-spec 의 지표 이벤트(EVT)와 criteria.json 이 쓰는 이벤트가 실제로 나는지는 2절의 TC-003·004·006 이 `observes` 로 보고, 그 TC 는 이벤트를 일으키는 화면 동작의 AC 를 `verifies` 로 함께 가리킨다.
>
> ## 4. 실행 환경
>
> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0006 7절 CIC-0024). 둘 다 CIC-0022 단위 시험에서 경로로 빠지고 CIC-0024(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0006 7절 CIC-0024 명령 그대로. Firestore 에뮬레이터 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트·동의 TC(003·004·006·007)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다.
> - 브라우저: Playwright Chromium, 뷰포트 390×844, 클립보드 권한 `clipboard-read`·`clipboard-write`(복사 실패 장면은 `writeText` 를 reject 로 바꾼다). 정적 서버는 확장자 없는 `/notice`·`/pricing`·`/moveout` 을 `.html` 로 연다(5차 `playwright.config.ts` 그대로, `workers: 1`). 다른 탭 TC(007)는 한 `BrowserContext` 에 `Page` 둘을 연다. 같은 context 의 페이지는 `localStorage` 와 `storage` 이벤트를 공유한다.
> - vitest 인수 시험은 jsdom 환경이고 시각은 인자(`now`)로 넘겨 고정한다. 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다.
> - 도구 판: Node·firebase·firebase-tools 판과 Java 21(`.tool-versions` `java zulu-21.54.109`)은 5차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
>
> ## 5. 회귀 보존
>
> - 1차 TC-multi-unit-utility-splitter-001~020, 2차 TC-multi-unit-utility-splitter-i2-001~016, 3차 TC-multi-unit-utility-splitter-i3-001~014, 4차 TC-multi-unit-utility-splitter-i4-001~014, 5차 TC-multi-unit-utility-splitter-i5-001~013 인수 시험은 그대로 green 이어야 한다. `SettlementInput`·`splitBill`·정산 파일 꼴은 바뀌지 않는다(ADR-0006 6절 「응답 타입 변경」).
> - 특히 깨지기 쉬운 자리:
>   - 2차 무료 한도 창 시험: 한도 창이 `SubscribeDialog` 공용 부품으로 옮겨진다(ADR-0006 2절). 창 틀·가격·구독 시작·닫기 Key(`i2.01.limit_*`)와 한도 머리 문구, 여는 쪽의 `unit_limit_hit`·`pricing_view{source:'dialog'}`, 닫은 뒤 포커스 복귀는 2차 그대로여야 한다.
>   - 하단 고정 바: 입구가 나타나면 바가 두 줄이 된다. 2·5차 시험이 바 높이나 마지막 호실 줄·마지막 카드의 보임을 보면 본문 아래 여백이 늘어난 꼴로 그대로 통과해야 한다. 입구는 「다음 달 정산 시작」·안내문 생성 뒤에만 그려져 그 밖의 1~5차 시험 화면은 바뀌지 않는다.
>   - `dataLayer` 목록 통째 비교: 이력 입구를 누르지 않는 1~5차 시험에는 새 이벤트가 나지 않는다. 2차 사전 등록 시험이 이벤트 목록 전체를 견주면 `history_preregister_submit` 은 입구를 누른 경우에만 나므로 그대로 통과해야 한다.
>   - 가격 화면 마운트 노출: 노출 묶음이 `sendPricingPageView` 로 모인다. 2·3·4·5차 가격 화면 노출 시험(`pricing_view{source:'page'|'moveout'}`, `moveout_pricing_view`, `moveout_calc_pricing_view`, `next_month_pricing_view`)은 그대로 한 번씩이어야 하고 같은 탭 동의(`this_tab`)는 2차 그대로 따라잡지 않는다.
>   - 5차 TC-i5-012(다른 탭 동의 뒤 퇴실 페이지)와 TC-i5-013(`onConsentChange`)은 그대로 green 이어야 한다.
>   - 인쇄 결과: 입구는 `@media print` 에서 바와 함께 숨는다. 2차 인쇄 시험은 그대로다.

## 4. 테스트 계획 N절 해당 줄

> - `baseline: green` 없음: 입구·창 머리 문구·새 이벤트·세션 표지·가격 화면 따라잡기가 모두 새 동작이라 구현 전에는 red 다. TC-001 의 「계산 직후 입구 없음」·「복사 실패 때 입구 없음」, TC-004 의 거절 장면(이벤트 없음), TC-007 의 거절 장면은 지금도 맞지만 같은 TC 의 입구 있음·이벤트·따라잡기 단언과 함께 red 다. TC-008 은 `sendPricingPageView` 가 새 심볼이라 red 다.
> - TC-003·004 의 「누를 때마다」(클릭 이벤트가 누름마다 난다)와 TC-004 의 `next_month_pricing_view{source:'history'}` 는 ADR-0006 2절 결정을 본다. AC 는 「한 번씩」 만 고정하므로 단언은 첫 누름 뒤 하나, 둘째 누름 뒤 둘로 둔다.
> - TC-007 의 moveout 장면은 spec N절 가정과 ADR-0006 2절 「그 방문의 source」 를 본다. AC-005 는 page 만 고정해 이 장면이 AC 를 넘지만 같은 동작의 source 결정이라 같은 TC 에 둔다. 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꾸는 경우(ADR-0006 2절)는 AC 밖이라 TC 를 두지 않았다.
> - 노출이 「그려진 순간」 인 것(UXDR-0006, ADR-0006 2절)은 입구가 하단 고정 바에 있어 그려지면 곧 뷰포트 안이라는 결정에 기댄다. 시험은 IntersectionObserver 를 흉내 내지 않고 입구가 보인 직후의 `dataLayer` 를 본다.

## 5. ADR-0006 6절 관측 방법

- 원본: Product `decisions/adr/0006-history-door-intent.md` (git_blob `cf4f25fe1381b5115d9ed3b84969b2e3bb5a4db6`)

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 안내문 뒤 입구: 정산 기준 입력을 계산하고 `/notice` 로 간 직후 `i6.02.history_door` 0개, `i2.02.notice_copy`(101호)를 누르고 `i2.02.notice_copied` 가 보인 뒤 1개이고 글자에 「월별 정산 이력」·「구독·출시 예정」. 클립보드 쓰기를 reject 시키면 복사 뒤에도 0개. 입구를 누르면 `i2.01.limit_dialog` 가 보이고 `i6.02.history_title`·`i6.02.history_desc` 글자, `i2.01.limit_price_monthly`·`limit_price_yearly`(월 4,900원·연 39,000원), `i2.01.limit_start_monthly`·`limit_start_yearly`. `i2.01.limit_close` 뒤 `i2.02.notice_card` 3장의 부담액 20,000원·30,000원·40,000원.
> - 다음 달 입구: 계산한 뒤 같은 context 의 새 페이지로 `/` 를 열어 `i2.01.next_month` 를 누르면 `i2.01.unit_prev` 1100·1150·1200 과 `i6.01.history_door` 1개. Tab 으로 입구에 포커스한 뒤 Enter → `i6.01.history_title` 이 보이고, Escape → 창 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i6.01.history_door`. 다시 열어 `i2.01.limit_start_monthly` → `/pricing?plan=monthly` 에서 2차 Key(`i2.03.plan_selected` 등)와 사전 등록 흐름.
> - 이벤트: 동의 뒤 `window.dataLayer` 의 `['event', name, params]` 항목(ADR-0001 6절). `history_door_view` 개수와 `params` 가 `{ placement }` 하나뿐인지, 102호 복사 뒤 개수 그대로인지, 클릭 뒤 `history_door_click{placement}`·`pricing_view{source:'history'}` 각 1개와 `unit_limit_hit` 0개. 매개변수 값을 문자열로 이어 90000·20000·1100·「101」 같은 값이 없는지. 거절 브라우저는 `dataLayer` 자체가 없다. 파생 `history_preregister_submit` 은 동의 뒤 입구 → 구독 시작 → 사전 등록 성공(에뮬레이터)한 같은 탭에서 본다.
> - 가격 화면 따라잡기: Playwright 같은 `BrowserContext` 의 두 `Page`(탭 A `/pricing`, 탭 B `/`). 탭 A 에 `pricing_view` 가 없음(동의 전 `dataLayer` 없음)을 본 뒤 탭 B 의 `[data-sdlc-consent="accept"]`(또는 `i2.01.consent_reject`)를 누르고 탭 A 에서 `i2.01.consent_accept` 가 0개가 될 때까지 기다린 뒤 `pricing_view{source:'page'}` 개수(동의 1, 잠시 기다려도 1; 거절 0). 단위 시험은 `sendPricingPageView` 를 동의 값별로 부른 뒤 `dataLayer`.
> - 단위 시험: `trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 을 동의 값과 시각별로 부른 뒤 `dataLayer` 와 `sessionStorage`.

## 6. 계획 세션이 지금 코드에서 본 것(시험 작성에 필요한 사실)

- vitest 에서 `track` 은 `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 가 있고 동의 granted 일 때만 `window.gtag` 로 `dataLayer` 에 쓴다(`apps/web/lib/analytics.ts` 의 `canTrack`). TC-005·008 처럼 `dataLayer` 항목을 보는 vitest 시험은 시험 안에서 `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')` 로 측정 ID 를 준다(5차 `i5-next-month.test.ts` 와 같다). `gtag` 는 `arguments` 객체를 `push` 하므로 항목을 `Array.from` 으로 펴서 견준다. 세션 표지도 같은 조건(동의 granted 이고 측정 ID)에서만 쓴다(ADR-0006 N절).
- TC-008 의 「3·4차 퇴실 계산 세션 표지」 는 `apps/web/lib/moveout-analytics.ts` 의 `MOVEOUT_CALC_MARK_KEY`(`'muus.moveout_calc.v1'`, sessionStorage, ISO 시각)이고 `hasRecentMoveoutCalc(now)` 가 읽는다. 지금 `sendPricingPageView` 는 TASK-0a 스텁이라 아무것도 보내지 않는다(red).
- Playwright `webServer` 는 5차 그대로 `npm run build:acceptance`(에뮬레이터 주소와 `G-TEST000000`)로 띄운다. 2·5차 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams`·`acceptConsent`·`readDataLayer`·`clickVisible`·`fillVisible`·`byKey`·`K`(2차 Key)·`K5`·`saveBaseSettlement`·`openNextMonth`·`enterBaseInput`·`openNoticeWithBase`·`recordPrint`·`readPrintRecord`·`denyClipboardWrite`·`openLimitDialog` 가 `apps/web/e2e/support/app.ts` 에 있다.
- 지금 `/pricing`(`apps/web/app/pricing/page.tsx`)에는 쿠키 동의 띠가 없다. 동의 띠는 정산 입력 화면(`SettlementForm`)과 퇴실 페이지에만 있다. TC-007 의 첫 단언(탭 A 에 `i2.01.consent_accept` 가 보인다)은 TASK-2 가 가격 화면에 띠를 붙이기 전까지 red 다. 그래서 TASK-1 몫 TC(001~006)는 가격 화면의 띠에 기대지 않는다. 동의·거절은 `/` 의 띠에서 정하고 같은 탭에서 `/pricing` 으로 간다(TC-006 의 「동의 뒤 `/pricing` 을 바로 열어」 도 `/` 에서 동의한 뒤 같은 페이지로 `/pricing` 에 가는 꼴로 쓴다).
- `addInitScript` 는 그 컨텍스트의 모든 페이지 로드마다 다시 돈다. TC-006 의 31분·29분 전 세션 표지는 「비어 있을 때만 넣는」 꼴로 써야 같은 탭의 다음 이동에서 덮어쓰지 않는다(이력 입구를 누른 장면과 섞지 않는다).
- 지금 한도 창은 `apps/web/components/settlement/limit-dialog.tsx` 의 네이티브 `<dialog>`(`showModal()`)이고 `aria-modal` 속성은 달려 있지 않다. 2차 도우미 `openLimitDialog` 는 `getByRole("dialog").and(byKey(…))` 로 찾는다. 이번 에픽 시험도 창을 같은 꼴로 찾는다.
- 5차 TC-i5-005 의 총액 칸 단언(테스트 계획 N절 확인 요청)은 이미 고쳐져 있다. `apps/web/e2e/acceptance/i5-next-month.spec.ts` 222~223행이 `toHaveValue("90,000")` 이다. 이 task 는 그 파일을 고치지 않는다.
