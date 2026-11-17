<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i5-001, REQ-multi-unit-utility-splitter-i5-002, REQ-multi-unit-utility-splitter-i5-003, UX-multi-unit-utility-splitter-i5-01]
tested-by: [TC-multi-unit-utility-splitter-i5-001, TC-multi-unit-utility-splitter-i5-002, TC-multi-unit-utility-splitter-i5-003, TC-multi-unit-utility-splitter-i5-004, TC-multi-unit-utility-splitter-i5-005, TC-multi-unit-utility-splitter-i5-006, TC-multi-unit-utility-splitter-i5-007, TC-multi-unit-utility-splitter-i5-008, TC-multi-unit-utility-splitter-i5-009, TC-multi-unit-utility-splitter-i5-010, TC-multi-unit-utility-splitter-i5-011]
decided-by: [ADR-0005, UXDR-0005, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 정산 입력 화면 지난달 총액 참고 문구·총액 대기·`next_month_start` 와 파생 이벤트·첫 안내문 시각 함수(UX-i5-01)

## 1. 목적

「다음 달 정산 시작」 때 지난달 총액을 총액 칸 아래 참고 문구로 보이고 이번 정산 내내 남기며(AC-i5-001), 이번 달 눈금이 다 들어오고 총액만 빈 동안 금액 대신 대기 문장을 보인다(AC-i5-002). 그 순간 `next_month_start` 를 보내고 판정용 파생 이벤트 둘을 낸다(AC-i5-003, EVT-01·02·04). 첫 안내문 시각 판단을 `recordFirstNotice` 한 함수로 모은다(AC-i5-004).

- 연결되는 brief 능력: REQ-i5-001~003, UX-i5-01, ADR-0005 2절(다음 달 정산 시작, 참고 문구를 보일 때, 정산 파일, 총액 대기, `next_month_start`, 판정 파생 이벤트, 첫 안내문 시각), analytics-spec EVT-01~05.
- 끝나면: 정산 입력 화면이 UX-i5-01 명세대로 동작하고, 동의한 사용자의 「다음 달 정산 시작」·안내문 생성·가격 화면 조회가 analytics-spec 대로 이벤트를 낸다. 정산 파일 꼴·계산·안내문 문구는 4차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/storage.ts`(`startNextMonth`·`savePrevTotalHint`·`loadPrevTotalHint`·`clearPrevTotalHint`·`prevTotalHintFor`, 저장소를 못 쓰면 조용히 건너뛴다), `apps/web/lib/split.ts`(`isAwaitingBillTotal`), `apps/web/lib/analytics.ts` 의 다음 달 함수 넷(`trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`). 옆 단위 시험 `apps/web/lib/storage.test.ts`·`split.test.ts`·`analytics.test.ts` 에 경우를 더한다.
  - 안내문 이벤트: `apps/web/lib/notice.ts` 의 `trackNoticeGenerate` 가 첫 안내문 판단을 `recordFirstNotice()` 로 바꾸고 `notice_generate` 뒤 `hasRecentNextMonthStart()` 면 `next_month_notice_generate`(같은 params)를 보낸다(context 사본 4절). `apps/web/lib/print.ts`·`apps/web/components/notice-card.tsx` 는 그 함수를 그대로 부르면 고치지 않아도 된다. 옆 단위 시험 `apps/web/lib/notice.test.ts`·`apps/web/components/notice-card.test.ts`.
  - 가격 이벤트: `apps/web/components/pricing-view.tsx`(마운트 source page|moveout)와 `apps/web/components/settlement/settlement-form.tsx` 의 한도 창(source dialog)에서 `pricing_view` 를 보낸 뒤 `hasNextMonthStarted()` 면 `next_month_pricing_view`(같은 source) 한 번.
  - 화면: `apps/web/components/settlement/settlement-form.tsx`(필요하면 `components/settlement/**` 의 다른 파일). 「다음 달 정산 시작」 을 `startNextMonth(loadSettlement())` 로 바꾸고 표지 저장·지우기와 `trackNextMonthStart`, 포커스는 옮기지 않는다. 총액 칸 바로 아래 `i5.01.prev_total_hint`(13px ink-muted tabular, 「지난달 총액 」+`formatWon`, 누를 수 없는 글), 호실 목록 아래 `i5.01.total_wait`(role=status, UX-i5-01 3절 문구), `i2.01.bill_total` 의 `aria-describedby` 에 두 id(있을 때), 총액 대기 때 오류 테두리·`aria-invalid` 없음. 파일 불러오기 성공(`importSettlement`) 때 `clearPrevTotalHint()`. 지역 함수 `startNextMonth` 이름 겹침은 context 사본 4절.
  - UX Key: 이번 에픽 Key 2개를 `data-ux-key`(`uxKeys` 값)로 단다.
- 명시적 제외 (non-goals): 다른 탭 동의(`onConsentChange`·`setConsent`·`storage` 리스너, `consent-banner.tsx`, `moveout-calculator.tsx`, `app/moveout/`, TASK-2), `lib/ux-keys.ts`(TASK-0a), 정산 파일 꼴·판 번호와 `lib/settlement-file.ts`·`components/settlement-file-bar.tsx`, `splitBill`·`SplitError`·`nextMonthInput`, 안내문 본문·인쇄 쪽 나눔, 사이트맵·llms.txt·메타(spec 5절), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 1·2차 「다음 달 정산 시작」(지난달 눈금 채우기·총액 비우기·정산 월 올리기)과 `hasSaved` 표시, 4차 정산 월 막힘(`monthBlocked`), `calc_start`·`moveout_main_calc_start`·`cycle_return`·`unit_limit_hit`·`pricing_view`·`moveout_pricing_view`·`moveout_calc_pricing_view`·`notice_generate` 의 이름·params·횟수, 첫 안내문 시각이 동의 granted 일 때만 한 번 남는 지금 동작(TC-010 baseline), 인쇄 순서(이벤트 다음 `window.print()`), 1~4차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0005 2·6절, UX-i5-01 명세(brief 4.1절 문구와 Key, 이 task context 사본 2절 동작), analytics-spec EVT-01~05, DESIGN.md(brief 4.7절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i5-002·004·007·011 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i5-next-month.test.ts"`.
- [ ] V2 (integration, Playwright, 화면): 같은 검증의 Playwright 실행에서 TC-i5-001·003·005 가 green 이다(must AC-i5-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트·첫 안내문): 같은 실행에서 TC-i5-006(EVT-01)·TC-i5-008(EVT-02·03)·TC-i5-009(EVT-04·05)가 green 이고(must AC-i5-003) TC-i5-010 이 green 그대로다(AC-i5-004). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month-events.spec.ts"`.
- [ ] V4 (unit): `cd apps/web && npx vitest run lib/storage.test.ts lib/split.test.ts lib/analytics.test.ts lib/notice.test.ts components/notice-card.test.ts` 가 green 이고, 저장소를 못 쓸 때 표지 함수가 던지지 않는 경우, `isAwaitingBillTotal` 의 눈금 하나 빔·눈금 줄어듦 경우, `recordFirstNotice` 의 동의 전·거절·이미 있음 경우를 각각 본다.
- [ ] V5 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5-012"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i5-consent-tab.test.ts'"` 에서 실패가 0 이다(1~4차 인수 시험 포함).
- [ ] V6 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V7 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V8 (범위·파일 꼴): `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 에 `apps/web/components/consent-banner.tsx`·`apps/web/components/moveout-calculator.tsx`·`apps/web/app/moveout/`·`apps/web/lib/settlement-file.ts`·`apps/web/lib/ux-keys.ts` 가 없고, `git grep -n "prev_total" -- apps/web/lib/settlement-file.ts` 의 결과가 없다(정산 파일에 지난달 총액을 담지 않는다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(ADR-0005 2절 해당 부연, UX-i5-01 1절, analytics-spec EVT-01~05, 지금 코드의 자리). TC 원문은 `../context/TASK-0d.md` 2절, ADR-0005 6절 전문은 `../context/TASK-0a.md` 2절이다. 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.7절.
- TASK-2 와 나란히 돈다. 두 task 가 함께 고치는 파일은 `apps/web/lib/analytics.ts` 하나이고 고치는 함수가 다르다(이 task 는 다음 달 함수 넷, TASK-2 는 동의 리스너 자리). TASK-0a 가 두 자리를 모두 스텁으로 만들어 두어 서로의 심볼을 기다리지 않는다.
- 「통합 흐름 task」 를 따로 두지 않았다(INDEX N절). 그래서 SEO·UI 품질 0건과 운영 빌드·게이트(V6·V7)를 이 task 와 TASK-2 가 각자 본다. 바닥 법적 링크는 1차에 있어 0건을 이 task 범위 안에서 채울 수 있다.
- 남은 위험: 30분 안 규칙이 느린 사용자의 안내문을 빼 MET-01 분자가 작게 나올 수 있다(ADR-0005 3절 Risks). 저장소를 지우면 참고 문구와 MET-02 표지가 함께 사라진다.
