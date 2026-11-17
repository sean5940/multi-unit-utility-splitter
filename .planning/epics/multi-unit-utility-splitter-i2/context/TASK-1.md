# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

## 1. 이 task 가 green 으로 만드는 TC 원문

- 원본: Product `epics/multi-unit-utility-splitter-i2/test-plan.md` (git_blob `4dfac0f7c46c34127036971c42edfff661e2308c`). 「기준 입력」 은 정산 월 2026-11, 전기, 총액 90000, 호실 「101호」「102호」「201호」, 지난달 1000·1000·1000, 이번 달 1100·1150·1200, 사용량 비례다(테스트 계획 1절).

### TC-multi-unit-utility-splitter-i2-005 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 닫은 뒤 호실은 4개다
verifies: AC-multi-unit-utility-splitter-i2-004; oracle: integration

> - 전제·동작·관측: `/` 에서 `01.unit_add` 로 호실 줄을 4개로 늘린 뒤 한 번 더 누르면 `01.unit_row` 는 4개 그대로이고 `01.limit_dialog`(role=dialog)에 「5번째 호실부터는 구독으로 계산합니다」 가 보이며 `01.limit_price_monthly` 가 「월 4,900원」, `01.limit_price_yearly` 가 「연 39,000원」, `01.limit_start_monthly` 가 「월 구독 시작」, `01.limit_start_yearly` 가 「연 구독 시작」 이다. `01.limit_close` 로 닫으면 창이 없고 `01.unit_row` 가 4개이며 포커스가 `01.unit_add` 에 있다. 다시 열어 ESC 로 닫아도 `01.unit_row` 가 4개다(Playwright).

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

### TC-multi-unit-utility-splitter-i2-016 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 나고 파일을 불러온 것만으로는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-07

> - 전제·동작·관측: 동의를 마친 컨텍스트의 `localStorage['muus.first_notice_at.v1']` 에 25일 전 시각을 넣고 `/` 에서 TC-009 의 정산 파일을 불러오면 `calc_start`·`cycle_return` 이 없다. 이어서 `01.unit_curr` 하나를 바꾸면 `calc_start` 와 `cycle_return`(`{ days_since_first_notice: 25 }`)이 한 번씩 난다. 같은 브라우저 컨텍스트에서 `/` 를 다시 열어 눈금을 바꿔도 `cycle_return` 은 다시 나지 않는다. 시각이 10일 전이나 45일 전인 새 컨텍스트에서는 눈금을 바꿔도 `cycle_return` 이 없다(Playwright).

## 2. ADR-0002 2절(이 task 몫)

- 원본: Product `decisions/adr/0002-settlement-file-json.md` (git_blob `16e57263fda73575b02850c04d540c2c91101908`)

> **결정**: 정산 파일은 `{"format": "hosil-utility-split/settlement", "version": 1, "exportedAt": <ISO 시각>, "settlement": <SettlementInput>}` 꼴의 JSON 하나로, 브라우저의 Blob 내려받기로만 내보내고 `FileReader` 로만 읽는다. 불러올 때는 형식 표지·판 번호·모든 입력 칸을 검사하고 하나라도 어긋나면 화면 입력과 저장소를 하나도 바꾸지 않는다.

