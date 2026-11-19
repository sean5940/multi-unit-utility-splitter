# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-0d 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 표와 DESIGN.md 는 `../brief.md` 4절 사본을 본다. TASK-1·TASK-2 context 도 TC 원문으로 이 파일 2절을 가리킨다. ADR-0008 6절 시그니처 전문과 Key 13개의 상수 이름은 `TASK-0a.md` 2·3절이다.

- 원본: Product `epics/epic-20261119/test-plan.md` (git_blob `24f5c5bac3c6ef53652cf3a2f6ca04296520c351`). 머리말 원문: 「lite 경로라 AC 마다 TC 하나(001~008)를 두고 전제·동작·관측을 한 줄 묶음으로 적는다. 브라우저 없이 볼 수 있는 둘(`ui_lint` 명령 결과, 배치 속성 순수 함수)은 TC 둘(009·010)로 따로 둔다. `baseline: green` 은 TC-007·008 에만 달았고 `phase: post_deploy` 를 단 TC 는 없다(N절).」 코드 앵커는 테스트 이름 앞머리의 TC-ID 다(예: `test('TC-epic-20261119-001 …', …)`).

## 1. 테스트 계획 1절 범위와 전략

> - 기준 입력은 spec 2절 그대로다.
>   - 정산 기준 입력: `i2.01.utility_electric`, `i2.01.bill_total` 90000, 호실 101·102·201, `i2.01.unit_prev` 1000·1000·1000, `i2.01.unit_curr` 1100·1150·1200, `i2.01.method_proportional`. 정산 월(`i2.01.bill_month`)은 2026-11 로 넣는다.
>   - 20,000원·30,000원·40,000원·월 4,900원·연 39,000원은 계산 결과와 2차 창에서 나오는 값이고 시험이 상수로 화면에 넣지 않는다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<접두를 뗀 Key>"]` 로 찾는다. 본문에서는 이번 에픽 Key 를 `01.site_name`(= `ux.epic_20261119.01.site_name`)처럼, 앞 증분 Key 를 `i2.01.notice_open`(2차)·`i3.02.moveout_link`(3차)·`i7.01.midmonth_door`(7차)처럼 적는다. 되풀이 요소(`i2.01.unit_row`·`unit_curr`·`result_amount`·`i2.02.notice_card`)는 호실 순서(101·102·201)로 찾는다.
> - 세 화면의 주소는 정산 입력 `/`, 안내문 `/notice`, 가격 `/pricing` 이다. 「정산 기준 입력으로 만든 안내문 화면」 은 `/` 에서 기준 입력을 계산하고 `i2.01.notice_open` 을 눌러 간 화면이다.
> - 뷰포트는 TC 마다 정한다: 375×667 과 1280×800(spec 2절). 테마는 Playwright `colorScheme: 'light'`·`'dark'` 로 가른다(ADR-0008 6절 관측 방법). 서체 대체로 값이 흔들리지 않게 단언은 잰 값의 부등식(≤·≥)으로 두고 스크린샷 비교는 쓰지 않는다.
> - 색 도우미(시험 파일 안 순수 함수): `rgb()` 문자열 → HSL 색상각·채도, WCAG 2 상대 휘도와 대비. 「놓인 면의 바탕색」 은 그 요소에서 조상으로 올라가며 처음 만나는 불투명 `backgroundColor` 다(끝까지 없으면 `body` 의 값).
> - 「고정 요소」 는 `document.querySelectorAll('*')` 가운데 `getComputedStyle(el).position` 이 `fixed` 나 `sticky` 이고 경계 상자 높이가 0 보다 큰 요소다(spec 2절 낱말 뜻). 「겹친다」 는 두 경계 상자의 교집합 넓이가 0 보다 큰 것이다.
> - 지표 이벤트는 `window.dataLayer` 의 `['event', name, params]` 항목으로 본다. 페이지를 옮겨 가는 TC-008 은 `addInitScript` 로 `dataLayer` 항목을 `sessionStorage` 에도 옮겨 적어 이동을 넘어 모은 목록을 본다(3~7차와 같은 방식). 시험 빌드에는 가짜 측정 ID(`G-TEST000000`)를 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막는다. 이벤트 목록을 통째로 견주지 않고 이름별 개수와 이름 집합만 본다.
> - 순수 함수(`consentLayoutFor`·`scrollCompensation`·`applyConsentLayout`·`CONSENT_BOOT_SCRIPT`)와 `ui_lint` 명령 결과는 vitest 인수 시험(`apps/web/test/acceptance/`)으로 본다.
> - 시험 파일마다 자기 TC 가 보는 값만 단언한다. 기준 입력을 넣는 공용 도우미는 두어도 되지만 그 도우미가 다른 task 몫의 값(색, 폭, 고정 요소, 배치 속성 `data-consent`, 이번 에픽 Key)을 단언하거나 기다리지 않는다. 도우미가 기다리는 요소는 2차 입력 Key 와 2차 결과 Key(`i2.01.result_amount`)뿐이다.
> - 이번 증분에는 새 저장·서버·외부 연동이 없어 운영 배포 뒤에만 보이는 것이 없다. 모든 TC 가 자동이고 device_manual TC 는 없다. 눈으로 보는 판단(형제 서비스와 얼굴이 다른가, 시안과 같은가)은 AC 가 아니고 S5 화면 검토가 맡는다(spec N절).

## 2. 테스트 계획 2절 테스트 케이스

