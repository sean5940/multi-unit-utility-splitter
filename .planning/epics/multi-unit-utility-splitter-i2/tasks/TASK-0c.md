<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 정의를 ADR-0002 7절 CIC-0005~0008 로 바꾸기

## 1. 목적

`.github/workflows/ci.yml` 의 1차 job 넷(CIC-0001~0004)을 ADR-0002 7절 job 넷(CIC-0005~0008)으로 바꾼다. CIC 는 S4b 끝에 job 이름 앞머리로 앵커가 잡혀야 하므로(trace needs S4b `anchored-by`) 이번 에픽의 CIC-ID 가 job 이름에 있어야 한다. CI 정의는 인프라 소유라(Product `pipeline.yaml` 의 `owns.infra.source`) 인프라 task 로 둔다. 저장소에 CI 가 이미 있어 골격을 새로 만드는 것은 아니고 job 정의만 바꾼다.

- 연결되는 brief 능력: ADR-0002 7절 CI 체크, N절 「CI job 교체」.
- 끝나면: 하네스가 로컬에서 읽는 필수 job 셋(정적 검사·단위 시험·빌드)과 비필수 인수 시험 job 하나가 ADR 7절 명령 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 하나.
  - job id·이름: `cic-0005-static`(CIC-0005 의존성 설치와 웹 정적 검사(lint·타입)), `cic-0006-unit`(CIC-0006 단위 시험(인수 시험 제외)), `cic-0007-build`(CIC-0007 정적 내보내기 빌드(개발·배포 두 꼴)), `acceptance`(CIC-0008 acceptance 인수 시험). 이름 앞머리는 CIC-ID 다.
  - `run:` 단계는 context 사본 2절 명령 글자 그대로다. CIC-0008 은 단계 셋(`build`·`vitest`·`e2e`, 뒤 둘은 `if: always() && steps.build.outcome == 'success'`)과 `if: always()` 리포트 올리기 단계로 둔다.
  - `on:` 은 `workflow_dispatch` 만 둔다(`pull_request`·`push` 를 넣지 않는다, ADR-0049). 런타임 판은 루트 `.tool-versions` 가 정본이고 `uses:` 단계는 1차처럼 둔다.
- 명시적 제외 (non-goals): 앱·시험 코드, `firebase.json`·`firestore.rules`, `.tool-versions`, `ultra.config.json`(추적하지 않는 파일이고 드레인 설정은 S4a 엔지니어 몫이다. ADR N절대로 이미 7절 명령과 같다).
- 건드리면 회귀 나는 것: 필수 job 명령이 `ultra.config.json` 의 `gates` 와 어긋나면 L1 게이트 재실행과 로컬 CI 결과가 갈린다. 인수 시험이 필수 job 에 들면 진입 웨이브 동안 red 라 task 가 막힌다(plan-infra-05).

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0002 7절과 N절, 등록부 GitHub 줄(CI 는 로컬에서 돈다).

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 job id 가 `cic-0005-static`·`cic-0006-unit`·`cic-0007-build`·`acceptance` 넷뿐이고 각 `name:` 이 `CIC-0005 `·`CIC-0006 `·`CIC-0007 `·`CIC-0008 ` 으로 시작한다. `cic-0001`~`cic-0003` job id 와 `CIC-0001`~`CIC-0004` 이름이 파일에 없다.
- [ ] V2 (plan-infra-05): 필수 job 셋의 `run:` 명령이 context 사본 2절 CIC-0005~0007 명령과 글자 그대로 같고, CIC-0006 테스트 명령이 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 로 인수 시험을 뺀다. 같은 명령 문자열들이 Source 루트 `ultra.config.json` 의 `gates` 에 모두 있다(파일을 읽어 대조하고 고치지 않는다. 어긋나면 PR 에 어긋난 줄을 적는다).
- [ ] V3: 인수 시험 명령(`test/acceptance` 를 돌리는 vitest, `playwright test`)은 job id 에 `acceptance` 가 든 job 에만 있다. 그 job 의 시험 단계 둘에 `if: always() && steps.build.outcome == 'success'` 가, 리포트 올리기 단계에 `if: always()` 가 있다.
- [ ] V4: `on:` 아래 키가 `workflow_dispatch` 하나이고 `pull_request`·`push` 가 파일에 없다. 들여쓰기가 1차 파일과 같은 두 칸 YAML 이다(job 마다 `runs-on`·`steps` 가 있다).
- [ ] V5: `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 가 `.github/workflows/ci.yml` 하나다.

## N. Notes

- 원문 사본: `../context/TASK-0c.md`(ADR-0002 7절과 N절 「로컬 게이트 맞춤」·「CI job 교체」).
- plan-infra-01 의 TASK-0c 존재 조건(CI 가 없을 때)과 달리 CI 가 이미 있다. 그래도 ADR-0002 가 job 을 바꾸라고 정했고 CI 정의는 인프라 소유라 이 번호로 둔다.
- 남은 위험: CIC-0008 빌드 단계는 ADR 대로 에뮬레이터 주소만 넣고 시험 측정 ID(`G-TEST000000`)를 넣지 않는다. Playwright 설정의 `webServer` 가 `npm run build:acceptance` 로 다시 빌드하므로 이벤트 TC 는 그 빌드를 본다. vitest 인수 시험은 빌드 산출물을 쓰지 않는다.
