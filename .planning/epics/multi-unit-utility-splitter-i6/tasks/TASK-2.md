<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i6-003, UX-multi-unit-utility-splitter-i6-03]
tested-by: [TC-multi-unit-utility-splitter-i6-007, TC-multi-unit-utility-splitter-i6-008]
decided-by: [ADR-0006, UXDR-0006, UXDR-0005]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 가격 화면 동의 띠와 다른 탭 동의 뒤 `pricing_view` 한 번 따라잡기(`sendPricingPageView`, UX-i6-03)

## 1. 목적

가격 화면의 마운트 노출 묶음을 `sendPricingPageView` 하나로 모으고, 같은 브라우저의 다른 탭에서 동의하면 열려 있던 가격 화면이 그 방문에서 아직 보내지 않은 노출 묶음을 그 방문의 `source` 로 한 번 보낸다(AC-i6-005). 가격 화면에 하단 쿠키 동의 띠를 붙여 다른 탭 동의·거절 때 띠가 닫히게 한다(UX-i6-03 empty·default·rejected).

- 연결되는 brief 능력: REQ-i6-003, UX-i6-03, ADR-0006 2절 「가격 화면 다른 탭 동의」·6절 `pricing-view.tsx`.
- 끝나면: 동의를 정하지 않고 연 가격 화면 아래에 동의 띠가 있고, 다른 탭 동의면 띠가 닫히며 `pricing_view`(page 또는 moveout)와 딸린 파생 이벤트가 한 번 난다. 다른 탭 거절이면 띠만 닫힌다. 이미 동의한 방문의 마운트 노출은 5차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/pricing-view.tsx`: TASK-0a 스텁 `sendPricingPageView(source, now?)` 에 지금 마운트 묶음(`pricing_view{source}`, `next_month_pricing_view{source}`, source moveout 이면 `moveout_pricing_view`·`hasRecentMoveoutCalc(now)` 일 때 `moveout_calc_pricing_view`)을 옮긴다. 마운트 effect 는 `getConsent() === 'granted'` 면 부르고 ref 에 보냈다고 적는다. `onConsentChange((consent, origin))` 구독: `other_tab` 이고 granted 이고 아직 안 보냈으면 그 방문의 source 로 한 번, 언마운트 때 해제. `this_tab`·denied 는 보내지 않는다.
  - `apps/web/app/pricing/page.tsx`: 하단에 `BottomDock` 안 `ConsentBanner`(기본 문구)를 붙인다(context 사본 4절). 필요하면 `h1` 에 `tabIndex={-1}`.
- 명시적 제외 (non-goals): 이력 입구·구독 안내 창·정산 입력·안내문 화면(TASK-1), 사전 등록 이벤트(`components/pricing/prereg-form.tsx`, TASK-1), `lib/analytics.ts`(동의 리스너는 5차 그대로 쓴다), `components/consent-banner.tsx`·`components/settlement/bottom-dock.tsx` 의 동작·문구, 가격·구독 기능 문구, 가격 화면 title·description·h1 글·사이트맵(spec 5절), `lib/ux-keys.ts`(이 화면에 새 Key 가 없다), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 2·3·4·5차 가격 화면 마운트 노출(`pricing_view{source:'page'|'moveout'}`·`moveout_pricing_view`·`moveout_calc_pricing_view`·`next_month_pricing_view` 가 한 번씩), 같은 탭 동의 때 따라잡지 않음(2차), `?plan=` 고른 요금제 표지, 사전 등록 폼(이메일·완료·저장 실패), 동의한 방문에서 띠가 안 보임, 동의 전·거절에 gtag 를 싣지 않음, `/pricing` 정적 HTML 의 SEO(title·description·h1 하나), 1~5차 인수 시험(특히 5차 TC-i5-009·012·013).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-1 에 기대지 않는다(서로의 심볼을 import 하지 않고 고치는 파일이 다르다).
- 외부 자원·결정: ADR-0006 2·6절, UX-i6-03 명세(brief 4.3절), UXDR-0006 부연 「가격 화면」, UXDR-0005 부연 「다른 탭 동의」.

## 4. 검증 기준

- [ ] V1 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i6-007 이 green 이다(should AC-i6-005). 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i6-pricing-consent.spec.ts"`.
- [ ] V2 (integration, vitest): 같은 검증에서 TC-i6-008 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i6-pricing-consent.test.ts"`.
- [ ] V3 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i6-00[1-6]"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i6-history-door.test.ts'"` 에서 실패가 0 이다(1~5차 인수 시험, 특히 2차 가격·사전 등록 시험, 3·4차 퇴실 가격 링크 시험, 5차 TC-i5-009·012·013. 이번 에픽 TASK-1 몫 TC 는 TASK-1 이 머지되기 전 red 라 뺀다).
- [ ] V4 (static): `cd apps/web && npm run build` 뒤 `apps/web/out/pricing.html` 에 `<h1` 이 한 번이고 title 이 빌드 전과 같은 「구독 안내 - 」 로 시작한다. `git grep -n "useEffect" -- apps/web/components/pricing-view.tsx` 로 찾은 마운트 effect 안에 `track(` 직접 호출이 없고 `sendPricingPageView` 를 부른다.
- [ ] V5 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V6 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V7 (범위): `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 의 경로가 `apps/web/components/pricing-view.tsx`·`apps/web/app/pricing/` 아래뿐이다(옆 단위 시험을 더했으면 `apps/web/components/pricing-view.test.ts` 도).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-2.md`(ADR-0006 2절 「가격 화면 다른 탭 동의」, UX-i6-03 1절, analytics-spec 2절 해당 줄, 지금 코드에서 본 것). TC 원문은 `../context/TASK-0d.md` 2절(TC-007·008), ADR-0006 6절 전문은 `../context/TASK-0a.md` 2절이다. 화면 상태와 DESIGN.md 는 `../brief.md` 4.3·4.7절.
- 가격 화면에 동의 띠를 붙이는 일은 ADR-0006 2절이 「띠 닫기와 띠 안 포커스를 h1 로 옮기는 일은 ADR-0005 `ConsentBanner` 가 이미 한다」 고 적어 띠가 이미 있다고 본 것을 지금 코드에 맞춘 것이다. 지금 `/pricing` 에는 띠가 없고 UX-i6-03 empty 상태와 TC-007 이 띠를 요구한다(context 사본 4절).
- TASK-1 과 나란히 돈다. 고치는 파일이 겹치지 않는다(INDEX N절).
- 「통합 흐름 task」 를 따로 두지 않아 SEO·UI 품질 0건과 운영 빌드·게이트(V5·V6)를 이 task 도 본다(INDEX N절).
- 남은 위험: 저장소가 막힌 브라우저에서는 `storage` 이벤트가 오지 않아 띠가 남고 따라잡지 못한다(ADR-0006 3절 Risks). 동의하지 않은 채 가격 화면을 연 사용자는 이제 띠를 보고 그 자리에서 동의할 수 있는데, 같은 탭 동의는 2차대로 그 방문의 노출을 따라잡지 않는다. 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꾸는 경우의 따라잡기는 ADR 이 정했지만 AC 밖이라 TC 가 없다.
