<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0008, UXDR-0008]
authors: [TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-003, TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009, TC-epic-20261119-010]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 이번 에픽 인수 시험 TC-epic-20261119-001~010 작성

## 1. 목적

테스트 계획이 모든 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 인수 시험 10개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓴다. 새 색·새 배치·새 Key 요소·새 함수 본문이 아직 없어 TC-001~006·009·010 은 assertion 으로 실패한다(red-first). 승인된 테스트 계획이 `baseline: green` 을 단 TC-007·008 은 지금 동작이 그대로인지 보는 시험이라 처음부터 green 이어도 된다(그 둘만이다).

- 연결되는 brief 능력: 테스트 계획 1~5절, ADR-0008 6절 시그니처·관측 방법, 7절 CIC-0032.
- 끝나면: CIC-0032 명령으로 이번 에픽 인수 시험 10개가 모두 실행되어 TC-001~006·009·010 은 assertion 으로 red, TC-007·008 은 green 이고, 1~7차 인수 시험 결과는 이 task 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - vitest 인수 시험(새 파일): `apps/web/test/acceptance/epic-20261119-ui-lint.test.ts`(TC-009, node 환경), `apps/web/test/acceptance/epic-20261119-consent-layout.test.ts`(TC-010, 파일 머리 `// @vitest-environment jsdom`).
  - Playwright 인수 시험(새 파일, 구현 task 별로 가른다): `apps/web/e2e/acceptance/epic-20261119-color.spec.ts`(TC-001), `epic-20261119-contrast.spec.ts`(TC-002), `epic-20261119-wide.spec.ts`(TC-003·004), `epic-20261119-fixed.spec.ts`(TC-005·006), `epic-20261119-unchanged.spec.ts`(TC-007·008).
  - 시험 도우미: `apps/web/e2e/support/app.ts` 에 이번 에픽 Key 묶음(예: `K8`, 값은 `uxKeys.epic2026111901SiteName` 등 13개), 뷰포트 상수(375×667·1280×800), 동의를 거절해 둔 컨텍스트를 만드는 준비 도우미, 색 도우미(`rgb()` 글자 → HSL 색상각·채도, WCAG 2 상대 휘도와 대비, 놓인 면의 바탕색 찾기)와 고정 요소·겹침을 재는 도우미를 더한다. 2~7차 `K`·`K3`~`K7` 과 기존 도우미는 바꾸지 않는다. 도우미는 준비하고 값을 재서 돌려주기만 하고 단언하지 않는다. 입력 도우미(`enterBaseInput`·`computeBaseInput`)가 기다리는 요소는 2차 입력 Key 와 `i2.01.result_amount` 뿐이다(테스트 계획 1절).
  - 회귀 고치기(테스트 계획 5절): 1~7차 인수 시험 가운데 옛 배치(동의 띠가 화면 아래, 하단 바가 늘 고정, 동의 전 빈 화면에 하단 바 없음, Tab 횟수로 요소에 닿기, 옛 색 값, 스크린샷 비교)를 단언하는 곳이 있으면 지금 화면과 새 화면 둘 다에서 통과하는 꼴(Key 로 찾기, 배치에 기대지 않는 단언)로 고친다. 계획 세션이 찾아본 바로는 그런 곳이 없다(context 사본 6절). 고칠 곳이 없으면 1~7차 파일을 건드리지 않는다.
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1·2), `apps/web/lib/*.test.ts`·`apps/web/components/**/*.test.ts` 같은 앱 옆 단위 시험(엔지니어 소유), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 7차 그대로 쓴다. 뷰포트와 `colorScheme` 은 시험마다 `browser.newContext` 로 정한다), CI 정의(TASK-0c).
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0030)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1~7차 인수 시험 결과(지금 모두 green). 공용 도우미 `app.ts` 의 기존 export. 1~7차 시험의 기본 뷰포트(390×844).

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-epic-20261119-001 …')`). TC 하나에 테스트 하나로 쓴다. 한 TC 를 꼭 나누면 모두 같은 앞머리를 달고 나눈 테스트가 모두 그 TC 의 red-first 규칙(TC-007·008 은 green 허용)을 따른다.
- TC 문장(context 사본 2절)을 그대로 옮긴다. 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 값)로 찾고 되풀이 요소는 호실 순서(101·102·201)의 `nth` 로 찾는다. 이번 에픽 Key 는 `uxKeys.epic2026111901…` 이름으로 가져온다(글자로 다시 적지 않는다).
- 단언은 잰 값의 부등식(≤·≥)과 ADR 6절이 적은 색 값(`rgb(240, 190, 0)` 등)이다. 스크린샷 비교를 쓰지 않는다. 20,000원·4,900원 같은 금액은 시험이 화면에 상수로 넣지 않는다.
- `apps/web/e2e/` 아래 파일(시험과 도우미)에는 색을 `rgb(…)`·`#RRGGBB` 글자로 적지 않는다. `ui_lint` 는 `e2e/` 의 `.ts` 도 훑어 DESIGN.md 에 없는 색 글자를 `design_color_drift` 로 잡는다(`test/` 는 훑지 않는다). 특히 TC-001 이 견주는 옛 바탕(245·247·246)은 DESIGN.md 에 없어 글자로 적으면 TC-009 와 구현 task 의 `ui_lint` 0건이 영영 red 다. 기대 색은 채널 숫자 배열(예: `[240, 190, 0]`)로 두고 화면에서 읽은 `rgb()` 글자를 숫자로 풀어 견준다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기)만 하고 단언하지 않는다. 시험 파일마다 자기 TC 가 보는 값만 단언하고 다른 task 몫의 값을 기다리지 않는다(plan-qa-07). TC-001 은 색만, TC-007·008 은 앞 증분 Key·문구·이벤트만 단언하고 이번 에픽 Key·`data-consent`·폭·고정 여부를 단언하거나 기다리지 않는다.
- red 가 assertion 실패로 나도록 쓴다. 클릭·입력·`focus()`·`evaluate` 로 재기 전에 그 요소를 `expect(locator).toBeVisible()`(이번 에픽 Key 요소는 먼저 `toHaveCount(1)`)로 단언한다(요소가 없으면 action timeout 이나 evaluate 예외가 아니라 expect 실패로 진다). 「없다」 단언은 `toHaveCount(0)` 이다.
- TC-002 의 오류 상태는 2차 시험과 같은 방법으로 만든다(context 사본 6절): 눈금 오류는 이번 달 눈금을 지난달보다 작게 넣고 칸을 떠난다, 복사 실패는 `denyClipboardWrite(context)`, 이메일 형식 오류는 `abc@` 를 넣고 제출한다.
- TC-008 은 2차 도우미 `newTrackedContext`·`eventParams` 가 페이지 이동을 넘어 모은 `['event', name, params]` 를 본다. 이벤트 이름 집합(27개)은 시험 파일의 상수로 둔다(context 사본 2절 TC-008 목록 그대로).
- TC-009 는 `node:child_process` 의 `spawnSync` 로 저장소 루트(시험 파일 기준 `../../../..`)에서 `python3 <홈>/.ai-config/scripts/sdlc/ui_lint.py apps/web` 을 돌린다. 홈은 `os.homedir()` 로 얻는다. 실행을 시작하지 못한 경우(`error` 가 있음, 스크립트 없음)는 건너뛰지 않고 `expect` 실패로 지게 쓴다. 종료 코드가 아니라 표준 출력 줄의 둘째 낱말과 표준 오류의 「건너뛴다」 알림을 본다.
- TC-010 은 `apps/web/lib/consent-layout.ts` 를 import 하고 시험마다 `localStorage` 와 `document.documentElement` 의 `data-consent` 를 비운다. 스텁이 돌려준 값으로 단언이 실패해야 한다(예외로 지지 않는다). `CONSENT_BOOT_SCRIPT` 는 `new Function(script)()` 로 실행하고 실행이 던지면 그 사실을 값으로 받아 단언한다.
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 7차 그대로 시험 빌드(`npm run build:acceptance`)로 띄운다.

