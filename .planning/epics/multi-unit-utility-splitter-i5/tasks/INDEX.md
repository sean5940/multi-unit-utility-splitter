<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i5
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
related: []
supersedes: null
superseded-by: null
---

# multi-unit-utility-splitter-i5 — Task Index

## 1. 개요

호실 공과금 정산기 5차 증분(다음 달 정산 고리, lite 경로)을 구현한다. 승인된 spec 의 REQ-i5-001~004·AC-i5-001~005, 화면 UX-i5-01·02, ADR-0005(지난달 총액 표지 `muus.prev_total.v1`, `isAwaitingBillTotal`, `next_month_start` 와 파생 이벤트 둘, `recordFirstNotice`, 다른 탭 동의 `storage` 이벤트와 `ConsentOrigin`, CI 체크 CIC-0017~0020)와 UXDR-0005(총액 칸 아래 참고 글, 호실 목록 아래 대기 문장, 다른 탭 동의 때 띠 닫기), 테스트 계획 TC-i5-001~013 을 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(새 lib 스텁·`onConsentChange` 타입과 이번 에픽 Key 2개, 엔지니어), TASK-0c(CI job 을 CIC-0017~0020 으로 바꾸기, 인프라), TASK-0d(5차 인수 시험 13개, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(정산 입력 화면 참고 문구·총액 대기·`next_month_start`·파생 이벤트·`recordFirstNotice`), TASK-2(다른 탭 동의 알림·띠 닫기·퇴실 페이지 `moveout_view` 따라잡기). 둘은 나란히 돈다.

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync multi-unit-utility-splitter-i5     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify multi-unit-utility-splitter-i5   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0005 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 2개 더하기 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0005 7절 CIC-0017~0020 으로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 5차 인수 시험 TC-i5-001~013 작성 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 정산 입력 화면 지난달 총액 참고 문구·총액 대기·`next_month_start` 와 파생 이벤트·첫 안내문 시각 함수(UX-i5-01) | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 다른 탭 동의를 `onConsentChange` 로 알리고 동의 띠 닫기·퇴실 페이지 `moveout_view` 따라잡기(UX-i5-02) | todo | TASK-0m | 7 |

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
| TC-i5-001·002·003·004·005·006·007·008·009·010·011 | TASK-0d | TASK-1 |
| TC-i5-012·013 | TASK-0d | TASK-2 |

- must AC 덮기: AC-i5-001(TC-001·002·005)·AC-i5-002(TC-003·004)·AC-i5-003(TC-006·007·008·009)은 모두 TASK-1 의 V1~V3 에 있다. should AC-i5-004(TC-010·011)는 TASK-1 V1·V3, should AC-i5-005(TC-012·013)는 TASK-2 의 V1·V2 다.
- REQ 덮기: REQ-i5-001~003 과 UX-i5-01 은 TASK-1, REQ-i5-004 와 UX-i5-02 는 TASK-2 의 `implements` 다.
- 이벤트 TC(observes): TC-006(EVT-01)·008(EVT-02·03)·009(EVT-04·05)는 TASK-1 V3 이고 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- `baseline: green` 은 TC-010 하나다(승인된 테스트 계획 칸). TASK-0d 는 그 TC 를 green 으로 두고 TASK-1 은 첫 안내문 판단을 `recordFirstNotice` 로 옮긴 뒤에도 green 인지 V3 에서 본다.
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 spec 5절은 검색 노출을 바꾸지 않는다. lite 묶음 상한(게이트 뺀 task 다섯) 때문에 따로 세우지 않는다. 이번 증분의 지표 이벤트는 TASK-1 이다. `seo_static`·`ui_lint` 0건과 운영 빌드(release.json `build.command`)·게이트는 TASK-1 V6·V7 과 TASK-2 V5·V6 이 각자 본다(plan-infra-08). 바닥 링크가 이미 있어 0건을 각 task 범위 안에서 채울 수 있다.

### 나란히 서는 구현 task

TASK-1 과 TASK-2 는 둘 다 TASK-0m 에만 기댄다. 영향 경로는 `apps/web/lib/analytics.ts` 한 파일만 겹치고 고치는 자리가 다르다(TASK-1: 다음 달 함수 넷 `trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice` 의 본문, TASK-2: `onConsentChange`·`setConsent`·`storage` 리스너). 두 자리 모두 TASK-0a 가 스텁·타입으로 먼저 만든다. 나머지 경로는 겹치지 않는다(TASK-1: `lib/storage.ts`·`lib/split.ts`·`lib/notice.ts`·`lib/print.ts`·`components/notice-card.tsx`·`components/pricing-view.tsx`·`components/settlement/`, TASK-2: `components/consent-banner.tsx`·`components/moveout-calculator.tsx`·`app/moveout/`). 정산 입력 화면 `h1` 은 TASK-1 파일이라 TASK-2 의 띠가 포커스를 옮길 때 실행 중에 `tabIndex` 를 단다(TASK-2 context 3절). 서로의 심볼을 import 하지 않아 deps 를 걸지 않았다. 둘 다 기대는 마지막 통합 흐름 task 는 두지 않았다(lite 상한). 그래서 각 task 의 회귀 V 는 다른 task 의 TC 를 빼고 돈다(TASK-1 V5 는 TC-012·013, TASK-2 V4 는 i5 TC 전부). 두 PR 이 모두 머지된 뒤 S5 가 CIC-0020 전체를 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0005 N절은 그 `gates` 가 이미 7절 명령(CIC-0017~0019, 인수 시험 경로 제외, release.json `build.command`)과 같고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 가 있다고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `git grep`, `git diff`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 4차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- ADR-0005 6절 자리와 지금 코드의 차이: 첫 안내문 시각과 `notice_generate` 는 `components/notice-card.tsx`·`lib/print.ts` 가 아니라 둘이 부르는 `lib/notice.ts` 의 `trackNoticeGenerate` 에 모여 있다. 한도 창 `pricing_view`(source dialog)는 `pricing-view.tsx` 가 아니라 `components/settlement/settlement-form.tsx` 에 있다. TASK-1 이 그 자리에 둔다(TASK-1 context 4절). 정산 입력 화면 자리는 ADR 이 이미 `settlement-form.tsx` 로 적었다.
- 다른 탭 동의 때 `moveout_calc_complete` 가 새는 자리: 지금 `MoveoutCalculator` 의 4차 따라잡기 효과는 `subscribeConsent` 값(다른 탭 storage 이벤트도 받는다)이 granted 로 바뀌면 지금 결과로 보낸다. TC-012 는 그것이 없어야 하므로 TASK-2 가 출처가 `other_tab` 인 순간의 따라잡기를 막는다(TASK-2 context 3절).
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1~4차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0005 다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1~4차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 열셋을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0005 가 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
