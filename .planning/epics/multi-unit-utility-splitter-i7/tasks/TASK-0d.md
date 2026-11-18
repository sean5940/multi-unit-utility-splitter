<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0007, UXDR-0007]
authors: [TC-multi-unit-utility-splitter-i7-001, TC-multi-unit-utility-splitter-i7-002, TC-multi-unit-utility-splitter-i7-003, TC-multi-unit-utility-splitter-i7-004, TC-multi-unit-utility-splitter-i7-005, TC-multi-unit-utility-splitter-i7-006, TC-multi-unit-utility-splitter-i7-007]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 7차 인수 시험 TC-i7-001~007 작성

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 7차 인수 시험 7개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓴다. 달 중간 입구·창 머리 문구·새 이벤트·세션 표지·파생 사전 등록 이벤트가 아직 없고 새 함수는 스텁이라 7개 모두 assertion 으로 실패한다(red-first). 승인된 테스트 계획에 `baseline: green` 을 단 TC 가 없어 green 을 허용하는 TC 는 없다.

- 연결되는 brief 능력: 테스트 계획 1~5절, ADR-0007 6절 시그니처·관측 방법, 7절 CIC-0028.
- 끝나면: CIC-0028 명령으로 7차 인수 시험 7개가 모두 실행되어 assertion 으로 red 이고, 1~6차 인수 시험 결과는 이 task 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - vitest 인수 시험(새 파일): `apps/web/test/acceptance/i7-midmonth-door.test.ts`(TC-007).
  - Playwright 인수 시험(새 파일): `apps/web/e2e/acceptance/i7-midmonth-door.spec.ts`(TC-001·002), `apps/web/e2e/acceptance/i7-midmonth-door-events.spec.ts`(TC-003·004·005·006).
  - 시험 도우미: `apps/web/e2e/support/app.ts` 에 이번 에픽 Key 묶음(예: `K7`, 값은 `uxKeys.multiUnitUtilitySplitterI701MidmonthDoor` 등 3개), 세션 표지 이름 글자(`"muus.midmonth_door_click.v1"`, 구현 상수를 가져오지 않는다)와 필요한 준비 도우미(입구로 스크롤하기 등)를 더한다. 2~6차 `K`·`K3`·`K4`·`K5`·`K6` 과 기존 도우미는 바꾸지 않는다. 도우미는 준비만 하고 단언하지 않는다. 입력 도우미가 기다리는 요소는 입력 Key 와 `i2.01.result_amount` 뿐이다(테스트 계획 1절).
  - 회귀 고치기(테스트 계획 5절): 1~6차 인수 시험 가운데 `dataLayer` 목록을 통째로 견주는 곳이 있으면 이름별·필요 항목만 보는 꼴로 고친다. 계획 세션이 본 바로는 그런 곳이 없다(context 사본 6절). 고칠 곳이 없으면 1~6차 파일을 건드리지 않는다.
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1), `apps/web/lib/*.test.ts`·`apps/web/components/**/*.test.ts` 같은 앱 옆 단위 시험(엔지니어 소유), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 6차 그대로 쓴다), CI 정의(TASK-0c).
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0026)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1~6차 인수 시험 결과(지금 모두 green). 공용 도우미 `app.ts` 의 기존 export.

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-i7-001 …')`). TC 하나에 테스트 하나로 쓴다. 한 TC 를 꼭 나누면 모두 같은 앞머리를 달고 나눈 테스트가 모두 red-first 여야 한다.
- TC 문장(context 사본 2절)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글 전체로 견준다(`../brief.md` 4.1절). 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 값)로 찾고 되풀이 요소는 호실 순서(101·102·201)의 `nth` 로 찾는다. 창 틀은 6차 도우미 `subscribeDialog(page)` 처럼 `getByRole("dialog").and(byKey(…))` 로 찾는다.
- 「입구가 보이도록 스크롤한다」 는 `i7.01.midmonth_door` 에 `scrollIntoViewIfNeeded()` 다. 노출 이벤트는 비동기라 `expect.poll` 로 기다리고, 「늘지 않는다」·「없다」 는 `EVENT_SETTLE_MS`(1초) 기다린 뒤 센다. 스크롤 전에 노출이 없다는 단언은 두지 않는다(테스트 계획 N절 「노출 시점」).
- 이벤트 params 는 `toEqual` 이고 이벤트 목록 전체는 견주지 않고 이름별 개수와 params 만 본다. 금액은 시험이 화면에 상수로 넣지 않는다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기)만 하고 단언하지 않는다(plan-qa-07).
- red 가 assertion 실패로 나도록 쓴다. 클릭·입력·스크롤 전에 그 요소를 `expect(locator).toBeVisible()`(입구는 먼저 `toHaveCount(1)`)로 단언한다(요소가 없으면 action timeout 이 아니라 expect 실패로 진다). 「없다」 단언은 `toHaveCount(0)` 이나 정한 시간 뒤의 값 단언으로 쓴다.
- vitest TC-007 은 6차 `i6-history-door.test.ts` 처럼 시험 안에서 `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')` 로 측정 ID 를 준다. 시각은 인자로 넘긴다. 스텁 `createMidmonthViewTracker` 가 돌려준 객체로 단언이 실패해야 한다(예외로 지지 않는다).
- 이벤트 TC 는 2차 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams` 가 모은 `['event', name, params]` 를 본다(페이지 이동을 넘어 모은 목록). TC-006 의 31·29분 전 세션 표지는 `addInitScript` 로 `sessionStorage['muus.midmonth_door_click.v1']` 이 비었을 때만 넣는다.
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 6차 그대로 시험 빌드(`npm run build:acceptance`)로 띄운다.

## 3. 의존성

- 선행 task: TASK-0a(새 스텁 export 와 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1~6차에서 이미 갖췄다.

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i7-007 테스트가 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1~6차 vitest 인수 시험은 green 이다.
- [ ] V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door.spec.ts e2e/acceptance/i7-midmonth-door-events.spec.ts --reporter=list,json"` 를 돌리면 TC-i7-001~006 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다.
- [ ] V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i7-001~007 이 빠짐없이 있다.
- [ ] V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i7"` 에서 실패가 0 이다(1~6차 Playwright 인수 시험).
- [ ] V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V7: `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1~5절과 N절 해당 줄 원문, ADR-0007 6절 관측 방법, 지금 코드에서 본 사실).
- 자동 TC 가 일곱이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- 승인된 테스트 계획(git_blob `3dfe0dbaa826a8c10740e8d1bbb71d71dcb11eed`)에 `baseline: green` 칸이 없다. 어떤 TC 가 진입 웨이브에서 green 으로 나오면 고치지 말고 멈추고 PR 에 어느 단언이 이미 맞는지 적는다.
- 모든 TC 가 한 구현 task(TASK-1)의 `tested-by` 라 파일을 task 별로 가르지 않았다. 화면 동작(001·002)과 이벤트(003~006)로만 나눴다.
- TC-005 의 「이벤트 없음」 은 지금도 맞지만 같은 TC 의 입구(`i7.01.midmonth_door` 1개) 단언이 먼저 실패해 red 다. 이벤트 단언을 입구 단언보다 앞에 두지 않는다.
