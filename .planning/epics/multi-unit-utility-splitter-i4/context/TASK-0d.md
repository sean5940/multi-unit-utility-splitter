# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 표는 `../brief.md` 4.1·4.2절 사본을 본다. TASK-1·TASK-2 context 도 TC 원문으로 이 파일 2·3절을 가리킨다.

- 원본: Product `epics/multi-unit-utility-splitter-i4/test-plan.md` (git_blob `9dd08a9071950427e1e9114f73f6e59b70173c66`). 머리말 원문: 「`baseline: green` 은 TC-013 만 달고 `phase: post_deploy` 를 단 TC 는 없다(N절).」

## 1. 테스트 계획 1절 범위와 전략

> - 기준 입력은 spec 2절 그대로다.
>   - 일수 기준 입력: `i3.01.unit_name` 「102호」, `i3.01.utility_water`, `i3.01.basis_days`, `i3.01.moveout_date` 2026-12-10, `i3.01.start_date` 2026-12-01, 첫 `i3.01.month_share` 31000, `i3.01.dayrule_actual`.
>   - 두 달 기준 입력: 일수 기준 입력에서 `i3.01.start_date` 만 2026-11-21 로 바꾼 것.
>   - 정산 기준 입력: 2차 테스트 계획 1절 「기준 입력」 그대로(`i2.01.bill_month` 2026-11, 전기, 고지서 총액 90000, 101·102·201호, 지난달 1000·1000·1000, 이번 달 1100·1150·1200, 사용량 비례).
>   - 10,000원·10,333원·20,333원·20,666원·31,000원·20,000원·30,000원·40,000원은 계산 결과로 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 순수 함수(`calcMoveout`·`isIsoDate`·`prevMonthStart`·`monthSegments`·`buildMoveoutNotice`·`segmentBasisLabel`·`FIXED30_CAP_NOTE`·`isSettlementMonthMissing`·`hasRecentMoveoutCalc`)는 vitest 인수 시험(`apps/web/test/acceptance/`)으로 본다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 찾는다. 본문에서는 Key 를 에픽 앞머리 없이 `i4.01.segment_row`(이번 에픽 `ux.multi_unit_utility_splitter_i4.`), `i3.01.result_share`(3차), `i2.01.bill_month`(2차)처럼 적는다. 되풀이 요소는 ADR-0004 6절 머리말대로 공과금마다(전기, 수도) 앞 달, 퇴실 달 순서로 찾는다.
> - 날짜 칸은 글자 칸이다(UXDR-0004). 「칸을 떠난다」 는 `fill()` 뒤 `press('Tab')` 이다(ADR-0004 6절 관측 방법). `fill()` 만 하고 떠나지 않은 상태는 「떠나기 전」 이다.
> - 보이는 문구는 화면 명세 UX-i4-01·02 3절과 그대로 견준다. 그 밖의 문구는 UX-i3-01 3절 그대로다. 근거 줄(`i3.01.result_days`·`i3.01.result_basis_days`·`i4.01.segment_row`)은 「포함」 으로, 금액 노드(`i3.01.result_share`·`i3.01.result_total`·`i4.01.segment_share`)와 문장 노드(`i4.01.*_error`·`i4.01.cap_note`·`i4.01.month_share_hint`·`i4.02.month_error`)는 글 전체로 견준다.
> - 결과 객체는 `MoveoutOutcome` 의 오류·incomplete 꼴만 통째로 견주고(`toEqual`) `MoveoutResult`·`DaysShare`·`DaySegment` 는 필요한 칸만 본다(`toMatchObject`, ADR-0004 6절 「응답 타입 변경」).
> - 지표 이벤트는 쿠키 동의 띠 수락(`[data-sdlc-consent=accept]`) 뒤 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 화면을 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 페이지 이동을 넘어 모은 목록을 본다(3차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막는다. 이벤트 params 는 통째로 견준다(`toEqual`) — 개인 값이 실리지 않았는지도 함께 본다.
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(안내문 본문, 이벤트, 오류 문장)을 단언하지 않는다. 도우미가 기다리는 요소는 입력 Key 뿐이다.
> - 이번 증분에는 새 저장·서버가 없어 운영 배포 뒤에만 보이는 것이 없다. 모든 TC 가 자동이다.

## 2. 테스트 계획 2절 테스트 케이스

> ### TC-multi-unit-utility-splitter-i4-001 두 달 기준 입력을 넣으면 달 구간 줄 둘과 합계가 보이고 30일 고정으로 바꾸면 같은 자리가 바뀐다
> verifies: AC-multi-unit-utility-splitter-i4-001; oracle: integration
>
> - 전제·동작·관측: 새 컨텍스트에서 `/moveout` 을 열면 h1 이 「퇴실 공과금 일할 계산기」 다(release.json 스모크 문구). `i3.01.basis_days` 를 누르면 첫 `i4.01.month_share_hint` 가 「격월 고지서면 두 달 치 호실 몫의 절반을 넣어 주세요.」 이고 첫 `i3.01.month_share` 의 `aria-describedby` 가 그 노드를 가리킨다. `i3.01.moveout_date`·`i3.01.start_date` 는 `type="text"` 이고 placeholder 가 「2026-12-10」·「2026-12-01」 이다. 두 달 기준 입력을 넣으면(시작일 칸이 2026-12-01 로 채워진 뒤 2026-11-21 로 바꾼다) `i4.01.segment_row` 가 둘이고, `i4.01.segment_basis` 가 차례로 「11월 10일 ÷ 30일」·「12월 10일 ÷ 31일」, `i4.01.segment_share` 가 「10,333원」·「10,000원」 이며 두 구간 줄이 「31,000원 × 10일 ÷ 30일」·「31,000원 × 10일 ÷ 31일」 을 담는다. `i3.01.result_days` 가 「거주 20일」 과 「2026-11-21~2026-12-10」 을 담고 `i3.01.result` 안에 「102호 퇴실 몫 합계」 가 보이며 `i3.01.result_share` 가 「20,333원」 이다. `i3.01.result_basis_days`·`i4.01.cap_note`·`i3.01.result_blocked` 는 없다. `i3.01.dayrule_fixed30` 을 누르면 `i4.01.segment_basis` 가 「11월 10일 ÷ 30일」·「12월 10일 ÷ 30일」, `i4.01.segment_share` 가 「10,333원」·「10,333원」, `i3.01.result_share` 가 「20,666원」 이고 `i4.01.cap_note` 는 없다. 이어서 `i3.01.moveout_date` 를 2026-12-11 로 바꿔도 `i3.01.start_date` 값은 2026-11-21 그대로다(시작일을 덮어쓰지 않음, UXDR-0004)(Playwright). 근거: AC-multi-unit-utility-splitter-i4-001, UX-multi-unit-utility-splitter-i4-01 1절·3절.
>
> ### TC-multi-unit-utility-splitter-i4-002 calcMoveout 이 두 달 구간·30일 고정 상한·한 달 결과를 돌려준다
> verifies: AC-multi-unit-utility-splitter-i4-001, AC-multi-unit-utility-splitter-i4-004, AC-multi-unit-utility-splitter-i4-006; oracle: integration
>
> - 전제·동작·관측: 두 달 기준 입력의 `MoveoutInput`(dayRule 'actual')으로 `calcMoveout` 은 ok 이고 `result` 가 `{ basis: 'days', span: 'two_month', capped: false, total: 20333 }` 을, `shares[0]` 이 `{ kind: 'days', utility: 'water', monthShare: 31000, startDate: '2026-11-21', moveoutDate: '2026-12-10', occupiedDays: 20, basisDays: null, span: 'two_month', capped: false, amount: 20333 }` 을 포함하고 `segments` 가 `[{ month: '2026-11', start: '2026-11-21', end: '2026-11-30', days: 10, basisDays: 30, rawAmount: 10333, amount: 10333, capped: false }, { month: '2026-12', start: '2026-12-01', end: '2026-12-10', days: 10, basisDays: 31, rawAmount: 10000, amount: 10000, capped: false }]` 다. 'fixed30' 이면 구간 basisDays 30·30, amount 10333·10333, total 20666 이다. 일수 기준 입력은 'actual' 이면 `span: 'one_month'`, `basisDays: 31`, segments 길이 1, total 10000, 'fixed30' 이면 `basisDays: 30`, total 10333 이다(3차 결과 그대로). 일수 기준 입력의 moveoutDate 를 '2026-12-31' 로 바꾸면 'fixed30' 은 `segments[0]` 이 `{ days: 31, basisDays: 30, rawAmount: 32033, amount: 31000, capped: true }`, `shares[0].capped` 와 `result.capped` 가 true, total 31000 이고 'actual' 은 `{ days: 31, basisDays: 31, amount: 31000, capped: false }`, `result.capped` false 다. 해를 넘는 moveoutDate '2027-01-05'·startDate '2026-12-01'·'actual' 은 two_month 이고 구간이 `{ month: '2026-12', days: 31, basisDays: 31, amount: 31000 }`·`{ month: '2027-01', days: 5, basisDays: 31, amount: 5000 }`, total 36000 이다. utility 'both' 에 전기 한 달 몫 31000·수도 62000 을 넣은 두 달 'actual' 은 shares 가 전기(20333)·수도(구간 20666·20000, 40666) 순서이고 둘 다 segments 길이 2, total 60999 다. 3차 눈금 기준 입력은 `span: 'one_month'`, `capped: false`, total 12000 이다. `monthSegments('2026-11-21', '2026-12-10')` 은 `[{ month: '2026-11', start: '2026-11-21', end: '2026-11-30', days: 10 }, { month: '2026-12', start: '2026-12-01', end: '2026-12-10', days: 10 }]`, `monthSegments('2026-12-01', '2026-12-10')` 은 길이 1 이다(vitest). 근거: AC-multi-unit-utility-splitter-i4-001·004·006, ADR-0004 2절·6절 시그니처.
>
> ### TC-multi-unit-utility-splitter-i4-003 calcMoveout 이 날짜 꼴·범위 오류와 칸을 떠나기 전의 incomplete 를 가른다
> verifies: AC-multi-unit-utility-splitter-i4-002, AC-multi-unit-utility-splitter-i4-003; oracle: integration
>
> - 전제·동작·관측: 일수 기준 입력에서 startDate '2026-10-31' 이면 `{ ok: false, reason: 'invalid', errors: [{ kind: 'start_too_early' }] }`, startDate '2026-12-01'·moveoutDate '2026-11-30' 이면 `errors: [{ kind: 'moveout_before_start' }]`, moveoutDate '2026-12-32' 이면 `errors: [{ kind: 'date_format', field: 'moveoutDate' }]`, startDate '20261201' 이면 `errors: [{ kind: 'date_format', field: 'startDate' }]` 다(`toEqual`, 둘째 인자 없음 = 두 칸 모두 떠남). moveoutDate '2026-12-32' 를 `{ touched: { moveoutDate: false, startDate: true } }` 로 부르면 `{ ok: false, reason: 'incomplete' }` 이고 `{ touched: { moveoutDate: true, startDate: false } }` 면 위 date_format 오류다. startDate '2026-10-31' 은 `{ touched: { moveoutDate: false, startDate: false } }` 로도 start_too_early 다(범위 오류는 touched 와 상관없음). moveoutDate '' 는 `{ ok: false, reason: 'incomplete' }` 다. 3차 눈금 기준 입력에 startDate 'abc' 를 넣어도 ok 다(시작일은 거주 일수 방식에서만 본다). `isIsoDate` 는 '2026-12-10'·'2028-02-29' 가 true, '2026-12-32'·'2026-02-30'·'20261201'·'2026-1-05'·'' 가 false 다. `prevMonthStart('2026-12-10')` 은 '2026-11-01', `prevMonthStart('2027-01-05')` 는 '2026-12-01' 이다(vitest). 근거: AC-multi-unit-utility-splitter-i4-002·003, ADR-0004 2절·6절 시그니처.
>
> ### TC-multi-unit-utility-splitter-i4-004 기간 범위를 벗어난 날짜는 해당 칸 아래 문장을 보이고 금액과 복사를 막는다
> verifies: AC-multi-unit-utility-splitter-i4-002; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에 일수 기준 입력을 넣고 `i3.01.start_date` 를 2026-10-31 로 바꾸면 `i4.01.start_date_error` 가 「일할 시작일이 너무 이릅니다. 퇴실일이 속한 달이나 그 앞 달의 날짜를 넣어 주세요.」 이고 `i3.01.start_date` 가 `aria-invalid="true"` 이며 `aria-describedby` 가 그 문장을 가리킨다. `i3.01.result_blocked` 가 「표시한 칸을 고치면 퇴실 몫이 나옵니다.」 이고 `i3.01.result_share`·`i4.01.segment_row`·`i3.01.result_empty` 가 없으며 `i3.01.notice_copy` 가 `disabled` 다. `i4.01.moveout_date_error` 는 없다. 새 페이지에서 일수 기준 입력을 넣고 `i3.01.moveout_date` 를 2026-11-30 으로 바꾸면 `i4.01.moveout_date_error` 가 「퇴실일이 일할 시작일보다 앞섭니다. 일할 시작일과 같거나 그 뒤 날짜를 넣어 주세요.」 이고 `i3.01.moveout_date` 가 `aria-invalid="true"`, `i3.01.start_date` 값은 2026-12-01 그대로이며 금액·복사는 위와 같이 막힌다. 두 경우 모두 3차 Key `ux.multi_unit_utility_splitter_i3.01.date_error` 요소가 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-002, UX-multi-unit-utility-splitter-i4-01 2절 rangestart·rangeend, 3절 문구.
>
> ### TC-multi-unit-utility-splitter-i4-005 형식이 틀렸거나 달력에 없는 날짜는 칸을 떠날 때 문장을 보이고 입력 대기가 아니라 막힘을 보인다
> verifies: AC-multi-unit-utility-splitter-i4-003; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에 일수 기준 입력을 넣고 `i3.01.moveout_date` 에 2026-12-32 를 `fill()` 하면 떠나기 전에는 `i4.01.moveout_date_error`·`i3.01.result_blocked` 가 없다. `press('Tab')` 으로 떠나면 `i4.01.moveout_date_error` 가 「날짜 꼴이 맞지 않거나 달력에 없는 날짜입니다. 2026-12-10 같은 꼴로 달력에 있는 날짜를 넣어 주세요.」 이고 `i3.01.moveout_date` 가 `aria-invalid="true"` 이며 `aria-describedby` 가 그 문장을 가리킨다. `i3.01.result_blocked` 가 「표시한 칸을 고치면 퇴실 몫이 나옵니다.」 이고 `i3.01.result_share`·`i3.01.result_empty` 가 없으며 `i3.01.notice_copy` 가 `disabled` 다. 그 칸 값을 2026-12-10 으로 `fill()` 하면 떠나기 전에 `i4.01.moveout_date_error` 가 사라지고 `i3.01.result_share` 가 「10,000원」 이다. 이어서 `i3.01.start_date` 에 20261201 을 넣고 떠나면 `i4.01.start_date_error` 가 같은 날짜 꼴 문장이고 `i3.01.start_date` 가 `aria-invalid="true"`, 결과·복사는 위와 같이 막히며 `i4.01.moveout_date_error` 는 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-003, UX-multi-unit-utility-splitter-i4-01 1절 「날짜 칸」·2절 error·3절 문구.
>
> ### TC-multi-unit-utility-splitter-i4-006 30일 고정 기준에서 31일 거주는 한 달 몫으로 묶이고 상한 문장이 보인다
> verifies: AC-multi-unit-utility-splitter-i4-004; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에 일수 기준 입력을 넣고 `i3.01.moveout_date` 를 2026-12-31 로 바꾼 뒤 `i3.01.dayrule_fixed30` 을 누르면 `i3.01.result_days` 가 「거주 31일」, `i3.01.result_basis_days` 가 「기준 30일」 과 「31,000원 × 31일 ÷ 30일」 을 담고 `i4.01.cap_note` 가 「30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.」, `i3.01.result` 안에 「102호 퇴실 몫」 이 보이고 `i3.01.result_share` 가 「31,000원」 이다(「32,033원」 이 페이지 어디에도 없다). `i4.01.segment_row` 는 없다. `i3.01.notice_preview` 글에 상한 문장 줄이 「사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.」 줄 바로 앞에 있다. `i3.01.dayrule_actual` 을 누르면 `i3.01.result_basis_days` 가 「기준 31일」, `i3.01.result_share` 가 「31,000원」 이고 `i4.01.cap_note` 가 없으며 `i3.01.notice_preview` 에도 상한 문장이 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-004, REQ-multi-unit-utility-splitter-i4-002, UX-multi-unit-utility-splitter-i4-01 2절 cap·3절 문구.
>
> ### TC-multi-unit-utility-splitter-i4-007 buildMoveoutNotice 가 두 달 구간 줄·합계와 상한 줄을 본문 틀대로 낸다
> verifies: AC-multi-unit-utility-splitter-i4-005, AC-multi-unit-utility-splitter-i4-004; oracle: integration
>
> - 전제·동작·관측: 두 달 기준 입력('actual')의 `calcMoveout` 결과로 `buildMoveoutNotice(result, 'https://example.test/moveout')` 를 부르면 `'\n'` 으로 나눈 줄이 「102호 퇴실 공과금 정산 안내」「일할 시작일 2026-11-21」「퇴실일 2026-12-10」「수도 거주 일수 기준(당월 일수)」「한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)」「11월 10일 ÷ 30일 10,333원」「12월 10일 ÷ 31일 10,000원」「퇴실 몫 합계 20,333원」「사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.」「계산한 곳 https://example.test/moveout」 순서이고 상한 문장 줄이 없다. 일수 기준 입력에 moveoutDate '2026-12-31'·'fixed30' 이면 「102호 퇴실 공과금 정산 안내」「퇴실일 2026-12-31」「수도 거주 일수 기준(30일 고정)」「한 달 몫 31,000원, 거주 31일(2026-12-01~2026-12-31), 기준 30일」「퇴실 몫 31,000원」「30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.」 다음 같은 끝 두 줄이다. 일수 기준 입력('actual')은 3차 본문 그대로 「일할 시작일」 줄과 상한 줄이 없다. `FIXED30_CAP_NOTE` 는 「30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.」 이고 두 달 결과의 `segmentBasisLabel(segments[0])` 은 「11월 10일 ÷ 30일」, 해를 넘는 결과(TC-002)의 둘째 구간은 「1월 5일 ÷ 31일」 이다(vitest). 근거: AC-multi-unit-utility-splitter-i4-005, REQ-multi-unit-utility-splitter-i4-002·003, UX-multi-unit-utility-splitter-i4-01 1절 「안내 문자 본문 틀」, ADR-0004 6절.
>
> ### TC-multi-unit-utility-splitter-i4-008 두 달 결과의 안내 문자 복사가 구간 근거 전체를 클립보드에 쓰고 복사 완료를 보인다
> verifies: AC-multi-unit-utility-splitter-i4-005; oracle: integration
>
> - 전제·동작·관측: `clipboard-read`·`clipboard-write` 권한을 준 Chromium 에서 `/moveout` 에 두 달 기준 입력(당월 일수)을 넣으면 `i3.01.notice_preview` 글이 아래 클립보드 줄과 같다. `i3.01.notice_copy` 를 누르면 `navigator.clipboard.readText()` 값을 `'\n'` 으로 나눈 줄이 TC-007 의 두 달 열 줄과 같고 마지막 줄만 「계산한 곳 <페이지 origin>/moveout」 이다(시험 빌드는 `SDLC_SITE_URL` 이 없어 `location.origin` 을 쓴다, ADR-0003 2절). 그 글이 「102호」「일할 시작일 2026-11-21」「퇴실일 2026-12-10」「수도」「한 달 몫 31,000원」「11월 10일 ÷ 30일 10,333원」「12월 10일 ÷ 31일 10,000원」「합계 20,333원」 을 모두 담는다. `i3.01.notice_copied` 가 「복사했습니다」 이고 role 이 status 이며 `i3.01.notice_copy_error` 는 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-005, ADR-0004 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i4-009 정산 월이 빈 내보내기는 파일 없이 정산 월 칸 아래 문장을 보이고, 정산 월을 넣고 내보낸 파일은 다시 불러와진다
> verifies: AC-multi-unit-utility-splitter-i4-007; oracle: integration
>
> - 전제·동작·관측: `/` 에 정산 기준 입력을 넣고 `i2.01.bill_month` 를 비운 뒤 `page.on('download')` 를 걸고 `i2.01.file_export` 를 누르면 download 이벤트가 2초 동안 한 번도 없다. `i4.02.month_error` 가 「정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요.」 이고 role 이 alert 이며, `i2.01.bill_month` 가 `aria-invalid="true"` 이고 `i2.01.bill_month`·`i2.01.file_export` 의 `aria-describedby` 가 둘 다 그 문장을 가리키며 포커스가 `i2.01.bill_month` 에 있다. `i2.01.file_export` 는 `disabled` 가 아니고 `i2.01.result_amount` 는 「20,000원」「30,000원」「40,000원」 그대로다. `i2.01.bill_month` 에 2026-11 을 넣으면 `i4.02.month_error` 가 사라지고 `aria-invalid="true"` 가 없다. 다시 `i2.01.file_export` 를 누르면 `page.waitForEvent('download')` 로 받은 파일 이름이 「공과금정산-2026-11.json」 이다. 저장소가 빈 새 컨텍스트의 `/` 에서 그 파일을 `i2.01.file_import` 로 불러오면 `i2.01.bill_month` 값이 2026-11 이고 `i2.01.result_amount` 가 「20,000원」「30,000원」「40,000원」 이다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-007, UX-multi-unit-utility-splitter-i4-02 1절·3절, ADR-0004 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i4-010 isSettlementMonthMissing 이 YYYY-MM 이 아닌 정산 월을 빈 것으로 본다
> verifies: AC-multi-unit-utility-splitter-i4-007; oracle: integration
>
> - 전제·동작·관측: 정산 기준 입력의 `SettlementInput` 으로 `isSettlementMonthMissing` 은 month '2026-11' 이면 false, '' 이면 true, '2026-13'·'2026-1'·'2026-11-01' 이면 true 다(vitest). 근거: AC-multi-unit-utility-splitter-i4-007, ADR-0004 6절 `apps/web/lib/settlement-file.ts`.

