<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: multi-unit-utility-splitter-i2
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i2 — Task Index

## 1. 개요

호실 공과금 정산기 2차 증분(lite 경로)을 구현한다. 승인된 spec 의 REQ-i2-001~003·AC-i2-001~008, 화면 UX-i2-01~03, ADR-0002(정산 파일 JSON, 안내문·복사·인쇄·고른 요금제·사전 등록, CI 체크 CIC-0005~0008)와 UXDR-0002(정산 파일 버튼 줄, 복사 실패 글 칸, 화면 Key 다시 달기), 테스트 계획 TC-i2-001~017 을 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 시그니처 스텁과 이번 에픽 Key 이름 더하기, 엔지니어), TASK-0c(CI job 을 CIC-0005~0008 로 바꾸기, 인프라), TASK-0d(2차 인수 시험 16개와 1차 인수 시험의 Key·기대값 옮기기, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(UX-i2-01 Key 다시 달기·하단 합계 Key·정산 파일 내보내기·불러오기), TASK-2(UX-i2-02·03 안내문·복사·인쇄·고른 요금제·사전 등록·보안 규칙, 1차 Key 이름 지우기, 통합 흐름과 배포 전 검사 0건).

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0002 6절 새 시그니처 스텁과 이번 에픽 UX Key 상수 더하기 | todo | _N/A_ | 6 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0002 7절 CIC-0005~0008 로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 2차 인수 시험 TC-i2-001~016 작성과 1차 인수 시험의 Key·기대값 옮기기 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 정산 입력 화면(UX-i2-01) Key 다시 달기, 하단 합계 Key, 정산 파일 내보내기·불러오기 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 안내문(UX-i2-02)·가격과 사전 등록(UX-i2-03), Firestore 규칙, 1차 Key 이름 지우기, 통합 흐름과 배포 전 검사 | todo | TASK-1 | 9 |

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
| TC-i2-005·009·010·011·012·016 | TASK-0d | TASK-1 |
| TC-i2-001·002·003·004·006·007·008·013·014·015 | TASK-0d | TASK-2 |
| TC-i2-017(device_manual, post_deploy) | 없음(사람 서명) | 없음. TASK-2 V9 가 배포 뒤 확인 준비를 본다 |

- must AC 덮기: AC-i2-007(TC-009·010·012·016)·AC-i2-008(TC-010·011)은 TASK-1, AC-i2-001(TC-001·002·013)·AC-i2-002(TC-003·013)·AC-i2-003(TC-004·013)·AC-i2-005(TC-006·007·014·015)·AC-i2-006(TC-007·008·015)은 TASK-2 의 V 에 있다. AC-i2-004 는 창 자체(TC-005)를 TASK-1 이, 구독 시작에서 가격 화면까지(TC-014)를 TASK-2 가 본다.
- 이벤트 TC(observes): TC-012(EVT-01)·016(EVT-07)은 TASK-1, TC-013(EVT-02)·014(EVT-03·04·05)·015(EVT-05·06)는 TASK-2. 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 ADR-0002 N절대로 이번 증분이 바꾸지 않는다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않고 지표 이벤트는 TASK-1 V3·TASK-2 V3, SEO 파일과 바닥 링크 0건 확인은 TASK-2 V6, `ui_lint` 0건은 TASK-2 V7 이 본다(plan-infra-08).

### Key 다시 달기 순서(UXDR-0002·ADR-0002 「같은 task 안에서 함께 바꾼다」 의 적용)

ADR 은 화면 Key 와 1차 시험 Key 를 한 task 에서 바꾸라고 했지만 인수 시험은 QA 소유이고 화면 코드는 엔지니어 소유라 한 PR 에 두면 S4b 가 `scope_violation` 으로 막는다. `tsc --noEmit` 게이트가 시험 파일도 보므로 이름이 사라지는 순간 그 이름을 쓰는 파일이 모두 옮겨져 있어야 한다. 그래서 넷으로 나눴다.

1. TASK-0a: `uxKeys` 에 이번 이름 53개를 더한다(1차 46개는 둔다). 화면 `data-ux-key` 값은 바꾸지 않는다. 여기서 바꾸면 TASK-0d 의 2차 시험이 처음부터 green 이라 red-first 가 깨진다(테스트 계획 N절 「`baseline: green` 없음」 의 전제).
2. TASK-0d: 1차·2차 인수 시험이 모두 이번 이름만 쓴다. 1차 화면 시험은 이때부터 TASK-1·2 까지 red 다(인수 시험은 게이트가 아니다).
3. TASK-1: UX-i2-01 화면 코드를 이번 이름으로 옮긴다.
4. TASK-2: UX-i2-02·03 화면 코드를 옮기고 1차 이름 46개를 지운다. 끝 상태가 ADR 과 같다.

1차 TC ID(TC-multi-unit-utility-splitter-001~020)는 이 에픽 테스트 계획의 TC 가 아니라 `authors`·`tested-by` 에 넣지 않았다. 옮긴 1차 시험의 green 은 TASK-1 V4(1차 화면 01 몫)와 TASK-2 V4(전체)가 본다. 1차 에픽 TASK-2(안내문·가격·보안 규칙)는 기한에 미뤄져 구현되지 않았으므로(spec 1절) 1차 TC-007~009·011~013·018~020 은 이번 TASK-2 가 처음 green 으로 만든다.

### 나란히 서는 task 가 없는 이유

lite 는 구현 task 를 1~2개로 묶고 진입 웨이브 셋이 이미 다섯 가운데 셋을 쓴다. TASK-2 의 흐름 TC(TC-i2-001·003·004·006·013·014)가 `/` 에서 이번 에픽 Key(`01.notice_open`·`01.limit_start_*`)로 시작하고 1차 Key 이름을 지우려면 UX-i2-01 화면이 먼저 옮겨져 있어야 해서(plan-qa-07) TASK-2 가 TASK-1 에 기대는 통합 흐름 task 가 된다. TASK-0m 뒤 사슬은 둘(TASK-1 → TASK-2)이다. 진입 웨이브에서는 TASK-0a 와 TASK-0c 가 나란히 돈다. TASK-0d 는 TASK-0c 에 기대지 않는다(`firebase.json` 이 이미 있다).

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 읽기만 하고 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했다.
- ADR-0002 N절은 그 `gates` 가 이미 7절 명령(CIC-0005~0007, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 ADR-0001 N절대로 있다고 적었다. 단계 루프 게이트 `ultra_config_check` 가 이 task 들의 V 명령(`npx playwright test e2e/acceptance/i2-*.spec.ts`, `git grep`, `seo_static.py`, `ui_lint.py`)을 allowlist 가 받지 않는다고 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 1차 때 `["test/", "integration_test/"]` 였다. 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 가 잡히도록 `["apps/web/test/", "apps/web/e2e/"]` 로 맞춰졌는지 사람이 확인한다(1차 INDEX 에서도 같은 요청을 남겼다). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0002 다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 열여섯을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0002 가 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
- S6 가 Firestore 규칙을 배포하는지(ADR-0002 3절 Risks 둘째 줄)는 이 계획 범위 밖이다. TC-i2-017 이 배포 뒤 확인한다.
