<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0002, UXDR-0002]
authors: [TC-multi-unit-utility-splitter-i2-001, TC-multi-unit-utility-splitter-i2-002, TC-multi-unit-utility-splitter-i2-003, TC-multi-unit-utility-splitter-i2-004, TC-multi-unit-utility-splitter-i2-005, TC-multi-unit-utility-splitter-i2-006, TC-multi-unit-utility-splitter-i2-007, TC-multi-unit-utility-splitter-i2-008, TC-multi-unit-utility-splitter-i2-009, TC-multi-unit-utility-splitter-i2-010, TC-multi-unit-utility-splitter-i2-011, TC-multi-unit-utility-splitter-i2-012, TC-multi-unit-utility-splitter-i2-013, TC-multi-unit-utility-splitter-i2-014, TC-multi-unit-utility-splitter-i2-015, TC-multi-unit-utility-splitter-i2-016]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 2차 인수 시험 TC-i2-001~016 작성과 1차 인수 시험의 Key·기대값 옮기기

## 1. 목적

테스트 계획이 모든 자동 TC 에 integration 층을 배정했고 인수 시험 경로는 QA 소유다(Product `pipeline.yaml` 의 `owns.qa.source`). 이 task 가 2차 인수 시험 16개를 TASK-0a 스텁과 새 `uxKeys` 이름 위에 쓴다. 화면은 아직 1차 Key 값을 달고 있고 새 함수는 스텁이라 모두 assertion 으로 실패한다(red-first). 같은 task 에서 1차 인수 시험(1차 TC-001~020)을 이번 에픽 Key 이름과 이번 증분이 바꾼 기대값으로 옮긴다(테스트 계획 5절). 엔지니어 task 는 QA 소유 시험을 고칠 수 없으므로 시험 수정이 구현 task 앞에 와야 한다(sdlc-plan 처리 절차 4).

- 연결되는 brief 능력: 테스트 계획 1~5절, ADR-0002 6절 시그니처·관측 방법, 7절 CIC-0008.
- 끝나면: CIC-0008 명령으로 2차 인수 시험 16개가 모두 실행되어 assertion 으로 red 이고, 모든 인수 시험이 이번 에픽 Key 이름만 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 2차 vitest 인수 시험(새 파일): `apps/web/test/acceptance/i2-settlement-file.test.ts`(TC-010), `apps/web/test/acceptance/i2-notice.test.ts`(TC-002), `apps/web/test/acceptance/i2-pricing.test.ts`(TC-007, 에뮬레이터).
  - 2차 Playwright 인수 시험(새 파일): `apps/web/e2e/acceptance/i2-settlement.spec.ts`(TC-005·009·011·012·016), `apps/web/e2e/acceptance/i2-notice.spec.ts`(TC-001·003·004·013), `apps/web/e2e/acceptance/i2-pricing.spec.ts`(TC-006·008·014·015, 에뮬레이터).
  - 파일은 그 TC 를 green 으로 만드는 구현 task 별로 가른다(TASK-1: `i2-settlement*`, TASK-2: `i2-notice*`·`i2-pricing*`). 구현 task 가 자기 파일만 돌려 green 을 확인할 수 있다.
  - 시험 도우미: `apps/web/e2e/support/app.ts` 의 `K` 를 이번 에픽 이름(`uxKeys.multiUnitUtilitySplitterI2…`)으로 바꾸고 새 Key(`fileExport`·`fileImport`·`importDone`·`importError`·`totalAmount`·`unitName`·`billMonth`·`utilityElectric`·`copyFallback`·`planSelected`·`planMonthly`·`preregSaveError`)를 더한다. `preregOffline` 은 지운다. 기준 입력(정산 월 2026-11, 호실 이름 「101호」「102호」「201호」, 눈금, 총액 90000, 사용량 비례)을 넣는 도우미와 정산 파일 픽스처를 둔다. 도우미는 준비만 하고 단언하지 않는다.
  - 1차 인수 시험 옮기기(테스트 계획 5절): `apps/web/e2e/acceptance/*.spec.ts`·`apps/web/test/acceptance/*.test.ts` 가 쓰는 Key 이름을 모두 이번 에픽 이름으로 바꾼다. 기대값은 셋만 바꾼다. (1) 하단 합계를 글자 그대로 찾는 곳(1차 TC-001·006)은 `01.total_amount` 로 찾는다. (2) 안내문 첫 줄 꼴(1차 TC-007·008 의 「2026년 11월」 꼴)은 UX-i2-02 본문 틀(「<호실> 전기 요금 안내」·「정산 월 2026-11」 두 줄)로 바꾼다. (3) 1차 TC-020 의 `preregOffline` 과 그 문구는 `03.prereg_save_error` 와 「저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.」 로 바꾼다. 다른 기대 동작은 그대로 둔다.
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a·1·2), 패키지 추가, 시험 설정(`vitest.config.ts`·`playwright.config.ts`, 1차 그대로 쓴다), CI 정의(TASK-0c), TC-i2-017(device_manual, post_deploy, 사람이 서명).
- 건드리면 회귀 나는 것: 단위 게이트(CIC-0006)와 `tsc --noEmit`(시험 파일도 타입 검사에 든다). 1차 vitest 인수 시험 가운데 지금 green 인 것(1차 TC-002·003·005·014)은 옮긴 뒤에도 green 이어야 한다(Key 를 쓰지 않는 계산 시험이다).

