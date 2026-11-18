<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i5-004, UX-multi-unit-utility-splitter-i5-02]
tested-by: [TC-multi-unit-utility-splitter-i5-012, TC-multi-unit-utility-splitter-i5-013]
decided-by: [ADR-0005, UXDR-0005, UXDR-0003]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 다른 탭 동의를 `onConsentChange` 로 알리고 동의 띠 닫기·퇴실 페이지 `moveout_view` 따라잡기(UX-i5-02)

## 1. 목적

같은 브라우저의 다른 탭에서 동의·거절하면 열려 있던 탭의 동의 띠를 닫고, 퇴실 페이지는 그 방문의 `moveout_view` 를 아직 보내지 않았으면 한 번 보낸다(AC-i5-005). 동의 전에 끝낸 계산(`moveout_calc_complete`)은 다른 탭 동의로 따라잡지 않는다.

- 연결되는 brief 능력: REQ-i5-004, UX-i5-02, ADR-0005 2절 「다른 탭 동의」·6절 `onConsentChange`·`ConsentOrigin`·`ConsentBanner`·`MoveoutCalculator`.
- 끝나면: `onConsentChange` 리스너가 `(consent, 'this_tab' | 'other_tab')` 으로 불리고, 다른 탭 granted 면 이 탭에도 gtag 를 싣는다. 동의 띠는 어느 탭의 변경이든 닫히고 포커스가 띠 안이면 페이지 `h1` 로 간다. 정산 입력·가격 화면은 노출 이벤트를 따라잡지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics.ts` 의 동의 리스너 자리: 브라우저에서 처음 읽힐 때 `window` 에 `storage` 리스너 하나(키 `muus.consent.v1`, 새 값 `granted`·`denied` 만, null·다른 값 무시), granted 면 `loadGtag()` 뒤 리스너를 `(consent, 'other_tab')` 로 부르고 저장소에는 쓰지 않는다. 같은 탭 `setConsent` 는 `(consent, 'this_tab')`. 서버 렌더(`window` 없음)에서는 달지 않는다. 옆 단위 시험 `apps/web/lib/analytics.test.ts` 에 경우를 더한다.
  - `apps/web/components/consent-banner.tsx`: `onConsentChange` 를 구독해 어느 탭이든 동의가 정해지면 띠를 닫고, 닫기 직전 `document.activeElement` 가 띠 안이면 페이지 `main h1` 으로 포커스를 옮긴다(`tabIndex` 가 없으면 옮기기 직전에 `-1` 을 단다, context 사본 3절).
  - `apps/web/components/moveout-calculator.tsx`: `onConsentChange((consent, origin))` 로 granted 면 이번 페이지 보기에서 아직 안 보냈을 때만 `moveout_view`(3차 organic 규칙 포함) 한 번. `other_tab` 동의 순간의 결과로 `moveout_calc_complete`(와 `moveout_calc_two_month`)를 따라잡지 않는다(context 사본 3절). `this_tab` 은 3·4차 그대로.
  - 필요하면 `apps/web/app/moveout/page.tsx` 의 `h1` 에 `tabIndex={-1}`.
- 명시적 제외 (non-goals): 정산 입력 화면(`components/settlement/**`)·가격 화면(`pricing-view.tsx`)·안내문 화면의 이벤트와 다음 달 함수 넷(TASK-1), `lib/storage.ts`·`lib/split.ts`·`lib/notice.ts`, `lib/ux-keys.ts`(이번 증분 퇴실 페이지에 새 Key 가 없다), 동의 띠 문구·모양, 퇴실 계산·안내 문자, 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 같은 탭 동의·거절(2차 동의 띠 시험, 3차 동의 시험, 4차 TC-i4-013 `moveout_view` 한 번, 4차 같은 탭 동의 뒤 `moveout_calc_complete` 따라잡기), `subscribeConsent` 를 쓰는 `SettlementForm` 의 하단 바 표시, 동의 전·거절에 gtag 를 싣지 않는 것, `/moveout` 의 title·description·h1 글·JSON-LD, 1~4차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-1 에 기대지 않는다(서로의 심볼을 import 하지 않고 `lib/analytics.ts` 안에서도 다른 함수를 고친다).
- 외부 자원·결정: ADR-0005 2·6절, UX-i5-02 명세(brief 4.2절), UXDR-0005 부연 「다른 탭 동의」.

## 4. 검증 기준

- [ ] V1 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i5-012 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-consent-tab.spec.ts"`.
- [ ] V2 (integration, vitest): 같은 검증에서 TC-i5-013 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i5-consent-tab.test.ts"`.
- [ ] V3 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts` 가 green 이고, 다른 탭 `storage` 이벤트(granted·denied·null·다른 키)마다 리스너 호출과 `origin`, 다른 탭 granted 때 저장소에 다시 쓰지 않음, 해제 뒤 불리지 않음을 각각 본다.
- [ ] V4 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i5-*'"` 에서 실패가 0 이다(1~4차 인수 시험, 특히 4차 TC-i4-011·013 과 3차 동의 시험. 이번 에픽 TASK-1 몫 TC 는 TASK-1 이 머지되기 전 red 라 뺀다).
- [ ] V5 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V6 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V7 (범위): `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 의 경로가 `apps/web/lib/analytics.ts`·`apps/web/lib/analytics.test.ts`·`apps/web/components/consent-banner.tsx`·`apps/web/components/moveout-calculator.tsx`·`apps/web/app/moveout/` 아래뿐이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-2.md`(ADR-0005 2절 「다른 탭 동의」, UX-i5-02 1절, 지금 코드에서 본 것). TC 원문은 `../context/TASK-0d.md` 2절(TC-012·013), ADR-0005 6절 전문은 `../context/TASK-0a.md` 2절이다. 화면 상태와 DESIGN.md 는 `../brief.md` 4.2·4.7절.
- TASK-1 과 나란히 돈다. 함께 고치는 파일은 `apps/web/lib/analytics.ts` 하나이고 고치는 자리가 다르다(INDEX N절).
- 「통합 흐름 task」 를 따로 두지 않아 SEO·UI 품질 0건과 운영 빌드·게이트(V5·V6)를 이 task 도 본다(INDEX N절).
- 남은 위험: 저장소가 막힌 브라우저에서는 `storage` 이벤트가 오지 않아 띠가 남고 따라잡지 못한다(ADR-0005 3절 Risks, 4차와 같은 동작). 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꾸는 경우의 따라잡기는 ADR 이 정했지만 AC 밖이라 TC 가 없다. 정산 입력 화면 띠도 함께 닫혀 그 화면의 하단 바 표시가 바뀔 수 있다(`consentDecided`).
