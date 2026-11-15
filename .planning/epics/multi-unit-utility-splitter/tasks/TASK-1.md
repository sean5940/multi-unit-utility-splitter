<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: multi-unit-utility-splitter
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-001, REQ-multi-unit-utility-splitter-003, REQ-multi-unit-utility-splitter-004, UX-multi-unit-utility-splitter-01]
tested-by: [TC-multi-unit-utility-splitter-001, TC-multi-unit-utility-splitter-002, TC-multi-unit-utility-splitter-003, TC-multi-unit-utility-splitter-004, TC-multi-unit-utility-splitter-005, TC-multi-unit-utility-splitter-006, TC-multi-unit-utility-splitter-010, TC-multi-unit-utility-splitter-014, TC-multi-unit-utility-splitter-015, TC-multi-unit-utility-splitter-016, TC-multi-unit-utility-splitter-017]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크

## 1. 목적

건물주가 `/` 에서 고지서 총액과 호실 눈금을 넣고 세 방식으로 호실 금액을 바로 보며(AC-001·002·003), 호실 4개에서 구독 안내 창을 보고(AC-006), 다시 열어 다음 달 정산을 시작한다(AC-008). 같은 task 에서 웹 venture 기본 세 가지(SEO 파일, 지표 이벤트와 동의 띠, 바닥 법적 링크) 가운데 첫 화면 몫을 모두 심는다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 세 기본 task 를 이 task 와 TASK-2 에 나눠 담았다.

- 연결되는 brief 능력: REQ-001(호실별 금액 계산), REQ-003 앞쪽(무료 한도 창), REQ-004(브라우저 저장·다음 달 정산), UX-01, analytics-spec EVT-01·03·04·05(dialog)·07, PRD 5절 SEO.
- 끝나면: `/` 하나로 계산·저장·다음 달 정산·한도 창·동의 띠가 동작하고 `out/index.html` 이 검색 엔진용 메타·JSON-LD·바닥 링크를 갖는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직: `apps/web/lib/split.ts`(ADR 2절 정수 식, 나머지 원 규칙, 오류 셋), `lib/format.ts`, `lib/storage.ts`(localStorage 완결 정산·sessionStorage draft, `nextMonthInput`·`nextMonth`), `lib/analytics.ts`(동의 전 gtag 미적재, 거절 뒤 미전송, 동의 전 이벤트 버림, `track`, `cycle_return` 판단). 각 파일 옆 단위 시험(`lib/*.test.ts`)은 이 task 가 더해도 된다.
  - 화면: `apps/web/app/page.tsx` 와 그 하위 컴포넌트(`apps/web/components/settlement/**`), `components/consent-banner.tsx`, 한도 대화 창(`role=dialog`, 포커스 가두기, ESC·닫기·바깥 누르기, 닫으면 「호실 추가」 로 포커스). 문구는 context 사본의 UX-01 3절 그대로, 요소마다 `data-ux-key`.
  - 공용 틀: `apps/web/app/layout.tsx`(`lang="ko"`, `metadataBase` = `SDLC_SITE_URL` → `SITE_BASE_URL` → `https://hosil-utility-split.web.app` 순, 바닥에 `/privacy`·`/operator` 링크, 동의 띠는 UX-01 에만), `app/globals.css`(DESIGN.md 토큰).
  - 검색 노출: `app/page.tsx` 의 `metadata`(제목에 서비스 이름 「호실 공과금 정산기」 와 계산기임을 밝힘, 설명, Open Graph 제목·설명·이미지 `apps/web/public/og.png`), `/` 의 JSON-LD(`WebApplication` + `FAQPage`, FAQ 는 세 배분 방식과 원 단위 나머지 규칙, UX-01 문장과 같은 사실만), `app/sitemap.ts`(`/`·`/pricing`), `app/robots.ts`(`/notice` 제외, 검색 봇 막지 않음, `Sitemap:` 줄), `app/llms.txt/route.ts`(`dynamic = 'force-static'`).
- 명시적 제외 (non-goals): `/notice`·`/pricing` 화면과 그 메타(TASK-2), `lib/notice.ts`·`clipboard.ts`·`preregister.ts`, `firestore.rules`, `/privacy`·`/operator` 페이지 자체(S6 가 만든다), 인수 시험·시험 설정 파일 수정(QA, TASK-0d 몫), Firebase 설정(인프라, TASK-0c 몫), 패키지 추가.
- 건드리면 회귀 나는 것: TASK-0a 의 `lib/ux-keys.ts`(Key 값)와 `package.json` 스크립트. 「안내문 만들기」·「월/연 구독 시작」 은 `/notice`·`/pricing?plan=<plan>` 으로 이동만 하고 그 화면 구현은 건드리지 않는다.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: ADR-0001 2·6절, UXDR-0001, UX-01 명세, analytics-spec, DESIGN.md(brief 4.5절).

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners `vitest-acceptance` 실행에서 TC-002·003·005·014 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/split.test.ts test/acceptance/storage.test.ts"`.
- [ ] V2 (integration, Playwright 화면): 검증의 tc_runners `playwright-e2e` 실행에서 TC-001·004·006·010·015 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/settlement.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): TC-016(EVT-01 `calc_start`, 동의 전·거절 뒤 `dataLayer` 없음과 `googletagmanager.com` 요청 0건)·TC-017(EVT-07 `cycle_return`)이 green 이다. 손으로는 V2 명령의 파일을 `e2e/settlement-events.spec.ts` 로 바꿔 돌린다.
- [ ] V4 (static, SEO): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 의 결과에 `sitemap_missing`·`sitemap_base_mismatch`·`robots_missing`·`robots_no_sitemap`·`robots_blocks_search_bot`·`llms_missing`·`title_missing`·`title_missing_service_name`·`description_missing`·`og_missing`·`jsonld_missing`·`faq_missing`·`static_text_empty`·`legal_link_missing` 코드가 하나도 없다. `page_*` 코드는 `/pricing` 몫이라 TASK-2 가 닫는다.
- [ ] V5 (static, 바닥 링크): V4 결과에 `legal_link_missing` 이 없고 `apps/web/out/index.html` 에 `href="/privacy"` 와 `href="/operator"` 가 있다. `out/robots.txt` 에 `Disallow: /notice` 가 있다.
- [ ] V6 (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 이 task 가 만든 `app/page.tsx`·`app/layout.tsx`·`components/**` 경로에 위반 0건이다.
- [ ] V7: `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-1.md`(TC 원문, ADR-0001 2·6절, UX-01 1절, analytics-spec 1·2절). 화면 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.4·4.5절.
- `limit_start_*` 를 누르면 `subscribe_intent_click` 뒤 `/pricing?plan=<plan>` 으로 이동하는 것까지가 이 task 몫이다. 이 흐름을 끝까지 보는 TC-019 는 `/pricing` 이 필요해 TASK-2 의 tested-by 에 있다.
- 남은 위험: OG 이미지 `public/og.png` 는 DESIGN.md 색으로 만든 단순 그림이면 된다. 브랜드 그림이 따로 정해지지 않았다.