### 인수 시험 작성 규칙

- 테스트 이름 앞머리는 TC ID 긴 꼴이다(`test('TC-multi-unit-utility-splitter-i2-001 …')`). TC 하나에 테스트 하나가 기본이고 나누면 모두 같은 앞머리를 단다.
- TC 문장(context 사본)을 그대로 옮긴다. 화면 문구는 화면 명세 3절 문구와 글자 그대로 견준다(`../brief.md` 4.1~4.3절). 요소는 `[data-ux-key="<접두를 뗀 Key>"]`(`uxKeys` 이번 에픽 이름의 값)로 찾고 되풀이 요소는 `nth` 로 찾는다.
- 새 타입(`ParseSettlementResult`)은 `toEqual`, `SplitResult` 류는 `toMatchObject` 로 본다. 기준 입력 결과 금액·비율·사용량 합은 시험이 화면에 상수로 넣지 않고 계산 결과를 본다.
- 공통 머리 단언을 두지 않는다. `beforeAll`·`beforeEach`·`afterEach` 는 준비(저장소 비우기, 에뮬레이터 비우기, `googletagmanager.com` 가로채기, 이벤트 기록 붙이기, 클립보드 거절 주입)만 하고 단언하지 않는다. 한 파일의 TC 가 다른 task 몫(안내문 본문, 파일 형식)을 머리에서 견주지 않는다(plan-qa-07).
- 정산 파일을 불러오는 TC-012·016 은 TC-009 를 먼저 돌리지 않는다. `serializeSettlement` 를 부르지 않고 시험 안에서 만든 기준 입력 파일 픽스처(형식 표지·판 번호 1·`settlement` 칸)를 `setFiles` 로 넘긴다. 이 TC 들이 TASK-1 하나로 green 이 되게 하려는 것이다.
- 에뮬레이터를 쓰는 Playwright 파일(`i2-pricing.spec.ts`)은 serial 모드가 아니라 기본 모드로 두고 각 테스트 앞에서 에뮬레이터 문서를 비운다(1차 `pricing.spec.ts` 와 같다, ADR-0002 2절 마지막 줄).
- 이벤트 TC 는 동의 띠 수락(`[data-sdlc-consent=accept]`)으로 동의 상태를 만들고 1차 도우미 `trackAnalytics` 가 모은 `['event', name, params]` 를 본다. `/pricing` 에서 시작하는 TC 는 먼저 `/` 에서 동의한다.
- 시험 안에서 빌드 환경값을 바꾸지 않는다. Playwright `webServer` 가 `npm run build:acceptance`(에뮬레이터 주소·시험 측정 ID)로 빌드한다.

## 3. 의존성

- 선행 task: TASK-0a(새 스텁과 `uxKeys` 이번 에픽 이름. 없으면 시험이 컴파일되지 않는다).
- 외부 자원·결정: 등록부 「Firestore 에뮬레이터」(Java 21, `emulators:exec` 감싸기, `firestore-debug.log` 무시). 1차에서 이미 갖췄다.

## 4. 검증 기준

- [ ] V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다.
- [ ] V2 (red-first, vitest 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i2-002·007·010 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·에뮬레이터 기동 실패로 지는 테스트가 0 이다. 1차 TC-002·003·005·014 는 green 이다.
- [ ] V3 (red-first, Playwright 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i2-settlement.spec.ts e2e/acceptance/i2-notice.spec.ts e2e/acceptance/i2-pricing.spec.ts --reporter=list,json"` 를 돌리면 TC-i2-001·003·004·005·006·008·009·011·012·013·014·015·016 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패로 지는 테스트가 0 이다.
- [ ] V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i2-001~016 이 하나씩 빠짐없이 있고 i2-017 은 없다.
- [ ] V5 (1차 시험 옮기기, 범위는 시험 디렉토리 둘): `git grep -n -E "multiUnitUtilitySplitter0[123]|preregOffline" -- apps/web/e2e apps/web/test` 의 결과가 없다(지금은 `e2e/support/app.ts` 의 `K` 와 1차 `pricing.spec.ts` 가 걸린다).
- [ ] V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다.
- [ ] V7: `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0d.md`(테스트 계획 1·2·3·4·5절 TC 원문 전체, ADR-0002 6절 관측 방법, Key 이름 규칙).
- 자동 TC 가 열여섯이라 TASK-0p·0q 로 나누지 않았다(스물을 넘을 때 나눈다).
- 1차 TC ID 는 이 에픽 테스트 계획의 TC 가 아니라 `authors` 에 넣지 않았다. 옮긴 1차 시험 가운데 화면을 보는 것은 TASK-1·2 가 화면 Key 를 바꿀 때까지 red 이고 인수 시험은 게이트에 들지 않는다. TASK-1·2 의 V 가 그 회귀를 본다.
- 남은 위험: 1차 안내문 시험(1차 TC-007·008·009·018)이 옛 첫 줄 꼴을 기대하는지는 grep 으로 볼 수 없다(지금 시험 디렉토리에 「2026년 11월」 글자가 없다). 시험 본문을 읽어 UX-i2-02 본문 틀과 어긋나는 기대만 고친다. 놓치면 TASK-2 V5 회귀에서 드러난다.
