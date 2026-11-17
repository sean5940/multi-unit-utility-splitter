<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: done
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0004, UXDR-0004]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-multi-unit-utility-splitter-i4-TASK-0a-542566233997
---

# TASK-0a: ADR-0004 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 8개 더하기

## 1. 목적

4차 증분의 새 export(달 구간 타입, `isIsoDate`·`prevMonthStart`·`monthSegments`·`moveoutSpan`, `FIXED30_CAP_NOTE`·`segmentBasisLabel`, `MOVEOUT_CALC_MARK_KEY`·`markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams`, `isSettlementMonthMissing`, 새 이벤트 타입)를 타입 기본값을 돌려주는 스텁으로 만들고, 바뀌는 타입(`DaysShare`·`MoveoutResult`·`MoveoutError`·`calcMoveout` 둘째 인자·`moveout_calc_complete` params)을 ADR-0004 6절 꼴로 넓히며, `lib/ux-keys.ts` 에 이번 에픽 Key 8개를 더한다. 인수 시험은 QA 소유 경로라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0004 6절 공개 API 시그니처(lib 부분), UXDR-0004 2절 Key.
- 끝나면: 인수 시험이 import 할 새 export 와 타입 칸이 모두 컴파일되고 스텁 기본값을 돌려주며, `uxKeys` 에 `multiUnitUtilitySplitterI401…`·`multiUnitUtilitySplitterI402MonthError` 가 있다. 화면 동작과 계산 결과는 3차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/moveout.ts`: 새 타입 `MoveoutSpan`·`MoveoutDateField`·`DateTouch`·`DaySegment`, `DaysShare` 에 `span`·`segments`·`capped` 를 더하고 `basisDays` 를 `number | null` 로, `MoveoutResult` 에 `span`·`capped` 를 더하며, `MoveoutError` 합집합에 `date_format`·`moveout_before_start`·`start_too_early` 를 더한다. `calcMoveout(input, opts?)` 로 둘째 인자를 받되 무시하고 3차 계산을 그대로 하며 새 칸만 `span: 'one_month'`·`segments: []`·`capped: false` 로 채운다. 새 함수 넷은 context 사본 1절 스텁 본문이다.
  - `apps/web/lib/moveout-notice.ts`: `FIXED30_CAP_NOTE`(ADR 값)·`segmentBasisLabel` 스텁. `buildMoveoutNotice` 는 바꾸지 않는다.
  - `apps/web/lib/moveout-analytics.ts`: `MOVEOUT_CALC_MARK_KEY`(ADR 값)·`markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams` 스텁.
  - `apps/web/lib/analytics.ts`: `AnalyticsEvent` 의 `moveout_calc_complete` params 에 `span: MoveoutSpan` 을 더하고 새 항목 셋(`moveout_calc_two_month`·`moveout_two_month_notice_copy`·`moveout_calc_pricing_view`)을 더한다(타입만, 보내는 코드 없음).
  - `apps/web/lib/settlement-file.ts`: `isSettlementMonthMissing` 스텁.
  - 컴파일 맞춤 한 줄: `apps/web/components/moveout-calculator.tsx` 의 `moveout_calc_complete` 를 보내는 `track` 호출 params 를 `{ ...moveoutParams(input), span: "one_month" }` 로 바꾼다(필수 칸 `span` 이 생겨서다). 그 파일의 다른 줄과 다른 화면 코드는 고치지 않는다.
  - 옆 단위 시험: 타입이 넓어져 깨지는 `apps/web/lib/*.test.ts` 가 있으면 컴파일만 맞춘다(기대값은 바꾸지 않는다). `apps/web/lib/ux-keys.test.ts` 를 세 묶음(2차 53개, 3차 38개, 이번 8개: 01 7·02 1)과 전체 99개로 세게 고친다.
  - UX Key: `apps/web/lib/ux-keys.ts` 에 이번 에픽 `ux/keys.md` 의 Key 8개를 레지스트리 순서대로 같은 이름 규칙으로 더한다. 1~3차 항목(`multiUnitUtilitySplitterI301DateError` 포함)은 그대로 둔다.
- 명시적 제외 (non-goals): 두 달 계산·날짜 검사·상한·안내 문자·이벤트·정산 월 막힘의 실제 로직과 화면(TASK-1·2), `MoveoutError` 에서 `date_out_of_range` 빼기(TASK-1 이 계산을 바꾸며 뺀다), `moveout-notice-panel.tsx`·`settlement-file-bar.tsx`·`pricing-view.tsx`·`components/settlement/**` 의 prop 과 동작, `data-ux-key` 값, 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: 3차 퇴실 페이지 결과(10,000원·10,333원, 눈금 12,000원, 3차 오류)와 3차 안내 문자, `moveout_calc_complete` 의 횟수와 3차 params 칸, `uxKeys` 1~3차 이름·값, 1·2·3차 인수 시험(지금 green), 2차 정산 파일 내보내기·불러오기.

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0004 6절, `ux/keys.md`(brief 4.1·4.2절 Key 표).

## 4. 검증 기준

- [ ] V1 (static): `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~3차 인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0004 7절 CIC-0014 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 99개, 2차 53개, 3차 38개, 이번 8개(01 7·02 1)와 이번 8개의 이름 목록·순서, 이름 규칙, 값 중복 없음을 본다. 3차 `lib/moveout.test.ts`·`lib/moveout-notice.test.ts` 의 기대값은 바뀌지 않고 green 이다.
- [ ] V3 (static): `cd apps/web && npm run build` 가 종료 코드 0 이다.
- [ ] V4: 새 export 의 이름·타입이 context 사본 2절(ADR-0004 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`isIsoDate` → `false`, `monthSegments` → `[]`, `hasRecentMoveoutCalc` → `false`, `isSettlementMonthMissing` → `false` 등). 상수 `FIXED30_CAP_NOTE`·`MOVEOUT_CALC_MARK_KEY` 는 ADR 값이다.
- [ ] V5: `git diff epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/app` 이 비어 있고, `git diff epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/components` 가 `apps/web/components/moveout-calculator.tsx` 의 `track` 호출 한 곳만 바꾼다(`data-ux-key` 와 화면 구조를 바꾸지 않는다).
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 의 경로가 `apps/web/lib/` 아래와 `apps/web/components/moveout-calculator.tsx` 뿐이다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- 원문 사본: `../context/TASK-0a.md`(스텁 규칙, ADR-0004 6절 전문, Key 이름 규칙과 8개 목록).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1~3차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- `date_out_of_range` 를 이 task 에서 빼지 않는 까닭: 지금 `calcMoveout` 과 `moveout-calculator.tsx` 가 그 종류를 쓰고 3차 단위 시험이 그 값을 기대한다. 빼면 계산·화면·시험을 이 task 에서 함께 바꿔야 해 스텁 범위를 넘는다. TASK-1 이 계산을 바꾸며 빼고 TASK-1 V 가 남지 않았는지 본다.
- `calcMoveout` 이 3차 계산을 유지하는 까닭: 3차 인수 시험과 단위 시험이 진입 웨이브 동안 green 이어야 한다. 새 칸은 비어 있어(`segments: []`) 이번 에픽 TC-002 의 한 달 구간 단언과 두 달 단언이 모두 red 다.
