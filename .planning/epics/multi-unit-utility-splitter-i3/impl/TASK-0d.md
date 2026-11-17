<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/tasks/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 3차 인수 시험 TC-i3-001~014 작성

## 판정 요약

- 만드는 것: 3차 인수 시험 14개를 TASK-0a 스텁과 이번 에픽 `uxKeys` 이름 위에 쓴다. 새 파일 여섯(vitest 셋 `support/i3-base.ts`·`i3-moveout.test.ts`·`i3-build.test.ts`, Playwright 셋 `i3-moveout.spec.ts`·`i3-moveout-events.spec.ts`·`i3-links.spec.ts`)과 `e2e/support/app.ts` 의 export 추가다. 앱 코드는 읽지도 고치지도 않는다. 기대값은 task·brief 4.1~4.3절·context 원문에서만 가져온다(오라클이 구현과 함께 틀리지 않게).
- 지금 판정할 것: 사람이 정할 결정은 없다. 원문이 순서·방법을 정하지 않아 이 문서가 정한 것 다섯과 V7 기준 하나를 확인한다.
  - (1) 일수 기준 입력 도우미는 테스트 계획 1절 순서(`dayrule_actual` 이 마지막)를 따른다. 그 순서로는 월 몫을 채울 때 결과가 먼저 나와 `moveout_calc_complete` 가 `day_rule: 'actual'` 로 이미 난다(이벤트는 처음 보일 때 한 번). TC-012 의 `fixed30` 문장이 닿으려면 `fixed30` 을 월 몫보다 먼저 눌러야 하므로 TC-012 일수 부분만 도우미 없이 그 순서로 쓴다.
  - (2) TC-011~014 의 「동의를 마친」 컨텍스트는 2차 `/` 의 동의 띠(`[data-sdlc-consent=accept]`)에서 수락한 뒤 `/moveout` 을 연다. 링크 시험(TASK-2 몫)이 퇴실 페이지 동의 띠(TASK-1 몫)에 기대지 않게 하려는 것이다. 동의 전·거절·같은 페이지 수락을 보는 부분만 `/moveout` 의 띠를 쓴다.
  - (3) 미리보기(`01.notice_preview`)는 `toHaveText(줄.join(' '), { useInnerText: true })` 로 줄 구조(`<p>`·`<pre>`)를 구현에 맡긴다. 클립보드·글 칸 값은 `'\n'` 으로 나눈 줄을 `toEqual` 로 견준다.
  - (4) 이벤트 params 「비어 있다」 는 `params ?? {}` 를 `{}` 와 견준다(`track` 이 세 번째 칸을 빼든 `{}` 든 통과).
  - (5) TC-010 은 `// @vitest-environment jsdom` 과 `DOMParser` 로 `out/moveout.html` 을 읽는다. 새 패키지를 더하지 않는다. 스크립트가 실행되지 않아 「스크립트 실행 전 HTML 본문」 조건과도 맞는다.
  - (6) V7 의 `git diff --name-only` 에는 이 구현 문서(`.planning/epics/multi-unit-utility-splitter-i3/impl/TASK-0d.md`)가 docs 커밋으로 올라 `.planning/` 경로 하나가 더 든다. 코드 범위 판정에서 `.planning/` 아래 문서는 뺀다. 비교 기준 `epic/multi-unit-utility-splitter-i3` 는 `origin/epic/multi-unit-utility-splitter-i3` 로 읽는다(TASK-0a 와 같은 처리).
- 남은 위험: 「실패가 모두 assertion」 판정은 리포트 JSON 을 읽어야 해서 기계 한 줄이 아니다(4절 V2·V3). 이벤트 「나지 않는다」 는 기다림(`EVENT_SETTLE_MS`)으로 보므로 느린 구현에서 거짓 통과가 날 수 있다(2차와 같은 방식). TC-015(device_manual)와 오가닉 검색 엔진 목록 전체·호실 이름이 빈 경우 문구는 이 task 가 보지 않는다(task N절). `verify_gate_mapping.py` 는 `GATE_MAPPING=red`(「task 에 없는 V 번호가 있다: V1~V6」)다. task 4절 V1~V6 줄이 `V1 (단위 게이트 보존):` 꼴이라 스크립트 정규식(`V<번호>` 바로 뒤 `:`·`.`·`)`)이 V7 만 읽은 결과이고 task 파일은 이 단계가 고치지 않는다(TASK-0a 와 같다). 손으로 확인한 결과 4절 표가 V1~V7 일곱을 모두 덮고 게이트 칸은 `static`·`unit`·`integration` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1~4.3절, `context/TASK-0d.md`·`context/TASK-0a.md` 뿐이다. QA 역할이라 구현 본문(`lib/**` 구현, `app/**`, `components/**`)은 읽지 않았다. 읽은 것: TASK-0a 스텁의 export 선언(`lib/moveout.ts`·`moveout-notice.ts`·`moveout-analytics.ts`·`analytics.ts` 타입 줄), `lib/ux-keys.ts` 의 키 이름, 2차 도우미·인수 시험, 설정 파일. 새 화면을 띄우지 않는 시험 task 라 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다.
- A2: 요소는 `byKey`(`[data-ux-key="<uxKeys 값>"]`)로 찾는다. 이번 에픽 이름은 `K3`(batch 3 에서 `app.ts` 에 더함), 정산 입력·가격 화면·동의 띠의 기존 요소는 2차 `K`(`billTotal`·`unitRow`·`unitCurr`·`consentReject`·`comingSoon`·`planMonthly`·`planYearly`·`planSelected`·`preregEmail`·`preregSubmit`·`preregError`·`preregDone`)로 찾는다. `PricingBack`(`uxKeys.multiUnitUtilitySplitterI203PricingBack`)은 `K` 에 없고 `K` 를 바꾸지 않으므로 TC-009 가 `uxKeys` 를 직접 import 한다.
- A3: 문구는 brief 4.1~4.3절 「보이는 문구」 글자 그대로 견준다. 근거 줄(`result_unit_price`·`result_usage`·`result_days`·`result_basis_days`)은 `toContainText`, 금액 노드(`result_share`·`result_total`)·오류·빈 문장·참고 금액 문장은 `toHaveText`(글 전체).
- A4: 시험은 lib 의 상수·함수 결과를 기대값으로 가져오지 않는다(`i2-base.ts` 주석과 같은 원칙). 시험 대상 함수만 vitest 가 부르고 `MoveoutInput` 은 `import type` 으로만 가져온다. 스텁이 구현으로 바뀌어 던질 때를 대비해 호출은 2차 `attempt` 로 감싸 기대값과 다른 값으로 견준다.
- A5: 1·2차 시험 파일과 `K` 기존 항목·기존 도우미는 건드리지 않고 `app.ts` 에는 export 만 더한다.
- A6: 시험 안에서 빌드 환경값을 바꾸지 않는다. `webServer` 가 `npm run build:acceptance` 로 빌드하고(`SDLC_SITE_URL` 없음) 그래서 TC-005 「계산한 곳」 줄은 `location.origin` 이다.
- A7: 파일은 구현 task 별로 가른다(TASK-1: `i3-moveout*`·`i3-build*`, TASK-2: `i3-links*`). 한 파일의 TC 가 다른 task 몫을 머리에서 견주지 않는다(plan-qa-07). `i3-links.spec.ts` 가 `/moveout` 을 여는 TC 는 그 페이지가 이미 있다고 보지 않고 요소가 없으면 `expect` 로 지게 쓴다.

