<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i6/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 6차 인수 시험 TC-i6-001~008 작성

## 판정 요약

- 만드는 것: 6차 인수 시험 8개(vitest 2개, Playwright 6개)와 공용 도우미 `apps/web/e2e/support/app.ts` 의 이번 에픽 Key 묶음 `K6`·세션 표지 키·준비 도우미 7개. 앱 코드·시험 설정·1~5차 시험은 건드리지 않는다.
- 지금 판정할 것: task V·테스트 계획과 다르게 간 결정은 없다. 아래 셋은 테스트 계획 문장을 시험으로 옮기며 고른 꼴이다.
  - TC-001 「101호 카드의 화면 위치(`boundingBox().y`)가 입구가 나타나기 전 값과 같다」 는 문서 기준 위치(`getBoundingClientRect().top + scrollY`)로 견준다. 102호 복사 버튼을 누를 때 Playwright 가 그 버튼을 화면 안으로 스크롤하면 뷰포트 기준 `y` 는 입구와 상관없이 달라지기 때문이다. 본문이 밀렸는지라는 계획의 뜻은 그대로다.
  - TC-001 「창 안 글 전체에 UX-i2-01 3절 한도 창 머리 문구가 없다」 는 그 문구 원문이 brief·context 사본에 없다. 2차 인수 시험 TC-i2-005(`e2e/acceptance/i2-settlement.spec.ts` 66행)가 한도 창에서 보는 머리 문구 「5번째 호실부터는 구독으로 계산합니다」 가 이력 창 안에 없다는 꼴로 쓴다(처음에는 「4호실」 로 썼다가 리뷰 지적으로 바꿨다. 「4호실」 은 한도 머리 문구에 없어 단언이 비어 있었다).
  - TC-008 의 한 번 부를 때 더해지는 노출 묶음은 순서와 상관없이 개수와 항목별 params 로 견준다. 계획은 「하나씩 더한다」 만 정하고 순서를 정하지 않았다.
- 남은 위험: 이 task 는 구현 코드(`lib/**`·`components/**`·`app/**`)를 읽지 않았다(QA 규칙). 단 한도 창 머리 문구를 찾으려고 앱 디렉토리를 Grep 했을 때 결과 줄에 `limit-dialog.tsx` 의 한 줄이 함께 보였다. 그 줄의 문구를 시험에 옮기지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 테스트 계획 1~5절 사본(`context/TASK-0d.md`), ADR-0006 6절 시그니처 사본(`context/TASK-0a.md` 2절), brief 4.1~4.3절 문구·Key 표, 1~5차 시험 도우미다.
- A2: 화면 상수(금액·가격·문구)는 단언 기대값으로만 쓰고 입력으로 넣지 않는다. 입력은 2차 `BASE_INPUT` 을 도우미 `enterBaseInput` 으로 넣는다.
- A3: 세션 표지 키 `muus.history_door_click.v1` 과 5차 표지 키는 구현 상수를 import 하지 않고 원문 글자를 둔다(1~5차 `support/*-base.ts` 와 같은 방식). TC-005 는 구현 상수 값이 원문과 같은지도 단언한다.
- A4: TASK-1 몫 TC(001~006)는 가격 화면 동의 띠에 기대지 않는다. 동의·거절은 `/` 의 띠에서 정하고 같은 탭으로 `/pricing` 에 간다(context 사본 6절).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/i6-history-door.test.ts` | 새로 | TC-005(`trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`) | 테스트 계획 2절 |
| `apps/web/test/acceptance/i6-pricing-consent.test.ts` | 새로 | TC-008(`sendPricingPageView`) | 테스트 계획 2절 |
| `apps/web/e2e/acceptance/i6-history-door.spec.ts` | 새로 | TC-001·002(입구·창·키보드·사전 등록) | 테스트 계획 2절 |
| `apps/web/e2e/acceptance/i6-history-door-events.spec.ts` | 새로 | TC-003·004·006(이벤트·세션 표지·파생 사전 등록) | 테스트 계획 2절 |
| `apps/web/e2e/acceptance/i6-pricing-consent.spec.ts` | 새로 | TC-007(다른 탭 동의 따라잡기) | 테스트 계획 2절 |
| `apps/web/e2e/support/app.ts` | 수정 | `K6`(Key 6개)·`HISTORY_CLICK_SESSION_KEY`·준비 도우미 `computeBaseInput`·`closeAndOpenNextMonth`·`goToNotice`·`copyNoticeCard`·`subscribeDialog`·`activeUxKey`·`readHistoryClickMarker` 를 더한다. 기존 export 는 그대로다 | task 2절 |

**손대지 말 것**: 앱 코드, 1~5차 인수 시험, `vitest.config.ts`·`playwright.config.ts`, `package.json`, CI 정의.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 6차 인수 시험 8개와 도우미 | 2절 여섯 파일 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` 와 task V2·V3·V5·V6 명령 |

- 한 책임: 6차 인수 시험 작성. 시험 파일만 바꾸는 batch 하나라 나누지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static·unit | 게이트 래퍼(eslint·tsc·인수 시험 제외 vitest·build) | 래퍼 끝 줄 `GATE_VERIFY_RESULT=green` |
| V2 | 1 | integration | 에뮬레이터 안 vitest 인수 시험 전체 | TC-i6-005·008 이 `AssertionError` 로 red, 1~5차 23개 green |
| V3 | 1 | integration | 에뮬레이터 안 Playwright i6 세 파일 | TC-i6-001·002·003·004·006·007 이 모두 `expect` 실패로 red |
| V4 | 1 | integration | 두 리포트의 테스트 이름 앞머리 | TC-i6-001~008 이 빠짐없이 있다 |
| V5 | 1 | integration | `--grep-invert TC-multi-unit-utility-splitter-i6` 로 1~5차 Playwright | 실패 0 |
| V6 | 1 | integration | V2·V3 한 번 더 | TC 별 결과가 같고 `git status --short` 에 시험 산출물이 없다 |
| V7 | 1 | static | `git diff --name-only` | `apps/web/test/acceptance/`·`apps/web/e2e/` 아래만 |

