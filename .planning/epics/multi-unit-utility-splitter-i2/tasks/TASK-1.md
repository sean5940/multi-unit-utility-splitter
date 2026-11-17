<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i2-003, UX-multi-unit-utility-splitter-i2-01]
tested-by: [TC-multi-unit-utility-splitter-i2-005, TC-multi-unit-utility-splitter-i2-009, TC-multi-unit-utility-splitter-i2-010, TC-multi-unit-utility-splitter-i2-011, TC-multi-unit-utility-splitter-i2-012, TC-multi-unit-utility-splitter-i2-016]
decided-by: [ADR-0002, UXDR-0002, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 정산 입력 화면(UX-i2-01) Key 다시 달기, 하단 합계 Key, 정산 파일 내보내기·불러오기

## 1. 목적

건물주가 정산 입력을 JSON 파일로 내보내고, 저장소를 지운 뒤 그 파일로 되살리며(AC-i2-007), 이 정산기 파일이 아니면 입력이 그대로 남는다(AC-i2-008). 같은 task 에서 UX-i2-01 의 모든 `data-ux-key` 를 이번 에픽 Key 로 바꾸고 하단 합계 금액 노드에 `01.total_amount` 를 단다. 무료 한도 창(AC-i2-004)은 1차 구현을 Key 만 바꿔 그대로 쓴다.

- 연결되는 brief 능력: REQ-i2-003, UX-i2-01, UXDR-0002 2절(버튼 줄·Key 다시 달기), ADR-0002 2절 검사 규칙·불러오기 성공 뒤 동작, analytics-spec EVT-01·07(불러온 값은 세지 않는다).
- 끝나면: `/` 에서 정산 파일을 내보내고 불러올 수 있고 화면 요소가 모두 `ux.multi_unit_utility_splitter_i2.01.*` Key 를 단다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직: `apps/web/lib/settlement-file.ts`(ADR-0002 2절 검사 규칙과 6절 시그니처 그대로: 64KiB 상한, `format`·`version` 검사, 칸마다 범위, 모르는 칸 버리기, `serializeSettlement` 왕복, `settlementFileName`, `isEmptyInput`, Blob 내려받기, `readSettlementFile`). 옆 단위 시험 `lib/settlement-file.test.ts` 는 더해도 된다.
  - 화면: `apps/web/components/settlement-file-bar.tsx`(UX-i2-01 머리 아래 보조 버튼 둘, 숨긴 `input[type=file]`(`accept=".json,application/json"`), 완료 `role=status` 5초, 오류 `role=alert` 와 `aria-describedby`, 다른 파일을 고르면 오류가 사라진다), `apps/web/app/page.tsx` 와 `apps/web/components/settlement/**`(버튼 줄 붙이기, `onImport` 로 입력 상태를 바꾸고 `saveDraft`, `splitBill` 이 ok 면 `saveSettlement`, 이때 `calc_start`·`cycle_return` 을 보내지 않는다, 하단 바 합계 금액 노드를 「합계」 라벨과 나눠 `01.total_amount`), `apps/web/components/consent-banner.tsx`.
  - Key: 위 화면 파일의 `data-ux-key` 를 모두 `uxKeys` 이번 에픽 이름(`multiUnitUtilitySplitterI201…`)으로 바꾼다. 값 목록은 brief 4.1절이다.
  - 문구: context 사본·brief 4.1절 「보이는 문구」 그대로. 보조 버튼은 DESIGN.md 보조 버튼(높이 44px, raised 바탕, hairline 경계)이다.
- 명시적 제외 (non-goals): `lib/ux-keys.ts`·`lib/ux-keys.test.ts`(1차 이름 지우기는 TASK-2), `/notice`·`/pricing` 화면과 `lib/notice.ts`·`clipboard.ts`·`print.ts`·`plan.ts`·`preregister.ts`·`components/notice-card.tsx`·`components/pricing-view.tsx`(TASK-2), 한도 창의 `/pricing?plan=<plan>` 이동 방식 바꾸기(1차 그대로 둔다. `lib/plan.ts` 의 `pricingHref` 는 이 task 시점에 스텁이라 쓰지 않는다), `lib/split.ts`·`storage.ts`·`analytics.ts` 동작 변경, 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 1차 화면 동작(계산·공용분·눈금 오류·다음 달 정산·한도 창·동의 띠·`calc_start`·`cycle_return`)과 그 1차 인수 시험(TASK-0d 가 이번 Key 로 옮겼다). `layout.tsx` 바닥 법적 링크와 검색 노출 파일(`metadata`·JSON-LD·`sitemap.ts`·`robots.ts`·`llms.txt`).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 스텁·이번 Key 이름, TASK-0d 인수 시험, TASK-0c CI 정의가 머지된 뒤).
- 외부 자원·결정: ADR-0002 2·6절, UXDR-0002, UX-i2-01 명세(brief 4.1절), DESIGN.md(brief 4.6절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i2-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i2-settlement-file.test.ts"`.
- [ ] V2 (integration, Playwright 화면): 검증의 tc_runners Playwright 실행에서 TC-i2-005·009·011 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i2-settlement.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i2-012(EVT-01 `calc_start`, 불러온 값은 세지 않음)·TC-i2-016(EVT-07 `cycle_return`)이 green 이다.
- [ ] V4 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/settlement.spec.ts e2e/acceptance/settlement-events.spec.ts"` 에서 1차 TC-001·004·006·010·015·016·017 이 green 이고, `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/split.test.ts test/acceptance/storage.test.ts"` 에서 1차 TC-002·003·005·014 가 green 이다.
- [ ] V5 (Key 다시 달기, 범위는 이 task 화면 파일): `git grep -n "multiUnitUtilitySplitter0[123]" -- apps/web/app/page.tsx apps/web/app/layout.tsx apps/web/components/settlement apps/web/components/consent-banner.tsx apps/web/components/settlement-file-bar.tsx` 의 결과가 없다.
- [ ] V6 (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 결과 가운데 `components/settlement-file-bar.tsx`·`components/settlement/`·`app/page.tsx` 경로 줄이 0 이다.
- [ ] V7: `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(TC 원문, ADR-0002 2절 해당 줄·6절 해당 시그니처, UX-i2-01 1절, analytics-spec EVT-01·07). 화면 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.5·4.6절.
- 웹 venture 기본 셋 가운데 지표 이벤트 몫(EVT-01·07, 불러오기는 세지 않음)을 V3 이 본다. SEO 파일과 바닥 법적 링크는 1차에서 이미 있고 이번 증분이 바꾸지 않아 TASK-2 V6 가 0건으로 확인한다.
- 남은 위험: 숨긴 `input[type=file]` 을 여는 방식에 따라 Playwright `filechooser` 이벤트가 안 날 수 있다. 버튼 클릭 핸들러 안에서 `input.click()` 을 바로 부른다. 같은 파일을 두 번 고를 때 `change` 가 안 나지 않게 고른 뒤 `value` 를 비운다.
