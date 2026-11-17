---
doc-type: impl
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0c
created: 2026-11-17
status: done
---

# TASK-0c 구현 문서: CI job 정의를 ADR-0002 7절 CIC-0005~0008 로 바꾸기

## 판정 요약

- 지금 판정할 것: 없음. task V 와 다르게 간 결정이 없다.
- 미결 사안: 없음.
- 작은 변경 예외: 바꾸는 파일이 `.github/workflows/ci.yml` 하나이고 batch 도 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다.
- 화면 변화 없음(UI task 아님).

## 1. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `.github/workflows/ci.yml` | job 넷을 `cic-0005-static`·`cic-0006-unit`·`cic-0007-build`·`acceptance`(이름 CIC-0005~0008)로 바꾼다 |
| `.planning/epics/multi-unit-utility-splitter-i2/impl/TASK-0c.md` | 이 구현 문서 |

## 2. 가정

- 필수 job 셋은 1차 꼴대로 맨 앞에 `cd apps/web && npm ci --prefer-offline` 설치 단계를 둔다. 이 명령은 CIC-0005 명령에 들어 있고 `gates` 첫 줄이라 새 명령을 더한 것이 아니다. 깨끗한 checkout 에서 `npm run build`·`npx vitest` 가 돌려면 설치가 먼저 있어야 한다.
- CIC-0007 은 ADR 이 적은 순서대로 개발 빌드(`cd apps/web && npm run build`) 단계 다음에 배포 빌드(`npm --prefix apps/web ci && npm --prefix apps/web run build`) 단계를 둔다.
- 인수 시험 job 도 1차처럼 `actions/setup-java@v4`(zulu 21)와 설치 단계를 두고 그 뒤에 ADR 7절 단계 셋(`build`·`vitest`·`e2e`)과 `if: always()` 리포트 올리기 단계를 둔다.
- 머리 주석에서 1차 CIC 번호를 뺐다. V1 이 그 번호 문자열이 파일에 없기를 요구한다.
- V5 는 바뀐 파일이 `ci.yml` 하나이기를 요구한다. 인프라 워커 규칙이 이 task 의 구현 문서 한 경로를 task 소유로 보므로 구현 문서는 함께 커밋한다.

## 3. commit 로드맵

1. `ci.yml` job 교체와 이 구현 문서를 한 커밋으로 올린다.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `ci.yml` 의 job id 와 `name:` 을 Grep 으로 대조, `CIC-000[1-4]`·`cic-000[1-3]` 0건 |
| V2 | 필수 job `run:` 명령을 context 사본 2절과 `ultra.config.json` `gates` 여섯 줄에 글자 대조 |
| V3 | `test/acceptance` 실행·`playwright test` 가 `acceptance` job 에만 있는지, `if:` 줄 셋 확인 |
| V4 | `on:` 아래 `workflow_dispatch` 하나, `pull_request`·`push` 0건 |
| V5 | `git diff --name-only` 로 바뀐 파일 확인 |

## 6. 자가검증 기록

### batch 1

- 테스트: 없음(CI 정의 YAML 만 바꿨고 앱·시험 코드는 그대로다).
- V1: job id 넷 `cic-0005-static`·`cic-0006-unit`·`cic-0007-build`·`acceptance`. 이름 앞머리 `CIC-0005 `~`CIC-0008 `. `CIC-000[1-4]`·`cic-000[1-3]` Grep 0건.
- V2: 필수 job `run:` 여섯 줄이 context 사본 2절 CIC-0005~0007 명령과 같고 `ultra.config.json` `gates` 여섯 줄에 모두 있다. 어긋난 줄 없음.
- V3: `npx vitest run test/acceptance`·`npx playwright test` 는 `acceptance` job 의 `vitest`·`e2e` 단계에만 있다(`cic-0006-unit` 의 `test/acceptance` 는 `--exclude` 인자다). 두 단계에 `if: always() && steps.build.outcome == 'success'`, 리포트 단계에 `if: always()`.
- V4: `on:` 아래 `workflow_dispatch` 하나. `pull_request`·`push` 0건. 두 칸 들여쓰기, job 마다 `runs-on`·`steps` 있음.
- V5: 바뀐 파일은 `ci.yml` 과 이 구현 문서다(2절 가정).
- 게이트: `gate_verify.sh` 결과는 PR 본문 확인 기록에 적는다.
