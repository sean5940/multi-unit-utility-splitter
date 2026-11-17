<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: done
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-0c
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/tasks/TASK-0c.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI job 정의를 ADR-0003 7절 CIC-0009~0012 로 바꾸기

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 의 job id 셋과 `name:` 넷, 머리 주석 한 줄을 ADR-0003 7절 값으로 바꾼다. `run:`·`if:`·`uses:` 단계는 그대로 둔다.
- 지금 판정할 것: 없다. 명령은 2차 파일과 글자 그대로 같고 Source 루트 `ultra.config.json` 의 `gates` 여섯 줄과도 같다.
- 남은 위험: 2차 CIC-0005~0008 은 job 앵커를 잃는다(ADR-0003 3절 Negative, 2차 에픽은 닫혀 있다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바꿀 파일이 하나고 batch 가 하나라서 워커 프롬프트의 작은 변경 예외대로 이 세션이 impl-plan·impl-worker subagent 없이 직접 구현한다.
- A2: 머리 주석 첫 줄만 ADR-0003 으로 고친다. 나머지 주석 셋(로컬 실행·gates 일치·`uses:` 건너뜀)은 이번 에픽에서도 사실이라 그대로 둔다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | job id·이름·머리 주석을 ADR-0003 7절 값으로 바꾼다 | read |
| `.planning/epics/multi-unit-utility-splitter-i3/impl/TASK-0c.md` | 신규 | 이 구현 문서 | read |

**손대지 말 것**: `ultra.config.json`(추적하지 않는 파일, 읽어 대조만 한다), 앱·시험 코드, `firebase.json`·`firestore.rules`, `.tool-versions`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI job 을 CIC-0009~0012 로 바꾸기 | `.github/workflows/ci.yml`, 이 문서 | Grep 으로 V1~V4 정적 대조, 게이트 래퍼 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | job id 와 `name:` 앞머리를 Grep 으로 읽고 옛 id·CIC-0005~0008 이 없는지 본다 | `.github/workflows/ci.yml` 의 job id 가 `cic-0009-static`·`cic-0010-unit`·`cic-0011-build`·`acceptance` 넷뿐이고 각 `name:` 이 `CIC-0009 `·`CIC-0010 `·`CIC-0011 `·`CIC-0012 ` 으로 시작한다. <!-- style-exempt: 원문 인용 --> |
| V2 | 1 | static | 필수 job 셋의 `run:` 을 context 사본 1절·`ultra.config.json` `gates` 와 줄마다 대조한다 | 필수 job 셋의 `run:` 명령이 context 사본 1절 CIC-0009~0011 명령과 글자 그대로 같고, CIC-0010 테스트 명령이 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 로 인수 시험을 뺀다. <!-- style-exempt: 원문 인용 --> |
| V3 | 1 | static | `test/acceptance`·`playwright test`·`if:` 줄 위치를 Grep 으로 본다 | 인수 시험 명령은 job id `acceptance` 에만 있다. 그 job 의 시험 단계 둘에 `if: always() && steps.build.outcome == 'success'` 가, 리포트 올리기 단계에 `if: always()` 가 있다. <!-- style-exempt: 원문 인용 --> |
| V4 | 1 | static | `on:` 아래 키와 `pull_request`·`push` 문자열을 Grep 으로 본다 | `on:` 아래 키가 `workflow_dispatch` 하나이고 `pull_request`·`push` 가 파일에 없다. job 마다 `runs-on`·`steps` 가 있다. <!-- style-exempt: 원문 인용 --> |
| V5 | 1 | static | `git diff --name-only` 로 바뀐 파일을 본다 | `git diff --name-only epic/multi-unit-utility-splitter-i3...HEAD` 가 `.github/workflows/ci.yml` 하나다. <!-- style-exempt: 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크: V5 는 바뀐 파일이 ci.yml 하나라고 적었지만 워커 절차가 이 구현 문서를 같은 PR 에 넣게 한다. 인프라 규칙이 이 문서 경로를 task 소유로 보므로 범위 위반은 아니다.
- 대응: PR 본문에 두 파일이 바뀐 까닭을 적는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: Grep 결과 job id 줄 11·26·39·56 이 `cic-0009-static`·`cic-0010-unit`·`cic-0011-build`·`acceptance`, `name:` 줄 12·27·40·57 이 `CIC-0009 `~`CIC-0012 ` 으로 시작한다. 옛 id·옛 CIC 번호 정규식(`cic-000[5-7]|CIC-000[5-8]`)에 걸리는 줄은 0건이다(아래 Notes).<br>V2 충족 · static: `run:` 여섯 줄(20·22·24·37·50·52)이 `ultra.config.json` `gates` 14~19줄과 글자 그대로 같고 CIC-0010 명령에 두 `--exclude` 가 있다.<br>V3 충족 · static: `test/acceptance` 실행·`playwright test` 는 76·80줄(acceptance job)에만 있고 75·79줄에 `if: always() && steps.build.outcome == 'success'`, 82줄에 `if: always()` 가 있다.<br>V4 충족 · static: `on:` 아래 `workflow_dispatch:` 하나, `pull_request`·`push` 0건, job 넷 모두 `runs-on`·`steps` 가 있다.<br>V5 부분 충족 · `git diff --name-only` 는 ci.yml 과 이 구현 문서 둘이다(5절 리스크). | 그래프 서버 연결 실패로 쓰지 않았다. 파일 하나라 관계 질의가 필요 없다 | 해당 없음(시험 코드를 쓰지 않았다) | 테스트: 없음(CI 정의만 바꿨다)<br>게이트: `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` 결과 `GATE_VERIFY_RESULT=green checks=6 tests=unset` |

## N. Notes

- 처음 고친 머리 주석 첫 줄에 `CIC-0005~0008` 이 남아 V1 의 `git grep -n -E "cic-000[5-7]|CIC-000[5-8]"` 가 그 한 줄을 찾는다. task 2절이 이 주석을 「ADR-0003·CIC-0009~0012 로 고친다」라고만 해서 옛 번호를 지운다. 고친 뒤 주석은 「2차 job 넷을 이 넷으로 바꿨다」로 옛 번호 없이 적는다.
