# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 문구·상태·Key 는 `../brief.md` 4.1~4.3절이 정본 사본이다.

## 1. 테스트 계획 1절 범위와 전략

- 원본: Product `epics/multi-unit-utility-splitter-i3/test-plan.md` (git_blob `94b08e42810fcf81234255d62f6752d81620ef02`)

> - 「눈금 기준 입력」 과 「일수 기준 입력」 은 spec 2절 그대로다. 눈금: `01.unit_name` 「201호」, `01.moveout_date` 2026-12-10, `01.utility_electric`, `01.basis_meter`, 첫 `01.bill_total` 90000, 첫 `01.bill_usage` 450, 첫 `01.meter_prev` 1100, 첫 `01.meter_moveout` 1160. 일수: `01.unit_name` 「102호」, `01.utility_water`, `01.basis_days`, `01.moveout_date` 2026-12-10, `01.start_date` 2026-12-01, 첫 `01.month_share` 31000, `01.dayrule_actual`. 몫 12,000원·10,000원·10,333원은 계산 결과로 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 순수 함수(`calcMoveout`·`emptyMoveoutInput`·`daysInMonth`·`occupiedDays`·`firstDayOfMonth`·`buildMoveoutNotice`·`moveoutPageUrl`)는 vitest 인수 시험(`apps/web/test/acceptance/`)으로 본다. 정적 빌드 결과(`apps/web/out/moveout.html`·`sitemap.xml`)도 vitest 가 파일로 읽는다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 요소를 찾는다. 퇴실 페이지 Key 는 이번 에픽 앞머리 `ux.multi_unit_utility_splitter_i3.` 이고 아래 본문에서는 `01.notice_copy` 처럼 화면 번호부터 줄여 적는다. 정산 입력·가격 화면·쿠키 동의 띠의 기존 요소는 2차 Key(`ux.multi_unit_utility_splitter_i2.`)로 찾고 본문에서 `i2.01.bill_total` 처럼 적는다(UXDR-0003). 되풀이 요소(`01.utility_group`·`01.bill_total`·`01.result_share` 등)는 전기, 수도 순서로 찾는다.
> - 보이는 문구는 화면 명세(UX-i3-01) 3절 문구와 그대로 견준다. 근거 줄(`01.result_unit_price`·`01.result_usage`·`01.result_days`·`01.result_basis_days`)은 옆 근거 글이 함께 들 수 있어 「포함」 으로 보고 금액 노드(`01.result_share`·`01.result_total`)는 글 전체를 견준다.
> - 관측 방법은 ADR-0003 6절 「관측 방법」 을 따른다: 복사 성공은 `clipboard-read`·`clipboard-write` 권한과 `navigator.clipboard.readText()`, 복사 실패는 `addInitScript` 로 `navigator.clipboard.writeText` 를 reject 하게 바꾼 컨텍스트, 사전 등록은 에뮬레이터 `preregistrations` 문서.
> - 지표 이벤트는 쿠키 동의 띠 수락(`[data-sdlc-consent=accept]`) 뒤 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 화면을 옮겨 가는 TC 는 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 페이지 이동을 넘어 모은 목록을 본다(2차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막는다.
> - 결과 객체는 `MoveoutOutcome` 의 오류·incomplete 꼴만 통째로 견주고(`toEqual`) `MoveoutResult`·`UtilityShare` 는 필요한 칸만 본다(`toMatchObject`, ADR-0003 6절 「응답 타입 변경」).
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(안내문 본문, 이벤트, 링크 주소)을 단언하지 않는다. 도우미가 기다리는 요소는 입력 Key 뿐이다.
> - 운영 배포가 있어야 보이는 퇴실 페이지 유입의 사전 등록 실제 저장 하나만 device_manual(post_deploy)로 둔다. 나머지는 모두 자동이다.

## 2. 테스트 계획 2·3절 TC 원문

> ### TC-multi-unit-utility-splitter-i3-001 눈금 기준 입력을 넣으면 단가·사용량·201호 퇴실 몫과 참고 금액 문장이 보인다
> verifies: AC-multi-unit-utility-splitter-i3-001; oracle: integration
>
> - 전제·동작·관측: 새 컨텍스트에서 `/moveout` 을 열면 h1 이 「퇴실 공과금 일할 계산기」 이고(release.json 스모크 문구) `01.result_empty` 가 「퇴실일과 고지서·눈금 칸을 채우면 퇴실 몫이 나옵니다.」, `01.notice_copy` 가 비활성이다. 눈금 기준 입력을 넣으면 `01.utility_group` 이 하나이고 첫 `01.result_unit_price` 에 「단가 200원/kWh」, 첫 `01.result_usage` 에 「사용량 60kWh(1100→1160)」 이 들고, `01.result` 안에 「201호 퇴실 몫」 이 보이며 첫 `01.result_share` 가 「12,000원」, `01.reference_note` 가 「사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.」 이고 `01.result_empty`·`01.result_blocked`·`01.result_total` 은 없다. `01.result` 의 `aria-live` 가 polite 다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-001, UX-multi-unit-utility-splitter-i3-01 3절 문구.
>
> ### TC-multi-unit-utility-splitter-i3-002 calcMoveout 이 눈금·일수 몫과 검사 결과를 돌려준다
> verifies: AC-multi-unit-utility-splitter-i3-001, AC-multi-unit-utility-splitter-i3-002, AC-multi-unit-utility-splitter-i3-003; oracle: integration
>
> - 전제·동작·관측: 눈금 기준 입력의 `MoveoutInput` 으로 `calcMoveout` 은 ok 이고 `result` 가 `{ unitName: '201호', moveoutDate: '2026-12-10', basis: 'meter', dayRule: null, total: 12000 }` 과 `shares[0]` `{ kind: 'meter', utility: 'electric', billTotal: 90000, billUsage: 450, unitPriceWon: 200, prev: 1100, moveout: 1160, usage: 60, amount: 12000 }` 를 포함한다(`toMatchObject`, shares 길이 1). 일수 기준 입력(dayRule 'actual')은 `shares[0]` 이 `{ kind: 'days', utility: 'water', monthShare: 31000, startDate: '2026-12-01', moveoutDate: '2026-12-10', occupiedDays: 10, basisDays: 31, amount: 10000 }`, dayRule 'fixed30' 은 `basisDays: 30, amount: 10333` 이다. utility 'both' 에 수도 60000·120·300·306 을 더하면 shares 가 전기 12,000·수도 3,000(unitPriceWon 500, usage 6) 순서이고 total 15000 이다. 눈금 기준 입력의 moveout 을 1090 으로 바꾸면 `{ ok: false, reason: 'invalid', errors: [{ kind: 'meter_decreased', utility: 'electric' }] }`, 일수 기준 입력의 moveoutDate 를 '2026-11-30' 이나 '2027-01-05' 로 바꾸면 `{ ok: false, reason: 'invalid', errors: [{ kind: 'date_out_of_range' }] }` 다(`toEqual`). `calcMoveout(emptyMoveoutInput())` 과 billUsage 0 인 눈금 입력은 `{ ok: false, reason: 'incomplete' }` 다. `daysInMonth('2026-12-10')` 31, `daysInMonth('2027-02-01')` 28, `occupiedDays('2026-12-01', '2026-12-10')` 10, `firstDayOfMonth('2026-12-10')` '2026-12-01' 이다(vitest). 근거: AC-multi-unit-utility-splitter-i3-001·002·003, ADR-0003 6절 시그니처.
>
> ### TC-multi-unit-utility-splitter-i3-003 일수 기준 입력은 당월 일수로 10,000원, 30일 고정으로 바꾸면 10,333원을 보인다
> verifies: AC-multi-unit-utility-splitter-i3-002; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에서 `01.basis_days` 를 누르면 `01.start_date`·`01.dayrule_actual`·`01.dayrule_fixed30` 이 나타나고 `01.dayrule_actual` 이 `aria-pressed="true"` 다. `01.start_date` 가 빈 채로 `01.moveout_date` 에 2026-12-10 을 넣으면 `01.start_date` 값이 2026-12-01 이 된다. 나머지 일수 기준 입력을 넣으면 `01.result_days` 에 「거주 10일」, `01.result_basis_days` 에 「기준 31일」 이 들고 `01.result` 안에 「102호 퇴실 몫」 이 보이며 첫 `01.result_share` 가 「10,000원」 이다. `01.dayrule_fixed30` 을 누르면 같은 자리가 「기준 30일」·「10,333원」 으로 바뀌고 `01.dayrule_fixed30` 이 `aria-pressed="true"` 다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-002, UX-multi-unit-utility-splitter-i3-01 3절 문구.
>
> ### TC-multi-unit-utility-splitter-i3-004 눈금이 줄거나 퇴실일이 범위 밖이면 칸 옆 오류 문구가 보이고 금액과 복사가 막힌다
> verifies: AC-multi-unit-utility-splitter-i3-003; oracle: integration
>
> - 전제·동작·관측: 눈금 기준 입력에서 첫 `01.meter_moveout` 을 1090 으로 바꾸면 첫 `01.meter_error` 가 「퇴실일 눈금이 지난 정산 눈금보다 작습니다. 지난 정산 눈금보다 크거나 같은 값을 넣어 주세요.」 이고 `01.meter_moveout` 이 `aria-invalid="true"` 이며 `aria-describedby` 가 그 문장을 가리킨다. `01.result_blocked` 가 「표시한 칸을 고치면 퇴실 몫이 나옵니다.」 이고 `01.result_share`·`01.result_unit_price`·`01.reference_note` 가 없으며 `01.notice_empty` 가 「퇴실 몫이 나오면 여기에 안내 문자가 만들어집니다.」, `01.notice_copy` 가 `disabled` 다. 새 페이지에서 일수 기준 입력을 넣고 `01.moveout_date` 를 2026-11-30 으로 바꾸면 `01.date_error` 가 「퇴실일이 일할 시작일보다 앞서거나 다른 달입니다. 시작일과 같은 달의 시작일 이후 날짜를 넣어 주세요.」 이고 `01.moveout_date` 가 `aria-invalid="true"` 이며, 금액·복사는 위와 같이 막힌다. 2027-01-05 로 바꿔도 `01.start_date` 는 2026-12-01 그대로이고 같은 문구와 막힘이 보인다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-003, UX-multi-unit-utility-splitter-i3-01 2절 error·3절 문구, ADR-0003 6절.
>
> ### TC-multi-unit-utility-splitter-i3-005 눈금 기준 입력의 안내 문자 복사가 근거 문구 전체를 클립보드에 쓰고 복사 완료를 보인다
> verifies: AC-multi-unit-utility-splitter-i3-004; oracle: integration
>
> - 전제·동작·관측: `clipboard-read`·`clipboard-write` 권한을 준 Chromium 에서 `/moveout` 에 눈금 기준 입력을 넣으면 `01.notice_preview` 의 글이 아래 클립보드 줄과 같다. `01.notice_copy` 를 누르면 `navigator.clipboard.readText()` 값을 `'\n'` 으로 나눈 줄이 「201호 퇴실 공과금 정산 안내」「퇴실일 2026-12-10」「전기 눈금 기준」「지난 고지서 90,000원·450kWh, 단가 200원/kWh」「눈금 1100→1160, 사용량 60kWh」「퇴실 몫 12,000원」「사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.」「계산한 곳 <페이지 origin>/moveout」 순서다(시험 빌드는 `SDLC_SITE_URL` 이 없어 `location.origin` 을 쓴다, ADR-0003 2절). `01.notice_copied` 가 「복사했습니다」 이고 role 이 status 이며 `01.notice_copy_error`·`01.copy_fallback` 은 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-004, ADR-0003 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i3-006 buildMoveoutNotice 가 본문 틀 줄대로 눈금·일수·둘 다 안내 문자를 낸다
> verifies: AC-multi-unit-utility-splitter-i3-004; oracle: integration
>
> - 전제·동작·관측: 눈금 기준 입력의 `calcMoveout` 결과로 `buildMoveoutNotice(result, 'https://example.test/moveout')` 를 부르면 `'\n'` 으로 나눈 줄이 TC-005 의 여덟 줄과 같고 마지막 두 줄이 `MOVEOUT_REFERENCE_NOTE` 와 「계산한 곳 https://example.test/moveout」 이다. 일수 기준 입력(actual)이면 「102호 퇴실 공과금 정산 안내」「퇴실일 2026-12-10」「수도 거주 일수 기준(당월 일수)」「한 달 몫 31,000원, 거주 10일(2026-12-01~2026-12-10), 기준 31일」「퇴실 몫 10,000원」 다음 같은 끝 두 줄이고, fixed30 이면 「수도 거주 일수 기준(30일 고정)」「…, 기준 30일」「퇴실 몫 10,333원」 이다. TC-002 의 둘 다 결과면 「전기 몫 12,000원」「수도 몫 3,000원」「퇴실 몫 합계 15,000원」 줄이 있고 「퇴실 몫 12,000원」 줄은 없다. `moveoutPageUrl('https://hosil-utility-split.web.app')` 은 'https://hosil-utility-split.web.app/moveout', `moveoutPageUrl(undefined)` 는 null 이다(vitest). 근거: AC-multi-unit-utility-splitter-i3-004, ADR-0003 6절 시그니처.
>
> ### TC-multi-unit-utility-splitter-i3-007 클립보드 쓰기가 거절되면 실패 문구와 본문 전체 글 칸이 보이고 복사 완료는 없다
> verifies: AC-multi-unit-utility-splitter-i3-005; oracle: integration
>
> - 전제·동작·관측: `addInitScript` 로 `navigator.clipboard.writeText` 가 늘 reject 하는 컨텍스트에서 `/moveout` 에 눈금 기준 입력을 넣고 `01.notice_copy` 를 누르면 `01.notice_copy_error` 가 「복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.」 이고 role 이 alert 이며 `01.notice_copy` 의 `aria-describedby` 가 그 문구를 가리킨다. `01.copy_fallback` 은 `readonly` 인 글 칸이고 라벨이 「복사할 안내 문구」 이며 값이 TC-005 의 여덟 줄과 같고(`01.notice_preview` 글과 같다), 포커스가 그 칸에 있고 선택 범위가 글 전체(`selectionStart` 0, `selectionEnd` 값 길이)다. `01.notice_copied` 는 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-005, ADR-0003 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i3-008 퇴실 페이지와 정산 입력 화면이 서로 링크로 열리고 다시 연 퇴실 페이지는 비어 있다
> verifies: AC-multi-unit-utility-splitter-i3-006; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에 눈금 기준 입력을 넣은 뒤 `01.main_link`(「매달 호실 정산하기」)를 누르면 주소가 `/` 이고 `i2.01.bill_total` 과 `i2.01.unit_row` 가 보인다. 그 화면 본문 끝의 `02.moveout_link` 가 「퇴실 일할 계산기」 이고 그것을 누르면 주소가 `/moveout` 이며 `01.unit_name`·`01.moveout_date`·첫 `01.bill_total`·첫 `01.bill_usage`·첫 `01.meter_prev`·첫 `01.meter_moveout` 값이 모두 비어 있고 `01.utility_electric`·`01.basis_meter` 가 `aria-pressed="true"`, `01.result_empty` 가 보인다. `localStorage`·`sessionStorage` 어디에도 「201호」·「1160」 값이 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-006, UXDR-0003, ADR-0003 2절.
>
> ### TC-multi-unit-utility-splitter-i3-009 퇴실 페이지 구독 안내 줄에서 가격 화면을 열면 가격·출시 예정·사전 등록 입력이 보인다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: integration
>
> - 전제·동작·관측: `/moveout` 의 `01.sub_notice` 가 「본 정산표 안에서 여러 호실의 입주·퇴실 날짜를 반영하는 기능은 월 4,900원·연 39,000원 구독으로 출시 예정입니다.」 이고 `01.pricing_link` 가 「구독 안내 보기」 다. `01.pricing_link` 를 누르면 주소가 `/pricing?source=moveout` 이고 `i2.03.plan_monthly` 가 「월 4,900원」, `i2.03.plan_yearly` 가 「연 39,000원」 을 담으며 `i2.03.coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」, `i2.03.prereg_email` 이 보이고 `i2.03.plan_selected` 는 없다. 그 화면의 「계산으로 돌아가기」 링크 href 가 `/moveout` 이고, `/pricing` 을 바로 열면 같은 링크 href 가 `/` 다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-007, UX-multi-unit-utility-splitter-i3-01 3절 문구.
>
> ### TC-multi-unit-utility-splitter-i3-010 정적 빌드의 퇴실 페이지 머리에 제목·설명이 있고 noindex 가 없으며 사이트맵에 주소가 있다
> verifies: AC-multi-unit-utility-splitter-i3-008; oracle: integration
>
> - 전제·동작·관측: CIC-0012 빌드 단계가 만든 `apps/web/out/moveout.html` 을 읽으면 `<title>` 이 「퇴실 공과금 일할 계산기 | 호실 공과금 정산기」 이고(「퇴실 공과금 일할 계산기」 포함) `meta[name=description]` 의 content 가 비어 있지 않으며 「퇴실 공과금 일할 계산기」 또는 「퇴실」 을 담고, `meta[name=robots]`·`meta[name=googlebot]` 가운데 content 에 `noindex` 가 든 것이 없다. 스크립트를 실행하지 않은 HTML 본문에 h1 「퇴실 공과금 일할 계산기」 와 「계산 방법」 절 글이 들어 있다. `apps/web/out/sitemap.xml` 의 `<loc>` 가운데 경로가 `/moveout` 으로 끝나는 것이 하나 있다(vitest, 파일 읽기). 근거: AC-multi-unit-utility-splitter-i3-008, ADR-0003 2절.
>
> ### TC-multi-unit-utility-splitter-i3-011 퇴실 페이지 노출에 moveout_view 가 한 번 나고 검색 referrer 일 때만 moveout_organic_view 가 함께 난다
> verifies: AC-multi-unit-utility-splitter-i3-001; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-01, EVT-multi-unit-utility-splitter-i3-06
>
> - 전제·동작·관측: 동의를 마친 컨텍스트에서 `page.goto('/moveout', { referer: 'https://www.google.com/' })` 로 열면 `moveout_view` 와 `moveout_organic_view` 가 한 번씩 나고 params 가 비어 있다. referer 없이 연 새 페이지와 `https://www.google.com/` referer 로 `/moveout?utm_medium=cpc` 를 연 페이지에서는 `moveout_view` 만 한 번 나고 `moveout_organic_view` 가 없다. 동의 전 새 컨텍스트에서 `https://search.naver.com/` referer 로 열면 이벤트 항목이 없고 `googletagmanager.com` 요청이 0건이다. 같은 페이지에서 `[data-sdlc-consent=accept]` 를 누르면 그 순간 `moveout_view`·`moveout_organic_view` 가 한 번씩 난다. 새 컨텍스트에서 거절(`i2.01.consent_reject`)을 누르면 끝까지 이벤트가 없다(Playwright). 근거: EVT-multi-unit-utility-splitter-i3-01·06, MET-multi-unit-utility-splitter-i3-02·03.
>
> ### TC-multi-unit-utility-splitter-i3-012 퇴실 몫이 처음 보일 때 moveout_calc_complete, 복사 성공 때 moveout_notice_copy 가 나고 오류·복사 실패에는 나지 않는다
> verifies: AC-multi-unit-utility-splitter-i3-001, AC-multi-unit-utility-splitter-i3-002, AC-multi-unit-utility-splitter-i3-003, AC-multi-unit-utility-splitter-i3-004, AC-multi-unit-utility-splitter-i3-005; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-02, EVT-multi-unit-utility-splitter-i3-03
>
> - 전제·동작·관측: 동의 뒤 `/moveout` 에서 눈금 기준 입력의 퇴실일 눈금을 1090 으로 넣으면(오류) `moveout_calc_complete` 가 없다. 1160 으로 고치면 `moveout_calc_complete` 가 한 번, params 가 `{ basis: 'meter', utility: 'electric' }`(`day_rule` 칸 없음)이고, 1170 으로 다시 바꿔도 더 나지 않는다. 클립보드 권한을 준 채 `01.notice_copy` 를 누르면 `moveout_notice_copy` 가 같은 params 로 한 번 난다. 두 이벤트 params 어디에도 「201호」·날짜·눈금·금액·안내문 글자가 없다. 새 페이지에서 일수 기준 입력에 `01.dayrule_fixed30` 을 고르면 `moveout_calc_complete` params 가 `{ basis: 'days', utility: 'water', day_rule: 'fixed30' }` 다. `writeText` 가 reject 하는 새 컨텍스트에서 동의 뒤 눈금 기준 입력으로 `01.notice_copy` 를 누르면 `moveout_notice_copy` 가 없다. 동의 전 새 컨텍스트에서 눈금 기준 입력을 넣고 복사한 뒤 동의하면 그 순간 `moveout_calc_complete` 는 한 번 나고 `moveout_notice_copy` 는 없다(Playwright). 근거: EVT-multi-unit-utility-splitter-i3-02·03, MET-multi-unit-utility-splitter-i3-01.
>
> ### TC-multi-unit-utility-splitter-i3-013 매달 호실 정산하기 클릭 뒤 같은 탭 30분 안의 첫 정산 시작에만 moveout_main_calc_start 가 난다
> verifies: AC-multi-unit-utility-splitter-i3-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-04, EVT-multi-unit-utility-splitter-i3-05
>
> - 전제·동작·관측: 동의를 마친 저장소 빈 컨텍스트에서 `/moveout` 의 `01.main_link` 를 누르면 `moveout_to_main_click` 이 params 없이 한 번 나고 `sessionStorage['muus.moveout_ref.v1']` 에 시각이 써진다. 열린 `/` 에서 첫 `i2.01.unit_curr` 에 1100 을 넣으면 `calc_start` 와 `moveout_main_calc_start` 가 한 번씩 나고 두 params 가 같으며(`utility`·`method` 값) 표지가 지워진다. 다른 `i2.01.unit_curr` 를 더 바꿔도 `moveout_main_calc_start` 는 다시 나지 않는다. 퇴실 페이지를 거치지 않고 `/` 를 바로 연 새 컨텍스트와, `addInitScript` 로 `muus.moveout_ref.v1` 에 31분 전 시각을 넣은 새 컨텍스트에서는 `calc_start` 가 나도 `moveout_main_calc_start` 가 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i3-04·05, MET-multi-unit-utility-splitter-i3-02.
>
> ### TC-multi-unit-utility-splitter-i3-014 퇴실 페이지에서 연 가격 화면에 moveout_pricing_view, 그 화면의 사전 등록 성공에 moveout_preregister_submit 이 난다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-07, EVT-multi-unit-utility-splitter-i3-08
>
> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 동의 뒤 `/moveout` 의 `01.pricing_link` 를 누르면 `/pricing?source=moveout` 에서 `pricing_view`(`{ source: 'moveout' }`)와 `moveout_pricing_view`(params 없음)가 한 번씩 나고 `pricing_view`(`{ source: 'page' }`)는 없다. `abc@` 제출에는 두 등록 이벤트가 모두 없다. `owner@example.com` 을 제출해 `i2.03.prereg_done` 이 보이면 `preregister_submit`(`{ plan: 'none' }`)과 `moveout_preregister_submit`(`{ plan: 'none' }`)이 한 번씩 나고 params 어디에도 이메일 값이 없으며 에뮬레이터에 `{ email: 'owner@example.com', plan: null }` 문서가 하나 생긴다. 새 컨텍스트에서 동의 뒤 `/pricing` 을 바로 열어 `owner2@example.com` 을 저장하면 `pricing_view`(`{ source: 'page' }`)와 `preregister_submit` 만 나고 `moveout_pricing_view`·`moveout_preregister_submit` 은 없다(페이지 이동을 넘어 모은 dataLayer, Playwright, 에뮬레이터). 근거: EVT-multi-unit-utility-splitter-i3-07·08, MET-multi-unit-utility-splitter-i3-04.
>
> ### TC-multi-unit-utility-splitter-i3-015 운영 배포본의 퇴실 페이지에서 연 가격 화면의 사전 등록 한 건이 실제로 저장되고 집계된다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: device_manual; phase: post_deploy; web-path: /moveout
>
> - (사람이 S6 배포 뒤 서명한다. 이 task 는 쓰지 않는다.)

## 3. 테스트 계획 4절 실행 환경

> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0003 7절 CIC-0012). 둘 다 CIC-0010 단위 시험에서 경로로 빠지고 CIC-0012(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0003 7절 CIC-0012 명령 그대로. Firestore 에뮬레이터(`firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter`) 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트 TC(011~014)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다. 시험 빌드는 `SDLC_SITE_URL` 을 주지 않는다(TC-005 의 「계산한 곳」 줄이 페이지 origin 을 쓴다).
> - TC-010 은 빌드 단계 뒤에 도는 vitest 인수 시험이 `apps/web/out/` 파일을 읽는다. 빌드가 없으면 실패로 둔다(건너뛰지 않는다).
> - 브라우저: Playwright Chromium. 클립보드 권한 `clipboard-read`·`clipboard-write`. 뷰포트 390×844. 정적 서버는 확장자 없는 `/moveout` 을 `moveout.html` 로 연다(ADR-0003 7절). `workers: 1` 이고 가격 화면 시험은 시험마다 앞에서 에뮬레이터 문서를 비운다.
> - 도구 판: Node·firebase·firebase-tools 판과 Java 21(`.tool-versions` `java zulu-21.54.109`)은 2차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.

## 4. 테스트 계획 5절 회귀 보존

> - 1차 에픽 테스트 계획 TC-multi-unit-utility-splitter-001~020 과 2차 에픽 테스트 계획 TC-multi-unit-utility-splitter-i2-001~016 인수 시험은 이번 에픽에서도 그대로 green 이어야 한다. 이번 증분은 본 정산기의 입력·계산·저장 키·안내문·정산 파일·가격 안내 문구·2차 이벤트 이름과 뜻을 바꾸지 않는다(ADR-0003 2절, UXDR-0003).
> - 2차 Key 문자열과 `uxKeys` 의 2차·1차 항목은 그대로다(UXDR-0003 대안 B 거절). 이번 증분 task 는 2차 시험의 Key 를 고치지 않는다.

## 5. 테스트 계획 N절 해당 줄

> - `baseline: green` 없음: 퇴실 페이지·`/pricing?source=moveout`·정산 입력 화면의 퇴실 링크·`moveout_` 이벤트·빌드 결과의 `/moveout` 은 모두 새것이라 구현 전에는 모든 TC 가 red 다. TC-009 의 가격 화면 요소는 이미 있지만 `01.pricing_link` 를 눌러 들어가야 보이므로 함께 red 다.
> - TC-011 의 오가닉 판정 검색 엔진 목록 전체(daum·bing·yahoo·duckduckgo·zum, 하위 도메인)는 `isOrganicSearchLanding` 단위 시험(CIC-0010, 구현 task 몫)이 볼 일이라 인수 시험은 google·naver 와 `utm_medium` 제외만 본다.
> - 호실 이름이 빈 채 다른 칸이 찬 경우의 문구는 ADR-0003 N절 상류 확인 요청이 열려 있어 이 계획은 시험하지 않는다. 답이 나오면 그 문구를 보는 TC 를 더한다.

## 6. ADR-0003 6절 관측 방법

- 원본: Product `decisions/adr/0003-moveout-page.md` (git_blob `555c72327cace70d825f509ee1dee7080e3cb2ec`). 시그니처 전문은 `./TASK-0a.md` 2절에 같은 원문 사본이 있다.

> - 계산·검사: `calcMoveout` 반환값(단위 시험), 화면에서는 `01.result_unit_price`·`01.result_usage`·`01.result_days`·`01.result_basis_days`·`01.result_share`·`01.result_total`·`01.reference_note` 글자, 오류 때 `01.meter_error`·`01.date_error` 글자와 `01.result_blocked` 가 있고 `01.result_share` 가 없음, `01.notice_copy` 의 `disabled`.
> - 안내 문자: `buildMoveoutNotice` 반환 문자열(단위 시험), 화면에서는 `01.notice_preview` 글자. 복사 성공은 clipboard 권한을 준 뒤 `navigator.clipboard.readText()` 값과 `01.notice_copied`, 실패는 `addInitScript` 로 `writeText` 를 reject 하게 바꾼 뒤 `01.notice_copy_error`·`01.copy_fallback` 의 `value`, `01.notice_copied` 없음(ADR-0002 와 같은 방식).
> - 서로 잇기: `01.main_link` 클릭 뒤 주소 `/` 와 2차 Key `ux.multi_unit_utility_splitter_i2.01.*` 요소, `02.moveout_link` 클릭 뒤 주소 `/moveout` 과 `01.unit_name` 의 빈 값. `01.pricing_link` 클릭 뒤 주소 `/pricing?source=moveout` 과 2차 Key `03.plan_monthly`·`03.plan_yearly`·`03.coming_soon`·`03.prereg_email`.
> - 검색 노출: 정적 빌드 결과 `apps/web/out/moveout.html` 의 `<title>`·`meta[name=description]`·`meta[name=robots]` 없음, `apps/web/out/sitemap.xml` 의 `/moveout` 주소.
> - 이벤트: 동의 뒤 `window.dataLayer` 에 쌓인 `['event', name, params]` 항목(ADR-0001 6절). `moveout_organic_view` 는 `page.goto(url, { referer: 'https://www.google.com/' })` 로 연 경우와 referer 없이 연 경우를 견준다. `moveout_main_calc_start` 는 `01.main_link` 를 누른 뒤 같은 탭에서 이번 달 눈금을 입력해 본다.

## 7. Key 이름 규칙

- 이번 에픽 이름은 `./TASK-0a.md` 3절 규칙대로 TASK-0a 가 `uxKeys` 에 더한다(예: `uxKeys.multiUnitUtilitySplitterI301NoticeCopy`, `uxKeys.multiUnitUtilitySplitterI302MoveoutLink`). 2차 이름은 `uxKeys.multiUnitUtilitySplitterI2…` 그대로다(예: `i2.01.consent_reject` → `uxKeys.multiUnitUtilitySplitterI201ConsentReject`, `i2.03.pricing_back` → `uxKeys.multiUnitUtilitySplitterI203PricingBack`).
- 2차 도우미(`apps/web/e2e/support/app.ts`): `byKey`, `clickVisible`, `fillVisible`, `acceptConsent`, `trackAnalytics`, `eventParams`, `readDataLayer`, `newTrackedContext`, `denyClipboardWrite` 를 그대로 쓴다. 에뮬레이터 도우미는 `apps/web/e2e/support/emulator.ts`·`apps/web/test/acceptance/support/emulator.ts` 다.
