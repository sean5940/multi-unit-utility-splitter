<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0003, UXDR-0003]
authors: [TC-multi-unit-utility-splitter-i3-001, TC-multi-unit-utility-splitter-i3-002, TC-multi-unit-utility-splitter-i3-003, TC-multi-unit-utility-splitter-i3-004, TC-multi-unit-utility-splitter-i3-005, TC-multi-unit-utility-splitter-i3-006, TC-multi-unit-utility-splitter-i3-007, TC-multi-unit-utility-splitter-i3-008, TC-multi-unit-utility-splitter-i3-009, TC-multi-unit-utility-splitter-i3-010, TC-multi-unit-utility-splitter-i3-011, TC-multi-unit-utility-splitter-i3-012, TC-multi-unit-utility-splitter-i3-013, TC-multi-unit-utility-splitter-i3-014]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 3차 인수 시험 TC-i3-001~014 작성

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 3차 인수 시험 14개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓴다. 퇴실 페이지·퇴실 링크·`source=moveout` 처리·`moveout_` 이벤트가 아직 없고 새 함수는 스텁이라 모두 assertion 으로 실패한다(red-first, 테스트 계획 N절 「`baseline: green` 없음」). 1·2차 인수 시험은 이번 증분이 기대값을 바꾸지 않으므로(테스트 계획 5절) 고치지 않는다.

- 연결되는 brief 능력: 테스트 계획 1~4절, ADR-0003 6절 시그니처·관측 방법, 7절 CIC-0012.
- 끝나면: CIC-0012 명령으로 3차 인수 시험 14개가 모두 실행되어 assertion 으로 red 이고, 1·2차 인수 시험 결과는 이 task 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - vitest 인수 시험(새 파일): `apps/web/test/acceptance/i3-moveout.test.ts`(TC-002·006), `apps/web/test/acceptance/i3-build.test.ts`(TC-010, `apps/web/out/` 파일 읽기).
  - Playwright 인수 시험(새 파일): `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-001·003·004·005·007), `apps/web/e2e/acceptance/i3-moveout-events.spec.ts`(TC-011·012), `apps/web/e2e/acceptance/i3-links.spec.ts`(TC-008·009·013·014, TC-014 는 에뮬레이터).
  - 파일은 그 TC 를 green 으로 만드는 구현 task 별로 가른다(TASK-1: `i3-moveout*`·`i3-build*`, TASK-2: `i3-links*`). 구현 task 가 자기 파일만 돌려 green 을 확인할 수 있다.
  - 시험 도우미: `apps/web/e2e/support/app.ts` 에 이번 에픽 Key 묶음(예: `K3`, 값은 `uxKeys.multiUnitUtilitySplitterI301…`·`multiUnitUtilitySplitterI302MoveoutLink`)과 「눈금 기준 입력」·「일수 기준 입력」 을 넣는 도우미(테스트 계획 1절 첫 줄의 값과 순서)를 더한다. 2차 `K` 와 기존 도우미는 바꾸지 않는다. vitest 쪽은 `apps/web/test/acceptance/support/i3-base.ts`(새 파일)에 두 기준 입력의 `MoveoutInput` 픽스처를 둔다. 도우미는 준비만 하고 단언하지 않는다. 입력 도우미가 기다리는 요소는 입력 Key 뿐이다(테스트 계획 1절).
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1·2), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 2차 그대로 쓴다), CI 정의(TASK-0c), 1·2차 인수 시험 파일, TC-i3-015(device_manual, post_deploy, 사람이 서명).
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0010)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1·2차 인수 시험 결과(지금 모두 green). 공용 도우미 `app.ts` 의 기존 export.

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-i3-001 …')`). TC 하나에 테스트 하나로 쓴다. 한 TC 를 꼭 나누면 모두 같은 앞머리를 달고 나눈 테스트가 모두 red-first 여야 한다.
- TC 문장(context 사본 2절)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글자 그대로 견준다(`../brief.md` 4.1~4.3절). 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 값)로 찾고 되풀이 요소는 전기, 수도 순서의 `nth` 로 찾는다. 정산 입력·가격 화면·동의 띠의 기존 요소는 2차 이름(`uxKeys.multiUnitUtilitySplitterI2…`)으로 찾는다.
- `MoveoutOutcome` 의 오류·incomplete 꼴은 `toEqual`, `MoveoutResult`·`UtilityShare` 는 `toMatchObject` 로 본다(ADR-0003 6절 「응답 타입 변경」). 몫 금액은 시험이 화면에 상수로 넣지 않는다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, 에뮬레이터 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기, 클립보드 거절 주입)만 하고 단언하지 않는다. 한 파일의 TC 가 다른 task 몫(퇴실 링크, `source=moveout` 처리, 정산 입력 화면 이벤트)을 머리에서 견주지 않는다(plan-qa-07).
- red 가 assertion 실패로 나도록 쓴다. 클릭·입력 전에 그 요소를 `expect(locator).toBeVisible()` 로 먼저 단언한다(페이지가 없으면 action timeout 이 아니라 expect 실패로 진다). TC-010 은 `out/moveout.html` 을 읽기 전에 `expect(existsSync(path)).toBe(true)` 로 단언한다(파일이 없을 때 ENOENT 가 아니라 assertion 으로 진다).
- 이벤트 TC 는 동의 띠 수락(`[data-sdlc-consent=accept]`)으로 동의 상태를 만들고 2차 도우미 `trackAnalytics`·`newTrackedContext` 가 모은 `['event', name, params]` 를 본다(페이지 이동을 넘어 모은 목록). 31분 전 표지(TC-013)는 `addInitScript` 로 `sessionStorage['muus.moveout_ref.v1']` 에 넣는다.
- 에뮬레이터를 쓰는 TC-014 는 기본 모드로 두고 테스트 앞에서 에뮬레이터 문서를 비운다(2차 `i2-pricing.spec.ts` 와 같다).
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 `npm run build:acceptance`(에뮬레이터 주소·시험 측정 ID, `SDLC_SITE_URL` 없음)로 빌드한다.

## 3. 의존성

- 선행 task: TASK-0a(새 스텁과 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1·2차에서 이미 갖췄다.

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i3-002·006·010 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·파일 읽기 예외로 지는 테스트가 0 이다. 1·2차 vitest 인수 시험은 green 이다.
- [ ] V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts e2e/acceptance/i3-moveout-events.spec.ts e2e/acceptance/i3-links.spec.ts --reporter=list,json"` 를 돌리면 TC-i3-001·003·004·005·007·008·009·011·012·013·014 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout 으로 지는 테스트가 0 이다.
- [ ] V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i3-001~014 가 빠짐없이 있고 i3-015 는 없다.
- [ ] V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 에서 실패가 0 이다(1·2차 Playwright 인수 시험이 이 task 의 도우미 변경 뒤에도 green).
- [ ] V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V7: `git diff --name-only epic/multi-unit-utility-splitter-i3...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1·2·3·4·5절 TC 원문 전체, ADR-0003 6절 관측 방법, Key 이름 규칙).
- 자동 TC 가 열넷이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- 남은 위험: TC-011 의 오가닉 판정 목록 전체(daum·bing·yahoo·duckduckgo·zum)는 인수 시험이 보지 않고 TASK-1 의 `isOrganicSearchLanding` 단위 시험이 본다(테스트 계획 N절). 호실 이름이 빈 경우 문구는 상류 확인이 열려 있어 시험하지 않는다(ADR-0003 N절).
