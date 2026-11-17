# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

- 원본: Product `epics/multi-unit-utility-splitter-i2/test-plan.md` (git_blob `4dfac0f7c46c34127036971c42edfff661e2308c`)
- 원본: Product `decisions/adr/0002-settlement-file-json.md` (git_blob `16e57263fda73575b02850c04d540c2c91101908`) 6절 「관측 방법」
- 화면 문구·Key 표: `../brief.md` 4.1~4.3절(승인 blob 이 같은 화면 명세 사본). 시그니처 전문: `TASK-0a.md` 2절.

## 1. 테스트 계획 1절 범위와 전략

> - 「기준 입력」 은 spec 2절 그대로다: `bill_month` 2026-11, `utility_electric`, `bill_total` 90000, 호실 셋 이름 「101호」「102호」「201호」, 지난달 1000·1000·1000, 이번 달 1100·1150·1200, `method_proportional`. 결과 금액 20,000원·30,000원·40,000원, 비율 22.2%·33.3%·44.4%, 호실 사용량 합 450 은 계산 결과로 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 순수 함수(`parseSettlementFile`·`serializeSettlement`·`settlementFileName`·`isEmptyInput`·`readSettlementFile`·`buildNoticeText`·`parsePlan`·`isValidEmail`·`submitPreregistration`)는 vitest 인수 시험(`apps/web/test/acceptance/`)으로 본다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 요소를 찾는다. 되풀이 요소(`01.unit_row`·`01.result_amount`·`02.notice_card` 등)는 목록 순서로 찾는다. 보이는 문구는 화면 명세 3절 문구와 그대로 견준다. Key 는 모두 이번 에픽 앞머리 `ux.multi_unit_utility_splitter_i2.` 다. 아래 본문에서는 `01.file_export` 처럼 화면 번호부터 줄여 적는다.
> - 관측 방법은 ADR-0002 6절 「관측 방법」 을 따른다: 내보내기는 `download` 이벤트의 `suggestedFilename()` 과 내용, 불러오기는 `filechooser` 의 `setFiles`, 복사는 클립보드 권한과 `navigator.clipboard.readText()`, 복사 실패는 `addInitScript` 로 `navigator.clipboard.writeText` 를 reject 하게 바꾼 컨텍스트, 인쇄는 `window.print` 기록 함수와 `page.emulateMedia({ media: 'print' })`·Chromium `page.pdf({ format: 'A4' })` 쪽 수, 사전 등록은 에뮬레이터 `preregistrations` 문서와 `context.setOffline`.
> - 지표 이벤트는 쿠키 동의 띠의 수락(`[data-sdlc-consent=accept]`) 뒤 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 화면을 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 페이지 이동을 넘어 모은 목록을 본다. 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막는다.
> - 결과 객체는 새 타입(`ParseSettlementResult`)만 통째로 견주고(`toEqual`) `SplitResult` 류는 필요한 칸만 본다(`toMatchObject`, ADR-0002 6절 「응답 타입 변경」).
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(안내문 본문, 파일 형식)을 단언하지 않는다.
> - 운영 배포가 있어야 보이는 사전 등록 실제 저장 하나만 device_manual(post_deploy)로 둔다. 나머지는 모두 자동이다.

페이지 이동을 넘어 이벤트를 모으는 일은 1차 도우미 `trackAnalytics`(시험 쪽에 기록을 쌓는 `exposeBinding`)가 이미 한다. 같은 효과라 그것을 써도 된다.

## 2. TC 원문(테스트 계획 2·3절)

### TC-multi-unit-utility-splitter-i2-001 기준 입력의 101호 문자 복사가 근거 문구 전체를 클립보드에 쓰고 복사 완료를 보인다
verifies: AC-multi-unit-utility-splitter-i2-001; oracle: integration

> - 전제·동작·관측: 저장소가 빈 상태로 `/` 를 열면 화면 제목 「공과금 정산」 이 보인다(release.json 스모크 문구). 기준 입력을 넣고 `01.notice_open` 을 누르면 `/notice` 에 `02.notice_card` 가 세 개다. `clipboard-read`·`clipboard-write` 권한을 준 Chromium 에서 첫 카드의 `02.notice_copy` 를 누르면 `navigator.clipboard.readText()` 값의 줄에 「101호 전기 요금 안내」「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 모두 있고, 첫 카드의 `02.notice_copied` 가 「복사했습니다」 이며 `02.notice_copy_error`·`02.copy_fallback` 은 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-002 buildNoticeText 가 정산 월과 근거 항목을 본문 틀 줄대로 낸다
verifies: AC-multi-unit-utility-splitter-i2-001; oracle: integration

