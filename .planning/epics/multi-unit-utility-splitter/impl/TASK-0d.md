<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: multi-unit-utility-splitter
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/tasks/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 TC-001~020 과 실행 환경

## 판정 요약

- 만드는 것: vitest·Playwright 시험 설정, 에뮬레이터 비우기 전역 준비 두 개, 인수 시험 9개 파일(TC-001~020 각 한 테스트), 시험 준비 도구(`support/`) 셋.
- 지금 판정할 것:
  - A1: task 2절은 `pricing.spec.ts` 를 `test.describe.configure({ mode: 'serial' })` 로 돌리라고 했지만 `mode: 'default'` 로 두었다. Playwright 의 serial 은 앞 시험이 지면 뒤 시험을 건너뛴다. 스텁 위에서 TC-012 가 지면 TC-019·020 이 실행되지 않아 V3「모두 실행되어 red」와 red-first 판정(skip 0건)을 어긴다. 순서는 설정의 `workers: 1`·`fullyParallel: false` 가 지키고 에뮬레이터 비우기는 각 테스트 앞(`beforeEach`)에서 그대로 한다.
  - A10: task 2절은 Playwright 시험을 `apps/web/e2e/*.spec.ts` 에 두라고 했지만 `apps/web/e2e/acceptance/*.spec.ts` 로 옮겼다. 하네스 task 검증은 Playwright 인수 시험을 `e2e/acceptance` 아래에서만 찾는다. 첫 판은 그 경로에 파일이 없어 TC 13개가 실행 0건으로 막혔다(`red_first_missing`). V3 명령은 `testDir: ./e2e` 로 하위 폴더까지 찾아 그대로 돈다. V6 범위(`apps/web/e2e/` 아래) 안이다.
  - A11: Playwright `webServer` 명령이 `npm run build:acceptance` 로 인수 빌드를 만든 뒤 `serve out` 을 띄운다. 하네스 검증은 준비 명령 없이 `playwright test` 만 부르고 그 worktree 에는 `out` 이 없거나 단위 게이트(`npm run build`)가 남긴 환경값 없는 판만 있다. V3 명령에서는 빌드가 두 번 돈다(앞의 `build:acceptance` 와 webServer). 빌드 한 번이 수 초라 받아들였다.
  - A12: 에뮬레이터를 쓰는 시험(TC-011·012·013)은 `FIRESTORE_EMULATOR_HOST` 가 없으면 준비 단계(`beforeAll`·`beforeEach`)에서 에뮬레이터를 부르지 않는다. 첫 판은 에뮬레이터 없는 하네스 검증에서 `beforeAll` 의 REST 호출이 `ECONNREFUSED` 로 져 TC-011·013 이 skip 으로 남았다. 문서 읽기(`readEmulatorDocuments`)와 규칙 시도(`attempt`)는 에뮬레이터가 없으면 사유 문자열을 돌려줘 뒤 기대가 assertion 으로 진다. 에뮬레이터 밖에서 이 세 TC 는 구현이 생겨도 green 이 될 수 없다. 아래 미결 사안 표에 적었다.
- 남은 위험:
  - 인수 시험이 스텁 위에서는 대부분 첫 요소(`unit_row`·동의 띠)를 못 찾아 지므로 본문 뒤쪽 단언의 선택자·문구 오타는 구현 task 가 화면을 채운 뒤에야 드러난다.
  - TC-001 하단 합계 「90,000원」 과 TC-006 「계산 전」 은 Key 가 없어 `getByText(…, { exact: true })` 로 찾는다. 구현이 「합계 90,000원」 을 한 노드로 그리면 진다. 화면 명세가 두 문구를 따로 적어 그대로 두었다.
  - TC-009 의 PDF 쪽 수는 `/Type /Page` 개수로 센다. 스텁 위에서는 그 줄까지 가지 않아 실제 Chromium PDF 로 확인하지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 설치 트리에 `@firebase/app` 이 두 판 있어 `firebase/app` 으로 만든 앱에는 `firebase/firestore` 가 등록되지 않을 수 있다(A3) | TASK-2(사전 등록 구현) | `lib/preregister.ts` 를 채울 때 TC-012·020 이 `Service firestore is not available` 로 지면 의존 판을 맞춘다 |
