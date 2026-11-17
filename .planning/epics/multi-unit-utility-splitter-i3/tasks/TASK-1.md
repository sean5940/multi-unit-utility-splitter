<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i3-001, REQ-multi-unit-utility-splitter-i3-002, REQ-multi-unit-utility-splitter-i3-005, UX-multi-unit-utility-splitter-i3-01]
tested-by: [TC-multi-unit-utility-splitter-i3-001, TC-multi-unit-utility-splitter-i3-002, TC-multi-unit-utility-splitter-i3-003, TC-multi-unit-utility-splitter-i3-004, TC-multi-unit-utility-splitter-i3-005, TC-multi-unit-utility-splitter-i3-006, TC-multi-unit-utility-splitter-i3-007, TC-multi-unit-utility-splitter-i3-010, TC-multi-unit-utility-splitter-i3-011, TC-multi-unit-utility-splitter-i3-012]
decided-by: [ADR-0003, UXDR-0003, UXDR-0002, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 퇴실 일할 계산 페이지(`/moveout`, UX-i3-01) — 계산·검사·안내 문자 복사·검색 노출·퇴실 페이지 이벤트

## 1. 목적

건물주가 `/moveout` 에서 퇴실 호실 하나의 전기·수도 몫을 눈금이나 거주 일수로 계산하고(AC-i3-001·002·003), 퇴실 정산 안내 문자를 미리 보고 복사하며 실패하면 글 칸에서 직접 복사한다(AC-i3-004·005). 페이지는 정적 내보내기로 제목·설명·본문이 HTML 에 남고 사이트맵에 들어간다(AC-i3-008). 퇴실 페이지에서 나는 지표 이벤트와 동의 뒤 따라잡기도 여기서 만든다.

- 연결되는 brief 능력: REQ-i3-001, REQ-i3-002, REQ-i3-005, UX-i3-01, ADR-0003 2절(계산·안내 문자·검색 노출·지표·동의 뒤 따라잡기·동의 띠), analytics-spec EVT-01·02·03·04·06.
- 끝나면: `/moveout` 이 화면 명세대로 동작하고, 구독 안내 줄과 두 링크(`01.main_link` → `/`, `01.pricing_link` → `/pricing?source=moveout`)가 보인다. 링크를 받는 쪽 처리는 TASK-2 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/moveout.ts`(정수 연산·원 단위 아래 버림, 날짜는 `YYYY-MM-DD` 를 UTC 날짜로만, 오류가 있으면 `incomplete` 보다 `invalid` 먼저, 눈금 오류는 그 공과금 칸이 다 찼을 때만), `apps/web/lib/moveout-notice.ts`(UX-i3-01 1절 본문 틀, 금액은 `formatWon`, 눈금·사용량은 쉼표 없이, `moveoutPageUrl` 은 빈 문자열도 없는 것으로 본다), `apps/web/lib/moveout-analytics.ts`(`markMoveoutReferral`·`consumeMoveoutReferral`·`isOrganicSearchLanding`·`moveoutParams` 전부). 옆에 단위 시험(`lib/moveout.test.ts`·`lib/moveout-notice.test.ts`·`lib/moveout-analytics.test.ts`)을 둔다. `isOrganicSearchLanding` 단위 시험은 검색 엔진 목록 일곱과 하위 도메인, `utm_medium`·`gclid` 제외, 빈 referrer 를 본다(테스트 계획 N절).
  - `apps/web/lib/analytics.ts`: `onConsentChange` 를 채운다(`setConsent` 가 부를 때마다 listener 에 consent 를 넘긴다). 기존 `subscribeConsent`·`track` 동작은 바꾸지 않는다.
  - 화면: `apps/web/app/moveout/page.tsx`(서버 컴포넌트, `metadata` 는 ADR 6절 값 그대로 `title.absolute`·description·canonical `/moveout`·openGraph, `robots` 칸 없음, 머리·계산 방법 절·`WebApplication` JSON-LD 를 서버에서 그린다, h1 하나), `apps/web/components/moveout-calculator.tsx`·`apps/web/components/moveout-notice-panel.tsx`(새로, `'use client'`). 「계산한 곳」 주소는 `moveoutPageUrl(process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL)` 이고 null 이면 클라이언트가 `location.origin + MOVEOUT_PATH` 를 쓴다. `lib/site.ts` 의 `siteUrl()`(기본 주소로 물러선다)을 쓰지 않는다.
  - 퇴실 입력은 메모리에만 둔다(`localStorage`·`sessionStorage`·서버 어디에도 쓰지 않는다). 복사는 2차 `lib/clipboard.ts` 의 `copyText` 를 그대로 쓴다.
  - 동의 띠: `apps/web/components/consent-banner.tsx` 에 선택 prop `dataNote` 하나를 더해 본문 마지막 문장만 바꾼다. 퇴실 페이지가 그 문장을 넘겨 띠를 그린다. 수락 버튼 `data-sdlc-consent="accept"` 와 2차 Key 는 그대로다.
  - 이벤트(동의 뒤에만, `track` 그대로): `moveout_view`·`moveout_organic_view`(마운트 또는 동의가 granted 로 바뀐 순간 페이지 보기당 한 번), `moveout_calc_complete`(처음 ok 가 된 순간 또는 ok 인 채 동의가 granted 로 바뀐 순간 한 번, `moveoutParams`), `moveout_notice_copy`(복사 성공 때만), `moveout_to_main_click`(`01.main_link` 클릭, 같은 순간 `markMoveoutReferral()`). 동의 전 클릭·복사는 쌓지 않고 버린다.
  - 검색 노출: `apps/web/app/sitemap.ts` 에 `/moveout` 을 더하고(`/`·`/pricing`·`/moveout`), `apps/web/app/llms.txt/route.ts` 에 퇴실 공과금 일할 계산기 한 줄과 `/moveout` 주소를 더한다. `robots.ts` 는 그대로다.
  - UX Key: 퇴실 페이지 요소에 이번 에픽 Key 37개를 `data-ux-key`(`uxKeys` 값)로 단다. 되풀이 요소는 전기, 수도 순서다.
- 명시적 제외 (non-goals): 정산 입력 화면(`/`)의 퇴실 링크와 `moveout_main_calc_start`, 가격 화면의 `source=moveout` 처리와 `moveout_pricing_view`·`moveout_preregister_submit`, `lib/plan.ts`(TASK-2). `SettlementInput`·`splitBill`·`buildNoticeText`·저장 키(`muus.settlement.v1`·`muus.draft.v1`). 인수 시험·시험 설정(QA), CI 정의(인프라), `firebase.json`·`firestore.rules`, 패키지 추가, `/privacy`·`/operator` 페이지.
- 건드리면 회귀 나는 것: 동의 띠를 쓰는 정산 입력 화면의 띠 문장(2차 그대로여야 한다), 2차 이벤트 이름·횟수·params, `layout.tsx` 바닥 법적 링크, `/`·`/pricing` 의 title·description 과 `/` 의 FAQPage JSON-LD, 사이트맵의 `/notice` 제외, 1·2차 인수 시험 전체.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0003 2·6절, UX-i3-01 명세(brief 4.1절 문구와 Key, 이 task context 사본의 본문 틀·동작), analytics-spec EVT-01·02·03·04·06, DESIGN.md(brief 4.7절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i3-002·006·010 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i3-moveout.test.ts test/acceptance/i3-build.test.ts"`.
- [ ] V2 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i3-001·003·004·005·007 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i3-011(EVT-01·06)·TC-i3-012(EVT-02·03)가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout-events.spec.ts"`.
- [ ] V4 (unit): `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts` 가 green 이고, `isOrganicSearchLanding` 시험이 검색 엔진 일곱(하위 도메인 포함)·`utm_medium`·`gclid`·빈 referrer 를 각각 본다.
- [ ] V5 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i3-*'"` 에서 실패가 0 이다(1·2차 인수 시험).
- [ ] V6 (static, SEO): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one` 없음). `apps/web/out/moveout.html` 에 `application/ld+json` 블록이 있다.
- [ ] V7 (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V8 (저장하지 않음): `git grep -n -E "localStorage|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/app/moveout` 의 결과가 없다(`sessionStorage` 표지는 `lib/moveout-analytics.ts` 에만 있다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-1.md`(TC 원문, ADR-0003 2·6절, UX-i3-01 1절 계산·본문 틀·동작·문서 머리, analytics-spec 해당 이벤트). 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.6·4.7절.
- `01.main_link` 클릭의 `markMoveoutReferral`·`moveout_to_main_click` 과 `01.pricing_link` 의 href 는 이 task 가 단다. 그 링크를 받아 내는 이벤트와 가격 화면 처리는 TASK-2 이고, 그 흐름을 보는 TC-008·009·013·014 는 TASK-2 의 `tested-by` 다.
- 호실 이름이 비어도 계산한다(ADR-0003 N절 상류 확인 요청의 구현 기본값 (가)). 그때 몫 라벨은 「퇴실 몫」, 안내 문자 첫 줄은 「퇴실 공과금 정산 안내」 다. 답이 바뀌면 다음 증분에서 고친다.
- 남은 위험: 첫 방문 동의 띠가 하단에 붙어 「안내 문자 복사」 를 가릴 수 있다. 본문 아래 여백으로 피한다. 날짜 칸은 `<input type="date">` 의 `value` 만 쓴다(ADR-0003 3절 Risks).
