# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구 전체·Key 표·DESIGN.md 는 `../brief.md` 4.1·4.6·4.7절 사본을 본다.

## 1. 이 task 가 green 으로 만드는 TC

- 원본: Product `epics/multi-unit-utility-splitter-i3/test-plan.md` (git_blob `94b08e42810fcf81234255d62f6752d81620ef02`). 테스트 계획 1절 범위와 전략(기준 입력 정의)·4절 실행 환경 원문은 `./TASK-0d.md` 1·3절 사본과 같다.
- 시험 파일(TASK-0d 가 쓴다): `apps/web/test/acceptance/i3-moveout.test.ts`(TC-002·006), `apps/web/test/acceptance/i3-build.test.ts`(TC-010), `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-001·003·004·005·007), `apps/web/e2e/acceptance/i3-moveout-events.spec.ts`(TC-011·012).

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

## 2. ADR-0003 2절(이 task 해당 줄)

- 원본: Product `decisions/adr/0003-moveout-page.md` (git_blob `555c72327cace70d825f509ee1dee7080e3cb2ec`). 6절 시그니처 전문은 `./TASK-0a.md` 2절 사본과 같고, 이 task 는 그 가운데 `lib/moveout*.ts`·`lib/analytics.ts` 의 `onConsentChange`·`app/moveout/page.tsx`·`components/moveout-calculator.tsx`·`components/moveout-notice-panel.tsx`·`components/consent-banner.tsx`·`app/sitemap.ts`·`app/llms.txt/route.ts` 를 맡는다.

> **결정**: 퇴실 페이지는 `apps/web/app/moveout/page.tsx`(라우트 `/moveout`)의 정적 내보내기 페이지로 두고, 계산과 안내 문자는 새 순수 모듈 `lib/moveout.ts`·`lib/moveout-notice.ts` 로 브라우저 안에서 끝내며, hypothesis 지표 가운데 이벤트 이름 하나로 셀 수 없는 것은 클라이언트가 판정 조건을 직접 확인해 내는 `moveout_` 파생 이벤트로 센다.
>
> - 기존 모듈을 넓히지 않는다: `SettlementInput`·`splitBill`·`buildNoticeText` 와 저장 키(`muus.settlement.v1`·`muus.draft.v1`)는 손대지 않는다. 퇴실 입력은 어떤 저장소에도 쓰지 않고 서버로도 보내지 않는다(AC-i3-006 빈 입력, venture-brief A-09). 다시 열면 빈 칸이다.
> - 계산(정수 연산, 원 단위 아래 버림):
>   - 눈금: 사용량 = 퇴실일 눈금 − 지난 정산 눈금, 몫 = `floor(고지서 총액 × 사용량 ÷ 고지서 사용량)`. 단가는 표시용으로만 `floor(고지서 총액 ÷ 고지서 사용량)` 원이다(몫은 단가를 먼저 버리지 않은 정확한 비례다). 기준 입력이면 단가 200원, 사용량 60, 몫 12,000원(AC-i3-001). 입력 상한은 ADR-0001 의 `MAX_BILL_TOTAL`·`MAX_READING` 이라 곱이 2^53 안에 든다.
>   - 거주 일수: 거주 일수 = 시작일과 퇴실일을 모두 넣어 센 날 수, 기준 일수 = 퇴실일이 속한 달의 날 수(actual) 또는 30(fixed30), 몫 = `floor(한 달 몫 × 거주 일수 ÷ 기준 일수)`. 기준 입력이면 10,000원(actual)·10,333원(fixed30)(AC-i3-002). 날짜는 `YYYY-MM-DD` 문자열을 UTC 날짜로만 다뤄 시간대에 흔들리지 않는다.
>   - 둘 다: 공과금마다 따로 계산하고 합계는 두 몫의 합이다. 방식·기준 일수·시작일은 두 공과금에 같게 쓴다(spec N절).
>   - 검사: 퇴실일 눈금 < 지난 정산 눈금이면 `meter_decreased`(공과금마다), 거주 일수 방식에서 두 날짜가 다 있고 퇴실일이 시작일보다 앞서거나 다른 달이면 `date_out_of_range` 다(AC-i3-003). 오류가 하나라도 있으면 금액 없이 오류만 돌려준다. 필요한 칸이 비었거나 고지서 사용량·한 달 몫이 0 이면 오류가 아니라 `incomplete` 다(UX-i3-01 1절). 호실 이름은 필수가 아니다(N절 상류 확인 요청).
>   - 일할 시작일 자동 채움은 시작일 칸이 비어 있을 때만 퇴실일이 속한 달 1일로 채운다. 이미 값이 있으면 덮지 않는다. 덮으면 AC-i3-003 의 「퇴실일 2027-01-05(시작일 2026-12-01)」 이 시작일을 2027-01-01 로 바꿔 오류가 나지 않는다.
> - 안내 문자: `buildMoveoutNotice` 한 함수가 미리보기·클립보드·복사 실패 글 칸에 같은 본문을 준다(UX-i3-01 1절 본문 틀). 「계산한 곳」 주소는 페이지 서버 컴포넌트가 빌드 때 `SDLC_SITE_URL`(없으면 옛 별칭 `SITE_BASE_URL`)에 `/moveout` 을 붙여 넘긴다. 빌드 변수가 없으면(로컬·시험 빌드) 클라이언트가 `location.origin + '/moveout'` 을 쓴다. 복사는 2차 `copyText` 그대로(`navigator.clipboard.writeText` 하나, 실패면 글 칸, UXDR-0002·ADR-0002).
> - 검색 노출: `/moveout` 은 정적 내보내기라 제목·설명·라벨·계산 방법 세 줄이 `out/moveout.html` 본문에 들어 있어 검색 엔진이 JS 없이 읽는다. `app/moveout/page.tsx` 의 `metadata` 가 문서 제목(`title.absolute`)·meta description·canonical·Open Graph 를 빌드 때 만들고 `robots` 를 두지 않는다(noindex 없음). schema.org `WebApplication` JSON-LD 를 이 페이지에 빌드 때 넣는다. `FAQPage` 는 1차대로 `/` 에만 있다(퇴실 페이지에는 보이는 질문·답 절이 없어 JSON-LD 와 본문을 어긋나게 만들지 않는다). `app/sitemap.ts` 에 `/moveout` 을 더하고(`/`·`/pricing`·`/moveout`), `app/llms.txt/route.ts` 에 퇴실 페이지 한 줄을 더한다. `robots.ts` 는 그대로다(`/notice` 만 제외). 모두 빌드 단계가 `SDLC_SITE_URL` 로 만든다(AC-i3-008).
> - 지표: 측정 ID 는 `release.json` `analytics.measurement_env` 의 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 로 빌드 때 받고 코드에 적지 않는다. **쿠키 동의 전에는 gtag 를 싣지도, 어떤 이벤트도 보내지도 않는다**(ADR-0001 그대로). 이벤트 정본은 `epics/multi-unit-utility-splitter-i3/analytics-spec.md` 다. 2차 이벤트 이름·매개변수 뜻은 바꾸지 않고 `pricing_view` 의 `source` 값에 `moveout` 하나만 더한다.
>   - MET-03 분자 `moveout_organic_view`: `moveout_view` 를 보낼 때 이 페이지에 들어온 `document.referrer` 의 호스트가 검색 엔진 목록(google·naver·daum·bing·yahoo·duckduckgo·zum)이고 주소에 `utm_medium`·`gclid` 가 없으면 함께 보낸다.
> - 동의 뒤 따라잡기: 「지금 보이고 있는 상태」 를 뜻하는 `moveout_view`(·`moveout_organic_view`)와 `moveout_calc_complete` 는 그 페이지가 열린 채 동의가 granted 로 바뀌면 그때 한 번 보낸다(이미 결과가 보이고 있을 때만). 지난 행동(클릭·복사)은 쌓지 않고 버리는 ADR-0001 규칙 그대로다. 첫 방문자는 동의 띠를 페이지를 본 뒤에 누르므로, 따라잡지 않으면 분모(`moveout_view`·`moveout_calc_complete`)만 빠져 비율이 부풀기 때문이다. 복사는 결과가 보인 뒤에만 되므로 `moveout_notice_copy` 를 낸 페이지 보기는 언제나 `moveout_calc_complete` 도 낸다.
> - 쿠키 동의 띠는 2차 부품 `ConsentBanner` 에 마지막 문장을 받는 선택 prop 하나를 더해 퇴실 페이지에서만 바꾼다(UXDR-0003). 수락 버튼 `data-sdlc-consent="accept"` 와 Key 는 그대로다.

- MET-02 분자 표지의 「쓰는 쪽」(`01.main_link` 클릭 때 `markMoveoutReferral()`)은 이 task 이고 「읽는 쪽」(`calc_start` 자리의 `consumeMoveoutReferral()`)은 TASK-2 다. 아래는 그 원문이다.

> - MET-02 분자 `moveout_main_calc_start`: 「매달 호실 정산하기」 클릭 때 `sessionStorage` `muus.moveout_ref.v1` 에 시각을 쓰고, 정산 입력 화면이 `calc_start` 를 보내는 바로 그 자리에서 그 표지가 30분 안이면 이 이벤트를 함께 한 번 보내고 표지를 지운다. 30분은 GA4 세션 제한 시간이다(같은 탭·같은 세션의 「클릭 뒤 calc_start」).

## 3. UX-i3-01 1절(계산과 검사·본문 틀·동작·문서 머리)

- 원본: Product `epics/multi-unit-utility-splitter-i3/ux/screens/UX-multi-unit-utility-splitter-i3-01.md` (git_blob `4b2c9e067c38814565e01c701fb9a09af0980649`). 상태별 명세·3절 보이는 문구·4절 Key 는 `../brief.md` 4.1절.

> ### 화면 구성(위에서 아래로 한 열)
>
> 1. 머리: 제목 h1 「퇴실 공과금 일할 계산기」, 설명 한 줄, 「매달 여러 호실을 나눈다면」 뒤에 링크 「매달 호실 정산하기」.
> 2. 입력: 호실 이름·퇴실일(두 칸), 공과금 분할 버튼(전기·수도·둘 다), 계산 방식 분할 버튼(눈금·거주 일수). 거주 일수면 그 아래에 일할 시작일과 기준 일수 분할 버튼(당월 일수·30일 고정).
> 3. 공과금 묶음: 고른 공과금마다 흰 면 하나(둘 다면 전기, 수도 순서로 두 면).
>    - 눈금: 고지서 총액(원)·고지서 사용량(전기 kWh, 수도 m³)과 계량기 숫자창 둘(지난 정산 눈금·퇴실일 눈금). 면 제목 아래 「지난 고지서의 건물 전체 값과 이 호실 눈금」.
>    - 거주 일수: 이 호실 한 달 몫(원) 한 칸.
> 4. 결과 면: 계산 근거 줄과 「<호실> 퇴실 몫」 금액, 참고 금액 문장. 계산 버튼이 없고 입력이 바뀔 때마다 다시 계산한다(UXDR-0001 의 바로 계산을 따른다).
> 5. 퇴실 정산 안내 문자: 절 제목, 안내 문자 미리보기(흰 면, 줄바꿈 그대로), 주 행동 「안내 문자 복사」 와 그 옆 결과 문구. 복사 실패면 그 아래 글 칸.
> 6. 구독 안내: 구분선 아래 구독 안내 한 줄과 링크 「구독 안내 보기」.
> 7. 계산 방법: 절 제목과 세 줄 설명(검색 엔진과 처음 온 사람이 읽는 정적 글).
>
> 하단 고정 바는 두지 않는다. 복사 결과 문구와 실패 때 글 칸이 버튼 바로 옆·아래에 붙어야 하기 때문이다(UXDR-0003).
>
> ### 계산과 검사
>
> - 눈금: 단가 = 고지서 총액 ÷ 고지서 사용량(원 단위 아래 버리지 않고 표시는 원 단위), 사용량 = 퇴실일 눈금 − 지난 정산 눈금, 몫 = 사용량 × 단가의 원 단위 아래를 버린 값. 근거 줄: 「단가 <단가>원/<단위>」 옆에 「<총액>원 ÷ <사용량><단위>」, 「사용량 <n><단위>(<지난>→<퇴실일>)」 옆에 「<n> × <단가>원」.
> - 거주 일수: 거주 일수 = 일할 시작일부터 퇴실일까지 양끝을 넣은 날 수, 기준 일수 = 당월 일수(퇴실일이 속한 달의 날 수) 또는 30, 몫 = 한 달 몫 × 거주 일수 ÷ 기준 일수의 원 단위 아래를 버린 값. 근거 줄: 「거주 <n>일」 옆에 「<시작일>~<퇴실일>」, 「기준 <n>일」 옆에 「<한 달 몫>원 × <n>일 ÷ <기준>일」.
> - 둘 다: 공과금마다 근거 줄과 「<전기|수도> 몫」 을 두고 맨 아래에 「<호실> 퇴실 몫 합계」 를 둔다. 계산 방식·기준 일수·일할 시작일은 두 공과금에 같게 쓴다.
> - 일할 시작일은 퇴실일을 넣으면 그 달 1일로 채운다. 사용자가 바꿀 수 있다.
> - 퇴실일 눈금 < 지난 정산 눈금이면 그 숫자창을 오류 테두리(2px)로 바꾸고 눈금 두 칸 아래에 눈금 오류 문장을 붙인다(AC-i3-003).
> - 퇴실일이 일할 시작일보다 앞서거나 다른 달이면(거주 일수 방식) 퇴실일 칸을 오류 테두리로 바꾸고 바로 아래에 날짜 오류 문장을 붙인다(AC-i3-003).
> - 오류가 하나라도 있으면 결과 면은 금액 없이 「표시한 칸을 고치면 퇴실 몫이 나옵니다.」 만 보이고, 안내 문자 미리보기 대신 안내 문자 빈 문장이 보이며 「안내 문자 복사」 는 비활성이다.
> - 필요한 칸이 비었거나 고지서 사용량·한 달 몫이 0 이면 오류가 아니라 결과 빈 문장(empty)으로 둔다. 숫자 칸은 숫자 키패드이고 금액은 천 단위 쉼표로 보인다.
>
> ### 안내 문자 본문 틀
>
> 미리보기, 클립보드 복사, 실패 때 글 칸이 모두 같은 본문을 쓴다. `<…>` 는 계산 값이고 대괄호 줄은 조건부다.
>
> ```text
> <호실 이름> 퇴실 공과금 정산 안내
> 퇴실일 <YYYY-MM-DD>
> [공과금마다, 눈금] <전기|수도> 눈금 기준
> [공과금마다, 눈금] 지난 고지서 <총액>원·<사용량><단위>, 단가 <단가>원/<단위>
> [공과금마다, 눈금] 눈금 <지난>→<퇴실일>, 사용량 <n><단위>
> [공과금마다, 거주 일수] <전기|수도> 거주 일수 기준(<당월 일수|30일 고정>)
> [공과금마다, 거주 일수] 한 달 몫 <금액>원, 거주 <n>일(<시작일>~<퇴실일>), 기준 <n>일
> [공과금 하나] 퇴실 몫 <금액>원
> [둘 다] <전기|수도> 몫 <금액>원  (공과금마다)
> [둘 다] 퇴실 몫 합계 <금액>원
> 사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.
> 계산한 곳 <이 화면 주소>
> ```
>
> - 「계산한 곳」 줄의 주소는 빌드 때 받은 운영 주소(`SDLC_SITE_URL`)에 이 화면 경로를 붙인 값이다. 아트보드의 `https://hosil-utility-split.web.app/moveout` 는 예시다.
> - 날짜는 `YYYY-MM-DD`, 금액은 `Intl.NumberFormat('ko-KR')` 천 단위 쉼표, 눈금은 쉼표 없이 계량기 숫자 그대로 적는다.
>
> ### 동작
>
> - 「안내 문자 복사」: 본문을 클립보드에 쓴다. 성공하면 버튼 옆에 확인 아이콘과 「복사했습니다」 를 `role=status` 로 보인다(3초 뒤 사라진다). 실패하면(권한 거부, API 없음) 버튼 옆에 복사 실패 문구를 `role=alert` 로 보이고 그 아래에 「복사할 안내 문구」 라벨과 본문 전체가 든 읽기 전용 글 칸(`textarea readonly`)을 펼친다. 글 칸에 포커스를 옮기고 전체를 선택해 둔다. 이때 「복사했습니다」 는 보이지 않는다(AC-i3-005, UXDR-0002 와 같은 방식).
> - 「매달 호실 정산하기」: 정산 입력 화면(UX-i3-02, 주소 `/`)을 연다. 퇴실 입력을 넘기지 않는다(spec N절).
> - 「구독 안내 보기」: 가격 화면(UX-i3-03)을 연다. 가격 화면이 퇴실 페이지에서 왔음을 아는 방법(제안 `/pricing?source=moveout`)은 엔지니어 ADR 이 정한다.
> - 퇴실 입력은 브라우저 저장소에 남기지 않는다. 다시 열면 빈 칸이다(AC-i3-006 「입력이 빈 상태로 열린다」, spec N절). 서버로도 보내지 않는다.
> - 쿠키 동의 띠는 정산 입력 화면과 같은 부품이다. 이 화면에서는 띠 본문 마지막 문장만 「퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다.」 로 바꾼다. 수락 버튼의 `data-sdlc-consent="accept"` 와 두 버튼의 Key 는 2차 증분 부품 그대로다(UXDR-0003).
>
> ### 문서 머리(AC-i3-008)
>
> - 문서 제목: 「퇴실 공과금 일할 계산기 | 호실 공과금 정산기」
> - meta description: 「달 중간에 나가는 호실의 전기·수도 몫을 사설 계량기 눈금이나 거주 일수로 나눠 계산하고 퇴실 정산 안내 문자를 복사합니다.」
> - `noindex` 를 두지 않고 사이트맵에 이 주소를 넣는다. 메타·사이트맵을 무엇이 만드는지는 엔지니어 ADR 이 정한다.