## 2. 영향 파일

실재 확인: 수정 대상 `apps/web/e2e/support/app.ts` 는 Read 로 확인했다. 새 파일 여섯은 부모 디렉토리가 있고 같은 이름 파일이 아직 없음을 Glob 으로 확인했다(`i3-*` 0건). 참고만 하는 실재 파일: `apps/web/e2e/support/emulator.ts`, `apps/web/test/acceptance/support/i2-base.ts`·`emulator.ts`, 2차 인수 시험 `i2-notice.spec.ts`·`i2-pricing.spec.ts`·`i2-notice.test.ts`, `playwright.config.ts`, `vitest.config.ts`, `package.json`.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/i3-base.ts` | 신규 | 눈금·일수·둘 다 `MoveoutInput` 픽스처, 안내 문자 기대 줄(눈금·일수·둘 다), 참고 금액 문장·`muus.moveout_ref.v1` 글자 상수. vitest 와 Playwright 가 함께 쓴다 | read |
| `apps/web/test/acceptance/i3-moveout.test.ts` | 신규 | TC-002(`calcMoveout`·`daysInMonth`·`occupiedDays`·`firstDayOfMonth`), TC-006(`buildMoveoutNotice`·`moveoutPageUrl`) | read |
| `apps/web/test/acceptance/i3-build.test.ts` | 신규 | TC-010: `apps/web/out/moveout.html`·`sitemap.xml` 파일 읽기 | read |
| `apps/web/e2e/support/app.ts` | 수정 | export 추가만: `K3`(이번 에픽 Key 38개), `enterMoveoutMeterInput`, `enterMoveoutDaysInput`. 기존 export 불변 | read |
| `apps/web/e2e/acceptance/i3-moveout.spec.ts` | 신규 | TC-001·003·004·005·007 | read |
| `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` | 신규 | TC-011·012 | read |
| `apps/web/e2e/acceptance/i3-links.spec.ts` | 신규 | TC-008·009·013·014(TC-014 는 에뮬레이터) | read |

**손대지 말 것**
- 앱 코드·스텁: `apps/web/lib/**`(구현·스텁·`ux-keys.ts`), `apps/web/app/**`, `apps/web/components/**`. 읽는 것도 위 A1 의 선언·키 이름까지다(V7).
- 시험 설정: `apps/web/vitest.config.ts`·`playwright.config.ts`·`apps/web/package.json`, CI 정의(`.github/`, TASK-0c). 패키지를 더하지 않는다.
- 1·2차 인수 시험 파일(`apps/web/e2e/acceptance/{i2-*,notice,pricing,settlement,settlement-events}.spec.ts`, `apps/web/test/acceptance/*.test.ts` 의 기존 파일), `app.ts` 의 기존 `K`·도우미, `emulator.ts` 두 파일, `i2-base.ts`.
- TC-i3-015(device_manual, post_deploy).

## 3. Commit 로드맵

task 권장(3 batch)은 한 batch 가 200줄을 넘겨 여섯으로 늘렸다. 파일은 5개 미만이고 줄 수만 갈렸다. 줄 수는 추정이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | vitest 인수 시험: 기준 입력 픽스처와 TC-002·006 | `apps/web/test/acceptance/support/i3-base.ts`, `apps/web/test/acceptance/i3-moveout.test.ts` | 끝에 래퍼 게이트(V1). 이 파일의 red 는 4절 V2 명령을 이 파일로 좁혀 돌려 TC-002·006 이 assertion 으로 지는지 본다 |
| 2 | vitest 인수 시험: 정적 빌드 TC-010 | `apps/web/test/acceptance/i3-build.test.ts` | 끝에 래퍼 게이트. `npm run build` 뒤 4절 V2 명령을 이 파일로 좁혀 TC-010 이 `existsSync` assertion 으로 지는지 본다 |
| 3 | Playwright 도우미 `K3`·두 입력 도우미와 TC-001·003 | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-001·003) | 끝에 래퍼 게이트. 4절 V3 명령을 `i3-moveout.spec.ts` 로 좁혀 두 TC 가 expect 로 지는지, V5 명령으로 기존 도우미 회귀가 없는지 본다 |
| 4 | Playwright TC-004·005·007 | `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-004·005·007 추가) | 끝에 래퍼 게이트. 위와 같이 좁혀 TC-001·003·004·005·007 이 모두 expect 로 지는지 본다 |
| 5 | Playwright 이벤트 TC-011·012 | `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` | 끝에 래퍼 게이트. V3 명령을 이 파일로 좁혀 돌린다 |
| 6 | Playwright 링크·이벤트 TC-008·009·013·014 | `apps/web/e2e/acceptance/i3-links.spec.ts` | 끝에 래퍼 게이트. 이어서 V3·V4·V5·V6·V7 전체를 돈다(4절) |

게이트 규칙: 단위 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` 로 돌린다(`~` 는 글자 그대로 둔다, 절대 경로로 풀지 않는다). 래퍼의 vitest 는 task V1 명령과 같아 인수 시험을 제외하므로 래퍼는 V1(eslint·`tsc --noEmit`·단위 vitest·build)만 받는다. 인수 시험의 red 는 래퍼로 받을 수 없다. 이 batch 가 쓴 파일의 red 는 V2·V3 명령의 파일 인자만 좁혀 직접 돌려 본다. 래퍼에 `--only` 로 인수 시험 파일을 주지 않는다(의도된 red 가 래퍼를 red 로 만든다).

분할 근거: 1 책임 ≤ 1 commit, 도우미는 첫 소비자와 한 batch. 줄 수 추정은 1: 200, 2: 60, 3: 190, 4: 150, 5·6: 각 150~200. 200줄을 넘기면 TC 단위로 나눠 올린다.

### 작성 요령 공통 (모든 batch)

- 테스트 이름은 TC ID 긴 꼴로 시작한다(`test('TC-multi-unit-utility-splitter-i3-001 …')`). TC 하나에 테스트 하나다. 이름 뒤는 context 사본 2절 제목 문장을 그대로 쓴다.
- 클릭·입력 전에 그 요소를 `expect(locator).toBeVisible()` 로 먼저 단언한다(2차 `clickVisible`·`fillVisible`). 페이지가 없으면 action timeout 이 아니라 expect 실패로 진다. 「없다」 단언(`toHaveCount(0)`)은 같은 상태의 앞선 양의 단언(그 상태가 실제로 보임) 뒤에 둬 빈 페이지에서 거짓 통과하지 않게 한다.
- `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, 에뮬레이터 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기, 클립보드 거절 주입)만 한다. 단언을 두지 않는다. 한 파일의 TC 가 다른 task 몫을 머리에서 견주지 않는다.
- 도우미(`enterMoveoutMeterInput`·`enterMoveoutDaysInput`)는 준비만 하고 단언하지 않는다. 기다리는 요소는 입력 Key 뿐이다(`fillVisible`·`clickVisible` 이 그 요소만 본다).
- 몫 금액(12,000원·10,000원·10,333원·3,000원·15,000원)은 기대값으로만 쓰고 화면 입력에 넣지 않는다. 입력은 고지서 총액·사용량·눈금·월 몫뿐이다.
- 결과 객체는 `MoveoutOutcome` 의 오류·incomplete 꼴을 `toEqual`, `MoveoutResult`·`UtilityShare` 는 `toMatchObject`(`shares` 는 길이까지 맞는다)로 본다.
- 이벤트 TC 는 2차 `trackAnalytics`·`newTrackedContext`·`eventParams`·`acceptConsent`·`EVENT_SETTLE_MS` 로 모은 `['event', name, params]` 를 본다(페이지 이동을 넘어 모은 목록). 「난다」 는 `expect.poll`, 「나지 않는다」 는 `waitForTimeout(EVENT_SETTLE_MS)` 뒤 개수 단언. 특정 페이지의 것만 볼 때는 `eventParams(tracker, name, page)`.
- 31분 전 표지(TC-013)는 `context.addInitScript` 로 `sessionStorage['muus.moveout_ref.v1']` 에 `new Date(Date.now() - 31 * 60_000).toISOString()` 을 넣는다.
- TC-014 는 기본 모드이고 `beforeEach` 에서 `emulatorEnabled()` 일 때 `clearEmulatorDocuments()` 를 부른다(2차 `i2-pricing.spec.ts` 와 같다, `test.describe.configure({ mode: 'default' })`). 문서는 2차 `registered()` 와 같은 모양으로 읽는다(`readEmulatorDocuments('preregistrations')`, 문자열이면 그대로 돌려 기대가 진다).
- 시험 안에서 빌드 환경값(`process.env`)을 바꾸지 않는다.

### Batch 1 작성 요령 (vitest)

`i3-base.ts`(`import type { MoveoutInput } from "../../../lib/moveout"`):
- `METER_INPUT`: `unitName '201호'`, `moveoutDate '2026-12-10'`, `utility 'electric'`, `basis 'meter'`, `startDate ''`, `dayRule 'actual'`, `meter.electric { billTotal 90000, billUsage 450, prev 1100, moveout 1160 }`, `meter.water` 모두 null, `monthShare` 둘 null. 다른 입력은 이 객체를 펼쳐 바꾼다(`{ ...METER_INPUT, … }`).
- `DAYS_INPUT`: `unitName '102호'`, `utility 'water'`, `basis 'days'`, `moveoutDate '2026-12-10'`, `startDate '2026-12-01'`, `dayRule 'actual'`, `monthShare { electric null, water 31000 }`, `meter` 모두 null. `fixed30` 은 `{ ...DAYS_INPUT, dayRule: 'fixed30' }`.
- `BOTH_INPUT`: `METER_INPUT` 에 `utility 'both'`, `meter.water { billTotal 60000, billUsage 120, prev 300, moveout 306 }`.
- 글자 상수: `MOVEOUT_NOTE_TEXT = '사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다.'`, `MOVEOUT_REF_KEY = 'muus.moveout_ref.v1'`, `MOVEOUT_TITLE = '퇴실 공과금 일할 계산기'`.
- 기대 줄: `meterNoticeLines(url)`(TC-005 여덟 줄 그대로: `201호 퇴실 공과금 정산 안내`·`퇴실일 2026-12-10`·`전기 눈금 기준`·`지난 고지서 90,000원·450kWh, 단가 200원/kWh`·`눈금 1100→1160, 사용량 60kWh`·`퇴실 몫 12,000원`·`MOVEOUT_NOTE_TEXT`·`계산한 곳 ${url}`), `daysNoticeLines(url, 'actual' | 'fixed30')`(`102호 퇴실 공과금 정산 안내`·`퇴실일 2026-12-10`·`수도 거주 일수 기준(당월 일수)`/`(30일 고정)`·`한 달 몫 31,000원, 거주 10일(2026-12-01~2026-12-10), 기준 31일`/`기준 30일`·`퇴실 몫 10,000원`/`10,333원`·노트·`계산한 곳 ${url}`).

`i3-moveout.test.ts`:
- TC-002 한 테스트. `attempt(() => calcMoveout(METER_INPUT))` 를 `toMatchObject({ ok: true, result: { unitName: '201호', moveoutDate: '2026-12-10', basis: 'meter', dayRule: null, total: 12000, shares: [{ kind: 'meter', utility: 'electric', billTotal: 90000, billUsage: 450, unitPriceWon: 200, prev: 1100, moveout: 1160, usage: 60, amount: 12000 }] } })`. 일수 `actual` 은 `shares[0]` `{ kind: 'days', utility: 'water', monthShare: 31000, startDate: '2026-12-01', moveoutDate: '2026-12-10', occupiedDays: 10, basisDays: 31, amount: 10000 }`, `fixed30` 은 `basisDays: 30, amount: 10333`. `BOTH_INPUT` 은 `total: 15000` 과 `shares` `[{ utility: 'electric', amount: 12000 }, { utility: 'water', unitPriceWon: 500, usage: 6, amount: 3000 }]`. 눈금 moveout 1090 은 `toEqual({ ok: false, reason: 'invalid', errors: [{ kind: 'meter_decreased', utility: 'electric' }] })`, 일수 `moveoutDate` `'2026-11-30'`·`'2027-01-05'` 는 `toEqual({ ok: false, reason: 'invalid', errors: [{ kind: 'date_out_of_range' }] })`. `calcMoveout(emptyMoveoutInput())` 과 `billUsage: 0` 인 눈금 입력은 `toEqual({ ok: false, reason: 'incomplete' })`. `daysInMonth('2026-12-10')` 31, `daysInMonth('2027-02-01')` 28, `occupiedDays('2026-12-01', '2026-12-10')` 10, `firstDayOfMonth('2026-12-10')` `'2026-12-01'`(모두 `attempt` 로 감싼다).
- red: 스텁이 `{ ok: false, reason: 'invalid', errors: [] }` 를 돌려주므로 첫 `toMatchObject` 가 assertion 으로 진다. 예외가 나도 `attempt` 가 `{ threw }` 로 바꿔 같은 단언에서 진다.
- TC-006 한 테스트. 눈금 입력의 결과로 `buildMoveoutNotice(result, 'https://example.test/moveout')` 를 `'\n'` 으로 나눈 줄이 `meterNoticeLines('https://example.test/moveout')` 와 `toEqual`(마지막 두 줄이 노트와 `계산한 곳 https://example.test/moveout`). 일수 `actual`·`fixed30` 은 `daysNoticeLines`. 둘 다 결과는 줄이 `전기 몫 12,000원`·`수도 몫 3,000원`·`퇴실 몫 합계 15,000원` 을 `toContain` 하고 `퇴실 몫 12,000원` 줄은 `not.toContain`. `moveoutPageUrl('https://hosil-utility-split.web.app')` 는 `'https://hosil-utility-split.web.app/moveout'`, `moveoutPageUrl(undefined)` 는 `null`.
- 결과가 ok 가 아니면(스텁) `expect(outcome.ok).toBe(true)` 가 먼저 지게 하고 뒤따라 `if (!outcome.ok) return` 으로 타입을 좁힌다(2차 `i2-notice.test.ts` 와 같다).

### Batch 2 작성 요령 (vitest, 파일 읽기)

`i3-build.test.ts`(첫 줄 `// @vitest-environment jsdom`, 2차 `storage.test.ts` 와 같은 방식):
- 경로는 `fileURLToPath(new URL('../../out/moveout.html', import.meta.url))`. `expect(existsSync(path)).toBe(true)` 를 읽기 전에 단언하고 `sitemap.xml` 도 같다. 파일이 없으면 ENOENT 가 아니라 assertion 으로 진다. 읽기는 `readFileSync(path, 'utf8')`.
- `new DOMParser().parseFromString(html, 'text/html')` 로 `title` 이 `'퇴실 공과금 일할 계산기 | 호실 공과금 정산기'`, `meta[name=description]` content 가 비어 있지 않고 `퇴실 공과금 일할 계산기` 나 `퇴실` 을 담고, `meta[name=robots]`·`meta[name=googlebot]` 의 content 가운데 `noindex` 를 담은 것이 0개, `h1` 텍스트가 `퇴실 공과금 일할 계산기`, `body.textContent` 가 `계산 방법` 을 담는다. `sitemap.xml` 은 `<loc>` 를 정규식으로 모아 `new URL(loc).pathname` 이 `/moveout` 으로 끝나는 것이 정확히 하나.

### Batch 3 작성 요령 (Playwright 도우미와 TC-001·003)

`app.ts` 에 더하는 export(기존 줄 사이에 끼우지 않고 파일 끝에 모은다):
- `K3`: `byKey` 로 찾을 이번 에픽 38개. 속성 이름은 Key 접미를 camelCase 로 바꾼 것이다(`main_link`→`mainLink`, `dayrule_fixed30`→`dayruleFixed30`). `01.*` 37개는 `uxKeys.multiUnitUtilitySplitterI301<속성 첫 글자 대문자>`(`lib/ux-keys.ts` 117~190행 부근에서 이름을 확인했다), `moveoutLink` 하나만 `uxKeys.multiUnitUtilitySplitterI302MoveoutLink`. `as const`, 2차 `K` 와 같은 꼴.
- `enterMoveoutMeterInput(page, options: { moveout?: string } = {})`: 순서는 `unit_name` `201호`, `moveout_date` `2026-12-10`, `utility_electric` 클릭, `basis_meter` 클릭, 첫 `bill_total` 90000, 첫 `bill_usage` 450, 첫 `meter_prev` 1100, 첫 `meter_moveout`(`options.moveout ?? '1160'`). 값은 `METER_INPUT` 에서 가져온다(`String(…)`). `fillVisible`·`clickVisible` 만 쓰고 단언하지 않는다. `app.ts` 가 이미 `i2-base` 를 가져오므로 `i3-base` import 를 더해도 새 의존 방향이 아니다.
- `enterMoveoutDaysInput(page)`: 순서는 `unit_name` `102호`, `utility_water` 클릭, `basis_days` 클릭, `moveout_date` `2026-12-10`, `start_date` `2026-12-01`, 첫 `month_share` 31000, `dayrule_actual` 클릭(테스트 계획 1절 순서 그대로, 판정 요약 (1)). `DAYS_INPUT` 에서 값을 가져온다.

`i3-moveout.spec.ts`(첫 batch 에 둘 TC):
- TC-001: `page.goto('/moveout')`. `h1` 이 `MOVEOUT_TITLE`, `K3.resultEmpty` 가 `퇴실일과 고지서·눈금 칸을 채우면 퇴실 몫이 나옵니다.`, `K3.noticeCopy` 가 `toBeDisabled()`. `enterMoveoutMeterInput` 뒤 `K3.utilityGroup` `toHaveCount(1)`, 첫 `resultUnitPrice` 에 `단가 200원/kWh`, 첫 `resultUsage` 에 `사용량 60kWh(1100→1160)`, `K3.result` 에 `201호 퇴실 몫`, 첫 `resultShare` `toHaveText('12,000원')`, `referenceNote` `toHaveText(MOVEOUT_NOTE_TEXT)`, `resultEmpty`·`resultBlocked`·`resultTotal` `toHaveCount(0)`, `K3.result` 의 `aria-live` 가 `polite`.
- TC-003: `goto('/moveout')` → `basis_days` 클릭 → `start_date`·`dayrule_actual`·`dayrule_fixed30` 이 보이고 `dayrule_actual` 의 `aria-pressed` 가 `true`. `start_date` 가 빈 값인 것을 단언한 뒤 `moveout_date` 에 `2026-12-10` 을 넣으면 `start_date` 값이 `2026-12-01`. 이어 `unit_name` `102호`, `utility_water` 클릭, 첫 `month_share` 31000(도우미를 쓰지 않는다: 자동 채움을 중간에 단언해야 해서). 첫 `result_days` 에 `거주 10일`, 첫 `result_basis_days` 에 `기준 31일`, `result` 에 `102호 퇴실 몫`, 첫 `result_share` `10,000원`. `dayrule_fixed30` 클릭 뒤 `기준 30일`·`10,333원`, `dayrule_fixed30` 의 `aria-pressed` 가 `true`.

### Batch 4 작성 요령 (Playwright TC-004·005·007)

- TC-004: 눈금은 `enterMoveoutMeterInput(page, { moveout: '1090' })` 뒤 첫 `meter_error` `toHaveText('퇴실일 눈금이 지난 정산 눈금보다 작습니다. 지난 정산 눈금보다 크거나 같은 값을 넣어 주세요.')`, 첫 `meter_moveout` 의 `aria-invalid` 가 `true`, `aria-describedby` 에 그 오류 요소의 `id` 가 들었다(`id` 가 `null` 이면 지게 먼저 `not.toBeNull()`). `result_blocked` `표시한 칸을 고치면 퇴실 몫이 나옵니다.`, `result_share`·`result_unit_price`·`reference_note` `toHaveCount(0)`, `notice_empty` `퇴실 몫이 나오면 여기에 안내 문자가 만들어집니다.`, `notice_copy` `toBeDisabled()`. 이어 `context.newPage()` 에서 `enterMoveoutDaysInput` 뒤 `moveout_date` 를 `2026-11-30` 으로 바꾸면 `date_error` `toHaveText('퇴실일이 일할 시작일보다 앞서거나 다른 달입니다. 시작일과 같은 달의 시작일 이후 날짜를 넣어 주세요.')`, `moveout_date` `aria-invalid` `true`, 금액·복사 막힘이 위와 같다. `2027-01-05` 로 바꾸면 `start_date` 값이 여전히 `2026-12-01` 이고 같은 문구와 막힘.
- TC-005: 권한은 설정의 `clipboard-read`·`clipboard-write` 를 쓴다. 눈금 입력 뒤 `url = new URL(page.url()).origin + '/moveout'`, `meterNoticeLines(url)`. `K3.noticePreview` `toHaveText(줄.join(' '), { useInnerText: true })`(판정 요약 (3)). `noticeCopy` 클릭 뒤 `navigator.clipboard.readText()` 를 `'\n'` 으로 나눈 값이 `toEqual(줄)`, `noticeCopied` `toHaveText('복사했습니다')` 와 `role` `status`, `noticeCopyError`·`copyFallback` `toHaveCount(0)`.
- TC-007: `denyClipboardWrite(context)` 를 이동 전에 부른다. 눈금 입력 뒤 `noticeCopy` 클릭 → `noticeCopyError` `toHaveText('복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.')` 와 `role` `alert`, `noticeCopy` 의 `aria-describedby` 에 그 `id`. `copyFallback` 은 `toHaveJSProperty('readOnly', true)`, `page.getByLabel('복사할 안내 문구')` 가 그 요소(`data-ux-key` 값이 `uxKeys.multiUnitUtilitySplitterI301CopyFallback`), 값을 `'\n'` 으로 나눈 줄이 `meterNoticeLines(url)` 와 `toEqual`, 미리보기 글과 같고, `toBeFocused()`, 선택 범위는 2차 `i2-notice.spec.ts` 의 `expect.poll` 꼴(`selectionStart` 0, `selectionEnd` 값 길이). `noticeCopied` `toHaveCount(0)`.

### Batch 5 작성 요령 (Playwright 이벤트 TC-011·012)

- 공통: 파일 안 도우미 `moveoutEvents(tracker)`(`tracker.entries` 에서 `['event', …]` 항목만), `normalize(params) = params ?? {}`(판정 요약 (4)). `test.beforeEach` 는 쓰지 않는다. 컨텍스트마다 `newTrackedContext(browser)` 가 준비를 맡는다.
- TC-011: 동의를 마친 컨텍스트는 `/` 에서 `acceptConsent` 한 뒤 `context.newPage()` 로 연다(판정 요약 (2)). `goto('/moveout', { referer: 'https://www.google.com/' })` 는 그 페이지의 `moveout_view`·`moveout_organic_view` 가 `expect.poll` 로 한 번씩, 둘의 params 는 `{}`. referer 없이 연 새 페이지와 `https://www.google.com/` referer 로 `/moveout?utm_medium=cpc` 를 연 페이지는 `moveout_view` 한 번, `moveout_organic_view` 0(`EVENT_SETTLE_MS` 뒤). 동의 전 새 컨텍스트는 `https://search.naver.com/` referer 로 열고 `[data-sdlc-consent=accept]` 가 보이는 것을 먼저 단언한 뒤 `moveoutEvents` 가 비고 `blockedRequests` 가 `[]`. 그 페이지에서 `acceptConsent` 하면 `moveout_view`·`moveout_organic_view` 가 한 번씩. 새 컨텍스트에서 `K.consentReject` 를 누르면 `EVENT_SETTLE_MS` 뒤에도 `moveoutEvents` 가 비어 있다.
- TC-012: 동의 컨텍스트에서 `enterMoveoutMeterInput(page, { moveout: '1090' })` → `K3.resultBlocked` 가 보이고(오류 상태 확정) `EVENT_SETTLE_MS` 뒤 `moveout_calc_complete` 0 → 첫 `meter_moveout` 을 `1160` 으로 고치면 `moveout_calc_complete` 가 `[{ basis: 'meter', utility: 'electric' }]`(`toEqual`, `day_rule` 칸 없음), `1170` 으로 다시 바꿔도 `EVENT_SETTLE_MS` 뒤 그대로 한 건. `noticeCopy` 클릭 뒤 `moveout_notice_copy` 가 같은 params 로 한 건. 두 이벤트 `JSON.stringify` 가 `201호`·`2026`·`1160`·`1170`·`12000`·`90000`·`안내` 를 담지 않는다. 새 페이지에서 일수는 `basis_days`·`utility_water`·`dayrule_fixed30` 을 먼저 누르고 `unit_name`·`moveout_date`·`start_date`·`month_share` 순으로 채워(판정 요약 (1)) `moveout_calc_complete` 가 `[{ basis: 'days', utility: 'water', day_rule: 'fixed30' }]`. `denyClipboardWrite` 를 건 새 컨텍스트(`permissions: ['clipboard-read']`)는 `/` 에서 동의, 눈금 입력, `moveout_calc_complete` 한 건을 기다린 뒤 `noticeCopy` 를 누르고 `noticeCopyError` 가 보이며 `EVENT_SETTLE_MS` 뒤 `moveout_notice_copy` 0. 동의 전 새 컨텍스트는 눈금 입력과 `noticeCopy` 클릭 뒤 `noticeCopied` 가 보이고 이벤트가 없는 것을 확인한 다음 `acceptConsent` 하면 `moveout_calc_complete` 한 건, `EVENT_SETTLE_MS` 뒤 `moveout_notice_copy` 0.

### Batch 6 작성 요령 (Playwright 링크·이벤트 TC-008·009·013·014)

- TC-008: `/moveout` 에서 눈금 입력 → `K3.mainLink` `toHaveText('매달 호실 정산하기')` 후 클릭 → `expect.poll(() => new URL(page.url()).pathname).toBe('/')`, `K.billTotal`·`K.unitRow` 첫 요소가 보인다. `K3.moveoutLink` `toHaveText('퇴실 일할 계산기')` 후 클릭 → pathname `/moveout`. `K3.unitName`·`moveoutDate`·첫 `billTotal`·`billUsage`·`meterPrev`·`meterMoveout` 가 `toHaveValue('')`, `utilityElectric`·`basisMeter` 의 `aria-pressed` `true`, `resultEmpty` 가 보인다. `localStorage`·`sessionStorage` 항목 값을 모아(키가 `muus.moveout_ref.v1` 인 것은 시각 문자열이라 제외) `201호`·`1160` 을 담지 않는다.
- TC-009: `/moveout` 에서 `K3.subNotice` `toHaveText('본 정산표 안에서 여러 호실의 입주·퇴실 날짜를 반영하는 기능은 월 4,900원·연 39,000원 구독으로 출시 예정입니다.')`, `K3.pricingLink` `toHaveText('구독 안내 보기')` 후 클릭 → `pathname + search` 가 `/pricing?source=moveout`. `K.planMonthly` `월 4,900원`, `K.planYearly` `연 39,000원`, `K.comingSoon` `구독은 출시 예정입니다. 지금은 결제하지 않습니다.`, `K.preregEmail` 이 보이고 `K.planSelected` `toHaveCount(0)`. `uxKeys.multiUnitUtilitySplitterI203PricingBack` 요소(`계산으로 돌아가기`)의 `href` 가 `/moveout`. `/pricing` 을 직접 열면 같은 링크 `href` 가 `/`.
- TC-013: 동의 컨텍스트 = `/` 에서 `acceptConsent` 후 `goto('/moveout')`(판정 요약 (2)). `K3.mainLink` 클릭 → `moveout_to_main_click` 한 건 `normalize(params)` `{}`, `sessionStorage['muus.moveout_ref.v1']` 가 `Date.parse` 가 `NaN` 이 아닌 문자열. 열린 `/` 에서 첫 `K.unitCurr` 에 `1100` → `calc_start`·`moveout_main_calc_start` 가 한 건씩이고 두 params 가 `toEqual`, 표지 `sessionStorage` 값이 `null`. `ensureUnitRows(page, 2)` 로 둘째 줄을 만들어 `K.unitCurr` 둘째에 값을 넣어도 `EVENT_SETTLE_MS` 뒤 `moveout_main_calc_start` 는 그대로 한 건. 퇴실 페이지를 거치지 않고 `/` 를 바로 연 새 컨텍스트(동의 후 `K.unitCurr` 입력)와 31분 전 표지를 `addInitScript` 로 넣은 새 컨텍스트는 `calc_start` 한 건을 기다린 뒤 `EVENT_SETTLE_MS` 뒤 `moveout_main_calc_start` 0.
- TC-014: `beforeEach` 에서 에뮬레이터 문서 비우기와 `trackAnalytics`. `/` 에서 `acceptConsent` → `goto('/moveout')` → `K3.pricingLink` 클릭 → `/pricing?source=moveout`. `pricing_view` 는 `[{ source: 'moveout' }]`(`source: 'page'` 가 없음, `EVENT_SETTLE_MS` 뒤 길이 1 재확인), `moveout_pricing_view` 한 건 `{}`. `abc@` 를 내면 `K.preregError` 가 보이고 두 등록 이벤트가 0(`EVENT_SETTLE_MS` 뒤). `owner@example.com` 을 내서 `K.preregDone` 이 보이면 `preregister_submit` 과 `moveout_preregister_submit` 이 `[{ plan: 'none' }]` 한 건씩, 모든 항목 `JSON.stringify` 가 `owner@example` 를 담지 않고, `expect.poll(registered)` 가 `[{ email: 'owner@example.com', plan: null }]`. 새 컨텍스트에서 `/` 동의 뒤 `/pricing` 을 열어 `owner2@example.com` 을 저장하면 `pricing_view` `[{ source: 'page' }]` 와 `preregister_submit` 이 나고 `moveout_pricing_view`·`moveout_preregister_submit` 은 0.

## 4. 검증 매핑

task 의 V1~V7 일곱 모두 이 표에 있다. 인수 시험은 모두 `integration`(테스트 계획 oracle)이고 단위 게이트는 `unit`·`static` 이다. 이 task 는 앱 판정 코드를 새로 쓰거나 고치지 않아 결함 종류 다섯을 위한 단위 시험 파일은 없다(시험 파일 자체가 산출물이다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6 | static | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` 의 `eslint .`·`tsc --noEmit`(시험 파일도 포함). batch 마다 끝에 돌린다. `K3` 속성 오타·미사용 import·`i3-base` 타입이 여기서 잡힌다 | `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 가 종료 코드 0 이다. |
| V1 | 1~6 | unit | 같은 래퍼의 vitest 단계(task V1 의 `npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`). 새 인수 시험이 단위 게이트에 들어가지 않는지 리포트 `apps/web/.ultra-test-report.json` 에 `test/acceptance/`·`e2e/` 경로 시험이 0건임을 확인 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V2 | 1, 2 | integration | 오른쪽 명령을 batch 1·2 뒤에 돈다. 리포트 `testResults[].assertionResults[]` 에서 TC-002·006·010 이 모두 `failed` 이고 `failureMessages` 가 `AssertionError` 로 시작(`TypeError`·`ENOENT`·`Failed to resolve import` 0), TC-i3 가 아닌 1·2차 시험은 모두 `passed` | `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i3-002·006·010 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·파일 읽기 예외로 지는 테스트가 0 이다. 1·2차 vitest 인수 시험은 green 이다. |
| V3 | 3~6 | integration | 오른쪽 명령을 batch 3~6 뒤에 돈다(중간에는 파일 인자만 좁힌다). 리포트 `acceptance-e2e.json` 에서 TC-001·003·004·005·007·008·009·011·012·013·014 가 모두 `failed` 이고 `results[].error.message` 가 `expect(` 기대 실패(`Test timeout`·`locator.click: Timeout`·`page.goto` 오류·webServer 기동 실패 0) | `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts e2e/acceptance/i3-moveout-events.spec.ts e2e/acceptance/i3-links.spec.ts --reporter=list,json"` 를 돌리면 TC-i3-001·003·004·005·007·008·009·011·012·013·014 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout 으로 지는 테스트가 0 이다. |
| V4 | 6 | integration | 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)에서 `grep -oh 'TC-multi-unit-utility-splitter-i3-0[0-9][0-9]' <두 파일> \| sort -u` 가 001~014 열네 개이고 015 가 없다. 이어 red-first 판정 넷을 리포트 JSON 으로 확인한다: 실패가 모두 assertion, 수집·import 오류 0·`skipped` 0, TC-ID 개수가 `authors` 열네 개와 같음, 통과(`passed`)는 없음 | 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i3-001~014 가 빠짐없이 있고 i3-015 는 없다. |
| V5 | 3, 6 | integration | 오른쪽 명령을 batch 3(도우미 변경)과 마지막에 돈다. 리포트의 `failed`·`timedOut` 0 | `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 에서 실패가 0 이다(1·2차 Playwright 인수 시험이 이 task 의 도우미 변경 뒤에도 green). |
| V6 | 6 | integration | V2·V3 을 같은 순서로 한 번 더 돌려 TC 별 결과(`status`·실패 메시지 종류)가 첫 실행과 같은지 비교한다 | V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V6 | 6 | static | `git status --short` 에 `??` 항목이 없다(`out/`·`test-results/`·`.ultra-test-report.json` 은 `.gitignore` 에 있다) | V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V7 | 1~6 | static | `git diff --name-only origin/epic/multi-unit-utility-splitter-i3...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다. batch 마다 돌린다. `.planning/` 아래 이 구현 문서는 뺀다(판정 요약 (6)). `apps/web/lib/`·`app/`·`components/`·`package.json`·`vitest.config.ts`·`playwright.config.ts` 가 보이면 red | `git diff --name-only epic/multi-unit-utility-splitter-i3...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다). |

`device`·`out-of-scope` 를 받은 V 는 없다. batch 별 좁힌 명령은 V2·V3 명령에서 파일 인자만 바꾼 것이고 마지막 batch 에서 표 전체를 돈다.

## 5. 리스크·트레이드오프

- 리스크 1(오라클 오염): 구현을 보고 기대값을 맞추면 구현과 같이 틀린다. 대응: 기대값은 원문 글자에서만 가져오고 lib 값을 가져오지 않는다(A1·A4).
- 리스크 2(red 가 timeout 으로 진다): 요소가 없으면 `click`·`fill` 이 action timeout 으로 진다. 대응: `clickVisible`·`fillVisible` 만 쓰고 `locator.click()` 을 직접 부르지 않는다. TC-010 은 `existsSync` 단언이 읽기 앞이다.
- 리스크 3(거짓 통과): 빈 페이지에서 `toHaveCount(0)`·이벤트 0 단언이 통과한다. 대응: 모든 TC 의 첫 단언을 양의 단언으로 두고 「없다」 단언은 그 뒤에 둔다(공통 요령). 이벤트 「나지 않는다」 는 기다림으로 보므로 느린 구현에서 놓칠 수 있다(2차와 같은 한계, V6 되풀이가 일부 잡는다).
- 리스크 4(구현 task 가 green 으로 못 가는 시험): 원문에 없는 조건(예: `aria-describedby` 가 가리키는 요소가 하나뿐일 것)은 더하지 않는다. 줄 구조는 구현에 맡긴다(판정 요약 (3)).
- 리스크 5(fan-in): 공용 심볼 수정은 `e2e/support/app.ts` 한 곳이고 importer 는 Playwright 인수 시험 7곳(`e2e/acceptance/` 의 `settlement`·`settlement-events`·`pricing`·`notice`·`i2-settlement`·`i2-pricing`·`i2-notice` spec)이다. caller 가 5곳 이상이지만 export 를 더하기만 하고 기존 이름·값·본문을 바꾸지 않아 호환된다. 대응: batch 3 에서 V5 명령으로 1·2차 Playwright 시험이 green 임을 확인한다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 worktree 에 `.planning/graphify-out/graph.json` 도 없다. 대신 `Grep` 으로 `apps/web/e2e/` 의 `support/app"` import 줄을 셌다. 대조군: 알려진 사용처 `i2-notice.spec.ts`(`K`·`byKey` 사용)가 집계에 잡혔다.
- 리스크 6(시간): `webServer` 가 매 실행 `build:acceptance` 를 하므로 V2·V3·V5·V6 반복이 오래 걸린다. 대응: batch 중간에는 좁힌 파일만 돌리고 전체는 마지막 batch 에서 돈다.
- 트레이드오프: TC-011 의 오가닉 목록 전체(daum·bing·yahoo·duckduckgo·zum)는 보지 않는다(task N절, `isOrganicSearchLanding` 단위 시험 몫). TC-012 는 길어도 쪼개지 않고 한 테스트에 둔다(task 규칙: TC 하나에 테스트 하나).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static+unit `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` (eslint·tsc·단위 vitest·build 6단계, 마지막 줄 `GATE_VERIFY_RESULT=green`)<br>V2 충족 · integration `apps/web/test/acceptance/i3-moveout.test.ts` (V2 명령 전체 실행: TC-i3-002·006 둘 다 `AssertionError` 로 red, `TypeError`·import·ENOENT 실패 0, skip·todo 0, 1·2차 vitest 인수 시험 8파일 10건 passed)<br>V7 충족 · static `git diff --name-only origin/epic/multi-unit-utility-splitter-i3...HEAD` 출력 없음(이 batch 는 아직 커밋 전이라 `git status --short` 로도 `apps/web/test/acceptance/` 아래 새 파일만 보임) | skip: 이 batch 는 export 를 바꾸지 않고 시험 파일만 새로 만든다. graphify MCP 는 `CONNECTION_CLOSED` 로 연결이 끊겨 있다 | 해당 없음(구현 앞의 red 시험이라 되돌릴 대상이 없다). 스텁 `calcMoveout` 이 `{ ok: false, reason: 'invalid', errors: [] }` 를 돌려주는 현재 상태에서 두 TC 가 기대값 불일치로 지는 것을 V2 명령으로 확인했다 | 테스트: `apps/web/test/acceptance/i3-moveout.test.ts` ← V2 — 케이스 2개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0. TC-002 는 눈금 줄어듦·퇴실일 범위 밖 경계(`calcMoveout`)와 달 일수·거주 일수 단위 환산, TC-006 은 안내 문자 줄 구성이다(종류 합이 케이스 수와 다른 칸은 TC 하나가 여러 종류를 함께 본 결과다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC 이름 뒤 문장은 context 사본 TC 제목을 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(task 규칙이 TC 하나에 테스트 하나다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static+unit 같은 래퍼 `GATE_VERIFY_RESULT=green`(batch 2 파일 추가와 경로 수정 뒤 두 번 돌렸고 둘 다 green)<br>V2 충족 · integration `apps/web/test/acceptance/i3-build.test.ts` (`npm --prefix apps/web run build` 뒤 V2 명령 전체 실행: TC-i3-010 이 `expect(existsSync(MOVEOUT_HTML)).toBe(true)` 의 `AssertionError` 로 red. 첫 실행은 jsdom 에서 `import.meta.url` 이 file 주소가 아니라 `TypeError` 로 수집 실패여서 `process.cwd()` 기준 경로로 고쳐 다시 돌렸다)<br>V7 충족 · static `git diff --name-only` 출력 없음, 미커밋 파일은 `apps/web/test/acceptance/` 아래뿐 | skip: export 를 바꾸지 않는 시험 파일 하나. graphify MCP 는 `CONNECTION_CLOSED` | 해당 없음(구현 앞의 red 시험). 현재 `out/moveout.html` 이 없는 상태에서 `existsSync` 단언이 지는 것을 V2 명령으로 확인했다 | 테스트: `apps/web/test/acceptance/i3-build.test.ts` ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (빌드 결과 파일의 머리 값이 비었거나 noindex 가 섞였는지 가르는 판정)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static+unit 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` (eslint·tsc·단위 vitest·build 6단계, 마지막 줄 `GATE_VERIFY_RESULT=green`)<br>V3 충족(좁힌 파일) · integration `apps/web/e2e/acceptance/i3-moveout.spec.ts` (`npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts --reporter=list,json"`: TC-i3-001 은 첫 expect `toHaveText` h1 기대 `퇴실 공과금 일할 계산기`, 받은 값 `404` 로 red, TC-i3-003 은 `clickVisible` 안의 `expect(locator).toBeVisible()`(`basis_days` 요소 없음) 으로 red. action timeout·webServer 기동 실패·예외 0, skip 0)<br>V5 충족 · integration 이 batch 의 `app.ts` 변경 회귀는 batch 4 끝에 한 번 돌렸다(`app.ts` 는 batch 3 에서만 바뀌고 batch 4 는 spec 만 더한다): 아래 4행 참고<br>V7 충족 · static 미커밋 변경 파일이 `apps/web/e2e/` 아래 `support/app.ts`·`acceptance/i3-moveout.spec.ts` 둘뿐(`git status --short`) | skip: `app.ts` 에 export 만 더했다(기존 이름·값·본문 불변). 호출자는 Playwright 인수 시험 7곳(계획 5절 리스크 1 의 Grep 집계 그대로)이고 호환된다. graphify MCP 는 `CONNECTION_CLOSED` 로 연결이 끊겨 있다 | 해당 없음(구현 앞의 red 시험이라 되돌릴 대상이 없다). 퇴실 페이지가 없는 현재 상태에서 두 TC 가 expect 기대 실패로 지는 것을 위 명령으로 확인했다 | 테스트: `apps/web/e2e/acceptance/i3-moveout.spec.ts` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2 (TC-001 은 눈금 기준 결과·참고 문장의 조건부 렌더, TC-003 은 일수 기준 결과와 기준 일수 바꾸기 뒤 금액, 퇴실일을 넣을 때 빈 시작일을 채우는 판정이 null 빈값 1건)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC 이름 뒤 문장은 context 사본 TC 제목 그대로)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(task 규칙이 TC 하나에 테스트 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static+unit 같은 래퍼 `GATE_VERIFY_RESULT=green`<br>V3 충족(좁힌 파일) · integration 같은 명령으로 TC-i3-001·003·004·005·007 다섯이 모두 실행되어 red: 001 h1 `toHaveText`(받은 값 `404`), 003 `clickVisible` 안 `toBeVisible`(`basis_days`), 004·005·007 은 `fillVisible` 안 `expect(locator).toBeVisible()`(`unit_name` 요소 없음). 전부 `expect(locator)` 기대 실패이고 action timeout·webServer 기동 실패·예외·skip 0, passed 0<br>V5 충족 · integration `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 1·2차 Playwright 인수 시험 26건 passed, 실패 0<br>V7 충족 · static 미커밋 변경은 `apps/web/e2e/` 아래 파일 둘뿐(`git status --short`, 임시 파일 없음) | skip: 이 batch 는 export 를 바꾸지 않고 spec 에 시험만 더한다. graphify MCP 는 `CONNECTION_CLOSED` | 해당 없음(구현 앞의 red 시험). 퇴실 페이지가 없는 현재 상태에서 다섯 TC 가 기대 실패로 지는 것을 위 명령으로 확인했다. 004·005·007 은 404 때문에 첫 입력 요소 단언에서 서므로 그 뒤 단언(오류 문구·클립보드·`aria-describedby`)은 구현이 들어와야 닿는다 | 테스트: `apps/web/e2e/acceptance/i3-moveout.spec.ts` ← V3 — 케이스 3개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (TC-004 는 눈금이 줄어드는 경계와 퇴실일 범위 밖 경계에서 금액·복사를 막는 판정, TC-005 는 복사 성공 동작, TC-007 은 복사 거절 때 글 칸을 여는 동작)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static+unit 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` (batch 5·6 파일을 함께 둔 상태로 돌려 `GATE_VERIFY_RESULT=green checks=6`. 첫 회차는 batch 6 파일의 `addInitScript` 인자 타입 오류로 tsc·build 가 red 였고 고친 뒤 green)<br>V3 충족(좁힌 파일) · integration `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` (batch 6 파일과 함께 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout-events.spec.ts e2e/acceptance/i3-links.spec.ts --reporter=list,json"`: TC-i3-011 은 `expect.poll` 로 `moveout_view` 개수 기대 1, 받은 값 0 으로 red, TC-i3-012 는 `fillVisible` 안 `expect(locator).toBeVisible()`(`unit_name` 요소 없음) 으로 red. action timeout·webServer 기동 실패·예외 0, skip 0, passed 0)<br>V7 충족 · static 미커밋 변경은 `apps/web/e2e/acceptance/` 아래 새 파일뿐(`git status --short`) | skip: export 를 바꾸지 않고 시험 파일만 새로 만든다. graphify MCP 는 `CONNECTION_CLOSED` 로 연결이 끊겨 있다 | 해당 없음(구현 앞의 red 시험이라 되돌릴 대상이 없다). 퇴실 페이지가 없는 현재 상태에서 두 TC 가 기대 실패로 지는 것을 위 명령으로 확인했다. 011 은 첫 `moveout_view` 단언에서, 012 는 첫 입력 요소 단언에서 서므로 그 뒤 단언(동의 전·거절·복사 거절·일수 `day_rule`)은 구현이 들어와야 닿는다 | 테스트: `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (TC-011 은 검색 referrer 와 동의 여부로 이벤트를 보낼지 가르는 판정, TC-012 는 오류가 고쳐져 퇴실 몫이 처음 보일 때와 복사가 성공했을 때만 이벤트를 보내는 판정. 두 TC 모두 분석 이벤트 관측이 TC 원문의 요구라 task 규칙이 정한 인수 시험이다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC 이름 뒤 문장은 context 사본 TC 제목 그대로)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(task 규칙이 TC 하나에 테스트 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static+unit 같은 래퍼 `GATE_VERIFY_RESULT=green checks=6`(마지막 회차, `sha=3a15451`)<br>V3 충족(좁힌 파일) · integration `apps/web/e2e/acceptance/i3-links.spec.ts` (batch 5 와 같은 명령: TC-i3-008 은 `fillVisible` 안 `toBeVisible`(`unit_name` 요소 없음), TC-i3-009 는 `toHaveText`(`sub_notice` 요소 없음), TC-i3-013 은 `clickVisible` 안 `toBeVisible`(`main_link` 요소 없음), TC-i3-014 는 `clickVisible` 안 `toBeVisible`(`pricing_link` 요소 없음)로 모두 `expect(locator)` 기대 실패. action timeout·webServer 기동 실패·예외 0, skip 0, passed 0)<br>V5 충족 · integration `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 1·2차 Playwright 인수 시험 26건 passed, 실패 0<br>V7 충족 · static 미커밋 변경은 `apps/web/e2e/acceptance/` 아래 새 파일 둘뿐(`git status --short`, 임시 파일 없음)<br>V2·V4·V6 미실행 · 이번 위임은 batch 5·6 의 파일 작성과 좁힌 V3 까지다. 전체 V4 집계(두 리포트의 TC 001~014)와 V6 되풀이는 오케스트레이터가 batch 6 커밋 뒤 돌린다 | skip: export 를 바꾸지 않고 시험 파일만 새로 만든다(`app.ts` 는 batch 3 이후 손대지 않았다). graphify MCP 는 `CONNECTION_CLOSED` | 해당 없음(구현 앞의 red 시험). 네 TC 모두 퇴실 페이지·링크가 없는 현재 상태에서 첫 3차 몫 요소 단언으로 지는 것을 확인했다. 013·014 는 `/`·`/pricing` 에서 시작하는 부분이 지금도 동작하지만 둘 다 `/moveout` 의 링크 단언에서 먼저 서서 통과하는 TC 는 없다 | 테스트: `apps/web/e2e/acceptance/i3-links.spec.ts` ← V3 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 4 (TC-008 은 링크 이동과 다시 연 퇴실 페이지의 빈 입력, TC-009 는 가격 화면 링크와 돌아가기 주소, TC-013 은 30분 안 첫 정산 시작에만 이벤트를 보내는 시각 경계 판정, TC-014 는 퇴실 페이지에서 들어온 가격 화면에만 이벤트를 보내는 판정과 사전 등록 저장. 종류 합이 케이스 수와 다른 것은 TC 하나가 여러 종류를 함께 본 결과다)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1 충족 · static+unit 래퍼 `GATE_VERIFY_RESULT=green checks=6`(수정 첫 회차는 `allEvents` 반환 타입 `unknown[]` 로 tsc·build 가 red, `unknown[][]` 로 고친 뒤 green)<br>V2 충족 · integration V2 명령 전체 두 번: 두 번 모두 TC-i3-002·006·010 이 `AssertionError` 로 red, 1·2차 vitest 인수 시험 10건 passed<br>V3 충족 · integration V3 명령 전체(세 파일) 두 번: 두 번 모두 11건 실행, 11 failed, 리포트 `acceptance-e2e.json` 의 실패 메시지가 모두 `expect(locator)`·`expect(received)` 기대 실패, 통과·skip 0. 첫 시도 두 번은 Firestore 에뮬레이터 8080 포트가 잡혀 시작 전에 멈췄다(시험 미실행)<br>V4 충족 · integration 두 리포트에서 TC-i3-001~014 열네 개가 모두 나오고 015 는 없다(Grep `TC-multi-unit-utility-splitter-i3-0\d\d`)<br>V5 충족 · integration 1·2차 Playwright 인수 시험 26건 passed<br>V6 충족 · V2·V3 두 번의 TC 별 결과와 실패 지점이 같다<br>V7 충족 · static 변경 경로는 `apps/web/test/acceptance/`·`apps/web/e2e/` 와 이 구현 문서뿐 | skip: export 를 바꾸지 않는 시험 파일 수정. graphify MCP 는 `CONNECTION_CLOSED` | 해당 없음(구현 앞의 red 시험) | 테스트: 독립 리뷰 권고 반영. `i3-moveout-events.spec.ts` TC-011 의 동의 전·거절 뒤 단언을 `moveout_` 이벤트에서 모든 이벤트로 넓히고 `EVENT_SETTLE_MS` 대기 뒤 보게 했다. 검색 referrer 페이지와 동의 직후의 「한 번」 단언에 대기 뒤 재확인을 더했다. `i3-build.test.ts` TC-010 의 「계산 방법」 확인은 `script`·`template` 을 뺀 본문만 본다. `i3-moveout.spec.ts` TC-004·007 의 오류 요소 `id` 단언을 `toBeTruthy()` 로 바꿨다. `i3-base.ts` 일수 기준 안내 주석을 「일곱 줄」 로 고쳤다. 케이스 수는 그대로다<br>테스트 이름: 바뀐 이름 없음<br>케이스 판단: TC 하나에 테스트 하나 유지<br>주석 문체: 새 주석 3줄 점검, 직역·의인화 0건 |

## N. Notes

- 이번 task 는 `baseline: green` 이 없다(테스트 계획 N절). 끝난 뒤 14개 모두 red 인 것이 정상이다.
