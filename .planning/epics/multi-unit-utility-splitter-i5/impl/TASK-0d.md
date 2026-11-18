<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 5차 인수 시험 TC-i5-001~013 작성

## 판정 요약

- 만드는 것: 5차 인수 시험 13개를 새 시험 파일 다섯에 쓴다(vitest 둘, Playwright 셋). 공용 도우미 `app.ts` 에 `K5` 와 「저장된 정산으로 새 페이지를 열어 다음 달 정산을 시작하는」 준비 도우미, `window.print` 기록 도우미를 더하고 vitest 픽스처 `i5-base.ts` 를 새로 둔다. 앱 코드·시험 설정·`package.json` 은 건드리지 않는다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 1~4차 인수 시험 가운데 `dataLayer` 목록이나 `i2.01.bill_total` 의 `aria-describedby` 를 통째로 견주는 곳이 없어(아래 A3) 1~4차 파일은 건드리지 않는다.
- 남은 위험: TC-i5-012 의 탭 간 동의는 지금 코드에서도 띠가 닫힐 수 있다. red 여야 하는 근거는 같은 TC 의 포커스·`moveout_view` 따라잡기 단언이다. green 으로 나오면 task Notes 대로 멈춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: TC 원문은 `context/TASK-0d.md` 2절이 정본이다. 화면 문구는 brief 4.1절 3절 문구 표 그대로(「지난달 총액 90,000원」·「고지서 총액을 넣으면 호실 금액이 나옵니다.」)다.
- A2: 시험은 구현 코드를 읽지 않고 ADR-0005 6절 시그니처(`context/TASK-0a.md` 2절)와 TASK-0a 스텁의 export 이름만 쓴다. 저장소 키 글자(`muus.prev_total.v1` 등)는 lib 상수를 가져오지 않고 시험이 글자로 둔다(오라클과 구현이 같은 값을 보고 함께 틀리지 않게).
- A3: 회귀 고치기(task 2절)는 대상이 없다. 1~4차 spec 의 이벤트 단언은 모두 `eventParams(tracker, name)` 이름별 비교이고 `aria-describedby` 는 `describedByIds(...)).toContain(...)` 꼴이다(`i4-settlement-month.spec.ts`, `i2-notice.spec.ts`, `settlement-events.spec.ts` 를 읽어 확인).
- A4: 다음 달 시작 전 「정산 기준 입력」 은 2차 `BASE_INPUT`(정산 월 2026-11·전기·90000·호실 101·102·201·1000→1100/1150/1200·사용량 비례)과 같다. 화면 입력은 2차 도우미 `enterBaseInput` 을 쓴다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/i5-base.ts` | 신규 | 정산 기준 입력·대기 입력 `SettlementInput` 픽스처, 문구 상수, 저장소 키 글자 | read |
| `apps/web/test/acceptance/i5-next-month.test.ts` | 신규 | TC-002·004·007·011(vitest, jsdom) | read |
| `apps/web/test/acceptance/i5-consent-tab.test.ts` | 신규 | TC-013(vitest, jsdom) | read |
| `apps/web/e2e/support/app.ts` | 수정(추가만) | `K5`, `saveBaseSettlement`·`openNextMonth`, `recordPrint`·`readPrintRecord` | read |
| `apps/web/e2e/acceptance/i5-next-month.spec.ts` | 신규 | TC-001·003·005 | read |
| `apps/web/e2e/acceptance/i5-next-month-events.spec.ts` | 신규 | TC-006·008·009·010 | read |
| `apps/web/e2e/acceptance/i5-consent-tab.spec.ts` | 신규 | TC-012 | read |

**손대지 말 것**: `app.ts` 의 기존 export(`K`·`K3`·`K4`·도우미), 1~4차 시험 파일, `vitest.config.ts`·`playwright.config.ts`, `apps/web/lib/**`·`app/**`·`components/**`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 5차 인수 시험 13개와 도우미 | 2절 표 7개 | 게이트 래퍼 green(단위 게이트·tsc·eslint), V2·V3 red-first 실행, V5 회귀 실행 |

시험 파일만 쓰는 batch 하나라 이 세션이 직접 쓴다(4차 같은 task 와 같은 방식).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 게이트 래퍼(eslint·tsc·단위 vitest·build) | 단위 vitest·`tsc --noEmit`·`eslint .` 가 종료 코드 0 이다. |
| V2 | 1 | integration | 에뮬레이터 안 vitest 인수 시험 리포트에서 TC-002·004·007·011·013 이 assertion 실패 | TC-i5-002·004·007·011·013 테스트가 모두 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·예외로 지는 테스트가 0 이다. 1~4차 vitest 인수 시험은 green 이다. |
| V3 | 1 | integration | 에뮬레이터 안 Playwright 세 파일 리포트에서 TC-001·003·005·006·008·009·012 가 expect 실패, TC-010 green | TC-i5-001·003·005·006·008·009·012 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. TC-i5-010 은 실행되고 green 이다. webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다. |
| V4 | 1 | integration | 두 리포트의 테스트 이름 앞머리 수집 | 두 리포트의 테스트 이름 앞머리를 모으면 TC-multi-unit-utility-splitter-i5-001~013 이 빠짐없이 있다. |
| V5 | 1 | integration | `--grep-invert TC-multi-unit-utility-splitter-i5` Playwright 실행 | 1~4차 Playwright 인수 시험에서 실패가 0 이다. |
| V6 | 1 | integration | V2·V3 두 번째 실행 결과 대조, `git status --short` | V2·V3 을 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V7 | 1 | static | `git diff --name-only` | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다. |

## 5. 리스크·트레이드오프

- 리스크: red 가 action timeout 으로 나는 것. 대응: 누르기·넣기 전에 `clickVisible`·`fillVisible` 로 먼저 `toBeVisible` 을 단언한다. 「없다」 단언은 `toHaveCount(0)` 이나 정한 시간 뒤 값으로 쓴다.
- 리스크: 스텁 단계에서 앞 단언이 지면 뒤 장면(예: TC-010 의 거절·심은 값 장면)이 실행되지 않는다. TC-010 은 green 이어야 해서 모든 장면이 돈다. 나머지 TC 는 첫 실패가 assertion 이면 된다.
- graphify skip 사유: 바꾸는 공용 모듈 `app.ts` 는 추가만 하고 기존 export 를 바꾸지 않는다. 나머지는 새 시험 파일이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`(eslint·tsc·단위 vitest·build 둘)<br>V2 충족 · integration vitest 인수 시험 23건 중 5차 5건(002·004·007·011·013) 모두 `AssertionError` 로 red, 1~4차 18건 green, 수집·import 오류 0<br>V3 충족 · integration Playwright 5차 8건 중 7건(001·003·005·006·008·009·012) expect 실패로 red, TC-010 green, 리포트 최상위 `errors: []`, webServer 정상 기동<br>V4 충족 · 두 리포트 앞머리 합집합이 TC-i5-001~013 열셋<br>V5 충족 · `--grep-invert TC-multi-unit-utility-splitter-i5` 1~4차 Playwright 47건 모두 통과<br>V6 충족 · V2·V3 두 번째 실행에서 TC 별 결과와 실패 줄이 첫 실행과 같다. 그 뒤 `git status --short` 에 이 task 파일만 있다(리포트·`firestore-debug.log` 는 무시 목록)<br>V7 충족 · 바뀐 경로가 `apps/web/test/acceptance/`·`apps/web/e2e/` 와 이 구현 문서뿐 | skip(새 시험 파일과 `app.ts` 추가만) | 해당 없음(시험 작성 task. red-first 를 스텁 위 실행으로 확인) | 테스트: `apps/web/test/acceptance/i5-next-month.test.ts`, `apps/web/test/acceptance/i5-consent-tab.test.ts`, `apps/web/e2e/acceptance/i5-next-month.spec.ts`, `apps/web/e2e/acceptance/i5-next-month-events.spec.ts`, `apps/web/e2e/acceptance/i5-consent-tab.spec.ts`<br>테스트 이름: TC-multi-unit-utility-splitter-i5-001~013 긴 꼴 앞머리, TC 하나에 테스트 하나<br>케이스 판단: TC 원문 장면을 모두 옮겼고 스텁 단계의 첫 실패가 각 TC 의 새 동작 단언(참고 문구 개수·대기 문장 개수·이벤트 params·저장소 값·리스너 호출)에서 난다<br>주석 문체: 한국어 평서문 |

실패 위치(두 실행 같음): TC-001 `i5-next-month.spec.ts:81` 참고 문구 개수, TC-003 `:121` 대기 문장 개수, TC-005 `:172`(리뷰 수정 뒤, 수정 전 `:170`) 참고 문구 글자, TC-006 `i5-next-month-events.spec.ts:134` `next_month_start` params, TC-008 `:194` `next_month_notice_generate`(앞의 `notice_generate` 는 통과), TC-009 `:281` `next_month_pricing_view`(앞의 `pricing_view` 는 통과), TC-012 `i5-consent-tab.spec.ts:84` 탭 A `moveout_view` 개수(띠 닫힘 두 단언은 지금 코드에서 이미 통과 — context 사본 6절 예상대로).

결정 기록: TC-006·008·009 의 「정산 기준 입력을 계산한 뒤 `i2.01.next_month` 를 누른다」 를 처음에 같은 페이지에서 눌렀더니 그 페이지에는 「다음 달 정산 시작」 버튼이 없어 전제 단계에서 졌다. ADR-0005 6절 관측 방법(「정산 기준 입력을 계산한 뒤 새 페이지(같은 context)로 `/` 를 열어 `i2.01.next_month` 를 누른다」)대로 계산 저장을 기다린 뒤 같은 컨텍스트의 새 페이지에서 누르게 고쳤다. TC-009 의 「같은 페이지에서 `/pricing`」 은 그 새 페이지에서 간다.

리뷰 반영: (1) TC-003 마지막 장면(셋째 눈금 1050)은 칸을 떠나야 눈금 오류가 보이므로 1차 TC-006(`settlement.spec.ts`)처럼 `blur()` 뒤에 단언한다. 고치기 전에는 구현이 맞아도 지는 자리였다. (2) TC-005 는 85000 저장을 기다린 뒤 새로 고친다. 수정 뒤 V3 를 다시 돌려 TC 별 결과와 실패 단언이 같음을 확인했다.

검증 제한: 스텁 위 실행은 각 TC 의 첫 실패 단언에서 멈춘다. 그 뒤 장면(TC-001 `aria-describedby` 이후, TC-003 대기 문장 이후, TC-005 월 변경·파일 불러오기, TC-006 거절·동의 전, TC-008 인쇄·표지·복사 거절, TC-009 새 페이지·퇴실 링크·거절, TC-012 포커스·요청 수·탭 C·거절)은 TASK-1·2 구현 위에서 처음 실행된다.

## N. Notes

_N/A_
