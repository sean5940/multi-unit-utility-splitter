<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261119-002, REQ-epic-20261119-003, REQ-epic-20261119-004, UX-epic-20261119-01, UX-epic-20261119-02, UX-epic-20261119-03]
tested-by: [TC-epic-20261119-002, TC-epic-20261119-003, TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-010]
decided-by: [ADR-0008, UXDR-0008, UXDR-0007, UXDR-0006, UXDR-0005, UXDR-0002]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 공통 틀 `PageShell`(머리줄·동의 띠·본문·하단 바), 첫 페인트 전 `data-consent` 로 가르는 하단 바 고정, 폭 600·960 의 넓은 화면 구성(UX-epic-20261119-01·02·03)

## 1. 목적

정산 입력·안내문·가격 화면(과 퇴실 페이지)을 `PageShell` 하나로 싸서 머리줄(서비스 이름) → 동의 띠 → 본문 → 하단 바 순서와 내용 틀 폭(최대 1120px)을 한 곳에서 정한다. 동의 띠를 머리줄 아래 흐름 안으로 올려 위에 붙이고, `<head>` 부트 스크립트가 정한 `<html data-consent>` 와 CSS 로 하단 바를 흐름 안(pending)이나 화면 아래 고정(decided)으로 놓는다(REQ-epic-20261119-003, AC-005·006). 폭 960 이상에서 정산 입력은 두 단, 안내문은 세 열, 가격은 두 단으로 놓는다(REQ-epic-20261119-002, AC-003·004). 계산·문구·입구·창·이벤트는 그대로다(REQ-epic-20261119-004, AC-007·008). TASK-1 이 놓은 색 위에서 대비·포커스 링 TC(AC-002)도 이 task 뒤에 green 이 된다.

- 연결되는 brief 능력: REQ-epic-20261119-002·003·004, AC-epic-20261119-002~008, ADR-0008 2절 「공통 틀」·「넓은 화면」·「동의 띠와 하단 바」·「기능·이벤트 불변」·「UX Key」 와 6절, UXDR-0008 2절, 화면 명세 UX-epic-20261119-01·02·03 1절(context 사본 3절), analytics-spec EVT-01~03.
- 끝나면: 세 화면이 화면 명세대로 폭 375·1280 에서 보이고, 첫 방문 첫 화면의 고정 요소가 동의 띠 하나이며, 띠에 답하면 하단 바가 화면 아래에 고정되고 보던 내용이 제자리에 남는다. 이벤트 이름·매개변수·시점은 7차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직(TASK-0a 스텁 채우기): `apps/web/lib/consent-layout.ts` 의 `consentLayoutFor`·`applyConsentLayout`·`CONSENT_BOOT_SCRIPT`·`scrollCompensation`·`useRootSizeVar` 본문(context 사본 2절 ADR 6절 주석대로). 옆 단위 시험 `apps/web/lib/consent-layout.test.ts`(새로).
  - 새 부품: `apps/web/components/site-header.tsx`(`SiteHeader`), `apps/web/components/page-shell.tsx`(`PageShell`·`PageShellProps`), `apps/web/components/action-bar.tsx`(`ActionBar`·`ActionBarProps`). 지금의 `components/settlement/bottom-dock.tsx`(`BottomDock`, `--dock-h`)는 `ActionBar` 로 바꾸고 지운다.
  - `apps/web/components/consent-banner.tsx`: 첫 렌더(정적 HTML 포함)는 늘 띠를 그리고(`data-consent-band`, `position: sticky; top: 0`, Key `01.consent_band`·`01.consent_text`), 마운트 뒤 동의가 정해져 있으면 DOM 에서 뺀다. 동의·거절·다른 탭 변경 때 ADR-0005 포커스 규칙 → `<main>` top 재기 → 띠 빼기 → `applyConsentLayout` → layout effect 에서 `window.scrollBy(0, scrollCompensation(before, after))`. `useRootSizeVar(ref, '--consent-band-h')`. 2차 Key(`i2.01.consent_reject`·`i2.01.consent_accept`)와 `data-sdlc-consent="accept"`, `loadGtag()` 마운트 effect, `dataNote` prop 은 그대로다.
  - `apps/web/app/layout.tsx`: `<head>` 에 `<script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} />`. metadata 는 그대로.
  - `apps/web/app/globals.css`: 폭 기준점 `mid` 600px·`wide` 960px(Tailwind v4 `@theme` 의 breakpoint), 치수 변수 `--content-max: 1120px`·`--bill-col: 344px`·`--prereg-col: 448px`, `html[data-consent="decided"]` 규칙(띠 숨김, 바 `position: fixed; bottom: 0; left: 0; right: 0`), `scroll-padding-top`·`scroll-padding-bottom`·본문 아래 여백, `body { overflow-anchor: none }`, 인쇄 때 머리줄·동의 띠·하단 바 숨김. 옛 `--dock-h` 규칙과 30rem 한 단 폭(`--container-content`)을 지운다. 구독 안내 창의 폭(지금 `max-w-content` 30rem)은 창 전용 값으로 따로 남긴다. TASK-1 이 넣은 색 변수는 값 그대로 둔다(TC-002 가 어긋난 대비 쌍을 잡으면 그 쌍만 DESIGN.md 표 안에서 고친다).
  - 화면: `apps/web/app/page.tsx`·`components/settlement/settlement-form.tsx`·`components/settlement/unit-row.tsx`·`components/settlement/bottom-bar.tsx`(화면 01. `PageShell`·`ActionBar` 로 싸기, h1 `01.screen_title`·호실 h2 `01.unit_title`·바 「합계」 `01.bar_total_label`, 고지서 단과 호실 단 grid, 600 이상 호실 줄 한 줄 표, 화면 제목 줄 오른쪽 버튼 셋, 하단 바를 입력·동의와 상관없이 늘 그리기), `apps/web/app/notice/page.tsx`·`components/notice/notice-view.tsx`·`components/notice-card.tsx`(화면 02. h1 `02.screen_title` 을 결과 없음 화면에도, 안내문 한 열/두 열/세 열 grid, 결과가 있을 때만 `ActionBar`), `apps/web/app/pricing/page.tsx`·`components/pricing-view.tsx`·`components/pricing/*.tsx`(화면 03. h1 `03.screen_title`, 960 이상 가격표·목록 단 + 64px + 448px 사전 등록 단, 하단 바 없음), `apps/web/app/moveout/page.tsx`·`components/moveout-calculator.tsx`(`PageShell consentNote={3차 문장}` 로 싸기만. 배치는 3·4차 그대로), `components/site-footer.tsx`(내용 틀 폭과 왼쪽 선 맞추기, 고정된 바 밑에 깔리지 않게).
  - 옆 단위 시험(`apps/web/components/**/*.test.ts`): 띠·바 자리와 첫 렌더가 바뀌어 깨지는 것을 맞춘다. 새 부품 시험을 더한다.
