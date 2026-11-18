<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0c
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI job 정의를 ADR-0008 7절 CIC-0029~0032 로 바꾸기

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 의 job id·이름·머리 주석을 ADR-0008 7절 CIC-0029~0032 로 바꾸고 빌드 job 의 `run:` 단계를 7절 CIC-0031 명령 한 줄로 줄인다. 파일 하나, batch 하나. 앱·시험 코드는 건드리지 않는다.
- 지금 판정할 것: 없음. task V·brief 와 다르게 가는 결정은 없다. ADR N절의 「단계는 그대로」 와 7절 CIC-0031 명령이 어긋나는 한 곳은 task 2절·Notes 가 이미 7절을 따르라고 정했고 그대로 했다.
- 남은 위험: (1) 빌드 job 에서 개발 빌드 단계(`cd apps/web && npm run build`)가 빠진다. `npm --prefix apps/web run build` 가 같은 `build` 스크립트를 돌려 잃는 확인은 없다. (2) V5 의 `git diff --name-only` 출력에는 `ci.yml` 말고 이 구현 문서 경로가 하나 더 나온다. 인프라 역할 규칙이 이 문서를 이 task 소유로 본다(TASK-0a 도 같은 꼴로 구현 문서를 함께 커밋했다). (3) 이 파일은 GitHub Actions 로 돌지 않아(ADR-0049) job 을 실제 러너에서 돌려 보지 않았다. 필수 job 셋의 명령은 로컬 게이트 래퍼가 같은 글자로 돌려 green 이다. `acceptance` job 은 글자를 바꾸지 않았다(이름 줄만 바뀜).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Gate 1 통과. 바꿀 파일과 job id·이름·명령이 task 2절에 글자로 적혀 있고 V1~V5 는 정적 대조라 모호하지 않다. `deps: []`.
- A2: 원문은 `context/TASK-0c.md` 사본이다. Product 저장소는 읽지 않는다.
- A3: 작은 변경 예외를 썼다(바꿀 코드 파일 하나, batch 하나). impl-plan·impl-worker subagent 없이 이 세션이 직접 고쳤다.
- A4: `ultra.config.json` 은 읽기만 한다(task 2절 명시적 제외). Source 루트의 추적하지 않는 파일을 읽어 `gates` 네 줄을 대조했다.
- A5: V5 의 기준 ref 는 `origin/epic/epic-20261119` 로 돌린다. worktree 를 그 ref 에서 잘랐고 로컬 `epic/epic-20261119` 은 에픽 worktree 가 같은 커밋(78bff9b)에 두고 있다.
- A6: 빌드 job 의 남은 단계 이름은 「정적 내보내기 빌드(설치를 겸한다, release.json 의 S6 빌드 명령)」 로 적었다. 단계 이름은 ADR 이 정하지 않았고 설치 단계가 따로 없는 까닭을 읽는 사람이 알게 하려는 것이다.
- A7: 머리 주석 3줄(「run: 단계는 … gates 와 글자 그대로 같다」)은 그대로 둔다. task 2절이 고치라고 한 것은 ADR·CIC 번호뿐이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | job id 셋과 이름 넷, 머리 주석 첫 줄의 ADR·CIC 번호를 바꾸고 빌드 job 의 설치·개발 빌드 단계를 뺀다 | read |

**손대지 말 것**(task 2절 이어받음)
- 앱·시험 코드(`apps/web/**`), `firebase.json`·`firestore.rules`, `.tool-versions`, `.gitignore`, `ultra.config.json`.
- `cic-0029-static`·`cic-0030-unit`·`acceptance` 의 `run:`·`if:`·`uses:` 단계와 `on:`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI job 넷을 CIC-0029~0032 로 바꾸고 빌드 job 을 7절 명령 한 줄로 줄이기 | `.github/workflows/ci.yml` | 파일 대조(V1~V4) + 래퍼 전체 게이트 |

이 batch 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작) 가운데 어느 것도 새로 쓰거나 고치지 않는다. CI 정의의 이름·명령 글자를 바꾸는 일이라 시험 파일을 만들지 않는다.

