<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0002, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0002 6절 새 시그니처 스텁과 이번 에픽 UX Key 상수 더하기

## 1. 목적

2차 증분의 새 인터페이스(정산 파일·고른 요금제·인쇄·안내문 카드·정산 파일 버튼 줄)를 타입 기본값을 돌려주는 스텁으로 만들고, `lib/ux-keys.ts` 에 이번 에픽 Key 53개를 더한다. 인수 시험은 QA 소유 경로라(Product `pipeline.yaml` 의 `owns.qa.source`) 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0002 6절 공개 API 시그니처, UXDR-0002 2절 Key 다시 달기.
- 끝나면: ADR-0002 6절의 모든 새 export 가 컴파일되고 타입 기본값을 돌려주며, `uxKeys` 에 이번 에픽 이름(`multiUnitUtilitySplitterI201…`)이 있어 QA 가 그 이름으로 시험을 쓸 수 있다. 화면 동작은 1차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 스텁(ADR-0002 6절 시그니처 그대로, 본문은 context 사본 「스텁 규칙」 의 기본값): `apps/web/lib/settlement-file.ts`(상수 넷은 ADR 값 그대로), `apps/web/lib/plan.ts`, `apps/web/lib/print.ts`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/notice-card.tsx`.
  - 시그니처만 맞추는 기존 파일: `apps/web/lib/preregister.ts`(`submitPreregistration` 의 `plan` 타입을 `lib/plan.ts` 의 `Plan | null` 로, 본문 스텁 그대로), `apps/web/components/pricing-view.tsx`(props `{ plan: Plan | null }` 를 받고 지금의 `pricing_view` 전송은 그대로 둔다), `apps/web/app/pricing/page.tsx`(`<PricingView plan={null} />` 로 넘기는 한 줄만).
  - UX Key: `apps/web/lib/ux-keys.ts` 에 이번 에픽 `ux/keys.md` 의 Key 53개(01 35·02 8·03 10)를 ADR 6절 이름 규칙(`ux.multi_unit_utility_splitter_i2.01.file_export` → `multiUnitUtilitySplitterI201FileExport`)으로 더한다. 1차 이름 46개는 이 task 에서 지우지 않는다(1차 인수 시험과 1차 화면 코드가 그 이름을 import 해 `tsc --noEmit` 게이트가 깨지기 때문이다). 1차 이름 위에 「TASK-2 가 지운다」 주석을 단다. 그 옆 단위 시험 `apps/web/lib/ux-keys.test.ts` 를 두 묶음(1차 46개 `ux.multi_unit_utility_splitter.`, 이번 53개 `ux.multi_unit_utility_splitter_i2.`)을 각각 세게 고친다.
- 명시적 제외 (non-goals): 정산 파일·안내문·복사·인쇄·요금제·사전 등록 로직과 화면 배치·문구(TASK-1·2), 화면의 `data-ux-key` 값 바꾸기(TASK-1·2. 여기서 바꾸면 TASK-0d 의 새 인수 시험이 처음부터 green 이 되어 red-first 가 깨진다), 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: 1차 화면 동작 전부(1차 TC-001~006·010·014~017 이 지금 green). `uxKeys` 1차 이름의 값, `lib/split.ts`·`storage.ts`·`analytics.ts`·`notice.ts`(이 task 는 열지 않는다), `pricing_view`(source=page) 전송.

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0002 6절, `ux/keys.md`(brief 4.1~4.3절 Key 표).

## 4. 검증 기준

- [ ] V1: `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1차 인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0002 7절 CIC-0006 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 1차 46개·이번 53개·이름 규칙·값 중복 없음을 본다.
- [ ] V3: `cd apps/web && npm run build` 가 종료 코드 0 이다.
- [ ] V4: 새 export 의 이름·타입이 context 사본 2절(ADR-0002 6절)과 같고 함수 본문이 context 사본 「스텁 규칙」 의 기본값을 돌려준다(`parseSettlementFile` → `{ ok: false, reason: 'not_json' }`, `parsePlan` → `null` 등). `SETTLEMENT_FILE_FORMAT`·`SETTLEMENT_FILE_VERSION`·`MAX_SETTLEMENT_FILE_BYTES`·`MAX_UNIT_NAME_LENGTH` 는 ADR 값이다.
- [ ] V5: `apps/web/` 아래 `.tsx` 파일에서 `data-ux-key` 가 붙은 값이 이 task 전후로 같다(`git diff epic/multi-unit-utility-splitter-i2...HEAD -- apps/web/app apps/web/components/settlement apps/web/components/consent-banner.tsx` 에 `data-ux-key` 줄 변경이 없다).
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 의 경로가 2절 범위 안에만 있다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-0a.md`(ADR-0002 6절 전문, 스텁 규칙, Key 이름 규칙).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- 남은 위험: `components/settlement-file-bar.tsx`·`components/notice-card.tsx` 스텁은 아직 어느 화면에도 붙지 않는다. 붙이는 일은 TASK-1·2 다. lint 가 쓰이지 않는 export 를 막는 규칙이 있으면 V1 이 진다. 그때는 규칙을 끄지 말고 PR 에 적는다.