- 명시적 제외 (non-goals): `lib/ux-keys.ts`(TASK-0a), 색 변수 값·`lib/theme.ts`·`app/og.png/route.ts`(TASK-1), `lib/split.ts`·`storage.ts`·`notice.ts`·`analytics.ts`·`preregister.ts` 와 `AnalyticsEvent`(바꾸지 않는다), `SubscribeDialog`·`HistoryDoor`·`MidmonthDoor` 의 동작·문구·Key·이벤트, 동의 띠·입구·가격 문구, 퇴실 페이지의 넓은 화면 배치(spec 6절 다음 증분), 테마 전환 스위치, 사이트맵·robots·llms.txt·메타·JSON-LD(spec 5절), 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가.
- 건드리면 회귀 나는 것: 문서 순서(DOM·Tab 순서는 어느 폭에서나 화면 명세 1절 「폭 구간」 순서. CSS grid 로만 자리를 바꾼다), 이력 입구 노출이 마운트 순간 한 번(6차), 달 중간 입구 노출이 절반 이상 보인 순간 한 번(7차), 다른 탭 동의 때 띠 닫힘과 포커스 이동(5·6차), `calc_start`·`notice_generate`·`pricing_view` 시점, 구독 안내 창 닫은 뒤 포커스 복귀, 정산 파일 버튼 줄, 인쇄 쪽 나눔, 첫 화면 정적 HTML 의 h1 하나와 본문 글(`seo_static`), 바닥 법적 링크, 1~7차 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-1(같은 부품 파일의 색 클래스와 `globals.css` 색 변수·전경색 포커스 링. TC-002·006 이 그 위에서 green 이 된다).
- 외부 자원·결정: ADR-0008 2·6절, 화면 명세 UX-epic-20261119-01·02·03, UXDR-0008, DESIGN.md Layout·Components(brief 4.9절), analytics-spec EVT-01~03.

## 4. 검증 기준

