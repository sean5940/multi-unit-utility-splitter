<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0005, UXDR-0005]
authors: [TC-multi-unit-utility-splitter-i5-001, TC-multi-unit-utility-splitter-i5-002, TC-multi-unit-utility-splitter-i5-003, TC-multi-unit-utility-splitter-i5-004, TC-multi-unit-utility-splitter-i5-005, TC-multi-unit-utility-splitter-i5-006, TC-multi-unit-utility-splitter-i5-007, TC-multi-unit-utility-splitter-i5-008, TC-multi-unit-utility-splitter-i5-009, TC-multi-unit-utility-splitter-i5-010, TC-multi-unit-utility-splitter-i5-011, TC-multi-unit-utility-splitter-i5-012, TC-multi-unit-utility-splitter-i5-013]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 5차 인수 시험 TC-i5-001~013 작성

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 5차 인수 시험 13개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓴다. 참고 문구·총액 대기·`next_month_start`·파생 이벤트·`recordFirstNotice`·다른 탭 동의 따라잡기가 아직 없고 새 함수는 스텁이라 5차 TC 는 TC-i5-010 을 빼고 모두 assertion 으로 실패한다(red-first). TC-i5-010 은 승인된 테스트 계획이 `baseline: green` 을 달았다(동의 granted 일 때만 첫 안내문 시각을 남기는 2차 동작 보존 확인). 그 TC 는 처음부터 green 이어도 된다.

- 연결되는 brief 능력: 테스트 계획 1~5절, ADR-0005 6절 시그니처·관측 방법, 7절 CIC-0020.
- 끝나면: CIC-0020 명령으로 5차 인수 시험 13개가 모두 실행되어 TC-i5-010 은 green, 나머지는 assertion 으로 red 이고, 1~4차 인수 시험 결과는 이 task 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - vitest 인수 시험(새 파일): `apps/web/test/acceptance/i5-next-month.test.ts`(TC-002·004·007·011), `apps/web/test/acceptance/i5-consent-tab.test.ts`(TC-013).
  - Playwright 인수 시험(새 파일): `apps/web/e2e/acceptance/i5-next-month.spec.ts`(TC-001·003·005), `apps/web/e2e/acceptance/i5-next-month-events.spec.ts`(TC-006·008·009·010), `apps/web/e2e/acceptance/i5-consent-tab.spec.ts`(TC-012).
  - 파일은 그 TC 를 green 으로 만드는 구현 task 별로 가른다(TASK-1: `i5-next-month*`, TASK-2: `i5-consent-tab*`). 구현 task 가 자기 파일만 돌려 green 을 확인할 수 있다.
  - 시험 도우미: `apps/web/e2e/support/app.ts` 에 이번 에픽 Key 묶음(예: `K5`, 값은 `uxKeys.multiUnitUtilitySplitterI501PrevTotalHint`·`multiUnitUtilitySplitterI501TotalWait`)과 「저장된 정산으로 새 페이지를 열어 다음 달 정산을 시작하는」 준비 도우미, `window.print` 기록 주입 도우미를 더한다. 2~4차 `K`·`K3`·`K4` 와 기존 도우미는 바꾸지 않는다. vitest 쪽은 `apps/web/test/acceptance/support/i5-base.ts`(새 파일)에 정산 기준 입력·대기 입력의 `SettlementInput` 픽스처를 둔다. 도우미는 준비만 하고 단언하지 않는다. 입력 도우미가 기다리는 요소는 입력 Key 와 `i2.01.result_amount` 뿐이다(테스트 계획 1절).
  - 회귀 고치기(테스트 계획 5절): 1~4차 인수 시험 가운데 `dataLayer` 목록이나 `i2.01.bill_total` 의 `aria-describedby` 를 통째로 견주는 곳이 있으면 이름별·필요 항목만 보는 꼴로 고친다. 계획 세션이 본 바로는 그런 곳이 없다(`settlement-events.spec.ts` 는 `eventParams` 로 이름별로 본다). 고칠 곳이 없으면 1~4차 파일을 건드리지 않는다.
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1·2), `apps/web/lib/*.test.ts` 같은 앱 옆 단위 시험(엔지니어 소유), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 4차 그대로 쓴다), CI 정의(TASK-0c).
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0018)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1~4차 인수 시험 결과(지금 모두 green). 공용 도우미 `app.ts` 의 기존 export.

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-i5-001 …')`). TC 하나에 테스트 하나로 쓴다. 한 TC 를 꼭 나누면 모두 같은 앞머리를 달고 나눈 테스트가 모두 red-first 여야 한다(TC-010 은 모두 green).
- TC 문장(context 사본 2절)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글자 그대로 견준다(`../brief.md` 4.1절). 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 값)로 찾고 되풀이 요소는 호실 순서(101·102·201)의 `nth` 로 찾는다. 정산 입력 화면·안내문 화면·동의 띠의 기존 요소는 2차 이름, 퇴실 페이지 요소는 3차 이름으로 찾는다.
- 이벤트 params 는 `toEqual` 이고 이벤트 목록 전체는 견주지 않고 이름별 개수와 params 만 본다. 금액은 시험이 화면에 상수로 넣지 않는다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기, 클립보드 권한·거절 주입, `window.print` 바꾸기)만 하고 단언하지 않는다. 한 파일의 TC 가 다른 task 몫(다음 달 파일은 탭 간 동의, 탭 간 동의 파일은 참고 문구·대기 문장·다음 달 이벤트)을 머리에서 견주지 않는다(plan-qa-07).
- red 가 assertion 실패로 나도록 쓴다. 클릭·입력 전에 그 요소를 `expect(locator).toBeVisible()` 로 먼저 단언한다(요소가 없으면 action timeout 이 아니라 expect 실패로 진다). 「없다」 단언은 `toHaveCount(0)` 이나 정한 시간 뒤의 값 단언으로 쓴다.
- vitest 에서 `dataLayer` 를 보는 TC(007)는 시험 안에서 `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')` 로 측정 ID 를 준다(context 사본 6절). 시각은 인자로 넘긴다.
- 이벤트 TC 는 동의 띠 수락(`[data-sdlc-consent=accept]`)으로 동의 상태를 만들고 2차 도우미 `trackAnalytics`·`newTrackedContext`·`eventParams` 가 모은 `['event', name, params]` 를 본다(페이지 이동을 넘어 모은 목록). 29·31분 전 표지(TC-008)는 `addInitScript` 로 `sessionStorage['muus.next_month_start.v1']` 에 넣는다.
- 다른 탭 TC(012)는 한 `BrowserContext` 에 `Page` 셋을 열고 탭 A 의 `dataLayer`·가로챈 요청 수를 따로 센다.
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 4차 그대로 시험 빌드(`npm run build:acceptance`)로 띄운다.

