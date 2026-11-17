<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i3-003, REQ-multi-unit-utility-splitter-i3-004, UX-multi-unit-utility-splitter-i3-02, UX-multi-unit-utility-splitter-i3-03]
tested-by: [TC-multi-unit-utility-splitter-i3-008, TC-multi-unit-utility-splitter-i3-009, TC-multi-unit-utility-splitter-i3-013, TC-multi-unit-utility-splitter-i3-014]
decided-by: [ADR-0003, UXDR-0003, UXDR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 정산 입력 화면 퇴실 링크(UX-i3-02)·가격 화면 `source=moveout`(UX-i3-03)·파생 이벤트, 통합 흐름과 배포 전 검사

## 1. 목적

정산 입력 화면에서 퇴실 페이지로 가고 퇴실 페이지에서 본 정산기로 돌아오는 길을 닫고(AC-i3-006), 퇴실 페이지의 구독 안내 링크로 연 가격 화면이 들어온 곳을 알아 돌아가기를 퇴실 페이지로 보내며(AC-i3-007), MET-02·04 를 재는 파생 이벤트를 낸다. 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 1·2·3차 인수 시험 전체와 S6 가 배포 전에 거르는 검사(seo_static·ui_lint 0건, 운영 빌드)를 여기서 본다.

- 연결되는 brief 능력: REQ-i3-003, REQ-i3-004, UX-i3-02, UX-i3-03, ADR-0003 2절(서로 잇기·파생 이벤트), analytics-spec EVT-04·05·07·08.
- 끝나면: `/` ↔ `/moveout` 링크가 돌고, `/pricing?source=moveout` 이 `pricing_view{source:'moveout'}`·`moveout_pricing_view` 를 내고 돌아가기가 `/moveout` 이며, 그 화면의 사전 등록 성공이 `moveout_preregister_submit` 을 낸다. source 없이 연 가격 화면과 정산 입력 화면 동작은 2차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/plan.ts`: `parsePricingSource` 를 채운다(`'moveout'` 말고는 `null`).
  - 정산 입력 화면: `apps/web/app/page.tsx`·`apps/web/components/settlement/**` 가운데 필요한 곳. 참고 금액 문장 아래(첫 방문이면 호실 면 아래) 본문 맨 끝에 「달 중간에 나가는 호실이 있으면」 + 링크 `02.moveout_link`(「퇴실 일할 계산기」, href `/moveout`) 한 줄. `calc_start` 를 보내는 자리(지금 `components/settlement/settlement-form.tsx`)에서 `consumeMoveoutReferral()` 이 true 면 `moveout_main_calc_start`(같은 params)를 함께 한 번 보낸다. 표지가 없으면 `calc_start` 의 횟수·params 는 그대로다.
  - 가격 화면: `apps/web/app/pricing/page.tsx`·`apps/web/components/pricing-view.tsx`·`apps/web/components/pricing/**`. `Suspense` 안에서 `useSearchParams().get('source')` 를 `parsePricingSource` 로 읽는다. source 가 moveout 이면 마운트 때 `pricing_view{source:'moveout'}` 와 `moveout_pricing_view` 를 한 번씩 보내고(`pricing_view{source:'page'}` 는 보내지 않는다), 「계산으로 돌아가기」(2차 Key `03.pricing_back`)의 href 가 `/moveout` 이며, 사전 등록 성공 때 `preregister_submit` 에 더해 `moveout_preregister_submit{plan: plan ?? 'none'}` 을 보낸다. 아니면 2차 그대로(href `/`, `source:'page'`). 정적 HTML 의 h1·출시 예정 문장·가격 줄은 `Suspense` 밖에 둔다(돌아가기 링크를 경계 안으로 옮기면 fallback 은 href `/` 다). 화면 문구·Key 는 2차 그대로다.
  - ADR-0003 6절의 `PricingView(props: { plan; source? })` 시그니처는 지금 코드(`PricingView()` 가 `useSearchParams` 를 스스로 읽는다)와 다르다. 둘 중 어느 꼴로 두든 동작이 위와 같으면 되고, 고른 꼴을 PR 「먼저 볼 곳」 에 적는다.
- 명시적 제외 (non-goals): 퇴실 페이지(`/moveout`)와 `lib/moveout*.ts` 동작(TASK-1. 이 task 의 TC 가 퇴실 페이지 쪽 결함으로 지면 그 줄만 고치고 PR 「먼저 볼 곳」 에 적는다), 가격 안내 문구·「출시되면 열리는 것」 목록, 2차 이벤트 이름·뜻, 인수 시험·시험 설정(QA), CI 정의(인프라), `firebase.json`·`firestore.rules`, 패키지 추가.
- 건드리면 회귀 나는 것: 2차 TC-i2-012·014·015·016(`calc_start`·`pricing_view{source:'page'}`·`preregister_submit`·한도 창 `/pricing?plan=` 이동과 고른 요금제 표지), 2차 Key 의 순서·개수(퇴실 링크는 본문 끝), `/pricing` 의 title·description·h1, TASK-1 의 TC-i3-001~007·010~012.

## 3. 의존성

- 선행 task: TASK-1(이 task 의 TC 가 모두 퇴실 페이지 `01.main_link`·`01.pricing_link` 와 퇴실 입력 칸에서 시작하고, `consumeMoveoutReferral` 이 TASK-1 이 채운 `lib/moveout-analytics.ts` 를 쓴다).
- 외부 자원·결정: ADR-0003 2·6절, UX-i3-02·03 명세(brief 4.2·4.3절), analytics-spec EVT-04·05·07·08, 등록부 「Firestore 에뮬레이터」.

## 4. 검증 기준

- [ ] V1 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i3-008·009 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"`.
- [ ] V2 (integration, 지표 이벤트): 같은 실행에서 TC-i3-013(EVT-04·05)·TC-i3-014(EVT-07·08, 에뮬레이터)가 green 이다.
- [ ] V3 (회귀, 인수 시험 전체): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test"` 에서 실패가 0 이다. 3차 TC-i3-001~014, 2차 TC-i2-001~016, 1차 TC-001~020 이 모두 green 이다.
- [ ] V4 (static, SEO 0건): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`legal_link_missing` 포함). `apps/web/out/pricing.html` 에 `<h1` 이 하나 있다.
- [ ] V5 (static, UI 품질 0건): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V6 (운영 빌드): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).
- [ ] V7 (배포 뒤 확인 준비): TC-i3-015(device_manual, `phase: post_deploy`)는 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다. 저장소 루트 `firebase.json` 의 `firestore` 설정이 `firestore.rules` 를 가리키는지 확인만 한다(고치지 않는다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-2.md`(TC 원문, ADR-0003 2·6절 해당 줄, UX-i3-02·03 1절, analytics-spec 해당 이벤트, 테스트 계획 5절 회귀 보존).
- 이 task 가 「통합 흐름 task 하나만 나머지 전부에 기댈 수 있다」 의 그 task 다(INDEX N절). 웹 venture 기본 셋은 1차가 만들었고 이 task 가 SEO 0건(V4, 바닥 법적 링크 포함)과 UI 품질(V5)을 다시 본다. 지표 이벤트는 V2 와 TASK-1 V3.
- 남은 위험: S6 가 Firestore 데이터베이스·보안 규칙을 배포하지 않으면 운영 `moveout_preregister_submit` 이 0 이다(ADR-0003 3절 Risks 첫 줄). 배포 전 확인은 S6 몫이고 TC-i3-015 가 배포 뒤 본다.