> - 전제·동작·관측: 기준 입력을 `splitBill` 에 넣은 결과로 `buildNoticeText(input, result, 0)` 을 부르면 `'\n'` 으로 나눈 줄이 「101호 전기 요금 안내」「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「배분 방식 사용량 비례」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 순서이고 마지막 줄이 `REFERENCE_NOTE` 와 같으며, 「공용분」·「원 단위 아래를 버려」 줄이 없고 「2026년 11월」 이 들지 않는다. `unitIndex` 2 이면 첫 줄이 「201호 전기 요금 안내」, 부담액 줄이 「부담액 40,000원」 이다(vitest).

### TC-multi-unit-utility-splitter-i2-003 PDF 인쇄가 인쇄 미리보기를 한 번 열고 호실마다 한 쪽씩 세 쪽이 된다
verifies: AC-multi-unit-utility-splitter-i2-002; oracle: integration

> - 전제·동작·관측: `addInitScript` 로 `window.print` 를 불린 횟수를 세는 함수로 바꾼 뒤 기준 입력으로 `/notice` 를 열어 `02.notice_print` 를 누르면 `window.print` 가 정확히 한 번 불린다. `page.emulateMedia({ media: 'print' })` 뒤 보이는 `02.notice_card` 가 세 개이고 `02.notice_back`·`02.notice_print`·`02.notice_copy` 는 보이지 않는다. 같은 화면의 `page.pdf({ format: 'A4' })` 는 세 쪽이고 쪽 n(1~3)의 글에 n번째 호실의 「<호실 이름> 전기 요금 안내」·「정산 월 2026-11」·지난달·이번 달 눈금·「사용량 <n>」·「배분 비율 <비율>%」·「부담액 <금액>원」(101호 20,000원, 102호 30,000원, 201호 40,000원)과 「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 들고 「문자 복사」·「PDF 인쇄」 글은 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-004 클립보드 쓰기가 거절되면 실패 문구와 본문 전체 글 칸이 보이고 복사 완료는 없다
verifies: AC-multi-unit-utility-splitter-i2-003; oracle: integration

> - 전제·동작·관측: `addInitScript` 로 `navigator.clipboard.writeText` 가 늘 reject 하는 컨텍스트에서 기준 입력으로 `/notice` 를 열고 첫 카드의 `02.notice_copy` 를 누르면 그 카드의 `02.notice_copy_error` 가 「복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.」 이고 role 이 alert 다. 그 카드의 `02.copy_fallback` 은 `readonly` 인 글 칸이고 값이 TC-002 의 `buildNoticeText(input, result, 0)` 줄과 같은 줄들(「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 포함)이며, 포커스가 그 칸에 있고 선택 범위가 글 전체(`selectionStart` 0, `selectionEnd` 값 길이)다. `02.notice_copied` 는 어느 카드에도 없고 다른 카드에는 `02.copy_fallback` 이 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-005 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 닫은 뒤 호실은 4개다
verifies: AC-multi-unit-utility-splitter-i2-004; oracle: integration

> - 전제·동작·관측: `/` 에서 `01.unit_add` 로 호실 줄을 4개로 늘린 뒤 한 번 더 누르면 `01.unit_row` 는 4개 그대로이고 `01.limit_dialog`(role=dialog)에 「5번째 호실부터는 구독으로 계산합니다」 가 보이며 `01.limit_price_monthly` 가 「월 4,900원」, `01.limit_price_yearly` 가 「연 39,000원」, `01.limit_start_monthly` 가 「월 구독 시작」, `01.limit_start_yearly` 가 「연 구독 시작」 이다. `01.limit_close` 로 닫으면 창이 없고 `01.unit_row` 가 4개이며 포커스가 `01.unit_add` 에 있다. 다시 열어 ESC 로 닫아도 `01.unit_row` 가 4개다(Playwright).

