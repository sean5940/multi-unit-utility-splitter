# Graph Report - wt-multi-unit-utility-splitter-TASK-1  (2026-11-17)

## Corpus Check
- 73 files · ~40,775 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .rules 1)

## Summary
- 476 nodes · 942 edges · 29 communities (23 shown, 6 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 159 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4585ec18`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- 6. 자가검증 기록
- 6. 자가검증 기록
- settlement-form.tsx
- acceptance/support/emulator.ts
- app.ts
- package.json
- 2. 테스트 계획 2·3절 TC 원문
- 1. 이 task 가 green 으로 만드는 TC 원문
- compilerOptions
- 1. 이 task 가 green 으로 만드는 TC 원문
- devDependencies
- 4. UX 요지
- Impl: TASK-0c CI job 정의(로컬 실행용)와 Firebase 설정 파일
- multi-unit-utility-splitter — Task Index
- TASK-0c: CI job 정의(로컬 실행용)와 Firebase 설정 파일
- TASK-0d: 인수 시험 TC-001~020 과 실행 환경(시험 설정, 에뮬레이터 비우기, 리포트)
- TASK-2: 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인
- TASK-0c 원문 사본
- TASK-0a: 웹 앱 뼈대와 ADR 6절 시그니처 스텁
- TASK-0m: 진입 웨이브 머지 게이트
- TASK-1: 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크
- postcss.config.mjs
- product-ref.md
- README.md
- siteUrl
- multi-unit-utility-splitter 승인된 상류 입력

## God Nodes (most connected - your core abstractions)
1. `SettlementForm()` - 33 edges
2. `6. 자가검증 기록` - 30 edges
3. `6. 자가검증 기록` - 26 edges
4. `track()` - 22 edges
5. `2. 테스트 계획 2·3절 TC 원문` - 22 edges
6. `2. 영향 파일` - 22 edges
7. `splitBill()` - 19 edges
8. `1. 가정·전제` - 17 edges
9. `nextMonthInput()` - 16 edges
10. `2. 영향 파일` - 16 edges

## Surprising Connections (you probably didn't know these)
- `2. 범위` --references--> `track()`  [INFERRED]
  .planning/epics/multi-unit-utility-splitter/tasks/TASK-2.md → apps/web/lib/analytics.ts
- `3. ADR-0001 6절 시그니처(이 task 가 채우는 파일과 부르는 파일)` --references--> `submitPreregistration()`  [INFERRED]
  .planning/epics/multi-unit-utility-splitter/context/TASK-2.md → apps/web/lib/preregister.ts
- `2. ADR-0001 2절 「Decision」 부연(이 task 몫)` --references--> `splitBill()`  [INFERRED]
  .planning/epics/multi-unit-utility-splitter/context/TASK-1.md → apps/web/lib/split.ts
- `TC-multi-unit-utility-splitter-002 splitBill 이 사용량 비례·균등 금액과 합계 불변식을 지킨다` --references--> `splitBill()`  [INFERRED]
  .planning/epics/multi-unit-utility-splitter/context/TASK-1.md → apps/web/lib/split.ts
- `4. 검증 기준` --references--> `splitBill()`  [INFERRED]
  .planning/epics/multi-unit-utility-splitter/tasks/TASK-0a.md → apps/web/lib/split.ts

## Import Cycles
- None detected.

## Communities (29 total, 6 thin omitted)

### Community 0 - "6. 자가검증 기록"
Cohesion: 0.09
Nodes (36): RootLayout(), ConsentBanner(), LimitDialog(), changeUnit(), SiteFooter(), canTrack(), CONSENT_STORAGE_KEY, consentListeners (+28 more)

### Community 1 - "6. 자가검증 기록"
Cohesion: 0.07
Nodes (50): startNextMonth(), AnalyticsEvent, Consent, copyText(), buildNoticeText(), REFERENCE_NOTE, isValidEmail(), PreregisterResult (+42 more)

### Community 2 - "settlement-form.tsx"
Cohesion: 0.08
Nodes (45): SettlementPage(), BottomBar(), BottomDock(), BILL_TOTAL_MAX_DIGITS, FormState, fromCount(), fromInput(), READING_MAX_DIGITS (+37 more)

### Community 3 - "acceptance/support/emulator.ts"
Cohesion: 0.10
Nodes (25): preregistrationDocuments(), globalSetup(), setup(), attempt(), Outcome, RULES_PATH, clearEmulatorDocuments(), documentsUrl() (+17 more)

### Community 4 - "app.ts"
Cohesion: 0.20
Nodes (26): openLimitDialog(), prepareSavedSettlement(), PRIVATE_VALUES, startNextMonthAndEnterOneReading(), acceptConsent(), AnalyticsEntry, AnalyticsTracker, byKey() (+18 more)

### Community 5 - "package.json"
Cohesion: 0.06
Nodes (31): dependencies, class-variance-authority, clsx, firebase, next, react, react-dom, tailwind-merge (+23 more)

### Community 6 - "2. 테스트 계획 2·3절 TC 원문"
Cohesion: 0.08
Nodes (25): 2. 테스트 계획 2·3절 TC 원문, 3. 테스트 계획 4절 「실행 환경」, 4. ADR-0001 6절 「공개 API 시그니처」, 5. ADR-0001 7절 CIC-0004, 6. 등록부 「Firestore 에뮬레이터」 함정(하네스 `references/infra/integrations.md` 3절), TASK-0d 원문 사본, TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다, TC-multi-unit-utility-splitter-003 splitBill 이 공용분 분리 금액을 낸다 (+17 more)

### Community 7 - "1. 이 task 가 green 으로 만드는 TC 원문"
Cohesion: 0.11
Nodes (18): 1. 이 task 가 green 으로 만드는 TC 원문, 2. ADR-0001 2·3절(이 task 몫), 3. ADR-0001 6절 시그니처(이 task 가 채우는 파일과 부르는 파일), 4. UX-02 1절 「목적과 진입 경로」(안내문 본문 틀), 5. UX-03 1절 「목적과 진입 경로」, 6. analytics-spec 이 task 몫 이벤트, 7. 배포 전 검사 값, TASK-2 원문 사본 (+10 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 9 - "1. 이 task 가 green 으로 만드는 TC 원문"
Cohesion: 0.11
Nodes (17): 1. 이 task 가 green 으로 만드는 TC 원문, 2. ADR-0001 2절 「Decision」 부연(이 task 몫), 3. ADR-0001 6절 시그니처(이 task 가 채우는 파일), 4. UX-01 1절 「목적과 진입 경로」, 5. analytics-spec 이 task 몫 이벤트와 2절, 6. release.json(검색 노출·운영 빌드 값), TASK-1 원문 사본, TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다 (+9 more)

### Community 10 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, eslint, eslint-config-next, @firebase/rules-unit-testing, jsdom, @playwright/test, prettier, serve (+7 more)

### Community 11 - "4. UX 요지"
Cohesion: 0.33
Nodes (6): 4.1 UX-multi-unit-utility-splitter-01 정산 입력·계산, 4.2 UX-multi-unit-utility-splitter-02 세입자 안내문, 4.3 UX-multi-unit-utility-splitter-03 구독 안내와 출시 알림 신청, 4.4 UXDR-0001: 계산 결과를 호실 줄에 바로 붙이고 무료 한도는 대화 창으로 연다, 4.5 프로젝트 DESIGN.md, 4. UX 요지

### Community 12 - "Impl: TASK-0c CI job 정의(로컬 실행용)와 Firebase 설정 파일"
Cohesion: 0.22
Nodes (8): 1. 가정·전제, 2. 영향 파일, 3. commit 로드맵, 4. 검증 매핑, 6. 자가검증 기록, batch 1, Impl: TASK-0c CI job 정의(로컬 실행용)와 Firebase 설정 파일, 판정 요약

### Community 13 - "multi-unit-utility-splitter — Task Index"
Cohesion: 0.22
Nodes (9): 1. 개요, 2. Task 목록, 3. 실행 순서, multi-unit-utility-splitter — Task Index, N. Notes, TC 배정, 나란히 서는 task 가 없는 이유, 드레인 설정 (+1 more)

### Community 14 - "TASK-0c: CI job 정의(로컬 실행용)와 Firebase 설정 파일"
Cohesion: 0.22
Nodes (8): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, Firebase 설정 규칙, job 정의 규칙, N. Notes, TASK-0c: CI job 정의(로컬 실행용)와 Firebase 설정 파일

### Community 15 - "TASK-0d: 인수 시험 TC-001~020 과 실행 환경(시험 설정, 에뮬레이터 비우기, 리포트)"
Cohesion: 0.25
Nodes (7): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0d: 인수 시험 TC-001~020 과 실행 환경(시험 설정, 에뮬레이터 비우기, 리포트), 인수 시험 작성 규칙

### Community 16 - "TASK-2: 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인"
Cohesion: 0.33
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-2: 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인

### Community 17 - "TASK-0c 원문 사본"
Cohesion: 0.33
Nodes (5): 1. ADR-0001 7절 「CI 체크」 전문, 2. ADR-0001 N절 「로컬 게이트 맞춤」, 3. S4a 가 만든 Source 루트 `ultra.config.json` 의 `gates`(2026-11-16), 4. ADR-0001 2절 중 `firebase.json` 에 닿는 줄, TASK-0c 원문 사본

### Community 18 - "TASK-0a: 웹 앱 뼈대와 ADR 6절 시그니처 스텁"
Cohesion: 0.29
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0a: 웹 앱 뼈대와 ADR 6절 시그니처 스텁

### Community 19 - "TASK-0m: 진입 웨이브 머지 게이트"
Cohesion: 0.33
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0m: 진입 웨이브 머지 게이트

### Community 20 - "TASK-1: 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크"
Cohesion: 0.33
Nodes (5): 1. 목적, 3. 의존성, 4. 검증 기준, N. Notes, TASK-1: 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크

### Community 27 - "siteUrl"
Cohesion: 0.20
Nodes (10): dynamic, GET(), dynamic, robots(), dynamic, sitemap(), SITE_NAME, siteUrl() (+2 more)

### Community 28 - "multi-unit-utility-splitter 승인된 상류 입력"
Cohesion: 0.40
Nodes (4): 1. 승인, 2. S2 대상 파일, 3. S3 대상 파일, multi-unit-utility-splitter 승인된 상류 입력

## Knowledge Gaps
- **15 isolated node(s):** `class-variance-authority`, `clsx`, `firebase`, `react-dom`, `tailwind-merge` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 234 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `6. 자가검증 기록` to `6. 자가검증 기록`, `settlement-form.tsx`, `acceptance/support/emulator.ts`, `package.json`, `siteUrl`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `SettlementForm()` (e.g. with `getConsent()` and `subscribeConsent()`) actually correct?**
  _`SettlementForm()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `class-variance-authority`, `clsx`, `firebase` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `6. 자가검증 기록` be split into smaller, more focused modules?**
  _Cohesion score 0.08788159111933395 - nodes in this community are weakly interconnected._
- **Why does `splitBill()` connect `6. 자가검증 기록` to `6. 자가검증 기록`, `1. 이 task 가 green 으로 만드는 TC 원문`, `settlement-form.tsx`, `TASK-0a: 웹 앱 뼈대와 ADR 6절 시그니처 스텁`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Are the 29 inferred relationships involving `6. 자가검증 기록` (e.g. with `ConsentBanner()` and `AnalyticsEvent`) actually correct?**
  _`6. 자가검증 기록` has 29 INFERRED edges - model-reasoned connections that need verification._
- **Should `6. 자가검증 기록` be split into smaller, more focused modules?**
  _Cohesion score 0.07010402532790593 - nodes in this community are weakly interconnected._