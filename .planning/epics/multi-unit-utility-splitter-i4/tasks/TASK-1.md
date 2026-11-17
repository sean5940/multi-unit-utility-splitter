<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i4-001, REQ-multi-unit-utility-splitter-i4-002, REQ-multi-unit-utility-splitter-i4-003, REQ-multi-unit-utility-splitter-i4-004, UX-multi-unit-utility-splitter-i4-01]
tested-by: [TC-multi-unit-utility-splitter-i4-001, TC-multi-unit-utility-splitter-i4-002, TC-multi-unit-utility-splitter-i4-003, TC-multi-unit-utility-splitter-i4-004, TC-multi-unit-utility-splitter-i4-005, TC-multi-unit-utility-splitter-i4-006, TC-multi-unit-utility-splitter-i4-007, TC-multi-unit-utility-splitter-i4-008, TC-multi-unit-utility-splitter-i4-011, TC-multi-unit-utility-splitter-i4-012, TC-multi-unit-utility-splitter-i4-013, TC-multi-unit-utility-splitter-i4-014]
decided-by: [ADR-0004, UXDR-0004, UXDR-0003]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 퇴실 페이지 두 달 나눔·30일 고정 상한·날짜 글자 칸 검사·안내 문자·`span` 과 파생 이벤트(UX-i4-01)

## 1. 목적

`/moveout` 에서 거주 일수 기간이 퇴실 달 바로 앞 달부터 이어지면 달 구간 둘로 나눠 계산하고(AC-i4-001), 범위·꼴이 틀린 날짜를 칸 아래 문장으로 막으며(AC-i4-002·003), 30일 고정 기준의 31일 거주를 한 달 몫으로 묶고(AC-i4-004), 두 달 근거를 담은 안내 문자를 복사하게 한다(AC-i4-005). `moveout_calc_complete` 를 span 값별 한 번으로 바꾸고 판정 지표용 파생 이벤트 셋을 낸다(AC-i4-006, EVT-01·03·05·06).