### TC-multi-unit-utility-splitter-i2-006 월 구독 시작에서 가격 화면으로 가 고른 요금제를 보이고 형식 검사 뒤 사전 등록을 저장한다
verifies: AC-multi-unit-utility-splitter-i2-005; oracle: integration

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 TC-005 처럼 한도 창을 열고 `01.limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `03.plan_selected` 가 하나, 글이 「고른 요금제」 이며 `aria-current="true"` 인 줄 안에 `03.plan_selected` 와 「월 4,900원」 인 `03.plan_monthly` 가 함께 있다. `03.coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」 이고 `03.prereg_email` 이 보인다. `abc@` 를 넣고 `03.prereg_submit` 을 누르면 `03.prereg_error` 가 「이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.」 이고 포커스가 `03.prereg_email` 에 있으며 `03.prereg_done` 이 없고 에뮬레이터 `preregistrations` 문서가 0개다. `owner@example.com` 으로 고쳐 제출하면 `03.prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 에뮬레이터에 `{ email: 'owner@example.com', plan: 'monthly' }` 문서가 하나 생긴다. `/pricing` 과 `/pricing?plan=free` 를 바로 열면 `03.plan_selected` 가 없다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-007 이메일 형식·요금제 해석·연결 없음 결과를 함수가 돌려준다
verifies: AC-multi-unit-utility-splitter-i2-005, AC-multi-unit-utility-splitter-i2-006; oracle: integration

> - 전제·동작·관측: `isValidEmail('abc@')` 는 false, `isValidEmail('owner@example.com')` 은 true 다. `parsePlan('monthly')` 는 'monthly', `parsePlan('yearly')` 는 'yearly', `parsePlan(null)`·`parsePlan('free')` 는 null 이고 `pricingHref('monthly')` 는 '/pricing?plan=monthly' 다. 에뮬레이터에 붙여 `submitPreregistration('abc@', 'monthly')` 는 `{ ok: false, reason: 'invalid_email' }`, `navigator.onLine` 을 false 로 둔 채 `submitPreregistration('owner@example.com', 'monthly')` 는 `{ ok: false, reason: 'offline' }` 이고 두 경우 모두 문서가 생기지 않는다. 온라인으로 `submitPreregistration('owner@example.com', null)` 은 `{ ok: true }` 이고 `{ email: 'owner@example.com', plan: null }` 문서가 하나 생긴다(vitest, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-008 연결이 끊긴 채 제출하면 저장 실패 문구와 적은 이메일이 남고 연결을 되살려 다시 내면 등록된다
verifies: AC-multi-unit-utility-splitter-i2-006; oracle: integration

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 `/pricing?plan=monthly` 를 연 뒤 `context.setOffline(true)` 로 연결을 끊고 `03.prereg_email` 에 `owner@example.com` 을 넣어 `03.prereg_submit` 을 누르면 `03.prereg_save_error` 가 「저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.」(role=alert)이고 `03.prereg_email` 값이 `owner@example.com` 그대로이며 `03.prereg_done` 이 없고 에뮬레이터 문서가 0개다. `context.setOffline(false)` 뒤 다시 `03.prereg_submit` 을 누르면 `03.prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 `03.prereg_save_error` 가 없으며 에뮬레이터에 `owner@example.com` 문서가 하나 생긴다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-009 내보낸 정산 파일을 저장소가 빈 화면에서 불러오면 기준 입력과 금액이 되살아난다
verifies: AC-multi-unit-utility-splitter-i2-007; oracle: integration

> - 전제·동작·관측: `/` 에서 기준 입력을 넣고 `01.file_export` 를 누르면 `download` 이벤트의 `suggestedFilename()` 이 「공과금정산-2026-11.json」 이고, 받은 파일을 JSON 으로 읽으면 `format` 이 'hosil-utility-split/settlement', `version` 이 1 이며 `settlement` 에 기준 입력 칸이 있고 파일 어디에도 `amount`·`ratioPct` 칸이 없다. 저장소가 빈 새 컨텍스트에서 `/` 를 열면 `01.next_month` 가 없고 `01.file_export` 가 비활성이다. 그 화면에서 `01.file_import` 를 누르며 받은 `filechooser` 에 그 파일을 `setFiles` 하면 `01.utility_electric`·`01.method_proportional` 이 `aria-pressed="true"`, `01.bill_total` 값이 「90,000」, `01.unit_name` 셋이 「101호」「102호」「201호」, `01.unit_prev` 셋이 1000·1000·1000, `01.unit_curr` 셋이 1100·1150·1200 이고, `01.result_amount` 셋이 순서대로 「20,000원」「30,000원」「40,000원」, `01.total_amount` 가 「90,000원」, `01.import_done` 이 「정산 파일을 불러왔습니다.」(role=status)이며 `localStorage['muus.settlement.v1']` 가 채워진다(Playwright).

