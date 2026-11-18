<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-0c
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/tasks/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI job 정의를 ADR-0007 7절 CIC-0025~0028 로 바꾸기

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 의 job id 셋(`cic-0025-static`·`cic-0026-unit`·`cic-0027-build`)과 `name:` 넷(`CIC-0025`~`CIC-0028`), 머리 주석 첫 줄의 ADR·CIC 번호를 ADR-0007 7절 값으로 바꾼다. `run:`·`if:`·`uses:` 단계와 `on:` 은 한 글자도 바꾸지 않는다.
- 지금 판정할 것: task V·ADR 과 다르게 가는 결정 없음.
- 남은 위험: 6차 CIC-0021~0024 는 job 앵커를 잃는다. 6차 에픽이 이미 닫혀 앵커 판정을 다시 돌지 않는다(task N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `run:` 명령은 context 사본 1절 CIC-0025~0028 명령과 이미 글자 그대로 같다(context 사본 3절). 이 task 는 이름과 id 만 바꾼다.
- A2: `ultra.config.json` 은 git 이 추적하지 않는 파일이라 읽어서 대조만 하고 고치지 않는다(task 2절 제외 항목).
- A3: 바꾼 소스 파일이 하나이고 batch 가 하나라 작은 변경 예외로 impl-plan·impl-worker subagent 없이 메인 세션이 직접 구현했다.
- A4: V5 의 `git diff --name-only` 에는 `ci.yml` 말고 이 구현 문서가 함께 나온다. 구현 문서는 워커 절차가 쓰게 한 이 task 소유 경로다(6차까지의 TASK-0c 와 같다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | 머리 주석 첫 줄(ADR-0006 두 곳, CIC-0021~0024), job id 셋, `name:` 넷 | read |

**손대지 말 것**: `run:`·`if:`·`uses:` 단계, `on:`, 앱·시험 코드, `firebase.json`·`firestore.rules`, `.tool-versions`, `ultra.config.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI job id·이름을 CIC-0025~0028 로 바꾸기 | `.github/workflows/ci.yml` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i7` |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | job id·`name:` 줄 대조와 옛 번호 `git grep` | job id 가 넷뿐이고 이름 앞머리가 CIC-0025~0028 이다. 옛 번호 grep 결과가 없다. |
| V2 | 1 | static | 필수 job `run:` 줄을 context 사본 1절·`ultra.config.json` 의 `gates` 와 대조 | 필수 job 셋의 명령이 ADR 명령과 같고 단위 시험이 인수 시험을 뺀다. 같은 문자열이 `gates` 에 모두 있다. |
| V3 | 1 | static | 인수 시험 명령이 있는 줄과 `if:` 줄 대조 | 인수 시험 명령이 `acceptance` job 에만 있고 `if:` 조건 셋이 있다. |
| V4 | 1 | static | `on:` 아래 키와 `runs-on`·`steps` 줄 대조 | `on:` 이 `workflow_dispatch` 하나이고 job 마다 `runs-on`·`steps` 가 있다. |
| V5 | 1 | static | `git diff --name-only` 대조 | 바뀐 소스 경로가 `.github/workflows/ci.yml` 하나다. |

## 5. 리스크·트레이드오프

- 리스크: 필수 job 명령이 `gates` 와 어긋나면 로컬 게이트와 CI 결과가 갈린다. 대응: `run:` 줄은 diff 에 없고 여섯 명령을 `gates` 와 한 줄씩 대조했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (job id 줄이 11·26·39·56행의 `cic-0025-static`·`cic-0026-unit`·`cic-0027-build`·`acceptance` 넷뿐, `name:` 이 12·27·40·57행에서 `CIC-0025 `~`CIC-0028 ` 로 시작, `git grep -n -E "cic-002[1-4]\|CIC-002[1-4]\|ADR-0006" -- .github/workflows/ci.yml` 출력 없음)<br>V2 충족 · static (필수 job 의 `run:` 여섯 줄은 diff 에 없고 context 사본 1절 CIC-0025~0027 명령과 같다. 37행 단위 시험 명령에 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 가 있다. 여섯 명령 모두 `ultra.config.json` 의 `gates` 14~19행에 같은 문자열로 있다. 어긋난 줄 없음)<br>V3 충족 · static (`test/acceptance` 를 돌리는 vitest 는 76행, `playwright test` 는 80행으로 둘 다 `acceptance` job 안이다. 37행의 `test/acceptance` 는 제외 인자다. 75·79행에 `if: always() && steps.build.outcome == 'success'`, 82행 리포트 올리기에 `if: always()`)<br>V4 충족 · static (`on:` 아래가 8행 `workflow_dispatch:` 하나, `pull_request`·`push` 는 파일에 없음, job 넷 모두 `runs-on`·`steps` 있음)<br>V5 충족 · static (`git diff --name-only` 가 `.github/workflows/ci.yml` 과 이 구현 문서뿐)<br>래퍼 결과: `GATE_VERIFY_RESULT=green checks=6` | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED). 코드 심볼을 바꾸지 않았다. 옛 job id 를 가리키는 곳은 추적 파일 가운데 `ci.yml` 뿐인지 `git grep` 으로 확인했다 | 해당 없음: 시험을 쓰지 않은 static 검증 task 다 | - 테스트: 없음 (새로 쓰거나 고친 시험 파일 0개. CI 정의의 이름·id 만 바꿨고 V1~V5 가 모두 static 대조다)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 원문 사본: `.planning/epics/multi-unit-utility-splitter-i7/context/TASK-0c.md` 1절(ADR-0007 7절), 2절(N절 「로컬 게이트 맞춤」·「CI job 교체」), 3절(지금 파일과의 차이).
