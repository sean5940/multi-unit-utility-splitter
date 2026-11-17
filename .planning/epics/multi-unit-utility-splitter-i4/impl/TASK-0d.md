<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-0d
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/tasks/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0d.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 4차 인수 시험 TC-i4-001~014 작성과 3차 인수 시험 세 자리 고치기 (재계획 판 r2)

## 판정 요약

- 이 판은 S4a 재계획(2026-11-18) 뒤 다시 돈 판이다. 앞 판(브랜치 `feat/multi-unit-utility-splitter-i4-TASK-0d`, PR #24, head `ecd90a2`)은 재계획 전 epic root 에서 잘려 지금 epic root(`f0e71b5`)의 조상이 아니다. 그래서 새 브랜치 `feat/multi-unit-utility-splitter-i4-TASK-0d-r2` 를 지금 epic root 에서 잘랐다.
- 만드는 것: 앞 판의 시험 파일 10개(새 6개·고친 4개)를 `git show ecd90a2:<경로>` 로 읽어 그대로 옮기고, 재계획이 바꾼 TC-i4-011 원문에 맞춰 도우미 하나의 입력 순서를 고친다. 앱 코드·시험 설정·`package.json` 은 건드리지 않는다.
- 재계획이 바꾼 것과 이 판의 대응:
  1. 테스트 계획이 TC-i4-013 에 `baseline: green` 을 달았다(context 사본 머리말·3절 N절 원문). 앞 판의 TC-013 시험은 3차 `moveout_view` 동작을 그대로 보는 시험이라 고치지 않는다. 지금 green 인 것이 계획대로다.
  2. TC-i4-011 의 범위 오류 장면이 「`i3.01.start_date` 에 2026-10-31 을 먼저 넣은 뒤 나머지 일수 기준 입력을 넣는다」 로 바뀌었다. 앞 판의 `enterMoveoutDaysInputWith` 는 이미 퇴실일보다 시작일을 먼저 넣었지만 한 달 몫·기준 일수 뒤에 넣었다. 이 판은 거주 일수 기준을 고르자마자 시작일을 넣고 그다음 기준 일수·한 달 몫·퇴실일 순으로 넣는다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 확인할 가정 하나: 시작일을 「먼저」 넣는 자리를 거주 일수 기준 선택 바로 뒤로 잡았다(호실 이름·공과금·기준 선택은 그 앞). 시작일 칸이 거주 일수 기준을 고르기 전에도 보이는지는 brief 「UX 요지」에 적혀 있지 않다. 3차 도우미 `enterMoveoutDaysInput` 도 기준 선택 뒤에 시작일을 넣는다. 결과를 낼 수 있는 값(한 달 몫·퇴실일)보다 앞이라 원문이 막으려는 「자동 채움이 결과를 먼저 내는 일」 은 막힌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- 앞 판 구현 문서(`ecd90a2` 의 같은 경로)의 1~5절 가정·영향 파일·작성 요령·검증 매핑·리스크를 그대로 따른다. 이 판에서 달라진 것만 아래와 판정 요약에 적는다.
- 앞 판의 첫 검증이 Playwright 리포트 최상위 오류 `loading playwright` 로 4차 e2e TC 를 `compile_error` 로 셌다. 앞 판 워커는 같은 head 에서 재현하지 못했다. 이 판은 V3 실행 리포트의 최상위 `errors` 를 직접 확인해 6절에 적는다.

## 2. 영향 파일

| 파일 | 변경 | 출처 |
|---|---|---|
| `apps/web/test/acceptance/support/i4-base.ts` | 새 파일 | 앞 판 그대로 |
| `apps/web/test/acceptance/i4-moveout.test.ts` | 새 파일(TC-002·003·007·014 vitest) | 앞 판 그대로 |
| `apps/web/test/acceptance/i4-settlement-month.test.ts` | 새 파일(TC-010) | 앞 판 그대로 |
| `apps/web/test/acceptance/i3-moveout.test.ts` | TC-i3-002 날짜 단언 | 앞 판 그대로 |
| `apps/web/e2e/acceptance/i4-moveout.spec.ts` | 새 파일(TC-001·004·005·006·008) | 앞 판 그대로 |
| `apps/web/e2e/acceptance/i4-moveout-events.spec.ts` | 새 파일(TC-011·012·013·014) | 앞 판 그대로 |
| `apps/web/e2e/acceptance/i4-settlement-month.spec.ts` | 새 파일(TC-009) | 앞 판 그대로 |
| `apps/web/e2e/acceptance/i3-moveout.spec.ts` | TC-i3-004 날짜 부분 빼기 | 앞 판 그대로 |
| `apps/web/e2e/acceptance/i3-moveout-events.spec.ts` | TC-i3-012 `span` 칸 | 앞 판 그대로 |
| `apps/web/e2e/support/app.ts` | `K4`·입력 도우미 추가 | 앞 판 + `enterMoveoutDaysInputWith` 입력 순서 수정 |

## 3. Commit 로드맵

- 커밋 1(test): 앞 판 시험 10개 이식과 TC-i4-011 입력 순서 수정. 바꿀 파일은 10개지만 새로 쓰는 코드는 도우미 한 곳이라 batch 하나로 이 세션이 직접 했다.
- 커밋 2(docs): 이 구현 문서.

## 4. 검증 매핑

task 4절 V1~V7 을 그대로 쓴다. 게이트 배정은 앞 판 4절과 같다(V1·V7 static, V2~V6 integration). 비교 기준 `epic/multi-unit-utility-splitter-i4` 는 `origin/epic/multi-unit-utility-splitter-i4` 로 읽는다.

## 5. 리스크·트레이드오프

- 기대값 오타: 4차 TC 의 green 경로는 TASK-1·2 구현 전이라 이 task 에서 실행할 수 없다. 앞 판이 TC 원문과 줄 대 줄로 맞대고 금액을 손계산했다(앞 판 6절).
- 에뮬레이터 포트 공유: 같은 기기의 다른 세션이 Firestore 에뮬레이터(8080·4400)를 쓰고 있으면 V2·V3 이 시작하지 못한다. 기다렸다가 다시 돌린다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (이식·TC-011 순서) | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=f0e71b5 tree=df35c76d1c23ee9059658673badf80e1340f53ac tests=unset`(이식·수정 뒤, 커밋 전)<br>이식 무결성 · 수정 전 `git diff --stat origin/feat/multi-unit-utility-splitter-i4-TASK-0d -- apps/web` 빈 출력(10개 파일이 앞 판과 같음). 그 뒤 `app.ts` 의 `enterMoveoutDaysInputWith` 한 곳만 바꿨다<br>V2 충족 · task 명령 그대로 vitest 인수 시험 18개 중 실패 6: TC-i4-002(`i4-moveout.test.ts:39` `toMatchObject` ok true 기대)·003(`:204` `start_too_early` 기대 대 `date_out_of_range`)·007(`:296`)·014(`:341` true 기대 대 false)·010(`i4-settlement-month.test.ts:15`), TC-i3-002(`i3-moveout.test.ts:99` `moveout_before_start` 기대 대 `date_out_of_range`). 모두 `AssertionError`. 1·2차와 TC-i3-006·010 포함 12개 통과. 수집·import·컴파일 실패 0<br>V3 충족 · 세 spec 10개 중 9개가 expect 계열 실패로 red(001·004·005·006·008·009·011·012·014). TC-i4-013 통과 — 테스트 계획 `baseline: green`. `acceptance-e2e.json` 최상위 `errors` 는 `[]`(`loading playwright` 없음). action timeout·webServer 실패 0. 리포트의 `Timeout 5000ms exceeded` 는 TC-014 `expect.poll` 대기 한 곳이다<br>V4 충족 · `acceptance-vitest.json`(002·003·007·010·014)과 `acceptance-e2e.json`(001·004·005·006·008·009·011·012·013·014)을 합치면 001~014 열넷<br>V5 충족 · `playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4` 37개 통과·실패 0(TC-i3-004 눈금 부분·TC-i3-012 `span` 포함)<br>V6 충족 · V2·V3 을 같은 순서로 한 번 더 돌려 vitest 실패 6·Playwright 실패 9·통과 TC-013 으로 TC 별 결과가 같았다. 뒤 `git status --short` 에 `??` 는 이 구현 문서뿐(커밋 대상)<br>V7 충족 · `apps/web/` 아래 바뀐 경로 10개가 모두 `test/acceptance/`·`e2e/` 아래 | skip: 시험 파일만 변경(앱 export 변경 없음). graphify MCP 연결 실패(CONNECTION_CLOSED). `enterMoveoutDaysInputWith` 호출자는 Grep 으로 `i4-moveout-events.spec.ts` 세 곳(138·145·181행)뿐임을 확인 | N/A — red-first 가 판별이다. TC-011 은 범위 오류 장면 앞(`i4-moveout-events.spec.ts:86` 두 달 결과 `20,333원`)에서 먼저 지므로 바꾼 입력 순서는 구현 task 의 green 때 처음 실행된다 | 테스트: `apps/web/test/acceptance/i4-moveout.test.ts`(TC-002·003·007·014), `apps/web/test/acceptance/i4-settlement-month.test.ts`(TC-010), `apps/web/test/acceptance/i3-moveout.test.ts`(TC-i3-002 수정), `apps/web/e2e/acceptance/i4-moveout.spec.ts`(TC-001·004·005·006·008), `apps/web/e2e/acceptance/i4-moveout-events.spec.ts`(TC-011·012·013·014), `apps/web/e2e/acceptance/i4-settlement-month.spec.ts`(TC-009), `apps/web/e2e/acceptance/i3-moveout.spec.ts`(TC-i3-004 수정), `apps/web/e2e/acceptance/i3-moveout-events.spec.ts`(TC-i3-012 수정) ← V2·V3·V5 — 케이스 수와 경계값 판단은 앞 판 6절 batch 1~10 기록과 같다(시험 본문 그대로 이식). 이 판에서 바꾼 것은 도우미 입력 순서 하나<br>테스트 이름: 제목 18개(새 15·고친 3차 3) 대조, 걸린 것 없음<br>케이스 판단: TC 하나에 테스트 하나이고 TC-014 만 task 2절대로 vitest(`hasRecentMoveoutCalc`)와 Playwright 둘로 나눴다. 둘 다 같은 앞머리이고 둘 다 red 다. 모두 V·결함 종류 대응<br>주석 문체: 바꾼 도우미 주석 1곳 직역·의인화·자리 0건 |

## N. Notes

- 앞 판 구현 문서 전체(작성 요령·검산식·리뷰 수정 기록)는 `git show ecd90a2:.planning/epics/multi-unit-utility-splitter-i4/impl/TASK-0d.md` 로 본다. 앞 판 PR #24 는 닫지 않고 사람에게 남긴다.
- 이 task 는 화면을 바꾸지 않는 시험 task 다. TC-013 green 은 이제 계획대로라 막힘 사유가 아니다.