- 연결되는 brief 능력: REQ-i4-001~004, UX-i4-01, ADR-0004 2절(날짜 꼴·범위 검사, 칸을 떠났는지, 달 구간, 안내 문자, 자동 채움, 지표), analytics-spec EVT-01·02·03·04·05·06.
- 끝나면: 퇴실 페이지가 UX-i4-01 명세대로 동작하고 한 달 결과는 상한 줄 말고 3차 그대로다. 가격 화면은 `source=moveout` 으로 열렸을 때 최근 계산 표지가 있으면 `moveout_calc_pricing_view` 를 더 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/moveout.ts`(`isIsoDate`·`prevMonthStart`·`monthSegments`·`moveoutSpan`, `calcMoveout(input, { touched })` 의 검사 순서와 달 구간·상한, `MoveoutError` 에서 `date_out_of_range` 빼기, 정수 연산·구간마다 원 단위 아래 버림, 날짜는 UTC), `apps/web/lib/moveout-notice.ts`(`buildMoveoutNotice` 를 UX-i4-01 1절 본문 틀대로, `segmentBasisLabel`), `apps/web/lib/moveout-analytics.ts`(`markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams`). 옆 단위 시험 `apps/web/lib/moveout.test.ts`·`moveout-notice.test.ts`·`moveout-analytics.test.ts` 의 `date_out_of_range` 기대를 새 오류 종류로 바꾸고 두 달·상한·touched 경우를 더한다.
  - 화면: `apps/web/components/moveout-calculator.tsx`(날짜 칸 `type="text"`·`autocomplete="off"`·inputMode 없음·자리 표시, 칸마다 blur 때 touched, 오류 문장 `i4.01.moveout_date_error`·`i4.01.start_date_error` 와 `aria-invalid`·`aria-describedby`, 3차 `i3.01.date_error` 요소 떼기, 격월 도움말 `i4.01.month_share_hint`, 두 달 결과의 구간 줄 `i4.01.segment_row`·`segment_basis`·`segment_share` 와 합계 라벨, 상한 문장 `i4.01.cap_note`, 시작일 자동 채움은 빈 칸이고 퇴실일이 `isIsoDate` 일 때만), `apps/web/components/moveout-notice-panel.tsx`(`twoMonthSent` 선택 칸), `apps/web/app/moveout/page.tsx`(계산 방법 2 바꿈·4 새로, UX-i4-01 3절), `apps/web/components/pricing-view.tsx`(source moveout 마운트 때 `hasRecentMoveoutCalc()` 면 `moveout_calc_pricing_view` 한 번).
  - 이벤트(동의 뒤에만, `track` 그대로): `moveout_calc_complete` 는 span 값별로 보낸 집합을 기억해 처음일 때만 `moveoutCalcParams` 로 보내고 같은 순간 `markMoveoutCalc()`, two_month 면 `moveout_calc_two_month({ utility, day_rule })` 도 함께. 동의 뒤 따라잡기는 지금 결과의 span 으로 한 번. `moveout_notice_copy` 를 보내는 순간 같은 페이지 보기에서 `moveout_calc_two_month` 를 보냈으면 `moveout_two_month_notice_copy`(같은 params). `moveout_view` 와 다른 3차 이벤트는 그대로.
  - UX Key: 이번 에픽 Key 7개(01)를 `data-ux-key`(`uxKeys` 값)로 단다. 되풀이 요소는 공과금마다(전기, 수도) 앞 달, 퇴실 달 순서다.
- 명시적 제외 (non-goals): 정산 입력 화면과 정산 월 막힘(`lib/settlement-file.ts`·`components/settlement-file-bar.tsx`·`components/settlement/**`, TASK-2), `lib/ux-keys.ts`(TASK-0a 가 이미 더했다. 3차 `i3.01.date_error` 항목은 지도에서 지우지 않는다), `lib/analytics.ts` 타입(TASK-0a), 사이트맵·llms.txt·메타(spec 5절, 3차 그대로), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 3차 한 달 결과(10,000원·10,333원, 「기준 <n>일」 줄)와 3차 안내문 본문(상한 줄 말고), 눈금 방식 전부, 3차 이벤트(`moveout_view`·`moveout_notice_copy` params 에 `span` 없음·`moveout_to_main_click`·`moveout_pricing_view`·`pricing_view{source}`), 퇴실 입력을 저장하지 않는 것, `/moveout` 의 title·description·h1·JSON-LD, 1·2차와 3차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0004 2·6절, UX-i4-01 명세(brief 4.1절 문구와 Key, 이 task context 사본의 계산·결과 면·본문 틀·동작), analytics-spec EVT-01~06, DESIGN.md(brief 4.6절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i4-002·003·007 이 green 이다(TC-014 를 vitest 로 나눴으면 그것도). 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i4-moveout.test.ts"`.
- [ ] V2 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i4-001·004·005·006·008 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i4-011(EVT-01·03)·TC-i4-012(EVT-02·05)·TC-i4-013(EVT-04)·TC-i4-014(EVT-06)가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout-events.spec.ts"`.
- [ ] V4 (unit): `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts` 가 green 이고 두 달·해 넘김·상한·touched·`isIsoDate` 경계(윤년 2028-02-29, 2026-02-30)를 각각 본다. `git grep -n "date_out_of_range" -- apps/web/lib apps/web/components apps/web/app` 의 결과가 없다.
- [ ] V5 (Key): `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/components apps/web/app` 의 결과가 없고 `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/lib/ux-keys.ts` 는 한 줄 이상이다(지도에는 남고 화면에서만 뗀다, ADR-0004 2절).
- [ ] V6 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4-009"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i4-settlement-month.test.ts'"` 에서 실패가 0 이다(1·2·3차 인수 시험, TASK-0d 가 고친 TC-i3-002·004·012 포함).
- [ ] V7 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V8 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V9 (저장하지 않음·범위): `git grep -n -E "localStorage|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/components/pricing-view.tsx apps/web/app/moveout` 의 결과가 없고(표지는 `lib/moveout-analytics.ts` 에만 있다), `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 에 `apps/web/lib/settlement-file.ts`·`apps/web/components/settlement-file-bar.tsx`·`apps/web/components/settlement/` 가 없다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(ADR-0004 2절, UX-i4-01 1절 계산·결과 면 줄·본문 틀·동작, analytics-spec 해당 이벤트). TC 원문은 `../context/TASK-0d.md` 2·3절, ADR-0004 6절 전문은 `../context/TASK-0a.md` 2절이다. 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.6절.
- TASK-2 와 나란히 돈다. 두 task 의 영향 경로는 겹치지 않는다(TASK-2 는 정산 입력 화면과 `lib/settlement-file.ts` 뿐이다).
- 「통합 흐름 task」 를 따로 두지 않았다(INDEX N절). 그래서 SEO·UI 품질 0건과 운영 빌드·게이트(V7·V8)를 이 task 와 TASK-2 가 각자 본다. 바닥 법적 링크는 1차에 있어 0건을 이 task 범위 안에서 채울 수 있다.
- 남은 위험: 날짜 칸을 글자 칸으로 바꾸면 휴대폰 달력 선택기를 잃는다(UXDR-0004 3절 Negative). span 별 한 번 규칙으로 3차 판정의 `moveout_calc_complete` 이벤트 수가 배포일 앞뒤로 달라진다(ADR-0004 3절 Risks, 판정은 고유 사용자라 뜻은 같다).