## 5. 리스크·트레이드오프

- 리스크: TC-004 의 「동의를 정하지 않은 새 컨텍스트에서 입구를 그리고 누른다」 장면은 동의 띠가 하단 고정 바 위를 덮으면 입구 클릭이 막혀 동작 시간 초과로 질 수 있다. 계획 문장 순서(입구를 누른 뒤 동의)를 그대로 따랐다. 띠와 바가 겹치지 않게 하는 것은 구현(TASK-1) 몫이다.
- 리스크: TC-002 의 Tab 순회는 30번 안에 입구에 닿아야 한다(계획 원문). 정산 입력 화면의 포커스 가능 요소가 30개를 넘으면 구현이 입구 자리를 앞당겨야 한다.
- graphify skip 사유: graphify MCP 연결 끊김(CONNECTION_CLOSED). 시험 파일과 도우미 추가뿐이라 호출 관계 영향은 기존 도우미 export 유지로 충분하다(tsc 통과).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static·unit (래퍼 `GATE_VERIFY_RESULT=green checks=6`)<br>V2 충족 · integration (`emulators:exec … vitest run test/acceptance`: 25개 중 TC-i6-005·008 2개가 `AssertionError` 로 red, 1~5차 23개 green, 수집·import 오류 0)<br>V3 충족 · integration (`emulators:exec … playwright test` i6 세 파일: 6개 모두 `expect(locator)…` 또는 `expect(received)…` 실패로 red, webServer 기동 실패·action timeout 0. 첫 실패 자리: 001 `i6.02.history_door` 개수, 002 `i6.01.history_door` 개수, 003·006 `i6.02.history_door` 보임, 004 `history_door_view` poll, 007 `/pricing` 의 `i2.01.consent_accept` 보임)<br>V4 충족 · integration (`acceptance-vitest.json` 에 005·008, `acceptance-e2e.json` 에 001·002·003·004·006·007)<br>V5 충족 · integration (1~5차 Playwright 55 passed)<br>V6 충족 · integration (V2·V3 두 번째 실행의 TC 별 결과와 실패 자리가 첫 실행과 같다. `git status --short` 에 시험 산출물 없음)<br>V7 충족 · static (바뀐 경로가 `apps/web/e2e/`·`apps/web/test/acceptance/` 아래 여섯 파일뿐) | skip: graphify MCP 연결 끊김. 기존 도우미 export 는 바꾸지 않았다 | 해당 없음: 이 task 의 시험은 스텁 위에서 red 가 목표라 red 자체를 V2·V3 리포트로 확인했다 | - 테스트: apps/web/test/acceptance/i6-history-door.test.ts ← V2 — TC-i6-005<br>- 테스트: apps/web/test/acceptance/i6-pricing-consent.test.ts ← V2 — TC-i6-008<br>- 테스트: apps/web/e2e/acceptance/i6-history-door.spec.ts ← V3 — TC-i6-001·002<br>- 테스트: apps/web/e2e/acceptance/i6-history-door-events.spec.ts ← V3 — TC-i6-003·004·006<br>- 테스트: apps/web/e2e/acceptance/i6-pricing-consent.spec.ts ← V3 — TC-i6-007<br>- TC 하나에 테스트 하나, 이름 앞머리는 TC ID 긴 꼴 |

### 리뷰 반영(커밋 d6d6f48 뒤)

- 한도 창 머리 문구 부재 단언을 2차 TC-i2-005 가 보는 문구로 바꿨다.
- 포커스 복귀(TC-001·002), 호실 칸 값(TC-001·002), 가격 화면 h1 포커스와 태그 요청 수(TC-007)를 한 번 읽는 단언에서 재시도하는 기대(`toBeFocused`·`toHaveValue`·`expect.poll`)로 바꿨다. 구현이 포커스·값을 effect 에서 늦게 바꿔도 맞으면 통과하게 하려는 것이다.
- TC-001 의 `/notice` 직후 입구 0개 단언을 첫 카드가 보인 뒤로 옮겼고 「`/` 에 돌아가면」 을 `toHaveURL(/\/$/)` 로 좁혔다.
- TC-002 창 안 Tab 순환 단언은 네이티브 `<dialog>` 의 Chromium 동작에 기댄다. 선례가 없어 구현 뒤 첫 green 실행에서 확인할 곳이다.
- 반영 뒤 재실행: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6`. Playwright i6 세 파일을 두 번 돌려 두 번 모두 6개가 같은 자리의 `expect` 실패로 red(001 `i6.02.history_door` 개수, 002 `i6.01.history_door` 개수, 003·006 `i6.02.history_door` 보임, 004 `history_door_view` poll, 007 `/pricing` 의 동의 띠 보임). vitest 두 파일과 1~5차 시험 파일·`app.ts` 는 반영에서 바뀌지 않아 앞 결과(V2·V5)가 그대로다.

## N. Notes

- 작은 변경 예외 밖(파일 여섯)이지만 시험 파일만 쓰는 batch 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 썼다. 리뷰 단계는 건너뛰지 않았다.
