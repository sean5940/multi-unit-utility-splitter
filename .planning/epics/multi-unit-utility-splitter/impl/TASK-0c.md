<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: multi-unit-utility-splitter
task-id: TASK-0c
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/tasks/TASK-0c.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI job 정의(로컬 실행용)와 Firebase 설정 파일

## 판정 요약

- 만드는 것: ADR-0001 7절 CIC-0001~0004 를 job 으로 둔 `.github/workflows/ci.yml`(`workflow_dispatch` 만)과 Hosting·Firestore 규칙·에뮬레이터를 묶은 루트 `firebase.json`.
- 지금 판정할 것: task V1~V5 와 다르게 가는 결정은 없다. 아래 가정만 확인한다.
  - A3: V6 는 두 파일만 보인다고 적었지만 이 문서(`.planning/epics/**/impl/TASK-0c.md`)를 같은 PR 에 담는다. 인프라 워커 규칙이 이 경로를 task 소유로 보고 TASK-0a 도 자기 구현 문서를 커밋했다. 앱·설정 경로 대조에서는 `.planning/**` 를 뺀다.
  - A4: `acceptance` job 에 Playwright 브라우저 설치 단계를 넣지 않았다. task 2절이 job 단계를 `npm ci` 와 ADR 명령으로 정했고 로컬 워커에는 브라우저가 이미 있다고 본다.
- 남은 위험: `uses:` 단계의 액션 판(`@v4`)은 로컬 실행이 건너뛰어 검증되지 않는다. acceptance job 의 명령이 실제로 green 인지는 TASK-0d 가 시험을 넣은 뒤에야 확인된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `runs-on` 은 `macos-latest` 로 둔다. task 2절이 「macOS 워커가 그대로 돌릴 명령」이라 적었다.
- A2: `run:` 은 YAML 일반 스칼라 한 줄로 쓴다. 블록 스칼라(`|`)는 끝 줄바꿈이 붙어 「글자 그대로 같다」 대조가 어긋날 수 있어서다. 명령 안에 `: `·` #` 가 없어 일반 스칼라로 그대로 읽힌다.
- A3: 위 판정 요약 참고(구현 문서 커밋).
- A4: 위 판정 요약 참고(브라우저 설치 단계 없음).
- A5: `setup-java` 의 `distribution` 은 `.tool-versions` 의 `java zulu-21.54.109` 에 맞춰 `zulu` 로 둔다. `java-version: '21'` 은 task 2절 값 그대로다.
- A6: 파일 머리 주석에 `push`·`pull_request` 단어를 쓰지 않는다(V1 은 파일 전체에 그 문자열이 없어야 한다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | CIC-0001~0004 job 정의 | task 2절, context 1절 |
| `firebase.json` | 신규 | Hosting `apps/web/out`·`cleanUrls`, `firestore.rules`, 에뮬레이터 `127.0.0.1:8080`·UI 끔 | task 2절, context 4절 |
| `.planning/epics/multi-unit-utility-splitter/impl/TASK-0c.md` | 신규 | 이 문서 | 워커 절차 |

## 3. commit 로드맵

- batch 1(단일): 위 세 파일. 바꿀 파일이 셋이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다(작은 변경 예외).

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `ci.yml` 의 `on:` 아래 `workflow_dispatch:` 하나. Grep `push|pull_request` 0건 |
| V2 | job id 넷과 `name:` 앞머리 CIC-0001~0004 를 파일에서 대조 |
| V3 | `cic-0002-unit` 단위 시험 단계 `run:` 이 context 1절 CIC-0002 명령과 같고 `ultra.config.json` gates 4번째 줄과 같다. `test/acceptance` 를 돌리는 단계는 `acceptance` job 에만 있다 |
| V4 | CIC-0001 두 단계·CIC-0003 단계가 gates 2·3·5번째 줄과 같다. acceptance `run:` 이 context 1절 CIC-0004 명령과 같다 |
| V5 | `firebase.json` 값 대조, 에뮬레이터 기동으로 JSON 이 읽히는지 확인 |
| V6 | `git diff --name-only` 에서 `.planning/**` 를 뺀 경로가 두 파일 |

## 6. 자가검증 기록

### batch 1

- 테스트: 새로 쓴 시험 없음(설정 파일 task).
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter` → `GATE_VERIFY_RESULT=green checks=6`(format skip, 6 게이트 ok, `tests=unset` — 설정에 `test_report` 키가 없다).
- V1: Grep `push|pull_request` 를 `ci.yml` 에 돌려 0건. `on:` 아래는 `workflow_dispatch:` 한 줄.
- V2: job id `cic-0001-static`·`cic-0002-unit`·`cic-0003-build`·`acceptance`, name 앞머리 `CIC-0001`·`CIC-0002`·`CIC-0003`·`CIC-0004`(acceptance job 이름에 `acceptance` 포함).
- V3·V4: `run:` 문자열을 context 1절 명령과 `ultra.config.json` gates 와 눈으로 대조해 같다. 인수 시험 경로는 acceptance job 의 `emulators:exec` 단계에만 있다.
- V5: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "echo emulator-up"` 가 이 `firebase.json` 을 읽어 Firestore 에뮬레이터를 띄우고 스크립트를 돌린 뒤 `Script exited successfully (code 0)` 로 끝났다. 값은 `hosting.public=apps/web/out`·`cleanUrls=true`·`firestore.rules=firestore.rules`·`emulators.firestore.port=8080`.
- V6: 작업트리 변경은 `.github/`·`firebase.json` 과 이 문서뿐이다.
