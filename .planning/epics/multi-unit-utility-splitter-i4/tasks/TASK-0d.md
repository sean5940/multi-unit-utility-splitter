<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0004, UXDR-0004]
authors: [TC-multi-unit-utility-splitter-i4-001, TC-multi-unit-utility-splitter-i4-002, TC-multi-unit-utility-splitter-i4-003, TC-multi-unit-utility-splitter-i4-004, TC-multi-unit-utility-splitter-i4-005, TC-multi-unit-utility-splitter-i4-006, TC-multi-unit-utility-splitter-i4-007, TC-multi-unit-utility-splitter-i4-008, TC-multi-unit-utility-splitter-i4-009, TC-multi-unit-utility-splitter-i4-010, TC-multi-unit-utility-splitter-i4-011, TC-multi-unit-utility-splitter-i4-012, TC-multi-unit-utility-splitter-i4-013, TC-multi-unit-utility-splitter-i4-014]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 4차 인수 시험 TC-i4-001~014 작성과 3차 인수 시험 세 자리 고치기

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 4차 인수 시험 14개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓰고, 이번 증분이 기대값을 바꾸는 3차 인수 시험 세 자리(테스트 계획 5절)를 고친다. 두 달 계산·날짜 꼴 검사·상한·`span`·파생 이벤트·정산 월 막힘이 아직 없고 새 함수는 스텁이라 4차 TC 는 TC-i4-013 을 빼고 모두 assertion 으로 실패한다(red-first). TC-i4-013 은 승인된 테스트 계획이 `baseline: green` 을 달았다(3차 `moveout_view` 동작 보존 확인, 테스트 계획 N절). 그 TC 는 처음부터 green 이어도 된다.