| 하네스 task 검증이 저장소 루트 `ultra.config.json` 의 `tc_runners` 를 쓰지 않고 실행기를 추론한다. 그래서 인수 시험이 에뮬레이터 없이 돈다(A12). 그 파일은 git 이 추적하지 않고 항목마다 `kind` 키가 없으며 `prepare` 가 bash 문자열이 아니라 목록이다(하네스 `task_checks.configured_runners`·`run_spec` 기준) | 사람(ultra.config.json 은 QA 쓰기 범위 밖) | TASK-2 검증 전에 `tc_runners` 항목에 `kind`(vitest·playwright)를 넣고 `prepare` 를 문자열로 바꾼 뒤 검증 worktree 가 그 파일을 보게 한다. 그러지 않으면 TC-011·012·013 이 구현 뒤에도 에뮬레이터 없음으로 진다 |
| TASK-1 V2·V3 과 TASK-2 V2 의 손 명령이 옛 경로(`e2e/settlement.spec.ts` 등)를 적었다. Playwright 위치 인자는 경로 정규식이라 `e2e/acceptance/…` 와 맞지 않아 「No tests found」 가 난다(A10) | TASK-1·TASK-2 워커 | 손으로 돌릴 때 `e2e/acceptance/<파일>` 로 바꿔 부른다. 하네스 검증은 `e2e/acceptance` 를 찾으므로 영향이 없다 |

## 1. 가정·전제

