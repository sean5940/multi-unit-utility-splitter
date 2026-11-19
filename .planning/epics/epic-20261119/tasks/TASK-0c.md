<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0008]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 정의를 ADR-0008 7절 CIC-0029~0032 로 바꾸기

## 1. 목적

`.github/workflows/ci.yml` 의 7차 job 넷(CIC-0025~0028)을 ADR-0008 7절 job 넷(CIC-0029~0032)으로 바꾼다. CIC 는 S4b 끝에 job 이름 앞머리로 앵커가 잡혀야 하므로(trace needs S4b `anchored-by`) 이번 에픽의 CIC-ID 가 job 이름에 있어야 한다. CI 정의는 인프라 소유라(Product `pipeline.yaml` 의 `owns.infra.source`) 인프라 task 로 둔다.

- 연결되는 brief 능력: ADR-0008 7절 CI 체크, N절 「CI job 교체」.
- 끝나면: 하네스가 로컬에서 읽는 필수 job 셋(정적 검사·단위 시험·빌드)과 비필수 인수 시험 job 하나가 ADR 7절 id·이름·명령 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 하나.
  - job id·이름: `cic-0029-static`(`CIC-0029 웹 정적 검사(lint·타입)`), `cic-0030-unit`(`CIC-0030 단위 시험(인수 시험 제외)`), `cic-0031-build`(`CIC-0031 정적 내보내기 빌드`), `acceptance`(`CIC-0032 acceptance 인수 시험`). 이름 앞머리는 CIC-ID 다.
  - `cic-0029-static`·`cic-0030-unit`·`acceptance` 의 `run:`·`if:`·`uses:` 단계는 지금 파일 그대로다(context 사본 1절 명령과 이미 같다, 3절).
  - `cic-0031-build`: 시험·빌드 `run:` 단계를 ADR 7절 CIC-0031 명령 `npm --prefix apps/web ci && npm --prefix apps/web run build` 하나로 둔다. 지금 파일의 「의존성 설치」(`cd apps/web && npm ci --prefer-offline`)와 「정적 내보내기 빌드(개발)」(`cd apps/web && npm run build`) 두 단계는 뺀다(7절 명령이 설치를 겸하고 로컬 게이트 네 줄에 개발 빌드가 없다, context 사본 3절).
  - 머리 주석의 ADR·CIC 번호를 ADR-0008·CIC-0029~0032 로 고치고 옛 번호(CIC-0025~0028, ADR-0007)를 주석에 남기지 않는다.
  - `on:` 은 `workflow_dispatch` 만 둔다(`pull_request`·`push` 를 넣지 않는다, ADR-0049).
- 명시적 제외 (non-goals): 앱·시험 코드, `firebase.json`·`firestore.rules`, `.tool-versions`, `.gitignore`, `ultra.config.json`(추적하지 않는 파일이고 드레인 설정은 S4a 엔지니어 몫이다. 만들지도 고치지도 않는다).
- 건드리면 회귀 나는 것: 필수 job 명령이 `ultra.config.json` 의 `gates` 와 어긋나면 L1 게이트 재실행과 로컬 CI 결과가 갈린다. 인수 시험이 필수 job 에 들면 진입 웨이브 동안 red 라 task 가 막힌다(plan-infra-05).

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0008 7절과 N절, 등록부 GitHub 줄(CI 는 로컬에서 돈다).

## 4. 검증 기준

- [ ] V1 (static): `.github/workflows/ci.yml` 의 job id 가 `cic-0029-static`·`cic-0030-unit`·`cic-0031-build`·`acceptance` 넷뿐이고 각 `name:` 이 `CIC-0029 `·`CIC-0030 `·`CIC-0031 `·`CIC-0032 ` 으로 시작한다. `git grep -n -E "cic-002[5-8]|CIC-002[5-8]|ADR-0007" -- .github/workflows/ci.yml` 의 결과가 없다.
- [ ] V2 (static, plan-infra-05): 필수 job 셋의 시험·빌드 `run:` 명령이 context 사본 1절 CIC-0029~0031 명령과 글자 그대로 같고(CIC-0029 는 설치 단계 뒤 `cd apps/web && npx eslint .`·`cd apps/web && npx tsc --noEmit`, CIC-0030 은 vitest 명령, CIC-0031 은 `npm --prefix apps/web ci && npm --prefix apps/web run build`), CIC-0030 테스트 명령이 `--exclude 'test/acceptance/**' --exclude 'e2e/**'` 로 인수 시험을 뺀다. 같은 네 명령 문자열이 Source 루트 `ultra.config.json` 의 `gates` 에 모두 있다(파일을 읽어 대조하고 고치지 않는다. 어긋나면 PR 에 어긋난 줄을 적는다).
- [ ] V3 (static): 인수 시험 명령(`test/acceptance` 를 돌리는 vitest, `playwright test`)은 job id `acceptance` 에만 있다. 그 job 의 시험 단계 둘에 `if: always() && steps.build.outcome == 'success'` 가, 리포트 올리기 단계에 `if: always()` 가 있다.
- [ ] V4 (static): `on:` 아래 키가 `workflow_dispatch` 하나이고 `pull_request`·`push` 가 파일에 없다. job 마다 `runs-on`·`steps` 가 있다.
- [ ] V5: `git diff --name-only epic/epic-20261119...HEAD` 가 `.github/workflows/ci.yml` 하나다.

## N. Notes

- 원문 사본: `../context/TASK-0c.md`(ADR-0008 7절과 N절 「로컬 게이트 맞춤」·「CI job 교체」, 지금 파일과의 차이).
- plan-infra-01 의 TASK-0c 존재 조건(CI 가 없을 때)과 달리 CI 가 이미 있다. 그래도 ADR-0008 이 job 을 바꾸라고 정했고 CI 정의는 인프라 소유라 이 번호로 둔다(2~7차와 같다).
- ADR N절은 「단계는 그대로이고 job 이름과 id 만 바뀐다」 고 적었지만 7절 CIC-0031 명령은 한 줄이고 지금 파일의 빌드 job 은 설치·개발 빌드·배포 빌드 세 단계다. 필수 job 명령은 로컬 게이트와 글자 그대로 같아야 하므로(plan-infra-03) 7절을 따른다.
- 남은 위험: 7차 CIC-0025~0028 은 job 앵커를 잃는다. 7차 에픽이 이미 닫혀 S4b 앵커 판정을 다시 돌지 않는다.
