<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-3
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-3.md
related:
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 TC-i5-005 총액 칸 기대값을 쉼표 꼴로 고친다(시험 수정)

## 판정 요약

- 만드는 것: `apps/web/e2e/acceptance/i5-next-month.spec.ts` 의 TC-i5-005 마지막 장면에서 파일을 불러온 뒤 총액 칸 값을 `"90000"` 대신 `"90,000"` 으로 단언한다. 한 줄과 주석 한 줄만 바꾼다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 테스트 계획 원문은 숫자 값 90000 을 말하고 화면 표시 규칙은 천 단위 쉼표 꼴이라 계획을 바꾸지 않고 맞출 수 있다(아래 A1).

## 1. 가정·전제

- A1: TC-i5-005 원문(context/TASK-0d.md 48줄)의 「`i2.01.bill_total` 값이 90000 이다」 는 칸에 든 숫자 값을 말한다. 화면 꼴은 brief.md 259줄 「숫자는 `Intl.NumberFormat('ko-KR')` 로 천 단위 쉼표를 찍고」 와 context/TASK-1.md 32줄 「금액은 `Intl.NumberFormat('ko-KR')` 천 단위 쉼표 꼴」 을 따르고, 같은 칸을 같은 파일 불러오기 뒤에 견주는 2차 TC-i2-009(`apps/web/e2e/acceptance/i2-settlement.spec.ts:133`)가 이미 `toHaveValue("90,000")` 으로 단언한다. 그래서 `"90,000"` 이 계획과 같은 뜻이다.
- A2: frontmatter `test-fix-base` 대로 worktree 를 `origin/feat/multi-unit-utility-splitter-i5-TASK-1`(a332ffe)에서 잘랐고 구현 코드는 읽지 않고 돌리기만 했다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/e2e/acceptance/i5-next-month.spec.ts` | TC-i5-005 총액 칸 기대값 `"90000"` → `"90,000"` |
| `.planning/epics/multi-unit-utility-splitter-i5/impl/TASK-3.md` | 이 문서 |

## 3. Commit 로드맵

| batch | 커밋 | 파일 |
|---|---|---|
| 1 | test: TC-i5-005 총액 칸 기대값을 쉼표 꼴로 고친다 | 위 두 파일 |

## 4. 검증 매핑

| V | batch | 종류 | 방법 | 기대 |
|---|---|---|---|---|
| V1 | 1 | static | 고친 줄과 계획 원문 줄 대조 | 6절에 대조 줄이 있다 |
| V2 | 1 | integration | 에뮬레이터 안 Playwright 로 `i5-next-month.spec.ts` 실행 + 게이트 래퍼 | TC-i5-005 통과, 래퍼 green |
| V3 | 1 | static | `git diff --stat origin/feat/multi-unit-utility-splitter-i5-TASK-1` | 2절 두 파일뿐 |

## 5. 리스크·트레이드오프

- 기대값을 표시 꼴로 바꿨으므로 앞으로 총액 칸 표시 규칙이 바뀌면 TC-i2-009 와 함께 이 줄도 바뀐다.
- graphify skip 사유: 시험 파일 한 줄 기대값만 바꾼다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `i5-next-month.spec.ts:223` `toHaveValue("90,000")` ← context/TASK-0d.md 48줄 「`i2.01.bill_total` 값이 90000 이다」(숫자 값) + brief.md 259줄 「`Intl.NumberFormat('ko-KR')` 로 천 단위 쉼표」 + context/TASK-1.md 32줄 「천 단위 쉼표 꼴」. 같은 칸을 견주는 TC-i2-009(`i2-settlement.spec.ts:133`)와 같은 꼴<br>V2 충족 · integration `cd apps/web && npm run build:acceptance` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "npx playwright test e2e/acceptance/i5-next-month.spec.ts"` → `3 passed (24.6s)`(TC-i5-001·003·005). 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/multi-unit-utility-splitter-i5-TASK-1` → `GATE_VERIFY_RESULT=green checks=6`. 골든 파일은 이 시험에 없어 다시 뽑을 것이 없다<br>V3 충족 · 바뀐 경로가 2절 두 파일뿐 | skip(시험 기대값 한 줄) | 해당 없음(시험 수정 task. 고치기 전 red 는 TASK-1 워커의 보고) | 테스트: `apps/web/e2e/acceptance/i5-next-month.spec.ts`<br>테스트 이름: TC-multi-unit-utility-splitter-i5-005(이름 바꾸지 않음)<br>케이스 판단: 기대값 한 줄만 바꿨고 다른 장면 단언은 그대로다<br>주석 문체: 한국어 평서문 |

검증 제한: 게이트 래퍼는 인수 시험을 경로 제외로 빼므로(ultra.config.json `gates`) e2e 실행은 설정의 `tc_runners` playwright 명령(prepare·wrap)을 직접 돌려 확인했다.

## N. Notes

_N/A_