> - 파일 칸: `settlement` 는 ADR-0001 6절 `SettlementInput` 그대로다(정산 월·공과금 종류·고지서 총액·고지서 사용량·배분 방식·호실 이름과 지난달·이번 달 눈금). 계산 금액·비율은 담지 않는다. 불러온 뒤 화면이 `splitBill` 로 다시 계산한다.
> - 첫 안내문 날짜(`muus.first_notice_at.v1`)는 파일에 담지 않는다. `cycle_return` 을 세는 GA4 사용자도 브라우저 쿠키 단위라, 기기를 바꾸면 날짜를 옮겨도 같은 사용자로 이어지지 않는다. 담지 않아 파일 내용이 정산 입력 하나로 좁아진다.
> - 검사 규칙(`parseSettlementFile`): 크기 64KiB 이하, JSON 으로 읽혀야 하고, 맨 위가 객체이며 `format` 이 위 문자열과 같고 `version` 이 숫자 1 이다. `settlement.month` 는 `YYYY-MM`(월 01~12), `utility` 는 `electric|water`, `method` 는 `proportional|equal|common_split`, `billTotal` 은 null 이거나 0 이상 `MAX_BILL_TOTAL` 이하 정수, `billUsage` 는 null 이거나 0 이상 `MAX_READING` 이하 정수, `units` 는 1개 이상 `FREE_UNIT_LIMIT`(4)개 이하 배열이고 호실마다 `name` 이 40자 이하 문자열, `prev`·`curr` 가 null 이거나 0 이상 `MAX_READING` 이하 정수다. 모르는 칸은 버리고 읽는다(다음 판이 칸을 더해도 이 판이 읽을 수 있게). 호실 목록이 없는 JSON(AC-i2-008)은 `invalid_settlement`, 텍스트 파일은 `not_json` 이다. 실패 이유는 모두 UX-i2-01 의 같은 오류 문구 하나로 보인다.
> - 불러오기 성공 뒤: 입력 상태를 파일 내용으로 바꾸고(확인 없이 덮어씀, spec N절) `saveDraft` 를 부르며, `splitBill` 이 ok 면 `saveSettlement` 도 부른다(ADR-0001 2절의 「완결된 정산만 localStorage」 규칙 그대로). 불러온 값은 사용자 입력이 아니므로 `calc_start`·`cycle_return` 을 보내지 않는다(ADR-0001 「저장된 정산을 불러와 채운 값은 세지 않는다」 를 넓힌다).
> - 내보내기: `JSON.stringify(파일, null, 2)` 를 `application/json` Blob 으로 만들어 `<a download>` 로 내려받게 한다. 파일 이름은 `공과금정산-<YYYY-MM>.json`, 정산 월이 꼴에 맞지 않으면 `공과금정산.json` 이다. 입력이 하나도 없으면(`isEmptyInput`) 버튼이 비활성이다. 불러오기 버튼은 숨긴 `<input type="file" accept=".json,application/json">` 을 연다. 시험은 Playwright 의 `download`·`filechooser` 이벤트로 관측한다.
> - UX Key: `lib/ux-keys.ts` 의 `uxKeys` 를 이번 에픽 레지스트리(`ux.multi_unit_utility_splitter_i2.` 앞머리)로 다시 만든다. 옛 이름을 별칭으로 남기지 않는다. 화면의 `data-ux-key` 값과 1차 증분 인수 시험이 쓰는 Key·`uxKeys` 이름을 같은 task 안에서 함께 바꾼다(UXDR-0002 2절).

계획의 적용: TASK-0a 가 이번 이름을 더했고 TASK-0d 가 시험을 옮겼다. 이 task 는 UX-i2-01 화면 코드만 이번 이름으로 옮긴다. 1차 이름은 TASK-2 가 지운다.

`month`·`utility`·`method` 의 칸 이름과 값은 ADR-0001 `SettlementInput`(`apps/web/lib/split.ts`) 그대로다. `method` 의 공용분 분리 값이 `split.ts` 에서 다른 철자면 `split.ts` 를 따르고 PR 에 적는다. `MAX_BILL_TOTAL`·`MAX_READING`·`FREE_UNIT_LIMIT` 는 `split.ts` 의 상수를 import 한다.

## 3. ADR-0002 6절(이 task 가 채우는 시그니처)

`TASK-0a.md` 2절 전문 가운데 `apps/web/lib/settlement-file.ts`·`apps/web/components/settlement-file-bar.tsx`·`apps/web/app/page.tsx` 항목이 이 task 몫이다.

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 내보내기: Playwright `page.waitForEvent('download')` 의 `suggestedFilename()` 과 파일 내용을 `parseSettlementFile` 로 읽은 값.
> - 불러오기: `01.file_import` 를 누르며 `page.waitForEvent('filechooser')` 로 받은 파일 고르기에 `setFiles` 한다. 결과는 입력 Key 의 값, `01.result_amount`·`01.total_amount` 글자, `01.import_done`·`01.import_error` 표시와 `localStorage['muus.settlement.v1']`.

