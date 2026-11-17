<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i4
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i4 — Task Index

## 1. 개요

호실 공과금 정산기 4차 증분(퇴실 일할 정확성, lite 경로)을 구현한다. 승인된 spec 의 REQ-i4-001~005·AC-i4-001~007, 화면 UX-i4-01·02, ADR-0004(`calcMoveout` 안 달 구간·30일 고정 상한·날짜 꼴과 범위 검사, `span` 과 파생 이벤트 셋, 정산 월 빈 내보내기 막기, CI 체크 CIC-0013~0016)와 UXDR-0004(날짜 글자 칸·칸을 떠날 때 오류, 결과 면 안 달 구간 줄, 버튼을 살려 둔 정산 월 막힘), 테스트 계획 TC-i4-001~014 를 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 lib 스텁·타입 칸과 이번 에픽 Key 8개, 엔지니어), TASK-0c(CI job 을 CIC-0013~0016 으로 바꾸기, 인프라), TASK-0d(4차 인수 시험 14개와 3차 인수 시험 세 자리 고치기, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(퇴실 페이지 두 달 나눔·상한·날짜 검사·안내 문자·`span` 과 파생 이벤트), TASK-2(정산 입력 화면 정산 월 빈 내보내기 막기). 둘은 나란히 돈다.

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i4     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i4   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0004 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 8개 더하기 | done | _N/A_ | 6 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0004 7절 CIC-0013~0016 으로 바꾸기 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 4차 인수 시험 TC-i4-001~014 작성과 3차 인수 시험 세 자리 고치기 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 퇴실 페이지 두 달 나눔·30일 고정 상한·날짜 글자 칸 검사·안내 문자·`span` 과 파생 이벤트(UX-i4-01) | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 정산 입력 화면 정산 월 빈 내보내기 막기(UX-i4-02) | todo | TASK-0m | 7 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
```

## N. Notes

### TC 배정

| TC | 작성(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|
| TC-i4-001·002·003·004·005·006·007·008·011·012·013·014 | TASK-0d | TASK-1 |
| TC-i4-009·010 | TASK-0d | TASK-2 |

- must AC 덮기: AC-i4-001(TC-001·002·013)·AC-i4-002(TC-003·004)·AC-i4-003(TC-003·005)·AC-i4-004(TC-002·006·007)·AC-i4-005(TC-007·008·012)·AC-i4-006(TC-002·011·014)은 모두 TASK-1 의 V1~V3 에 있다. should AC-i4-007(TC-009·010)은 TASK-2 의 V1·V2 다.
- REQ 덮기: REQ-i4-001~004 와 UX-i4-01 은 TASK-1, REQ-i4-005 와 UX-i4-02 는 TASK-2 의 `implements` 다.
- 이벤트 TC(observes): TC-011(EVT-01·03)·012(EVT-02·05)·013(EVT-04)·014(EVT-06)는 TASK-1 V3 이고 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- 3차 인수 시험 세 자리(TC-i3-002·004·012, 테스트 계획 5절)는 TASK-0d 가 고친다. 3차 에픽 TC 라 `authors` 에 적지 않았다. 고친 TC-i3-002 는 TASK-1 이 계산을 바꿔야 green 이 되고 TASK-1 V6 이 본다. 시험 수정 task(TASK-0d)가 계산을 바꾸는 엔지니어 task(TASK-1) 앞에 있다.
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 spec 5절은 검색 노출을 바꾸지 않는다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않는다. 이번 증분의 지표 이벤트는 TASK-1 이다. `seo_static`·`ui_lint` 0건과 운영 빌드(release.json `build.command`)·게이트는 TASK-1 V7·V8 과 TASK-2 V5·V6 이 각자 본다(plan-infra-08). 바닥 링크가 이미 있어 0건을 각 task 범위 안에서 채울 수 있다.

### 나란히 서는 구현 task

TASK-1 과 TASK-2 는 둘 다 TASK-0m 에만 기댄다. 영향 경로가 겹치지 않는다(TASK-1: `lib/moveout*.ts`·`components/moveout-*`·`components/pricing-view.tsx`·`app/moveout/`, TASK-2: `lib/settlement-file.ts`·`components/settlement-file-bar.tsx`·`components/settlement/`). 두 task 가 함께 쓰는 `lib/ux-keys.ts`·`lib/analytics.ts` 타입은 TASK-0a 가 미리 채운다. 서로의 심볼을 import 하지 않아 deps 를 걸지 않았다. 둘 다 기대는 마지막 통합 흐름 task 는 두지 않았다(lite 상한). 그래서 각 task 의 회귀 V 는 다른 task 의 TC 파일을 빼고 돈다(TASK-1 V6 은 TC-009·010 을, TASK-2 V4 는 i3·i4 퇴실 시험을 뺀다). 두 PR 이 모두 머지된 뒤 S5 가 CIC-0016 전체를 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0004 N절은 그 `gates` 가 이미 7절 명령(CIC-0013~0015, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 있다고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `git grep`, `git diff`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 3차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- 재계획(2026-11-18): TASK-0d 가 TC-i4-013 green 으로 `needs_human` 에서 멈춰 S3 테스트 계획이 그 TC 에 `baseline: green` 을 달았다(새 git_blob `9dd08a9071950427e1e9114f73f6e59b70173c66`, TC-i4-011 의 범위 오류 입력 순서도 바뀜). 이 계획은 TASK-0d 의 목적·V3·N절과 context 사본(TASK-0d 2·3절 원문, TASK-1·2 의 해시)만 그 판에 맞췄고 TASK-0d 를 todo 로 되돌렸다(PR #24 를 이어 쓴다). 머지된 TASK-0a·0c 와 구현 task TASK-1·2 의 범위·V 는 그대로다. TASK-1 V3 의 TC-i4-013 green 은 처음부터 green 인 TC 가 계속 green 인지 보는 회귀 뜻이 된다.
- 타입 변경의 단계 나눔: ADR-0004 6절은 `MoveoutError` 에서 `date_out_of_range` 를 없앤다. 지금 계산·화면·3차 단위 시험이 그 이름을 써서 TASK-0a 는 새 종류만 더하고 TASK-1 이 계산을 바꾸며 뺀다(TASK-1 V4 가 남지 않았는지 본다). `moveout_calc_complete` params 의 필수 `span` 때문에 TASK-0a 가 `moveout-calculator.tsx` 의 `track` 호출 한 줄에 `span: "one_month"` 를 더한다.
- 정산 입력 화면 위치: ADR-0004 6절은 막힘 상태를 `apps/web/app/page.tsx` 에 적었지만 지금 `SettlementFileBar` 와 `i2.01.bill_month` 는 `apps/web/components/settlement/settlement-form.tsx` 에 있다. TASK-2 가 그 파일에 둔다.
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1~3차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0004 다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1~3차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 열넷을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0004 가 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
