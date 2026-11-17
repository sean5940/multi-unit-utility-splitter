<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0005, UXDR-0005]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0005 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 2개 더하기

## 1. 목적

5차 증분의 새 export(`PREV_TOTAL_STORAGE_KEY`·`PrevTotalHint`·`NextMonthStart`·`startNextMonth`·`savePrevTotalHint`·`loadPrevTotalHint`·`clearPrevTotalHint`·`prevTotalHintFor`, `isAwaitingBillTotal`, `ConsentOrigin`·`NEXT_MONTH_*` 상수·`trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`, 새 이벤트 타입 셋)를 타입 기본값을 돌려주는 스텁으로 만들고, `onConsentChange` 리스너 타입을 ADR-0005 6절 꼴로 넓히며, `lib/ux-keys.ts` 에 이번 에픽 Key 2개를 더한다. 인수 시험은 QA 소유 경로라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0005 6절 공개 API 시그니처(lib 부분), UXDR-0005 와 `ux/keys.md`(brief 4.1절 Key 표).
- 끝나면: 인수 시험이 import 할 새 export 가 모두 컴파일되고 스텁 기본값을 돌려주며, `uxKeys` 에 `multiUnitUtilitySplitterI501PrevTotalHint`·`multiUnitUtilitySplitterI501TotalWait` 가 있다. 화면 동작과 이벤트는 4차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/storage.ts`: `PREV_TOTAL_STORAGE_KEY`(ADR 값)·`PrevTotalHint`·`NextMonthStart` 와 함수 다섯 스텁(context 사본 1절).
  - `apps/web/lib/split.ts`: `isAwaitingBillTotal` 스텁(`false`).
  - `apps/web/lib/analytics.ts`: `ConsentOrigin` 타입, `onConsentChange` 리스너 타입을 `(consent, origin)` 으로 넓히고 같은 탭 `setConsent` 가 `(consent, 'this_tab')` 로 부르게 한다. `NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS`(ADR 값), 함수 넷 스텁, `AnalyticsEvent` 새 항목 셋(타입만, 보내는 코드 없음).
  - 옆 단위 시험: `apps/web/lib/ux-keys.test.ts` 를 네 묶음(2차 53개, 3차 38개, 4차 8개, 이번 2개: 01 2)과 전체 101개로 세게 고친다. 지금 「이번 에픽」 묶음은 「4차」 로 이름만 바꾸고 기대값은 그대로 둔다. 타입이 넓어져 깨지는 `apps/web/lib/*.test.ts` 가 있으면 컴파일만 맞춘다.
  - UX Key: `apps/web/lib/ux-keys.ts` 에 이번 에픽 Key 2개를 레지스트리 순서대로 같은 이름 규칙으로 더한다. 1~4차 항목은 그대로 둔다.
- 명시적 제외 (non-goals): 참고 문구·총액 대기·`next_month_start`·파생 이벤트·첫 안내문 시각 판단·다른 탭 동의의 실제 로직과 화면(TASK-1·2), `lib/notice.ts`·`lib/print.ts` 의 `trackNoticeGenerate`·`printNotices`(지금 동작이 TC-010 baseline 이라 그대로 둔다), `window` 의 `storage` 리스너(TASK-2), `components/**`·`app/**` 의 코드와 `data-ux-key` 값, 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: 같은 탭 동의 뒤 `moveout_view` 따라잡기(`moveout-calculator.tsx` 의 인자 하나 리스너, 4차 TC-i4-013), `nextMonthInput`·`saveSettlement`·`loadSettlement`·`saveDraft`·`loadDraft`, `splitBill`, `uxKeys` 1~4차 이름·값, 1~4차 인수 시험(지금 green), 첫 안내문 시각(동의 granted 일 때만 남는 지금 동작).

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0005 6절, `ux/keys.md`(brief 4.1절 Key 표).

## 4. 검증 기준

- [ ] V1 (static): `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~4차 인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0005 7절 CIC-0018 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 101개, 2차 53개, 3차 38개, 4차 8개(목록 그대로), 이번 2개(01 2)와 이번 2개의 이름 목록·순서(`01.prev_total_hint`, `01.total_wait`), 이름 규칙, 값 중복 없음을 본다. `lib/analytics.test.ts`·`lib/storage.test.ts`·`lib/split.test.ts` 의 기존 기대값은 바뀌지 않고 green 이다.
- [ ] V3 (static): `cd apps/web && npm run build` 가 종료 코드 0 이다.
- [ ] V4: 새 export 의 이름·타입이 context 사본 2절(ADR-0005 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`startNextMonth` → `{ input: base, prevTotal: null }`, `loadPrevTotalHint`·`prevTotalHintFor` → `null`, `isAwaitingBillTotal`·`hasRecentNextMonthStart`·`hasNextMonthStarted` → `false`, `trackNextMonthStart`·`recordFirstNotice`·`savePrevTotalHint`·`clearPrevTotalHint` → 아무것도 하지 않음). 상수 `PREV_TOTAL_STORAGE_KEY`·`NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS` 는 ADR 값이다. `git grep -n "addEventListener(\"storage\"" -- apps/web/lib/analytics.ts` 는 지금처럼 `subscribeConsent` 안 한 줄뿐이다.
- [ ] V5: `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 의 경로가 `apps/web/lib/` 아래뿐이고 그 가운데 `apps/web/lib/notice.ts`·`apps/web/lib/print.ts` 가 없다(`apps/web/components/`·`apps/web/app/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- 원문 사본: `../context/TASK-0a.md`(스텁 규칙, ADR-0005 6절 전문, Key 이름 규칙과 2개 목록).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1~4차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- `startNextMonth` 스텁이 `nextMonthInput` 결과가 아니라 `base` 를 그대로 돌려주는 까닭: 지금 `nextMonthInput` 이 이미 `billTotal: null` 을 둬서 그것을 돌려주면 TC-002 의 `input` 단언이 스텁에서 맞는다. 화면은 이 task 에서 새 함수를 부르지 않으므로 동작에 닿지 않는다.
- `recordFirstNotice` 를 스텁으로만 두고 `trackNoticeGenerate` 에 잇지 않는 까닭: 지금 동작(동의 granted 일 때만 남김)이 테스트 계획 `baseline: green` TC-010 이다. TASK-1 이 판단을 이 함수로 옮기며 잇는다.