### TC-multi-unit-utility-splitter-i2-010 정산 파일 함수가 왕복을 지키고 이 정산기 파일이 아니면 거절한다
verifies: AC-multi-unit-utility-splitter-i2-007, AC-multi-unit-utility-splitter-i2-008; oracle: integration

> - 전제·동작·관측: 기준 입력 `x` 로 `parseSettlementFile(serializeSettlement(x))` 는 `{ ok: true, input: x }` 와 같다(`toEqual`). 같은 파일에 모르는 칸(`settlement.memo`, 맨 위 `extra`)을 더해도 ok 이고 돌려준 input 에 그 칸이 없다. `settlementFileName(x)` 는 '공과금정산-2026-11.json', month 가 '2026-13' 이면 '공과금정산.json' 이다. `isEmptyInput` 은 모든 칸이 빈 입력에 true, `x` 에 false 다. `parseSettlementFile('101호 1100')` 은 `{ ok: false, reason: 'not_json' }`, `format`·`version` 이 맞고 `settlement` 에 `units` 가 없는 JSON 은 `{ ok: false, reason: 'invalid_settlement' }`, `format` 이 없는 객체(`{"units": []}`)는 `{ ok: false, reason: 'wrong_format' }` 이다. 호실 5개·`method` 'other'·`prev` -1 인 파일은 ok 가 false 다. 65,537바이트 `File` 을 `readSettlementFile` 에 넘기면 `{ ok: false, reason: 'too_large' }` 다(vitest).

### TC-multi-unit-utility-splitter-i2-011 이 정산기가 만들지 않은 파일을 불러오면 오류 문구가 보이고 화면 입력과 저장소가 그대로다
verifies: AC-multi-unit-utility-splitter-i2-008; oracle: integration

> - 전제·동작·관측: `/` 에 기준 입력을 넣어 금액이 보이는 상태에서 `localStorage['muus.settlement.v1']` 값을 적어 둔다. `01.file_import` 의 `filechooser` 에 텍스트 파일(`memo.txt`, 내용 「101호 1100」)을 `setFiles` 하면 `01.import_error` 가 「불러오지 못했습니다. 이 정산기에서 내보낸 정산 파일(.json)을 골라 주세요.」(role=alert)이고 `01.file_import` 의 `aria-describedby` 가 그 문구를 가리키며 `01.import_done` 이 없다. `01.unit_name`·`01.unit_prev`·`01.unit_curr` 값, `01.result_amount` 셋 「20,000원」「30,000원」「40,000원」, `01.total_amount` 「90,000원」 과 저장소 값이 전과 같다. 이어서 형식 표지는 맞고 호실 목록이 없는 JSON(`settlement` 에 `units` 없음)을 고르면 같은 오류 문구가 보이고 화면 값과 저장소가 여전히 같다(Playwright).

### TC-multi-unit-utility-splitter-i2-012 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 파일을 불러온 값과 동의 전·거절 뒤에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-01

> - 전제·동작·관측: 동의 전에 기준 입력을 넣으면 `window.dataLayer` 에 이벤트 항목이 없고 `googletagmanager.com` 요청이 0건이다. 새 컨텍스트에서 `01.consent_reject` 를 누른 뒤 같은 입력을 넣어도 둘 다 없다. 새 컨텍스트에서 `01.consent_accept` 를 누른 뒤 TC-009 의 정산 파일을 불러오면 `calc_start` 가 없다. 이어서 첫 `01.unit_curr` 를 1110 으로 바꾸고 다른 `01.unit_curr` 를 두 번 더 바꾸면 `calc_start` 가 정확히 한 번, params 가 `{ utility: 'electric', method: 'proportional' }` 이고 params 에 호실 이름·눈금·금액 값이 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-013 문자 복사 성공과 PDF 인쇄에 notice_generate 가 나고 복사 실패에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-001, AC-multi-unit-utility-splitter-i2-002, AC-multi-unit-utility-splitter-i2-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-02

