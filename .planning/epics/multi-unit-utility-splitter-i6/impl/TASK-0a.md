<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0006 6절 새 lib 시그니처·`sendPricingPageView` 스텁과 이번 에픽 UX Key 상수 6개 더하기

## 판정 요약

- 만드는 것: `lib/analytics.ts` 에 이력 입구 타입·상수 둘·함수 셋(스텁)과 `AnalyticsEvent` 확장, `components/pricing-view.tsx` 에 빈 `sendPricingPageView` 스텁, `lib/ux-keys.ts` 에 Key 6개, `lib/ux-keys.test.ts` 를 5묶음 107개로 세게 고친다. 화면 동작과 이벤트는 5차 그대로다.
- 지금 판정할 것: task V·ADR 과 다르게 가는 결정 없음. 안 쓰는 스텁 매개변수 이름 앞에 `_` 를 붙인다(`eslint.config.mjs` 가 `argsIgnorePattern: "^_"` 로 허용한다). 타입상 ADR 시그니처와 같고 호출자는 이름을 보지 않는다.
- 남은 위험: V4 의 스텁 기본값(`hasRecentHistoryDoorClick` 이 `false`, 나머지는 무동작)은 이 task 에서 단위 시험으로 받지 않는다. V5 가 `lib/analytics.test.ts` 편집을 막아서 시험 자리가 없고, TASK-0d 인수 시험이 이 스텁 위에 쓴다. 이 task 의 V4 는 tsc 와 소스 대조(`git grep`)가 받는다. 또 `verify_gate_mapping.py` 는 task 의 `V1 (static):` 처럼 번호 뒤에 괄호가 붙은 줄을 V 로 읽지 못해(`V_ITEM_RE` 는 `V1:` 꼴만 받는다) task V 를 V4·V5 로만 보고 표의 V1~V3 행을 「task 에 없는 V」 로 red 처리한다. 표는 task 원문의 V1~V5 를 모두 담았고 손으로 대조했다. task 파일은 시점 박제라 고치지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 새 export 의 모양만 만든다. 본문은 context 사본 1절 「스텁 규칙」 기본값만 돌려주고 `track`·`sessionStorage` 를 부르지 않는다. 채우는 쪽은 TASK-1(analytics 본문)과 TASK-2(`sendPricingPageView` 본문).
- A2: `pricing_view`·`next_month_pricing_view` 의 `source` 를 `"history"` 까지 넓혀도 기존 코드가 깨지지 않는다. `lib/analytics.ts` 의 `AnalyticsEvent` 는 이 두 항목에서만 `source` 를 쓰고, `PricingView` 가 `track` 에 넘기는 `viewSource` 는 `"moveout" | "page"` 로 좁은 값이라 합집합에 그대로 든다. `lib/moveout-analytics.ts`·`components/pricing/prereg-form.tsx`·`components/settlement/limit-dialog.tsx` 에는 `AnalyticsEvent` 참조·`switch`·`Extract<` 가 없고, `lib/plan.ts` 의 `PricingSource`(`"moveout"`)는 이벤트 타입과 별개다(단일 파일 Grep 확인). 남은 컴파일 오류는 `tsc` 가 가린다. 나오면 컴파일만 맞춘다.
- A3: 새 파일은 만들지 않는다. 새 컨테이너(화면·모달)도 없어 컨테이너 대안 검토는 해당 없음.
- A4: 이름 규칙·묶음 단언은 기존 파일의 방식 그대로다. 앞머리 상수와 `i6Entries` 를 더하는 일이지 새 검사 방식을 만들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | 아래 4곳을 고친다. (a) 12행 뒤: `export type HistoryPlacement = "after_notice" \| "next_month";`. (b) 20행 `pricing_view` 의 `source` 에 `"history"` 를 더한다(prettier 가 줄을 나누면 다른 항목처럼 객체 꼴로 편다). (c) 74~77행 `next_month_pricing_view` 항목 `source` 에 `"history"` 를 더하고 끝의 `}; // pricing_view 와 같은 값` 의 세미콜론을 `}` 로 바꾼 뒤 새 항목 셋을 잇고 마지막에 `;` 를 둔다. 항목: `history_door_view{placement: HistoryPlacement}`, `history_door_click{placement: HistoryPlacement}`, `history_preregister_submit{plan: "monthly" \| "yearly" \| "none"}`(앞의 두 항목은 `preregister_submit` 과 같은 값이라는 주석을 단다). (d) 83행 `NEXT_MONTH_SESSION_TTL_MS` 뒤: 두 상수 `HISTORY_CLICK_SESSION_KEY = "muus.history_door_click.v1"`, `HISTORY_CLICK_SESSION_TTL_MS = 30 * 60 * 1000`. (e) 262행 `hasNextMonthStarted` 뒤: 스텁 함수 셋(아래). | read |
| `apps/web/components/pricing-view.tsx` | 수정 | 45행 `PricingView` 뒤에 `export function sendPricingPageView(_source: "page" \| "moveout", _now?: Date): void {}` 한 줄 본문을 더한다. 위 주석에 함수 이름을 쓰지 않는다(V4 `git grep` 이 export 선언 한 줄뿐이어야 한다). 22~37행 마운트 효과·import 는 그대로 둔다. | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 221행 `multiUnitUtilitySplitterI501TotalWait` 항목 뒤, `} as const satisfies` 앞에 빈 줄 하나와 `// UX-i6-01 정산 입력 이력 입구 (3)` 묶음, `// UX-i6-02 세입자 안내문 이력 입구 (3)` 묶음을 더한다(키 6개는 context 사본 1절 표 순서). 1행 머리 주석 「이번 에픽 2개」 를 「5차 에픽 2개, 이번 에픽 6개」 로 바꾼다. | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 9행 뒤 `I6_PREFIX`, 14행 뒤 `i6Entries`, 31~38행 전체 합 단언을 107개·5묶음 합으로, 41~66행 이름 규칙 테스트에 i6 두 건 단언 더하기, 217행 `describe` 이름을 「5차 에픽 UX Key」 로 바꾸고(기대값 그대로) 239행 뒤에 「이번 에픽 UX Key」 묶음을 새로 더한다. | read |

