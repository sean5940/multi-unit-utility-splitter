<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: multi-unit-utility-splitter-i3
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i3 — Task Index

## 1. 개요

호실 공과금 정산기 3차 증분(퇴실 일할 정산 페이지, lite 경로)을 구현한다. 승인된 spec 의 REQ-i3-001~005·AC-i3-001~008, 화면 UX-i3-01~03, ADR-0003(`/moveout` 정적 페이지와 순수 모듈, `source=moveout`, `moveout_` 파생 이벤트, CI 체크 CIC-0009~0012)과 UXDR-0003(한 페이지 한 열, 기존 화면은 링크만 더하고 2차 Key 유지), 테스트 계획 TC-i3-001~015 를 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 lib 스텁과 이번 에픽 Key 38개, 엔지니어), TASK-0c(CI job 을 CIC-0009~0012 로 바꾸기, 인프라), TASK-0d(3차 인수 시험 14개, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(퇴실 페이지 `/moveout` 전부: 계산·검사·안내 문자 복사·검색 노출·퇴실 페이지 이벤트), TASK-2(정산 입력 화면 퇴실 링크·가격 화면 `source=moveout`·파생 이벤트, 통합 흐름과 배포 전 검사).

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0003 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 38개 더하기 | todo | _N/A_ | 6 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0003 7절 CIC-0009~0012 로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 3차 인수 시험 TC-i3-001~014 작성 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 퇴실 일할 계산 페이지(`/moveout`, UX-i3-01) — 계산·검사·안내 문자 복사·검색 노출·퇴실 페이지 이벤트 | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 정산 입력 화면 퇴실 링크(UX-i3-02)·가격 화면 `source=moveout`(UX-i3-03)·파생 이벤트, 통합 흐름과 배포 전 검사 | todo | TASK-1 | 7 |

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
| TC-i3-001·002·003·004·005·006·007·010·011·012 | TASK-0d | TASK-1 |
| TC-i3-008·009·013·014 | TASK-0d | TASK-2 |
| TC-i3-015(device_manual, post_deploy) | 없음(사람 서명) | 없음. TASK-2 V7 이 배포 뒤 확인 준비를 본다 |

- must AC 덮기: AC-i3-001(TC-001·002·011·012)·AC-i3-002(TC-002·003·012)·AC-i3-003(TC-002·004·012)·AC-i3-004(TC-005·006·012)·AC-i3-005(TC-007·012)·AC-i3-008(TC-010)은 TASK-1, AC-i3-006(TC-008·013)은 TASK-2 의 V 에 있다. should AC-i3-007(TC-009·014)도 TASK-2 다.
- REQ 덮기: REQ-i3-001·002·005 와 UX-i3-01 은 TASK-1, REQ-i3-003·004 와 UX-i3-02·03 은 TASK-2 의 `implements` 다. REQ-i3-004 의 구독 안내 줄(`01.sub_notice`·`01.pricing_link`)은 퇴실 페이지라 TASK-1 이 그리고, 그 링크로 연 가격 화면 처리는 TASK-2 다.
- 이벤트 TC(observes): TC-011(EVT-01·06)·012(EVT-02·03)는 TASK-1, TC-013(EVT-04·05)·014(EVT-07·08)는 TASK-2. 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않는다. 이번 증분의 검색 노출 변경(퇴실 페이지 메타·JSON-LD·사이트맵·llms.txt)과 퇴실 페이지 이벤트는 TASK-1, 파생 이벤트는 TASK-2 다. `seo_static` 0건은 TASK-1 V6 과 TASK-2 V4(바닥 법적 링크 포함), `ui_lint` 0건은 TASK-1 V7 과 TASK-2 V5 가 본다(plan-infra-08). 바닥 링크가 이미 있어 SEO 0건을 TASK-1 범위 안에서도 채울 수 있다.

### 나란히 서는 task 가 없는 이유

lite 는 구현 task 를 1~2개로 묶고 진입 웨이브 셋이 이미 다섯 가운데 셋을 쓴다. TASK-2 의 TC 넷(008·009·013·014)은 모두 퇴실 페이지에서 입력을 넣거나 `01.main_link`·`01.pricing_link` 를 눌러 시작하고, `moveout_main_calc_start` 는 TASK-1 이 `01.main_link` 클릭 때 쓰는 표지를 읽는다. 그래서 TASK-2 가 TASK-1 에 기대는 통합 흐름 task 다(plan-qa-07: TC 가 뒤 task 화면으로 넘어가면 뒤 task 의 `tested-by` 에 둔다). TASK-0m 뒤 사슬은 둘(TASK-1 → TASK-2)이다. 진입 웨이브에서는 TASK-0a 와 TASK-0c 가 나란히 돈다. TASK-0d 는 TASK-0c 에 기대지 않는다(`playwright.config.ts`·`firebase.json` 이 이미 있다).

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 읽기만 하고 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했다. 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0003 N절은 그 `gates` 가 이미 7절 명령(CIC-0009~0011, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 있다고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `git grep`, `git diff`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 2차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- Key 수: ADR-0003 2·6절은 「이번 에픽 Key 37개」·「남아 있는 1차 Key 46개」 라 적었다. 레지스트리는 38개(퇴실 페이지 37, 정산 입력 화면 퇴실 링크 1)이고 1차 46개는 2차 TASK-2 가 이미 지웠다. 정본인 레지스트리와 지금 코드대로 TASK-0a 가 38개를 더한다(합계 91).
- `PricingView` 시그니처: ADR-0003 6절은 `PricingView({ plan, source? })` 를 적었지만 지금 코드는 `PricingView()` 가 `useSearchParams` 를 스스로 읽는다(2차 구현). TASK-2 가 동작을 맞추고 고른 꼴을 PR 에 적는다.
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1·2차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0003 이다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1·2차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 열넷을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0003 이 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
- 호실 이름이 빈 경우 문구(ADR-0003 N절 상류 확인 요청)는 답이 오지 않았다. TASK-1 은 구현 기본값 (가)로 만들고 시험하지 않는다.
- S6 가 Firestore 규칙·데이터베이스를 배포하는지(ADR-0003 3절 Risks 첫 줄)는 이 계획 범위 밖이다. TC-i3-015 가 배포 뒤 확인한다.
