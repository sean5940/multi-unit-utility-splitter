<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 2차 인수 시험 TC-i2-001~016 작성과 1차 인수 시험의 Key·기대값 옮기기

## 판정 요약

- 만드는 것: 2차 인수 시험 열여섯 TC(vitest 셋에 TC-002·007·010, Playwright 셋에 나머지 열셋)와 시험 도우미(기준 입력·정산 파일 픽스처·이번 에픽 Key). 1차 인수 시험은 `K` 이름과 기대값 세 곳(합계 두 줄, 연결 없음 문구)만 옮긴다. 새 시험은 모두 assertion 으로 red 다.
- 지금 판정할 것:
  1. TC-003 의 「쪽 n 의 글」 은 PDF 글 추출 도구가 없어(패키지 추가는 비목표) 「쪽 수 3 + 인쇄 매체에서 n번째 카드 글」 로 갈음한다. 원문 `context/TASK-0d.md` 2절 TC-003 과 다르게 가는 결정이다(A5).
  2. TC 하나를 테스트 하나로 둔다. 나누면 스텁과 우연히 맞는 조각(예: `parseSettlementFile('101호 1100')` 의 `not_json`)이 green 이 되어 V2·V3 의 「모두 red」 가 깨진다(A3).
  3. 제안 batch 셋을 아홉으로 늘렸다. 파일 5개·200줄 상한 때문이다(3절).
  4. `K` 에 task 가 적은 열두 Key 말고 `planYearly` 를 더한다(TC-014).
- 남은 위험: V2·V3·V6 의 실제 red 는 에뮬레이터가 있어야 돌아 `gate_verify.sh` 가 못 보고 메인 세션이 따로 본다. 시험 파일의 타입 오류 하나가 Next 인수 빌드(webServer)까지 막는다. `verify_gate_mapping.py` 는 task V1~V6 줄 형식을 읽지 못해 red 를 낸다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | 1차 「남은 1원」 기대는 리뷰에서 닫았다. `context/TASK-2.md` 105줄의 본문 틀 「원 단위 아래를 버려 남은 <n>원을…」 에 「남은 1원」 이 부분 문자열로 들어서 1차 시험을 바꾸지 않는다 |

## 1. 가정·전제

- A1: 입력은 task·brief·`context/TASK-0d.md`·`context/TASK-0a.md` 2절뿐이다. 구현 본문은 읽지 않았다(읽은 것: `lib/ux-keys.ts` Key 이름, 스텁 `export` 줄, 기존 시험·도우미·설정). `buildNoticeText`·`isValidEmail`·`submitPreregistration` 은 「지금 스텁 그대로」 라 던질 수도 있어 시험이 `attempt` 로 감싼다.
- A2: 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다.
- A3: TC 하나에 `test(...)` 하나다. vitest 는 스텁이 가장 먼저 어긋나는 단언부터 둔다. Playwright 는 화면이 아직 1차 Key 라 첫 도우미(`ensureUnitRows` 의 `expect(rows.first()).toBeVisible()`)에서 기대 실패로 진다. **모든 TC 의 red 이유는 이 한 줄로 갈음한다.**
- A4: TC-007 은 import 평가 전에 환경값을 둔다: 파일 맨 위 `vi.hoisted(() => { process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST ??= process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080"; })`(이름은 테스트 계획 4절. 구현이 import 때 읽는지 호출 때 읽는지 몰라 둘 다 받게 한다). 연결 없음은 `vi.stubGlobal("navigator", { onLine: false })` 뒤 곧 `vi.unstubAllGlobals()`(`afterEach` 에서도).
- A5: `page.pdf` 의 쪽 스트림은 압축되어 글 추출에 도구가 든다. TC-003 은 `countPdfPages`(1차 `notice.spec.ts` 60~64줄 정규식)로 쪽 수 3 을 보고, 쪽 n 의 글은 `emulateMedia({ media: 'print' })` 뒤 n번째 `02.notice_card` 글로 본다. 「쪽 수 = 카드 수 = 3」 이 카드 한 장 = 한 쪽을 받친다.
- A6: 기준 입력과 기대 줄은 `test/acceptance/support/i2-base.ts`(신규, 쓰기 범위 안)에 한 번만 두고 vitest·Playwright 가 같이 import 한다. 기대 금액·비율은 TC 원문 글자 그대로의 상수다(「화면에 상수로 넣지 않는다」 는 입력칸에 결과를 미리 쓰지 않는다는 뜻이다).
- A7: 1차 안내문 시험 검토. `notice.spec.ts`(1차 TC-008·009·018)와 `notice.test.ts`(TC-007)를 본문까지 읽었다. 「2026년 11월」 기대는 없다(시험 디렉토리 grep 도 0건). 부분 문자열 기대(`1000`·`1100`·`사용량 100`·`22.2%`·`20,000원`·참고 문장·`원 단위 아래를 버려` 부재)는 새 틀(「배분 비율 22.2%(호실 사용량 합 450 기준)」 등)에서도 성립해 두 파일은 바꾸지 않는다. 「남은 1원」 만 미확인이다.
- A8: TC-017 은 쓰지 않는다. batch 중간 `--only <시험 파일>` 은 tsc·eslint 를 받는다(인수 시험은 게이트 밖).
- A9: 문구·Key 는 brief 4.1~4.3절 글자 그대로다. `01.bill_month` 는 `fill("2026-11")`, `01.utility_electric`·`01.method_proportional` 은 누르는 버튼이고 선택 여부는 `aria-pressed`(TC-009 원문)로 본다.

## 2. 영향 파일

