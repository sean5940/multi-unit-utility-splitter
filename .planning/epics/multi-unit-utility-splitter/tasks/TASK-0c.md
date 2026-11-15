<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: multi-unit-utility-splitter
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 정의(로컬 실행용)와 Firebase 설정 파일

## 1. 목적

대상 저장소에 CI 가 없다(커밋은 README 하나). ADR-0001 7절의 CI 체크 CIC-0001~0004 를 job 정의로 둔다. GitHub Actions 는 쓰지 않고 하네스가 필수 job 을 로컬에서 돌릴 때 이 파일을 읽는다(ADR-0049). 같은 task 에서 인프라 소유인 Firebase 설정 파일(`firebase.json`)을 둔다. 에뮬레이터(`emulators:exec`)와 S6 Hosting 배포가 이 파일을 읽는다.

- 연결되는 brief 능력: ADR-0001 2절(Hosting `cleanUrls`, Firestore 규칙 묶음), 7절 CI 체크.
- 끝나면: 하네스가 `cic-0001-static`·`cic-0002-unit`·`cic-0003-build` 를 필수로, `acceptance` 를 비필수로 읽어 돌릴 수 있고, 저장소 루트에서 Firestore 에뮬레이터가 뜬다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`, 저장소 루트 `firebase.json`.
- 명시적 제외 (non-goals): 앱 코드·패키지 설정·런타임 판 파일(TASK-0a), 보안 규칙 본문(TASK-0a 스텁, TASK-2 본문), 시험 파일(TASK-0d), 드레인 설정(추적하지 않는 파일이라 PR 로 바뀌지 않는다. S4a 엔지니어가 이미 만들었다). Firebase 프로젝트 별칭 파일은 두지 않는다(에뮬레이터는 `--project demo-multi-unit-utility-splitter` 로 받고 S6 는 release.json 의 `project` 로 받는다).
- 건드리면 회귀 나는 것: 없음.

### job 정의 규칙

- `on:` 에는 `workflow_dispatch` 만 둔다. `pull_request`·`push` 를 넣지 않는다.
- job id 와 이름: `cic-0001-static`(name 앞머리 `CIC-0001`), `cic-0002-unit`(`CIC-0002`), `cic-0003-build`(`CIC-0003`), `acceptance`(`CIC-0004`, 이름에 acceptance 가 든다).
- `run:` 단계는 저장소 루트에서 macOS 워커가 그대로 돌릴 명령이다. 각 job 은 `cd apps/web && npm ci --prefer-offline` 단계로 시작하고 그다음 ADR 7절 명령을 글자 그대로 둔다(context 사본). CIC-0001 은 두 명령을 두 단계로 둔다.
- `uses:` 단계(checkout·setup-node·setup-java·upload-artifact)는 로컬 실행이 건너뛴다. 그 단계가 주는 런타임 판은 루트 `.tool-versions`(TASK-0a 가 쓴다: nodejs, `java zulu-21.54.109`)에 있고 setup 단계의 판 값은 `.tool-versions` 를 읽게(`node-version-file: .tool-versions`, `java-version: '21'`) 적는다.
- acceptance job 은 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올리는 단계를 `if: always()` 로 둔다.

### Firebase 설정 규칙

- `hosting`: `public` 은 `apps/web/out`, `cleanUrls: true`, `ignore` 는 Firebase 기본값(`firebase.json`·`**/.*`·`**/node_modules/**`).
- `firestore`: `rules` 는 `firestore.rules`(TASK-0a 가 만드는 루트 파일). 인덱스 파일은 두지 않는다.
- `emulators`: `firestore` 포트 `8080`, `host` `127.0.0.1`. UI 는 끈다(`"ui": { "enabled": false }`). 무인 실행에서 쓸모없는 포트를 하나 덜 연다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0001 2·7절, ADR-0049(로컬 CI), 등록부 「Firebase Hosting」·「Firestore + 에뮬레이터」.

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 `on:` 키 아래가 `workflow_dispatch` 하나뿐이고 `pull_request`·`push` 문자열이 그 파일에 없다(`git diff epic/multi-unit-utility-splitter...HEAD -- .github/workflows/ci.yml` 로 확인).
- [ ] V2: job id 가 정확히 `cic-0001-static`·`cic-0002-unit`·`cic-0003-build`·`acceptance` 넷이고 각 job `name:` 앞머리가 `CIC-0001`·`CIC-0002`·`CIC-0003`·`CIC-0004` 다.
- [ ] V3: `cic-0002-unit` 의 시험 단계 `run:` 이 ADR 7절 CIC-0002 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 과 글자 그대로 같고, 같은 문자열이 Source 루트 `ultra.config.json` 의 `gates` 에 있다. 인수 시험 경로(`test/acceptance`·`e2e`)를 돌리는 단계가 `acceptance` job 밖에 없다.
- [ ] V4: `cic-0001-static` 의 두 `run:`(`cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`)과 `cic-0003-build` 의 `run:`(`cd apps/web && npm run build`)이 ADR 7절 명령과 같고 `ultra.config.json` 의 `gates` 에도 같은 문자열이 있다. `acceptance` job 의 `run:` 이 ADR 7절 CIC-0004 명령과 같다.
- [ ] V5: 루트 `firebase.json` 이 JSON 으로 읽히고 `hosting.public` 이 `apps/web/out`, `hosting.cleanUrls` 가 `true`, `firestore.rules` 가 `firestore.rules`, `emulators.firestore.port` 가 `8080` 이다(`git diff epic/multi-unit-utility-splitter...HEAD -- firebase.json` 로 확인).
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 가 `.github/workflows/ci.yml` 과 `firebase.json` 둘만 보인다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`
- 원문 사본: `../context/TASK-0c.md`(ADR-0001 2·7절과 N절 「로컬 게이트 맞춤」).
- 이 task 는 TASK-0a 와 나란히 돈다. 명령이 실제로 green 인지는 TASK-0a V1~V3, 에뮬레이터가 이 파일로 뜨는지는 TASK-0d V2·V3, 게이트는 L1 재실행이 본다.
- `firebase.json` 은 iter-01 까지 TASK-0a 범위였으나 Product `pipeline.yaml` 의 `owns.infra.source` 에 들어 이 task 로 옮겼다.
