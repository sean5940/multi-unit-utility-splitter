<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0003, UXDR-0003]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0003 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 38개 더하기

## 1. 목적

3차 증분의 새 순수 모듈(`lib/moveout.ts`·`lib/moveout-notice.ts`·`lib/moveout-analytics.ts`)과 `lib/plan.ts`·`lib/analytics.ts` 의 더한 export 를 타입 기본값을 돌려주는 스텁으로 만들고, `lib/ux-keys.ts` 에 이번 에픽 Key 38개를 더한다. 인수 시험은 QA 소유 경로라(Product `pipeline.yaml` 의 `owns.qa.source`) 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0003 6절 공개 API 시그니처(lib 부분), UXDR-0003 2절 Key(새 요소에만 이번 에픽 Key).
- 끝나면: 인수 시험이 import 할 새 export 가 모두 컴파일되고 타입 기본값을 돌려주며, `uxKeys` 에 이번 에픽 이름(`multiUnitUtilitySplitterI301…`·`multiUnitUtilitySplitterI302MoveoutLink`)이 있다. 화면 동작은 2차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 스텁(ADR-0003 6절 시그니처 그대로, 본문은 context 사본 1절 「스텁 규칙」): `apps/web/lib/moveout.ts`, `apps/web/lib/moveout-notice.ts`, `apps/web/lib/moveout-analytics.ts`. 상수(`FIXED_BASIS_DAYS`·`MOVEOUT_REFERENCE_NOTE`·`MOVEOUT_PATH`·`MOVEOUT_REFERRAL_KEY`·`MOVEOUT_REFERRAL_TTL_MS`)는 ADR 값 그대로다.
  - 기존 파일에 더하기: `apps/web/lib/plan.ts`(`PricingSource`·`parsePricingSource` 스텁·`MOVEOUT_PRICING_HREF` 상수), `apps/web/lib/analytics.ts`(`AnalyticsEvent` 합집합에 `moveout_` 항목 여덟을 더하고 `pricing_view.source` 에 `'moveout'` 을 더한다, `onConsentChange` 스텁). 기존 export 의 동작은 바꾸지 않는다.
  - UX Key: `apps/web/lib/ux-keys.ts` 에 이번 에픽 `ux/keys.md` 의 Key 38개(01 37·02 1)를 2차와 같은 이름 규칙(`ux.multi_unit_utility_splitter_i3.01.main_link` → `multiUnitUtilitySplitterI301MainLink`)으로 더한다. 2차 항목 53개는 그대로 둔다. 옆 단위 시험 `apps/web/lib/ux-keys.test.ts` 를 두 묶음(2차 53개 앞머리 `ux.multi_unit_utility_splitter_i2.` 의 01 35·02 8·03 10, 이번 38개 앞머리 `ux.multi_unit_utility_splitter_i3.` 의 01 37·02 1)을 각각 세게 고친다.
- 명시적 제외 (non-goals): 계산·안내문·이벤트 로직과 화면(TASK-1·2), 라우트 `app/moveout/**` 와 컴포넌트(`moveout-calculator.tsx`·`moveout-notice-panel.tsx`·`consent-banner.tsx`·`pricing-view.tsx`, 인수 시험이 import 하지 않아 스텁을 두지 않는다), 화면의 `data-ux-key` 값, 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: 2차 화면 동작 전부(2차 TC-i2-001~016, 1차 TC-001~020 이 지금 green). `uxKeys` 2차 항목의 이름·값, `parsePlan`·`pricingHref`, `track`·`setConsent`·`subscribeConsent`, `pricing_view`(source=page) 전송.

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0003 6절, `ux/keys.md`(brief 4.1·4.2절 Key 표).

## 4. 검증 기준

- [ ] V1 (static): `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0003 7절 CIC-0010 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 91개, 2차 53개(01 35·02 8·03 10), 이번 38개(01 37·02 1), 이름 규칙, 값 중복 없음을 본다.
- [ ] V3 (static): `cd apps/web && npm run build` 가 종료 코드 0 이다.
- [ ] V4: 새 export 의 이름·타입이 context 사본 2절(ADR-0003 6절)과 같고 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`calcMoveout` → `{ ok: false, reason: 'invalid', errors: [] }`, `buildMoveoutNotice` → `''`, `parsePricingSource` → `null` 등). 상수 다섯과 `MOVEOUT_PRICING_HREF` 는 ADR 값이다.
- [ ] V5: `git diff epic/multi-unit-utility-splitter-i3...HEAD -- apps/web/app apps/web/components` 가 비어 있다(화면 코드와 `data-ux-key` 를 바꾸지 않는다).
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter-i3...HEAD` 의 경로가 2절 범위 안(`apps/web/lib/` 아래 일곱 파일)에만 있다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- 원문 사본: `../context/TASK-0a.md`(스텁 규칙, ADR-0003 6절 전문, Key 이름 규칙과 38개 목록).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1·2차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- Key 수: ADR-0003 2절은 「이번 에픽 Key 37개」 라 적었지만 레지스트리(`ux/keys.md`)는 퇴실 페이지 37개와 정산 입력 화면 퇴실 링크 1개, 모두 38개다. 정본인 레지스트리대로 38개를 더한다. ADR 의 「남아 있는 1차 Key 46개」 는 2차 TASK-2 가 이미 지웠다(지금 `uxKeys` 는 2차 53개뿐이다).
- 스텁 `calcMoveout` 이 `incomplete` 가 아니라 빈 `invalid` 를 돌려주는 까닭: `incomplete` 를 돌려주면 TC-002 의 빈 입력 단언이 구현 전부터 맞아 red-first 판정이 흐려진다.
