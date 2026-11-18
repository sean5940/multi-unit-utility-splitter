<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0007, UXDR-0007]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0007 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 3개 더하기

## 1. 목적

7차 증분의 새 export(`MIDMONTH_CLICK_SESSION_KEY`·`MIDMONTH_CLICK_SESSION_TTL_MS`·`MidmonthViewTracker`·`createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick`, `AnalyticsEvent` 새 항목 셋과 `source` 값 `midmonth`)를 타입 기본값을 돌려주는 스텁으로 만들고, `lib/ux-keys.ts` 에 이번 에픽 Key 3개를 더한다. 인수 시험은 QA 소유 경로라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0007 6절 공개 API 시그니처(`lib/analytics.ts`·`lib/ux-keys.ts` 부분), UXDR-0007 과 `ux/keys.md`(brief 4.1절 Key 표).
- 끝나면: 인수 시험이 import 할 새 export 가 모두 컴파일되고 스텁 기본값을 돌려주며, `uxKeys` 에 `multiUnitUtilitySplitterI701MidmonthDoor` 등 3개가 있다. 화면 동작과 이벤트는 6차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics.ts`: 두 상수(ADR 값), `MidmonthViewTracker` 인터페이스, 함수 셋 스텁(context 사본 1절), `AnalyticsEvent` 의 `pricing_view`·`next_month_pricing_view` `source` 에 `'midmonth'` 추가와 새 항목 셋(타입만, 보내는 코드 없음).
  - UX Key: `apps/web/lib/ux-keys.ts` 에 이번 에픽 Key 3개를 레지스트리 순서대로 같은 이름 규칙으로 더한다. 1~6차 항목은 그대로 둔다.
  - 옆 단위 시험: `apps/web/lib/ux-keys.test.ts` 를 여섯 묶음(2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 이번 3개)과 전체 110개로 세게 고친다. 지금 「이번」 묶음(6차)은 「6차」 로 이름만 바꾸고 기대값은 그대로 둔다. 타입이 넓어져 깨지는 `apps/web/lib/*.test.ts` 가 있으면 컴파일만 맞춘다.
- 명시적 제외 (non-goals): 달 중간 입구·구독 안내 창 변형(`components/midmonth-door.tsx`·`components/subscribe-dialog.tsx`)·정산 입력 화면·사전 등록 파생 이벤트(TASK-1), 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: `uxKeys` 1~6차 이름·값, 1~6차 인수 시험(지금 green), 6차 함수(`trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`)와 `onConsentChange`·`setConsent`·`track`.

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0007 6절, `ux/keys.md`(brief 4.1절 Key 표).

## 4. 검증 기준

- [ ] V1 (static): `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~6차 인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0007 7절 CIC-0026 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 110개, 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개(01 3·02 3), 이번 3개(01 3)와 이번 3개의 이름 목록·순서(`01.midmonth_door`, `01.midmonth_title`, `01.midmonth_desc`), 이름 규칙, 값 중복 없음을 본다. `lib/analytics.test.ts` 의 기존 기대값은 바뀌지 않고 green 이다.
- [ ] V3 (static): `cd apps/web && npm run build` 가 종료 코드 0 이다.
- [ ] V4: 새 export 의 이름·타입이 context 사본 2절(ADR-0007 6절 `apps/web/lib/analytics.ts`)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`createMidmonthViewTracker` → `markVisible`·`onConsentGranted` 가 아무것도 하지 않고 `sent` 가 `false` 인 객체, `trackMidmonthDoorClick` → 아무것도 하지 않음, `hasRecentMidmonthDoorClick` → `false`). 상수 `MIDMONTH_CLICK_SESSION_KEY`·`MIDMONTH_CLICK_SESSION_TTL_MS` 는 ADR 값이다. `git grep -n "midmonth_door_view" -- apps/web/lib/analytics.ts` 가 `AnalyticsEvent` 타입 한 줄뿐이다(보내는 코드가 없다).
- [ ] V5: `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 의 경로가 `apps/web/lib/analytics.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts` 와 컴파일만 맞춘 `apps/web/lib/*.test.ts` 뿐이다(`apps/web/app/`·`apps/web/components/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- 원문 사본: `../context/TASK-0a.md`(스텁 규칙, ADR-0007 6절 전문, Key 이름 규칙과 3개 목록).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1~6차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- `MidmonthDoor`·`SubscribeDialog` 변형과 그 문구 상수는 인수 시험이 import 하지 않아(DOM 으로만 본다) 이 task 에서 만들지 않는다.
