<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: multi-unit-utility-splitter
task-id: TASK-0d
deps: [TASK-0a, TASK-0c]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0001, UXDR-0001]
authors: [TC-multi-unit-utility-splitter-001, TC-multi-unit-utility-splitter-002, TC-multi-unit-utility-splitter-003, TC-multi-unit-utility-splitter-004, TC-multi-unit-utility-splitter-005, TC-multi-unit-utility-splitter-006, TC-multi-unit-utility-splitter-007, TC-multi-unit-utility-splitter-008, TC-multi-unit-utility-splitter-009, TC-multi-unit-utility-splitter-010, TC-multi-unit-utility-splitter-011, TC-multi-unit-utility-splitter-012, TC-multi-unit-utility-splitter-013, TC-multi-unit-utility-splitter-014, TC-multi-unit-utility-splitter-015, TC-multi-unit-utility-splitter-016, TC-multi-unit-utility-splitter-017, TC-multi-unit-utility-splitter-018, TC-multi-unit-utility-splitter-019, TC-multi-unit-utility-splitter-020]
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~020 과 실행 환경(시험 설정, 에뮬레이터 비우기, 리포트)

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했다. 이 task 가 시험 실행 환경(vitest·Playwright 설정, 에뮬레이터 비우기, 리포트 경로)을 세우고 그 위에 인수 시험 20개를 TASK-0a 스텁 대상으로 쓴다. 인수 시험은 컴파일되고 assertion 으로 실패한다(red-first). 인수 시험과 시험 설정 경로는 QA 소유라(Product `pipeline.yaml` 의 `owns.qa.source`) lite 경로지만 TASK-0a 대신 이 task 가 쓴다.

- 연결되는 brief 능력: 테스트 계획 1~4절, ADR-0001 6절 시그니처·7절 CIC-0004.
- 끝나면: CIC-0004 명령으로 인수 시험 20개가 에뮬레이터 안에서 돌아 모두 assertion 으로 red 이고, 연달아 두 번 돌려도 TC 마다 같은 판정과 두 리포트 파일이 나온다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 시험 설정: `apps/web/vitest.config.ts`(기본 `include` 는 `**/*.test.ts` 로 두어 Playwright `*.spec.ts` 를 집지 않는다, 아래 globalSetup 연결). `apps/web/playwright.config.ts`(Chromium, 뷰포트 390×844, 클립보드 권한 `clipboard-read`·`clipboard-write`, `webServer` 는 `npx serve out -l 4173` 꼴로 정적 내보내기 산출물을 확장자 없는 주소로 연다, json 리포터 출력 `test-results/acceptance-e2e.json` 을 설정에 적어 환경값 없이 같은 파일이 나오게 한다, 에뮬레이터 파일이 병렬 워커와 섞이지 않게 `fullyParallel: false`).
  - 에뮬레이터 비우기: `apps/web/test/acceptance/global-setup.ts` 와 `apps/web/e2e/global-setup.ts`(새 파일). 환경 변수 `FIRESTORE_EMULATOR_HOST` 가 있을 때만(=`emulators:exec` 안) 에뮬레이터 문서를 REST(`DELETE http://127.0.0.1:8080/emulator/v1/projects/demo-multi-unit-utility-splitter/databases/(default)/documents`)로 모두 지운다. 없으면 아무것도 하지 않는다(단위 게이트 CIC-0002 에 영향이 없다).
  - vitest 인수 시험: `apps/web/test/acceptance/split.test.ts`(TC-002·003·005), `apps/web/test/acceptance/storage.test.ts`(TC-014), `apps/web/test/acceptance/notice.test.ts`(TC-007), `apps/web/test/acceptance/preregister.test.ts`(TC-011), `apps/web/test/acceptance/rules.test.ts`(TC-013).
  - Playwright 인수 시험: `apps/web/e2e/settlement.spec.ts`(TC-001·004·006·010·015), `apps/web/e2e/settlement-events.spec.ts`(TC-016·017), `apps/web/e2e/notice.spec.ts`(TC-008·009·018), `apps/web/e2e/pricing.spec.ts`(TC-012·019·020).
  - 파일은 그 TC 를 green 으로 만드는 구현 task 별로 가른다(TASK-1: `settlement*`·`split`·`storage`, TASK-2: `notice*`·`pricing`·`preregister`·`rules`). 구현 task 가 자기 파일만 돌려 green 을 확인할 수 있다.