## 3. 테스트 계획 3절 비기능 검증(이벤트 TC)

> spec 에 NFR 이 없다. 아래는 analytics-spec 의 지표 이벤트(EVT)와 criteria.json 이 쓰는 이벤트가 실제로 나는지 보는 TC 다. 이벤트 TC 는 그 이벤트를 일으키는 화면 동작의 AC 를 `verifies` 로 함께 가리킨다.
>
> ### TC-multi-unit-utility-splitter-i4-011 퇴실 몫이 보일 때 span 값마다 moveout_calc_complete 가 한 번 나고 두 달이면 moveout_calc_two_month 가 함께 난다
> verifies: AC-multi-unit-utility-splitter-i4-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i4-01, EVT-multi-unit-utility-splitter-i4-03
>
> - 전제·동작·관측: 동의 뒤 `/moveout` 에 일수 기준 입력(당월 일수)을 넣으면 `i3.01.result_share` 가 「10,000원」 이고 `moveout_calc_complete` 가 한 번, params 가 `{ basis: 'days', utility: 'water', day_rule: 'actual', span: 'one_month' }` 이며 `moveout_calc_two_month` 는 없다. 이어서 `i3.01.start_date` 를 2026-11-21 로 바꾸면 `i3.01.result_share` 가 「20,333원」 이고 `moveout_calc_complete` 가 한 번 더(`{ basis: 'days', utility: 'water', day_rule: 'actual', span: 'two_month' }`), `moveout_calc_two_month` 가 한 번(`{ utility: 'water', day_rule: 'actual' }`) 나고, `sessionStorage['muus.moveout_calc.v1']` 에 시각이 있다. 그 뒤 `i3.01.dayrule_fixed30` 을 누르고 시작일을 2026-12-01 로 되돌려도 `moveout_calc_complete` 는 모두 두 개, `moveout_calc_two_month` 는 하나 그대로다. 새 페이지에서 `i3.01.start_date` 에 2026-10-31 을 먼저 넣은 뒤(자동 채움이 2026-12-01 로 결과를 먼저 내지 않게) 나머지 일수 기준 입력을 넣거나, 퇴실일을 2026-12-32 로 넣고 떠나면 두 이벤트가 없다. 3차 눈금 기준 입력은 `moveout_calc_complete` params 가 `{ basis: 'meter', utility: 'electric', span: 'one_month' }` 다. 동의 전 새 컨텍스트에서 두 달 기준 입력을 넣으면 이벤트 항목이 없고 `googletagmanager.com` 요청이 0건이며, 그 상태로 `[data-sdlc-consent=accept]` 를 누르면 그 순간 `moveout_calc_complete`(span two_month)와 `moveout_calc_two_month` 가 한 번씩 난다. 모든 params 에 「102호」·날짜·금액 값이 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-006, EVT-multi-unit-utility-splitter-i4-01·03, MET-multi-unit-utility-splitter-i4-01·02, criteria.json 조기 중단 지표.
>
> ### TC-multi-unit-utility-splitter-i4-012 두 달 계산 뒤 복사 성공에는 moveout_notice_copy 와 moveout_two_month_notice_copy 가 함께 나고 한 달 계산만 한 복사에는 앞의 것만 난다
> verifies: AC-multi-unit-utility-splitter-i4-005; oracle: integration; observes: EVT-multi-unit-utility-splitter-i4-02, EVT-multi-unit-utility-splitter-i4-05
>
> - 전제·동작·관측: 클립보드 권한을 준 컨텍스트에서 동의 뒤 `/moveout` 에 두 달 기준 입력(당월 일수)을 넣고 `i3.01.notice_copy` 를 누르면 `moveout_notice_copy` 와 `moveout_two_month_notice_copy` 가 한 번씩 나고 params 가 둘 다 `{ basis: 'days', utility: 'water', day_rule: 'actual' }` 이다(`span` 칸 없음). 새 페이지에서 일수 기준 입력(한 달)만 넣고 복사하면 `moveout_notice_copy` 만 한 번 나고 `moveout_two_month_notice_copy` 는 없다. 같은 페이지 보기에서 두 달 계산을 본 뒤 시작일을 2026-12-01 로 되돌리고 복사하면 두 이벤트가 함께 난다(같은 페이지 보기에서 `moveout_calc_two_month` 를 이미 보냄, ADR-0004 2절). `writeText` 가 reject 하는 새 컨텍스트에서 동의 뒤 두 달 기준 입력으로 복사하면 두 이벤트 모두 없다. 동의 전 새 컨텍스트에서 두 달 기준 입력으로 복사한 뒤 동의하면 두 복사 이벤트는 없다(Playwright). 근거: EVT-multi-unit-utility-splitter-i4-02·05, MET-multi-unit-utility-splitter-i4-02.
>
> ### TC-multi-unit-utility-splitter-i4-013 퇴실 페이지 노출에 moveout_view 가 3차 그대로 한 번 난다
> verifies: AC-multi-unit-utility-splitter-i4-001; oracle: integration; observes: EVT-multi-unit-utility-splitter-i4-04; baseline: green
>
> - 전제·동작·관측: 동의를 마친 컨텍스트에서 `/moveout` 을 열면 `moveout_view` 가 params 없이 한 번 나고, 두 달 기준 입력을 넣고 기준 일수를 바꿔도 더 나지 않는다. 동의 전 새 컨텍스트에서 열면 이벤트 항목이 없고 `[data-sdlc-consent=accept]` 를 누르는 순간 `moveout_view` 가 한 번 난다. 거절(`i2.01.consent_reject`)한 새 컨텍스트에서는 끝까지 없다(Playwright). S6 스모크가 load 로 확인하는 이벤트다. 근거: EVT-multi-unit-utility-splitter-i4-04, analytics-spec N절.
>
> ### TC-multi-unit-utility-splitter-i4-014 퇴실 계산 뒤 30분 안에 구독 안내로 연 가격 화면에만 moveout_calc_pricing_view 가 난다
> verifies: AC-multi-unit-utility-splitter-i4-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i4-06
>
> - 전제·동작·관측: 동의 뒤 `/moveout` 에 일수 기준 입력을 넣어 `moveout_calc_complete` 가 난 다음 `i3.01.pricing_link` 를 누르면 `/pricing?source=moveout` 에서 `pricing_view`(`{ source: 'moveout' }`)·`moveout_pricing_view`·`moveout_calc_pricing_view`(params 없음)가 한 번씩 난다. 결과를 내지 않은 새 컨텍스트에서 동의 뒤 `/moveout` 의 `i3.01.pricing_link` 를 누르면 `pricing_view`·`moveout_pricing_view` 는 나지만 `moveout_calc_pricing_view` 는 없다. `addInitScript` 로 `sessionStorage['muus.moveout_calc.v1']` 에 31분 전 시각을 넣은 새 컨텍스트에서 동의 뒤 `/pricing?source=moveout` 을 열어도 없고, 29분 전 시각을 넣으면 한 번 난다. `/pricing` 을 source 없이 연 화면은 표지가 있어도 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). `hasRecentMoveoutCalc(now)` 는 표지가 없으면 false, `markMoveoutCalc(t)` 뒤 now=t+29분이면 true, t+31분이면 false 이고 표지를 지우지 않는다(vitest, 같은 시험 파일). 근거: EVT-multi-unit-utility-splitter-i4-06, MET-multi-unit-utility-splitter-i4-03, ADR-0004 2절 「지표」·6절.