## 3. 의존성

- 선행 task: TASK-0a(`lib/consent-layout.ts` 스텁과 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1~7차에서 이미 갖췄다(`.tool-versions` 의 `java zulu-21.54.109`, `.gitignore`).

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층, integration): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-epic-20261119-009·010 테스트가 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·잡히지 않은 예외로 지는 테스트가 0 이다. 1~7차 vitest 인수 시험은 green 이다.
- [ ] V3 (red-first, Playwright 층, integration): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-color.spec.ts e2e/acceptance/epic-20261119-contrast.spec.ts e2e/acceptance/epic-20261119-wide.spec.ts e2e/acceptance/epic-20261119-fixed.spec.ts --reporter=list,json"` 를 돌리면 TC-epic-20261119-001~006 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다.
- [ ] V4 (baseline green, 승인된 테스트 계획의 `baseline: green` 둘): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-unchanged.spec.ts --reporter=list,json"` 에서 TC-epic-20261119-007·008 이 실행되어 green 이다. 이 둘 말고 green 인 이번 에픽 TC 가 있으면 고치지 말고 멈추고 PR 에 어느 단언이 이미 맞는지 적는다.
- [ ] V5 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-epic-20261119-001~010 이 빠짐없이 있다.
- [ ] V6 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-epic-20261119"` 에서 실패가 0 이다(1~7차 Playwright 인수 시험).
- [ ] V7 (되풀이): V2·V3·V4 를 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V8 (static, 시험 파일의 색 글자): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 표준 출력에 경로가 `e2e/` 로 시작하는 줄이 없다(이 task 가 쓴 시험·도우미가 `ui_lint` 에 잡히지 않는다. 앱 코드의 옛 색 때문에 나는 다른 줄은 TASK-1 이 없앤다).
- [ ] V9: `git diff --name-only epic/epic-20261119...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1~5절과 N절 원문, ADR-0008 6절 관측 방법, 지금 코드에서 본 사실). ADR-0008 6절 시그니처 전문과 Key 13개 이름은 `../context/TASK-0a.md` 2·3절, 화면 상태·문구·Key 표와 DESIGN.md 는 `../brief.md` 4절이다.
- 자동 TC 가 열이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- `baseline: green` 은 승인된 테스트 계획(git_blob `24f5c5bac3c6ef53652cf3a2f6ca04296520c351`)의 TC-007·008 링크 줄에 있다. 검증기는 그 칸만 읽는다. 다른 TC 를 이 task 글로 green 허용으로 풀지 않았다.
- TC-009 는 이 장비의 `python3`, `~/.ai-config/scripts/sdlc/ui_lint.py`, Product 기준 디렉토리의 DESIGN.md 가 있어야 돈다(테스트 계획 4절). 진입 웨이브에서는 `globals.css`·`app/og.png/route.ts` 의 옛 색이 새 DESIGN.md 에 없어 `design_color_drift` 줄이 나와 red 다. DESIGN.md 를 찾지 못해도 계획대로 red 다.
- 남은 위험: TC-002 (가)는 화면의 보이는 글자 요소 전부를 재므로 서체 대체나 반투명 바탕에서 「놓인 면」 을 잘못 잡으면 거짓 red 가 난다. 놓인 면은 조상으로 올라가며 처음 만나는 불투명 `backgroundColor` 로 잡는다(테스트 계획 1절).