> - 전제·동작·관측: 동의 뒤 기준 입력으로 `/notice` 에서 첫 `02.notice_copy` 를 누르면 `notice_generate`(`{ format: 'sms', units: 3 }`)가 한 번 나고 `localStorage['muus.first_notice_at.v1']` 에 시각이 써진다. `window.print` 를 기록 함수로 바꾼 채 `02.notice_print` 를 누르면 `notice_generate`(`{ format: 'pdf', units: 3 }`)가 `window.print` 호출보다 먼저 dataLayer 에 있다. `navigator.clipboard.writeText` 가 reject 하는 새 컨텍스트에서 동의 뒤 `02.notice_copy` 를 누르면 `notice_generate` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-014 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다
verifies: AC-multi-unit-utility-splitter-i2-004, AC-multi-unit-utility-splitter-i2-005; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-03, EVT-multi-unit-utility-splitter-i2-04, EVT-multi-unit-utility-splitter-i2-05

> - 전제·동작·관측: 동의 뒤 호실 4개에서 `01.unit_add` 를 누르면 `unit_limit_hit` 과 `pricing_view`(`{ source: 'dialog' }`)가 한 번씩 난다. `01.limit_start_yearly` 를 누르면 `subscribe_intent_click`(`{ plan: 'yearly' }`)이 나고 주소가 `/pricing?plan=yearly` 이며, 그 화면에서 `pricing_view`(`{ source: 'page' }`)가 한 번 나고 `03.plan_selected` 가 「연 39,000원」 줄 안에 있다(페이지 이동을 넘어 모은 dataLayer, Playwright).

### TC-multi-unit-utility-splitter-i2-015 가격 화면 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-005, AC-multi-unit-utility-splitter-i2-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-05, EVT-multi-unit-utility-splitter-i2-06

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 동의 뒤 `/pricing` 을 바로 열면 `pricing_view`(`{ source: 'page' }`)가 난다. `abc@` 제출과 `context.setOffline(true)` 상태의 `owner@example.com` 제출에는 `preregister_submit` 이 없다. 연결을 되살려 다시 제출하면 `preregister_submit`(`{ plan: 'none' }`)이 한 번 나고 params 어디에도 이메일 값이 없다. 새 컨텍스트에서 동의 뒤 `/pricing?plan=monthly` 로 `owner2@example.com` 을 저장하면 `preregister_submit` 의 params 가 `{ plan: 'monthly' }` 다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-016 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 나고 파일을 불러온 것만으로는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-07

> - 전제·동작·관측: 동의를 마친 컨텍스트의 `localStorage['muus.first_notice_at.v1']` 에 25일 전 시각을 넣고 `/` 에서 TC-009 의 정산 파일을 불러오면 `calc_start`·`cycle_return` 이 없다. 이어서 `01.unit_curr` 하나를 바꾸면 `calc_start` 와 `cycle_return`(`{ days_since_first_notice: 25 }`)이 한 번씩 난다. 같은 브라우저 컨텍스트에서 `/` 를 다시 열어 눈금을 바꿔도 `cycle_return` 은 다시 나지 않는다. 시각이 10일 전이나 45일 전인 새 컨텍스트에서는 눈금을 바꿔도 `cycle_return` 이 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-017 운영 배포본에서 사전 등록 한 건이 실제로 저장된다
verifies: AC-multi-unit-utility-splitter-i2-005; oracle: device_manual; phase: post_deploy; web-path: /pricing

시험을 쓰지 않는다(사람이 S6 배포 뒤 서명한다).

TC-012·016 의 「TC-009 의 정산 파일」 은 TC-009 가 내보낸 것과 같은 꼴(형식 표지·판 번호 1·기준 입력 `settlement`)의 픽스처로 둔다(task 2절 작성 규칙).

## 3. 테스트 계획 4절 실행 환경

> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0002 7절 CIC-0008). 둘 다 CIC-0006 단위 시험에서 경로로 빠지고 CIC-0008(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0002 7절 CIC-0008 명령 그대로. Firestore 에뮬레이터(`firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter`) 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트 TC(012~016)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다.
> - 브라우저: Playwright Chromium. 클립보드 권한 `clipboard-read`·`clipboard-write`, `page.pdf` 는 Chromium 에서만 된다. 뷰포트 390×844. `workers: 1` 이고 가격 화면 시험 파일은 serial 모드 대신 기본 모드로 돌며 시험마다 앞에서 에뮬레이터 문서를 비운다(ADR-0002 2절 마지막 줄).
> - 도구 판: Node 24.22.2, firebase 12.19.0, firebase-tools 15 는 Java 21 이상(`.tool-versions` `java zulu-21.54.109`). 나머지 판은 1차 `apps/web/package.json` 고정 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.

`page.pdf` 는 headless Chromium 에서만 된다. Playwright 설정(1차 그대로)이 이미 Chromium 하나와 두 권한을 둔다.

## 4. 테스트 계획 5절 회귀 보존

> - 1차 에픽 테스트 계획의 TC-multi-unit-utility-splitter-001~020 인수 시험(계산·공용분·눈금 오류·다음 달 정산·쿠키 동의·보안 규칙·이벤트)은 이번 에픽에서도 green 이어야 한다. 이번 증분은 계산·저장·다음 달 정산·보안 규칙을 바꾸지 않는다.
> - 그 시험들이 찾는 Key 문자열과 `uxKeys` 이름은 이번 에픽 앞머리로 바뀐다(UXDR-0002 2절, ADR-0002 2절). 앞머리를 바꾸는 task 가 같은 PR 에서 1차 시험의 Key 를 함께 바꾼다. 기대 동작은 그대로다.
> - 이번 증분이 동작을 바꾸는 1차 시험은 그 동작을 바꾸는 task 가 같은 PR 에서 새 기대값으로 고친다(ADR-0002 2절): 안내문 첫 줄(1차 TC-007·008 의 「2026년 11월」 꼴 → TC-i2-002 본문 틀), 연결 없음 문구와 `03.prereg_offline`(1차 TC-020 → `03.prereg_save_error` 와 TC-i2-008 문구), 하단 합계 글자 그대로 찾기(1차 TC-001·006 → `01.total_amount`).

계획의 적용: 「앞머리를 바꾸는 task 가 같은 PR 에서」 는 엔지니어 task 가 QA 소유 시험을 고치게 되어 S4b 가 `scope_violation` 으로 막는다. 그래서 시험 쪽 바꾸기를 이 QA task 로 모았고 화면 쪽은 TASK-1·2 가 한다(INDEX N절).

## 5. ADR-0002 6절 관측 방법

> - 내보내기: Playwright `page.waitForEvent('download')` 의 `suggestedFilename()` 과 파일 내용을 `parseSettlementFile` 로 읽은 값.
> - 불러오기: `01.file_import` 를 누르며 `page.waitForEvent('filechooser')` 로 받은 파일 고르기에 `setFiles` 한다. 결과는 입력 Key 의 값, `01.result_amount`·`01.total_amount` 글자, `01.import_done`·`01.import_error` 표시와 `localStorage['muus.settlement.v1']`.
> - 복사 실패: `addInitScript` 로 `navigator.clipboard.writeText` 를 reject 하게 바꾸거나 clipboard 권한을 주지 않는다. 성공은 `clipboard-read`·`clipboard-write` 권한을 준 뒤 `navigator.clipboard.readText()` 값.
> - 인쇄: `addInitScript` 로 `window.print` 를 기록 함수로 바꿔 불린 횟수를 보고, `page.emulateMedia({ media: 'print' })` 뒤 보이는 `02.notice_card` 수와 Chromium `page.pdf({ format: 'A4' })` 의 쪽 수(기준 입력이면 3)를 본다.
> - 이벤트: 동의 뒤 `window.dataLayer` 에 쌓인 `['event', name, params]` 항목(ADR-0001 6절).
> - 사전 등록: 에뮬레이터의 `preregistrations` 문서, `context.setOffline(true|false)` 로 연결 끊김과 되살림.

TC-009 는 내려받은 파일 내용을 JSON 으로 읽어 칸을 견준다(TC 문장 그대로). 그 단언이 `parseSettlementFile` 스텁에 기대지 않게 `JSON.parse` 로 읽는다.

## 6. 1차 시험의 Key 이름 바꾸기

- 이름 규칙: 1차 `multiUnitUtilitySplitter01NextMonth` → 이번 `multiUnitUtilitySplitterI201NextMonth`(값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase). TASK-0a 가 `lib/ux-keys.ts` 에 이번 이름 53개를 더했다. 1차 이름은 TASK-2 가 지우므로 시험에 1차 이름이 남으면 그때 `tsc --noEmit` 가 깨진다.
- 1차 `03.prereg_offline` 은 이번 목록에 없고 `03.prereg_save_error` 가 맡는다.
