<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-multi-unit-utility-splitter-i4-005, UX-multi-unit-utility-splitter-i4-02]
tested-by: [TC-multi-unit-utility-splitter-i4-009, TC-multi-unit-utility-splitter-i4-010]
decided-by: [ADR-0004, UXDR-0004, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 정산 입력 화면 정산 월 빈 내보내기 막기(UX-i4-02)

## 1. 목적

정산 입력 화면에서 정산 월이 빈 채 「파일로 내보내기」 를 누르면 파일을 만들지 않고 정산 월 칸 아래 문장으로 막아(AC-i4-007), 같은 정산기가 거절하는 파일이 나가지 않게 한다. 정산 월을 넣으면 2차 그대로 내보내고 그 파일을 다시 불러올 수 있다.

- 연결되는 brief 능력: REQ-i4-005, UX-i4-02, ADR-0004 2절 「정산 월 막힘」·6절 `isSettlementMonthMissing`·`SettlementFileBar`·정산 입력 화면.
- 끝나면: 정산 월이 `YYYY-MM` 이 아닌 채 내보내기를 누르면 download 가 없고 `i4.02.month_error`(role=alert)가 보이며 포커스가 정산 월 칸으로 간다. 버튼 비활성 규칙(`isEmptyInput`)과 파일 꼴은 2차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/settlement-file.ts`: `isSettlementMonthMissing` 을 채운다(`/^\d{4}-(0[1-9]|1[0-2])$/` 가 아니면 true). 옆 단위 시험 `apps/web/lib/settlement-file.test.ts` 에 경우를 더한다.
  - `apps/web/components/settlement-file-bar.tsx`: 선택 prop `onExportBlocked`·`exportDescribedBy` 를 더하고, `i2.01.file_export` 클릭 때 `isSettlementMonthMissing(input)` 이면 `downloadSettlement` 를 부르지 않고 `onExportBlocked?.('month_missing')` 를 부른다. 옆 단위 시험 `apps/web/components/settlement-file-bar.test.ts` 에 그 경우를 더한다.
  - 정산 입력 화면: ADR 6절은 `apps/web/app/page.tsx` 라 적었지만 지금 `SettlementFileBar` 와 `i2.01.bill_month` 는 `apps/web/components/settlement/settlement-form.tsx` 에 있다. 그 파일(필요하면 `components/settlement/**` 의 다른 파일)에서 막힘 상태를 켜고 `i2.01.bill_month` 로 포커스를 옮기며, 막힘 상태면 정산 월·공과금 줄 아래 `i4.02.month_error`(role=alert, 문장 앞 오류 아이콘, UX-i4-02 3절 문구) 를 두고 `i2.01.bill_month` 에 `aria-invalid="true"`·`aria-describedby`·오류 테두리, `SettlementFileBar` 에 `exportDescribedBy` 를 넘긴다. 정산 월이 `YYYY-MM` 이 되면 막힘 상태를 끈다.
  - UX Key: `i4.02.month_error` 를 `data-ux-key`(`uxKeys.multiUnitUtilitySplitterI402MonthError`)로 단다.
- 명시적 제외 (non-goals): 퇴실 페이지와 `lib/moveout*.ts`·`components/moveout-*`·`components/pricing-view.tsx`(TASK-1), `isEmptyInput` 비활성 규칙, 정산 파일 꼴·불러오기 검사(ADR-0002), 계산·저장·안내문·하단 바, 「다음 달 정산 시작」 동작, 지표 이벤트(내보내기는 대상이 아니다), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 2차 정산 파일 내보내기·불러오기(TC-i2-009 류)와 파일 이름 `공과금정산-<YYYY-MM>.json`, 2차 Key 의 순서·개수, 3차 퇴실 링크(`i3.02.moveout_link`, TC-i3-008·013), 정산 입력 화면의 이벤트(`calc_start`·`moveout_main_calc_start`), 1·2차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-1 에 기대지 않는다(영향 경로가 겹치지 않고 서로의 심볼을 import 하지 않는다).
- 외부 자원·결정: ADR-0004 2·6절, UX-i4-02 명세(brief 4.2절), UXDR-0004 부연 「정산 월 막힘」.

## 4. 검증 기준

- [ ] V1 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i4-009 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-settlement-month.spec.ts"`.
- [ ] V2 (integration, vitest): 같은 검증에서 TC-i4-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i4-settlement-month.test.ts"`.
- [ ] V3 (unit): `cd apps/web && npx vitest run lib/settlement-file.test.ts components/settlement-file-bar.test.ts` 가 green 이고, 정산 월 '' 인 입력으로 내보내기를 누르면 `onExportBlocked` 가 `'month_missing'` 으로 한 번 불리고 내려받기가 일어나지 않는 경우와 '2026-11' 이면 2차 그대로 내려받는 경우를 각각 본다.
- [ ] V4 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i[34]"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i3-*' --exclude 'test/acceptance/i4-*'"` 에서 실패가 0 이다(1·2차 인수 시험과 정산 입력 화면을 지나는 3차 TC-i3-008·009·013·014).
- [ ] V5 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V6 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V7 (범위): `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 의 경로가 `apps/web/lib/settlement-file.ts`·`apps/web/lib/settlement-file.test.ts`·`apps/web/components/settlement-file-bar.tsx`·`apps/web/components/settlement-file-bar.test.ts`·`apps/web/components/settlement/` 아래뿐이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-2.md`(TC-i4-009·010 원문, ADR-0004 2절 정산 월 막힘·6절 해당 줄, UX-i4-02 1절). 문구·Key 와 DESIGN.md 는 `../brief.md` 4.2·4.6절.
- TASK-1 과 나란히 돈다. 「통합 흐름 task」 를 따로 두지 않아 SEO·UI 품질 0건과 운영 빌드·게이트(V5·V6)를 이 task 도 본다(INDEX N절).
- 남은 위험: 저장된 초안에 꼴이 틀린 정산 월(예: '2026-13')이 남아 있으면 정산 월 칸이 비어 보이지 않는데도 막힘 문장이 뜬다. ADR-0004 2절이 「다시 불러올 수 없는 파일은 나가지 않는다」 로 받아들인 동작이다.
