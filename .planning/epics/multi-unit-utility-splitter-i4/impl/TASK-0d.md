<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/tasks/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 4차 인수 시험 TC-i4-001~014 작성과 3차 인수 시험 세 자리 고치기

## 판정 요약

- 만드는 것: 4차 인수 시험 14개를 새 파일 여섯(vitest 셋: `i4-base.ts`·`i4-moveout.test.ts`·`i4-settlement-month.test.ts`, Playwright 셋: `i4-moveout.spec.ts`·`i4-moveout-events.spec.ts`·`i4-settlement-month.spec.ts`)에 쓴다. 공용 도우미 `e2e/support/app.ts` 에 새 Key 묶음 `K4` 와 입력 도우미를 더하고, 3차 시험 세 자리(`i3-moveout.test.ts` TC-i3-002, `i3-moveout.spec.ts` TC-i3-004, `i3-moveout-events.spec.ts` TC-i3-012)를 새 기대값으로 고친다. 앱 코드·시험 설정·`package.json` 은 건드리지 않는다.
- 지금 판정할 것: 사람이 정할 결정은 없다. task V·brief·테스트 계획과 다르게 가는 결정도 없다. 아래 셋을 확인한다.
  1. task 2절은 도우미를 「`K4`·두 달 입력·날짜칸 fill+Tab」 으로 적었다. 여기에 둘을 더 둔다. 퇴실일을 마지막에 채워 한 달 결과를 거치지 않고 두 달에 닿는 `enterMoveoutDaysInputWith`(TC-011 동의 전·오류 입력 장면용)와 3차 spec 지역 함수였던 `describedByIds` 의 공용판이다. 기존 export 는 바꾸지 않는다(A8).
  2. TC-i3-004 의 테스트 이름은 앞머리를 두고 설명만 「눈금이 줄면 …」 로 줄인다. 날짜 부분이 TC-i4-004 로 옮겨 가서 이름이 사실과 맞지 않게 된다(A11).
  3. `i4-moveout.test.ts` 첫 줄에 `// @vitest-environment jsdom` 을 단다. TC-014 의 `hasRecentMoveoutCalc` 가 `sessionStorage` 를 쓰기 때문이다. `vitest.config.ts` 는 바꾸지 않는다(A3).
- 남은 위험: TC-i4-013(`moveout_view`)은 3차 동작 그대로라 지금 코드에서 green 일 수 있다. 판정은 batch 9 실행 결과로 미루고, green 이면 시험을 억지로 빨갛게 만들지 않고 PR·blocked 사유에 적는다(task N절). 4차 TC 의 green 경로는 TASK-1·2 구현이 없어 이 task 안에서 실행해 볼 수 없다. 기대 줄·금액의 오타는 구현 task 에서야 드러나므로 워커가 TC 원문(`context/TASK-0d.md` 2·3절)과 줄 대 줄로 맞대고 금액은 3절의 검산식으로 손계산해 6절에 남긴다. `verify_gate_mapping.py multi-unit-utility-splitter-i4 TASK-0d` 는 `GATE_MAPPING=red`(「task 에 없는 V 번호가 있다: V1~V6」)다. task 4절 V1~V6 줄이 `V1 (라벨):` 꼴이라 스크립트의 V 줄 정규식이 못 읽고 `V7:` 만 센 결과이고 task 파일은 이 단계가 고치지 않는다. 손으로 확인한 결과 4절 표가 V1~V7 일곱을 모두 덮고 게이트 칸은 `static`·`integration` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1·4.2절, `context/TASK-0d.md`, `context/TASK-0a.md` 2절이다. 오라클 쪽 task 라 `lib/**`·`app/**`·`components/**` 구현은 읽지 않았다. 읽은 것은 스텁 `export` 선언 줄(`moveout.ts`·`moveout-notice.ts`·`moveout-analytics.ts`·`settlement-file.ts`)과 `ux-keys.ts` 의 이번 에픽 Key 이름 여덟 개(198~214행)뿐이다. 스텁 본문 동작은 `context/TASK-0a.md` 1절 기본값 표로 추정만 했고 실행 확인은 워커가 한다.
- A2: 새 화면·뷰를 띄우지 않는 시험 task 라 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다.
- A3: vitest 인수 시험은 기본 node 환경이다. TC-014 vitest 부분(`hasRecentMoveoutCalc`·`markMoveoutCalc`)은 `sessionStorage` 가 있어야 하므로 `i4-moveout.test.ts` 에만 `// @vitest-environment jsdom` 을 단다(`jsdom` 은 `package.json` 에 이미 있고 `lib/moveout-analytics.test.ts`·`test/acceptance/storage.test.ts` 가 같은 방식이다). 순수 함수 시험(TC-002·003·007)은 jsdom 에서도 같다. `beforeEach` 는 `sessionStorage.clear()` 만 한다.
- A4: `i4-base.ts` 는 3차 픽스처를 다시 내보낸다(`export { DAYS_INPUT, METER_INPUT, MOVEOUT_NOTE_TEXT, MOVEOUT_TITLE, attempt, daysNoticeLines } from "./i3-base"`). `i3-base.ts` 는 고치지 않는다. 새 입력·줄 빌더·문구는 `i4-base.ts` 에 새로 둔다. 구현 상수에 기대지 않으려고 lib 값은 가져오지 않는다. 단 TC-007 이 값 자체를 견주는 `FIXED30_CAP_NOTE` 와 함수들은 lib 에서 가져온다(타입은 `import type`).
- A5: TC-014 는 vitest 한 개(`hasRecentMoveoutCalc` 부분, `i4-moveout.test.ts`)와 Playwright 한 개(`i4-moveout-events.spec.ts`)로 나눈다. 둘 다 앞머리 `TC-multi-unit-utility-splitter-i4-014` 를 달고 둘 다 red-first 다(task 2절 허용).
- A6: TC-011 의 동의 전 장면(「두 달 기준 입력을 넣으면 … 수락하는 순간 `moveout_calc_complete`(span two_month)와 `moveout_calc_two_month` 가 한 번씩」)은 한 달 결과를 거치지 않는 입력 순서로 쓴다. 거치면 수락 때 `span: 'one_month'` 완료 이벤트가 하나 더 쏟아져 「한 번씩」 이 깨진다(ADR-0004 6절 「이번 페이지 보기에서 처음이면」 span 마다 한 번). 시작일을 먼저 채우고 퇴실일을 마지막에 채우면 시작일 자동 채움(빈 칸일 때만)이 개입하지 않는다. TC-001·TC-012·TC-013 의 「두 달 기준 입력」 은 TC-001 문장 그대로 「일수 기준 입력 뒤 시작일을 2026-11-21 로 바꾼다」(`enterMoveoutTwoMonthInput`).
- A7: 클립보드를 누르는 새 컨텍스트에는 `newTrackedContext(browser, { permissions: ["clipboard-read", "clipboard-write"] })` 로 권한을 명시한다. 3차는 기본 컨텍스트로 눌렀지만 `browser.newContext()` 는 설정 파일 `use.permissions` 를 물려받지 않을 수 있어 4차는 명시한다. 거절 컨텍스트는 3차대로 `permissions: ["clipboard-read"]` + `denyClipboardWrite`.
- A8: 새 도우미는 준비만 하고 단언하지 않는다(`fillAndLeave` 는 3차 `fillVisible` 처럼 `toBeVisible` 선단언만 한다). `describedByIds` 는 3차 `i3-moveout.spec.ts` 지역 함수 본문 그대로이고 그 지역 함수는 지우지 않는다.
- A9: 화면 문구는 brief 4.1·4.2절 표를 글자 그대로 `i4-base.ts` 상수로 둔다. 몫 금액은 시험이 화면에 넣지 않고 기대값으로만 쓴다.
- A10: 값 검산(손계산, 워커가 주석 한 줄로 남긴다). 31,000×10÷30=10,333.33→10,333, ×10÷31=10,000, 합 20,333, 30일 고정 20,666. 31,000×31÷30=32,033.33→32,033 이고 한 달 몫 31,000 으로 묶인다. 5일 ÷31 은 5,000, 해 넘김 합 36,000. 수도 62,000 은 ×10÷30=20,666.67→20,666, ×10÷31=20,000, 합 40,666, 전기와 합쳐 60,999.
- A11: 3차 세 자리의 TC 이름 앞머리는 그대로 둔다. TC-i3-004 설명만 줄인다. 그 밖 3차 TC 는 고치지 않는다.