- [ ] V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-epic-20261119-010 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/epic-20261119-consent-layout.test.ts"`.
- [ ] V2 (integration, Playwright, 폭 1280): 같은 검증의 Playwright 실행에서 TC-epic-20261119-003·004 가 green 이다(must AC-epic-20261119-003·004). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-wide.spec.ts"`.
- [ ] V3 (integration, Playwright, 폭 375 고정 요소): 같은 실행에서 TC-epic-20261119-005·006 이 green 이다(must AC-epic-20261119-005·006). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-fixed.spec.ts"`.
- [ ] V4 (integration, Playwright, 대비·포커스 링): 같은 실행에서 TC-epic-20261119-002 가 green 이다(must AC-epic-20261119-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-contrast.spec.ts"`.
- [ ] V5 (integration, Playwright, 기능·지표 이벤트 불변): 같은 실행에서 TC-epic-20261119-007 과 TC-epic-20261119-008(EVT-epic-20261119-01·02·03)이 green 이다(must AC-epic-20261119-007·008). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-unchanged.spec.ts"`.
- [ ] V6 (unit): `cd apps/web && npx vitest run lib/consent-layout.test.ts components` 가 green 이고 새 단위 시험이 다음을 각각 본다. `consentLayoutFor` 세 값, `scrollCompensation` 반환값, `applyConsentLayout` 뒤 `<html>` 속성, `CONSENT_BOOT_SCRIPT` 를 저장 값(없음·granted·denied·깨진 값·읽기 예외)별로 실행한 뒤의 속성과 gtag 를 싣지 않는 것, `ResizeObserver` 가 없을 때 `useRootSizeVar` 가 던지지 않는 것, `ConsentBanner` 가 첫 렌더에 띠를 그리고 동의가 정해진 저장소에서는 마운트 뒤 띠가 DOM 에 없는 것, 정산 입력 화면의 하단 바가 입력이 없고 동의를 정하지 않았을 때도 그려지는 것, 안내문 화면에 결과가 없으면 `02.action_bar` 가 없는 것.
- [ ] V7 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 에서 실패가 0 이다(1~7차 인수 시험과 TC-epic-20261119-001~010 전부. 특히 5·6차 다른 탭 동의, 6차 이력 입구 Tab·포커스·안내문 밀림 없음, 7차 달 중간 입구 노출, 2차 인쇄 쪽 나눔).
- [ ] V8 (static, SEO·UI 품질, plan-infra-08): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V9 (운영 빌드·게이트): `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부(ADR-0008 7절 CIC-0029~0031 명령. release.json `build.command` 가 그 가운데 있다)가 green 이다.
- [ ] V10 (범위·불변): `git diff --name-only epic/epic-20261119...HEAD` 에 `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/analytics.ts`·`apps/web/lib/split.ts`·`apps/web/lib/storage.ts`·`apps/web/lib/notice.ts`·`apps/web/lib/preregister.ts`·`apps/web/lib/theme.ts`·`apps/web/app/og.png/`·`apps/web/app/sitemap.ts`·`apps/web/app/robots.ts`·`apps/web/package.json` 이 없다. `git grep -n -E "BottomDock|--dock-h" -- apps/web/app apps/web/components` 의 결과가 없다. 부트 스크립트가 측정을 싣지 않는 것은 V1(TC-010)과 V6 단위 시험이 본다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-2.md`(ADR-0008 2절 결정과 부연, Risks, 화면 명세 셋의 1절 「폭 1280」·「폭 구간」·「고정 요소」, analytics-spec EVT-01~03, 지금 코드의 자리와 ADR 6절과의 차이). TC 원문과 ADR 6절 관측 방법은 `../context/TASK-0d.md` 2·5절, ADR-0008 6절 시그니처 전문은 `../context/TASK-0a.md` 2절, 상태·문구·Key 표와 DESIGN.md 는 `../brief.md` 4.1~4.3·4.8·4.9절이다.
- ADR 6절 자리·이름과 지금 코드의 차이(가격 화면의 h1 과 틀이 `components/pricing-view.tsx` 가 아니라 `app/pricing/page.tsx`, 안내문 화면 부품이 `components/notice/notice-view.tsx`, 서비스 이름 상수가 `SITE_NAME` 과 TASK-0a 의 `SERVICE_NAME`, 하단 바 틀이 `BottomDock`, 결과 없음 안내문 화면에 h1 이 없음, 빈 첫 화면에서 하단 바를 그리지 않는 `showBar`)는 context 사본 5절대로 지금 코드에 맞춘다.
- 이 task 가 마지막 구현 task 라 「통합 흐름 task」 를 따로 두지 않고 SEO·UI 품질 0건과 운영 빌드·게이트(V8·V9)를 이 task 가 본다. 바닥 법적 링크는 1차에 있어 0건을 이 task 범위 안에서 채울 수 있다.
- 폭 375 동의 띠가 다섯 줄을 넘어 고정 요소 높이 합이 166px 를 넘으면 문구나 글자 크기를 줄여 맞추지 않고 멈춘다(`BLOCK_REASON=spec_gap`, ADR-0008 3절 Risks 둘째 줄, UXDR-0008 N절).
- 1~7차 인수 시험(QA 소유)이 새 배치 때문에 깨지면 그 시험을 고치지 않는다(소유 밖). 통과시키려고 띠나 바를 옛 자리에 남기지도 않는다(ADR-0008 6절 끝). 깨지는 시험 이름과 단언을 PR 에 적고 멈춘다. 계획 세션이 찾아본 바로는 깨질 곳이 없다(`../context/TASK-0d.md` 6절).
- 남은 위험: 스크롤 여백을 포커스 이동에 반영하지 않는 브라우저(Safari)는 인수 시험이 못 본다. S5 화면 검토가 한 번 본다. 배치가 바뀌어 달 중간 입구가 첫 화면 안에 드는 방문이 늘 수 있다(7차 MET-01 분모, spec N절). 시험 대상이 아니다.