## 3. 의존성

- 선행 task: TASK-0a(새 스텁 export 와 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1~4차에서 이미 갖췄다.

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i5-002·004·007·011·013 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1~4차 vitest 인수 시험은 green 이다.
- [ ] V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month.spec.ts e2e/acceptance/i5-next-month-events.spec.ts e2e/acceptance/i5-consent-tab.spec.ts --reporter=list,json"` 를 돌리면 TC-i5-001·003·005·006·008·009·012 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. TC-i5-010 은 실행되고 green 이다(테스트 계획 `baseline: green`). webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다.
- [ ] V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i5-001~013 이 빠짐없이 있다.
- [ ] V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5"` 에서 실패가 0 이다(1~4차 Playwright 인수 시험).
- [ ] V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V7: `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1~5절과 N절 해당 줄 원문, ADR-0005 6절 관측 방법, 지금 코드에서 본 사실).
- 자동 TC 가 열셋이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- TC-i5-010 의 green 허용은 task 글의 예외가 아니라 승인된 테스트 계획(git_blob `68e1e0b684d14473946d3a61c53261a6cd241732`)의 `baseline: green` 칸이다. 다른 TC 는 green 을 허용하지 않는다. TC-010 이 red 로 나오면 baseline 판단이 틀린 것이라(테스트 계획 N절) 고치지 말고 멈춘다.
- TC-i5-012 는 지금 코드에서 띠가 이미 닫힐 수 있다(context 사본 6절). 그래도 `moveout_view` 따라잡기가 없어 red 여야 한다. green 으로 나오면 멈추고 PR 에 적는다.