- 연결되는 brief 능력: 테스트 계획 1~5절, ADR-0004 6절 시그니처·관측 방법, 7절 CIC-0016.
- 끝나면: CIC-0016 명령으로 4차 인수 시험 14개가 모두 실행되어 assertion 으로 red 이고, 3차 고친 자리는 새 기대값을 담으며, 1·2차 인수 시험과 고치지 않은 3차 인수 시험 결과는 이 task 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - vitest 인수 시험(새 파일): `apps/web/test/acceptance/i4-moveout.test.ts`(TC-002·003·007), `apps/web/test/acceptance/i4-settlement-month.test.ts`(TC-010).
  - Playwright 인수 시험(새 파일): `apps/web/e2e/acceptance/i4-moveout.spec.ts`(TC-001·004·005·006·008), `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-011·012·013·014), `apps/web/e2e/acceptance/i4-settlement-month.spec.ts`(TC-009).
  - 파일은 그 TC 를 green 으로 만드는 구현 task 별로 가른다(TASK-1: `i4-moveout*`, TASK-2: `i4-settlement-month*`). 구현 task 가 자기 파일만 돌려 green 을 확인할 수 있다. TC-014 의 `hasRecentMoveoutCalc` 부분을 vitest 로 나누면 `i4-moveout.test.ts` 에 같은 TC 앞머리로 두고 그 테스트도 red-first 여야 한다.
  - 3차 인수 시험 고치기(테스트 계획 5절, context 사본 4절): `apps/web/test/acceptance/i3-moveout.test.ts` 의 TC-i3-002 `date_out_of_range` 단언(moveoutDate '2026-11-30' 은 `moveout_before_start`, '2027-01-05' 는 TC-i4-002 의 해를 넘는 두 달 결과), `apps/web/e2e/acceptance/i3-moveout.spec.ts` 의 TC-i3-004 날짜 부분을 빼고 눈금 부분만 남기기, `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` 의 TC-i3-012 `moveout_calc_complete` params 통째 비교에 `span` 칸 더하기(눈금 `span: 'one_month'`, 일수 fixed30 `span: 'one_month'`). 그 밖의 3차 TC 는 고치지 않는다.
  - 시험 도우미: `apps/web/e2e/support/app.ts` 에 이번 에픽 Key 묶음(예: `K4`, 값은 `uxKeys.multiUnitUtilitySplitterI401…`·`multiUnitUtilitySplitterI402MonthError`)과 「두 달 기준 입력」 을 넣는 도우미, 날짜 칸을 채우고 Tab 으로 떠나는 도우미를 더한다. 2·3차 `K`·`K3` 와 기존 도우미(`enterMoveoutDaysInput` 등)는 바꾸지 않는다. vitest 쪽은 `apps/web/test/acceptance/support/i4-base.ts`(새 파일)에 일수·두 달 기준 입력의 `MoveoutInput` 픽스처를 둔다. 도우미는 준비만 하고 단언하지 않는다. 입력 도우미가 기다리는 요소는 입력 Key 뿐이다(테스트 계획 1절).
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1·2), `apps/web/lib/*.test.ts` 같은 앱 옆 단위 시험(엔지니어 소유, TASK-1·2), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 3차 그대로 쓴다), CI 정의(TASK-0c), 1·2차 인수 시험 파일, 5절이 적지 않은 3차 TC.
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0014)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1·2차 인수 시험과 고치지 않는 3차 인수 시험 결과(지금 모두 green). 공용 도우미 `app.ts` 의 기존 export.

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-i4-001 …')`). TC 하나에 테스트 하나로 쓴다. 한 TC 를 꼭 나누면 모두 같은 앞머리를 달고 나눈 테스트가 모두 red-first 여야 한다.
- TC 문장(context 사본 2·3절)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글자 그대로 견준다(`../brief.md` 4.1·4.2절). 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 값)로 찾고 되풀이 요소는 공과금마다(전기, 수도) 앞 달, 퇴실 달 순서의 `nth` 로 찾는다. 퇴실 페이지의 기존 요소는 3차 이름(`uxKeys.multiUnitUtilitySplitterI301…`), 정산 입력 화면·동의 띠는 2차 이름으로 찾는다.
- 「칸을 떠난다」 는 `fill()` 뒤 `press('Tab')` 이다. 떠나기 전 상태는 `fill()` 만 한 상태다(테스트 계획 1절).
- `MoveoutOutcome` 의 오류·incomplete 꼴은 `toEqual`, `MoveoutResult`·`DaysShare`·`DaySegment` 는 `toMatchObject` 로 본다. 이벤트 params 는 `toEqual` 이다. 몫 금액은 시험이 화면에 상수로 넣지 않는다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기, 클립보드 권한·거절 주입)만 하고 단언하지 않는다. 한 파일의 TC 가 다른 task 몫(퇴실 파일은 정산 월 막힘, 정산 월 파일은 퇴실 페이지)을 머리에서 견주지 않는다(plan-qa-07).
- red 가 assertion 실패로 나도록 쓴다. 클릭·입력 전에 그 요소를 `expect(locator).toBeVisible()` 로 먼저 단언한다(요소가 없으면 action timeout 이 아니라 expect 실패로 진다). TC-009 의 「download 이벤트가 2초 동안 없다」 는 단언으로 쓴다.
- 이벤트 TC 는 동의 띠 수락(`[data-sdlc-consent=accept]`)으로 동의 상태를 만들고 2차 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams` 가 모은 `['event', name, params]` 를 본다(페이지 이동을 넘어 모은 목록). 29·31분 전 표지(TC-014)는 `addInitScript` 로 `sessionStorage['muus.moveout_calc.v1']` 에 넣는다.
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 3차 그대로 시험 빌드(에뮬레이터 주소·시험 측정 ID, `SDLC_SITE_URL` 없음)로 띄운다.

## 3. 의존성

- 선행 task: TASK-0a(새 스텁·타입 칸과 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1~3차에서 이미 갖췄다.

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i4-002·003·007·010 테스트(TC-014 를 나눴으면 그 vitest 테스트도)가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1·2차 vitest 인수 시험과 3차 TC-i3-006·010 은 green 이다.
- [ ] V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout.spec.ts e2e/acceptance/i4-moveout-events.spec.ts e2e/acceptance/i4-settlement-month.spec.ts --reporter=list,json"` 를 돌리면 TC-i4-001·004·005·006·008·009·011·012·014 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. TC-i4-013 은 실행되고 green 이다(테스트 계획 `baseline: green`, 3차 `moveout_view` 동작 그대로). webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다.
- [ ] V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i4-001~014 가 빠짐없이 있다.
- [ ] V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4"` 에서 실패가 0 이다(1·2차, 고치지 않은 3차 TC, 날짜 부분을 뺀 TC-i3-004 가 green). TC-i3-012 는 TASK-0a 의 `span: 'one_month'` 위에서 green 이다. 3차 TC 가운데 TASK-1 전까지 red 인 것은 vitest 의 고친 TC-i3-002 하나이고, V2 리포트에서 그 실패가 `moveout_before_start`·두 달 결과 단언에서 난다.
- [ ] V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V7: `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1~5절 원문 전체, ADR-0004 6절 관측 방법).
- 자동 TC 가 열넷이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- 3차 TC 세 자리는 3차 에픽의 TC 라 `authors` 에 적지 않았다(이번 에픽 trace 대상이 아니다). 순서는 deps 로 지켜진다: 이 task 가 TASK-0m 앞에 있고 계산을 바꾸는 TASK-1 이 TASK-0m 뒤라, 고친 시험이 먼저 머지된다.
- TC-i4-013 의 green 허용은 task 글의 예외가 아니라 승인된 테스트 계획(git_blob `9dd08a9071950427e1e9114f73f6e59b70173c66`)의 `baseline: green` 칸이다. 검증은 그 칸을 S3 승인본에서 읽는다. 다른 TC 는 green 을 허용하지 않는다.
- 다시 계획한 까닭(2026-11-18 S4a 재계획): 첫 실행이 TC-i4-013 green 때문에 `needs_human` 으로 멈췄고 S3 테스트 계획이 그 TC 에 `baseline: green` 을 달아 고쳤다. 같은 고침에서 TC-i4-011 의 범위 오류 경우가 「`i3.01.start_date` 에 2026-10-31 을 먼저 넣은 뒤 나머지 일수 기준 입력을 넣는다」 로 바뀌었다(자동 채움이 2026-12-01 로 결과를 먼저 내 one_month 이벤트가 나지 않게). PR #24 의 TC-i4-011 시험이 옛 순서면 이 순서로 고친다. context 사본 2·3절이 새 원문이다.
- 첫 검증 기록의 `loading playwright` 로딩 오류(TC-i4-001 `compile_error`)는 워커가 같은 head 에서 재현하지 못했다. V3 의 「파일 로딩 오류 0」 으로 다시 본다.

### blocked 사유 (2026-11-18)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #24 · head c68bd24 · tests: {"load_errors": ["loading playwright"]} · {"counts": {"TC-multi-unit-utility-splitter-i4-002": 1, "TC-multi-unit-utility-splitter-i4-003": 1, "TC-multi-unit-utility-splitter-i4-007": 1, "TC-multi-unit-utility-splitter-i4-010": 1, "TC-multi-unit-utility-splitter-i4-014": 1}, "exclude_green": true, "exclude_run": 177, "load_errors": ["loading playwright"], "mode": "red_first", "tcs": {"TC-multi-unit-utility-splitter-i4-001": "compile_error"… · 검증: sdlc_task_verify (2026-11-18)

### blocked 사유 (2026-11-18)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: TC-i4-013 이 3차 동작 그대로라 지금 코드에서 통과하는데 테스트 계획에 `baseline: green` 이 없어 다시 검증해도 막힌다. 테스트 계획을 고치는 일은 이 task 범위 밖이다(로딩 오류는 같은 head 에서 재현되지 않음) · 세션 9fb01f46-907d-4e99-bf7b-f9c6452b2622 · 기록: ultra_run_one (2026-11-18)
