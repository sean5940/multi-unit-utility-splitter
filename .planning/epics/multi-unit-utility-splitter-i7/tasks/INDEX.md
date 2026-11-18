<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i7
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i7 — Task Index

## 1. 개요

호실 공과금 정산기 7차 증분(본 정산표 달 중간 입주·퇴실 의향 입구, lite 경로)을 구현한다. 승인된 spec 의 REQ-i7-001·002·AC-i7-001~005, 화면 UX-i7-01, ADR-0007(본문 안 `MidmonthDoor`, IntersectionObserver threshold 0.5 와 `createMidmonthViewTracker` 의 같은 방문 동의 따라잡기, `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick`, `SubscribeDialog` 의 midmonth 변형, 파생 `midmonth_preregister_submit`, CI 체크 CIC-0025~0028)와 UXDR-0007(호실 목록 아래 보조 버튼, 머리 두 줄만 바꾼 창, 뷰포트 기준 노출), 테스트 계획 TC-i7-001~007 을 task 넷과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 lib 스텁과 이번 에픽 Key 3개, 엔지니어), TASK-0c(CI job 을 CIC-0025~0028 로 바꾸기, 인프라), TASK-0d(7차 인수 시험 7개, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(달 중간 입구·달 중간 머리 구독 안내 창·입구 이벤트·사전 등록 파생 이벤트) 하나.

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i7     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i7   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0007 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 3개 더하기 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0007 7절 CIC-0025~0028 로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 7차 인수 시험 TC-i7-001~007 작성 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 달 중간 입주·퇴실 입구·달 중간 머리 구독 안내 창·보임 기준 노출과 클릭 이벤트·사전 등록 파생 이벤트(UX-i7-01) | todo | TASK-0m | 8 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
```

## N. Notes

### TC 배정

| TC | 작성(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|
| TC-i7-001~007 | TASK-0d | TASK-1 |

- must AC 덮기: AC-i7-001(TC-001)·AC-i7-002(TC-002·006)는 TASK-1 의 V2·V3, AC-i7-003(TC-003·007)·AC-i7-004(TC-004·007)·AC-i7-005(TC-005·007)는 TASK-1 의 V1·V3 이다.
- REQ 덮기: REQ-i7-001·002 와 UX-i7-01 은 TASK-1 의 `implements` 다.
- 이벤트 TC(observes): TC-003·004(EVT-01·02)와 TC-006(EVT-03·04)은 TASK-1 V3 이고 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- `baseline: green` 은 없다(승인된 테스트 계획). 7개 모두 진입 웨이브에서 red 다.
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 spec 5절은 검색 노출을 바꾸지 않는다. lite 묶음 상한 때문에 따로 세우지 않는다. 이번 증분의 지표 이벤트는 TASK-1 이다. `seo_static`·`ui_lint` 0건과 운영 빌드(release.json `build.command`)·게이트는 TASK-1 V6·V7 이 본다(plan-infra-08). 바닥 링크가 이미 있어 0건을 이 task 범위 안에서 채울 수 있다.

### 구현 task 가 하나인 까닭

- 처리 절차 4의 「TASK-0m 다음 줄에 task 가 둘 이상」 규칙보다 lite 경로 규칙(구현 task 1~2개, 화면 하나에 구현 task 하나)을 따랐다. 이번 증분은 화면 하나(UX-i7-01)이고 일이 한 사슬로 묶여 있다. TC-006(파생 사전 등록)과 TC-007(tracker·클릭 함수·표지)은 입구 클릭·세션 표지·`prereg-form.tsx` 를 함께 거쳐야 green 이라, 둘로 나누면 한쪽이 다른 쪽에 deps 로 기대 나란히 서지 못하고 한 TC 가 두 task 에 걸친다(plan-qa-07).
- 진입 웨이브는 TASK-0a·0c 가 나란히 돌고 TASK-0d 가 TASK-0a 뒤에 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0007 N절은 그 `gates` 여섯 줄이 이미 7절 명령(CIC-0025~0027, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 있다고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `git grep`, `git diff`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 6차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- ADR-0007 6절 이름·자리와 지금 코드의 차이: 창 변형 타입은 `SubscribeDialogVariant` 가 아니라 6차 구현의 `SubscribeVariant` 이고 `SubscribeDialog` 는 `open` prop 없이 열 때만 그린다. 사전 등록 성공 이벤트는 `components/pricing-view.tsx` 가 아니라 `components/pricing/prereg-form.tsx` 에 있다. TASK-1 이 지금 코드에 맞춘다(TASK-1 context 4절). 인수 시험은 이 부품들을 import 하지 않아 영향이 없다.
- 테스트 계획 N절 확인 요청 「`dataLayer` 목록을 통째로 견주는 1~6차 시험」: 계획 세션이 `apps/web/e2e/acceptance/` 를 찾아본 결과 이벤트 단언은 모두 이름별(`eventParams`)이고 통째로 세는 곳(`i2-settlement.spec.ts` 199·209행)은 동의 전·거절 컨텍스트라 `midmonth_door_view` 가 나지 않는다. 고칠 task 를 두지 않았고, 혹시 있으면 TASK-0d 범위에 넣었다(TASK-0d 2절 「회귀 고치기」).
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1~6차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0007 이다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1~6차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 일곱을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0007 이 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