테스트 계획 N절의 `baseline: green` 원문:

> - `baseline: green` 은 TC-013 하나다: `moveout_view` 는 3차 동작 그대로 한 번 나는지 보는 TC 라 구현 전에도 green 이다(3차 동작 보존 확인). 나머지는 두 달 나눔·상한·날짜 꼴 오류·새 오류 Key·`span`·파생 이벤트·정산 월 막힘이 모두 새 동작이라 구현 전에는 red 다. TC-002 의 한 달 결과와 TC-009 뒤쪽(정산 월이 있는 내보내기·불러오기)은 지금도 맞지만 같은 TC 의 새 단언과 함께 red 다. TC-010 도 `isSettlementMonthMissing` 이 새 심볼이라 red 다.

## 4. 테스트 계획 4절 실행 환경과 5절 회귀 보존

> ## 4. 실행 환경
>
> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0004 7절 CIC-0016). 둘 다 CIC-0014 단위 시험에서 경로로 빠지고 CIC-0016(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0004 7절 CIC-0016 명령 그대로. Firestore 에뮬레이터(`firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter`) 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트 TC(011~014)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다. 시험 빌드는 `SDLC_SITE_URL` 을 주지 않는다(TC-008 의 「계산한 곳」 줄이 페이지 origin 을 쓴다).
> - 브라우저: Playwright Chromium, 뷰포트 390×844, 클립보드 권한 `clipboard-read`·`clipboard-write`, 내려받기 허용(`acceptDownloads: true`, TC-009). 정적 서버는 확장자 없는 `/moveout`·`/pricing` 을 `.html` 로 연다(3차 `playwright.config.ts` 그대로, `workers: 1`).
> - 도구 판: Node·firebase·firebase-tools 판과 Java 21(`.tool-versions` `java zulu-21.54.109`)은 3차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
>
> ## 5. 회귀 보존
>
> - 1차 TC-multi-unit-utility-splitter-001~020, 2차 TC-multi-unit-utility-splitter-i2-001~016 인수 시험은 그대로 green 이어야 한다. 본 정산기에서 바뀌는 것은 정산 월이 빈 내보내기 하나다(spec N절). 정산 월이 있는 내보내기·불러오기·파일 꼴(2차 TC-009 등)과 `isEmptyInput` 비활성 규칙은 그대로다.
> - 3차 TC-multi-unit-utility-splitter-i3-001~014 인수 시험은 아래 세 자리만 이번 에픽 시험 작성 task 가 함께 고치고 나머지는 그대로 green 이어야 한다(ADR-0004 3절 Negative, 6절 「응답 타입 변경」, spec N절).
>   - TC-i3-002 의 `date_out_of_range` 단언(moveoutDate '2026-11-30'·'2027-01-05')은 TC-i4-003 의 `moveout_before_start` 단언과 TC-i4-002 의 해를 넘는 두 달 결과로 바꾼다.
>   - TC-i3-004 의 날짜 부분(`i3.01.date_error` 문장, 2027-01-05 막힘)은 TC-i4-004 로 바꾼다. 눈금 부분(`i3.01.meter_error`)은 그대로다.
>   - TC-i3-012 의 `moveout_calc_complete` params 통째 비교에 `span` 칸을 더한다(눈금 `span: 'one_month'`, 일수 fixed30 `span: 'one_month'`).
> - 특히 깨지기 쉬운 자리: 한 달 결과(10,000원·10,333원, 「기준 <n>일」 줄, 3차 안내문 본문)는 상한 줄 말고 그대로다(TC-i3-003·005·006, TC-i4-002). 날짜 칸이 글자 칸으로 바뀌어도 시작일 자동 채움(빈 칸일 때만)은 3차 TC-i3-003 그대로 돈다. `uxKeys` 의 1~3차 항목(`i3.01.date_error` 포함)은 지도에 남는다(ADR-0004 2절). `moveout_notice_copy` params 에는 `span` 이 붙지 않는다(TC-i4-012).

## 5. ADR-0004 6절 관측 방법

- 원본: Product `decisions/adr/0004-two-month-moveout-calc.md` (git_blob `e8f209b7bb431d9acf06444a49dee14239994a22`). 6절 시그니처 전문은 `./TASK-0a.md` 2절이다.

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 계산·검사: `calcMoveout` 반환값(단위 시험). 화면에서는 `i4.01.segment_row` 개수, `i4.01.segment_basis`·`i4.01.segment_share` 글자, 3차 `i3.01.result_days`·`i3.01.result_share`·`i3.01.result_total` 글자, `i4.01.cap_note` 있음·없음, 오류 때 `i4.01.moveout_date_error`·`i4.01.start_date_error` 글자와 `i3.01.result_blocked` 가 있고 `i3.01.result_share`·`i3.01.result_empty` 가 없음, `i3.01.notice_copy` 의 `disabled`.
> - 칸을 떠남: Playwright 로 `fill()` 뒤 `press('Tab')`(또는 다른 칸 클릭)으로 blur 를 만든다. 떠나기 전에는 오류 Key 가 없다.
> - 안내 문자: `buildMoveoutNotice` 반환 문자열(단위 시험), 화면 `i3.01.notice_preview` 글자, clipboard 권한을 준 뒤 `navigator.clipboard.readText()` 값과 `i3.01.notice_copied`(ADR-0003 과 같은 방식).
> - 이벤트: 동의 뒤 `window.dataLayer` 의 `['event', name, params]` 항목(ADR-0001 6절). `moveout_calc_complete` 의 개수와 `span` 값, `moveout_calc_two_month`·`moveout_two_month_notice_copy` 의 있음. `moveout_calc_pricing_view` 는 퇴실 계산 결과를 낸 뒤 `i3.01.pricing_link` 로 연 가격 화면에서 본다.
> - 정산 월 막힘: 내보내기를 누른 뒤 `page.on('download')` 가 한 번도 불리지 않음과 `i4.02.month_error` 글자, 포커스가 `i2.01.bill_month` 에 있음. 정산 월을 넣고 누르면 `page.waitForEvent('download')` 의 파일을 `i2.01.file_import` 로 불러와 `i2.01.bill_month` 값과 `i2.01.result_amount` 글자를 본다.
