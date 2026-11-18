<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0007 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 3개 더하기

## 판정 요약

- 만드는 것: `lib/analytics.ts` 에 달 중간 입구 상수 둘·`MidmonthViewTracker` 인터페이스·함수 셋(스텁)과 `AnalyticsEvent` 확장, `lib/ux-keys.ts` 에 Key 3개, `lib/ux-keys.test.ts` 를 6묶음 110개로 세게 고친다. 화면 동작과 이벤트는 6차 그대로다.
- 지금 판정할 것: task V·ADR 과 다르게 가는 결정 없음. 안 쓰는 스텁 매개변수는 6차 관례대로 `_now?: Date` 로 둔다(`eslint.config.mjs` 의 `argsIgnorePattern: "^_"`). 타입상 ADR 시그니처 `now?: Date` 와 같고 호출자는 이름을 보지 않는다.
- 남은 위험: V4 의 스텁 기본값은 이 task 에서 단위 시험으로 받지 않는다. V5 가 `lib/analytics.test.ts` 편집을 막아 시험 자리가 없고 TASK-0d 인수 시험이 이 스텁 위에 쓴다. V4 는 tsc 와 소스 대조(`git grep`)가 받는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 새 export 의 모양만 만든다. 본문은 context 사본 1절 「스텁 규칙」 기본값만 돌려주고 `track`·`sessionStorage` 를 부르지 않는다. 채우는 쪽은 TASK-1 이다.
- A2: `pricing_view`·`next_month_pricing_view` 의 `source` 에 `"midmonth"` 를 더해도 기존 코드가 깨지지 않는다. 합집합을 넓히는 변경이라 기존 호출은 그대로 들고, 전수 확인은 tsc 가 맡는다(통과).
- A3: 새 파일은 구현 문서 말고 없다. 새 화면·모달이 없어 컨테이너 대안 검토는 해당 없음.
- A4: 바꾼 소스 파일이 셋이고 batch 가 하나라 작은 변경 예외로 impl-plan·impl-worker subagent 없이 메인 세션이 직접 구현했다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | `pricing_view`·`next_month_pricing_view` 의 `source` 에 `"midmonth"`, 합집합 끝에 `midmonth_door_view`·`midmonth_door_click`·`midmonth_preregister_submit` 항목, `HISTORY_CLICK_SESSION_TTL_MS` 옆에 상수 둘, `hasRecentHistoryDoorClick` 뒤에 `MidmonthViewTracker` 와 스텁 함수 셋 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 6차 묶음 뒤 `// UX-i7-01 정산 입력 달 중간 입구 (3)` 묶음, 머리 주석 개수 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | `I7_PREFIX`·`i7Entries`, 전체 110·6묶음 합, 이름 규칙 단언 한 건, 옛 「이번」 묶음을 「6차」 로 이름만 바꾸고 새 「이번 에픽 UX Key」 묶음 4개 `it` | read |

**손대지 말 것**: `uxKeys` 1~6차 이름·값, 6차 묶음 기대값, `lib/analytics.test.ts`, 6차 함수와 `onConsentChange`·`setConsent`·`track`·`canTrack`, `apps/web/app/`·`apps/web/components/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 달 중간 입구 lib 스텁·UX Key 3개 | `apps/web/lib/analytics.ts`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i7` |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 게이트 래퍼의 eslint·tsc 종료 코드 0 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~6차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 1 | unit | `lib/ux-keys.test.ts` 가 110·6묶음과 이번 3개 목록·순서를 본다. 래퍼가 인수 시험·e2e 를 뺀 vitest 를 돌린다 | ADR-0007 7절 CIC-0026 명령이 종료 코드 0 이고 인수 시험·e2e 를 돌리지 않는다. `lib/ux-keys.test.ts` 가 전체 110개와 묶음별 수, 이번 3개 이름 목록·순서, 이름 규칙, 값 중복 없음을 본다. `lib/analytics.test.ts` 기존 기대값은 그대로 green. |
| V3 | 1 | static | 래퍼의 `npm run build` 종료 코드 0 | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1 | static | tsc 와 소스 대조, `git grep -n "midmonth_door_view" -- apps/web/lib/analytics.ts` 가 타입 한 줄 | 새 export 이름·타입이 ADR-0007 6절과 같고 스텁 기본값을 돌려준다. 상수는 ADR 값이다. |
| V5 | 1 | static | `git diff --name-only` 대조 | 바뀐 경로가 `apps/web/lib/analytics.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts` 뿐이다. |