> ### TC-epic-20261119-001 세 화면의 주 버튼 바탕이 두 테마 모두 옛 청록 범위 밖이고 라이트 바탕이 옛 회녹색과 다르다
> verifies: AC-epic-20261119-001; oracle: integration
>
> - 전제·동작·관측: 동의를 거절해 둔 컨텍스트(띠가 닫힌 상태)를 `colorScheme: 'light'` 와 `'dark'` 로 각각 띄운다(뷰포트 375×667). `/` 에 「공과금 정산」 글이 보인다(release.json 스모크 문구). `/` 에서 정산 기준 입력을 계산한 뒤 `i2.01.notice_open`, 이어 간 `/notice` 의 `i2.02.notice_print`, `/pricing` 의 `i2.03.prereg_submit`(이메일을 넣어 누를 수 있는 상태)의 `getComputedStyle().backgroundColor` 를 잰다. 세 버튼 모두 두 테마에서 HSL 색상각이 116° 미만이거나 215° 초과이고(채도 10% 미만이면 범위 밖으로 본다, spec N절) 값이 `rgb(240, 190, 0)`, `color` 가 `rgb(27, 31, 35)` 다(ADR-0008 6절). 세 화면의 `body` `backgroundColor` 는 라이트에서 `rgb(227, 230, 232)` 이고 `rgb(245, 247, 246)` 과 R·G·B 가운데 한 채널 이상에서 차가 8 을 넘으며, 다크에서 `rgb(34, 40, 46)` 이다(Playwright). 근거: AC-epic-20261119-001 앞 절반, ADR-0008 2절 「색」·6절 관측 방법 「색」, UXDR-0008 2절. `ui_lint` 0 줄은 TC-009 가 본다.
>
> ### TC-epic-20261119-002 세 화면의 글자는 두 테마에서 놓인 면과 4.5:1 이상이고 입력 칸 경계와 포커스 링은 3:1 이상이다
> verifies: AC-epic-20261119-002; oracle: integration
>
> - 전제·동작·관측: 동의를 거절해 둔 컨텍스트를 `colorScheme: 'light'` 와 `'dark'` 로 각각 띄운다(뷰포트 375×667). 화면마다 아래 상태를 만든 뒤 잰다. `/`: 정산 기준 입력을 계산하고, 따로 `i2.01.reading_error` 가 보이는 상태(2차 TC 와 같은 방법으로 이번 달 눈금을 지난달보다 작게 넣는다)도 만든다. `/notice`: 기준 입력으로 만든 안내문 화면과, 클립보드 쓰기를 거절하게 해 `i2.02.notice_copy_error` 가 보이는 상태. `/pricing`: 기본 상태와, 2차 TC 와 같은 방법으로 `i2.03.prereg_error` 가 보이는 상태. (가) 글자: `body` 안에서 보이는(`offsetParent` 가 있고 넓이가 0 보다 큰) 글자 노드를 직접 가진 요소 전부(비활성 `:disabled`·`aria-disabled="true"` 컨트롤은 뺀다)에 대해 `color` 와 놓인 면의 바탕색의 대비가 4.5 이상이다. 그 집합에 본문 글자, 보조 글자, 주 버튼 글자(`i2.01.notice_open`·`i2.02.notice_print`·`i2.03.prereg_submit`), 오류 문장(`i2.01.reading_error`·`i2.02.notice_copy_error`·`i2.03.prereg_error`)이 하나 이상씩 들어 있는지도 본다. (나) 입력 칸 경계: `i2.01.bill_total`·`i2.03.prereg_email` 의 `borderTopColor` 와 그 칸 바깥 면(부모의 놓인 면 바탕색)의 대비가 3 이상이다. 숫자창 `i2.01.unit_curr` 는 라이트에서 칸의 `backgroundColor` 와 바깥 면 바탕색의 대비가 3 이상이고 다크에서 `borderTopColor`(폭 1px 이상)와 바깥 면의 대비가 3 이상이다(ADR-0008 6절). (다) 포커스 링: `i2.01.bill_total`·`i2.01.unit_curr`·`i2.01.notice_open`·`i2.02.notice_print`·`i2.03.prereg_email`·`i2.03.prereg_submit`·`01.site_name` 에 차례로 `focus()` 한 뒤 `outlineStyle` 이 `none` 이 아니고 `outlineWidth` 가 `2px`, `outlineOffset` 이 `2px` 이며 `outlineColor` 와 그 요소 바깥 면 바탕색의 대비가 3 이상이다(Playwright). 근거: AC-epic-20261119-002, ADR-0008 2절 「색」·6절 관측 방법 「색」, Key 레지스트리 N절 AC-001·002 줄.
>
> ### TC-epic-20261119-003 폭 1280 정산 입력 화면은 내용이 768px 이상에 걸치고 머리줄과 본문의 왼쪽 선이 같으며 폰과 같은 순서로 주 행동이 스크롤 없이 보인다
> verifies: AC-epic-20261119-003; oracle: integration
>
> - 전제·동작·관측: 동의를 거절해 둔 컨텍스트, 뷰포트 1280×800 의 `/` 에서 정산 기준 입력을 계산하고 맨 위로 스크롤한다(`scrollY === 0`). `01.content` 안 내용 요소(`01.screen_title`·`i2.01.bill_total`·`i2.01.unit_row` 전부·`i7.01.midmonth_door`)의 `getBoundingClientRect().left` 최솟값과 `right` 최댓값의 차가 768 이상이다. `01.site_name` 과 `01.screen_title` 의 `left` 차의 절댓값이 1 이하다. `document.documentElement.scrollWidth <= window.innerWidth` 다. `compareDocumentPosition` 으로 `i2.01.bill_total` → 첫 `i2.01.unit_row` → `i7.01.midmonth_door` → `i2.01.notice_open` 순서다. `i7.01.midmonth_door` 글 전체(공백 접음)가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다. `i2.01.notice_open` 이 보이고(`toBeVisible`) 글이 「안내문 만들기」 이며 경계 상자의 `top >= 0` 이고 `bottom <= 800` 이다. 같은 컨텍스트를 뷰포트 375×667 로 바꿔 같은 입력을 계산했을 때의 네 요소 문서 순서가 위와 같다(Playwright). 근거: AC-epic-20261119-003, ADR-0008 2절 「넓은 화면」·6절 관측 방법 「폭 1280」, UXDR-0008 2절 「넓은 화면」, Key 레지스트리 N절 AC-003·004 줄.
>
> ### TC-epic-20261119-004 폭 1280 안내문·가격 화면은 내용이 768px 이상에 걸치고 왼쪽 선이 같으며 가로 넘침이 없고 문단 한 줄이 80자 미만이다
> verifies: AC-epic-20261119-004; oracle: integration
>
> - 전제·동작·관측: 동의를 거절해 둔 컨텍스트, 뷰포트 1280×800. `/` 에서 정산 기준 입력을 계산하고 `i2.01.notice_open` 으로 간 `/notice` 에서 `i2.02.notice_card` 가 3장이고 세 카드의 `left` 최솟값과 `right` 최댓값의 차가 768 이상이다. `01.site_name` 과 `02.screen_title`, `01.site_name` 과 `i2.02.notice_back` 의 `left` 차의 절댓값이 각각 1 이하다. `/pricing` 에서 `03.content` 안 Key 가 달린 내용 요소(가격 줄 `i2.03.*` 와 `i2.03.prereg_email`·`i2.03.prereg_submit`)의 `left` 최솟값과 `right` 최댓값의 차가 768 이상이고 `01.site_name` 과 `03.screen_title`, `01.site_name` 과 `i2.03.pricing_back` 의 `left` 차의 절댓값이 각각 1 이하다. 두 화면 모두 `document.documentElement.scrollWidth <= window.innerWidth` 다. 두 화면의 `NN.content` 안 `p` 요소와 안내문 본문 글 덩어리마다 `Range.getClientRects()` 로 줄을 나눠(같은 `top` 의 글자를 한 줄로 묶는다) 줄마다 글자 수가 80 미만이다(Playwright). 근거: AC-epic-20261119-004, ADR-0008 2절 「넓은 화면」(문단 `max-width: 40em`)·6절 관측 방법 「폭 1280」.
>
> ### TC-epic-20261119-005 저장소를 비운 폭 375 첫 화면에서 고정 요소는 높이 합 166px 이하이고 버튼·입력 칸을 덮지 않으며 서비스 이름과 첫 입력 칸·첫 본문 줄이 온전히 보인다
> verifies: AC-epic-20261119-005; oracle: integration
>
> - 전제·동작·관측: 화면마다 저장소를 비운 새 `BrowserContext`(뷰포트 375×667)로 `/`·`/notice`·`/pricing` 을 열고 스크롤하지 않는다(`scrollY === 0`). `document.documentElement.dataset.consent` 가 `'pending'` 이다. 고정 요소 전부의 높이 합이 166 이하이고 고정 요소는 `01.consent_band` 하나다. `/` 의 `01.action_bar` 는 `position` 이 `static` 이고 `/notice`(결과 없음)·`/pricing` 에는 `01.action_bar`·`02.action_bar` 가 0개다. 뷰포트 안에 경계 상자가 걸친 `button`·`input`·`select`·`textarea`·`a` 가운데 고정 요소의 자손이 아닌 것 중 경계 상자가 고정 요소와 겹치는 것이 0개다. `01.site_name` 의 경계 상자가 뷰포트 안에 온전히 있고(`top >= 0`, `bottom <= 667`, `left >= 0`, `right <= 375`) 글이 「호실 공과금 정산기」 이며 띠와 겹치지 않는다. 같은 조건을 `/` 는 첫 입력 칸 `i2.01.bill_month`, `/notice` 는 `02.screen_title`, `/pricing` 은 `03.screen_title` 이 채운다(Playwright). 근거: AC-epic-20261119-005, ADR-0008 2절 「동의 띠와 하단 바」·6절 관측 방법 「폭 375 첫 화면」, UXDR-0008 2절 「고정 요소」, Key 레지스트리 N절 AC-005·006 줄.
>
> ### TC-epic-20261119-006 폭 375 에서 동의에 답하지 않은 채 Tab 으로 끝까지 돌면 포커스 링이 늘 보이고 띠에 가리지 않으며 화면 끝에서 마지막 내용이 하단 고정 요소 위에 있다
> verifies: AC-epic-20261119-006; oracle: integration
>
> - 전제·동작·관측: 저장소를 비운 새 컨텍스트(뷰포트 375×667)의 `/` 에서 동의 띠에 답하지 않고 정산 기준 입력을 계산한다. 맨 위로 스크롤하고 `body` 에 포커스를 둔 뒤 `keyboard.press('Tab')` 을 되풀이한다(포커스가 `body` 로 돌아가거나 처음 요소가 다시 나올 때까지, 120번 안). 포커스를 받은 요소가 `i2.01.notice_open` 과 `i3.02.moveout_link` 를 포함한다. 포커스 받은 요소마다 `outlineStyle` 이 `none` 이 아니고 `outlineWidth` 가 0 보다 크며, 그 요소가 `01.consent_band` 의 자손이 아니면 경계 상자가 `01.consent_band`(와 그 밖의 고정 요소)와 겹치지 않는다. 화면을 끝까지 내리면(`scrollTo(0, scrollHeight)`) `position` 이 `fixed` 인 요소가 0개이고 `01.action_bar` 의 `position` 이 `static` 이며 `01.content` 의 마지막 내용 요소 `i3.02.moveout_link` 의 `bottom` 이 뷰포트 아래에 붙은 고정 요소(없다)의 `top` 보다 위다(대상이 없어 참, Key 레지스트리 N절). 이어 같은 화면에서 스크롤 300 으로 옮겨 첫 `i2.01.unit_row` 의 뷰포트 `top` 을 재고 `i2.01.consent_reject` 를 누르면 `dataset.consent` 가 `'decided'`, `01.consent_band` 가 0개, `01.action_bar` 의 `position` 이 `fixed` 이고 첫 `i2.01.unit_row` 의 `top` 이 누르기 전과 1 이하로 다르다. 끝까지 내리면 `i3.02.moveout_link` 의 `bottom` 이 `01.action_bar` 의 `top` 이하다. 같은 컨텍스트에서 `/` 를 다시 열면 `dataset.consent` 가 `'decided'` 이고 `01.consent_band` 가 보이지 않는다(`toBeHidden`)(Playwright). 근거: AC-epic-20261119-006, ADR-0008 2절 「동의 띠와 하단 바」·6절 관측 방법 「폭 375 포커스와 끝」·「재방문」, UXDR-0008 2절 「고정 요소」.
>
> ### TC-epic-20261119-007 폭 375 와 1280 에서 호실 금액·달 중간 입구·구독 안내 창·안내문이 앞 증분과 같다
> verifies: AC-epic-20261119-007; oracle: integration; baseline: green
>
> - 전제·동작·관측: 동의를 거절해 둔 컨텍스트를 뷰포트 375×667 과 1280×800 으로 각각 띄워 `/` 에서 정산 기준 입력을 계산한다. `i2.01.unit_row` 가 3개이고 `i2.01.result_amount` 가 차례로 「20,000원」「30,000원」「40,000원」 이다. `i7.01.midmonth_door` 가 1개이고 문서 순서로 마지막 `i2.01.unit_row` 뒤에 있으며 `scrollIntoViewIfNeeded()` 뒤 보이고 글 전체(공백 접음)가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다. 입구를 누르면 `i2.01.limit_dialog` 가 하나 보이고 `i2.01.limit_price_monthly`·`i2.01.limit_price_yearly` 글에 「4,900원」·「39,000원」 이 있으며 `i2.01.limit_start_monthly`·`i2.01.limit_start_yearly` 가 하나씩 보인다. `Escape` 를 누르면 `i2.01.limit_dialog` 가 0개다. `i2.01.notice_open`(글 「안내문 만들기」)을 누르면 `/notice` 에 `i2.02.notice_card` 가 3장이고 카드 글에 차례로 「20,000원」「30,000원」「40,000원」 이 있다. 이 TC 는 앞 증분 Key 와 문구만 단언하고 이번 에픽 Key·색·폭·고정 여부를 단언하지 않는다(Playwright). 근거: AC-epic-20261119-007, REQ-epic-20261119-004, ADR-0008 2절 「기능·이벤트 불변」·6절 관측 방법 「기능·이벤트」, ADR-0006·0007 관측 방법.
>
> ### TC-epic-20261119-008 동의해 둔 브라우저에서 폭 375 와 1280 모두 calc_start·notice_generate·pricing_view 가 방문마다 한 번씩 나고 이름이 모두 앞 증분 이벤트 집합 안이다
> verifies: AC-epic-20261119-008; oracle: integration; baseline: green; observes: EVT-epic-20261119-01, EVT-epic-20261119-02, EVT-epic-20261119-03
>
> - 전제·동작·관측: 뷰포트 375×667 과 1280×800 각각으로 새 컨텍스트를 띄워(클립보드 쓰기 권한을 준다) `/` 에서 `[data-sdlc-consent=accept]` 를 누른 뒤 `/` 를 다시 연다(동의해 둔 브라우저). 정산 기준 입력을 넣어 계산하고 `i2.01.notice_open` 으로 `/notice` 에 가 「문자 복사」(2차 Key `i2.02.notice_copy`)를 눌러 복사 성공 문구가 보이면 `/pricing` 을 연다. 페이지 이동을 넘어 모은 `dataLayer` 에서 `calc_start` 가 정확히 1개, `notice_generate` 가 정확히 1개, `pricing_view` 가 정확히 1개다. 모은 `event` 항목의 이름 전부가 1~7차 analytics-spec 의 `event-name` 집합 안이다. 집합은 시험 파일의 상수로 둔다: `calc_start`·`notice_generate`·`unit_limit_hit`·`subscribe_intent_click`·`pricing_view`·`preregister_submit`·`cycle_return`·`moveout_view`·`moveout_calc_complete`·`moveout_notice_copy`·`moveout_to_main_click`·`moveout_main_calc_start`·`moveout_organic_view`·`moveout_pricing_view`·`moveout_preregister_submit`·`moveout_calc_two_month`·`moveout_two_month_notice_copy`·`moveout_calc_pricing_view`·`next_month_start`·`next_month_notice_generate`·`next_month_pricing_view`·`history_door_view`·`history_door_click`·`history_preregister_submit`·`midmonth_door_view`·`midmonth_door_click`·`midmonth_preregister_submit`. 이 TC 는 이벤트 이름과 개수만 단언하고 이번 에픽 Key·배치를 단언하지 않는다(Playwright). 근거: AC-epic-20261119-008, EVT-epic-20261119-01·02·03, criteria.json MET-01·02·03 과 조기 중단 지표의 이벤트(`calc_start`·`pricing_view`·`notice_generate`), analytics-spec N절, ADR-0008 6절 관측 방법 「기능·이벤트」.
>
> ### TC-epic-20261119-009 앱 루트에 ui_lint 를 돌리면 raw_color·design_color_drift·ai_tell_hex 줄이 없다
> verifies: AC-epic-20261119-001; oracle: integration
>
> - 전제·동작·관측: vitest(node 환경)가 자식 프로세스로 저장소 루트에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 을 돌린다(ADR-0008 6절 관측 방법 「ui_lint」). 스크립트 파일이 없거나 실행을 시작하지 못하면 건너뛰지 않고 실패다. 표준 출력을 줄로 나눠 둘째 낱말(규칙 이름)이 `raw_color`·`design_color_drift`·`ai_tell_hex` 인 줄이 0개다. 표준 오류에 DESIGN.md 를 찾지 못해 `design_color_drift` 를 건너뛴다는 알림이 있으면 실패다(그 규칙이 돌지 않은 0 줄은 통과가 아니다)(vitest). 근거: AC-epic-20261119-001 뒤 절반, ADR-0008 1절·2절 「색」, `references/ui-quality.md` 3절.
>
> ### TC-epic-20261119-010 배치 속성 함수는 동의가 정해졌을 때만 decided 를 내고 부트 스크립트는 저장 값별로 같은 속성을 쓰며 스크롤 보정값은 본문이 올라간 만큼이다
> verifies: AC-epic-20261119-005, AC-epic-20261119-006; oracle: integration
>
> - 전제·동작·관측: 시험마다 `localStorage` 와 `document.documentElement` 의 `data-consent` 를 비운 jsdom 이다. `consentLayoutFor('granted')`·`consentLayoutFor('denied')` 가 `'decided'`, `consentLayoutFor(null)` 이 `'pending'` 이다. `applyConsentLayout(null)` 뒤 `document.documentElement.dataset.consent` 가 `'pending'`, `applyConsentLayout('granted')`·`applyConsentLayout('denied')` 뒤 `'decided'` 다. `CONSENT_LAYOUT_ATTR` 는 `'data-consent'` 다. `CONSENT_BOOT_SCRIPT` 를 `new Function` 으로 실행한 뒤의 속성이 `localStorage['muus.consent.v1']` 없음이면 `'pending'`, `'granted'`·`'denied'` 면 `'decided'`, 깨진 값(`'xyz'`)이면 `'pending'` 이고 `localStorage.getItem` 이 예외를 던지게 해도 `'pending'` 이다. 실행 뒤 `window.dataLayer` 가 생기지 않고 `document` 에 `script[src]` 가 더해지지 않는다(gtag 를 싣지 않는다). `scrollCompensation(208, 48)` 이 `-160`, `scrollCompensation(48, 48)` 이 `0` 이다(vitest). 근거: AC-epic-20261119-005·006 이 기대는 배치 속성, ADR-0008 6절 `apps/web/lib/consent-layout.ts`·관측 방법 「단위 시험」.

