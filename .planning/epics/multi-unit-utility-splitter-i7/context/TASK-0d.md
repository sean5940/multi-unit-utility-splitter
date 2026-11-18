# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 표는 `../brief.md` 4.1절 사본을 본다. TASK-1 context 도 TC 원문으로 이 파일 2·3절을 가리킨다. ADR-0007 6절 시그니처 전문은 `TASK-0a.md` 2절이다.

- 원본: Product `epics/multi-unit-utility-splitter-i7/test-plan.md` (git_blob `3dfe0dbaa826a8c10740e8d1bbb71d71dcb11eed`). 머리말 원문: 「lite 경로라 AC 마다 TC 하나를 두고 전제·동작·관측을 한 줄 묶음으로 적는다. 판정 이벤트(EVT-03·04)와 순수 상태 객체는 TC 둘(006·007)을 더해 본다. `baseline: green` 과 `phase: post_deploy` 를 단 TC 는 없다(N절).」

## 1. 테스트 계획 1절 범위와 전략

> - 기준 입력은 spec 2절 그대로다.
>   - 정산 기준 입력: `i2.01.bill_month` 2026-11, `i2.01.utility_electric`, `i2.01.bill_total` 90000, 호실 101·102·201, `i2.01.unit_prev` 1000·1000·1000, `i2.01.unit_curr` 1100·1150·1200, `i2.01.method_proportional`.
>   - 20,000원·30,000원·40,000원·월 4,900원·연 39,000원은 계산 결과와 2차 창·가격 화면에서 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 「입구가 보이도록 스크롤한다」 는 `i7.01.midmonth_door` 에 `scrollIntoViewIfNeeded()` 를 부르는 것이다(spec 2절, ADR-0007 6절 관측 방법). 이미 보이면 스크롤하지 않는다.
> - 「정산 입력 화면을 새로 열어 다음 달 정산 시작」 은 같은 `BrowserContext` 에서 정산 기준 입력을 계산한 페이지를 닫고 새 `Page` 로 `/` 를 연 뒤 `i2.01.next_month` 를 누르는 것이다(저장소는 context 가 지닌다, ADR-0005·ADR-0007 6절 관측 방법).
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 찾는다. 본문에서는 Key 를 에픽 앞머리 없이 `i7.01.midmonth_door`(이번 에픽 `ux.multi_unit_utility_splitter_i7.`), `i2.01.limit_dialog`(2차), `i6.01.history_door`(6차)처럼 적는다. 되풀이 요소(`i2.01.unit_row`·`unit_prev`·`unit_curr`·`result_amount`)는 호실 순서(101·102·201)로 찾는다.
> - 보이는 문구는 화면 명세 UX-i7-01 3절과 글 전체(공백 접음)로 견준다. 창의 가격·버튼·닫기 문구와 가격 화면 문구는 UX-i2-01·UX-i2-03 3절 그대로다.
> - 순수 함수와 상태 객체(`createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick`)는 vitest 인수 시험(`apps/web/test/acceptance/`, jsdom)으로 본다. jsdom 에는 IntersectionObserver 가 없어 실제 보임 판정은 Playwright 만 본다(ADR-0007 3절 Negative).
> - 지표 이벤트는 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 노출은 IntersectionObserver 콜백 뒤라 비동기이므로 `expect.poll` 로 기다리고, 「늘지 않는다」·「없다」 는 동작 뒤 1초 기다린 다음 센다. 페이지를 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 이동을 넘어 모은 목록을 본다(3~6차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막고 그 수를 센다. 이번 에픽 이벤트의 params 는 통째로 견준다(`toEqual`). 이벤트 목록 전체를 통째로 견주지 않고 이름별 개수와 params 만 본다(ADR-0007 6절 「응답 타입 변경」).
> - 「개인 값이 없다」 는 이번 에픽 이벤트 셋(`midmonth_door_view`·`midmonth_door_click`·`pricing_view`)의 params 를 `JSON.stringify` 로 이은 문자열에 `90000`·`90,000`·`20000`·`30000`·`40000`·`1000`·`1100`·`1150`·`1200`·`101`·`102`·`201` 이 들어 있지 않은 것으로 본다.
> - 사전 등록은 Firestore 에뮬레이터를 쓰는 빌드(`NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST`)에서 본다(2차 그대로).
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(입구, 창 머리 문구, 이벤트, 세션 표지, 파생 사전 등록 이벤트)을 단언하거나 기다리지 않는다. 도우미가 기다리는 요소는 입력 Key 와 2차 결과 Key(`i2.01.result_amount`)뿐이다.
> - 이번 증분에는 새 저장·서버·외부 연동이 없어 운영 배포 뒤에만 보이는 것이 없다. 모든 TC 가 자동이다.

## 2. 테스트 계획 2절 테스트 케이스

> ### TC-multi-unit-utility-splitter-i7-001 호실 목록 아래 입구가 늘 보이고 누르면 달 중간 머리 문구의 구독 안내 창이 뜨며 닫아도 호실·금액이 그대로다
> verifies: AC-multi-unit-utility-splitter-i7-001; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 새 컨텍스트(뷰포트 390×844)의 `/` 에 「공과금 정산」 글이 보인다(release.json 스모크 문구). `i7.01.midmonth_door` 가 1개이고 `button` 이다. 입구가 보이도록 스크롤하면 입구가 보이고(`toBeVisible`) 글 전체(공백 접음)가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」, 접근 이름이 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이며 입구 위쪽(`boundingBox().y`)이 `i2.01.unit_add` 아래쪽보다 크다(호실 목록 아래). 입구를 누르면 `i2.01.limit_dialog` 가 하나 보이고 role 이 dialog, `aria-modal="true"` 이며 `aria-labelledby` 가 `i7.01.midmonth_title` 노드 id, `aria-describedby` 가 `i7.01.midmonth_desc` 노드 id 를 가리킨다. `i7.01.midmonth_title` 글이 「달 중간 입주·퇴실 날짜 반영은 구독 기능입니다」, `i7.01.midmonth_desc` 글이 「달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.」 이고 `i2.01.limit_price_monthly`·`i2.01.limit_price_yearly` 에 「4,900원」·「39,000원」, `i2.01.limit_start_monthly`·`i2.01.limit_start_yearly` 가 하나씩 있다. 창 안 글 전체에 「5번째 호실부터는 구독으로 계산합니다」 가 없고 창 안 `input[type=date]` 가 0개다. `i2.01.limit_close` 를 누르면 `i2.01.limit_dialog`·`i7.01.midmonth_title` 이 DOM 에 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i7.01.midmonth_door` 다. 이어서 정산 기준 입력을 넣고 계산하면 `i2.01.unit_row` 가 3개이고 호실 이름이 101·102·201, `i2.01.result_amount` 가 차례로 「20,000원」「30,000원」「40,000원」 이며, 입구가 보이도록 스크롤하면 `i7.01.midmonth_door` 가 1개 보이고 그 위쪽이 마지막 `i2.01.result_amount` 아래쪽보다 크다. 입구를 다시 눌러 열고 닫아도 `i2.01.unit_row` 3개와 금액 셋이 그대로다(Playwright). 근거: AC-multi-unit-utility-splitter-i7-001, UX-multi-unit-utility-splitter-i7-01 1절·3절·4절, UXDR-0007 2절, ADR-0007 2절 「자리」·「창」·6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i7-002 다음 달 정산 시작 뒤에도 입구가 있고 키보드로 열어 ESC 로 닫으면 포커스가 입구에 있으며 월 구독 시작에서 사전 등록까지 간다
> verifies: AC-multi-unit-utility-splitter-i7-002; oracle: integration
>
> - 전제·동작·관측: 에뮬레이터 빌드의 새 컨텍스트에서 정산 기준 입력을 계산한 뒤 그 페이지를 닫고 같은 컨텍스트의 새 페이지로 `/` 를 열어 `i2.01.next_month` 를 누른다. `i2.01.unit_prev` 값이 차례로 1100·1150·1200 이고, 입구가 보이도록 스크롤하면 `i7.01.midmonth_door` 가 1개 보이며 글 전체가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다. 같은 화면의 `i6.01.history_door` 도 1개이고 두 요소는 서로 다른 노드다. `keyboard.press('Tab')` 으로 넘겨 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i7.01.midmonth_door` 가 될 때까지 간 뒤(30번 안) `Enter` 를 누르면 `i2.01.limit_dialog` 가 보이고 `i7.01.midmonth_title`·`i7.01.midmonth_desc` 가 TC-001 과 같은 글이며 `i2.01.limit_price_monthly`·`limit_price_yearly`·`limit_start_monthly`·`limit_start_yearly` 가 있고 창 안에 「5번째 호실부터는 구독으로 계산합니다」 와 `input[type=date]` 가 없다. `Escape` 를 누르면 `i2.01.limit_dialog` 가 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i7.01.midmonth_door` 이며 `i2.01.unit_prev` 가 1100·1150·1200 그대로다. 입구에 포커스를 둔 채 `Space` 를 눌러도 창이 열린다. 그 창에서 `i2.01.limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `i2.03.plan_selected` 가 월 구독 줄에 하나 있으며 `i2.03.coming_soon`·`i2.03.prereg_email` 이 보인다. `i2.03.prereg_email` 에 `midmonth-door@example.com` 을 넣고 `i2.03.prereg_submit` 을 누르면 `i2.03.prereg_done` 이 보이고 2차 등록 완료 문장이다(Playwright). 근거: AC-multi-unit-utility-splitter-i7-002, UX-multi-unit-utility-splitter-i7-01 1절·2절 nextmonth·5절, UX-multi-unit-utility-splitter-i2-03 1절, UXDR-0007 2절, ADR-0007 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i7-003 동의한 브라우저에서 입구 노출은 방문당 한 번, 누르면 midmonth_door_click 과 pricing_view(midmonth)를 한 번씩 개인 값 없이 낸다
> verifies: AC-multi-unit-utility-splitter-i7-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i7-01, EVT-multi-unit-utility-splitter-i7-02
>
> - 전제·동작·관측: 새 컨텍스트의 `/` 에서 `[data-sdlc-consent=accept]` 를 누른 뒤 페이지를 다시 연다(동의해 둔 브라우저). 입구가 보이도록 스크롤하면 `midmonth_door_view` 가 하나 들어오고 params 가 `{}` 다(`toEqual`). 맨 위로 스크롤했다가 다시 입구가 보이도록 스크롤해도 하나 그대로다. 정산 기준 입력을 넣어 계산하고 `i2.01.unit_add` 를 눌러 호실을 하나 더 추가한 뒤 입구가 보이도록 스크롤하고 1초 기다려도 하나 그대로다. `i7.01.midmonth_door` 를 누르면 `midmonth_door_click` 이 하나이고 params 가 `{}`, `pricing_view` 가 하나이고 params 가 `{ source: 'midmonth' }` 이며 `unit_limit_hit` 는 0개, `subscribe_intent_click` 도 0개, 5차 표지가 없는 컨텍스트라 `next_month_pricing_view` 도 0개다. 세 이벤트 params 를 이은 문자열에 1절의 개인 값이 없다. 이때 `sessionStorage['muus.midmonth_door_click.v1']` 이 ISO 시각이다. `i2.01.limit_close` 로 닫고 입구를 한 번 더 누르면 `midmonth_door_click`·`pricing_view{source:'midmonth'}` 가 둘씩이고 `midmonth_door_view` 는 하나 그대로다(누를 때마다, ADR-0007 2절). 같은 컨텍스트에서 페이지를 새로 고쳐 입구가 보이도록 스크롤하면 새 방문이라 그 페이지의 `midmonth_door_view` 가 하나다(UX-i7-01 5절)(Playwright). 근거: AC-multi-unit-utility-splitter-i7-003, EVT-multi-unit-utility-splitter-i7-01·02, MET-multi-unit-utility-splitter-i7-01 분자·분모, criteria.json MET-01·표본·조기 중단 지표, ADR-0007 2절 「노출」·「누름」.
>
> ### TC-multi-unit-utility-splitter-i7-004 같은 방문에서 동의하면 이미 보인 입구의 노출만 그때 한 번 나고 동의 전 누름은 따라잡지 않는다
> verifies: AC-multi-unit-utility-splitter-i7-004; oracle: integration; observes: EVT-multi-unit-utility-splitter-i7-01, EVT-multi-unit-utility-splitter-i7-02
>
> - 전제·동작·관측: 저장소를 비운 새 컨텍스트의 `/` 에서 `i2.01.consent_accept` 가 보인다. 입구가 보이도록 스크롤하고 1초 기다리면 `window.dataLayer` 에 `midmonth_door_view` 가 없다(`dataLayer` 가 없어도 된다). 동의하지 않은 채 `i7.01.midmonth_door` 를 눌러 `i2.01.limit_dialog` 가 보이면 `i2.01.limit_close` 로 닫는다. 이때 `midmonth_door_click`·`pricing_view` 가 없고 `sessionStorage['muus.midmonth_door_click.v1']` 이 없다. 입구가 보이는 채로 `i2.01.consent_accept` 를 누르면 `midmonth_door_view` 가 하나 들어오고 params 가 `{}` 이며 1초 기다려도 `midmonth_door_click`·`pricing_view` 는 0개다. 입구를 다시 누르면 `midmonth_door_click` 이 하나이고 params 가 `{}`, `pricing_view` 가 하나이고 params 가 `{ source: 'midmonth' }` 이며 `midmonth_door_view` 는 하나 그대로다. 세 이벤트 params 를 이은 문자열에 1절의 개인 값이 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i7-004, spec N절 「동의 따라잡기」, EVT-multi-unit-utility-splitter-i7-01·02, analytics-spec 2절, ADR-0007 2절 「노출(동의)」.
>
> ### TC-multi-unit-utility-splitter-i7-005 동의를 거절한 브라우저에서는 입구와 창이 똑같이 보이지만 입구 이벤트가 하나도 없다
> verifies: AC-multi-unit-utility-splitter-i7-005; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 새 컨텍스트의 `/` 에서 `i2.01.consent_reject` 를 누르고 입구가 보이도록 스크롤한다. `i7.01.midmonth_door` 가 1개 보이고 글 전체가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다. 입구를 누르면 `i2.01.limit_dialog` 가 보이고 `i7.01.midmonth_title`·`i7.01.midmonth_desc`·가격 두 줄·구독 시작 둘이 TC-001 과 같은 글이며 창 안에 「5번째 호실부터는 구독으로 계산합니다」 와 `input[type=date]` 가 없다. `i2.01.limit_close` 를 누르면 `i2.01.limit_dialog` 가 0개이고 포커스가 입구에 있다. 1초 기다린 뒤 `window.dataLayer` 에 `midmonth_door_view`·`midmonth_door_click`·`pricing_view` 가 하나도 없고(`dataLayer` 가 없어도 된다) `sessionStorage['muus.midmonth_door_click.v1']` 이 없으며 `googletagmanager.com` 요청이 0건이다. 페이지를 새로 고쳐 같은 순서를 한 번 더 해도 같다(Playwright). 근거: AC-multi-unit-utility-splitter-i7-005, REQ-multi-unit-utility-splitter-i7-002, analytics-spec 2절, UX-multi-unit-utility-splitter-i7-01 2절 empty.
>
> ### TC-multi-unit-utility-splitter-i7-006 입구를 누른 뒤 30분 안에 같은 탭에서 사전 등록하면 preregister_submit 과 midmonth_preregister_submit 이 같은 plan 으로 함께 난다
> verifies: AC-multi-unit-utility-splitter-i7-002; oracle: integration; observes: EVT-multi-unit-utility-splitter-i7-03, EVT-multi-unit-utility-splitter-i7-04
>
> - 전제·동작·관측: 에뮬레이터 빌드의 새 컨텍스트에서 `[data-sdlc-consent=accept]` 를 누르고 `i7.01.midmonth_door` 를 눌러 `i2.01.limit_start_monthly` 로 `/pricing?plan=monthly` 에 간다. `i2.03.prereg_email` 에 `midmonth-door@example.com` 을 넣고 `i2.03.prereg_submit` 을 눌러 `i2.03.prereg_done` 이 보이면 `preregister_submit` 이 하나이고 params 가 `{ plan: 'monthly' }`, `midmonth_preregister_submit` 이 하나이고 params 가 `{ plan: 'monthly' }` 이며 `history_preregister_submit` 은 0개다. 두 이벤트 params 를 이은 문자열에 넣은 이메일 문자열이 없다. 이 가격 화면 방문의 `pricing_view` 는 `{ source: 'page' }` 로 하나 더해지고 `{ source: 'midmonth' }` 는 입구를 누른 때의 하나 그대로다(ADR-0007 2절). 입구를 누르지 않은 새 컨텍스트에서 동의 뒤 `/pricing` 을 바로 열어 같은 사전 등록을 하면 `preregister_submit{ plan: 'none' }` 만 나고 `midmonth_preregister_submit` 은 0개다. `addInitScript` 로 `sessionStorage['muus.midmonth_door_click.v1']` 에 31분 전 시각을 넣은 새 컨텍스트에서 동의 뒤 `/pricing` 을 열어 사전 등록하면 `midmonth_preregister_submit` 이 0개이고, 29분 전 시각이면 `{ plan: 'none' }` 으로 하나다. 동의를 거절한 컨텍스트에서 입구 → 월 구독 시작 → 사전 등록을 하면 `i2.03.prereg_done` 은 보이고 두 이벤트 모두 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i7-03·04, MET-multi-unit-utility-splitter-i7-02 분자·분모, criteria.json MET-02, ADR-0007 2절 「MET-02 파생」·6절 `pricing-view.tsx`.
>
> ### TC-multi-unit-utility-splitter-i7-007 노출 추적 객체는 보임과 같은 탭 동의가 처음 함께 성립할 때 한 번만 보내고 클릭 함수는 동의 granted 일 때만 보내며 세션 표지는 30분 안에만 true 다
> verifies: AC-multi-unit-utility-splitter-i7-003, AC-multi-unit-utility-splitter-i7-004, AC-multi-unit-utility-splitter-i7-005; oracle: integration
>
> - 전제·동작·관측: 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운 jsdom 이다. (가) 동의를 정하지 않은 채 `t = createMidmonthViewTracker()` 에 `t.markVisible()` 을 부르면 `event` 항목이 없고 `t.sent` 가 false 다. `setConsent('granted')` 뒤 `t.onConsentGranted()` 를 부르면 `['event', 'midmonth_door_view', {}]` 꼴 항목이 하나 더해지고 `t.sent` 가 true 다. 이어 `t.markVisible()`·`t.onConsentGranted()` 를 한 번씩 더 불러도 하나 그대로다. (나) `setConsent('granted')` 뒤 새 객체에 `onConsentGranted()` 를 먼저 부르면 항목이 없고, 그다음 `markVisible()` 에 하나, `markVisible()` 한 번 더에도 하나 그대로다. (다) `setConsent('denied')` 뒤 새 객체에 `markVisible()` 을 두 번 부르면 항목이 없고 `sent` 가 false 다. (라) granted 에서 객체 둘을 만들어 각각 `markVisible()` 을 부르면 `midmonth_door_view` 가 둘이다(방문마다 하나). (마) 동의 미정과 denied 에서 `trackMidmonthDoorClick(now)` 를 부르면 `event` 항목이 없고 `sessionStorage['muus.midmonth_door_click.v1']` 이 없으며 `hasRecentMidmonthDoorClick(now)` 가 false 다. granted 에서 부르면 `midmonth_door_click{}` 과 `pricing_view{ source: 'midmonth' }` 이 하나씩 더해지고 `unit_limit_hit`·`next_month_pricing_view` 는 더해지지 않으며 세션 표지가 `now.toISOString()` 이다. `localStorage['muus.next_month_started.v1']` 에 ISO 시각을 넣고 다시 부르면 `next_month_pricing_view{ source: 'midmonth' }` 가 하나 더해진다. (바) `hasRecentMidmonthDoorClick(now + 29분)` 이 true, `hasRecentMidmonthDoorClick(now + 31분)` 이 false 이고 부른 뒤에도 표지가 남는다. 표지에 `'not a date'` 를 넣으면 false 다. `MIDMONTH_CLICK_SESSION_KEY` 는 `'muus.midmonth_door_click.v1'`, `MIDMONTH_CLICK_SESSION_TTL_MS` 는 1800000 이다(vitest). 근거: AC-multi-unit-utility-splitter-i7-003·004·005, ADR-0007 2절·6절 `apps/web/lib/analytics.ts`·관측 방법 「단위 시험」.

## 3. 테스트 계획 3·4·5절

> ## 3. 비기능 검증
>
> spec 에 NFR 이 없다. analytics-spec 의 지표 이벤트(EVT)와 criteria.json 이 쓰는 이벤트가 실제로 나는지는 2절의 TC-003·004·006 이 `observes` 로 보고, 그 TC 는 이벤트를 일으키는 화면 동작의 AC 를 `verifies` 로 함께 가리킨다.
>
> ## 4. 실행 환경
>
> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0007 7절 CIC-0028). 둘 다 CIC-0026 단위 시험에서 경로로 빠지고 CIC-0028(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0007 7절 CIC-0028 명령 그대로. Firestore 에뮬레이터 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트·동의 TC(003·004·005·006)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다.
> - 브라우저: Playwright Chromium, 뷰포트 390×844. 보임 판정(IntersectionObserver)은 실제 Chromium 에서만 돈다. 정적 서버는 확장자 없는 `/pricing` 을 `.html` 로 연다(6차 `playwright.config.ts` 그대로, `workers: 1`).
> - vitest 인수 시험은 jsdom 환경이고 시각은 인자(`now`)로 넘겨 고정한다. `track` 이 `dataLayer` 에 쌓도록 측정 ID 는 1~6차 vitest 인수 시험과 같은 방식으로 둔다. 시험마다 `localStorage`·`sessionStorage`·`window.dataLayer` 를 비운다.
> - 도구 판: Node·firebase·firebase-tools 판과 Java 21(`.tool-versions` `java zulu-21.54.109`)은 6차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
>
> ## 5. 회귀 보존
>
> - 1차 TC-multi-unit-utility-splitter-001~020, 2차 TC-multi-unit-utility-splitter-i2-001~016, 3차 TC-multi-unit-utility-splitter-i3-001~014, 4차 TC-multi-unit-utility-splitter-i4-001~014, 5차 TC-multi-unit-utility-splitter-i5-001~013, 6차 TC-multi-unit-utility-splitter-i6-001~008 인수 시험은 그대로 green 이어야 한다. `SettlementInput`·`splitBill`·정산 파일 꼴은 바뀌지 않는다(ADR-0007 6절 「응답 타입 변경」).
> - 특히 깨지기 쉬운 자리:
>   - 구독 안내 창: `SubscribeDialog` 에 변형 `midmonth` 이 더해진다. 2차 한도 창(`unit_limit_hit`·`pricing_view{source:'dialog'}`, 한도 머리 문구, 닫은 뒤 포커스 복귀)과 6차 이력 창(머리 문구, `pricing_view{source:'history'}`)은 그대로여야 한다. 6차 발견대로 열 때만 그리는 구조에서 2차 한도 창 e2e 가 green 인지 이번 CIC-0028 결과로 함께 본다.
>   - `dataLayer` 목록 통째 비교: 동의한 1~6차 시험이 정산 입력 화면에서 입구를 보면 `midmonth_door_view` 를 하나 더 만난다(390×844 첫 방문은 입구가 첫 화면 안일 수 있다). 그런 시험은 이름으로 거른 단언으로 바꾸는 일을 그 시험을 고치는 task 범위에 둔다(ADR-0007 6절, S4a 확인 요청은 N절).
>   - Tab 순서: 입구가 「호실 추가」 와 하단 바 사이에 들어온다. 「호실 추가」 다음 Tab 횟수를 세어 하단 바·6차 이력 입구에 닿는 1~6차 시험은 한 번 더 지나야 한다. 6차 TC-i6-002 는 Key 로 찾을 때까지 넘기므로(30번 안) 그대로 통과해야 한다.
>   - 본문 길이: 입구(최소 64px)가 본문 끝에 늘 붙는다. 2·5·6차 시험이 마지막 호실 줄·참고 금액 문장의 보임이나 하단 바 여백을 보면 그대로 통과해야 한다.
>   - 가격 화면: 파생 `midmonth_preregister_submit` 이 더해진다. 입구를 누르지 않은 2·3·6차 사전 등록 시험에는 나지 않아야 하고 `moveout_preregister_submit`·`history_preregister_submit` 규칙은 그대로다.

## 4. 테스트 계획 N절 해당 줄

> - `baseline: green` 없음: 입구·창 머리 문구·새 이벤트·세션 표지·파생 이벤트가 모두 새 동작이라 구현 전에는 red 다. TC-005 의 「이벤트 없음」 단언은 지금도 맞지만 같은 TC 의 입구·창 머리 문구 단언과 함께 red 다. TC-007 은 새 심볼이라 red 다.
> - 노출 시점: 「화면에 처음 보인 순간」 은 입구 높이의 절반 이상이 뷰포트에 처음 든 순간이다(UXDR-0007, ADR-0007 2절). Playwright TC 는 spec 대로 입구가 보이도록 스크롤한 뒤만 단언하고, 스크롤 전 입구가 첫 화면 밖이라 노출이 없다는 단언은 두지 않는다(입구 위치가 뷰포트·본문 길이에 달려 흔들린다). 보임과 동의의 순서 갈래는 TC-007 이 상태 객체로 본다. 하단 바·동의 띠와 겹쳐도 보인 것으로 치므로 TC-004 의 동의 순간에 입구는 보인 상태다.
> - TC-003 의 「누를 때마다」 와 새로 고침 뒤 다시 한 번, TC-007 의 `next_month_pricing_view{source:'midmonth'}` 는 ADR-0007 2절 결정을 본다. AC 는 「한 번씩」 만 고정하므로 단언은 첫 누름 뒤 하나, 둘째 누름 뒤 둘로 둔다.
> - 다른 탭 동의 때 노출을 따라잡지 않는 것(spec N절, ADR-0007 2절)은 AC 밖이라 TC 를 두지 않았다.

## 5. ADR-0007 6절 관측 방법

- 원본: Product `decisions/adr/0007-midmonth-door-intent.md` (git_blob `88e0c2d6e7746396372712530ee76064bd9617a4`)

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 입구와 창: `/` 에서 `i7.01.midmonth_door` 1개, `scrollIntoViewIfNeeded` 뒤 보이고 글자에 「달 중간 입주·퇴실 날짜 반영」·「구독·출시 예정」. 누르면 `i2.01.limit_dialog` 가 보이고 `i7.01.midmonth_title`·`i7.01.midmonth_desc` 글자, `i2.01.limit_price_monthly`·`limit_price_yearly`(월 4,900원·연 39,000원), `i2.01.limit_start_monthly`·`limit_start_yearly`. 창 안에 「5번째 호실부터는 구독으로 계산합니다」 와 `input[type=date]` 가 없다. `i2.01.limit_close` 뒤 `i2.01.limit_dialog` 0개. 계산 뒤 `i2.01.unit_row` 3개, `i2.01.result_amount` 20,000원·30,000원·40,000원, 입구 1개.
> - 다음 달·키보드: 계산 뒤 같은 context 의 새 페이지로 `/` 를 열어 `i2.01.next_month` 를 누르면 `i2.01.unit_prev` 1100·1150·1200 과 `i7.01.midmonth_door` 1개(6차 `i6.01.history_door` 와 따로). Tab 으로 입구에 포커스해 Enter → `i7.01.midmonth_title` 이 보이고, Escape → 창 0개이고 `document.activeElement` 의 `data-ux-key` 가 `ux.multi_unit_utility_splitter_i7.01.midmonth_door`. 다시 열어 `i2.01.limit_start_monthly` → `/pricing?plan=monthly` 에서 2차 Key(`i2.03.plan_selected`·`i2.03.coming_soon`·`i2.03.prereg_email`·`i2.03.prereg_submit`·`i2.03.prereg_done`).
> - 이벤트: 동의 뒤 `window.dataLayer` 의 `['event', name, params]` 항목(ADR-0001 6절). 입구를 보이게 스크롤한 뒤 `midmonth_door_view` 1개, 계산·`i2.01.unit_add` 뒤에도 1개. 클릭 뒤 `midmonth_door_click`·`pricing_view{source:'midmonth'}` 각 1개, `unit_limit_hit` 0개. 매개변수 값을 문자열로 이어 90000·20000·1100·「101」 같은 값이 없다. 동의 전에는 gtag 가 실리지 않아 `dataLayer` 에 이벤트 항목이 없다. 같은 방문 동의(`i2.01.consent_accept`) 뒤 `midmonth_door_view` 1개, `midmonth_door_click` 0개. 거절(`i2.01.consent_reject`) 브라우저는 세 이벤트 0개.
> - 단위 시험: `createMidmonthViewTracker` 를 동의 값(granted·denied·미정)과 순서(보임→동의, 동의→보임, 보임 두 번, 동의 두 번)별로 부른 뒤 `dataLayer` 의 `midmonth_door_view` 개수. `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 을 동의 값과 시각별로 부른 뒤 `dataLayer` 와 `sessionStorage`.

## 6. 계획 세션이 지금 코드에서 본 것(시험 작성에 필요한 사실)

- vitest 에서 `track` 은 `process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID` 가 있고 동의 granted 일 때만 `window.gtag` 로 `dataLayer` 에 쓴다(`apps/web/lib/analytics.ts` 의 `canTrack`). TC-007 처럼 `dataLayer` 항목을 보는 vitest 시험은 6차 `test/acceptance/i6-history-door.test.ts` 와 같이 시험 안에서 `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')` 로 측정 ID 를 준다. `gtag` 는 `arguments` 객체를 `push` 하므로 항목을 `Array.from` 으로 펴서 견준다. `setConsent('granted')` 는 `loadGtag()` 를 먼저 부르고 `this_tab` 동의 구독자를 부른다.
- Playwright `webServer` 는 6차 그대로 `npm run build:acceptance`(에뮬레이터 주소와 `G-TEST000000`)로 띄운다. 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams`·`acceptConsent`·`readDataLayer`·`clickVisible`·`fillVisible`·`byKey`·`K`(2차 Key)·`K5`·`K6`·`openNextMonth`·`enterBaseInput`·`computeBaseInput`·`closeAndOpenNextMonth`·`subscribeDialog`·`activeUxKey`·`EVENT_SETTLE_MS` 가 `apps/web/e2e/support/app.ts` 에 있다. 6차 시험 `e2e/acceptance/i6-history-door.spec.ts` 에 Key 로 찾을 때까지 Tab 을 넘기는 지역 함수 `tabUntil` 이 있다(공용 도우미로 옮길지는 이 task 가 정한다).
- 쿠키 동의 띠는 `/`(정산 입력)·퇴실 페이지와 6차 TASK-2 뒤 `/pricing` 에도 있다. TC-006 의 「동의 뒤 `/pricing` 을 바로 열어」 는 `/` 의 띠에서 동의해도 되고 `/pricing` 의 띠에서 동의해도 된다.
- 구독 안내 창은 `apps/web/components/subscribe-dialog.tsx` 의 네이티브 `<dialog>`(`showModal()`)이고 `aria-modal="true"` 를 단다. 6차 도우미 `subscribeDialog(page)` 가 `getByRole("dialog").and(byKey(page, K.limitDialog))` 로 찾는다. 창은 열 때만 그려져 닫으면 DOM 에서 빠진다.
- 계획 세션이 테스트 계획 5절·N절 확인 요청(「`dataLayer` 목록을 통째로 견주는 1~6차 시험」)을 찾아봤다. `apps/web/e2e/acceptance/` 의 이벤트 단언은 모두 `eventParams(tracker, name)` 로 이름별로 거른다. 통째로 세는 곳은 `i2-settlement.spec.ts` 199·209행 `tracker.entries` 0개 둘뿐이고 둘 다 동의하지 않았거나 거절한 컨텍스트라 `midmonth_door_view` 가 나지 않는다. 고칠 곳이 없으면 1~6차 파일을 건드리지 않는다.
- 1~6차 Playwright 시험에 Tab 횟수를 세어 하단 바에 닿는 곳은 없다(`press("Tab")` 은 `i4-moveout.spec.ts` 145행 입력 칸 떠나기, `i6-history-door.spec.ts` 의 `tabUntil`·창 안 열 번뿐이다).
