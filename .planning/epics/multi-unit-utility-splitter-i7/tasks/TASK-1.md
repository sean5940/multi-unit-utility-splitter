<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i7-001, REQ-multi-unit-utility-splitter-i7-002, UX-multi-unit-utility-splitter-i7-01]
tested-by: [TC-multi-unit-utility-splitter-i7-001, TC-multi-unit-utility-splitter-i7-002, TC-multi-unit-utility-splitter-i7-003, TC-multi-unit-utility-splitter-i7-004, TC-multi-unit-utility-splitter-i7-005, TC-multi-unit-utility-splitter-i7-006, TC-multi-unit-utility-splitter-i7-007]
decided-by: [ADR-0007, UXDR-0007, UXDR-0006, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 달 중간 입주·퇴실 입구·달 중간 머리 구독 안내 창·보임 기준 노출과 클릭 이벤트·사전 등록 파생 이벤트(UX-i7-01)

## 1. 목적

정산 입력 화면의 호실 목록 아래(참고 금액 문장 다음)에 잠긴 「달 중간 입주·퇴실 날짜 반영」 입구를 늘 두고, 누르면 구독 안내 창을 달 중간 머리 문구로 연다(AC-i7-001·002). 동의한 사용자에게 입구가 절반 이상 처음 보인 순간(동의 전에 보였으면 같은 방문의 동의 순간) 노출을 한 번, 누를 때마다 클릭과 `pricing_view{source:'midmonth'}` 를 보내고(AC-i7-003·004·005, EVT-01·02), 클릭 뒤 30분 안의 사전 등록에 `midmonth_preregister_submit` 을 붙인다(EVT-03).

- 연결되는 brief 능력: REQ-i7-001·002, UX-i7-01, ADR-0007 2절(자리, 노출의 보임 판정과 동의, 누름, 창, MET-02 파생), analytics-spec EVT-01~04.
- 끝나면: 정산 입력 화면이 UX-i7-01 명세대로 입구와 창을 보이고, 입구 노출·클릭·클릭 뒤 사전 등록이 analytics-spec 대로 이벤트를 낸다. 계산·정산 파일·가격·구독 기능 목록·6차 이력 입구는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/analytics.ts` 의 `createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 본문(`canTrack()` 조건, 저장소를 못 쓰면 조용히 건너뛴다, context 사본 4절). 옆 단위 시험 `apps/web/lib/analytics.test.ts` 에 경우를 더한다.
  - 새 부품: `apps/web/components/midmonth-door.tsx`(`MidmonthDoor`·`MIDMONTH_DOOR_LABEL`·`MIDMONTH_DOOR_BADGE`, ref 에 둔 tracker, IntersectionObserver threshold 0.5 와 없을 때 마운트 갈래, `onConsentChange` 의 `this_tab` granted 구독, 언마운트 때 해제). 옆 단위 시험 `apps/web/components/midmonth-door.test.ts`(새로).
  - 창: `apps/web/components/subscribe-dialog.tsx` 의 `SubscribeVariant` 에 `{ kind: "midmonth" }`, `MIDMONTH_DIALOG_TITLE`·`MIDMONTH_DIALOG_DESC`, 머리 두 줄 세 갈래와 midmonth 의 `aria-describedby`(context 사본 4절).
  - 정산 입력 화면: `apps/web/components/settlement/settlement-form.tsx`. 참고 금액 문장 바로 다음(퇴실 링크 문단 앞)에 입구를 조건 없이 그리고, 누르면 `trackMidmonthDoorClick()` 뒤 `setDialog({ kind: "midmonth" })`, 닫으면 포커스를 입구로. 옆 단위 시험 `apps/web/components/settlement/settlement-form.test.ts`.
  - 사전 등록 파생: `apps/web/components/pricing/prereg-form.tsx` 의 성공 갈래에서 `preregister_submit` 뒤 `hasRecentMidmonthDoorClick()` 이면 `midmonth_preregister_submit{plan}`. 옆 단위 시험 `apps/web/components/pricing/prereg-form.test.ts`.
  - UX Key: 이번 에픽 Key 3개를 `data-ux-key`(`uxKeys` 값)로 단다. 창 틀·가격·구독 시작·닫기는 2차 Key 그대로.
- 명시적 제외 (non-goals): `lib/ux-keys.ts`(TASK-0a), 6차 이력 입구(`components/history-door.tsx`)와 그 이벤트, 가격 화면 노출 묶음(`components/pricing-view.tsx`·`app/pricing/`), 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)와 `components/consent-banner.tsx`, 다른 탭 동의 노출 따라잡기(spec N절), 날짜 입력·창 안 이메일 칸, 퇴실 페이지, 가격·구독 기능 문구, 사이트맵·llms.txt·메타(spec 5절), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 2차 무료 한도 창(머리 문구·Key·`aria-labelledby`·`unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}`·닫은 뒤 「호실 추가」 포커스·`subscribe_intent_click`), 6차 이력 창(머리 문구·`aria-describedby`·`pricing_view{source:'history'}`·닫은 뒤 이력 입구 포커스), 6차 이력 입구 자리(하단 바), 5차 「다음 달 정산 시작」(참고 문구·`next_month_start`·표지), `calc_start`·`cycle_return`, 정산 파일 버튼 줄, `preregister_submit`·`history_preregister_submit`·`moveout_preregister_submit`, 하단 바 높이에 따른 본문 여백, 1~6차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0007 2·6절, UX-i7-01 명세(brief 4.1절 문구와 Key, 이 task context 사본 2절 동작), analytics-spec EVT-01~04, DESIGN.md(brief 4.5절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i7-007 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i7-midmonth-door.test.ts"`.
- [ ] V2 (integration, Playwright, 화면): 같은 검증의 Playwright 실행에서 TC-i7-001·002 가 green 이다(must AC-i7-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i7-003(EVT-01·02)·TC-i7-004(EVT-01·02)·TC-i7-005·TC-i7-006(EVT-03·04)이 green 이다(must AC-i7-003·004·005, AC-i7-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door-events.spec.ts"`.
- [ ] V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/midmonth-door.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 측정 ID 가 없을 때 tracker 가 `sent` 를 켜지 않고 세션 표지를 쓰지 않는 경우, 저장소를 못 쓸 때 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않는 경우, `other_tab` 동의로는 `midmonth_door_view` 를 보내지 않는 경우, IntersectionObserver 가 없을 때 마운트 때 보인 것으로 치는 경우, 언마운트 뒤 같은 탭 동의에 보내지 않는 경우, 표지 없을 때 `midmonth_preregister_submit` 을 보내지 않는 경우를 각각 본다.
- [ ] V5 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 에서 실패가 0 이다(1~6차 인수 시험 포함, 특히 2차 한도 창·6차 이력 입구와 창·5차 다음 달·2차 사전 등록 시험).
- [ ] V6 (static, SEO·UI 품질, plan-infra-08): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V7 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V8 (범위·이벤트 자리): `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 에 `apps/web/lib/ux-keys.ts`·`apps/web/components/history-door.tsx`·`apps/web/components/pricing-view.tsx`·`apps/web/app/pricing/`·`apps/web/components/consent-banner.tsx`·`apps/web/test/`·`apps/web/e2e/` 가 없고, `git grep -n "unit_limit_hit" -- apps/web/components/midmonth-door.tsx apps/web/components/subscribe-dialog.tsx` 의 결과가 없다(입구와 창은 한도 이벤트를 보내지 않는다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(ADR-0007 2절 결정과 부연, UX-i7-01 1절·5절, analytics-spec EVT-01~04, 지금 코드의 자리). TC 원문은 `../context/TASK-0d.md` 2절, ADR-0007 6절 전문은 `../context/TASK-0a.md` 2절이다. 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.4·4.5절.
- ADR 6절 자리·이름과 지금 코드의 차이(창 변형 타입이 `SubscribeVariant`, 창은 `open` prop 없이 열 때만 그림, 사전 등록 이벤트가 `components/pricing/prereg-form.tsx`)는 context 사본 4절대로 지금 코드에 맞춘다.
- lite 경로 구현 task 는 화면 하나에 하나가 기준이라 이 task 하나에 모았다(INDEX N절). 그래서 「통합 흐름 task」 를 따로 두지 않고 SEO·UI 품질 0건과 운영 빌드·게이트(V6·V7)를 이 task 가 본다. 바닥 법적 링크는 1차에 있어 0건을 이 task 범위 안에서 채울 수 있다.
- 남은 위험: 입구가 절반 넘게 보이기 전에 키보드로 눌리면 클릭이 노출보다 먼저 난다(ADR-0007 3절 Risks). 다른 탭 동의 방문의 노출은 따라잡지 않는다(spec N절). 이 둘은 시험 대상이 아니다.
