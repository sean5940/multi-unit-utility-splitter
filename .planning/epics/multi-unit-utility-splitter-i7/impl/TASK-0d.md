<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i7/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 7차 인수 시험 TC-i7-001~007 작성

## 판정 요약

- 만드는 것: 7차 인수 시험 7개(vitest 1개 TC-007, Playwright 6개 TC-001~006)와 공용 도우미 `apps/web/e2e/support/app.ts` 의 이번 에픽 Key 묶음 `K7`·세션 표지 키·준비 도우미 셋(`scrollToMidmonthDoor`·`readMidmonthClickMarker`·`tabUntil`). 앱 코드·시험 설정·1~6차 시험은 건드리지 않는다. 7개 모두 TASK-0a 스텁 위에서 assertion 실패로 red 여야 한다.
- 지금 판정할 것: task V·테스트 계획과 다르게 가는 결정은 없다. 아래 넷은 계획 문장을 시험으로 옮기며 고른 꼴이다.
  - 위치 비교(TC-001 입구가 `i2.01.unit_add` 아래·마지막 `i2.01.result_amount` 아래): 스크롤이 끝난 뒤 비교할 두 요소의 `boundingBox()` 를 `Promise.all` 로 같은 시점에 읽어 `입구.y > 다른 요소.y + 다른 요소.height` 로 견준다. 두 읽기 사이에 스크롤·클릭·`await` 되는 다른 동작을 두지 않아 뷰포트 기준 좌표가 같은 프레임에서 나온다. 6차처럼 문서 기준 위치로 바꾸지 않는 까닭은 여기서는 한 번에 두 요소의 상대 위치만 보고 요소를 밀어 올리는 동작(복사 버튼 클릭)이 끼지 않기 때문이다.
  - 「새로 고침 뒤 그 페이지의 노출 하나」(TC-003): 같은 `Page` 를 새로 고치면 `eventParams(tracker, name, page)` 에 새로 고치기 전 항목이 섞인다. 새로 고치기 직전의 그 페이지 노출 개수(`viewsBefore`)를 읽어 두고 새로 고친 뒤 입구 스크롤하면 `expect.poll` 로 `eventParams(tracker, name, page).length` 가 `viewsBefore + 1` 이 되는 것으로 본다. TC-003 앞머리의 「동의해 둔 브라우저」 는 첫 페이지에서 동의만 누르고 닫지 않은 채 같은 컨텍스트의 새 `Page`(`page2`)로 `/` 를 여는 것으로 옮긴다. 첫 페이지에서 동의를 누르는 순간 입구가 이미 보이면 따라잡기 노출이 한 번 날 수 있어(TC-004 와 같은 규칙), 그 항목이 「입구가 보이도록 스크롤하면 하나」 단언에 섞이지 않게 TC-003 의 이벤트 개수 단언은 모두 `page2` 인자로 거른다.
  - TC-006 의 31·29분 전 표지: `newTrackedContext` 로 만든 컨텍스트에 `addInitScript` 를 달아 `sessionStorage['muus.midmonth_door_click.v1']` 이 비었을 때만 `new Date(Date.now() - 분 * MINUTE_MS).toISOString()` 을 넣는다. 6차 `preregisterWithMarker` 와 같은 꼴이다. 동의는 `/` 의 띠에서 누르고 같은 탭에서 `page.goto("/pricing")` 으로 간다(context 사본 6절 「쿠키 동의 띠」).
  - 동의 버튼: TC-004 의 「`i2.01.consent_accept` 가 보인다」 는 5·6차 시험(`i5-consent-tab.spec.ts`·`i6-pricing-consent.spec.ts`)처럼 events spec 안에서 `uxKeys.multiUnitUtilitySplitterI201ConsentAccept` 를 가져와 `byKey` 로 찾는다. 공용 `K` 에 `consentAccept` 가 없고 `K` 의 기존 export 를 바꾸지 않기 때문이다. 다른 장면의 동의는 1~6차 도우미 `acceptConsent` 를 그대로 쓴다.
- 남은 위험: 이 task 는 구현 코드(`lib/**` 본문·`components/**`·`app/**`)를 읽지 않았다(QA 규칙). 단 `apps/web/lib/ux-keys.ts` 에서 상수 이름 존재(`…I701MidmonthDoor`·`…Title`·`…Desc`, `…I201ConsentAccept`)만 Grep 으로 확인했고 본문 로직은 보지 않았다. 계획 TC-002 의 Tab 30번 안 도달은 입구 앞 포커스 요소 수에 달려 있어 구현 뒤 첫 green 실행에서 확인할 곳이다(5절). 하단 동의 띠가 입구를 덮어 동의 전 입구 클릭을 막으면 TC-004 가 action timeout 으로 질 수 있다(5절, 구현 TASK-1 몫).
  - 게이트 배정 스크립트(`verify_gate_mapping.py`)는 `GATE_MAPPING=red` 다. 사유는 배정이 아니라 task 파일의 V 줄 꼴이다. task 의 `V1 (단위 게이트 보존):` 처럼 번호 뒤에 괄호가 오는 줄은 스크립트의 V 항목 정규식(`V숫자` 바로 뒤 `:`·`.`·`)`)에 안 걸려 V7 하나만 읽고, 4절의 V1~V6 행을 「task 에 없는 V 번호」 로 센다. task 파일은 고칠 수 없어(이 세션 권한 밖) 4절 배정은 task V1~V7 일곱을 손으로 대조해 맞췄다(V1 은 한 V 에 게이트가 둘이라 static·unit 두 행). 스크립트가 못 읽는 V 줄 꼴은 오케스트레이터가 확인할 곳이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 테스트 계획 1~5절·N절 사본(`context/TASK-0d.md`), ADR-0007 6절 시그니처 사본(`context/TASK-0a.md` 2절), brief 4.1·4.4절 문구·Key 표, 1~6차 시험 도우미다. TASK-0a(스텁·새 `uxKeys` 이름)는 `origin/epic/multi-unit-utility-splitter-i7`(HEAD 4c0e596)에 머지돼 있다.
