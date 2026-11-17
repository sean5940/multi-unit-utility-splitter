<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-i2-001, REQ-multi-unit-utility-splitter-i2-002, UX-multi-unit-utility-splitter-i2-02, UX-multi-unit-utility-splitter-i2-03]
tested-by: [TC-multi-unit-utility-splitter-i2-001, TC-multi-unit-utility-splitter-i2-002, TC-multi-unit-utility-splitter-i2-003, TC-multi-unit-utility-splitter-i2-004, TC-multi-unit-utility-splitter-i2-006, TC-multi-unit-utility-splitter-i2-007, TC-multi-unit-utility-splitter-i2-008, TC-multi-unit-utility-splitter-i2-013, TC-multi-unit-utility-splitter-i2-014, TC-multi-unit-utility-splitter-i2-015]
decided-by: [ADR-0002, UXDR-0002, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 안내문(UX-i2-02)·가격과 사전 등록(UX-i2-03), Firestore 규칙, 1차 Key 이름 지우기, 통합 흐름과 배포 전 검사

## 1. 목적

건물주가 호실별 근거 안내문을 문자로 복사하거나(실패하면 글 칸에서 직접 복사) PDF 로 인쇄하고(AC-i2-001·002·003), 한도 창에서 고른 요금제로 가격 화면에 와 사전 등록 이메일을 저장한다(AC-i2-005·006). 무료 한도 창에서 가격 화면까지 이어지는 흐름(AC-i2-004 의 구독 시작)도 여기서 닫는다. 이 task 는 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 1차 Key 이름을 지워 ADR-0002 끝 상태를 만들고, 1차·2차 인수 시험 전체와 S6 가 배포 전에 거르는 검사(seo_static·ui_lint 0건, 운영 빌드)를 여기서 본다.

- 연결되는 brief 능력: REQ-i2-001, REQ-i2-002, UX-i2-02, UX-i2-03, ADR-0002 2절(안내문·복사·인쇄·고른 요금제·사전 등록), analytics-spec EVT-02·03·04·05·06.
- 끝나면: 안내문 복사·인쇄와 사전 등록이 동작하고 `uxKeys` 가 이번 에픽 Key 53개만 가지며 빌드 산출물이 SEO 정적 검사를 0건으로 통과한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직: `apps/web/lib/notice.ts`(UX-i2-02 1절 본문 틀 그대로, 공용분 줄·나머지 원 줄은 조건부), `lib/clipboard.ts`(`navigator.clipboard.writeText` 만, 거절이면 false, `execCommand` 로 다시 시도하지 않는다), `lib/print.ts`(`notice_generate`(pdf) 뒤 `window.print()`), `lib/plan.ts`, `lib/preregister.ts`(ADR-0002 2절 순서, `@firebase/app`·`@firebase/firestore` 를 `/pricing` 에서 동적 import, 동적 import 실패는 `server`, `PREREGISTER_TIMEOUT_MS` 제한, 에뮬레이터 주소는 1차처럼 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST`). 옆 단위 시험은 더해도 된다.
  - 화면: `apps/web/app/notice/**`·`apps/web/components/notice-card.tsx`·`apps/web/components/notice/**`(UX-i2-02, `robots: { index: false }`, 카드마다 복사 성공 `role=status` 3초·실패 `role=alert` 와 `readonly` 글 칸 펼치기·포커스·전체 선택, 인쇄 스타일 `@media print` 로 머리·버튼·하단 바·복사 문구·글 칸 숨김과 카드마다 `break-after: page`). 첫 안내문 생성 시각 `muus.first_notice_at.v1` 은 처음 `notice_generate` 를 보낼 때 쓴다.
  - 화면: `apps/web/app/pricing/**`·`apps/web/components/pricing-view.tsx`·`apps/web/components/pricing/**`(UX-i2-03, 고른 요금제 표지 「고른 요금제」 와 `aria-current="true"`, 형식 오류·저장 실패(연결 끊김·서버 실패 한 문구)·loading(`aria-busy`)·done 상태, 실패해도 이메일을 지우지 않는다). `useSearchParams` 는 `Suspense` 경계 안에서만 읽고 화면 제목 `h1`·출시 예정 문장·가격 줄은 경계 밖에 두어 정적 HTML 에 남긴다(seo_static `page_h1_not_one`·`static_text_empty` 를 피한다).
  - 저장소 루트 `firestore.rules`: 지금 스텁(모두 거부)을 ADR-0001 규칙(`preregistrations` create 만, 필드 `email`·`plan`·`createdAt` 셋, email 254자 이하 문자열 + 형식 정규식, 나머지 거부)으로 채운다. `plan` 은 `'monthly'|'yearly'|null` 이다.
  - Key: 위 화면의 `data-ux-key` 를 이번 에픽 이름으로 바꾸고, 모든 화면·시험이 옮겨진 것을 확인한 뒤 `apps/web/lib/ux-keys.ts` 에서 1차 이름 46개를 지우며 `apps/web/lib/ux-keys.test.ts` 를 이번 53개(01 35·02 8·03 10)·앞머리 `ux.multi_unit_utility_splitter_i2.` 로 고친다.
  - 이벤트: `notice_generate`(복사 성공 sms·인쇄 직전 pdf, `units`=호실 수), `pricing_view`(source=page, 지금 그대로), `preregister_submit`(저장 성공에만, `plan ?? 'none'`, 이메일 값 없음). `track` 은 1차 `lib/analytics.ts` 를 그대로 부른다.
- 명시적 제외 (non-goals): `/` 화면·`lib/settlement-file.ts`·`split.ts`·`storage.ts`·`analytics.ts` 동작 변경(예외 하나: TC-i2-014·006 이 기대는 한도 창의 `/pricing?plan=<plan>` 이동이 어긋나면 그 줄만 고치고 PR 「먼저 볼 곳」 에 적는다), 인수 시험·시험 설정(QA), CI 정의(인프라), `firebase.json`, 패키지 추가, `/privacy`·`/operator` 페이지(S6 가 만든다), 검색 노출 파일 내용 변경(ADR-0002 N절, 이번 증분이 바꾸지 않는다).
- 건드리면 회귀 나는 것: TASK-1 의 TC-i2-005·009~012·016, 1차 TC-001~020 전체(같은 빌드에서 함께 돈다), `layout.tsx` 바닥 링크, `sitemap.ts`(`/notice` 를 넣지 않는다), `/pricing` 의 고유 title·description(1차 값).

## 3. 의존성

- 선행 task: TASK-1(흐름 TC-i2-001·003·004·006·013·014 가 `/` 의 이번 에픽 Key(`01.notice_open`·`01.limit_start_*`)에서 시작한다. 1차 이름을 지우려면 UX-i2-01 화면 코드가 먼저 옮겨져 있어야 한다).
- 외부 자원·결정: ADR-0002 2·3·6절, ADR-0001 보안 규칙(1차 사본), UX-i2-02·03 명세(brief 4.2·4.3절), analytics-spec, 등록부 「Firestore 에뮬레이터」.

## 4. 검증 기준

- [ ] V1 (integration, vitest·에뮬레이터): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i2-002·007 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i2-notice.test.ts test/acceptance/i2-pricing.test.ts"`.
- [ ] V2 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i2-001·003·004·006·008 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i2-notice.spec.ts e2e/acceptance/i2-pricing.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-i2-013(EVT-02)·TC-i2-014(EVT-03·04·05)·TC-i2-015(EVT-05·06)가 green 이다.
- [ ] V4 (회귀, 인수 시험 전체): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test"` 에서 실패가 0 이다. 2차 TC-i2-001~016 과 1차 TC-001~020(보안 규칙 1차 TC-013, 안내문 1차 TC-007·008·009·018, 가격 1차 TC-011·012·019·020 포함)이 모두 green 이다.
- [ ] V5 (1차 Key 이름 지우기): `git grep -n -E "multiUnitUtilitySplitter0[123]|ux\.multi_unit_utility_splitter\.0[123]" -- apps/web/app apps/web/components apps/web/lib apps/web/e2e apps/web/test` 의 결과가 없고, `cd apps/web && npx vitest run lib/ux-keys.test.ts` 가 Key 53개(01 35·02 8·03 10)와 앞머리 `ux.multi_unit_utility_splitter_i2.` 를 보며 green 이다.
- [ ] V6 (static, SEO 0건): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`legal_link_missing`·`page_h1_not_one`·`page_title_duplicate` 포함). `apps/web/out/notice.html` 에 `noindex` 가 있고 `apps/web/out/pricing.html` 에 `<h1` 이 하나 있다.
- [ ] V7 (static, UI 품질 0건): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V8 (운영 빌드): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).
- [ ] V9 (배포 뒤 확인 준비): 저장소 루트 `firebase.json` 의 `firestore.rules` 키가 이 task 가 채운 `firestore.rules` 를 가리킨다(지금 그렇다, 고치지 않는다). TC-i2-017(device_manual, `phase: post_deploy`)은 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-2.md`(TC 원문, ADR-0002 2·3·6절 해당 줄, UX-i2-02 1절 본문 틀과 동작, UX-i2-03 1절, analytics-spec 해당 이벤트, 보안 규칙). 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.2·4.3·4.6절.
- lite 규칙(구현 task 1~2, 게이트 뺀 묶음 다섯)과 흐름 TC(UX-i2-01 Key 에서 시작) 때문에 TASK-0m 뒤에 나란히 서는 task 가 없다. 이 task 가 「통합 흐름 task 하나만 나머지 전부에 기댈 수 있다」 의 그 task 다(INDEX N절).
- 웹 venture 기본 셋: SEO 파일 0건 확인(V6), 바닥 법적 링크(V6 의 `legal_link_missing` 없음), 지표 이벤트(V3)를 이 task 가 본다.
- 남은 위험: `@firebase/app` 두 판 문제(ADR-0002 3절 Risks 첫 줄)는 에뮬레이터 시험(TC-i2-006·007·008)이 정적 빌드로 저장 성공을 볼 때 드러난다. 그래도 운영 배포에서만 보이는 꼴은 TC-i2-017(사람)이 본다. S6 가 Firestore 규칙을 배포하지 않으면 운영 사전 등록이 늘 실패한다(1차 배포 리포트에 기록이 없다). S6 전에 사람이 확인한다.