- UX-i3-01 N절: 「화면 폭이 넓으면 내용 열을 최대 480px 로 가운데 둔다(DESIGN.md Layout).」

## 4. analytics-spec 해당 이벤트

- 원본: Product `epics/multi-unit-utility-splitter-i3/analytics-spec.md` (git_blob `aa06c68f8dbcff7d5edcc4a42c058b1e549440c5`)

> 개인을 알아볼 수 있는 값(호실 이름·날짜·눈금·금액·안내문 글자·이메일)은 어떤 매개변수에도 넣지 않는다.
>
> ### EVT-multi-unit-utility-splitter-i3-01 퇴실 페이지 노출
> 매개변수: 없음
> 세는 시점: `/moveout` 이 화면에 들어온 순간 페이지 보기당 한 번. 동의 전에 열렸으면 그 페이지가 열린 채 동의가 granted 로 바뀐 순간 한 번 보낸다(지금 보이는 상태라서다. ADR-0003 2절 「동의 뒤 따라잡기」).
>
> ### EVT-multi-unit-utility-splitter-i3-02 퇴실 계산 완료(North Star 분모)
> 매개변수: `basis`=meter|days, `utility`=electric|water|both, `day_rule`=actual|fixed30(거주 일수 방식일 때만. 눈금 방식이면 이 칸을 보내지 않는다)
> 세는 시점: 입력이 바뀌어 `calcMoveout` 이 처음 ok 가 돼 퇴실 몫이 결과 면에 보인 순간 페이지 보기당 한 번. 입력 오류(AC-i3-003)나 빈 칸으로 금액이 없으면 보내지 않는다. 결과가 보이는 채 동의가 granted 로 바뀌면 그 순간 한 번 보낸다.
>
> ### EVT-multi-unit-utility-splitter-i3-03 퇴실 정산 안내 문자 복사(North Star 분자)
> 매개변수: `basis`·`utility`·`day_rule`(EVT-02 와 같은 값과 규칙)
> 세는 시점: 「안내 문자 복사」 가 클립보드 쓰기에 성공한 순간. 복사 실패(AC-i3-005)에는 보내지 않는다. 안내문 글자와 금액·호실 이름은 싣지 않는다. 복사는 결과가 보일 때만 되므로 이 이벤트를 낸 페이지 보기는 EVT-02 도 낸다.
>
> ### EVT-multi-unit-utility-splitter-i3-04 「매달 호실 정산하기」 클릭
> 매개변수: 없음
> 세는 시점: 퇴실 페이지의 「매달 호실 정산하기」 링크를 누른 순간. 같은 순간 `sessionStorage` `muus.moveout_ref.v1` 에 시각을 쓴다(EVT-05 판단용).
>
> ### EVT-multi-unit-utility-splitter-i3-06 오가닉 검색으로 들어온 퇴실 페이지 노출(MET-03 분자)
> 매개변수: 없음
> 세는 시점: EVT-01 을 보내는 순간 그 페이지에 들어온 `document.referrer` 의 호스트가 검색 엔진 목록(google·naver·daum·bing·yahoo·duckduckgo·zum)이고 주소에 `utm_medium`·`gclid` 가 없으면 함께 한 번. GA4 기본 채널 그룹 Organic Search 를 흉내 낸 값이다. 검색 referrer 가 있어야 나서 S6 스모크가 일으키지 않는다(flow).
>
> ## 2. 동의 전에는 보내지 않는다(쿠키 동의 배너)
>
> GA4 를 쓰므로 첫 방문 하단에 쿠키 동의 띠가 붙는다(퇴실 페이지는 마지막 문장만 「퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다.」). 동의 전에는 gtag 스크립트를 싣지 않고 어떤 이벤트도 보내지 않는다. 거절하면 끝까지 보내지 않는다.
> 동의 전에 일어난 행동(클릭·복사)의 이벤트는 쌓아 두었다가 나중에 보내지 않고 버린다. 동의한 순간에도 보이고 있는 상태(EVT-01·06 페이지 노출, EVT-02 결과 표시)만 그 순간 한 번 보낸다. 수락 버튼은 `data-sdlc-consent="accept"` 를 달아 S6 스모크가 찾는다.

## 5. 지금 코드에서 이어 쓸 것

- `lib/format.ts` 의 `formatWon`(천 단위 쉼표와 「원」), `lib/clipboard.ts` 의 `copyText`(거절이면 false), `lib/analytics.ts` 의 `track`·`getConsent`·`setConsent`·`subscribeConsent`, `lib/split.ts` 의 `MAX_BILL_TOTAL`·`MAX_READING`, `lib/settlement-file.ts` 의 `MAX_UNIT_NAME_LENGTH`(40). `lib/site.ts` 의 `siteUrl()` 은 기본 주소로 물러서므로 「계산한 곳」 에 쓰지 않는다(TC-005 는 시험 빌드에서 페이지 origin 을 기대한다).
- 2차 화면의 계량기 숫자창·분할 버튼·복사 실패 글 칸 모양은 `components/settlement/unit-row.tsx`·`components/notice-card.tsx` 에 있다. 같은 재료를 쓴다(DESIGN.md 「퇴실 페이지(3차 증분)」 줄, 새 색·크기 토큰 없음).