**손대지 말 것**: `uxKeys` 1~5차 이름·값, 5차 묶음 기대값, `lib/analytics.test.ts` 기존 기대값, `PricingView` 마운트 효과와 5차 함수(`onConsentChange`·`trackNextMonthStart` 등), `apps/web/app/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`, `components/history-door.tsx`·`components/subscribe-dialog.tsx`(만들지 않는다), `SettlementInput`·`splitBill`·정산 파일 꼴.

### 스텁 본문(analytics.ts 262행 뒤)

```ts
// 이력 입구 노출. 본문은 TASK-1 이 채운다
export function trackHistoryDoorView(_placement: HistoryPlacement): void {}

// 이력 입구 클릭. 본문은 TASK-1 이 채운다
export function trackHistoryDoorClick(
  _placement: HistoryPlacement,
  _now?: Date,
): void {}

// 이력 입구를 최근 30분 안에 눌렀는지. 본문은 TASK-1 이 채운다
export function hasRecentHistoryDoorClick(_now?: Date): boolean {
  return false;
}
```

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이력 입구 lib 스텁·`sendPricingPageView` 스텁·UX Key 6개 | `apps/web/lib/analytics.ts`, `apps/web/components/pricing-view.tsx`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` (eslint·tsc·vitest(인수 시험 제외)·build). 새 테스트 파일 없음, `ux-keys.test.ts` 가 Key 이름·값 목록 판정을 받는다 |

- 한 책임: 6차 인수 시험이 import 할 이름을 컴파일되게 하는 스텁과 Key. 네 파일 모두 스텁·상수 추가라 파일 5개·200줄 상한 안이다. 쪼개지 않는다.
- 실행 순서: ux-keys.ts 와 ux-keys.test.ts 를 먼저, analytics.ts, pricing-view.tsx 순. 컴파일만 맞춘 `lib/*.test.ts` 가 생기면 그 파일도 같은 batch 에 넣는다(편집 경계에 추가). 지금 읽은 범위로는 생길 곳이 없다.

### ux-keys.test.ts 수정 줄 단위

1. 9행 뒤: `const I6_PREFIX = "ux.multi_unit_utility_splitter_i6.";`
2. 14행 뒤: `const i6Entries = entries.filter(([, value]) => value.startsWith(I6_PREFIX));`
3. 31행 테스트 이름을 「Key 는 2차 53개, 3차 38개, 4차 8개, 5차 2개, 이번 6개를 합쳐 107개다」 로, 기대 길이를 107 로 바꾼다.
4. 35~39행 테스트 이름을 「2차·3차·4차·5차·이번 묶음 어디에도 들지 않는 값이 없다」 로 바꾸고 합 식에 `+ i6Entries.length` 를 더한다.
5. 66행 앞(마지막 `expect` 뒤)에 i6 값 두 건(`multiUnitUtilitySplitterI601HistoryDoor` → `ux.multi_unit_utility_splitter_i6.01.history_door`, `multiUnitUtilitySplitterI602HistoryDesc` → `ux.multi_unit_utility_splitter_i6.02.history_desc`)을 단언한다. 이름 규칙의 전수 대조(`name !== deriveName(value)`)가 나머지 4개를 덮는다.
6. 217행 `describe("이번 에픽 UX Key"` 를 `describe("5차 에픽 UX Key"` 로 이름만 바꾼다. 안의 `it` 문구·기대값은 그대로.
7. 239행 뒤 새 `describe("이번 에픽 UX Key", ...)` 를 추가한다. 4개 `it`: Key 는 6개(`i6Entries` 길이), 화면별 수 `[countOf(i6Entries, "01"), countOf(i6Entries, "02")]` 가 `[3, 3]`, 값이 `/^ux\.multi_unit_utility_splitter_i6\.(01|02)\.[a-z][a-z0-9_]*$/` 꼴, 접두를 뗀 이름이 `["01.history_door", "01.history_title", "01.history_desc", "02.history_door", "02.history_title", "02.history_desc"]` 와 순서까지 같다. 값 중복은 기존 `같은 값을 가진 Key 가 없다` 테스트가 107개 전체에서 본다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `cd apps/web && npx eslint .` 와 `npx tsc --noEmit` 종료 코드 0. 안 쓰는 스텁 매개변수는 `_` 접두로 `no-unused-vars` 를 넘긴다. 1~5차 인수 시험 파일도 tsc 에 든다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~5차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 1 | unit | `lib/ux-keys.test.ts`: 전체 107, 2차 53·3차 38·4차 8·5차 2, 이번 6개(01 3·02 3)와 이름 목록·순서, 이름 규칙, 값 중복 없음. 게이트 래퍼가 인수 시험·e2e 를 뺀 vitest 를 돌린다. `lib/analytics.test.ts` 는 고치지 않고 green | ADR-0006 7절 CIC-0022 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 107개, 2차 53개, 3차 38개, 4차 8개, 5차 2개(목록 그대로), 이번 6개(01 3·02 3)와 이번 6개의 이름 목록·순서(`01.history_door`, `01.history_title`, `01.history_desc`, `02.history_door`, `02.history_title`, `02.history_desc`), 이름 규칙, 값 중복 없음을 본다. `lib/analytics.test.ts` 의 기존 기대값은 바뀌지 않고 green 이다. |
| V3 | 1 | static | `cd apps/web && npm run build` 종료 코드 0(게이트 래퍼가 돈다) | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1 | static | 새 export 이름·타입이 context 사본 2절과 같은지 `tsc` 로 본다. 스텁 본문은 소스 대조로 본다: `git grep -n "sendPricingPageView" -- apps/web/components/pricing-view.tsx` 가 export 선언 한 줄, `HISTORY_CLICK_SESSION_KEY`·`HISTORY_CLICK_SESSION_TTL_MS` 값이 ADR 값, `hasRecentHistoryDoorClick` 본문이 `return false` | 새 export 의 이름·타입이 context 사본 2절(ADR-0006 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`trackHistoryDoorView`·`trackHistoryDoorClick`·`sendPricingPageView` → 아무것도 하지 않음, `hasRecentHistoryDoorClick` → `false`). 상수 `HISTORY_CLICK_SESSION_KEY`·`HISTORY_CLICK_SESSION_TTL_MS` 는 ADR 값이다. `git grep -n "sendPricingPageView" -- apps/web/components/pricing-view.tsx` 가 export 선언 한 줄뿐이다(마운트 효과에서 부르지 않는다). |
| V5 | 1 | static | `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 가 네 파일(과 컴파일만 맞춘 `lib/*.test.ts`)뿐인지 대조 | `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 의 경로가 `apps/web/lib/analytics.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts`·`apps/web/components/pricing-view.tsx` 와 컴파일만 맞춘 `apps/web/lib/*.test.ts` 뿐이다(`apps/web/app/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

## 5. 리스크·트레이드오프

- 리스크: `AnalyticsEvent` 는 공용 타입이다. `source` 를 넓히고 항목을 더할 뿐이라 5차 코드는 그대로 컴파일되지만 `track` 호출자가 많다. 대응: 변경이 추가뿐이라(기존 항목 제거·필수 칸 추가 없음) 호환되고, 전수 확인은 `tsc` 가 맡는다. graphify skip 사유: graphify MCP 연결 끊김(CONNECTION_CLOSED)이라 caller 수를 못 쟀다. 대신 이벤트 타입을 쓸 만한 세 파일을 단일 파일 Grep 으로 봐서 소진 처리(`switch`·`never`·`Extract`) 없음을 확인했다.
- 리스크: `sendPricingPageView` 의 export 줄 위 주석에 함수 이름을 쓰면 V4 `git grep` 이 두 줄 이상 나와 실패한다. 대응: 주석에 이름을 쓰지 않는다(예: 「가격 화면 노출 묶음. 본문은 TASK-2 가 채운다」).
- 리스크: `ux-keys.test.ts` 의 `describe` 이름을 바꿀 때 기대값까지 건드리면 5차 시험이 달라진다. 대응: 5차 묶음은 이름 한 줄만 바꾼다. 줄 단위 수정 목록 6번.
- 리스크: `_` 접두 없는 안 쓰는 매개변수는 `eslint` 가 오류로 막는다(`@typescript-eslint/no-unused-vars` 가 `error`). 대응: 스텁 매개변수를 모두 `_` 로 시작한다.
- 리스크: `"use client"` 모듈에서 컴포넌트 외 함수를 export 해도 Next 빌드는 통과한다(함수는 클라이언트 번들에만 든다). TASK-0d 인수 시험이 vitest 에서 import 하므로 서버 전용 코드가 아니다. 문제 시 V3 가 잡는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (게이트 래퍼 eslint·tsc 종료 코드 0)<br>V2 충족 · unit apps/web/lib/ux-keys.test.ts (107개·5묶음, 이번 6개 01 3·02 3, 이름 목록·순서, 이름 규칙, 값 중복 없음. 래퍼 vitest(인수 시험·e2e 제외) green, analytics.test.ts 미수정)<br>V3 충족 · static (래퍼 npm run build 종료 코드 0)<br>V4 충족 · static (tsc 통과, `git grep -n sendPricingPageView -- apps/web/components/pricing-view.tsx` 가 48행 export 선언 한 줄, 상수 두 값이 ADR 값, `hasRecentHistoryDoorClick` 본문 `return false`)<br>V5 충족 · static (`git diff --name-only` 가 pricing-view.tsx·analytics.ts·ux-keys.test.ts·ux-keys.ts 네 파일뿐)<br>래퍼 결과: `GATE_VERIFY_RESULT=green checks=6 sha=77ea4df tree=ea9baeac758363a8d8cc3c03aec2bd1dbc639892 tests=unset` (revert-to-red 원복 뒤 --only 없이 다시 돌린 마지막 회차) | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 변경은 `AnalyticsEvent` 합집합 항목 추가와 `source` 값 하나 확장, 새 export 추가뿐이고 기존 export 의 시그니처 변경·삭제·이름 변경은 없다. 호환성은 tsc 통과로 확인했다 | `uxKeys` 의 `02.history_title` 값을 `02.history_ttl` 로 임시 바꾸고 `--only apps/web/lib/ux-keys.test.ts` 를 돌려 「값의 화면번호 뒤 이름이 정한 6개 목록과 순서까지 같다」 외 1건이 red(`GATE_PARTIAL_RESULT=red`) 인 것을 확인한 뒤 원복했다 | - 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 4개(새 it 4개. 이 밖에 기존 it 의 기대 개수·합 단언과 이름 규칙 it 의 값 단언 2건을 이번 묶음에 맞췄다) / null 빈값 0·경계값 0·단위 변환 0·판정 순서 0·화면 동작 0 (값·이름 목록 판정이라 다섯 종류 밖. task V2 가 요구한 Key 목록 판정)<br>- 테스트 이름: 제목 4개 대조(Key 는 6개다 / 화면별 Key 수는 정산 입력 이력 입구 3개, 세입자 안내문 이력 입구 3개다 / 값은 모두 ...i6.화면번호.이름 꼴이다 / 값의 화면번호 뒤 이름이 정한 6개 목록과 순서까지 같다) 및 바꾼 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2 대응(5차 묶음과 같은 꼴의 이번 에픽 묶음)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 원문 사본: `.planning/epics/multi-unit-utility-splitter-i6/context/TASK-0a.md` 1절(스텁 규칙·Key 6개 표), 2절(ADR-0006 6절 전문).
- `components/history-door.tsx`·`components/subscribe-dialog.tsx` 와 그 문구 상수는 인수 시험이 import 하지 않아 이 task 에서 만들지 않는다(task N절).