- A1: 위 판정 요약 참고(serial 대신 default).
- A2: `firestore.rules` 는 TASK-0c 판이 모두 거부한다. TC-013 은 그 위에서 `create: "allowed"` 기대가 어긋나 assertion 으로 진다. 규칙 거부는 `attempt()` 가 예외를 값(`"denied"`)으로 바꿔 견준다.
- A3: `rules.test.ts` 는 `firebase/app` 대신 `@firebase/app`·`@firebase/firestore` 를 바로 읽는다. 설치 트리에 `@firebase/app` 이 두 판 있어 `firebase/app` 으로 만든 앱에는 `@firebase/firestore` 가 등록되지 않는다(`Service firestore is not available`). 두 패키지는 `firebase` 의 의존으로 이미 설치돼 있어 `package.json` 을 바꾸지 않는다.
- A4: Playwright CLI 에 `--reporter=list,json` 을 주면 설정의 reporter 가 버려진다. 설정 파일이 `PLAYWRIGHT_JSON_OUTPUT_NAME` 기본값을 `test-results/acceptance-e2e.json` 으로 넣어 환경값 없이 같은 파일이 나오게 했다. Playwright 가 시작할 때 `outputDir` 을 비우므로 산출물은 `test-results/e2e-artifacts` 에 두어 vitest 리포트를 지우지 않게 했다.
- A5: vitest 는 `fileParallelism: false` 로 파일을 하나씩 돌린다. `preregister`·`rules` 가 같은 에뮬레이터 문서를 본다.
- A6: 스텁이 값을 돌려주는 함수라(예외를 던지지 않는다) 호출을 감쌀 필요가 없었다. 화면 시험은 누르거나 채우기 전에 `expect(...).toBeVisible()` 을 먼저 걸어(`clickVisible`·`fillVisible`) 동작 시간 초과가 아니라 기대 실패로 지게 했다.
- A7: 이벤트는 `context.addInitScript` 로 `window.dataLayer` 에 들어가는 항목을 시험 쪽에 기록한다. 전체 페이지 이동 뒤에도 앞 항목을 보려는 것이다. `googletagmanager.com` 요청은 모든 화면 시험의 `beforeEach` 에서 가로채 막는다.
- A9: 자가 리뷰 지적을 받아 다섯 곳을 고쳤다. TC-013 에 컬렉션 목록 조회(`getDocs`) 거부를 더했다(단건 읽기만 막고 목록을 연 규칙도 잡으려는 것). TC-015·017 은 탭을 닫기 전에 `muus.settlement.v1` 저장을 기다린다. TC-016 의 「없다」 단언 앞과 `calc_start` 한 번 확인 뒤에 대기를 두었다. TC-017 의 `calc_start` 개수와 TC-018 의 `first_notice_at` 기록은 poll 로 본다. TC-011 은 파일 앞에서 에뮬레이터 문서를 비운다.
- A8: 이 문서(`.planning/epics/**/impl/TASK-0d.md`)를 같은 PR 에 담는다. QA 워커 규칙이 이 경로를 task 소유로 본다. V6 대조에서는 `.planning/**` 를 뺀다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/vitest.config.ts` | 신규 | `include: **/*.test.ts`, globalSetup, 파일 직렬 | task 2절 |
| `apps/web/playwright.config.ts` | 신규 | Chromium 390×844, 클립보드 권한, `npx serve out -l 4173`, json 리포트 경로, 직렬 | task 2절, context 3·5절 |
| `apps/web/test/acceptance/global-setup.ts` | 신규 | `FIRESTORE_EMULATOR_HOST` 가 있을 때만 에뮬레이터 비우기 | task 2절 |
| `apps/web/e2e/global-setup.ts` | 신규 | 같음(Playwright) | task 2절 |
| `apps/web/test/acceptance/support/emulator.ts` | 신규 | 에뮬레이터 REST(비우기·규칙 싣기·문서 심기·읽기) | task 2절 |
| `apps/web/e2e/support/emulator.ts` | 신규 | 위 도구 다시 내보내기 | - |
| `apps/web/e2e/support/app.ts` | 신규 | Key 상수, 입력 도우미, dataLayer 기록 | ADR-0001 6절 |
| `apps/web/test/acceptance/{split,storage,notice,preregister,rules}.test.ts` | 신규 | TC-002·003·005·014·007·011·013 | context 2절 |
| `apps/web/e2e/acceptance/{settlement,settlement-events,notice,pricing}.spec.ts` | 신규(batch 2 에서 `e2e/` 바로 아래에서 옮김) | TC-001·004·006·010·015·016·017·008·009·018·012·019·020 | context 2절, A10 |
| `.planning/epics/multi-unit-utility-splitter/impl/TASK-0d.md` | 신규 | 이 문서 | 워커 절차 |

## 3. commit 로드맵

- batch 1(단일): 위 파일 전부. 시험과 설정이 서로 기대어 함께 돌아야 V 를 확인할 수 있어 한 커밋으로 둔다.
- batch 2(하네스 검증 막힘 재작업): Playwright 시험을 `e2e/acceptance/` 로 옮기고 webServer 가 인수 빌드를 스스로 만들게 하며 에뮬레이터 없는 실행에서도 TC-011·012·013 이 assertion 으로 지게 한다(A10~A12).

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | 게이트 래퍼(eslint·tsc·단위 vitest·build) green |
| V2 | context 의 V2 명령, `acceptance-vitest.json` 의 실패가 모두 `AssertionError` |
| V3 | V3 명령, `acceptance-e2e.json` 의 실패가 모두 `expect(` |
| V4 | V2·V3 재실행 판정 대조, `git status --short` |
| V5 | 두 리포트 테스트 이름 앞머리 대조 |
| V6 | `git status --short` 경로 대조 |

## 6. 자가검증 기록

### batch 1

(아래 `apps/web/e2e/*.spec.ts` 경로는 batch 2 에서 `apps/web/e2e/acceptance/` 로 옮겼다.)

- 테스트:
  - `apps/web/test/acceptance/split.test.ts`: `TC-multi-unit-utility-splitter-002 splitBill 이 사용량 비례·균등 금액과 합계 불변식을 지킨다`, `TC-multi-unit-utility-splitter-003 splitBill 이 공용분 분리 금액을 낸다`, `TC-multi-unit-utility-splitter-005 splitBill 이 잘못된 눈금과 사용량 합 초과를 오류로 돌려준다`
  - `apps/web/test/acceptance/notice.test.ts`: `TC-multi-unit-utility-splitter-007 buildNoticeText 가 첫 호실 근거 항목을 모두 담는다`
  - `apps/web/test/acceptance/preregister.test.ts`: `TC-multi-unit-utility-splitter-011 이메일 형식 검사가 형식 틀린 값을 막는다`
  - `apps/web/test/acceptance/rules.test.ts`: `TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다`
  - `apps/web/test/acceptance/storage.test.ts`: `TC-multi-unit-utility-splitter-014 다음 달 정산 입력을 직전 이번 달 눈금으로 만든다`
  - `apps/web/e2e/settlement.spec.ts`: `TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다`, `TC-multi-unit-utility-splitter-004 공용분 분리를 고르면 금액과 공용분 문장이 보인다`, `TC-multi-unit-utility-splitter-006 잘못된 눈금을 넣으면 칸 옆 오류 문구가 보이고 금액이 숨는다`, `TC-multi-unit-utility-splitter-010 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 호실은 4개로 남는다`, `TC-multi-unit-utility-splitter-015 탭을 닫고 다시 열어 다음 달 정산을 시작한다`
  - `apps/web/e2e/settlement-events.spec.ts`: `TC-multi-unit-utility-splitter-016 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 동의 전·거절 뒤에는 아무것도 나가지 않는다`, `TC-multi-unit-utility-splitter-017 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 난다`
  - `apps/web/e2e/notice.spec.ts`: `TC-multi-unit-utility-splitter-008 문자 복사를 누르면 클립보드에 근거 문구가 들고 복사 완료가 보인다`, `TC-multi-unit-utility-splitter-009 PDF 인쇄를 누르면 호실마다 한 쪽씩 세 쪽 인쇄본이 된다`, `TC-multi-unit-utility-splitter-018 문자 복사 성공과 PDF 인쇄에 notice_generate 가 난다`
  - `apps/web/e2e/pricing.spec.ts`: `TC-multi-unit-utility-splitter-012 구독 시작에서 가격 화면으로 가 사전 등록을 마친다`, `TC-multi-unit-utility-splitter-019 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다`, `TC-multi-unit-utility-splitter-020 가격 화면 직접 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다`
- 게이트(V1): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter` → `GATE_VERIFY_RESULT=green checks=6`(npm ci·eslint·tsc·단위 vitest·build 두 번). 단위 vitest 는 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 라 인수 시험이 돌지 않고, globalSetup 은 `FIRESTORE_EMULATOR_HOST` 가 없어 바로 끝난다.
- V2: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance ..."` → `Tests 7 failed (7)`, 파일 5개 모두 수집. 실패 7건이 모두 `AssertionError`(TC-013 은 `toEqual` 불일치, `create` 가 TASK-0c 규칙에 거부됨). 컴파일·import·에뮬레이터 오류 0건, skip 0건. `apps/web/test-results/acceptance-vitest.json` 생성.
- V3: `npx firebase-tools emulators:exec ... "cd apps/web && npm run build:acceptance && npx playwright test --reporter=list,json"` → 13 failed, 13건 모두 실행. 리포트의 실패 메시지 26줄(테스트마다 2줄)이 모두 `expect(locator)` 다(스텁 화면에 `unit_row`·동의 띠가 없어 `toBeVisible` 이 진다). webServer 기동 실패 0건. `apps/web/test-results/acceptance-e2e.json` 생성.
- V4: V2·V3 을 같은 순서로 한 번 더 돌려 vitest `Tests 7 failed (7)`, Playwright `13 failed` 로 TC 별 판정이 같다. 뒤이은 `git status --short` 는 이 task 의 새 파일만 보이고 `firestore-debug.log`·`test-results` 는 나오지 않는다.
- V5: 두 리포트의 테스트 이름 앞머리를 합치면 TC-001~020 이 하나씩이고(vitest 7 + Playwright 13 = 20) TC-021 은 없다.
- 리뷰 반영(A9) 뒤: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`. V2 를 다시 돌려 `Tests 7 failed (7)`, 7건 모두 `AssertionError`(TC-013 은 `list: "denied"` 칸이 더해진 `toEqual` 불일치). V3 를 다시 돌려 13 failed, 모두 `expect(locator).toBeVisible()` 실패. 뒤이은 `git status --short` 는 이 task 파일 수정분만 보였다.
- V6: 작업트리 변경은 `apps/web/vitest.config.ts`·`apps/web/playwright.config.ts`·`apps/web/test/acceptance/`·`apps/web/e2e/` 와 이 문서뿐이다. `apps/web/lib/`·`apps/web/app/`·`apps/web/package.json` 변경 없음.

### batch 2 (하네스 검증 `red_first_missing` 재작업)

- 막힌 원인(재현): 하네스 검증 근거의 `counts` 에 vitest TC 7개만 있었다. 하네스 `task_checks.inferred_runners` 가 Playwright 인수 시험을 `e2e/acceptance` 에서만 찾아 e2e TC 13개가 실행 0건(not_run)이었다. 에뮬레이터 없이 `npx vitest run test/acceptance` 를 돌리면 `beforeAll` 의 REST 호출이 `ECONNREFUSED` 로 져 TC-011·013 이 skip 으로 남았다(`Tests 5 failed | 2 skipped (7)`).
- 테스트:
  - `apps/web/e2e/acceptance/settlement.spec.ts`: `TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다`, `TC-multi-unit-utility-splitter-004 공용분 분리를 고르면 금액과 공용분 문장이 보인다`, `TC-multi-unit-utility-splitter-006 잘못된 눈금을 넣으면 칸 옆 오류 문구가 보이고 금액이 숨는다`, `TC-multi-unit-utility-splitter-010 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 호실은 4개로 남는다`, `TC-multi-unit-utility-splitter-015 탭을 닫고 다시 열어 다음 달 정산을 시작한다`
  - `apps/web/e2e/acceptance/settlement-events.spec.ts`: `TC-multi-unit-utility-splitter-016 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 동의 전·거절 뒤에는 아무것도 나가지 않는다`, `TC-multi-unit-utility-splitter-017 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 난다`
  - `apps/web/e2e/acceptance/notice.spec.ts`: `TC-multi-unit-utility-splitter-008 문자 복사를 누르면 클립보드에 근거 문구가 들고 복사 완료가 보인다`, `TC-multi-unit-utility-splitter-009 PDF 인쇄를 누르면 호실마다 한 쪽씩 세 쪽 인쇄본이 된다`, `TC-multi-unit-utility-splitter-018 문자 복사 성공과 PDF 인쇄에 notice_generate 가 난다`
  - `apps/web/e2e/acceptance/pricing.spec.ts`: `TC-multi-unit-utility-splitter-012 구독 시작에서 가격 화면으로 가 사전 등록을 마친다`, `TC-multi-unit-utility-splitter-019 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다`, `TC-multi-unit-utility-splitter-020 가격 화면 직접 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다`
  - `apps/web/test/acceptance/preregister.test.ts`: `TC-multi-unit-utility-splitter-011 이메일 형식 검사가 형식 틀린 값을 막는다`
  - `apps/web/test/acceptance/rules.test.ts`: `TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다`
- 에뮬레이터 없는 실행(하네스 검증과 같은 조건): `npx vitest run test/acceptance --reporter=json` → 7 failed, skip 0, 실패 메시지 7건 모두 `AssertionError` 로 시작(TC-013 은 `create: 'error:no-emulator'` 불일치). `npx playwright test e2e/acceptance --pass-with-no-tests --reporter=list,json` → webServer 가 인수 빌드를 만들고 떠서 13 failed, JSON 의 `status: unexpected` 13건, 오류 메시지 26줄 모두 `expect(` 를 담음, 최상위 `errors: []`.
- V2: 에뮬레이터 안 → `Tests 7 failed (7)`, 모두 `AssertionError`(TC-013 은 `create: 'denied'` 불일치).
- V3: 에뮬레이터 안 → 13 failed, 모두 `expect(locator).toBeVisible()` 실패, webServer 기동 실패 0건.
- V4: V2·V3 을 같은 순서로 다시 돌려 vitest 7 failed(모두 AssertionError), Playwright 13 failed 로 TC 별 판정이 같다. 뒤이은 `git status --short` 는 이 batch 의 파일만 보이고 `firestore-debug.log`·`test-results` 는 없다.
- 게이트(V1): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter` → `GATE_VERIFY_RESULT=green checks=6`.