## 5. 리스크·트레이드오프

- 리스크: `AnalyticsEvent` 는 공용 타입이다. 대응: 항목 추가와 `source` 값 하나 확장뿐이라 기존 호출과 호환되고 tsc 가 전수 확인한다. graphify 는 MCP 연결 끊김(CONNECTION_CLOSED)이라 caller 수를 재지 못했다.
- 리스크: 옛 「이번」 묶음 이름을 바꾸며 기대값까지 건드리면 6차 시험이 달라진다. 대응: `describe` 이름 한 줄만 바꿨다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (게이트 래퍼 eslint·tsc 종료 코드 0)<br>V2 충족 · unit apps/web/lib/ux-keys.test.ts (110개·6묶음, 이번 3개 01 3, 목록·순서 `01.midmonth_door`·`01.midmonth_title`·`01.midmonth_desc`, 이름 규칙, 값 중복 없음. 래퍼 vitest(인수 시험·e2e 제외) green, analytics.test.ts 미수정)<br>V3 충족 · static (래퍼 npm run build 종료 코드 0)<br>V4 충족 · static (tsc 통과, `git grep -n midmonth_door_view -- apps/web/lib/analytics.ts` 가 92행 타입 한 줄, 상수 두 값이 ADR 값, `createMidmonthViewTracker` 가 빈 `markVisible`·`onConsentGranted` 와 `sent: false`, `trackMidmonthDoorClick` 빈 본문, `hasRecentMidmonthDoorClick` 본문 `return false`)<br>V5 충족 · static (`git diff --name-only` 가 analytics.ts·ux-keys.test.ts·ux-keys.ts 와 이 구현 문서뿐)<br>래퍼 결과: 마지막 회차 `GATE_VERIFY_RESULT=green` (PR 본문 확인 기록에 sha 를 적는다) | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 기존 export 의 시그니처 변경·삭제·이름 변경 없음. 호환성은 tsc 통과로 확인했다 | `uxKeys` 의 `01.midmonth_title` 값을 `01.midmonth_ttl` 로 임시 바꾸고 `--only apps/web/lib/ux-keys.test.ts` 를 돌려 「값의 화면번호 뒤 이름이 정한 3개 목록과 순서까지 같다」 외 1건이 red(`GATE_PARTIAL_RESULT=red`, 2 failed / 26 passed) 인 것을 확인한 뒤 원복했다 | - 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 4개(새 it 4개. 이 밖에 기존 it 의 기대 개수·합 단언과 이름 규칙 it 의 값 단언 1건을 이번 묶음에 맞췄다) / null 빈값 0·경계값 0·단위 변환 0·판정 순서 0·화면 동작 0 (Key 목록 판정이라 다섯 종류 밖)<br>- 테스트 이름: 새 제목 4개(Key 는 3개다 / 화면별 Key 수는 정산 입력 달 중간 입구 3개다 / 값은 모두 ...i7.화면번호.이름 꼴이다 / 값의 화면번호 뒤 이름이 정한 3개 목록과 순서까지 같다)와 바꾼 제목 3개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 원문 사본: `.planning/epics/multi-unit-utility-splitter-i7/context/TASK-0a.md` 1절(스텁 규칙·Key 3개 표), 2절(ADR-0007 6절 전문).
- `components/midmonth-door.tsx`·`components/subscribe-dialog.tsx` 와 문구 상수는 인수 시험이 import 하지 않아 이 task 에서 만들지 않는다(task N절).