## 4. UX-i2-01 1절(이번 증분에서 더한 동작)

- 원본: Product `epics/multi-unit-utility-splitter-i2/ux/screens/UX-multi-unit-utility-splitter-i2-01.md` (git_blob `e8b9d32de0707f194d0856f4978e70bedd51d110`). 상태·문구·Key 표는 `../brief.md` 4.1절.

> - **정산 파일 내보내기**(AC-i2-007): 머리 아래 「파일로 내보내기」 를 누르면 지금 입력(공과금 종류, 고지서 총액, 고지서 사용량, 호실 이름과 눈금, 배분 방식, 정산 월)을 JSON 파일 하나로 내려받게 한다. 파일 이름은 `공과금정산-<YYYY-MM>.json` 이다. 계산 결과 금액은 담지 않는다(spec N절). 입력이 하나도 없으면(첫 방문) 이 버튼은 비활성이다.
> - **정산 파일 불러오기**(AC-i2-007·008): 「파일 불러오기」 를 누르면 기기의 파일 고르기를 연다(`accept=".json,application/json"`). 이 정산기가 만든 파일이면 확인 없이 입력을 파일 내용으로 바꾸고 브라우저 저장소에도 저장한 뒤 다시 계산하고, 버튼 줄 아래에 「정산 파일을 불러왔습니다.」 를 `role=status` 로 보인다(5초 뒤 사라진다).
>   - JSON 이 아니거나, 호실 목록이 없거나, 이 정산기가 쓰는 칸 모양이 아니면 입력을 하나도 바꾸지 않고 버튼 줄 아래에 불러오기 오류 문구를 `role=alert` 로 보인다. 다른 파일을 고르면 문구가 사라진다.
>   - 파일은 브라우저 안에서만 읽고 서버로 보내지 않는다. 파일 안 칸 이름과 판(버전) 표시는 엔지니어 ADR 이 정한다.
> - **무료 한도 구독 안내 창**(AC-i2-004): 호실 4개에서 「호실 추가」 를 누르면 호실을 늘리지 않고 하단에서 올라온 대화 창을 연다. 닫기·ESC·바깥 누르기로 닫히고 「호실 추가」 로 포커스가 돌아오며 호실 목록은 4개 그대로다. 「월 구독 시작」·「연 구독 시작」 은 결제 없이 그 요금제를 고른 상태로 가격 화면(UX-i2-03)에 간다.

> | 하단 합계 | uxkey:ux.multi_unit_utility_splitter_i2.01.total_amount | 금액 하나만 담는 노드다(「합계」 라벨과 나눈다). 오류 때 「계산 전」 |
> | 파일 불러오기 | uxkey:ux.multi_unit_utility_splitter_i2.01.file_import | 파일 고르기를 연다. 오류 때 `aria-describedby` 로 오류 문구를 잇는다 |

## 5. analytics-spec(이 task 몫)

- 원본: Product `epics/multi-unit-utility-splitter-i2/analytics-spec.md` (git_blob `7e2a7f654c13698b04ec2d1d74a64de3465e01b6`)

> 세는 시점: UX-i2-01 을 연 뒤 처음으로 어느 호실의 이번 달 눈금 칸 값이 사용자 입력으로 바뀐 순간 한 번. 저장된 정산이나 정산 파일을 불러와 채운 값은 세지 않는다.

> 세는 시점: `calc_start` 를 보내는 순간에 이 브라우저의 첫 안내문 생성 시각(`localStorage` `muus.first_notice_at.v1`)이 20일 이상 40일 이하 전이면 함께 한 번 보낸다. 브라우저마다 한 번이다. 첫 안내문 시각은 정산 파일에 담지 않는다(ADR-0002 2절).

> 정산 파일 내보내기·불러오기는 이벤트를 보내지 않는다(hypothesis 2절에 없다).