- A2: 화면 상수(금액·가격·문구)는 단언 기대값으로만 쓰고 입력으로 넣지 않는다. 입력은 2차 `BASE_INPUT` 을 도우미 `computeBaseInput`·`enterBaseInput` 으로 넣는다. 기대 문구는 brief 4.1절 보이는 문구 표와 글 전체(공백 접음, `toHaveText`)로 견준다.
- A3: 세션 표지 키 `muus.midmonth_door_click.v1` 은 구현 상수를 import 하지 않고 원문 글자를 둔다(1~6차 `support/*-base.ts` 와 같은 방식). TC-007 은 구현 상수 값이 원문과 같은지도 단언한다.
- A4: 도우미(`app.ts`)는 준비만 하고 단언하지 않는다. 입구 존재(`toHaveCount(1)`)·보임 단언은 호출하는 시험 파일이 한다(task 「인수 시험 작성 규칙」). 그래서 `scrollToMidmonthDoor` 는 입구가 있다는 단언 뒤에만 부른다(없으면 `scrollIntoViewIfNeeded` 가 action timeout 으로 진다).
- A5: 이 task 는 UI task 가 아니다(화면 코드를 바꾸지 않는다). 컨테이너 대안 검토 대상이 아니다.
- A6: 모든 TC 의 오라클은 integration 이다. `baseline: green` TC 는 없다. 어떤 TC 가 스텁 위에서 green 이면 고치지 않고 멈추고 어느 단언이 이미 맞는지 PR 에 적는다(task N절).
- A7: 1~6차 시험은 `dataLayer` 목록을 통째로 견주지 않는다(context 사본 6절). 이 세션이 `e2e/acceptance` 의 `tracker.entries` 사용처를 다시 훑었다. 통째로 세는 곳은 `i2-settlement.spec.ts` 199·209행 0개 둘이고 둘 다 동의 안 한 컨텍스트다. `JSON.stringify(tracker.entries…)` 를 쓰는 `i2-pricing.spec.ts` 187행·`i3-links.spec.ts` 259행·`pricing.spec.ts` 143행은 이메일 글자가 없다는 부정 단언이라 입구 노출 항목이 늘어도 깨지지 않는다. 고칠 곳이 없어 1~6차 파일은 건드리지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/i7-midmonth-door.test.ts` | 신규 | TC-007: `createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick`·상수 둘(vitest jsdom) | read |
| `apps/web/e2e/acceptance/i7-midmonth-door.spec.ts` | 신규 | TC-001(입구·창·닫은 뒤 포커스·계산 뒤 입구)·TC-002(다음 달·키보드·사전 등록) | read |
| `apps/web/e2e/acceptance/i7-midmonth-door-events.spec.ts` | 신규 | TC-003(노출·누름·새로 고침)·TC-004(동의 따라잡기)·TC-005(거절)·TC-006(파생 사전 등록) | read |
| `apps/web/e2e/support/app.ts` | 수정 | `K7`·`MIDMONTH_CLICK_SESSION_KEY`·`scrollToMidmonthDoor`·`readMidmonthClickMarker`·`tabUntil` 추가. 기존 export 는 바꾸지 않는다 | read |

읽어 실재를 확인한 선례·재사용 대상(영향 파일 아님): `apps/web/test/acceptance/i6-history-door.test.ts`, `apps/web/e2e/acceptance/i6-history-door.spec.ts`, `apps/web/e2e/acceptance/i6-history-door-events.spec.ts`, `apps/web/test/acceptance/support/i5-base.ts`(`MINUTE_MS`·`NEXT_MONTH_STARTED_KEY`·`isIsoTime`·`attempt`), `apps/web/test/acceptance/support/i2-base.ts`(`BASE_INPUT`), `apps/web/playwright.config.ts`.

**손대지 말 것**: 앱 코드(`lib/**`·`components/**`·`app/**`), 1~6차 인수 시험 파일, `K`·`K3`·`K4`·`K5`·`K6` 과 기존 도우미 export, `vitest.config.ts`·`playwright.config.ts`, `package.json`, CI 정의.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 7차 인수 시험 7개와 도우미 | 2절 네 파일 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i7` 와 task V2·V3·V5·V6 명령 |

- 한 책임: 7차 인수 시험 작성. 시험 파일과 도우미만 바꾸는 batch 하나라 나누지 않는다. 네 파일이지만 TC 마다 한 테스트이고 도우미가 세 시험 파일의 공통 입력이라 쪼개면 앞 batch 가 컴파일되지 않는다(스펙 파일이 `K7` 을 import). 줄 수는 TC 당 40~70줄 안이라 200줄 초과가 예상되면 `app.ts` 도우미 + vitest 파일과 Playwright 둘로 나누는 것은 워커 재량이다(그때도 앞 commit 이 컴파일돼야 한다).
- `app.ts` 추가 내용(이 순서로 K6 블록 뒤, `enterBaseInput` 앞에 둔다).
  - `K7 = { door: uxKeys.multiUnitUtilitySplitterI701MidmonthDoor, title: uxKeys.multiUnitUtilitySplitterI701MidmonthTitle, desc: uxKeys.multiUnitUtilitySplitterI701MidmonthDesc } as const`
  - `MIDMONTH_CLICK_SESSION_KEY = "muus.midmonth_door_click.v1"`(구현 상수를 가져오지 않는다)
  - `scrollToMidmonthDoor(page)`: `byKey(page, K7.door).scrollIntoViewIfNeeded()`. 단언 없음
  - `readMidmonthClickMarker(page)`: `sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY)` 를 `page.evaluate` 로 읽는다. 단언 없음
  - `tabUntil(page, key, limit)`: 6차 지역 함수와 같은 꼴(`activeUxKey` 가 key 일 때까지 `Tab` 을 limit 번 안에서 누름). 6차 파일의 지역 `tabUntil` 은 그대로 두고 이쪽을 공용으로 하나 더 둔다
- 시험 파일 공통 꼴(6차와 같다).
  - Playwright 두 파일 머리에 `test.describe.configure({ mode: "default" })`(`serial` 은 앞 시험 실패 때 뒤를 건너뛰어 TC 별 판정이 안 나온다).
  - 이름은 `TC-multi-unit-utility-splitter-i7-00N …`(계획 2절 제목 그대로). TC 하나에 테스트 하나, 장면은 TC 안에서 순서대로 쓴다.
  - 새 컨텍스트마다 시험이 끝에서 `context.close()`. `beforeAll`·`beforeEach`·`afterEach` 는 쓰지 않는다. 지역 도우미(시험 파일 안)는 단언을 품어도 되지만 공통 머리 단언은 두지 않는다(plan-qa-07).
  - 이벤트 params 는 `toEqual`, 이름별 개수와 params 만 보고 목록 전체는 견주지 않는다. 입구 개수는 `toHaveCount(1)` 로 먼저 단언한 뒤 `scrollToMidmonthDoor`·`toBeVisible`.
- `i7-midmonth-door.test.ts`(TC-007) 꼴. 머리 `// @vitest-environment jsdom`, `freshAnalytics()`(`vi.resetModules` 뒤 `import("../../lib/analytics")`), `dataLayerEvents(name?)`, `afterEach` 에서 `vi.unstubAllEnvs()`. 각 장면 앞의 초기화 도우미 `resetState()`(`localStorage.clear()`·`sessionStorage.clear()`·`dataLayer.length = 0`)는 준비만 하고 단언하지 않는다. 시험 안에서 `vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST000000")`, 시각은 `new Date("2026-12-05T09:00:00.000Z")` 로 인자로 넘긴다. 스텁 호출은 `attempt(() => …)` 로 감싸 예외가 아니라 단언으로 지게 한다. 장면은 계획 (가)~(바) 순서이고 장면마다 새 모듈과 비운 저장소에서 시작한다(`createMidmonthViewTracker` 객체가 모듈의 동의 상태를 읽으므로 동의 값은 장면 앞에서 `setConsent` 로 정한다. (가)는 미정, (다)는 `denied`).
- `i7-midmonth-door.spec.ts`(TC-001·002) 상수: `DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정"`, `MIDMONTH_TITLE = "달 중간 입주·퇴실 날짜 반영은 구독 기능입니다"`, `MIDMONTH_DESC = "달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다."`, `LIMIT_HEAD_TEXT = "5번째 호실부터는 구독으로 계산합니다"`, `PREREG_DONE_TEXT = "등록했습니다. 출시되면 이 이메일로 알려 드립니다."`, `BASE_AMOUNTS = ["20,000원", "30,000원", "40,000원"]`, `BASE_NAMES = BASE_INPUT.units.map(u => u.name)`, `NEXT_PREV = ["1100", "1150", "1200"]`. 지역 도우미 `expectUnitValues(page, key, expected)`·`idOf(locator)`·`expectMidmonthDialog(page)`(아래).
  - `expectMidmonthDialog(page)`: `dialog = subscribeDialog(page)` 가 보이고 `aria-modal="true"`, `aria-labelledby`·`aria-describedby` 가 `K7.title`·`K7.desc` 노드 id 와 같고(`id` 가 truthy), 제목·설명 글, `K.limitPriceMonthly`·`K.limitPriceYearly` 에 「4,900원」·「39,000원」, `K.limitStartMonthly`·`K.limitStartYearly` 각 1개, `dialog` 에 `LIMIT_HEAD_TEXT` 가 없고 `dialog.locator('input[type="date"]')` 가 0개. TC-001·002·005 가 같은 글을 보므로 이 지역 함수를 spec 마다 둔다(두 spec 파일 사이에 공유하지 않는다. 6차도 spec 별 지역 함수다).
- TC-001 장면 순서: (1) `browser.newContext()`(설정 기본 뷰포트 390×844)의 `/` 에 「공과금 정산」 글. (2) 입구 `toHaveCount(1)`, tagName `BUTTON`, `scrollToMidmonthDoor` 뒤 `toBeVisible`·`toHaveText(DOOR_TEXT)`·`toHaveAccessibleName(DOOR_TEXT)`, 입구 `y` 가 `unit_add` 아래쪽(`y + height`)보다 크다. (3) 입구 클릭 → `expectMidmonthDialog`. (4) `i2.01.limit_close` 클릭 → `K.limitDialog`·`K7.title` 0개, `expect.poll(() => activeUxKey(page)).toBe(K7.door)`. (5) `computeBaseInput` → `unit_row` 3개, 이름이 `BASE_NAMES`, `result_amount` 가 `BASE_AMOUNTS`. (6) 입구 `toHaveCount(1)`, 스크롤, 보임, 입구 `y` 가 마지막 `result_amount` 아래쪽보다 크다. (7) 입구를 다시 눌러 열고 닫은 뒤 `unit_row` 3개와 금액 셋이 그대로.
- TC-002 장면 순서: (1) `context.newPage()` → `/` → `computeBaseInput` → `closeAndOpenNextMonth(context, page)` 로 새 페이지(`openNextMonth` 가 `i2.01.next_month` 를 누른 페이지). (2) `expectUnitValues(…, K.unitPrev, NEXT_PREV)`, 입구 `toHaveCount(1)`, 스크롤, 보임, 글 전체 `DOOR_TEXT`, `byKey(page, K6.door01)` 1개이고 두 요소가 다른 노드(`door.evaluate((el, other) => el === other, await historyDoor.elementHandle())` 가 false). (3) `tabUntil(page, K7.door, 30)` 뒤 `activeUxKey` 가 `K7.door`, `Enter` → `expectMidmonthDialog`. (4) `Escape` → `K.limitDialog` 0개, `expect.poll(activeUxKey)` 가 `K7.door`, `expectUnitValues(…, K.unitPrev, NEXT_PREV)`. (5) `Space` → 창이 다시 보인다. (6) `K.limitStartMonthly` 클릭 → URL `/\/pricing\?plan=monthly$/`, `selectedPlanRow(page, K.planMonthly)` 1개, `K.planSelected` 1개, `K.comingSoon` 보임. (7) `K.preregEmail` 에 `midmonth-door@example.com`, `K.preregSubmit` 클릭 → `K.preregDone` 가 `PREREG_DONE_TEXT`.
- TC-003·004·005·006(events spec) 공용 지역 도우미: `showDoor(page)`(입구 `toHaveCount(1)` → `scrollToMidmonthDoor` → `toBeVisible`), `joinedParams(tracker, names)`, `sourceCount(tracker, source)`, `preregister(page, email)`, `PRIVATE_VALUES`(계획 1절 열두 값), `NEW_EVENTS = ["midmonth_door_view", "midmonth_door_click", "pricing_view"]`, `EMPTY = {}`, `MIDMONTH = { source: "midmonth" }`. 6차 events spec 의 같은 이름 함수를 이 spec 안에 새로 쓴다.
  - TC-003: `newTrackedContext(browser)` 의 첫 페이지에서 `/` → `acceptConsent` → 저장 마치면(`waitForSavedSettlement` 는 쓰지 않는다. 정산이 없다) 닫지 않고 `page2 = await context.newPage()` → `/`. `showDoor(page2)` → `poll(eventParams(tracker, "midmonth_door_view", page2))` `toEqual([{}])`. 맨 위로 스크롤(`page2.evaluate(() => window.scrollTo(0, 0))`) 후 `showDoor` → `EVENT_SETTLE_MS` 후 하나 그대로. `computeBaseInput(page2)` → `K.unitAdd` 클릭 → `showDoor` → 1초 뒤 하나 그대로. 입구 클릭 → `midmonth_door_click` `[{}]`, `pricing_view` `[{ source: "midmonth" }]`(모두 `page2` 인자), `unit_limit_hit`·`subscribe_intent_click`·`next_month_pricing_view` 0개, 개인 값 없음, `isIsoTime(await readMidmonthClickMarker(page2))`. `K.limitClose` → 입구 한 번 더 클릭 → click 2개·`pricing_view{midmonth}` 2개·view 1개. `viewsBefore = eventParams(tracker, "midmonth_door_view", page2).length` 를 읽고 `page2.reload()` → `showDoor` → `poll(length)` `toBe(viewsBefore + 1)`.
  - TC-004: 새 컨텍스트 `/` 에서 동의 버튼 보임. `showDoor` → 1초 뒤 `eventParams(tracker, "midmonth_door_view")` 0개. 동의 안 한 채 입구 클릭 → 창 보임 → `K.limitClose`. `midmonth_door_click`·`pricing_view` 0개, `readMidmonthClickMarker` null. 입구가 보이는 채(`toBeVisible`) 동의 클릭 → `poll(view)` `toEqual([{}])`, 1초 뒤 click·`pricing_view` 0개. 입구 클릭 → click `[{}]`, `pricing_view` `[{ source: "midmonth" }]`, view 1개 그대로, 개인 값 없음.
  - TC-005: 거절 컨텍스트(`newTrackedContext`). `/` 에서 `K.consentReject` 클릭 → `showDoor` → `DOOR_TEXT` → 입구 클릭 → `expectMidmonthDialog` 와 같은 확인(지역 `checkRejectedDoor`) → 닫기 → 창 0개·포커스가 입구. 1초 뒤 세 이벤트 0개·`readMidmonthClickMarker` null·`tracker.blockedRequests` 0건. `page.reload()` 뒤(거절은 저장돼 띠가 없다) 같은 순서를 한 번 더. 입구 `toHaveCount(1)` 이 이벤트 없음 단언보다 앞이다.
  - TC-006: `doorToMonthlyPricing(page, "accept" | "reject")`(지역): `/` → 동의 정함 → `showDoor` → 입구 클릭 → 창 보임 → `K.limitStartMonthly` → URL `/\/pricing\?plan=monthly$/`. 동의 시나리오는 `preregister(page, "midmonth-prereg@example.com")` 뒤 `preregister_submit` `[{ plan: "monthly" }]`·`midmonth_preregister_submit` `[{ plan: "monthly" }]`·`history_preregister_submit` 0개(poll 뒤 1초), 두 이벤트 params 에 이메일 글자 없음, `sourceCount(tracker, "page")` 1·`sourceCount(tracker, "midmonth")` 1. 입구 안 누른 컨텍스트: 동의 뒤 `/pricing` 직행 → `preregister_submit` `[{ plan: "none" }]`·`midmonth_preregister_submit` 0개. `preregisterWithMarker(browser, 31 | 29, email)`: 표지 심기(`addInitScript`, 비었을 때만) → `/` 동의 → `/pricing` 등록 → `preregister_submit` `[{ plan: "none" }]` poll → 1초 뒤 tracker 반환. 31분은 `midmonth_preregister_submit` 0개, 29분은 `[{ plan: "none" }]`. 거절 컨텍스트: `doorToMonthlyPricing(page, "reject")` → 등록 → `K.preregDone` 보임(`preregister` 내부), 1초 뒤 `preregister_submit`·`midmonth_preregister_submit` 모두 0개.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 게이트 래퍼(`tsc --noEmit`·`eslint .`) | V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V1 | 1 | unit | 게이트 래퍼(인수 시험을 뺀 vitest) | 위와 같다. 래퍼 끝 줄 `GATE_VERIFY_RESULT=green` |
| V2 | 1 | integration | 에뮬레이터 안 vitest 인수 시험 전체 | V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i7-007 테스트가 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1~6차 vitest 인수 시험은 green 이다. |
| V3 | 1 | integration | 에뮬레이터 안 Playwright i7 두 파일 | V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door.spec.ts e2e/acceptance/i7-midmonth-door-events.spec.ts --reporter=list,json"` 를 돌리면 TC-i7-001~006 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다. |
| V4 | 1 | integration | 두 리포트(`acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리 | V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i7-001~007 이 빠짐없이 있다. |
| V5 | 1 | integration | `--grep-invert TC-multi-unit-utility-splitter-i7` 로 1~6차 Playwright | V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i7"` 에서 실패가 0 이다(1~6차 Playwright 인수 시험). |
| V6 | 1 | integration | V2·V3 한 번 더, 그 뒤 `git status --short` | V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V7 | 1 | static | `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` | V7: `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다). |

V6 의 `git status --short` 에 추적 안 된 파일이 없으려면 리포트·산출물(`test-results/`·`.ultra-test-report.json`)이 `.gitignore` 에 있어야 한다. 6차까지 같은 명령이 green 이었으므로 새 산출물 경로를 만들지 않는다.

## 5. 리스크·트레이드오프

- 스텁 위에서 처음 실패할 단언(red 가 assertion 실패로 나는지 워커가 V2·V3 리포트에서 이 자리와 대조한다).

| TC | 처음 실패할 단언 | 비고 |
|---|---|---|
| TC-001 | 입구 `i7.01.midmonth_door` `toHaveCount(1)` | 앞의 「공과금 정산」 글 `toBeVisible` 은 이미 맞다 |
| TC-002 | 입구 `i7.01.midmonth_door` `toHaveCount(1)`(다음 달 화면) | 앞의 `unit_prev` 1100·1150·1200 은 5차 동작이라 맞다 |
| TC-003 | `showDoor(page2)` 의 입구 `toHaveCount(1)` | 입구가 생겨도 다음은 `midmonth_door_view` poll 이다 |
| TC-004 | `showDoor` 의 입구 `toHaveCount(1)` | 「동의 전 `midmonth_door_view` 없음」 은 지금도 맞다. 입구 단언이 앞이다 |
| TC-005 | `showDoor` 의 입구 `toHaveCount(1)` | 「이벤트 없음」·「태그 요청 0건」 은 지금도 맞다. 이벤트 단언을 입구 단언보다 앞에 두지 않는다(task N절) |
| TC-006 | `doorToMonthlyPricing` 안 `showDoor` 의 입구 `toHaveCount(1)` | 31·29분 장면은 앞 장면에서 막혀 스텁 위에서는 닿지 않는다. 구현 뒤 첫 실행에서 처음 돈다 |
| TC-007 | (가) `onConsentGranted()` 뒤 `midmonth_door_view` 항목 하나 | 스텁은 아무것도 안 보내 길이 0 이다. 앞의 「`markVisible()` 뒤 항목 없음·`sent` false」 는 이미 맞다 |

- 리스크: TC-002 의 Tab 순회는 30번 안에 입구에 닿아야 한다(계획 원문). 포커스 요소가 입구 앞에 30개를 넘으면 `tabUntil` 뒤 `activeUxKey` 단언이 진다. 호실 줄 셋(이름·지난달·이번 달)과 머리·정산 파일·월·종류·총액·방식 칸을 세어 30을 넘을 수 있는지는 구현 뒤 첫 green 실행에서 본다. 넘으면 시험 쪽 30을 바꾸지 않고 PR 에 적어 계획 쪽으로 돌려보낸다(원문 정본은 계획).
- 리스크: TC-004 의 「동의를 정하지 않은 채 입구를 누른다」 장면에서 하단 동의 띠(와 하단 고정 바)가 입구를 덮으면 Playwright 클릭이 가려진 요소로 막혀 action timeout 으로 질 수 있다. 계획 문장 순서(입구를 눌러 창을 닫은 뒤 동의)를 그대로 따랐다. 하단 바·동의 띠와 겹쳐도 입구가 가려지지 않는 것은 구현(TASK-1) 몫이고 본문 아래 여백으로 푼다(UXDR-0007 노출 시점).
- 리스크: `scrollIntoViewIfNeeded` 는 입구가 이미 보이면 스크롤하지 않는다. TC-003 의 「맨 위로 스크롤했다가 다시」 는 `window.scrollTo(0, 0)` 뒤 `showDoor` 라 입구가 첫 화면 밖일 때만 의미가 있다. 호실이 셋 이상(계산 뒤)이면 첫 화면 밖이고, 호실이 하나인 첫 방문은 첫 화면 안일 수 있다(brief 4.1절 empty). 노출 개수 하나 단언은 어느 쪽이든 맞는다.
- 리스크: 첫 방문 `/` 에서 입구가 이미 첫 화면 안이면 동의 누르는 순간(TC-003 첫 페이지, TC-006 의 `/` 동의)에 따라잡기 노출이 난다. TC-003 은 `page2` 인자로 가르고 TC-006 은 `midmonth_door_view` 를 단언하지 않아 영향이 없다.
- 리스크: TC-007 은 `createMidmonthViewTracker` 가 모듈 동의 상태를 읽으므로 장면마다 `freshAnalytics()` 로 모듈을 새로 불러온다. 스텁의 `setConsent`·`track` 은 그대로라 6차 TC-i6-005 와 같은 방식으로 `dataLayer` 에 쌓인다.
- 대응: 한 파일이 매우 길어지면(TC-003 이 가장 길다) 지역 도우미로 장면을 나누되 TC 하나에 테스트 하나 원칙은 지킨다. 한 TC 를 정말 나눠야 하면 나눈 테스트가 모두 같은 앞머리를 달고 모두 red-first 여야 한다(task 「인수 시험 작성 규칙」).
- 대응: 어떤 TC 가 스텁 위에서 green 이면 고치지 않고 멈춘다. 어느 단언이 이미 맞는지 PR 에 적는다(task N절, 계획 N절 `baseline: green` 없음).
- graphify skip 사유: graphify MCP 연결 끊김(CONNECTION_CLOSED). qmd 색인도 비어 있어(문서 0건) 직접 Read 로 영향 경로를 확인했다. `app.ts` 는 export 를 더하기만 하고 기존 export 를 바꾸지 않아 호출자 영향은 `tsc --noEmit` 통과로 갈음한다. `app.ts` 를 import 하는 기존 spec 은 `e2e/acceptance` 아래 열아홉 개이고 모두 기존 심볼만 쓴다. 신규 시험 파일 셋은 신규 파일이라 fan-in 대상이 아니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static·unit (게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`)<br>V2 충족 · integration (`emulators:exec … vitest run test/acceptance` 두 번: 26개 중 TC-i7-007 하나만 `AssertionError` 로 red(`i7-midmonth-door.test.ts:65` `expected [] to deeply equal [['event','midmonth_door_view',{}]]`), 1~6차 25개 green, 수집·import 오류 0)<br>V3 충족 · integration (`emulators:exec … playwright test` i7 두 파일 첫 실행: 6개 모두 `expect(locator).toHaveCount(1)` 기대 실패로 red, webServer 기동 실패·action timeout 0. 첫 실패 자리: 001 `i7-midmonth-door.spec.ts:104` 입구 개수, 002 같은 파일 155, 003 `i7-midmonth-door-events.spec.ts:75`(`showDoor`, 호출 126), 004 75(호출 177), 005 75(`checkRejectedDoor`, 호출 243), 006 75(`doorToMonthlyPricing`, 호출 302))<br>V4 충족 · integration (`acceptance-vitest.json` 에 007, V3 직후 `acceptance-e2e.json` 에 001~006)<br>V5 충족 · integration (1~6차 Playwright 61 passed)<br>V6 부분 확인 · vitest 두 번째 실행은 첫 실행과 같은 자리 red. Playwright 두 번째 실행은 미확인: 내 명령 실수로 남은 에뮬레이터 java 프로세스(pid 84042)가 포트 8080 을 잡아 `Could not start Firestore Emulator, port taken` 으로 못 떴고 `kill` 은 권한 거부됐다. `git status --short` 에 시험 산출물 없음(추적 안 된 것은 시험 파일 셋과 impl 문서·`.edit-scope.txt` 뿐)<br>V7 충족 · static (바뀐 경로가 `apps/web/e2e/`·`apps/web/test/acceptance/` 아래 넷뿐. 커밋 전이라 `git diff … ...HEAD` 는 빈 출력이고 `git status --short` 로 대조) | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED)·qmd 색인 비어 있음. `app.ts` 는 export 를 더하기만 하고 기존 export 는 바꾸지 않았다(tsc 통과) | 해당 없음: 이 task 의 시험은 스텁 위에서 red 가 목표라 red 자체를 V2·V3 리포트로 확인했다 | - 테스트: apps/web/test/acceptance/i7-midmonth-door.test.ts ← V2 — TC-i7-007<br>- 테스트: apps/web/e2e/acceptance/i7-midmonth-door.spec.ts ← V3 — TC-i7-001·002<br>- 테스트: apps/web/e2e/acceptance/i7-midmonth-door-events.spec.ts ← V3 — TC-i7-003·004·005·006<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, TC 하나에 테스트 하나이고 모두 V2·V3 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

### 메인 세션 재확인 (2026-11-18, 커밋 전)

위 표는 impl-worker 가 적은 것이다. 메인 세션이 직접 다시 본 것과 아직 못 본 것을 나눠 적는다.

- 고친 곳: TC-006 의 첫 사전 등록 이메일을 계획 원문대로 `midmonth-door@example.com` 으로 바꿨다(워커는 `midmonth-prereg@example.com` 으로 썼다). 1~6차 시험도 같은 이메일을 여러 시험에서 다시 쓴다.
- 직접 확인함
  - V1: 이메일을 고친 뒤 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`.
  - V2: 워커 실행이 남긴 `apps/web/test-results/acceptance-vitest.json` 에서 전체 26, 통과 25, 실패 1, 대기·todo 0 이고 실패는 TC-i7-007 의 `AssertionError`(`i7-midmonth-door.test.ts:65`) 하나다.
  - V3 의 red 자리: `emulators:exec` 없이 `cd apps/web && npx playwright test` i7 두 파일을 돌렸다(남은 에뮬레이터가 8080 에 떠 있었다). 6개 모두 입구 `toHaveCount(1)` 기대 실패(받은 값 0)이고 자리가 위 표와 같다(001 104행, 002 155행, 003~006 75행).
- 아직 못 봄(환경 사유)
  - V3·V5·V6 을 task 에 적힌 `emulators:exec` 명령 그대로 다시 돌리지 못했다. 워커가 명령 끝에 파이프를 붙여 남긴 Firestore 에뮬레이터 프로세스(워커 보고로는 pid 84042)가 포트 8080 을 잡고 있어 `Could not start Firestore Emulator, port taken` 으로 끝난다. 프로세스 조회와 종료는 이 세션 권한 밖이다.
  - V5 는 워커 보고(61 passed)뿐이다. 메인이 `emulators:exec` 없이 돌린 실행은 57 통과, 4 실패였고 네 실패(TC-i2-006·i2-008·i3-014·012)는 모두 기대값 자리에 `에뮬레이터 없음(FIRESTORE_EMULATOR_HOST 가 없다)` 가 온 것이라 회귀 판정에 쓸 수 없다.
- 다음에 할 일: 포트 8080 의 에뮬레이터 프로세스를 끝낸 뒤 V3·V5 명령과 V6(두 번째 V2·V3)을 그대로 돌린다. 그다음 리뷰와 PR 이다. 이 커밋은 push 하지 않았다.

### 재개 세션 확인 (2026-11-18, 에뮬레이터 포트가 풀린 뒤)

하네스가 포트 8080 을 쥐고 있던 고아 에뮬레이터 프로세스를 끝냈다. 위 「아직 못 봄」 항목을 task 에 적힌 `emulators:exec` 명령 그대로 다시 돌렸다. 아래 값이 위 표와 「메인 세션 재확인」의 미확인 칸을 대신한다.

| V | 결과 | 근거 |
|---|---|---|
| V1 | 충족 | 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`(리뷰 반영 뒤 다시 돌린 값) |
| V2 | 충족 | `acceptance-vitest.json` 전체 26, 통과 25, 실패 1, 대기 0, todo 0. 실패는 TC-i7-007 의 `AssertionError`(`i7-midmonth-door.test.ts:65`, `expected [] to deeply equal [['event','midmonth_door_view',{}]]`) 하나 |
| V3 | 충족 | `acceptance-e2e.json` expected 0, unexpected 6, skipped 0, flaky 0. 6개 모두 입구 `expect(locator).toHaveCount(1)` 기대 실패(받은 값 0). 자리는 `i7-midmonth-door.spec.ts:104`(001)·`155`(002), `i7-midmonth-door-events.spec.ts:88`(`showDoor`, 003~006) |
| V4 | 충족 | 두 리포트의 테스트 이름 앞머리에 TC-multi-unit-utility-splitter-i7-001~007 이 모두 있다 |
| V5 | 충족 | 1~6차 Playwright 61 passed, 실패 0 |
| V6 | 충족 | V2·V3 을 같은 순서로 한 번 더 돌려 TC 별 결과와 첫 실패 자리가 첫 실행과 같다. `git status --short` 에 추적 안 된 파일이 없다 |
| V7 | 충족 | `git diff --name-only origin/epic/multi-unit-utility-splitter-i7...HEAD` 가 시험 파일 셋·`apps/web/e2e/support/app.ts`·이 구현 문서뿐이다 |

스텁 위 red 네 가지 확인: 실패 7건이 모두 assertion 실패다. 수집·import·컴파일 오류와 skip·todo 가 0건이다. 실패한 TC-ID 일곱이 task `authors` 와 같다. 통과한 i7 테스트는 없다(`baseline: green` TC 없음).

리뷰 반영(자율 리뷰 1회, `i7-midmonth-door-events.spec.ts` 만 고쳤다). 고친 뒤 게이트 래퍼와 V3 명령을 다시 돌려 위 표 값을 얻었다.

- 「하나 그대로」 단언 둘(TC-003 둘째 누름 뒤 노출, TC-004 누름 뒤 노출)이 대기 없이 바로 셌다. 계획 1절 「늘지 않는다·없다 는 동작 뒤 1초 기다린 다음 센다」 대로 `EVENT_SETTLE_MS` 대기를 앞에 넣었다.
- TC-003 새로 고침 뒤 노출은 poll 로 `viewsBefore + 1` 에 닿은 뒤 1초 기다려 같은 값인지 한 번 더 본다(뒤따르는 중복 노출을 잡는다).
- TC-003 의 `sourceCount`·`joinedParams` 가 페이지 인자 없이 tracker 전체를 셌다. 두 도우미에 `page` 인자를 더해 TC-003 은 `visit` 페이지 항목만 본다(판정 요약의 「모두 `page2` 인자로 거른다」 와 코드를 맞췄다).
- TC-004 의 동의 버튼을 계획 원문 Key(`i2.01.consent_accept`)로 찾게 바꿨다(판정 요약 「동의 버튼」).
- 반영하지 않은 제안: TC-002 와 TC-001 둘째 열림이 `expectMidmonthDialog` 로 `aria-modal`·`aria-labelledby`·`aria-describedby` 까지 다시 본다는 지적. 계획 TC-002 가 「TC-001 과 같은 글」 과 가격·구독 시작·한도 문구 없음·날짜 칸 없음을 요구해 같은 지역 함수를 쓰는 편이 원문에 가깝고 green 판정을 바꾸지 않아 그대로 뒀다.
- 구현 뒤에만 판정되는 것 둘은 5절 리스크 그대로다(TC-002 Tab 30번 안 도달, TC-004 동의 전 입구가 하단 띠에 가려지는지). 스텁 위에서는 입구 단언에서 멈춰 그 뒤 줄이 아직 한 번도 돌지 않았다.

## N. Notes

- 시험 파일만 쓰는 batch 하나라 승인된 impl-plan 위에서 impl-worker 가 한 번에 쓴다. TASK-0a 스텁이 머지돼 있어 시험이 컴파일된다(없으면 `K7` 의 `uxKeys` 이름이 undefined 가 되어 `tsc` 가 진다).
- 모든 TC 가 한 구현 task(TASK-1)의 `tested-by` 라 파일을 task 별로 가르지 않았다. 화면 동작(001·002)과 이벤트(003~006)로만 나눴다.
- TC-005 의 「이벤트 없음」 은 지금도 맞지만 같은 TC 의 입구 1개 단언이 먼저 실패해 red 다. 이벤트 단언을 입구 단언보다 앞에 두지 않는다.
- 계획 TC-006 근거의 verifies 는 AC-i7-002(파생 사전 등록)다. 이 시험 이름 앞머리는 `TC-multi-unit-utility-splitter-i7-006` 이다.
- 한자·이모지를 쓰지 않는다. 시험 이름·주석은 한글이고 식별자만 영어다.
