<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: multi-unit-utility-splitter
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter — Task Index

## 1. 개요

호실 공과금 정산기(lite 경로) 첫 증분을 구현한다. 승인된 spec 의 REQ-001~004·AC-001~008, 화면 UX-01~03, ADR-0001(Next.js 정적 내보내기 + Firebase Hosting + Firestore 사전 등록)과 UXDR-0001, 테스트 계획 TC-001~021 을 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(뼈대·스텁, 엔지니어), TASK-0c(CI job 정의·`firebase.json`, 인프라), TASK-0d(인수 시험 20개와 실행 환경, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(UX-01, 계산·저장·지표·동의, SEO 파일, 바닥 법적 링크), TASK-2(UX-02·UX-03, 사전 등록·보안 규칙, 통합 흐름과 배포 전 검사 0건).

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 웹 앱 뼈대와 ADR 6절 시그니처 스텁 | todo | _N/A_ | 6 |
| [TASK-0c](./TASK-0c.md) | CI job 정의(로컬 실행용)와 Firebase 설정 파일 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~020 과 실행 환경(시험 설정, 에뮬레이터 비우기, 리포트) | todo | TASK-0a, TASK-0c | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인 | todo | TASK-1 | 8 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

### TC 배정

| TC | 작성(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|
| TC-001~006, 010, 014~017 | TASK-0d | TASK-1 |
| TC-007~009, 011~013, 018~020 | TASK-0d | TASK-2 |
| TC-021(device_manual, post_deploy) | 없음(사람 서명) | 없음. TASK-2 V8 이 배포 뒤 확인 준비를 본다 |

- must AC 덮기: AC-001(TC-001·002·016)·AC-002(TC-003·004)·AC-003(TC-005·006)·AC-008(TC-014·015·017)은 TASK-1, AC-004(TC-007·008·018)·AC-005(TC-009·018)·AC-006(TC-010·019)·AC-007(TC-011·012·013·020)은 TASK-2 의 V 에 있다. AC-006 의 창 자체(TC-010)는 TASK-1 이 green 으로 만든다.
- 이벤트 TC(observes): TC-016(EVT-01)·017(EVT-07)은 TASK-1, TC-018(EVT-02)·019(EVT-03·04·05)·020(EVT-05·06)은 TASK-2. 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06, lite 라 TASK-0b 가 없고 인수 시험 경로가 QA 소유라 TASK-0a 대신 QA task TASK-0d).
- 웹 venture 기본 세 가지(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)는 lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않았다. 첫 화면 몫(메타·JSON-LD·sitemap·robots·llms.txt, 동의 띠와 `analytics.ts`, `/privacy`·`/operator` 링크)은 TASK-1 V3~V5, 나머지 화면 몫과 0건 확인은 TASK-2 V3·V5·V6 이 본다.

### 나란히 서는 task 가 없는 이유

lite 는 구현 task 를 1~2개로 묶고(진입 웨이브 셋이 이미 다섯 가운데 셋을 쓴다) 흐름 TC 여섯(TC-008·009·012·018·019·020)이 `/` 입력과 한도 창에서 시작한다. 그래서 UX-02·UX-03 을 맡은 TASK-2 가 TASK-1 에 기대는 통합 흐름 task 가 되고 TASK-0m 뒤 사슬은 둘(TASK-1 → TASK-2)이다. 진입 웨이브에서는 TASK-0a 와 TASK-0c 가 나란히 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 없어서 이 세션이 템플릿에서 옮겨 썼다. `gates` 는 설치 + ADR-0001 7절 CIC-0001~0003·N절 명령 + release.json `build.command` 다. 인수 시험은 경로 제외로 뺐다.
- `test_report` 는 뺐다(템플릿 키가 Flutter json 리포트 전용이라 vitest 리포트를 넣으면 실행 0건 red 가 된다). ADR-0001 N절은 이 키를 적었으니 S4a 검토가 보면 이 사유다.
- `tc_runners` 의 칸 이름(`paths`·`cwd`·`prepare`·`wrap`·`command`·`report`)은 `scripts/sdlc/task_checks.py` 주석을 읽지 못한 채 등록부 3절과 sdlc-plan 처리 절차 3 의 설명으로 맞췄다. `ultra_config_check` 가 꼴을 거부하면 다음 반복에서 고친다.
- 환경값(에뮬레이터 주소, 가짜 GA4 측정 ID)은 `apps/web/package.json` 의 `build:acceptance` 스크립트가 담는다. task V 와 tc_runners 에 `VAR=값` 접두가 없다.

### 열린 점

- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 Flutter 기본값 `["test/", "integration_test/"]` 이다. 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 가 잡히도록 사람이 `sdlc config set` 으로 `["apps/web/test/", "apps/web/e2e/"]` 로 맞춰야 S4b needs(anchored-by)가 잡힌다. 엔지니어 세션은 Product 를 쓰지 못한다.
- 소유 경로에 맞춘 lite 변형(iter-02): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 Product `pipeline.yaml` 의 `owns.qa.source` 가 인수 시험·시험 설정(`vitest.config.ts`·`playwright.config.ts`) 경로를, `owns.infra.source` 가 `firebase.json`·`.firebaserc` 를 담아 S4a 게이트가 `task_path_foreign` 으로 막았다. 그래서 인수 시험 20개와 시험 설정은 QA task TASK-0d(`authors`, red-first V)로, `firebase.json` 은 인프라 task TASK-0c 로 옮겼다. TASK-0a 는 스텁·뼈대와 인수 시험을 CI 필수 체크에서 빼는 명령의 V(plan-infra-07)만 맡는다. 게이트 뺀 묶음은 그대로 다섯이다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 본다면 이 변형과 부딪친다. 그때는 사람이 `owns.qa.source` 에서 인수 시험 glob 을 빼거나 이 변형을 받아들인다.
- TASK-0d 는 TASK-0a(스텁·시험 도구 패키지)와 TASK-0c(`firebase.json`, 에뮬레이터가 이 파일로 뜬다)에 기댄다.
- `npx firebase-tools` 는 저장소에 고정한 판이 아니라 npx 가 받는 판으로 돈다(ADR-0001 7절 명령 그대로). 등록부의 고정 판(`deploy_env.FIREBASE_TOOLS_PIN`)과 다르면 S6 배포 판과 어긋날 수 있다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 승인된 결정 기록은 ADR-0001 이다. S6 전에 Product 쪽에서 맞춘다.