- 명시적 제외 (non-goals): 앱 코드와 스텁(TASK-0a), 패키지 추가(TASK-0a 가 시험 도구를 이미 넣었다), CI 정의와 Firebase 설정(TASK-0c), 런타임 판·무시 목록(TASK-0a). TC-021(device_manual, post_deploy)은 사람이 서명하므로 시험을 쓰지 않는다.
- 건드리면 회귀 나는 것: TASK-0a 의 단위 게이트(CIC-0002 명령)와 `tsc --noEmit`. globalSetup 이 에뮬레이터 밖에서 네트워크를 부르면 단위 게이트가 깨진다. vitest 설정의 include 가 `e2e/*.spec.ts` 를 집으면 단위 게이트가 Playwright 파일을 vitest 로 돌려 깨진다.

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-002 …')`). TC 하나에 테스트 하나를 기본으로 하고, 한 TC 를 여러 테스트로 나누면 모두 같은 앞머리를 단다.
- TC 문장(context 사본)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글자 그대로 견준다(brief 4.1~4.3절). 요소는 `[data-ux-key="<Key>"]` 나 TASK-0a 가 둔 `uxKeys` 상수(ADR 6절)로 찾고 되풀이 요소는 목록 순서(`nth`)로 찾는다.
- 결과 객체는 `toMatchObject` 로 필요한 칸만 본다(ADR 6절 「응답 타입 변경」). 화면 숫자 예시를 상수로 넣지 않고 AC 입력을 넣어 결과를 본다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, 동의 상태 심기, 에뮬레이터 비우기, `googletagmanager.com` 요청 가로채기)만 하고 단언하지 않는다. 한 파일 안 TC 가 다른 task 몫 값을 머리에서 견주지 않게 한다(plan-qa-07).
- 에뮬레이터를 쓰는 Playwright 파일(`pricing.spec.ts`)은 `test.describe.configure({ mode: 'serial' })` 로 돌리고 각 테스트 앞에서 에뮬레이터 문서를 위 REST 로 비운다. TC-012 의 「문서 0개」 는 이 비우기 뒤에 센다.
- 이벤트 TC 는 동의 상태를 띠 클릭(`[data-sdlc-consent=accept]`)으로 만든다. 띠가 없는 화면에서 시작하는 TC(TC-020 의 `/pricing` 직접 진입)는 먼저 `/` 에서 동의를 누른 뒤 이동한다. `window.dataLayer` 의 `['event', name, params]` 항목을 읽어 견준다.
- 시험 안에서 환경값을 바꾸지 않는다. 측정 ID·에뮬레이터 주소는 TASK-0a 의 `build:acceptance` 빌드에 이미 들어 있다.

## 3. 의존성

- 선행 task: TASK-0a(스텁·패키지·`build:acceptance` 스크립트), TASK-0c(루트 `firebase.json`, 에뮬레이터가 이 파일로 뜬다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log`).

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 이 종료 코드 0 이다(에뮬레이터 없이 globalSetup 이 아무것도 하지 않고 인수 시험이 하나도 돌지 않는다).
- [ ] V2 (red-first, vitest 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 `apps/web/test-results/acceptance-vitest.json` 이 생기고 TC-002·003·005·007·011·013·014 테스트가 모두 실행되어 모두 assertion 실패로 red 다. 컴파일 오류·에뮬레이터 기동 실패·import 실패로 지는 테스트가 0 이다.
- [ ] V3 (red-first, Playwright 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test --reporter=list,json"` 를 돌리면 `apps/web/test-results/acceptance-e2e.json` 이 생기고 TC-001·004·006·008·009·010·012·015·016·017·018·019·020 테스트가 모두 실행되어 모두 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패로 지는 테스트가 0 이다.
- [ ] V4 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 두 리포트의 TC 별 결과(pass·fail)가 첫 실행과 같다. 그 뒤 `git status --short` 에 추적 안 된 파일이 없다(`firestore-debug.log`·`test-results` 가 무시 목록에 있다).
- [ ] V5 (TC 덮기): 두 리포트의 테스트 이름 앞머리를 모으면 TC-001~020 이 하나씩 빠짐없이 있고 TC-021 은 없다.
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 가 `apps/web/vitest.config.ts`·`apps/web/playwright.config.ts`·`apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 TC 원문 전체와 1·4절, ADR-0001 6절 시그니처·7절 CIC-0004, 등록부 함정).
- 자동 TC 가 스물이라 TASK-0p·0q 로 나누지 않았다(sdlc-plan 처리 절차 3, 스물을 넘을 때 나눈다).
- 남은 위험: Playwright 브라우저(Chromium)가 워커 머신에 없으면 V3 가 환경 오류로 진다. 그때 `npx playwright install chromium` 을 한 번 돌린다(allowlist 에 있다). `googletagmanager.com` 가로채기를 빠뜨린 파일이 외부 요청을 내도 V 는 잡지 못한다. TC-016 이 그 요청 0건을 직접 보므로 그 파일만은 잡힌다.