## 4. 검증 매핑

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 래퍼로만 돌린다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `jobs:` 아래 id 가 `cic-0029-static`·`cic-0030-unit`·`cic-0031-build`·`acceptance` 넷이고 `name:` 이 CIC-0029~0032 로 시작한다. 옛 번호 `git grep` 결과가 없다 | job id 넷과 이름 앞머리 |
| V2 | 1 | static | 필수 job 셋의 `run:` 명령을 context 사본 1절·`ultra.config.json` 의 `gates` 와 글자로 대조한다 | 네 명령 문자열이 `gates` 에 모두 있다 |
| V3 | 1 | static | `test/acceptance`·`playwright test` 가 `acceptance` job 에만 있고 `if:` 셋이 그대로다 | 인수 시험 명령의 자리와 `if:` |
| V4 | 1 | static | `on:` 아래 `workflow_dispatch` 하나, `pull_request`·`push` 없음, job 마다 `runs-on`·`steps` | 트리거 |
| V5 | 1 | static | 커밋 뒤 `git diff --name-only origin/epic/epic-20261119...HEAD` | `ci.yml` 과 이 구현 문서뿐 |

## 5. 리스크·트레이드오프

- 리스크 1: job id 를 다른 파일이 이름으로 가리키면 끊긴다. 저장소 안에서 `cic-002` 를 가리키는 추적 파일은 `ci.yml` 자신과 앞 에픽의 `.planning` 기록뿐이었다(6절 graphify 칸). 하네스는 id 가 아니라 job 정의를 읽어 필수 여부를 `acceptance` 포함 여부로 가른다(ADR 7절).
- 리스크 2: 7차 CIC-0025~0028 이 job 앵커를 잃는다. 7차 에픽이 닫혀 앵커 판정을 다시 돌지 않는다(task Notes).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 파일 대조(id `cic-0029-static`·`cic-0030-unit`·`cic-0031-build`·`acceptance`, 이름 `CIC-0029 웹 정적 검사(lint·타입)`·`CIC-0030 단위 시험(인수 시험 제외)`·`CIC-0031 정적 내보내기 빌드`·`CIC-0032 acceptance 인수 시험`). `git grep -n -E "cic-002[5-8]\|CIC-002[5-8]\|ADR-0007\|pull_request\|push" -- .github/workflows/ci.yml` 출력 없음<br>V2 충족 · static `run:` 대조. CIC-0029 는 설치 단계 뒤 `cd apps/web && npx eslint .`·`cd apps/web && npx tsc --noEmit`, CIC-0030 은 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 가 든 vitest 명령, CIC-0031 은 `npm --prefix apps/web ci && npm --prefix apps/web run build` 한 단계. 네 문자열이 Source 루트 `ultra.config.json` 의 `gates` 네 줄과 글자 그대로 같다(어긋난 줄 없음). 래퍼가 같은 네 명령을 돌려 `GATE_VERIFY_RESULT=green checks=4`<br>V3 충족 · static `test/acceptance`·`playwright test` 는 `acceptance` job 의 두 단계에만 있고 둘에 `if: always() && steps.build.outcome == 'success'`, 리포트 올리기 단계에 `if: always()` 가 있다(이 job 은 이름 줄만 바뀜)<br>V4 충족 · static `on:` 아래 `workflow_dispatch` 하나, 위 `git grep` 에 `pull_request`·`push` 없음, job 넷 모두 `runs-on: macos-latest`·`steps` 가 있다<br>V5 · 커밋 뒤 확인. 출력은 `.github/workflows/ci.yml` 과 이 구현 문서 둘이다(판정 요약 남은 위험 2) | skip: graphify MCP 연결이 끊겨 있다(`CONNECTION_CLOSED`). 바꾼 것은 워크플로 정의 하나이고 코드 심볼이 아니다. job id 를 가리키는 곳은 `git grep` 으로 봤다 | 해당 없음: 시험 코드를 쓰지 않았다. 대신 바꾸기 전 파일에서 V1 의 `git grep` 이 맞는 줄을 냈을 것임은 바꾸기 전 원문(옛 id 셋·이름 넷·머리 주석)으로 확인했고 바꾼 뒤 출력이 비었다 | 테스트: 없음(CI 정의 글자 변경, 결함 종류 다섯에 해당 없음)<br>주석 문체: 고친 주석 한 줄과 단계 이름 한 줄, 직역·의인화 0건 |

## N. Notes

- 착수 지점: 78bff9b
- 작은 변경 예외로 메인 세션이 직접 구현했다(1절 A3).
