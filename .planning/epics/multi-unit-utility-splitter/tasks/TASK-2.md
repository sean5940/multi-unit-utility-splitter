<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: multi-unit-utility-splitter
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-multi-unit-utility-splitter-002, REQ-multi-unit-utility-splitter-003, UX-multi-unit-utility-splitter-02, UX-multi-unit-utility-splitter-03]
tested-by: [TC-multi-unit-utility-splitter-007, TC-multi-unit-utility-splitter-008, TC-multi-unit-utility-splitter-009, TC-multi-unit-utility-splitter-011, TC-multi-unit-utility-splitter-012, TC-multi-unit-utility-splitter-013, TC-multi-unit-utility-splitter-018, TC-multi-unit-utility-splitter-019, TC-multi-unit-utility-splitter-020]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인

## 1. 목적

계산 결과로 세입자별 안내문을 문자 복사·PDF 인쇄로 내고(AC-004·005), 한도 창에서 넘어온 가격 화면에서 사전 등록 이메일을 받는다(AC-007). 이 task 는 모든 구현 task 에 기대는 마지막 통합 흐름 task 라 `/` → `/notice`, `/` → `/pricing` 흐름 TC 와 S6 가 배포 전에 거르는 검사(seo_static·ui_lint 0건, 운영 빌드)를 여기서 닫는다.

- 연결되는 brief 능력: REQ-002, REQ-003 뒤쪽, UX-02, UX-03, analytics-spec EVT-02·04·05(page)·06, PRD 5절(안내문 noindex).
- 끝나면: 건물주가 안내문을 복사·인쇄하고 출시 알림을 신청할 수 있으며 빌드 산출물이 SEO 정적 검사를 0건으로 통과한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 로직: `apps/web/lib/notice.ts`(UX-02 1절 본문 틀, 나머지 원 줄, 공용분 줄), `lib/clipboard.ts`, `lib/preregister.ts`(형식 검사 → `navigator.onLine` 거짓이면 offline → Firestore `addDoc` 10초 제한, 운영 설정은 `/__/firebase/init.json`, `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 에뮬레이터, `/pricing` 에서만 동적 import). 각 파일 옆 단위 시험은 더해도 된다.
  - 화면: `apps/web/app/notice/**`(UX-02, `robots: { index: false }`, 인쇄 스타일 카드당 한 쪽 `break-after: page`, 머리·버튼·하단 바 숨김), `apps/web/app/pricing/**`(UX-03, loading·error·offline·done 상태, 고유 title·description, h1 하나). 화면 전용 컴포넌트는 `apps/web/components/notice/**`·`components/pricing/**`.
  - 저장소 루트 `firestore.rules`(ADR 2절: `preregistrations` create 만, 필드 `email`·`plan`·`createdAt` 셋, email 254자 이하 문자열 + 형식 정규식, 나머지 전부 거부).
  - 이벤트: `notice_generate`(복사 성공·인쇄 직전, 처음이면 `muus.first_notice_at.v1` 기록), `pricing_view`(source=page), `preregister_submit`(성공에만, 이메일 값 없음). `track` 은 TASK-1 의 `lib/analytics.ts` 를 그대로 부른다.
- 명시적 제외 (non-goals): `/` 화면·`lib/split.ts`·`storage.ts`·`analytics.ts` 동작 변경(예외는 하나다. TC-019 가 기대는 한도 창의 `/pricing?plan=<plan>` 이동이 어긋나면 그 이동 줄만 고치고 PR 「먼저 볼 곳」 에 적는다), 인수 시험·시험 설정 파일 수정(QA, TASK-0d 몫), Firebase 설정 파일(인프라, TASK-0c 몫), 패키지 추가, `/privacy`·`/operator` 페이지.
- 건드리면 회귀 나는 것: TASK-1 의 TC-001~006·010·014~017(같은 빌드에서 함께 돈다), `layout.tsx` 바닥 링크, `sitemap.ts`(`/notice` 를 넣지 않는다).

## 3. 의존성

- 선행 task: TASK-1(흐름 TC 가 `/` 입력·한도 창·동의 띠에서 시작하고 `lib/analytics.ts`·`storage.ts` 를 쓴다).
- 외부 자원·결정: ADR-0001 2·3·6절, UX-02·UX-03 명세, analytics-spec, 등록부 「Firestore 에뮬레이터」.

## 4. 검증 기준

- [ ] V1 (integration, vitest·에뮬레이터): 검증의 tc_runners `vitest-acceptance` 실행에서 TC-007·011·013 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/notice.test.ts test/acceptance/preregister.test.ts test/acceptance/rules.test.ts"`.
- [ ] V2 (integration, Playwright): 검증의 tc_runners `playwright-e2e` 실행에서 TC-008·009·012 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/notice.spec.ts e2e/pricing.spec.ts"`.
- [ ] V3 (integration, 지표 이벤트): 같은 실행에서 TC-018(EVT-02)·TC-019(EVT-03·04·05)·TC-020(EVT-05·06)이 green 이다.
- [ ] V4 (회귀): 같은 실행에서 TASK-1 의 TC-001~006·010·014~017 이 그대로 green 이다(`npx playwright test` 전체와 `npx vitest run test/acceptance` 전체).
- [ ] V5 (static, SEO 0건): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`/pricing` 의 `page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one` 포함). `apps/web/out/notice.html` 에 `noindex` 메타가 있다.
- [ ] V6 (static, UI 품질 0건): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다.
- [ ] V7 (운영 빌드): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V8 (배포 뒤 확인 준비): 저장소 루트 `firebase.json`(TASK-0c 가 둔다)의 `firestore.rules` 키가 이 task 가 고친 `firestore.rules` 를 가리킨다. TC-021(device_manual, `phase: post_deploy`, `/pricing` 운영 사전 등록 한 건)은 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-2.md`(TC 원문, ADR-0001 2·3·6절, UX-02 1절 본문 틀, UX-03 1절). 상태·문구·Key 와 DESIGN.md 는 `../brief.md` 4.2·4.3·4.5절.
- lite 규칙(구현 task 1~2, 게이트 뺀 묶음 다섯)과 흐름 TC(TC-008·009·012·018·019·020 이 `/` 에서 시작한다) 때문에 TASK-0m 뒤에 나란히 서는 task 가 없다. 이 task 가 「통합 흐름 task 하나만 나머지 전부에 기댈 수 있다」 의 그 task 다.
- 남은 위험: 클립보드 거절(TC-008·018 의 error 갈래)은 Playwright 권한을 빼서 흉내 낸다. 실제 인앱 브라우저의 거절 꼴은 S5 사람 확인으로 남는다.