## 3. 테스트 계획 3·4·5절

> ## 3. 비기능 검증
>
> spec 에 NFR 이 없다. analytics-spec 의 지표 이벤트(EVT) 셋과 criteria.json 이 쓰는 이벤트가 실제로 나는지는 2절의 TC-008 이 `observes` 로 본다.
>
> ## 4. 실행 환경
>
> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0008 7절 CIC-0032). 둘 다 CIC-0030 단위 시험에서 경로로 빠지고 CIC-0032(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0008 7절 CIC-0032 명령 그대로. Firestore 에뮬레이터 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓰고 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(`G-TEST000000`)를 넣는다(1~7차 그대로).
> - 브라우저: Playwright Chromium. 이번 에픽 TC 는 시험마다 뷰포트(375×667·1280×800)와 `colorScheme` 을 `browser.newContext` 로 정한다. 1~7차 시험의 기본 뷰포트(390×844)는 바꾸지 않는다. 정적 서버는 확장자 없는 `/notice`·`/pricing` 을 `.html` 로 연다(`playwright.config.ts` 그대로, `workers: 1`). 색·대비·폭·고정 요소·포커스는 실제 브라우저에서만 잴 수 있어 jsdom 으로 옮기지 않는다.
> - vitest 인수 시험: TC-010 은 jsdom, TC-009 는 node 환경이다. TC-009 는 이 장비의 `python3` 와 `~/.ai-config/scripts/sdlc/ui_lint.py`, Product 기준 디렉토리의 DESIGN.md(`~/Product/multi-unit-utility-splitter/DESIGN.md`)가 있어야 돈다(CI 는 로컬에서 돈다, ADR-0008 7절).
> - 도구 판: Node·firebase-tools 판과 Java 21(`.tool-versions`)은 7차 그대로다.
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
>
> ## 5. 회귀 보존
>
> - 1차 TC-multi-unit-utility-splitter-001~020, 2차 i2-001~016, 3차 i3-001~014, 4차 i4-001~014, 5차 i5-001~013, 6차 i6-001~008, 7차 i7-001~007 인수 시험은 계산·문구·입구·창·이벤트 단언이 그대로 green 이어야 한다. `SettlementInput`·`splitBill`·정산 파일 꼴·`AnalyticsEvent` 는 바뀌지 않는다(ADR-0008 6절 「응답 타입 변경」). 다섯 번째 호실 한도 창, 월별 정산 이력 입구, 「다음 달 정산 시작」, 사전 등록 제출은 이 회귀가 본다(spec N절).
> - 이번 설계가 일부러 바꾸는 화면 꼴을 단언한 앞 증분 시험은 깨진다(ADR-0008 6절 끝). 통과시키려고 띠를 옛 자리에 남기지 않고 시험을 고친다.
>   - 동의 띠: 첫 렌더 결과가 `null` 인지 동기로 본 `ConsentBanner` 단위 시험, 띠가 화면 아래에 있다고 본 시험. 띠는 이제 머리줄 아래에 있고 정적 HTML 에 늘 그려진다.
>   - 하단 바: 동의에 답하지 않은 컨텍스트에서 바가 `fixed` 이거나 화면 아래에 있다고 본 시험, 바 높이만큼의 본문 아래 여백을 본 2·5·6·7차 시험. 동의 전에는 바가 본문 끝 흐름 안에 있다.
>   - 이력 입구(6차): 바가 흐름 안에 있어도 노출 이벤트는 마운트 순간 그대로다(ADR-0008 2절). 6차 시험의 이벤트 수는 그대로여야 한다.
>   - 달 중간 입구(7차): 배치가 바뀌어 입구가 첫 화면 안에 드는지가 달라질 수 있다. 7차 TC 는 입구가 보이도록 스크롤한 뒤만 단언하므로 그대로 통과해야 한다.
>   - Tab 순서: 머리줄의 서비스 이름 링크(`01.site_name`)가 맨 앞에 들어오고 동의 띠 버튼이 본문 앞으로 온다. Tab 횟수를 세어 요소에 닿는 시험은 고쳐야 하고 Key 로 찾을 때까지 넘기는 시험(6·7차)은 그대로 통과해야 한다.
>   - 옛 색 클래스·480px 한 단·스크린샷 비교를 본 시험.

## 4. 테스트 계획 N절 해당 줄

> - release.json 스모크 `tc` 가 가리키는 TC-epic-20261119-001 은 `/` 를 열어 「공과금 정산」 글을 보는 TC 다(ADR-0008 N절 요청대로 이 번호로 두었다).
> - `baseline: green`(TC-007·008): 두 TC 는 지금 동작이 그대로인지 보는 AC-007·008 의 시험이고 앞 증분 Key·문구·이벤트만 단언해서 인수 시험을 쓰자마자 green 이다. 동의 띠가 옛 자리(화면 아래)에 있을 때 누름을 가로막지 않게 TC-007 은 동의를 거절해 둔 컨텍스트, TC-008 은 동의해 둔 컨텍스트로 둔다. 나머지 TC(001~006·009·010)는 새 색·새 배치·새 심볼을 보므로 구현 전에는 red 다.
> - TC 와 구현 task 의 짝(S4a 참고): TC-001·002·009 는 색 테마, TC-003·004 는 넓은 화면 배치, TC-005·006·010 은 동의 띠·하단 바 배치가 green 으로 만든다. TC-001 은 띠가 닫힌 컨텍스트에서 버튼과 `body` 의 색만 재서 배치 task 없이 green 이 된다. TC-003·004 는 이번 에픽 Key(`01.site_name`·`NN.screen_title`·`NN.content`)를 쓰므로 공통 틀 `PageShell`·`SiteHeader` 를 들이는 task 뒤에 green 이 된다.
> - AC-002 의 범위: 비활성 컨트롤과 입력 칸의 예시 글(placeholder)은 재지 않았다. AC 가 든 대상(본문·보조·주 버튼 글자, 오류 문장, 입력 칸 경계, 포커스 링)은 모두 잰다.
> - AC-005 의 「첫 본문 줄」: 안내문·가격 화면은 화면 제목(h1)을 첫 본문 줄로 보았다. 저장소를 비운 안내문 화면은 계산 결과가 없는 상태다.
> - AC-006 의 「마지막 내용 요소가 하단 고정 요소 위」: 동의에 답하지 않은 화면에는 하단 고정 요소가 없어 대상이 없다(Key 레지스트리 N절). 같은 확인을 띠에 답한 뒤 고정된 `01.action_bar` 로 한 번 더 한다(ADR-0008 6절). 스크롤 보정(누르기 전후 호실 줄 위치 차 1 이하)은 AC 밖 ADR 결정이지만 같은 배치 task 가 green 으로 만들어 TC-006 에 두었다.
> - 확인 요청(S4a): TC-002 의 오류 상태 셋(`i2.01.reading_error`·`i2.02.notice_copy_error`·`i2.03.prereg_error`)을 일으키는 방법은 2차 인수 시험의 해당 TC 와 같게 쓴다. 이 세션은 Source 시험 코드를 보지 못했다.
> - 확인 요청(S4a): 5절의 깨지는 앞 증분 시험을 고치는 일을 어느 task 가 맡을지 정한다(QA 소유 시험이면 QA task, ADR-0008 6절 끝). 맡기지 않으면 CIC-0032 에서 red 로 남는다.

구현 task 와의 짝은 계획(INDEX N절)이 이렇게 정했다: TC-001·009 는 TASK-1(색), TC-002~008·010 은 TASK-2(공통 틀·배치). TC-002 는 `01.site_name` 포커스 단계가 있어 머리줄을 들이는 TASK-2 로 옮겼다.

## 5. ADR-0008 6절 관측 방법

- 원본: Product `decisions/adr/0008-theme-tokens-page-shell-consent-layout.md` (git_blob `eac6c05562b03eafac59eb5e30d539d3e781d4e0`)

> 관측 방법(QA 가 오라클로 쓸 값):
>
> - 색(AC-001·002): Playwright 를 `colorScheme: 'light'` 와 `'dark'` 로 각각 띄워 `getComputedStyle` 로 잰다. `body` 의 `backgroundColor` 는 라이트 `rgb(227, 230, 232)`·다크 `rgb(34, 40, 46)`. 주 버튼(`i2.01.notice_open`·`i2.02.notice_print`·`i2.03.prereg_submit`, 누를 수 있는 상태)의 `backgroundColor` 는 두 테마 모두 `rgb(240, 190, 0)`(색상각 약 48°), `color` 는 `rgb(27, 31, 35)`. 대비는 요소의 `color`(또는 `borderTopColor`·`outlineColor`)와 그 요소가 놓인 면의 `backgroundColor` 로 WCAG 2 식을 계산한다. 숫자창(`i2.01.unit_curr`)은 라이트에서 테두리가 없어 면(panel)과 바탕(canvas)을 견주고 다크에서는 1px 테두리 색을 견준다. 포커스 링은 요소에 `focus()` 한 뒤 `outlineColor`·`outlineWidth`(2px)·`outlineOffset`(2px).
> - `ui_lint`(AC-001): 저장소 루트에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에 `raw_color`·`design_color_drift`·`ai_tell_hex` 줄이 없다. 단위 시험에서 돌리려면 자식 프로세스로 부른다.
> - 폭 1280(AC-003·004): 뷰포트 1280×800. `01.site_name` 과 `NN.screen_title`(화면 02·03 은 `i2.02.notice_back`·`i2.03.pricing_back` 도)의 `getBoundingClientRect().left` 차 ≤ 1. 내용 영역 폭은 `NN.content` 안에서 Key 가 달린 내용 요소들의 `left` 최솟값과 `right` 최댓값의 차(화면 01: `screen_title`·`i2.01.bill_total`·`i2.01.unit_row`·`i7.01.midmonth_door`, 화면 02: `i2.02.notice_card` 셋, 화면 03: 가격 줄과 `i2.03.prereg_email`·`i2.03.prereg_submit`) ≥ 768. `document.documentElement.scrollWidth <= window.innerWidth`. 문서 순서는 `compareDocumentPosition` 으로 `i2.01.bill_total` → `i2.01.unit_row` → `i7.01.midmonth_door` → `i2.01.notice_open`. `i2.01.notice_open` 의 `bottom <= 800` 이고 `scrollY === 0`. 본문 문단은 `Range.getClientRects()` 로 줄을 나눠 줄마다 글자 수 < 80.
> - 폭 375 첫 화면(AC-005): 새 `BrowserContext`, 뷰포트 375×667, 스크롤 0. `document.documentElement.dataset.consent === 'pending'`. 고정 요소는 `getComputedStyle(el).position` 이 `fixed` 이거나 `sticky` 인 요소 전부(`01.consent_band` 하나여야 한다)이고 높이 합 ≤ 166. `01.action_bar`·`02.action_bar` 의 `position` 은 `static`. 뷰포트 안 `button`·`input`·`a` 가운데 `01.consent_band` 밖 요소의 경계 상자가 띠와 겹치는 수 0. `01.site_name` 과 화면의 첫 입력 칸(화면 01 정산 월 칸)이나 첫 본문 줄의 경계 상자가 뷰포트 안이고 띠와 겹치지 않는다.
> - 폭 375 포커스와 끝(AC-006): 띠에 답하지 않고 계산한 뒤 `Tab` 을 눌러 가며 `document.activeElement` 마다 `outlineStyle !== 'none'` 이고, 띠 밖 요소면 경계 상자가 `01.consent_band` 와 겹치지 않는다. 끝까지 스크롤한 뒤 `position: fixed` 인 하단 요소가 없다(`01.action_bar` 는 `static`). 띠에 답한 뒤(`[data-sdlc-consent="accept"]` 또는 `i2.01.consent_reject`): `dataset.consent === 'decided'`, `01.consent_band` 0개, `01.action_bar` 의 `position` 이 `fixed`, 끝까지 스크롤하면 `i3.02.moveout_link` 의 `bottom` ≤ `01.action_bar` 의 `top`. 띠가 위에 붙은 채(스크롤 300) 답하면 답하기 전후 `i2.01.unit_row` 첫 줄의 뷰포트 `top` 차 ≤ 1.
> - 재방문: 같은 context 에서 `/` 를 다시 열면 첫 프레임부터 `dataset.consent === 'decided'` 이고 `01.consent_band` 는 보이지 않으며(`toBeHidden`) 마운트 뒤 0개다.
> - 기능·이벤트(AC-007·008): ADR-0001·0006·0007 의 관측 방법 그대로다. 375×667 과 1280×800 에서 `i2.01.result_amount` 20,000원·30,000원·40,000원, `i7.01.midmonth_door` 글자, 누르면 `i2.01.limit_dialog` 와 가격 두 줄·구독 시작 둘, Escape 로 0개, `i2.01.notice_open` 뒤 `i2.02.notice_card` 3장. 동의 뒤 `window.dataLayer` 의 `['event', name, params]` 에서 `calc_start`·`notice_generate`·`pricing_view` 가 방문마다 1개씩이고 이름 전부가 1~7차 analytics-spec 의 `event-name` 집합 안이다.
> - 단위 시험: `consentLayoutFor`·`scrollCompensation` 반환값, `applyConsentLayout` 뒤 `document.documentElement.dataset.consent`, `CONSENT_BOOT_SCRIPT` 를 `localStorage` 값(없음·granted·denied·깨진 값)별로 실행한 뒤의 속성.

## 6. 계획 세션이 지금 코드에서 본 것(시험 작성에 필요한 사실)

- Playwright `webServer` 는 7차 그대로 `npm run build:acceptance`(에뮬레이터 주소와 `G-TEST000000`)로 빌드해 `npx serve out` 으로 띄운다. 설정의 기본 뷰포트는 390×844 이고 `permissions` 에 클립보드 읽기·쓰기가 있다. 이번 에픽 TC 는 `browser.newContext({ viewport, colorScheme, permissions })` 로 따로 정한다(설정 파일은 고치지 않는다).
- 도우미 `apps/web/e2e/support/app.ts` 에 `byKey`·`clickVisible`·`fillVisible`·`acceptConsent`·`ensureUnitRows`·`enterBaseInput`·`computeBaseInput`·`openNoticeWithBase`·`goToNotice`·`copyNoticeCard`·`subscribeDialog`·`activeUxKey`·`tabUntil`·`trackAnalytics`·`newTrackedContext`·`eventParams`·`readDataLayer`·`denyClipboardWrite`·`waitForSavedSettlement`·`scrollToMidmonthDoor`·`EVENT_SETTLE_MS` 와 Key 묶음 `K`(2차)·`K3`·`K4`·`K5`·`K6`·`K7` 이 있다. `K` 에 `consentReject`·`noticeOpen`·`noticePrint`·`noticeCopy`·`noticeCopied`·`noticeCopyError`·`noticeBack`·`noticeCard`·`billMonth`·`billTotal`·`unitRow`·`unitPrev`·`unitCurr`·`resultAmount`·`readingError`·`preregEmail`·`preregSubmit`·`preregError`·`limitDialog`·`limitPriceMonthly`·`limitPriceYearly`·`limitStartMonthly`·`limitStartYearly` 가 있다. `K3.moveoutLink` 가 `i3.02.moveout_link` 다. 가격 화면 돌아가기(`i2.03.pricing_back`)와 가격 줄 Key 는 `uxKeys.multiUnitUtilitySplitterI203…` 에서 가져온다(`K.planMonthly`·`K.planYearly` 가 있다).
- 기준 입력은 `apps/web/test/acceptance/support/i2-base.ts` 의 `BASE_INPUT`(정산 월 2026-11, 전기, 90000, 101·102·201, 1000→1100·1150·1200, 사용량 비례)이고 `enterBaseInput(page)` 가 화면에 넣는다. 이 도우미가 기다리는 것은 입력 Key 와 `i2.01.result_amount` 뿐이다.
- 「동의를 거절해 둔 컨텍스트」 는 지금 화면에서 `/` 를 열어 `i2.01.consent_reject`(`K.consentReject`)를 누르면 된다(저장소 `muus.consent.v1` 에 `denied` 가 남는다). 지금은 띠가 화면 아래 하단 틀 안에 있고 새 배치에서는 머리줄 아래에 있다. 어느 쪽에서도 Key 로 찾아 누르면 된다. 「동의해 둔 브라우저」 는 `acceptConsent(page)` 뒤 `/` 를 다시 연다.
- 오류 상태를 일으키는 2차 방법: 눈금 오류(`i2.01.reading_error`)는 이번 달 칸에 지난달보다 작은 값을 넣고 칸을 떠나면(blur) 보인다(칸에 포커스가 있는 동안에는 문장을 감춘다). 복사 실패(`i2.02.notice_copy_error`)는 `denyClipboardWrite(context)` 뒤 「문자 복사」 를 누른다(`i2-notice.spec.ts` 62행 근처). 이메일 형식 오류(`i2.03.prereg_error`)는 `abc@` 를 넣고 `i2.03.prereg_submit` 을 누른다(`i2-pricing.spec.ts` 74행 근처).
- `/pricing` 의 「출시 알림 신청」(`i2.03.prereg_submit`)은 이메일을 넣으면 누를 수 있는 상태가 된다.
- 지금 화면(진입 웨이브 때): 주 버튼 바탕은 옛 청록, 포커스 표시는 `outline: none` 과 `box-shadow` 링이라 `outlineStyle` 이 `none` 이다. 이번 에픽 Key 요소(`01.site_name` 등 13개)와 `<html data-consent>` 는 아직 없다. 빈 첫 화면에는 하단 바가 없다. `/notice` 결과 없음 화면에는 h1 이 없다. 그래서 TC-001~006 은 assertion 으로 red 다.
- `ui_lint`(`~/.ai-config/scripts/sdlc/ui_lint.py`)는 앱 루트 아래 `.ts`·`.js`·`.css` 파일의 색 글자(hex, `rgb()`, `hsl()`, `oklch()`)를 DESIGN.md 와 견준다(`design_color_drift`). 훑지 않는 디렉토리는 `node_modules`·`.next`·`out`·`build`·`dist`·`test`·`tests`·`__tests__` 와 점으로 시작하는 디렉토리다. `e2e/` 는 훑는다. 그래서 Playwright 시험과 `e2e/support/app.ts` 에 DESIGN.md 에 없는 색(옛 바탕 `245, 247, 246`, 옛 청록)을 `rgb(…)`·hex 글자로 적으면 TC-009 가 그 줄 때문에 red 로 남는다. 기대 색은 숫자 배열로 둔다. 지금 `e2e/` 에는 색 글자가 없다.
- vitest 인수 시험의 jsdom 은 파일 머리 `// @vitest-environment jsdom` 으로 고른다(1~7차 파일과 같다). 주석이 없으면 node 환경이다(TC-009). `vitest.config.ts` 는 `**/*.test.ts` 를 모으고 파일을 하나씩 돌린다.
- 계획 세션이 테스트 계획 5절·N절 확인 요청(새 배치에서 깨지는 앞 증분 시험)을 `apps/web/e2e/acceptance/`·`apps/web/test/acceptance/` 에서 찾아봤다. `position`·`fixed`·`getComputedStyle` 색·`toHaveCSS`·`toHaveClass`·스크린샷·`toBeInViewport` 를 보는 시험이 없다(`getComputedStyle` 은 `i2-notice.spec.ts` 163행 인쇄 쪽 나눔 `breakAfter` 하나다). Tab 횟수로 요소에 닿는 시험이 없고 `tabUntil(page, key, 30)` 둘(`i6-history-door.spec.ts` 220행, `i7-midmonth-door.spec.ts` 167행)은 Key 로 찾을 때까지 넘긴다. 머리줄 링크 하나가 앞에 더해져도 동의한 컨텍스트에서 이력 입구까지 28번 안이다. 동의 띠 버튼은 Key 나 `[data-sdlc-consent="accept"]` 로만 찾는다. 빈 첫 화면에서 「안내문 만들기」 나 합계가 없다고 단언하는 시험이 없다. `ConsentBanner` 를 직접 그리는 단위·인수 시험이 없다. 그래서 고칠 곳을 찾지 못했다. V6 에서 깨지는 시험이 나오면 그때 2절 「회귀 고치기」 대로 지금 화면과 새 화면 둘 다에서 통과하는 꼴로 고친다.
- `i6-history-door.spec.ts` TC-i6-001 은 이력 입구가 나타난 뒤 첫 안내문 카드의 문서 기준 세로 위치가 그대로인지 본다(동의를 정하지 않은 컨텍스트). 새 배치에서는 바가 본문 끝 흐름 안이라 카드가 밀리지 않아야 한다(화면 명세 UX-epic-20261119-02 1절).
