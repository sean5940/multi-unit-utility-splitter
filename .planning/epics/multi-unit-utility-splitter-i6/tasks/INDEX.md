<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i6
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i6 — Task Index

## 1. 개요

호실 공과금 정산기 6차 증분(월별 정산 이력 의향 입구, lite 경로)을 구현한다. 승인된 spec 의 REQ-i6-001~003·AC-i6-001~005, 화면 UX-i6-01·02·03, ADR-0006(입구는 방문 상태, `SubscribeDialog` 공용 부품의 history 변형, `trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick`, 파생 `history_preregister_submit`, `sendPricingPageView` 와 다른 탭 동의 따라잡기, CI 체크 CIC-0021~0024)와 UXDR-0006(하단 고정 바 맨 위 줄 보조 버튼, 머리 두 줄만 바꾼 창, 가격 화면 띠 닫기), 테스트 계획 TC-i6-001~008 을 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 lib 스텁·`sendPricingPageView` 스텁과 이번 에픽 Key 6개, 엔지니어), TASK-0c(CI job 을 CIC-0021~0024 로 바꾸기, 인프라), TASK-0d(6차 인수 시험 8개, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(이력 입구·이력 머리 구독 안내 창·입구 이벤트·사전 등록 파생 이벤트), TASK-2(가격 화면 동의 띠·다른 탭 동의 뒤 노출 따라잡기). 둘은 나란히 돈다.

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i6     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i6   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0006 6절 새 lib 시그니처·`sendPricingPageView` 스텁과 이번 에픽 UX Key 상수 6개 더하기 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0006 7절 CIC-0021~0024 로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 6차 인수 시험 TC-i6-001~008 작성 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 월별 정산 이력 입구·이력 머리 구독 안내 창·입구 이벤트와 사전 등록 파생 이벤트(UX-i6-01·02) | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 가격 화면 동의 띠와 다른 탭 동의 뒤 `pricing_view` 한 번 따라잡기(`sendPricingPageView`, UX-i6-03) | todo | TASK-0m | 7 |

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
| TC-i6-001·002·003·004·005·006 | TASK-0d | TASK-1 |
| TC-i6-007·008 | TASK-0d | TASK-2 |

- must AC 덮기: AC-i6-001(TC-001)·AC-i6-002(TC-002·006)은 TASK-1 의 V2·V3, AC-i6-003(TC-003·005)·AC-i6-004(TC-004·005)는 TASK-1 의 V1·V3 이다. should AC-i6-005(TC-007·008)는 TASK-2 의 V1·V2 다.
- REQ 덮기: REQ-i6-001·002 와 UX-i6-01·02 는 TASK-1, REQ-i6-003 과 UX-i6-03 은 TASK-2 의 `implements` 다.
- 이벤트 TC(observes): TC-003·004(EVT-01·02)와 TC-006(EVT-03·04)은 TASK-1 V3 이고 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- `baseline: green` 은 없다(승인된 테스트 계획). 8개 모두 진입 웨이브에서 red 다.
- TC-006 은 이력 입구(TASK-1)와 가격 화면 사전 등록 파생(같은 TASK-1, `prereg-form.tsx`)만 있으면 green 이 되게 배정했다. 동의·거절은 `/` 의 띠에서 정한다. 가격 화면 띠는 TASK-2 몫이라 TASK-1 몫 TC 가 기대지 않는다(TASK-0d 작성 규칙, plan-qa-07).
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 spec 5절은 검색 노출을 바꾸지 않는다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않는다. 이번 증분의 지표 이벤트는 TASK-1 이다. `seo_static`·`ui_lint` 0건과 운영 빌드(release.json `build.command`)·게이트는 TASK-1 V6·V7 과 TASK-2 V5·V6 이 각자 본다(plan-infra-08). 바닥 링크가 이미 있어 0건을 각 task 범위 안에서 채울 수 있다.

### 나란히 서는 구현 task

TASK-1 과 TASK-2 는 둘 다 TASK-0m 에만 기댄다. 영향 경로가 겹치지 않는다(TASK-1: `lib/analytics.ts` 의 이력 함수 셋 본문, `components/history-door.tsx`·`components/subscribe-dialog.tsx`(새로)·`components/settlement/`·`components/notice-card.tsx`·`components/notice/notice-view.tsx`·`components/pricing/prereg-form.tsx`, TASK-2: `components/pricing-view.tsx`·`app/pricing/`). 둘이 함께 쓰는 심볼(`hasRecentHistoryDoorClick`·`sendPricingPageView`)은 TASK-0a 가 스텁으로 먼저 만든다. 서로의 심볼을 import 하지 않아 deps 를 걸지 않았다. 둘 다 기대는 마지막 통합 흐름 task 는 두지 않았다(lite 상한). 그래서 각 task 의 회귀 V 는 다른 task 의 TC 를 빼고 돈다(TASK-1 V5 는 TC-007·008, TASK-2 V3 은 TC-001~006). 두 PR 이 모두 머지된 뒤 S5 가 CIC-0024 전체를 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0006 N절은 그 `gates` 여섯 줄이 이미 7절 명령(CIC-0021~0023, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 있다고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `git grep`, `git diff`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 5차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- ADR-0006 6절 자리와 지금 코드의 차이: 안내문 화면을 그리는 부품은 `app/notice/page.tsx` 가 아니라 `components/notice/notice-view.tsx` 다. 사전 등록 성공 이벤트는 `components/pricing-view.tsx` 가 아니라 `components/pricing/prereg-form.tsx` 에 있다. 2차 한도 창은 `components/settlement/limit-dialog.tsx` 의 네이티브 `<dialog>` 다. TASK-1 이 지금 자리에 둔다(TASK-1 context 4절).
- 가격 화면 동의 띠: ADR-0006 2절은 가격 화면의 띠 닫기를 `ConsentBanner` 가 「이미 한다」 고 적었지만 지금 `/pricing` 에는 띠가 없다. UX-i6-03 empty 상태와 TC-007 은 띠를 요구한다. TASK-2 가 기존 `ConsentBanner` 를 가격 화면에 붙인다(새 부품·문구 없음). 동의를 정하지 않고 가격 화면을 연 1~5차 시험에 띠가 새로 겹치는지는 TASK-2 V3 이 본다.
- 테스트 계획 N절 확인 요청 「TC-i5-005 총액 칸 단언」: 이미 고쳐져 있다(`apps/web/e2e/acceptance/i5-next-month.spec.ts` 222~223행 `toHaveValue("90,000")`). 이 계획에 그 일을 맡는 task 를 두지 않았다.
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1~5차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0006 이다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1~5차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 여덟을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0006 이 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