## 2. 영향 파일

수정 4개는 이 worktree 에서 Read 로 실재를 확인했다. 신규 6개는 부모 디렉토리 실재와 파일 부재(`ls`)를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/i4-base.ts` | 신규 | 일수·두 달·상한·해 넘김·두 공과금 `MoveoutInput` 픽스처, 문구 상수, 안내 문자 줄 빌더 둘, `segmentsOf` | read |
| `apps/web/test/acceptance/i4-moveout.test.ts` | 신규 | TC-002·003·007 과 TC-014 의 `hasRecentMoveoutCalc` 부분(vitest, jsdom) | read |
| `apps/web/test/acceptance/i4-settlement-month.test.ts` | 신규 | TC-010 `isSettlementMonthMissing` | read |
| `apps/web/test/acceptance/i3-moveout.test.ts` | 수정 | TC-i3-002 의 `date_out_of_range` 단언(96~102행)을 `moveout_before_start`·두 달 결과로 | read |
| `apps/web/e2e/support/app.ts` | 수정 | `K4`, `fillAndLeave`, `describedByIds`, `enterMoveoutDaysInputWith`, `enterMoveoutTwoMonthInput` 추가. 기존 export 불변 | read |
| `apps/web/e2e/acceptance/i4-moveout.spec.ts` | 신규 | TC-001·004·005·006·008 | read |
| `apps/web/e2e/acceptance/i4-moveout-events.spec.ts` | 신규 | TC-011·012·013·014 | read |
| `apps/web/e2e/acceptance/i4-settlement-month.spec.ts` | 신규 | TC-009 | read |
| `apps/web/e2e/acceptance/i3-moveout.spec.ts` | 수정 | TC-i3-004 의 날짜 부분(102~103행 상수, 122~135행) 빼기. 눈금 부분 유지 | read |
| `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` | 수정 | TC-i3-012 의 `moveout_calc_complete` 통째 비교 두 자리(162행·212행)에 `span: "one_month"` | read |

출처 `read`: qmd 색인이 0 documents 라 직접 읽었다. 표 밖 읽기 전용: `support/i2-base.ts`·`i3-base.ts`, `i3-links.spec.ts`, `i2-settlement.spec.ts`, `playwright.config.ts`, `vitest.config.ts`, `lib/ux-keys.ts`.

**손대지 말 것**
- `apps/web/lib/**`·`app/**`·`components/**`, `package.json`, `vitest.config.ts`, `playwright.config.ts`, `.github/`(V7).
- `test/acceptance/support/i3-base.ts`·`i2-base.ts`, 1·2차 인수 시험 파일, 5절이 적지 않은 3차 TC.
- `app.ts` 의 기존 export(`K`·`K3`·`enterMoveoutDaysInput` 등)의 이름·시그니처·본문.
- 3차 spec 의 지역 함수 `describedByIds`·`expectBlockedResult`, TC-i3-004 의 눈금 부분.

## 3. Commit 로드맵

줄 수는 추정이다. 실제 diff 가 200줄을 넘으면 워커가 그 batch 를 TC 단위로 둘로 가른다. 게이트·시험은 래퍼 한 줄(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4`, V1)과 아래 「시험 실행」 한 줄로만 돌린다. `~` 는 절대 경로로 풀지 않는다. 「시험 실행」 은 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && <명령>"` 로 감싼 해당 파일·TC 한정 실행이다(vitest `npx vitest run <파일>`, Playwright `npx playwright test <파일> -g "<TC 앞머리>"`).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 4차 vitest 기준 입력·문구와 정산 월 시험(TC-010) | `apps/web/test/acceptance/support/i4-base.ts`, `apps/web/test/acceptance/i4-settlement-month.test.ts` | 래퍼. 시험 실행: `i4-settlement-month.test.ts` 가 TC-010 하나 실행되어 `''` 가 true 여야 한다는 `expect` 실패로 red(컴파일·import·예외 실패 0). 새 테스트 파일 `i4-settlement-month.test.ts` |
| 2 | 두 달 계산 결과 시험(TC-002)과 3차 TC-i3-002 고치기 | `apps/web/test/acceptance/i4-moveout.test.ts`, `apps/web/test/acceptance/i3-moveout.test.ts` | 래퍼. 시험 실행: 두 파일. TC-i4-002 red, TC-i3-002 red(실패 지점이 `moveout_before_start` 단언), 같은 파일 TC-i3-006 green. 새 테스트 파일 `i4-moveout.test.ts` |
| 3 | 날짜 검사·안내 문자·최근 계산 표지 시험(TC-003·007·014 vitest) | `apps/web/test/acceptance/i4-moveout.test.ts` | 래퍼. 시험 실행: `i4-moveout.test.ts` 의 네 테스트(002·003·007·014)가 모두 `expect` 실패로 red |
| 4 | 3차 Playwright 두 자리 고치기(TC-i3-004 날짜 부분 빼기, TC-i3-012 span) | `apps/web/e2e/acceptance/i3-moveout.spec.ts`, `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` | 래퍼. 시험 실행: 두 파일 전체가 green(TC-i3-004 눈금 부분·TC-i3-012). 새 테스트 파일 없음(고친 두 파일 자체가 판별) |
| 5 | 새 Key 묶음·입력 도우미와 두 달 결과 화면 시험(TC-001) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/i4-moveout.spec.ts` | 래퍼. 시험 실행: `-g "TC-multi-unit-utility-splitter-i4-001"` 가 `expect` 실패로 red. 새 테스트 파일 `i4-moveout.spec.ts` |
| 6 | 날짜 범위·꼴 오류 시험(TC-004·005) | `apps/web/e2e/acceptance/i4-moveout.spec.ts` | 래퍼. 시험 실행: TC-004·005 를 `-g` 로 한정해 둘 다 `expect` 실패 red |
| 7 | 30일 고정 상한과 두 달 안내 문자 복사 시험(TC-006·008) | `apps/web/e2e/acceptance/i4-moveout.spec.ts` | 래퍼. 시험 실행: 둘 다 `expect` 실패 red |
| 8 | 계산 완료·두 달 이벤트 시험(TC-011) | `apps/web/e2e/acceptance/i4-moveout-events.spec.ts` | 래퍼. 시험 실행: TC-011 `expect` 실패 red. 새 테스트 파일 `i4-moveout-events.spec.ts` |
| 9 | 두 달 복사 이벤트와 퇴실 페이지 노출 시험(TC-012·013) | `apps/web/e2e/acceptance/i4-moveout-events.spec.ts` | 래퍼. 시험 실행: TC-012 red. TC-013 은 red 또는 green 을 그대로 기록(판정 요약) |
| 10 | 가격 화면 이벤트(TC-014)와 정산 월 막힘 화면 시험(TC-009), 전체 V 확인 | `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`, `apps/web/e2e/acceptance/i4-settlement-month.spec.ts` | 래퍼. 시험 실행: 두 TC `expect` 실패 red. 그 뒤 4절 V2~V7 전체를 task V 명령 그대로 돌린다. 새 테스트 파일 `i4-settlement-month.spec.ts` |

분할 근거: 이 task 는 시험 파일 자체가 산출물이라 batch 마다 그 파일이 포함 파일에 든다. 200줄 상한 때문에 `i4-moveout.test.ts`(약 270줄)는 둘(2·3), `i4-moveout.spec.ts`(약 300줄)는 셋(5·6·7), `i4-moveout-events.spec.ts`(약 330줄)는 셋(8·9·10)으로 나눈다. 3차 고치기는 vitest 쪽이 TC-i4-002 의 해 넘김 값과 같은 책임이라 batch 2, Playwright 쪽은 별 책임이라 batch 4 다. 커밋 메시지는 `test:` 앞머리와 한국어 한 줄(예: `test: 두 달 계산 결과 시험을 더하고 3차 날짜 단언을 고친다`)로 쓴다.

### 공통 작성 규칙(전 batch)

- 테스트 이름은 `test('TC-multi-unit-utility-splitter-i4-NNN <TC 제목 한 줄>')`. 제목은 `context/TASK-0d.md` 2·3절 헤더 문장을 쓴다. TC 하나에 테스트 하나, TC-014 만 둘.
- 기대 줄·문구·수치는 `context/TASK-0d.md` 2·3절 문장을 줄 대 줄로 옮기고 6절에 대조 기록을 남긴다. `beforeAll`·`beforeEach`·`afterEach` 는 준비만 한다(plan-qa-07: 퇴실 파일이 정산 월 막힘을, 정산 월 파일이 퇴실 페이지를 머리에서 견주지 않는다).
- **red-first 함정**(스텁·3차 동작이 던지거나 멈추는 자리):
  1. vitest: 구현 호출은 모두 `attempt(() => …)` 로 감싸 예외가 `{ threw }` 값이 되어 `expect` 로 지게 한다. `segmentsOf` 도 예외를 던지지 않는다.
  2. Playwright: 클릭·입력 전 `toBeVisible`(기존 `clickVisible`·`fillVisible` 이 한다). 3차 날짜 칸은 `type="date"` 라 `2026-12-32`·`20261201` 을 `fill()` 하면 Playwright 가 「Malformed value」 동작 오류로 지는데 이는 assertion 이 아니다. 그러므로 red 경로 위에서 형식이 틀린 값을 넣는 시험(TC-005)은 먼저 `expect(칸).toHaveAttribute("type", "text")` 를 둔다.
  3. 복사 버튼은 비활성이어도 보이므로 `clickVisible` 이 통과하고 `click()` 이 활성 대기로 동작 시간 초과가 난다. 누르기 전 `await expect(byKey(page, K3.noticeCopy)).toBeEnabled()` 를 둔다(TC-008·012 와 14의 복사).
  4. 이벤트는 `expect.poll(() => eventParams(...)).toEqual(...)` 로 기다리고, 「나지 않는다」 는 `page.waitForTimeout(EVENT_SETTLE_MS)` 뒤 `toHaveLength(0)`. TC-009 의 「2초 동안 download 없음」 은 `waitForTimeout(2000)` 뒤 `expect(downloads).toBe(0)`(단언).
  5. 스텁 기본값 때문에 앞머리 단언이 green 이어도 된다(예: `hasRecentMoveoutCalc` 표지 없음 false). 그 뒤에 red 단언이 와야 한다.
  6. 형식이 틀린 값을 넣는 뒤쪽 장면(TC-011 D)은 앞 장면(B) 실패 뒤라 red 경로에서 도달하지 않으니 가드가 필요 없다.

### Batch 1 작성 요령

- `i4-base.ts`(위 A4): 입력 `TWO_MONTH_INPUT = { ...DAYS_INPUT, startDate: "2026-11-21" }`, `CAP_INPUT = { ...DAYS_INPUT, moveoutDate: "2026-12-31" }`, `CROSS_YEAR_INPUT = { ...DAYS_INPUT, moveoutDate: "2027-01-05" }`, `BOTH_TWO_MONTH_INPUT = { ...TWO_MONTH_INPUT, utility: "both", monthShare: { electric: 31000, water: 62000 } }`.
- 문구 상수(brief 4.1·4.2절 글자 그대로): `MONTH_SHARE_HINT_TEXT`, `DATE_FORMAT_ERROR_TEXT`, `MOVEOUT_BEFORE_START_TEXT`, `START_TOO_EARLY_TEXT`, `CAP_NOTE_TEXT`, `MONTH_ERROR_TEXT`, `BLOCKED_TEXT`(「표시한 칸을 고치면 퇴실 몫이 나옵니다.」), `MOVEOUT_CALC_KEY = "muus.moveout_calc.v1"`.
- 줄 빌더: `twoMonthNoticeLines(pageUrl)`(TC-007 열 줄), `capNoticeLines(pageUrl)`(TC-007 상한 여덟 줄: 제목·퇴실일 2026-12-31·수도 거주 일수 기준(30일 고정)·한 달 몫 … 기준 30일·퇴실 몫 31,000원·`CAP_NOTE_TEXT`·`MOVEOUT_NOTE_TEXT`·계산한 곳). `segmentsOf(outcome: unknown): DaySegment[]` 는 ok 이고 `shares[0].kind === "days"` 일 때만 그 `segments`, 아니면 `[]` 를 돌려주고 단언하지 않는다.
- `i4-settlement-month.test.ts`: TC-010 한 개. `BASE_INPUT`(2차)에 `month` 만 바꿔 `isSettlementMonthMissing` 을 `attempt` 로 부른다. `'2026-11'` false, `''`·`'2026-13'`·`'2026-1'`·`'2026-11-01'` true. 스텁은 늘 false 라 `''` 단언에서 red.

### Batch 2 작성 요령

- `i4-moveout.test.ts`(첫 줄 jsdom 지정, A3): TC-002 한 개. 순서: 두 달 actual(`result` `{ basis: "days", span: "two_month", capped: false, total: 20333 }`, `shares[0]` 열 칸, `segments` 두 개 정확히) → 두 달 fixed30(구간 basisDays 30·30, amount 10333·10333, total 20666) → 일수 기준 actual(`span: "one_month"`, `basisDays: 31`, segments 길이 1, total 10000)·fixed30(`basisDays: 30`, total 10333) → `CAP_INPUT` fixed30(`segments[0]` `{ days: 31, basisDays: 30, rawAmount: 32033, amount: 31000, capped: true }`, `shares[0].capped`·`result.capped` true, total 31000)·actual(`{ days: 31, basisDays: 31, amount: 31000, capped: false }`, `result.capped` false) → `CROSS_YEAR_INPUT` actual(two_month, `{ month: "2026-12", days: 31, basisDays: 31, amount: 31000 }`·`{ month: "2027-01", days: 5, basisDays: 31, amount: 5000 }`, total 36000) → `BOTH_TWO_MONTH_INPUT` actual(shares 순서 전기·수도, 전기 amount 20333, 수도 segments amount 20666·20000 합 40666, 둘 다 segments 길이 2, total 60999) → `METER_INPUT`(`span: "one_month"`, `capped: false`, total 12000) → `monthSegments` 두 호출(`toEqual`).
- `MoveoutResult`·`DaysShare`·`DaySegment` 는 `toMatchObject`, 배열은 길이까지 맞는다.
- `i3-moveout.test.ts`: 96~102행의 `for (const moveoutDate of ["2026-11-30", "2027-01-05"])` 블록을 둘로 바꾼다. `moveoutDate: "2026-11-30"` → `toEqual({ ok: false, reason: "invalid", errors: [{ kind: "moveout_before_start" }] })`, `moveoutDate: "2027-01-05"` → `toMatchObject({ ok: true, result: { span: "two_month", total: 36000 } })`(TC-i4-002 의 해 넘김 값). 주석에 「3차 date_out_of_range 는 없어졌다(TC-i4-003)」 한 줄. 나머지 단언·TC-i3-006 은 그대로.

### Batch 3 작성 요령

- `i4-moveout.test.ts` 에 TC-003·007·014 를 더한다.
- TC-003: 일수 기준 입력의 startDate `"2026-10-31"` → `start_too_early`, startDate `"2026-12-01"`·moveoutDate `"2026-11-30"` → `moveout_before_start`, moveoutDate `"2026-12-32"` → `date_format`·`field: "moveoutDate"`, startDate `"20261201"` → `field: "startDate"`(모두 `toEqual({ ok: false, reason: "invalid", errors: [...] })`, 둘째 인자 없음). `touched` 변형 셋, startDate `"2026-10-31"`·`touched` 둘 다 false 는 여전히 `start_too_early`, moveoutDate `""` → `incomplete`, 눈금 입력에 startDate `"abc"` → `ok: true`. `isIsoDate` 참 둘·거짓 다섯, `prevMonthStart` 둘.
- TC-007: `TWO_MONTH_INPUT` actual 결과로 `buildMoveoutNotice(result, "https://example.test/moveout")` → `split("\n")` `toEqual(twoMonthNoticeLines(url))`. `CAP_INPUT` fixed30 → `capNoticeLines(url)`. `DAYS_INPUT` actual → `daysNoticeLines(url, "actual")`(3차 본문 그대로). `FIXED30_CAP_NOTE` `toBe(CAP_NOTE_TEXT)`. `segmentBasisLabel(segmentsOf(…)[0])` `"11월 10일 ÷ 30일"`, `CROSS_YEAR_INPUT` 둘째 구간 `"1월 5일 ÷ 31일"`. 결과가 ok 가 아니면 `expect(outcome).toMatchObject({ ok: true })` 에서 먼저 지고 아래는 도달하지 않는다.
- TC-014 vitest(같은 앞머리 둘째 테스트): `sessionStorage.clear()` 는 `beforeEach`. 표지 없음 → `hasRecentMoveoutCalc(t)` false(스텁에서도 green) → `markMoveoutCalc(t)` → now=t+29분 true, t+31분 false → `sessionStorage.getItem(MOVEOUT_CALC_KEY)` 가 비어 있지 않다(표지를 지우지 않음).

### Batch 4 작성 요령

- `i3-moveout.spec.ts` TC-i3-004: 122~135행(`daysPage` 구간)을 지우고, 102~103행 `DATE_ERROR_TEXT` 와 import 목록(12행)의 `enterMoveoutDaysInput`, 테스트 인자의 `context` 를 함께 지워 `tsc`·`eslint` 의 미사용 오류를 막는다. 눈금 부분(110~120행)과 `describedByIds`·`expectBlockedResult` 는 그대로. 이름은 「TC-multi-unit-utility-splitter-i3-004 눈금이 줄면 칸 옆 오류 문구가 보이고 금액과 복사가 막힌다」.
- `i3-moveout-events.spec.ts` TC-i3-012: 162행 `[{ basis: "meter", utility: "electric" }]` 을 `[{ basis: "meter", utility: "electric", span: "one_month" }]` 로, 212행 `[{ basis: "days", utility: "water", day_rule: "fixed30" }]` 를 `[{ …, day_rule: "fixed30", span: "one_month" }]` 로. 다른 줄은 그대로(`moveout_notice_copy` 비교는 `span` 이 붙지 않는다).

### Batch 5 작성 요령

- `app.ts` 에 더하는 것: `K4`(`moveoutDateError`·`startDateError`·`monthShareHint`·`segmentRow`·`segmentBasis`·`segmentShare`·`capNote`·`monthError`, 값은 `uxKeys.multiUnitUtilitySplitterI401…`·`…I402MonthError`). `fillAndLeave(locator, value)`: `toBeVisible` 뒤 `fill` → `press("Tab")`. `describedByIds(locator)`: 3차 지역 함수 본문 그대로. `enterMoveoutDaysInputWith(page, { startDate, moveoutDate })`: 순서는 호실 이름 → 수도 → 거주 일수 → 당월 일수 → 한 달 몫 → 시작일(`fillVisible`) → 퇴실일(`fillAndLeave`), 시작일이 비어 있지 않아 자동 채움이 개입하지 않는다(A6). `enterMoveoutTwoMonthInput(page)`: 기존 `enterMoveoutDaysInput(page)` 뒤 `fillVisible(byKey(page, K3.startDate), TWO_MONTH_INPUT.startDate)`. `i4-base.ts` 에서 `TWO_MONTH_INPUT` 을 가져온다(import 한 줄).
- TC-001: 퇴실 페이지 열고 h1 `MOVEOUT_TITLE` → 거주 일수 누름 → 첫 `monthShareHint` 글 `MONTH_SHARE_HINT_TEXT`, 첫 `K3.monthShare` 의 `describedByIds` 가 그 id 를 포함(`expect(id).toBeTruthy()` 선단언) → 두 날짜 칸 `type="text"`·placeholder 「2026-12-10」·「2026-12-01」 → `enterMoveoutTwoMonthInput` → `segmentRow` 개수 2, `segmentBasis`·`segmentShare` 는 `toHaveText([…])`, `segmentRow` 는 `toContainText([…])`(계산 예시 둘), `resultDays` 에 「거주 20일」·「2026-11-21~2026-12-10」, `K3.result` 에 「102호 퇴실 몫 합계」, `resultShare` 「20,333원」, `resultBasisDays`·`capNote`·`resultBlocked` 개수 0 → `dayruleFixed30` 누름 → 값 바뀜 → 퇴실일을 `2026-12-11` 로 바꿔도 시작일 값 `2026-11-21`.

### Batch 6 작성 요령

- 같은 파일에 지역 함수 `expectDateBlocked(page)`: `resultBlocked` 글 `BLOCKED_TEXT`, `resultShare`·`segmentRow`·`resultEmpty` 개수 0, `noticeCopy` `toBeDisabled`.
- TC-004: 페이지 A 에서 `enterMoveoutDaysInput` → 시작일 `2026-10-31` → `startDateError` 글 `START_TOO_EARLY_TEXT`, 시작일 칸 `aria-invalid="true"`·`describedByIds` 포함, `expectDateBlocked`, `moveoutDateError`·`K3.dateError` 개수 0. 같은 컨텍스트 새 페이지 B 에서 `enterMoveoutDaysInput` → 퇴실일 `2026-11-30` → `moveoutDateError` 글 `MOVEOUT_BEFORE_START_TEXT`, 퇴실일 `aria-invalid`, 시작일 값 `2026-12-01`, `expectDateBlocked`, `K3.dateError` 0. 3차처럼 `context.newPage()` 를 쓴다(저장 안 함이라 새 페이지는 빈 입력).
- TC-005: `enterMoveoutDaysInput` → 퇴실일 칸 `type="text"` 가드(함정 2) → `fillVisible(퇴실일, "2026-12-32")` → 떠나기 전 `moveoutDateError`·`resultBlocked` 개수 0 → `press("Tab")` → `moveoutDateError` 글 `DATE_FORMAT_ERROR_TEXT`, 퇴실일 `aria-invalid`·`describedByIds`, `expectDateBlocked` → `fillVisible(퇴실일, "2026-12-10")`(떠나지 않음) → `moveoutDateError` 개수 0, `resultShare` 「10,000원」 → `fillAndLeave(시작일, "20261201")` → `startDateError` 글 `DATE_FORMAT_ERROR_TEXT`, 시작일 `aria-invalid`, `expectDateBlocked`, `moveoutDateError` 0.

### Batch 7 작성 요령

- TC-006: `enterMoveoutDaysInput` → 퇴실일 `2026-12-31` → `dayruleFixed30`. `resultDays` 「거주 31일」, `resultBasisDays` 에 「기준 30일」·「31,000원 × 31일 ÷ 30일」, `capNote` `CAP_NOTE_TEXT`, `K3.result` 에 「102호 퇴실 몫」, `resultShare` 「31,000원」, 본문(`page.locator("body")`)에 「32,033원」 없음, `segmentRow` 0. 안내 미리보기는 `capNoticeLines(\`${origin}/moveout\`)` 로 `toHaveText(…join(" "), { useInnerText: true })`(상한 줄이 참고 금액 줄 바로 앞이라는 순서를 줄 전체 일치로 본다). `dayruleActual` 누름 → 「기준 31일」, 「31,000원」, `capNote` 0, 미리보기 `not.toContainText(CAP_NOTE_TEXT)`.
- TC-008: `enterMoveoutTwoMonthInput` → 미리보기가 `twoMonthNoticeLines(\`${origin}/moveout\`)` 와 같다(`useInnerText`) → `toBeEnabled`(함정 3) → 누름 → `expect.poll(readText 를 "\n" 으로 나눈 줄).toEqual(lines)`. 그 글이 「102호」「일할 시작일 2026-11-21」「퇴실일 2026-12-10」「수도」「한 달 몫 31,000원」「11월 10일 ÷ 30일 10,333원」「12월 10일 ÷ 31일 10,000원」「합계 20,333원」 을 담는다(`toContain` 여덟). `noticeCopied` 「복사했습니다」·`role="status"`, `noticeCopyError` 0.

### Batch 8 작성 요령

- `i4-moveout-events.spec.ts` 머리: 3차 `i3-moveout-events.spec.ts` 의 `allEvents`·`moveoutEvents`·`normalize` 지역 함수 셋을 같은 꼴로 둔다. 타임아웃 `test.setTimeout(90_000)`.
- TC-011 장면 순서(한 테스트, 동의 컨텍스트는 `/` 수락 뒤 새 페이지로 `/moveout`): A `enterMoveoutDaysInput` → 「10,000원」, 완료 `[{ basis: "days", utility: "water", day_rule: "actual", span: "one_month" }]`(poll), `moveout_calc_two_month` 0. B 시작일 `2026-11-21` → 「20,333원」, 완료 둘(`one_month`·`two_month`), `two_month` `[{ utility: "water", day_rule: "actual" }]`, `sessionStorage[MOVEOUT_CALC_KEY]` 가 `Date.parse` 가능(poll). C `dayruleFixed30` 누르고 시작일 `2026-12-01` → 개수 그대로(완료 둘, `two_month` 하나). D 새 페이지 둘에 `enterMoveoutDaysInputWith` 로 `{ startDate: "2026-10-31", moveoutDate: "2026-12-10" }`, `{ startDate: "2026-12-01", moveoutDate: "2026-12-32" }` 를 넣고 그 페이지 필터(`eventParams(tracker, name, page)`)로 두 이벤트 0. E 눈금 페이지 `enterMoveoutMeterInput` → `[{ basis: "meter", utility: "electric", span: "one_month" }]`, `two_month` 0. F 동의 전 새 컨텍스트에서 `{ startDate: "2026-11-21", moveoutDate: "2026-12-10" }` 입력 → settle 뒤 `allEvents` `[]`·`blockedRequests` `[]` → `acceptConsent` → 완료 `[{ …, span: "two_month" }]`·`two_month` 하나(poll). G 모든 params 문자열에 「102호」·「2026」·「31000」·「20333」·「10333」·「10000」 없음.

### Batch 9 작성 요령

- TC-012(권한 명시, A7): 동의 컨텍스트에서 `enterMoveoutTwoMonthInput` → `toBeEnabled` → 복사 → `moveout_notice_copy`·`moveout_two_month_notice_copy` 둘 다 `[{ basis: "days", utility: "water", day_rule: "actual" }]`(poll, `span` 칸 없음). 새 페이지에서 `enterMoveoutDaysInput` 만 하고 복사 → 앞 이벤트만 한 번, 뒤 이벤트 0(그 페이지 필터). 또 새 페이지에서 `enterMoveoutTwoMonthInput` → 시작일 `2026-12-01`(「10,000원」 확인) → 복사 → 두 이벤트 한 번씩. 거절 컨텍스트(동의 뒤 두 달 입력으로 복사, `noticeCopyError` 보임, 두 이벤트 0). 동의 전 컨텍스트(두 달 입력 복사, `noticeCopied` 보임, 수락 뒤에도 두 복사 이벤트 0).
- TC-013: 동의 컨텍스트에서 `/moveout` 열면 `moveout_view` `[{}]`(`normalize`, params 없음). `enterMoveoutTwoMonthInput`·`dayruleFixed30` 뒤에도 한 번. 동의 전 컨텍스트는 settle 뒤 `allEvents` `[]` → 수락 → 한 번. 거절 컨텍스트(`K.consentReject`)는 두 달 입력까지 넣어도 `allEvents` `[]`. 지금 코드에서 이 TC 가 모두 green 이어도 시험에 아무것도 더하지 않는다(판정 요약).

### Batch 10 작성 요령

- TC-014 Playwright: 동의 컨텍스트 `/moveout` → `enterMoveoutDaysInput` → 완료 이벤트 한 번(poll) → `clickVisible(K3.pricingLink)` → `/pricing?source=moveout`(`pathname+search` poll) → `pricing_view` `[{ source: "moveout" }]`, `moveout_pricing_view`·`moveout_calc_pricing_view` 각 `[{}]`(`normalize`), settle 뒤 각 한 번. 계산 없는 새 동의 컨텍스트: `pricing_view`·`moveout_pricing_view` 한 번, `moveout_calc_pricing_view` 0. `addInitScript` 로 `sessionStorage[MOVEOUT_CALC_KEY]` 에 31분 전·29분 전 `toISOString()` 을 넣은 새 컨텍스트 둘: `/` 수락 뒤 `/pricing?source=moveout` → 31분은 0, 29분은 `[{}]`. 29분 표지 컨텍스트로 `/pricing`(source 없음) → `pricing_view` `[{ source: "page" }]`, `moveout_calc_pricing_view` 0. `pathAndSearch`·`normalize` 는 3차 `i3-links.spec.ts` 의 지역 함수 꼴로 둔다.
- `i4-settlement-month.spec.ts` TC-009: `page.goto("/")` → `enterBaseInput` → `resultAmount` 3개 → `fillVisible(K.billMonth, "")` → `let downloads = 0; page.on("download", …)` → `toBeEnabled` → `clickVisible(K.fileExport)` → `waitForTimeout(2000)` → `expect(downloads).toBe(0)` → `K4.monthError` 글 `MONTH_ERROR_TEXT`·`role="alert"`, `K.billMonth` `aria-invalid="true"`, `K.billMonth`·`K.fileExport` 의 `describedByIds` 가 그 id 를 포함, `K.billMonth` `toBeFocused`, `K.fileExport` `toBeEnabled`, `K.resultAmount` `toHaveText(BASE_EXPECTED.units.map(u => u.amount))`. `fillVisible(K.billMonth, "2026-11")` → `monthError` 0·`aria-invalid` 없음 → `Promise.all([page.waitForEvent("download"), click])` 파일 이름 「공과금정산-2026-11.json」 → `readDownloadText` → `browser.newContext()` 새 페이지 `/` 에서 `importSettlementFile` 로 불러와 `billMonth` 값 `2026-11`, `resultAmount` 같은 세 금액. 2차 `i2-settlement.spec.ts` TC-009 의 파일 내보내기·불러오기 패턴 그대로.
- 끝 확인(4절 V2~V7)은 이 batch 뒤 한 번 돌린다. V4 는 V3 직후 `acceptance-e2e.json` 이 V5 실행에 덮이기 전에 본다.

## 4. 검증 매핑

task V 문구 그대로를 마지막 열에 옮겼다. 인수 시험(vitest·Playwright 둘 다)은 task 가 `integration` 으로 정했고, 앱 게이트 보존·경로 검사는 `static` 이다. 이 task 는 시험 작성 스캐폴드라 `unit`·`widget` 행은 없다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~10 | static | batch 마다 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 가 `eslint .`·`tsc --noEmit`(시험 파일 포함)·CIC-0014 vitest 를 돈다. 새 시험·도우미의 미사용 import·타입 오류가 없는지 본다 | (단위 게이트 보존) `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V2 | 1, 2, 3 | integration | `i4-settlement-month.test.ts`(TC-010)·`i4-moveout.test.ts`(TC-002·003·007·014 vitest)가 `npm run build` 뒤 task 명령으로 모두 실행되어 `expect` 실패 red 다. `i3-moveout.test.ts` TC-i3-002 는 `moveout_before_start` 단언에서 red, 1·2차와 TC-i3-006·010 은 green. 리포트에서 `threw` 문자열·컴파일·import 실패가 0 인지 본다 | (red-first, vitest 층, integration) `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i4-002·003·007·010 테스트(TC-014 를 나눴으면 그 vitest 테스트도)가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1·2차 vitest 인수 시험과 3차 TC-i3-006·010 은 green 이다. |
| V3 | 5, 6, 7, 8, 9, 10 | integration | 세 spec 파일을 task 명령 그대로 돌려 TC-001·004·005·006·008·009·011·012·013·014 가 `expect`·locator 기대 실패로 red 다. 함정 2·3 의 가드로 「Malformed value」·활성 대기 시간 초과가 없다. TC-013 은 판정 요약대로 green 일 수 있다 | (red-first, Playwright 층, integration) `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout.spec.ts e2e/acceptance/i4-moveout-events.spec.ts e2e/acceptance/i4-settlement-month.spec.ts --reporter=list,json"` 를 돌리면 TC-i4-001·004·005·006·008·009·011·012·013·014 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout 으로 지는 테스트가 0 이다. |
| V4 | 10 | integration | V3 직후 `grep -ohE "TC-multi-unit-utility-splitter-i4-0[0-9]{2}" apps/web/test-results/acceptance-vitest.json apps/web/test-results/acceptance-e2e.json \| sort -u` 가 001~014 열네 줄이다 | (TC 덮기) 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i4-001~014 가 빠짐없이 있다. |
| V5 | 4, 10 | integration | batch 4 에서 3차 두 spec 을, batch 10 에서 task 명령 그대로(`--grep-invert TC-multi-unit-utility-splitter-i4`) 전체를 돌려 실패 0. TC-i3-012 는 `span: "one_month"` 위에서 green, TC-i3-004 는 눈금 부분만 green. V2 리포트에서 3차의 red 는 TC-i3-002 하나이고 `moveout_before_start`·두 달 결과 단언에서 난다 | (회귀) `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4"` 에서 실패가 0 이다(1·2차, 고치지 않은 3차 TC, 날짜 부분을 뺀 TC-i3-004 가 green). TC-i3-012 는 TASK-0a 의 `span: 'one_month'` 위에서 green 이다. 3차 TC 가운데 TASK-1 전까지 red 인 것은 vitest 의 고친 TC-i3-002 하나이고, V2 리포트에서 그 실패가 `moveout_before_start`·두 달 결과 단언에서 난다. |
| V6 | 10 | integration | V2·V3 명령을 같은 순서로 한 번 더 돌려 TC 별 결과(pass·fail)가 첫 실행과 같은지 두 리포트를 맞댄다 | (되풀이) V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V6 | 10 | static | 되풀이 뒤 `git status --short` 에 `??` 줄이 없다(`test-results`·`out` 은 `.gitignore` 에 있다) | (되풀이) V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V7 | 1~10 | static | batch 마다 `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 의 `apps/web/` 경로가 `test/acceptance/`·`e2e/` 아래뿐이고 `.planning/` 아래 이 문서는 판정에서 뺀다 | `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다). |

`device`·`out-of-scope` 는 없다. 비교 기준 `epic/multi-unit-utility-splitter-i4` 는 이 worktree 에서 원격 브랜치 `origin/epic/multi-unit-utility-splitter-i4` 로 읽는다(래퍼 `--base` 와 같다). V7 은 `.planning/` 의 이 구현 문서가 docs 커밋으로 함께 오르는 것을 코드 범위 밖으로 본다.

## 5. 리스크·트레이드오프

- 리스크 1(red 가 action 오류로 변질): 3차 날짜 칸이 `type="date"` 라 형식 틀린 값을 `fill()` 하면 동작 오류, 비활성 복사 버튼은 `click()` 활성 대기 시간 초과. 대응: 3절 함정 2·3 의 `type="text"` 가드와 `toBeEnabled` 선단언. V3 가 timeout·Malformed 오류 0 을 요구하므로 워커는 리포트의 오류 문구를 훑는다.
- 리스크 2(TC-013 green): 3차 동작 그대로라 지금 green 일 수 있다. 대응: 시험을 인위로 빨갛게 하지 않고 PR·blocked 사유에 적는다. S3 테스트 계획에 `baseline: green` 을 달 상류 결함이다(task N절). 이 경우 V3 의 「모두 red」 는 그 한 TC 만 예외로 남는다.
- 리스크 3(스텁 기본값 추정): 새 함수가 스텁 본문을 정말 기본값으로 돌려주는지는 선언만 보고 추정했다. 예외를 던지면 `attempt` 가 값으로 바꿔 assertion 실패가 된다. 실행 결과가 추정과 다르면(예: 스텁이 던짐) 6절에 적는다.
- 리스크 4(기대값 오타): green 경로를 이 task 에서 실행할 수 없다. 대응: A10 검산식, TC 원문 줄 대 줄 대조(공통 규칙). 구현 task(TASK-1·2)의 green 확인이 이차 방어다.
- 리스크 5(리포트 덮어쓰기): V5 의 Playwright 실행이 `acceptance-e2e.json` 을 덮는다. 대응: V4 를 V3 직후 본다. `acceptance-vitest.json` 은 V2 실행이 만든다.
- 리스크 6(느린 webServer): 매 Playwright 실행이 `npm run build:acceptance` 를 다시 한다. batch 5~10 은 `-g` 한정 실행, 전체 V3·V5 는 batch 10 한 번이다.
- 리스크 7(공용 도우미 fan-in): `e2e/support/app.ts` 를 import 하는 spec 이 10곳(`i2-*`·`i3-*`·1차 spec)이다. 변경은 새 export 추가뿐이고 기존 이름·본문은 그대로라 호환이 깨지지 않으며 V1 의 `tsc --noEmit` 이 받는다. graphify skip 사유: graphify MCP 연결 실패(CONNECTION_CLOSED), qmd 0 documents. 대신 `Grep` 으로 import 파일을 셌다. 대조군: 알려진 호출자 `i3-moveout.spec.ts` 가 목록에 잡혔다.
- 트레이드오프: 이벤트 TC 는 한 테스트에 장면을 여럿 담아 실패 위치가 늦다. TC 하나에 테스트 하나라는 규칙과 3차 선례를 따르고 장면마다 새 컨텍스트로 가른다.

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
이 task 는 시험 자체를 쓰므로 `테스트` 칸에 새 시험 파일과 TC 이름을, `revert-to-red` 칸에 red 사유(실패 단언 첫 줄)를 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=f84651b tree=563f700bd4c1f9c8093d3e84ea8704df0b4201fd tests=unset`<br>V2(TC-010 부분) 충족 · integration `i4-settlement-month.test.ts` 가 실행되어 `AssertionError: expected false to be true`(month `''` 단언, `i4-settlement-month.test.ts:15`)로 red. `threw` 문자열·import·컴파일 실패 0. 1·2차·3차 고치지 않은 TC 는 green<br>V7 충족 · 이 batch 파일은 `apps/web/test/acceptance/` 아래뿐 | skip: 시험·도우미 파일만 추가(앱 export 변경 없음). `i4-base.ts` 의 export 는 새 파일이라 호출자 0 | N/A — 새 시험의 red-first 가 판별이다. 스텁(`isSettlementMonthMissing` 은 늘 false)에서 `''` 가 true 여야 한다는 단언으로 red | 테스트: `apps/web/test/acceptance/i4-settlement-month.test.ts` ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (공용 `support/i4-base.ts` 는 입력·문구 상수와 줄 빌더만 두고 단언하지 않는다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음 (`TC-multi-unit-utility-splitter-i4-010 isSettlementMonthMissing 이 YYYY-MM 이 아닌 정산 월을 빈 것으로 본다`)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=f84651b tree=3c0fe755da091e7d5ad3d0ff1c67f190398f9fae tests=unset`<br>V2(TC-002·TC-i3-002 부분) 충족 · integration 두 파일이 실행되어 TC-i4-002 는 `expected { ok: false, … } to match object { ok: true, result: … }`(두 달 결과, `i4-moveout.test.ts:15`), TC-i3-002 는 `moveout_before_start` 기대 대 `date_out_of_range` 받음(`i3-moveout.test.ts:99`) 단언으로 red. 같은 파일 TC-i3-006 green<br>V7 충족 | skip: 시험 파일만 변경(앱 export 변경 없음) | N/A — red-first 가 판별이다(위 두 단언이 현재 3차 동작에서 빨갛다). 옛 `date_out_of_range` 단언을 되살리면 green 이 되는 것은 바꾼 줄이 3차 동작을 직접 가리킨다는 뜻으로 보고 따로 돌리지 않았다 | 테스트: `apps/web/test/acceptance/i4-moveout.test.ts`(TC-002), `apps/web/test/acceptance/i3-moveout.test.ts`(TC-i3-002 의 날짜 단언 수정, 케이스 수 그대로) ← V2 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (TC-002 는 31일 거주 상한 경계와 두 달 구간 값, TC-i3-002 는 퇴실일 경계 두 값)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=f84651b tree=f68e509700967d31a4a9273c683488d6d7cdf8ce tests=unset`<br>V2 충족 · integration `i4-moveout.test.ts` 네 테스트(002·003·007·014)와 `i4-settlement-month.test.ts`(010)가 모두 실행되어 assertion 으로 red: 003 은 `start_too_early` 기대 대 `date_out_of_range`(`:204`), 007 은 `toMatchObject({ ok: true })`(두 달 입력, `:296`), 014 는 29분 뒤 `hasRecentMoveoutCalc` true 기대 대 false(`:341`). 리포트의 `threw`·`TypeError`·`ReferenceError`·`Cannot find` 0건. 1·2차 vitest 와 TC-i3-006 green, 실패는 위 여섯(i4-002·003·007·010·014, i3-002)뿐<br>손계산 대조: TC 원문(`context/TASK-0d.md` 2절)의 두 달 열 줄·상한 여덟 줄·구간 금액을 줄 대 줄로 맞댔고 금액은 A10(10,333·10,000·20,333·20,666·32,033→31,000·36,000·40,666·60,999)과 같다<br>V7 충족 | skip: 시험 파일만 변경(앱 export 변경 없음) | N/A — red-first 가 판별이다. 007 은 두 달 입력의 `ok` 가 먼저 빨개져 뒤 줄·`segmentBasisLabel` 단언은 구현 task 의 green 때 처음 실행된다(`FIXED30_CAP_NOTE` 단언은 지금도 green) | 테스트: `apps/web/test/acceptance/i4-moveout.test.ts`(TC-003·007·014, jsdom) ← V2 — 케이스 3개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (003 은 touched 에 따른 오류·incomplete 판정 순서, 007 은 상한 줄 유무, 014 는 30분 경계)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. TC-014 는 vitest 한 개만 이 batch 에 있고 Playwright 쪽은 batch 10<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=389c9d4 tree=221b9f1158469f72d21fd7c5e597a55731f9be5c tests=unset`(batch 4~7 을 한 번에 위임받아 편집 뒤 래퍼 1회)<br>V5 충족 · integration 회귀 `playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4` 37개 통과·실패 0(TC-i3-004 눈금 부분·TC-i3-012 green). 첫 실행은 `i2-006` 하나가 첫 Firestore 쓰기 지연으로 `prereg_done` 을 못 찾아 졌고(21.0s, 이 batch 파일 밖) 그 spec 단독 실행 4개 통과, 전체 재실행 37개 통과<br>V7 충족 · 이 batch 파일은 `apps/web/e2e/acceptance/` 아래뿐 | skip: 시험 파일만 변경(앱 export 변경 없음). `i3-moveout.spec.ts`·`i3-moveout-events.spec.ts` 는 export 가 없다 | N/A — baseline 에서 TC-i3-012 가 `span` 때문에 red 였고 `span: "one_month"` 를 더해 green 이 됐다. 이것이 판별이다 | 테스트: `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-i3-004 날짜 부분 빼기), `apps/web/e2e/acceptance/i3-moveout-events.spec.ts`(TC-i3-012 `span` 두 자리) ← V5 — 케이스 2개(수정) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, TC-i3-004 설명 「눈금이 줄거나 퇴실일이 범위 밖이면 …」 → 「눈금이 줄면 …」(날짜 부분이 TC-i4-004 로 옮겨 가 사실과 맞지 않게 됨)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static 위 래퍼(편집 뒤 1회)<br>V3(TC-001 부분) 충족 · integration `i4-moveout.spec.ts` TC-001 이 실행되어 `expect(locator).toHaveText` 실패(`month_share_hint` 요소 없음, `i4-moveout.spec.ts:33`)로 red. 동작 시간 초과·Malformed 값 0<br>V7 충족 · `apps/web/e2e/` 아래뿐 | skip: `app.ts` 는 새 export(`K4`·`fillAndLeave`·`describedByIds`·`enterMoveoutDaysInputWith`·`enterMoveoutTwoMonthInput`)만 더했고 기존 export 는 이름·시그니처·본문 그대로다. graphify MCP 연결 실패(CONNECTION_CLOSED). 기존 심볼을 바꾸지 않아 caller 영향 없음, `tsc --noEmit` 이 받았다 | N/A — red-first 가 판별이다(스텁 앞에서 `month_share_hint` 가 없어 `toHaveText` 가 빨갛다). TC-001 의 기대 줄은 `context/TASK-0d.md` 2절과 줄 대 줄로 맞댔다: 구간 줄 둘(「11월 10일 ÷ 30일」「12월 10일 ÷ 31일」, 「10,333원」「10,000원」, 「31,000원 × 10일 ÷ 30일/31일」), 합계 「20,333원」, fixed30 「20,666원」 = 10,333+10,333(A10 손계산 일치) | 테스트: `apps/web/e2e/acceptance/i4-moveout.spec.ts`(TC-001), `apps/web/e2e/support/app.ts`(도우미 추가) ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (도우미는 준비만 하고 `fillAndLeave` 만 `toBeVisible` 선단언을 한다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static 위 래퍼(편집 뒤 1회)<br>V3(TC-004·005 부분) 충족 · integration TC-004 는 `toHaveText` 실패(`start_date_error` 요소 없음, `:106`), TC-005 는 `toHaveAttribute("type", "text")` 실패(받은 값 `date`, `:139`)로 red. 동작 시간 초과·Malformed 값 0<br>V7 충족 | skip: 시험 파일만 변경(앱 export 변경 없음) | N/A — red-first 가 판별이다. TC-005 는 `type="text"` 가드 덕에 형식이 틀린 값을 `fill()` 하기 전에 기대 실패로 진다 | 테스트: `apps/web/e2e/acceptance/i4-moveout.spec.ts`(TC-004·005) ← V3 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (004 는 시작일·퇴실일 범위 오류 경계, 005 는 칸을 떠나기 전과 후의 오류 표시 순서)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. TC-004 는 시작일과 퇴실일 두 장면을 한 테스트에 담았다(TC 원문 한 개, 같은 결과: 칸 아래 문장과 막힘)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · static 위 래퍼(편집 뒤 1회)<br>V3(TC-006·008 부분) 충족 · integration TC-006 은 `toHaveText` 실패(`cap_note` 요소 없음, `:181`), TC-008 은 `notice_preview` 의 `toHaveText` 실패(두 달 입력이 3차에서 막혀 요소 없음, `:209`)로 red. 복사 버튼 활성 대기 시간 초과 0<br>V7 충족<br>손계산 대조: 상한 여덟 줄·두 달 열 줄은 `i4-base.ts` 줄 빌더(TC 원문과 줄 대 줄 대조 완료)를 쓰고, 31,000×31÷30=32,033.33 → 한 달 몫 31,000 으로 묶임·합계 20,333(A10) 일치 | skip: 시험 파일만 변경(앱 export 변경 없음) | N/A — red-first 가 판별이다. TC-008 의 `toBeEnabled` 선단언과 클립보드 읽기·부분 문구 단언은 구현이 없어 아직 실행되지 않았고 구현 task 의 green 때 처음 실행된다 | 테스트: `apps/web/e2e/acceptance/i4-moveout.spec.ts`(TC-006·008) ← V3 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (006 은 31일 거주가 한 달 몫으로 묶이는 상한 경계와 상한 줄 위치, 008 은 복사 전 미리보기와 클립보드 줄 일치)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=5d53407 tree=526d299e89bbd5965a5e2eafaa0ce2d8695f72c9 tests=unset`(batch 8~10 을 한 번에 위임받아 편집 뒤 래퍼 1회)<br>V3(TC-011 부분) 충족 · integration `i4-moveout-events.spec.ts` TC-011 이 실행되어 `expect(locator).toHaveText` 실패(두 달 입력이 3차에서 막혀 `result_share` 요소 없음, `i4-moveout-events.spec.ts:86`)로 red. 앞 장면 A(한 달 결과, `span: "one_month"` 완료 이벤트)는 TASK-0a 스텁 덕에 green 으로 지나간다. 동작 시간 초과·Malformed 값 0<br>V7 충족 · `apps/web/e2e/` 아래뿐 | skip: 시험 파일만 추가(앱 export 변경 없음). graphify MCP 연결 실패(CONNECTION_CLOSED) | N/A — red-first 가 판별이다(두 달 입력 결과가 없어 `20,333원` 기대가 빨갛다). 장면 C~G(30일 고정 되돌림·막힌 입력·눈금·동의 전 수락·개인 값 없음)는 구현이 없어 아직 실행되지 않았고 구현 task 의 green 때 처음 실행된다 | 테스트: `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-011) ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (span 마다 처음 한 번만 나는 순서와 동의 전 보류 뒤 수락 때의 한 번)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응. 한 테스트에 장면이 여럿이지만 결과는 「두 이벤트가 span 마다 한 번」 하나이고 장면마다 새 페이지·컨텍스트로 가른다(3차 TC-i3-012 선례)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · static 위 래퍼(편집 뒤 1회)<br>V3(TC-012·013 부분) 충족 · integration TC-012 는 `expect(locator).toBeEnabled` 실패(두 달 입력이 막혀 `notice_copy` 가 disabled, `:242`)로 red, 복사 버튼 활성 대기 시간 초과 0. TC-013 은 **green(pass)** — 3차 동작 그대로라 지금 코드에서 통과한다(판정 요약의 예상대로). 시험을 억지로 빨갛게 만들지 않고 TC 원문(`context/TASK-0d.md` 3절)대로 둔다. S3 테스트 계획에 `baseline: green` 을 달 상류 결함이므로 PR 을 draft 로 보내고 blocked 사유에 적는다(N절)<br>V7 충족 | skip: 시험 파일만 추가(앱 export 변경 없음) | N/A — TC-012 는 red-first 가 판별이다. TC-013 은 red 판별이 없다(green 사실을 그대로 기록). 거절·동의 전·클립보드 거절 장면은 앞 장면이 먼저 져서 구현 task 의 green 때 처음 실행된다 | 테스트: `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-012·013) ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (012 는 한 달 복사에는 앞의 이벤트만 나는 판정, 013 은 동의 전 보류와 거절 뒤 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. TC-013 은 지금 green 이라 이 task 안에서 새 동작을 잡지 못한다(3차 동작 보존 확인용)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족 · static 위 래퍼(편집 뒤 1회)<br>V3(TC-014·009 부분) 충족 · integration TC-014 는 `expect.poll` 의 `toEqual([{}])` 실패(`moveout_calc_pricing_view` 가 없어 빈 배열 수신, `:457`), TC-009 는 `expect(downloads).toBe(0)` 실패(받은 값 1, `i4-settlement-month.spec.ts:35`)로 red. 동작 시간 초과·`waitForEvent('download')` 시간 초과 0(앞의 `downloads` 단언이 먼저 진다)<br>V7 충족 · `apps/web/e2e/` 아래뿐<br>이번 위임 범위 밖으로 돌리지 않은 것: 4절 V2~V7 전체(세 spec 전체·vitest 전체·V4 TC 덮기·V5 회귀·V6 되풀이). 오케스트레이터 몫 | skip: 시험 파일만 추가(앱 export 변경 없음) | N/A — red-first 가 판별이다. 29분·31분 표지 장면과 `/pricing`(source 없음) 장면, TC-009 의 정산 월 문장·불러오기 장면은 앞 장면이 먼저 져서 구현 task 의 green 때 처음 실행된다 | 테스트: `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-014), `apps/web/e2e/acceptance/i4-settlement-month.spec.ts`(TC-009) ← V3 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (014 는 표지 30분 경계(29분·31분)와 표지 없는 새 컨텍스트, 009 는 정산 월이 빈 내보내기의 파일 없음)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. TC-014 의 vitest 쪽은 batch 3 에 있다. 표지 값은 `markMoveoutCalc` 의 ISO 문자열 꼴(`MOVEOUT_CALC_MARK_KEY` 주석과 TC-i4-014 vitest 부분)로 `addInitScript` 에 넣는다<br>주석 문체: 직역·의인화·자리 0건 |
| 최종 | V1 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=5efcb1e tree=fee6ec6a53e78e2112562775e7889ca93f937ded tests=unset`<br>V2 충족 · task 명령 그대로 vitest 인수 시험 18개 중 실패 6: TC-i4-002·003·007·010·014(vitest) 다섯은 모두 `AssertionError`, TC-i3-002 는 `moveout_before_start` 기대 대 `date_out_of_range` 받음(`i3-moveout.test.ts:99`). 1·2차와 TC-i3-006·010 포함 나머지 12개 통과. 수집·import·컴파일 실패 0<br>V3 충족(TC-013 예외) · 세 spec 10개 중 9개가 expect 계열 실패로 red. 리포트에서 `exceeded` 는 `expect.poll` 대기(TC-014) 한 곳뿐이고 action timeout·Malformed·webServer 실패 0. **TC-i4-013 은 통과(pass)** — 3차 `moveout_view` 동작 그대로라 지금 코드에서 green 이다. 시험을 억지로 빨갛게 바꾸지 않았다(task N절)<br>V4 충족 · `acceptance-vitest.json`(002·003·007·010·014)과 `acceptance-e2e.json`(001·004·005·006·008·009·011·012·013·014)을 합치면 001~014 열넷이 모두 있다<br>V5 충족 · `playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4` 37개 통과·실패 0(TC-i3-004 눈금 부분, TC-i3-012 `span` 포함)<br>V6 충족 · V2·V3 을 같은 순서로 한 번 더 돌려 vitest 실패 6·Playwright 실패 9·통과 TC-013 하나로 TC 별 결과가 같았다. 뒤 `git status --short` 출력 없음<br>V7 충족 · `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 의 `apps/web/` 경로 10개가 모두 `test/acceptance/`·`e2e/` 아래(나머지는 이 문서)<br>보고 대조 · `verify_reported_tests.py` `REPORTED_TESTS=green diff=8 missing=0` | skip: 시험 파일만 변경 | N/A — 위 V2·V3 red 가 판별 | 테스트: batch 1~10 기록과 같음(새 시험 파일 5개, 고친 3차 시험 3개)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V3 유지 · 자율 리뷰가 TC-012 「동의 전 복사 뒤 수락」 장면의 `moveout_calc_complete` 길이 `toBe(1)` 를 지적했다. TC-012 원문에 없는 단언이고 `enterMoveoutTwoMonthInput` 은 한 달 결과를 거쳐 수락 때 완료 이벤트가 span 마다 하나씩 2건일 수 있다(A6). 올바른 구현에서도 red 로 남을 수 있어 수락 반영을 기다리는 `toBeGreaterThan(0)` 으로 낮췄다(`i4-moveout-events.spec.ts:340` 근처). 이 줄은 지금 red 지점(`:242` `toBeEnabled`) 뒤라 red-first 결과는 그대로다. 수정 뒤 래퍼와 TC-012 단독 실행으로 확인했다 | skip: 시험 파일만 변경 | N/A — red 지점이 앞에 있다 | 테스트: `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-012, 단언 하나 완화)<br>주석 문체: 직역·의인화·자리 0건 |
| 재개 확인 (2026-11-18) | 앞 검증(head c68bd24)이 Playwright 리포트의 최상위 오류(`loading playwright`)로 4차 e2e TC 열을 모두 `compile_error` 로 셌다. 원장에는 오류 문구가 남지 않았다. 같은 head 에서 다시 돌렸다.<br>(1) `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "npx playwright test e2e/acceptance --grep 'TC-multi-unit-utility-splitter-i4-0(0[1-9]\|1[0-4])' --pass-with-no-tests --reporter=list,json"`(cwd `apps/web`): 10개 실행, 9개가 expect 실패로 red(001·004·005·006·008·009·011·012·014), **TC-013 통과**. webServer 기동 실패·action timeout 0<br>(2) 검증기와 같은 lookbehind 정규식(`(?<![A-Za-z0-9-])(?:TC\-…\-001\|…\-013\|…\-009)(?![0-9])`)과 `--reporter=json`: 3개 실행, 001·009 expect 실패, 013 통과. `test-results/acceptance-e2e.json` 최상위 `errors` 는 `[]`<br>판단: 로딩 오류는 이 head 의 시험 코드에서 재현되지 않는다(검증 당시 환경 문제로 본다). 다시 검증하면 남는 막힘은 TC-013 green 이다. 테스트 계획이 TC-013 에 `baseline: green` 을 달지 않아 검증기(`red_first_check.tc_verdict`)가 green 을 받아 주지 않는다. task N절대로 시험을 억지로 빨갛게 바꾸지 않았고 S3 테스트 계획을 고칠 상류 결함으로 넘긴다 | skip: 코드 변경 없음 | N/A — 시험을 바꾸지 않았다 | 테스트: 변경 없음(재실행 기록만)<br>주석 문체: 해당 없음 |

## N. Notes

- 파일은 새 6개·수정 4개이고 모두 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래라 V7 범위 안이다. batch 의 파일 수는 최대 둘이다. TC 와 파일 매핑은 task 2절 그대로다.
- 3차 고치기 순서: 이 task 가 TASK-0m 앞에 있고 계산을 바꾸는 TASK-1 이 TASK-0m 뒤라 고친 시험이 먼저 머지된다(task N절). 그래서 고친 TC-i3-002 는 TASK-1 전까지 red 다.
- 이 task 는 화면을 바꾸지 않는 시험 task 라 일반 PR 로 간다. TC-013 이 green 이면 PR 을 draft 로 보내고 blocked 사유에 그 사실을 적는다.