수정 대상은 Read 로, 신규 대상은 부모 디렉토리 실재와 이름 충돌 없음(Glob)을 확인했다. qmd 색인이 0건이라 `read` 로 찾았다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/e2e/support/app.ts` | 수정 | `K`(13~49줄)를 이번 에픽 이름으로 바꾸고 새 Key 더하기·`preregOffline`(47줄) 삭제. 기준 입력·한도 창·정산 파일·내려받기·요금제 줄 도우미 더하기 | read |
| `apps/web/e2e/acceptance/settlement.spec.ts` | 수정 | 36줄 「90,000원」 글자 찾기와 78줄 「계산 전」 글자 찾기를 `01.total_amount` 로 | read |
| `apps/web/e2e/acceptance/pricing.spec.ts` | 수정 | 129~131줄 `K.preregOffline` 과 옛 문구를 `K.preregSaveError` 와 새 문구로 | read |
| `apps/web/test/acceptance/support/i2-base.ts` | 신규 | `BASE_INPUT`·`BASE_EXPECTED`·`BASE_NOTICE_LINES`·`REFERENCE_NOTE_TEXT`·`attempt`·`attemptAsync` | read |
| `apps/web/test/acceptance/i2-settlement-file.test.ts` | 신규 | TC-010. TASK-1 몫 | read |
| `apps/web/test/acceptance/i2-notice.test.ts` | 신규 | TC-002. TASK-2 몫 | read |
| `apps/web/test/acceptance/i2-pricing.test.ts` | 신규 | TC-007(에뮬레이터). TASK-2 몫 | read |
| `apps/web/e2e/acceptance/i2-settlement.spec.ts` | 신규 | TC-005·009·011·012·016. TASK-1 몫 | read |
| `apps/web/e2e/acceptance/i2-notice.spec.ts` | 신규 | TC-001·003·004·013. TASK-2 몫 | read |
| `apps/web/e2e/acceptance/i2-pricing.spec.ts` | 신규 | TC-006·008·014·015(에뮬레이터). TASK-2 몫 | read |

**읽고 바꾸지 않기로 한 파일**: `e2e/acceptance/notice.spec.ts`·`settlement-events.spec.ts`(`K` 속성 이름이 그대로라 새 `K` 를 그대로 받는다), `test/acceptance/` 의 1차 시험 다섯과 `support/emulator.ts`, `e2e/support/emulator.ts`·`e2e/global-setup.ts`.

**손대지 말 것**
- `apps/web/lib/**`·`app/**`·`components/**`·`package.json`·`vitest.config.ts`·`playwright.config.ts`·`.github/`: QA 쓰기 범위 밖(V7).
- 1차 도우미(`enterTc001`·`openNoticeWithTc001`·`trackAnalytics`·`eventParams`·`denyClipboardWrite`·`daysAgoIso` 등)의 이름·동작과 `K` 의 속성 이름(값만 바꾼다).
- 1차 vitest 인수 시험 TC-002·003·005·014(green 유지).

## 3. Commit 로드맵

제안 batch 셋을 아홉으로 나눴다(파일 5개·200줄 상한, 줄 수는 추정). 1 은 「기존 시험을 고치는」, 2 는 「새 도우미를 더하는」 책임이다. 3~5 는 TASK-1 몫, 6~9 는 TASK-2 몫(task 2절의 파일 구분). 한 spec 파일에 TC 를 나눠 얹는 batch 는 앞 batch 가 파일과 머리(import·`beforeEach`)를 만들고 뒤 batch 가 TC 를 덧붙인다.

검증 칸 명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2` 이고 칸에는 붙일 `--only` 대상만 적는다. 이 게이트는 단위 시험·tsc·eslint·build 만 돌고 인수 시험은 빠진다. 인수 시험의 실제 red(V2·V3·V6)는 batch 9 뒤 메인 세션이 에뮬레이터 명령으로 따로 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 1차 시험을 이번 에픽 Key 이름과 새 기대값으로 옮긴다 | `apps/web/e2e/support/app.ts`(`K` 블록만), `apps/web/e2e/acceptance/settlement.spec.ts`, `apps/web/e2e/acceptance/pricing.spec.ts` | 위 명령 `--only apps/web/e2e/support/app.ts`. 끝에 V5 의 `git grep` 이 비어야 한다. 결함 종류 다섯 판정을 새로 쓰지 않는다 |
| 2 | 기준 입력·정산 파일 픽스처·화면 도우미를 더한다 | `apps/web/e2e/support/app.ts`(도우미 추가), `apps/web/test/acceptance/support/i2-base.ts` | `--only apps/web/e2e/support/app.ts`. 도우미는 단언하지 않아 시험 파일이 없다 |
| 3 | TASK-1 몫: 정산 파일 함수 시험(TC-010)과 한도 창 시험(TC-005) | `apps/web/test/acceptance/i2-settlement-file.test.ts`, `apps/web/e2e/acceptance/i2-settlement.spec.ts` | `--only` 로 두 파일 |
| 4 | TASK-1 몫: 내보내기·불러오기 왕복(TC-009)과 잘못된 파일(TC-011) | `apps/web/e2e/acceptance/i2-settlement.spec.ts` | `--only apps/web/e2e/acceptance/i2-settlement.spec.ts` |
| 5 | TASK-1 몫: calc_start·cycle_return 이벤트(TC-012·016) | `apps/web/e2e/acceptance/i2-settlement.spec.ts` | 같음 |
| 6 | TASK-2 몫: 본문 틀 시험(TC-002), 문자 복사 성공(TC-001)·실패(TC-004) | `apps/web/test/acceptance/i2-notice.test.ts`, `apps/web/e2e/acceptance/i2-notice.spec.ts` | `--only` 로 두 파일 |
| 7 | TASK-2 몫: PDF 인쇄(TC-003)와 notice_generate(TC-013) | `apps/web/e2e/acceptance/i2-notice.spec.ts` | `--only apps/web/e2e/acceptance/i2-notice.spec.ts` |
| 8 | TASK-2 몫: 이메일·요금제 함수(TC-007)와 월 구독 사전 등록(TC-006) | `apps/web/test/acceptance/i2-pricing.test.ts`, `apps/web/e2e/acceptance/i2-pricing.spec.ts` | `--only` 로 두 파일 |
| 9 | TASK-2 몫: 연결 끊김(TC-008)과 한도 창·사전 등록 이벤트(TC-014·015) | `apps/web/e2e/acceptance/i2-pricing.spec.ts` | `--only apps/web/e2e/acceptance/i2-pricing.spec.ts`, 마지막에 `--only` 없이 한 번(V1) |

### 3.1 batch 1 — 1차 시험을 고칠 줄

`apps/web/e2e/support/app.ts` 13~49줄 `export const K = { ... } as const;`
- 값만 바꾼다: `uxKeys.multiUnitUtilitySplitter01X` → `uxKeys.multiUnitUtilitySplitterI201X`, `...Splitter02X` → `...SplitterI202X`, `...Splitter03X` → `...SplitterI203X`. 속성 이름 서른다섯(`nextMonth`·`billTotal`·`unitRow`·`noticeCard`·`preregEmail` 등)은 그대로다.
- 47줄 `preregOffline` 삭제. 새 Key 열셋 추가(열둘은 task 2절 목록, `planYearly` 는 이 문서가 더한다):

| `K` 속성 | `uxKeys` 이름 |
|---|---|
| `fileExport`·`fileImport`·`importDone`·`importError`·`totalAmount` | `multiUnitUtilitySplitterI201FileExport`·`…I201FileImport`·`…I201ImportDone`·`…I201ImportError`·`…I201TotalAmount` |
| `billMonth`·`utilityElectric`·`unitName` | `…I201BillMonth`·`…I201UtilityElectric`·`…I201UnitName` |
| `copyFallback` | `…I202CopyFallback` |
| `planSelected`·`planMonthly`·`planYearly` | `…I203PlanSelected`·`…I203PlanMonthly`·`…I203PlanYearly` |
| `preregSaveError` | `…I203PreregSaveError` |

(`…` 는 `multiUnitUtilitySplitter` 로 읽는다. 코드에는 줄여 쓰지 않고 풀어 쓴다.) 이 파일에 1차 이름을 주석으로도 남기지 않는다(V5 grep 에 걸린다).

`apps/web/e2e/acceptance/settlement.spec.ts`(1차 TC-001·TC-006)
- 36줄 `await expect(page.getByText("90,000원", { exact: true })).toBeVisible();` → `await expect(byKey(page, K.totalAmount)).toHaveText("90,000원");`
- 78줄 `await expect(page.getByText("계산 전", { exact: true })).toBeVisible();` → `await expect(byKey(page, K.totalAmount)).toHaveText("계산 전");`
- 22줄 화면 제목 `getByText("공과금 정산")` 과 import 는 그대로다.

`apps/web/e2e/acceptance/pricing.spec.ts`(1차 TC-020)
- 129~131줄 `await expect(byKey(page, K.preregOffline)).toHaveText("연결이 없어 신청을 보내지 못했습니다. …")` 를 `await expect(byKey(page, K.preregSaveError)).toHaveText("저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.");` 로. 그 아래 줄은 그대로다. 이 파일은 `K` 말고 1차 Key 이름을 직접 쓰지 않는다.

## 4. 검증 매핑

「사람이 눈으로 확인할 것」 칸은 task V 문구 그대로다. V2·V3·V6 명령은 에뮬레이터(Java 21)가 필요해 `gate_verify.sh` 밖이다. 메인 세션이 batch 9 뒤 돌려 자가검증 기록에 남긴다. V4 도 그 두 리포트로 센다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1-9 | unit | `gate_verify.sh` 의 vitest 단위 실행. `lib/*.test.ts` 가 계속 green(새 시험은 이 실행에 들지 않는다) | V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V1 | 1-9 | static | `tsc --noEmit`(시험 파일 포함)과 `eslint .` | V1 (단위 게이트 보존): `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V2 | 3, 6, 8 | integration | 에뮬레이터 안에서 TC-010·002·007 이 첫 단언의 스텁 값 불일치로 red, 1차 TC-002·003·005·014 green | V2 (red-first, vitest 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-i2-002·007·010 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·에뮬레이터 기동 실패로 지는 테스트가 0 이다. 1차 TC-002·003·005·014 는 green 이다. |
| V3 | 3-9 | integration | 열세 TC 가 도우미의 `toBeVisible` 등 `expect` 실패로 red(클릭 시간 초과 아님) | V3 (red-first, Playwright 층): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i2-settlement.spec.ts e2e/acceptance/i2-notice.spec.ts e2e/acceptance/i2-pricing.spec.ts --reporter=list,json"` 를 돌리면 TC-i2-001·003·004·005·006·008·009·011·012·013·014·015·016 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패로 지는 테스트가 0 이다. |
| V4 | 9 | integration | 두 리포트의 이름 앞머리를 모아 001~016 이 하나씩, 017 없음을 센다 | V4 (TC 덮기): 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i2-001~016 이 하나씩 빠짐없이 있고 i2-017 은 없다. |
| V5 | 1, 9 | static | `git grep -n -E "multiUnitUtilitySplitter0[123]\|preregOffline" -- apps/web/e2e apps/web/test` 결과 0건. batch 1 끝과 batch 9 끝에 | V5 (1차 시험 옮기기, 범위는 시험 디렉토리 둘): `git grep -n -E "multiUnitUtilitySplitter0[123]\|preregOffline" -- apps/web/e2e apps/web/test` 의 결과가 없다(지금은 `e2e/support/app.ts` 의 `K` 와 1차 `pricing.spec.ts` 가 걸린다). |
| V6 | 9 | integration | V2·V3 을 다시 돌려 TC 별 결과가 같고 추적 안 된 파일이 없다. 문서를 시험마다 비우고 컨텍스트가 새 것이라 순서에 기대지 않는다 | V6 (되풀이): V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V7 | 9 | static | `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 의 경로가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래뿐 | V7: `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다). |

### 4.1 batch 2 — 도우미와 픽스처(단언하지 않는다)

`apps/web/test/acceptance/support/i2-base.ts`(신규)
- `BASE_INPUT: SettlementInput`(`import type` 은 `../../../lib/split`): `month "2026-11"`, `utility "electric"`, `billTotal 90000`, `billUsage null`, `method "proportional"`, `units` 셋 `{ name: "101호"·"102호"·"201호", prev: 1000, curr: 1100·1150·1200 }`.
- `REFERENCE_NOTE_TEXT = "사설 계량기 눈금으로 나눈 참고 금액입니다."`(`lib/notice` 를 import 하지 않는다. 시험이 구현 상수에 기대지 않게).
- `BASE_EXPECTED`: 호실별 `{ name, curr, usage, ratio, amount }` 셋(101호 1100·100·"22.2%"·"20,000원", 102호 1150·150·"33.3%"·"30,000원", 201호 1200·200·"44.4%"·"40,000원"), `usageSum 450`, `total "90,000원"`.
- `BASE_NOTICE_LINES: string[][]`: 호실마다 아홉 줄 — 「<name> 전기 요금 안내」「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 <curr>」「사용량 <usage>」「배분 비율 <ratio>(호실 사용량 합 450 기준)」「배분 방식 사용량 비례」「부담액 <amount>」 `REFERENCE_NOTE_TEXT`(TC-002 원문 순서).
- `attempt<T>(fn: () => T): T | { threw: string }` 와 `attemptAsync`: `try/catch` 로 예외를 `{ threw: String(error) }` 값으로 바꾼다.

`apps/web/e2e/support/app.ts`(batch 1 뒤 추가). import: `type Download`(`@playwright/test`), `readFile`(`node:fs/promises`), `BASE_INPUT`·`BASE_EXPECTED`(`../../test/acceptance/support/i2-base`).
- `enterBaseInput(page)`: `ensureUnitRows(page, 3)` → `fillVisible(billMonth, "2026-11")` → `clickVisible(utilityElectric)` → `fillVisible(billTotal, "90000")` → `clickVisible(methodProportional)` → 호실 줄마다 `unitName`·`unitPrev`, 마지막에 `unitCurr`(`BASE_INPUT` 값 `String(...)`). 1차 `enterTc001` 은 그대로 둔다.
- `openNoticeWithBase(page)`: `goto("/")` → `enterBaseInput` → `expect(resultAmount).toHaveCount(3)` → `clickVisible(noticeOpen)` → `expect(page).toHaveURL(/\/notice$/)`.
- `openLimitDialog(page): Promise<Locator>`: `ensureUnitRows(page, 4)` → `clickVisible(unitAdd)` → `limitDialog` 가 보이는지 기대하고 그 로케이터를 돌려준다(1차 `pricing.spec.ts` 의 지역 함수는 둔다).
- `interface FilePayload { name: string; mimeType: string; buffer: Buffer }`, `baseSettlementFile()`(이름 `공과금정산-2026-11.json`, `{ format: "hosil-utility-split/settlement", version: 1, exportedAt: "2026-11-17T00:00:00.000Z", settlement: BASE_INPUT }` 를 `JSON.stringify(..., null, 2)`. `lib/settlement-file` 상수를 import 하지 않고 글자 그대로 쓴다), `fileWithoutUnits()`(표지·판은 맞고 `settlement` 에서 `units` 를 뺀 것), `memoTextFile()`(`memo.txt`, `text/plain`, 내용 「101호 1100」). `serializeSettlement` 를 부르지 않는다(task 2절 작성 규칙).
- `importSettlementFile(page, file)`: `const fileImport = byKey(page, K.fileImport); await expect(fileImport).toBeVisible();` 뒤 `const [chooser] = await Promise.all([page.waitForEvent("filechooser"), fileImport.click()]); await chooser.setFiles(file);`. 보이는지 먼저 기대하는 까닭은 요소가 없을 때 버려진 `waitForEvent` 약속이 남지 않게 하려는 것이다.
- `readDownloadText(download: Download): Promise<string>`: `download.path()` 가 `null` 이면 `Error`, 아니면 `readFile(path, "utf8")`.
- `selectedPlanRow(page, priceKey): Locator`: `page.locator('[aria-current="true"]').filter({ has: byKey(page, K.planSelected) }).filter({ has: byKey(page, priceKey) })`.

### 4.2 TC 별 작성 명세

공통: 테스트 이름은 `TC-multi-unit-utility-splitter-i2-0NN ` 뒤에 `context/TASK-0d.md` 2절 TC 제목 문장 그대로다. `beforeEach`·`afterEach` 는 준비만 한다. 문자열은 `toHaveText`(전체 일치)로 견주고 부분 일치는 줄 목록 `toContain`·`toContainText` 로만 한다. red 이유는 A3 이다.

#### `test/acceptance/i2-settlement-file.test.ts` — TC-010 (batch 3)

import `parseSettlementFile`·`serializeSettlement`·`settlementFileName`·`isEmptyInput`·`readSettlementFile`(`../../lib/settlement-file`)·`BASE_INPUT`·vitest. 환경은 기본 node(`File` 전역). 한 `test` 안에서 이 순서로:
1. `expect(parseSettlementFile(serializeSettlement(BASE_INPUT, new Date("2026-11-17T00:00:00Z")))).toEqual({ ok: true, input: BASE_INPUT })`.
2. `JSON.stringify({ format: "hosil-utility-split/settlement", version: 1, exportedAt: "2026-11-17T00:00:00.000Z", extra: "x", settlement: { ...BASE_INPUT, memo: "m" } })` 를 파싱하면 `toEqual({ ok: true, input: BASE_INPUT })` 이고 `input` 에 `memo` 가 없다(`not.toHaveProperty("input.memo")`).
3. `settlementFileName(BASE_INPUT)` `"공과금정산-2026-11.json"`, `{ ...BASE_INPUT, month: "2026-13" }` 는 `"공과금정산.json"`.
4. `isEmptyInput`: 빈 입력(`billTotal`·`billUsage` null, 호실 `{ name: "", prev: null, curr: null }`) true, `BASE_INPUT` false.
5. `"101호 1100"` → `{ ok: false, reason: "not_json" }`, 표지·판 맞고 `settlement` 에 `units` 없음 → `invalid_settlement`, `'{"units": []}'` → `wrong_format`(`toEqual`).
6. 호실 5개·`method: "other"`·`prev: -1` 파일 셋은 각각 `.ok` 가 `false`.
7. `await readSettlementFile(new File([new Uint8Array(65_537)], "big.json", { type: "application/json" }))` `toEqual({ ok: false, reason: "too_large" })`.

#### `e2e/acceptance/i2-settlement.spec.ts` — TC-005·009·011·012·016 (batch 3·4·5)

머리: `let tracker; test.beforeEach(async ({ context }) => { tracker = await trackAnalytics(context); });`. 파일 지역 `expectBaseValues(page)`: 호실 이름 셋·지난달 1000×3·이번 달 1100·1150·1200 `toHaveValue`, `resultAmount` `toHaveText(["20,000원","30,000원","40,000원"])`, `totalAmount` `toHaveText("90,000원")`. TC 본문에서만 부른다.

**TC-005** (batch 3) 1차 TC-010 의 새 Key 판.
1. `goto("/")`, `ensureUnitRows(page, 4)`, `clickVisible(unitAdd)`. `dialog = page.getByRole("dialog").and(byKey(page, K.limitDialog))` 가 보이고 `toContainText("5번째 호실부터는 구독으로 계산합니다")`, `unitRow` `toHaveCount(4)`.
2. `limitPriceMonthly` `"월 4,900원"`, `limitPriceYearly` `"연 39,000원"`, `limitStartMonthly` `"월 구독 시작"`, `limitStartYearly` `"연 구독 시작"`(`toHaveText`).
3. `limitClose` 클릭 → dialog hidden, 호실 줄 4개, `unitAdd` `toBeFocused()`. 다시 `unitAdd` → dialog 보임 → `keyboard.press("Escape")` → hidden, 호실 줄 4개.

**TC-009** (batch 4, 파라미터 `{ page, browser }`)
1. `goto("/")`, `enterBaseInput`, `resultAmount` 3개, `fileExport` `toBeEnabled()`. `const [download] = await Promise.all([page.waitForEvent("download"), byKey(page, K.fileExport).click()])`, `download.suggestedFilename()` `"공과금정산-2026-11.json"`.
2. `text = await readDownloadText(download)`, `file = JSON.parse(text)`(`parseSettlementFile` 이 아니라 `JSON.parse`). `file.format` `"hosil-utility-split/settlement"`, `file.version` 1, `file.settlement` `toMatchObject(BASE_INPUT)`, `text` 에 `"amount"`·`"ratioPct"` 없음(`not.toContain`).
3. `fresh = await browser.newContext(); freshPage = await fresh.newPage(); goto("/")`. `nextMonth` `toHaveCount(0)`, `fileExport` `toBeDisabled()`.
4. `importSettlementFile(freshPage, { name: "공과금정산-2026-11.json", mimeType: "application/json", buffer: Buffer.from(text) })`(내려받은 그 파일). `utilityElectric`·`methodProportional` `aria-pressed="true"`, `billTotal` `toHaveValue("90,000")`, `expectBaseValues`, `importDone` `toHaveText("정산 파일을 불러왔습니다.")` 와 `role="status"`, `expect.poll(() => freshPage.evaluate((key) => localStorage.getItem(key), SETTLEMENT_STORAGE_KEY)).not.toBeNull()`(상수는 `lib/storage`, app.ts 가 이미 import). `fresh.close()`.

**TC-011** (batch 4)
1. `goto("/")`, `enterBaseInput`, `resultAmount` 3개, `waitForSavedSettlement(page)`, `before = await page.evaluate(... localStorage.getItem(SETTLEMENT_STORAGE_KEY))` 가 `null` 이 아님.
2. `importSettlementFile(page, memoTextFile())`. `importError` `toHaveText("불러오지 못했습니다. 이 정산기에서 내보낸 정산 파일(.json)을 골라 주세요.")` 와 `role="alert"`. `errorId = await byKey(page, K.importError).getAttribute("id")` 가 참이고 `fileImport` 의 `aria-describedby` 를 공백으로 나눈 목록에 `errorId` 가 있다. `importDone` `toHaveCount(0)`, `expectBaseValues(page)`, 저장소 값 `toBe(before)`.
3. `importSettlementFile(page, fileWithoutUnits())` 뒤 같은 오류 문구·`expectBaseValues`·저장소 `toBe(before)`.

**TC-012** (batch 5)
1. 동의 전: `goto("/")`, `enterBaseInput`, `resultAmount` 3개, `waitForTimeout(EVENT_SETTLE_MS)`, `expect(tracker.entries).toHaveLength(0)`, `tracker.blockedRequests` 길이 0.
2. 거절 뒤: 새 `newTrackedContext(browser)` 에서 `goto("/")`, `clickVisible(consentReject)`, 같은 입력과 같은 두 단언(그 `tracker`), 컨텍스트 닫기.
3. 수락 뒤: `accepted = await newTrackedContext(browser)`, `goto("/")`, `acceptConsent`, `importSettlementFile(accepted.page, baseSettlementFile())`, `importDone` 보임, `waitForTimeout(EVENT_SETTLE_MS)`, `eventParams(accepted.tracker, "calc_start")` 길이 0.
4. 첫·둘째·셋째 `unitCurr` 를 `"1110"`·`"1160"`·`"1210"` 으로 `fillVisible`. `expect.poll(() => eventParams(accepted.tracker, "calc_start")).toEqual([{ utility: "electric", method: "proportional" }])`(통째 비교라 이름·눈금·금액이 params 에 있으면 실패). 다시 `waitForTimeout(EVENT_SETTLE_MS)` 뒤 길이 1.

**TC-016** (batch 5) 지역 `prepareConsented(page, days)`: `goto("/")` → `acceptConsent` → `page.evaluate(([key, value]) => localStorage.setItem(key, value), [FIRST_NOTICE_KEY, daysAgoIso(days)] as const)`.
1. `{ context: ctx, page, tracker: t1 } = await newTrackedContext(browser)`. `prepareConsented(page, 25)`, `importSettlementFile(page, baseSettlementFile())`, `importDone` 보임, `waitForTimeout(EVENT_SETTLE_MS)`, `calc_start`·`cycle_return`(`t1`) 길이 0.
2. 첫 `unitCurr` `"1110"`. `expect.poll(() => eventParams(t1, "cycle_return")).toEqual([{ days_since_first_notice: 25 }])`, `expect.poll(() => eventParams(t1, "calc_start").length).toBe(1)`.
3. `second = await ctx.newPage()`, `goto("/")`, 첫 `unitCurr` `"1120"`, `waitForTimeout(EVENT_SETTLE_MS)`, `eventParams(t1, "cycle_return", second)` 길이 0.
4. `days` 10·45 마다 새 `newTrackedContext(browser)` 에서 `prepareConsented`, 파일 불러오기, 첫 `unitCurr` `"1110"`, `waitForTimeout(EVENT_SETTLE_MS)` 뒤 그 `tracker` 의 `cycle_return` 길이 0, 컨텍스트 닫기.

#### `test/acceptance/i2-notice.test.ts` — TC-002 (batch 6)

import `buildNoticeText`(`../../lib/notice`), `splitBill`(`../../lib/split`, 1차에서 구현이 끝난 green 함수), `BASE_INPUT`·`BASE_NOTICE_LINES`·`attempt`.
1. `outcome = splitBill(BASE_INPUT)`, `expect(outcome.ok).toBe(true)`, `if (!outcome.ok) return;`(타입 좁히기).
2. `first = attempt(() => buildNoticeText(BASE_INPUT, outcome.result, 0))`, `lines = typeof first === "string" ? first.split("\n") : []`. `expect(lines).toEqual(BASE_NOTICE_LINES[0])`(아홉 줄 순서 그대로, 마지막 줄이 참고 문장).
3. `text = typeof first === "string" ? first : ""` 에 「공용분」·「원 단위 아래를 버려」·「2026년 11월」 `not.toContain` 셋.
4. `unitIndex` 2 의 줄 목록 `toEqual(BASE_NOTICE_LINES[2])`(첫 줄 「201호 전기 요금 안내」, 「부담액 40,000원」 포함).

#### `e2e/acceptance/i2-notice.spec.ts` — TC-001·003·004·013 (batch 6·7)

머리: `beforeEach` 에서 `trackAnalytics(context)` 만. 파일 지역 `countPdfPages`(1차 `notice.spec.ts` 60~64줄 그대로, batch 7).

**TC-001** (batch 6)
1. `goto("/")`, `getByText("공과금 정산", { exact: true }).first()` 보임. `enterBaseInput`, `resultAmount` 3개, `clickVisible(noticeOpen)`, URL `/notice`, `noticeCard` `toHaveCount(3)`.
2. `firstCard = noticeCard.first()`, `clickVisible(byKey(firstCard, K.noticeCopy))`. `byKey(firstCard, K.noticeCopied)` `toHaveText("복사했습니다")`.
3. `lines = (await page.evaluate(() => navigator.clipboard.readText())).split(/\r?\n/)` 에 `BASE_NOTICE_LINES[0]` 중 「배분 방식 사용량 비례」 를 뺀 여덟 줄이 모두 있다(`toContain`, TC 원문 여덟 줄과 같다).
4. `byKey(firstCard, K.noticeCopyError)`·`byKey(firstCard, K.copyFallback)` `toHaveCount(0)`.

**TC-004** (batch 6)
1. `await denyClipboardWrite(context)` 뒤 `openNoticeWithBase(page)`(`page` 가 아직 이동 전이라 초기 스크립트가 적용된다).
2. `first = noticeCard.first()`, `clickVisible(byKey(first, K.noticeCopy))`. `noticeCopyError` `toHaveText("복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.")` 와 `role="alert"`.
3. `fallback = byKey(first, K.copyFallback)`: `toHaveJSProperty("readOnly", true)`, `(await fallback.inputValue()).split("\n")` `toEqual(BASE_NOTICE_LINES[0])`, `toBeFocused()`, `fallback.evaluate((el) => { const t = el as HTMLTextAreaElement; return { start: t.selectionStart, end: t.selectionEnd, length: t.value.length }; })` 가 `start` 0 이고 `end` 와 `length` 가 같다.
4. `byKey(page, K.noticeCopied)` 0개, `byKey(page, K.copyFallback)` 1개, `byKey(noticeCard.nth(1), K.copyFallback)` 0개.

**TC-003** (batch 7)
1. `page.addInitScript(() => { const t = window as unknown as { __printCalls: number }; t.__printCalls = 0; window.print = () => { t.__printCalls += 1; }; })` 를 이동 전에. `openNoticeWithBase(page)`.
2. `clickVisible(noticePrint)`, `expect.poll(() => page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls)).toBe(1)`.
3. `page.emulateMedia({ media: "print" })`. `noticeCard` `toHaveCount(3)`, 호실 n(0~2) 카드가 보이고 `toContainText` 로 이름 줄·`정산 월 2026-11`·`지난달 눈금 1000`·`이번 달 눈금 <curr>`·`사용량 <usage>`·`배분 비율 <ratio>`·`부담액 <amount>`·참고 문장(값은 `BASE_EXPECTED[n]`).
4. `noticeBack`·`noticePrint` `toBeHidden()`, `byKey(page, K.noticeCopy).all()` 의 각 요소 `toBeHidden()`, 글 「문자 복사」·「PDF 인쇄」 도 `getByText(..., { exact: true }).all()` 각 요소 `toBeHidden()`(1차 TC-009 104~108줄 방식).
5. `expect(countPdfPages(await page.pdf({ format: "A4" }))).toBe(3)`.

**TC-013** (batch 7, 파라미터 `{ page, browser }`)
1. `goto("/")`, `acceptConsent`, `enterBaseInput`, `resultAmount` 3개, `noticeOpen`, URL `/notice`. `page.evaluate` 로 `window.print` 를 기록 함수로 바꾼다: 불린 순간 `window.dataLayer` 항목(`Array.from(item as ArrayLike<unknown>)`)에 `notice_generate`(`format: "pdf"`) 이벤트가 이미 있었는지를 `window.__printSawPdfEvent` 에 적는다.
2. 첫 카드 `noticeCopy` 클릭. `expect.poll(() => eventParams(tracker, "notice_generate")).toEqual([{ format: "sms", units: 3 }])`, `expect.poll(() => page.evaluate((key) => localStorage.getItem(key), FIRST_NOTICE_KEY)).not.toBeNull()`.
3. `clickVisible(noticePrint)`. `expect.poll(() => eventParams(tracker, "notice_generate")).toEqual([{ format: "sms", units: 3 }, { format: "pdf", units: 3 }])`, `expect.poll(() => page.evaluate(() => (window as unknown as { __printSawPdfEvent?: boolean }).__printSawPdfEvent)).toBe(true)`.
4. `denied = await newTrackedContext(browser)`, `denyClipboardWrite(denied.context)`, `goto("/")`, `acceptConsent`, `enterBaseInput`, `noticeOpen`, 첫 카드 `noticeCopy` 클릭, `noticeCopyError` 보임, `waitForTimeout(EVENT_SETTLE_MS)`, `eventParams(denied.tracker, "notice_generate")` 길이 0, 컨텍스트 닫기.

#### `test/acceptance/i2-pricing.test.ts` — TC-007 (batch 8)

import `isValidEmail`·`submitPreregistration`(`../../lib/preregister`), `parsePlan`·`pricingHref`(`../../lib/plan`), `./support/emulator` 의 `clearEmulatorDocuments`·`emulatorEnabled`·`readEmulatorDocuments`, `attempt`·`attemptAsync`, `vi`. 맨 위 `vi.hoisted`(A4). `beforeEach`: `if (emulatorEnabled()) await clearEmulatorDocuments();`, `afterEach`: `vi.unstubAllGlobals()`. 지역 `registered()`: `readEmulatorDocuments("preregistrations")` 가 문자열이면 그대로(에뮬레이터 없음 사유라 기대와 달라 진다), 배열이면 `{ email: fields.email?.stringValue, plan: "nullValue" in (fields.plan ?? {}) ? null : fields.plan?.stringValue }`.
1. `attempt(() => isValidEmail("abc@"))` `false`, `isValidEmail("owner@example.com")` `true`.
2. `parsePlan("monthly")` `"monthly"`, `"yearly"` `"yearly"`, `parsePlan(null)`·`parsePlan("free")` `null`, `pricingHref("monthly")` `"/pricing?plan=monthly"`.
3. `await attemptAsync(() => submitPreregistration("abc@", "monthly"))` `toEqual({ ok: false, reason: "invalid_email" })`, `await registered()` `toEqual([])`.
4. `vi.stubGlobal("navigator", { onLine: false })` 뒤 `submitPreregistration("owner@example.com", "monthly")` `toEqual({ ok: false, reason: "offline" })`, `registered()` `[]`, 바로 `vi.unstubAllGlobals()`.
5. `submitPreregistration("owner@example.com", null)` `toEqual({ ok: true })`, `registered()` `toEqual([{ email: "owner@example.com", plan: null }])`.

#### `e2e/acceptance/i2-pricing.spec.ts` — TC-006·008·014·015 (batch 8·9)

머리: 1차 `pricing.spec.ts` 1~34줄과 같은 꼴. `test.describe.configure({ mode: "default" })`, `beforeEach` 는 `if (emulatorEnabled()) await clearEmulatorDocuments(); tracker = await trackAnalytics(context);` 뿐. 지역 `registered()` 는 위와 같은 매핑(1차 46~53줄 형태에 `plan` null 처리). 상수 `INVALID_EMAIL_MESSAGE`·`SAVE_ERROR_MESSAGE`(「저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.」)·`DONE_MESSAGE`(「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」).

**TC-006** (batch 8)
1. `goto("/")`, `dialog = await openLimitDialog(page)`, `clickVisible(byKey(dialog, K.limitStartMonthly))`, URL `/\/pricing\?plan=monthly$/`.
2. `planSelected` `toHaveCount(1)` 와 `toHaveText("고른 요금제")`. `row = selectedPlanRow(page, K.planMonthly)` `toHaveCount(1)`, `byKey(row, K.planMonthly)` `toHaveText("월 4,900원")`, `byKey(row, K.planSelected)` 1개. `comingSoon` `toHaveText("구독은 출시 예정입니다. 지금은 결제하지 않습니다.")`, `preregEmail` 보임.
3. `abc@` 제출: `preregError` `toHaveText(INVALID_EMAIL_MESSAGE)`, `preregEmail` `toBeFocused()`, `preregDone` 0개, `registered()` `[]`.
4. `owner@example.com` 제출: `preregDone` `toHaveText(DONE_MESSAGE)`, `expect.poll(registered).toEqual([{ email: "owner@example.com", plan: "monthly" }])`.
5. `goto("/pricing")` 뒤 `comingSoon` 이 보이는지 기대하고 `planSelected` 0개. `goto("/pricing?plan=free")` 도 같게.

**TC-008** (batch 9, `{ page, context }`)
1. `goto("/pricing?plan=monthly")`, `preregEmail` 보임, `context.setOffline(true)`.
2. `owner@example.com` 제출: `preregSaveError` `toHaveText(SAVE_ERROR_MESSAGE)` 와 `role="alert"`, `preregEmail` `toHaveValue("owner@example.com")`, `preregDone` 0개, `registered()` `[]`.
3. `context.setOffline(false)`, 다시 `clickVisible(preregSubmit)`: `preregDone` `toHaveText(DONE_MESSAGE)`, `preregSaveError` 0개, `expect.poll(registered).toEqual([{ email: "owner@example.com", plan: "monthly" }])`.

**TC-014** (batch 9)
1. `goto("/")`, `acceptConsent`, `dialog = await openLimitDialog(page)`. `expect.poll(() => eventParams(tracker, "unit_limit_hit").length).toBe(1)`, `expect.poll(() => eventParams(tracker, "pricing_view")).toEqual([{ source: "dialog" }])`.
2. `clickVisible(byKey(dialog, K.limitStartYearly))`, URL `/\/pricing\?plan=yearly$/`. `expect.poll(() => eventParams(tracker, "subscribe_intent_click")).toEqual([{ plan: "yearly" }])`, `pricing_view` `toEqual([{ source: "dialog" }, { source: "page" }])`.
3. `row = selectedPlanRow(page, K.planYearly)` 1개, `byKey(row, K.planYearly)` `toHaveText("연 39,000원")`, `byKey(row, K.planSelected)` 1개.

**TC-015** (batch 9, `{ page, context, browser }`)
1. `goto("/")`, `acceptConsent`, `goto("/pricing")`. `expect.poll(() => eventParams(tracker, "pricing_view", page)).toEqual([{ source: "page" }])`.
2. `abc@` 제출 → `preregError` `toHaveText(INVALID_EMAIL_MESSAGE)`. `setOffline(true)`, `owner@example.com` 제출 → `preregSaveError` 보임. `waitForTimeout(EVENT_SETTLE_MS)`, `eventParams(tracker, "preregister_submit")` 길이 0.
3. `setOffline(false)`, 이메일을 다시 채워 제출 → `preregDone` 보임. `expect.poll(() => eventParams(tracker, "preregister_submit")).toEqual([{ plan: "none" }])`, `JSON.stringify(tracker.entries.map((item) => item.entry))` 에 `"owner@example"` 없음(`not.toContain`).
4. `fresh = await newTrackedContext(browser)`, `goto("/")`, `acceptConsent`, `goto("/pricing?plan=monthly")`, `owner2@example.com` 제출, `preregDone` 보임. `expect.poll(() => eventParams(fresh.tracker, "preregister_submit")).toEqual([{ plan: "monthly" }])`. 컨텍스트 닫기.

## 5. 리스크·트레이드오프

- 리스크: 시험 파일이 `tsc --noEmit` 에 든다. Next 인수 빌드(`build:acceptance`, Playwright `webServer`)가 같은 타입 검사를 하면 시험 파일 오류 하나가 V3 전체를 「webServer 기동 실패」 로 만든다. 대응: batch 마다 `--only` 로 tsc·eslint 를 받고 안 쓰는 import 를 남기지 않는다. `K` 속성·`uxKeys` 이름 오타는 tsc 가 잡는다.
- 리스크: 에뮬레이터 없이 V2·V3 을 돌리면 TC-006·007·008·015 의 「문서 0개」 기대가 `NO_EMULATOR` 사유 문자열과 비교되어 진다(의도된 assertion 실패지만 에뮬레이터가 켜진 red 와 구분이 안 된다). 대응: 메인 세션이 두 명령을 `emulators:exec` 안에서만 돌고 V6 가 같은 TC 별 결과를 요구한다.
- 리스크: TC-016 의 `days_since_first_notice` 25 는 `daysAgoIso(25)` 와 실행 시각 차의 내림이라 시험 사이 지연이 하루를 넘지 않으면 25 다(1차 TC-017 과 같다). V7 은 impl 문서(`.planning/…`)가 에픽 브랜치에 먼저 합쳐져 `epic...HEAD` diff 에 들지 않는다고 본다.
- 리스크: `verify_gate_mapping.py` 가 task V1~V6 줄(`V1 (라벨): …` 꼴)을 V 항목으로 읽지 못해 V7 만 센다. 그래서 이 표가 정상이어도 `GATE_MAPPING=red`(「task 에 없는 V 번호」)가 난다. task 는 시점 박제라 고치지 않고 V1~V7 을 모두 매핑했다. 오케스트레이터가 이 red 를 형식 한계로 읽는다.
- fan-in: 공용 심볼은 `e2e/support/app.ts` 의 `K` 와 도우미다. import 하는 파일은 1차 spec 넷과 새 spec 셋, 합 7개로 5 를 넘는다. 호환성 전략: `K` 속성 이름과 1차 도우미 이름·인자를 바꾸지 않는다. 지워지는 `preregOffline` 의 사용처는 `pricing.spec.ts` 129줄 한 곳이다(Grep 확인). batch 1 에서 같이 고친다. graphify skip 사유: graphify MCP 연결이 닫혀(`CONNECTION_CLOSED`) 호출하지 못했고 변경이 e2e 한정 시험 도우미라 앱 심볼 fan-in 이 아니다. 대신 `Grep "support/app"` 으로 import 파일 넷을 직접 셌다.
- 트레이드오프: 1차 화면 시험(Key·본문 틀)은 TASK-1·2 가 화면을 바꿀 때까지 red 다. 인수 시험이 게이트 밖이라 V1 은 깨지지 않고 TASK-1·2 의 V 가 그 회귀를 본다.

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
| 1 | V1 충족 · static+unit `gate_verify.sh` 전체 실행 GATE_VERIFY_RESULT=green(eslint·tsc·vitest 단위·build, 재조정: `--only apps/web/e2e/support/app.ts` 는 partial_gate 가 .ts 를 맡는 명령이 없어 red 라 `--only` 없이 전체로 돌림). V5 충족 · static Grep `multiUnitUtilitySplitter0[123]\|preregOffline` 를 apps/web/e2e·apps/web/test 에서 0건 | skip: 변경이 e2e 시험 도우미 `K` 의 값 교체뿐이고 앱 심볼 export 는 안 바꿈. `support/app` import 파일 넷을 계획 단계에서 직접 셌고 속성 이름은 그대로라 호환 | 안 돌림: 구현 코드가 아니라 시험 옮기기(기대값·Key 이름 교체)라 되돌려 빨개질 판별 대상이 없다 | 테스트: 고침 — `apps/web/e2e/acceptance/settlement.spec.ts`(1차 TC-001·006 의 하단 합계 「90,000원」·「계산 전」 글자 찾기를 `01.total_amount` 의 `toHaveText` 로), `apps/web/e2e/acceptance/pricing.spec.ts`(1차 TC-020 의 `preregOffline` 과 옛 문구를 `03.prereg_save_error` 와 「저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.」 로) ← V5 — 케이스 0개 추가 / 화면 동작 기대값 3곳 교체. 1차 인수 시험의 Key 이름과 기대 문구를 옮기는 일이고 판정을 새로 쓰지 않는다<br>테스트 이름: 기존 제목 그대로, 제목 0개 변경<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(tsc 가 시험 파일·도우미 포함, eslint 통과). 도우미는 단언하지 않아 화면 동작 게이트는 batch 3 이후 spec 이 맡는다 | skip: 신규 도우미·픽스처 export 만 더함(기존 시그니처 변경 없음) | 안 돌림: 단언이 없는 도우미라 되돌릴 판별자가 없다 | 테스트: 미작성 — 도우미와 픽스처만 더하고 판정을 새로 쓰지 않는다(`attempt`·`attemptAsync` 는 예외를 값으로 바꾸는 시험 보조)<br>테스트 이름: 해당 없음, 제목 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(eslint·tsc 가 새 시험 둘 포함, vitest 단위·build, 재조정: `--only` 는 .ts 를 받지 않아 전체 실행). V2(TC-010 red)·V3(TC-005 red) 는 에뮬레이터가 있어야 돌아 이 batch 에서는 미실행 — 대기: 메인 세션이 batch 9 뒤 `emulators:exec` 로 확인 | skip: 신규 시험 파일만 더하고 export 를 바꾸지 않음 | 안 돌림: 구현 코드를 바꾸지 않는 인수 시험 작성. 대신 스텁 기준 red 경로를 읽어 확인: TC-010 은 `serializeSettlement` 스텁이 빈 글을 줘 첫 `toEqual({ ok: true, ... })` 가 `{ ok: false, reason: "not_json" }` 와 달라 진다. TC-005 는 화면이 1차 Key 라 `openLimitDialog` 안 `ensureUnitRows` 의 `toBeVisible` 기대에서 진다 | 테스트: `apps/web/test/acceptance/i2-settlement-file.test.ts` ← V2 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (정산 파일 함수 왕복·거절 판정 한 시나리오)<br>`apps/web/e2e/acceptance/i2-settlement.spec.ts` ← V3 — 케이스 1개(TC-005) / 화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC 제목 문장 그대로, 앞머리 `TC-multi-unit-utility-splitter-i2-010`·`-005`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(TC 하나에 테스트 하나, 나누면 스텁과 우연히 맞는 조각이 green 이 되어 계획 A3 에 어긋남)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green. V3(TC-009·011 red) 는 에뮬레이터 필요로 미실행 — 대기: 메인 세션이 batch 9 뒤 확인 | skip: 신규 시험 추가뿐, export 변경 없음 | 안 돌림: 인수 시험 작성. 스텁 기준 red 경로: TC-009·011 은 첫 `enterBaseInput` 의 `ensureUnitRows` `toBeVisible` 기대에서 진다(화면이 1차 Key) | 테스트: `apps/web/e2e/acceptance/i2-settlement.spec.ts` ← V3 — 케이스 2개(TC-009·011) / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green. V3(TC-012·016 red) 는 에뮬레이터 필요로 미실행 — 대기: 메인 세션이 batch 9 뒤 확인 | skip: 신규 시험 추가뿐, export 변경 없음 | 안 돌림: 인수 시험 작성. 스텁 기준 red 경로: TC-012 는 동의 전 `enterBaseInput` 의 `ensureUnitRows` 기대에서, TC-016 은 `importSettlementFile` 의 `fileImport` `toBeVisible` 기대에서 진다 | 테스트: `apps/web/e2e/acceptance/i2-settlement.spec.ts` ← V3 — 케이스 2개(TC-012·016) / 판정 순서 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(TC-012·016 은 `serializeSettlement` 를 부르지 않고 `setFiles` 픽스처를 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(eslint·tsc 가 새 시험 둘 포함, vitest 단위·build, 재조정: `--only` 는 .ts 를 받지 않아 전체 실행). V2(TC-002 red)·V3(TC-001·004 red) 는 에뮬레이터가 있어야 돌아 이 batch 에서는 미실행 — 대기: 메인 세션이 batch 9 뒤 `emulators:exec` 로 확인 | skip: 신규 시험 파일만 더하고 export 를 바꾸지 않음 | 안 돌림: 구현 코드를 바꾸지 않는 인수 시험 작성. 스텁 기준 red 경로: TC-002 는 `buildNoticeText` 스텁이 빈 글을 줘 `split("\n")` 이 `[""]` 라 `toEqual(BASE_NOTICE_LINES[0])` 에서 진다. TC-001·004 는 화면이 1차 Key 라 `enterBaseInput`·`openNoticeWithBase` 안 `ensureUnitRows` 의 `toBeVisible` 기대에서 진다 | 테스트: `apps/web/test/acceptance/i2-notice.test.ts` ← V2 — 케이스 1개(TC-002) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (본문 틀 줄 순서·부재 문구 판정, 계획이 정한 분류는 화면 동작 판정)<br>`apps/web/e2e/acceptance/i2-notice.spec.ts` ← V3 — 케이스 2개(TC-001·004) / 화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(TC 제목 문장 그대로, 앞머리 `TC-multi-unit-utility-splitter-i2-002`·`-001`·`-004`)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(TC 하나에 테스트 하나, 나누면 스텁과 우연히 맞는 조각이 green 이 되어 계획 A3 에 어긋남)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green. V3(TC-003·013 red) 는 에뮬레이터 필요로 미실행 — 대기: 메인 세션이 batch 9 뒤 확인 | skip: 신규 시험 추가뿐, export 변경 없음 | 안 돌림: 인수 시험 작성. 스텁 기준 red 경로: TC-003·013 은 첫 `openNoticeWithBase`·`enterBaseInput` 의 `ensureUnitRows` `toBeVisible` 기대에서 진다(화면이 1차 Key). 시험 안 `window.print` 교체는 `page.addInitScript`·`page.evaluate` 라 예외를 던지지 않는다 | 테스트: `apps/web/e2e/acceptance/i2-notice.spec.ts` ← V3 — 케이스 2개(TC-003·013) / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응.<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(eslint·tsc 가 새 시험 둘 포함). V2(TC-007 red)·V3(TC-006 red) 는 에뮬레이터 필요로 미실행 — 대기: 메인 세션이 batch 9 뒤 확인 | skip: 신규 시험 파일만 더하고 export 를 바꾸지 않음 | 안 돌림: 인수 시험 작성. 스텁 기준 red 경로: TC-007 은 `isValidEmail` 스텁이 false 만 줘 두 번째 `expect(isValidEmail("owner@example.com")).toBe(true)` 에서 진다(첫 줄 `abc@` false 는 우연히 맞아 통과). TC-006 은 `openLimitDialog` 안 `ensureUnitRows` 의 `toBeVisible` 기대에서 진다 | 테스트: `apps/web/test/acceptance/i2-pricing.test.ts` ← V2 — 케이스 1개(TC-007) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (이메일 검사 뒤 오프라인·저장 순서, 요금제 null 해석)<br>`apps/web/e2e/acceptance/i2-pricing.spec.ts` ← V3 — 케이스 1개(TC-006) / 화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · static+unit `gate_verify.sh` 전체 GATE_VERIFY_RESULT=green(마지막 `--only` 없는 전체 실행, 이 줄 자체가 그 실행). V3(TC-008·014·015 red)·V2·V4·V6 는 에뮬레이터가 있어야 돌아 미실행 — 대기: 메인 세션이 `emulators:exec` 로 돌려 확인. V5 는 이 batch 에서 `git grep` 미실행(메인이 확인). V7 은 메인이 `git diff --name-only` 로 확인 | skip: 신규 시험 추가뿐, export 변경 없음 | 안 돌림: 인수 시험 작성. 스텁 기준 red 경로: TC-008 은 `/pricing?plan=monthly` 에서 새 Key `prereg_email` 이 없어 `toBeVisible` 기대에서, TC-014 는 `openLimitDialog` 의 `ensureUnitRows` 기대에서, TC-015 는 `pricing_view` 폴이 맞더라도 그다음 `fillVisible(preregEmail)` 의 `toBeVisible` 기대에서 진다(새 Key 가 화면에 없음) | 테스트: `apps/web/e2e/acceptance/i2-pricing.spec.ts` ← V3 — 케이스 3개(TC-008·014·015) / 판정 순서 1·화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(분석 이벤트 판정은 「쓰지 않는 것」 대상이지만 이 task 는 인수 시험이 정본 기대라 계획이 정한 대로 쓴다)<br>주석 문체: 직역·의인화·자리 0건 |

### 메인 세션 인수 시험 확인 (batch 9 뒤, 2026-11-17)

- V2 충족: `emulators:exec` 안 `npx vitest run test/acceptance` 결과 2차 TC-i2-002·007·010 세 테스트가 모두 `AssertionError` 로 졌다(002 `toEqual` 본문 줄, 007 `isValidEmail('owner@example.com')` `toBe(true)`, 010 왕복 `toEqual`). 수집·import·에뮬레이터 기동 오류 0건이다. 1차 split·storage(1차 TC-002·003·005·014) 는 green 이다. 1차 notice·preregister·rules(1차 TC-007·011·013) 는 1차 TASK-2 가 구현되지 않아 이 task 이전부터 red 다.
- V3 충족: `emulators:exec` 안 `npx playwright test e2e/acceptance/i2-*.spec.ts` 결과 13개 모두 `expect(locator).toBeVisible()` 실패로 졌다. JSON 리포트 `test-results/acceptance-e2e.json` 의 오류 메시지 26줄(테스트마다 둘)이 모두 `expect(locator).toBeVisible` 이고 webServer 기동 실패는 없다.
- V4 충족: vitest 리포트 i2 테스트 3개(002·007·010)와 e2e 리포트 13개(001·003·004·005·006·008·009·011·012·013·014·015·016)가 001~016 을 하나씩 덮고 017 은 없다.
- V5 충족: `git grep -n -E "multiUnitUtilitySplitter0[123]|preregOffline" -- apps/web/e2e apps/web/test` 출력 없음.
- V6 충족: V2·V3 을 같은 순서로 다시 돌려 TC 별 결과(실패 위치까지)가 같았고 그 뒤 `git status --short` 에 추적 안 된 파일이 없다(편집 경계 임시 파일은 지웠다).
- V7 충족: `git diff --name-only origin/epic/multi-unit-utility-splitter-i2...HEAD` 는 `apps/web/e2e/`·`apps/web/test/acceptance/` 아래와 이 구현 문서만 보인다. 구현 문서는 QA 역할이 쓰는 이 task 소유 경로다.
- 리뷰 반영(같은 날): 독립 리뷰의 확인필요·제안을 시험에 고쳤다. 테스트: `apps/web/e2e/acceptance/i2-notice.spec.ts`(TC-003 앞 두 카드의 인쇄 매체 `breakAfter` 가 `page` 인지 더함 — 쪽 수와 카드 수를 따로 세면 넘침·몰림을 못 잡는다. `window.print` 호출 수를 `EVENT_SETTLE_MS` 뒤 다시 셈. TC-004 선택 범위를 `expect.poll` 로 기다림), `apps/web/e2e/acceptance/i2-settlement.spec.ts`(TC-009 파일 칸 비교를 기준 입력 다섯 칸으로 좁힘, TC-011 `aria-describedby` 가 가리키는 요소가 `01.import_error` 이거나 감싸는지로 바꿈, TC-016 `calc_start`·`cycle_return` 을 기다린 뒤 다시 셈), `apps/web/e2e/acceptance/i2-pricing.spec.ts`(TC-014 `unit_limit_hit`·`pricing_view` 를 기다린 뒤 다시 셈), `apps/web/test/acceptance/i2-pricing.test.ts`(TC-007 온라인 단계에서 `navigator.onLine` 을 true 로 명시) ← V2·V3 — 케이스 0개 추가 / 판정 순서·화면 동작 단언 보강.
- 한계: 화면 시험 13개가 모두 첫 도우미의 `01.unit_row`·`01.file_import`·`03.prereg_email` 보이기 기대에서 진다. 그 뒤 단언은 TASK-1·2 가 화면을 옮긴 다음에야 실제로 돈다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`(`emulators:exec`, `firestore-debug.log` 무시).
- 3.1 의 줄 번호는 worktree 기준이다. 앞 batch 가 줄을 밀면 문장으로 찾는다.
