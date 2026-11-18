<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i6-001, REQ-multi-unit-utility-splitter-i6-002, UX-multi-unit-utility-splitter-i6-01, UX-multi-unit-utility-splitter-i6-02]
tested-by: [TC-multi-unit-utility-splitter-i6-001, TC-multi-unit-utility-splitter-i6-002, TC-multi-unit-utility-splitter-i6-003, TC-multi-unit-utility-splitter-i6-004, TC-multi-unit-utility-splitter-i6-005, TC-multi-unit-utility-splitter-i6-006]
decided-by: [ADR-0006, UXDR-0006, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 월별 정산 이력 입구·이력 머리 구독 안내 창·입구 이벤트와 사전 등록 파생 이벤트(UX-i6-01·02)

## 1. 목적

안내문을 만든 뒤와 「다음 달 정산 시작」 뒤에 하단 고정 바 맨 위 줄에 잠긴 「월별 정산 이력」 입구를 두고, 누르면 2차 한도 창을 공용 부품으로 옮긴 구독 안내 창을 이력 머리 문구로 연다(AC-i6-001·002). 동의한 사용자에게 입구 노출·클릭과 `pricing_view{source:'history'}` 를 보내고(AC-i6-003·004, EVT-01·02), 클릭 뒤 30분 안의 사전 등록에 `history_preregister_submit` 을 붙인다(EVT-03).

- 연결되는 brief 능력: REQ-i6-001·002, UX-i6-01·02, ADR-0006 2절(입구가 보이는 때, 노출 이벤트, 입구를 누르면, 창, MET-02 파생), analytics-spec EVT-01~04.
- 끝나면: 정산 입력·안내문 화면이 UX-i6-01·02 명세대로 입구와 창을 보이고, 동의한 사용자의 입구 노출·클릭·이력 뒤 사전 등록이 analytics-spec 대로 이벤트를 낸다. 계산·안내문·정산 파일·가격·구독 기능 목록은 5차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/analytics.ts` 의 `trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 본문(동의 granted·측정 ID 조건, 저장소를 못 쓰면 조용히 건너뛴다). 옆 단위 시험 `apps/web/lib/analytics.test.ts` 에 경우를 더한다.
  - 새 부품: `apps/web/components/history-door.tsx`(`HistoryDoor`·`HISTORY_DOOR_LABEL`·`HISTORY_DOOR_BADGE`, 첫 effect 에서 ref 로 한 번 `trackHistoryDoorView`), `apps/web/components/subscribe-dialog.tsx`(`SubscribeDialog`·변형 limit·history·`HISTORY_DIALOG_TITLE`·`HISTORY_DIALOG_DESC`). 2차 `apps/web/components/settlement/limit-dialog.tsx` 는 이 부품으로 옮기고 지우거나 얇은 감싸개로 둔다(context 사본 4절).
  - 정산 입력 화면: `apps/web/components/settlement/settlement-form.tsx`(필요하면 `bottom-bar.tsx`). `handleStartNextMonth` 에서 입구 상태를 켜고 하단 바 맨 위 줄에 `i6.01.history_door`, 누르면 `trackHistoryDoorClick('next_month')` 뒤 history 변형 창, 닫으면 포커스를 입구로. 한도 창은 limit 변형으로 바꾸되 여는 쪽 이벤트·닫은 뒤 「호실 추가」 포커스는 그대로.
  - 안내문 화면: `apps/web/components/notice-card.tsx`(선택 prop `onGenerated`, 복사 성공 갈래에서만), `apps/web/components/notice/notice-view.tsx`(입구 상태, 「PDF 인쇄」 핸들러가 상태를 켠 다음 `printNotices`, 「PDF 인쇄」 위 줄에 `i6.02.history_door`, history 변형 창). 옆 단위 시험 `apps/web/components/notice-card.test.ts`.
  - 사전 등록 파생: `apps/web/components/pricing/prereg-form.tsx` 의 성공 갈래에서 `preregister_submit` 바로 뒤 `hasRecentHistoryDoorClick()` 이면 `history_preregister_submit{plan}`. 옆 단위 시험 `apps/web/components/pricing/prereg-form.test.ts`.
  - UX Key: 이번 에픽 Key 6개를 `data-ux-key`(`uxKeys` 값)로 단다. 창 틀·가격·구독 시작·닫기는 2차 Key 그대로.
- 명시적 제외 (non-goals): 가격 화면 노출 묶음(`components/pricing-view.tsx` 의 `sendPricingPageView`·마운트 effect)·다른 탭 동의 따라잡기·가격 화면 동의 띠(`app/pricing/page.tsx`)(TASK-2), `lib/ux-keys.ts`(TASK-0a), `lib/notice.ts`·`lib/print.ts`·`lib/storage.ts`·`lib/split.ts`·정산 파일, 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)와 `components/consent-banner.tsx`, 입구 표지 저장(ADR 4절 대안 A 기각), 창 안 이메일 칸, 가격·구독 기능 문구, 사이트맵·llms.txt·메타(spec 5절), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 2차 무료 한도 창(머리 문구·Key·`aria-labelledby`·`unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}`·닫은 뒤 「호실 추가」 포커스·`subscribe_intent_click`), 5차 「다음 달 정산 시작」(참고 문구·`next_month_start`·표지), `notice_generate`·첫 안내문 시각·인쇄 순서(이벤트 다음 `window.print()`), 복사 실패 글 칸, 인쇄 결과(입구가 안 찍힘), `preregister_submit`·`moveout_preregister_submit`, 하단 바 높이에 따른 본문 여백, 1~5차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0006 2·6절, UX-i6-01·02 명세(brief 4.1·4.2절 문구와 Key, 이 task context 사본 2절 동작), analytics-spec EVT-01~04, DESIGN.md(brief 4.7절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i6-005 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i6-history-door.test.ts"`.
- [ ] V2 (integration, Playwright, 화면): 같은 검증의 Playwright 실행에서 TC-i6-001·002 가 green 이다(must AC-i6-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i6-history-door.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i6-003(EVT-01·02)·TC-i6-004(EVT-01·02)·TC-i6-006(EVT-03·04)이 green 이다(must AC-i6-003·004, AC-i6-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i6-history-door-events.spec.ts"`.
- [ ] V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/notice-card.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 저장소를 못 쓸 때 `trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 이 던지지 않는 경우, 측정 ID 가 없을 때 세션 표지를 쓰지 않는 경우, 복사 실패 때 `onGenerated` 를 부르지 않는 경우, 표지 없을 때 `history_preregister_submit` 을 보내지 않는 경우를 각각 본다.
- [ ] V5 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i6-007"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i6-pricing-consent.test.ts'"` 에서 실패가 0 이다(1~5차 인수 시험 포함, 특히 2차 한도 창·안내문·인쇄 시험과 5차 다음 달 시험).
- [ ] V6 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V7 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V8 (범위·이벤트 자리): `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 에 `apps/web/components/pricing-view.tsx`·`apps/web/app/pricing/`·`apps/web/components/consent-banner.tsx`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/notice.ts`·`apps/web/lib/print.ts` 가 없고, `git grep -n "unit_limit_hit" -- apps/web/components/subscribe-dialog.tsx apps/web/components/history-door.tsx` 의 결과가 없다(창과 입구는 한도 이벤트를 보내지 않는다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(ADR-0006 2절 해당 부연, UX-i6-01·02 1절, analytics-spec EVT-01~04, 지금 코드의 자리). TC 원문은 `../context/TASK-0d.md` 2절, ADR-0006 6절 전문은 `../context/TASK-0a.md` 2절이다. 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.2·4.7절.
- TASK-2 와 나란히 돈다. 두 task 가 고치는 파일은 겹치지 않는다(이 task 는 `prereg-form.tsx`, TASK-2 는 `pricing-view.tsx`·`app/pricing/page.tsx`). `hasRecentHistoryDoorClick` 은 TASK-0a 가 스텁으로 두어 TASK-2 가 기다리지 않는다.
- ADR 6절 자리와 지금 코드의 차이(안내문 화면 부품이 `components/notice/notice-view.tsx`, 사전 등록 이벤트가 `components/pricing/prereg-form.tsx`, 한도 창이 `components/settlement/limit-dialog.tsx`)는 context 사본 4절대로 지금 자리에 둔다.
- 「통합 흐름 task」 를 따로 두지 않았다(INDEX N절). 그래서 SEO·UI 품질 0건과 운영 빌드·게이트(V6·V7)를 이 task 와 TASK-2 가 각자 본다. 바닥 법적 링크는 1차에 있어 0건을 이 task 범위 안에서 채울 수 있다.
- 남은 위험: 동의를 정하지 않은 채 그려진 입구를 같은 방문에서 동의 뒤 누르면 클릭만 남는다(ADR-0006 3절 Risks). 하단 바가 두 줄이 되어 정산 입력 화면에서 호실 목록이 보이는 높이가 44px 남짓 준다(UXDR-0006 Negative).
