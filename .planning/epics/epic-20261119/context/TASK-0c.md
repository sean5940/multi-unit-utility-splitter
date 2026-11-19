# TASK-0c 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0c 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

- 원본: Product `decisions/adr/0008-theme-tokens-page-shell-consent-layout.md` (git_blob `eac6c05562b03eafac59eb5e30d539d3e781d4e0`)

## 1. ADR-0008 7절 CI 체크

> CI 는 로컬에서 돈다(등록부 GitHub 줄). job 은 `.github/workflows/ci.yml` 에 두고 job name 앞머리에 CIC-ID 를 둔다. 명령은 입력 `settings/local-gates.json` 의 `gates` 네 줄과 같고 Source 저장소 루트에서 그대로 돈다. 필수 체크는 CIC-0029~0031 이고 인수 시험 job(CIC-0032)은 비필수다. 7차 job(CIC-0025~0028)은 이 넷으로 바꾼다(N절). 이 에픽에는 NFR 이 없어 AC 만 잇는다.
>
> ### CIC-0029 웹 정적 검사(lint·타입)
> checks: AC-epic-20261119-001, AC-epic-20261119-007, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#cic-0029-static
> - 명령: `cd apps/web && npx eslint .` 그리고 `cd apps/web && npx tsc --noEmit`
> - 필수: 예
> - 로컬 게이트와 다른 점: job 은 빈 체크아웃에서 시작해 두 명령 앞에 의존성 설치 단계(`cd apps/web && npm ci --prefer-offline`, 7차 job 그대로)가 있다. 로컬 게이트는 첫 줄(`npm --prefix apps/web ci && …`)이 설치를 맡는다.
>
> ### CIC-0030 단위 시험(인수 시험 제외)
> checks: AC-epic-20261119-001, AC-epic-20261119-006, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#cic-0030-unit
> - 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`
> - 필수: 예. 인수 시험(`apps/web/test/acceptance/**`, `apps/web/e2e/**`)은 경로로 뺀다(Flutter 의 `--exclude-tags acceptance` 와 같은 역할)
>
> ### CIC-0031 정적 내보내기 빌드
> checks: AC-epic-20261119-003, AC-epic-20261119-004, AC-epic-20261119-005
>
> - job: .github/workflows/ci.yml#cic-0031-build
> - 명령: `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json 의 S6 빌드 명령과 같다)
> - 필수: 예
>
> ### CIC-0032 acceptance 인수 시험
> checks: AC-epic-20261119-001, AC-epic-20261119-002, AC-epic-20261119-003, AC-epic-20261119-004, AC-epic-20261119-005, AC-epic-20261119-006, AC-epic-20261119-007, AC-epic-20261119-008
>
> - job: .github/workflows/ci.yml#acceptance
> - 명령: job 안 단계 셋으로 나눠 돈다(7차 CIC-0028 과 같은 꼴). vitest 인수 시험과 Playwright 인수 시험은 서로의 실패와 상관없이 둘 다 돈다.
>   1. 단계 `build`(id `build`): `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npm run build`
>   2. 단계 `vitest-acceptance`(id `vitest`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"`
>   3. 단계 `playwright-acceptance`(id `e2e`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/acceptance-e2e.json npx playwright test --reporter=list,json"`
> - 종료 코드: 단계마다 따로 모인다. 둘 가운데 하나라도 red 면 job 이 red 다. 빌드가 실패하면 둘 다 건너뛰고 job 은 red 다.
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 리포트: 시험 단계가 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
> - 색·대비·폭·고정 요소·포커스는 실제 브라우저에서만 잴 수 있어 이 job 의 Playwright 시험이 본다(뷰포트 375×667·1280×800, `colorScheme` 라이트·다크)

## 2. ADR-0008 N절 해당 줄

> - 로컬 게이트 맞춤: 입력 `settings/local-gates.json` 의 출처는 Source `ultra.config.json` 이고 `gates` 네 줄이 7절 명령과 같다. 인수 시험이 경로 제외(`--exclude 'test/acceptance/**' --exclude 'e2e/**'`)로 이미 빠져 있어 로컬 게이트를 고칠 일은 없다. 에뮬레이터 감싸기(`tc_runners` 의 `wrap`·`prepare`)와 `allowlist` 는 1~7차 그대로 둔다.
> - CI job 교체: 7차 `ci.yml` 의 job `cic-0025-static`·`cic-0026-unit`·`cic-0027-build`·`acceptance`(이름 CIC-0025~0028)를 7절 job 넷(id `cic-0029-static`·`cic-0030-unit`·`cic-0031-build`·`acceptance`, 이름 CIC-0029~0032)으로 바꾼다. 단계는 그대로이고 job 이름과 id 만 바뀐다. CIC-ID 는 프로젝트 누적이라 7차 번호를 다시 쓰지 않았다.

## 3. 지금 파일과의 차이(계획 세션이 읽은 값)

지금 `.github/workflows/ci.yml` 은 7차 TASK-0c 가 만든 꼴이다.

- 머리 주석 첫 줄이 「ADR-0007 7절 CI 체크(CIC-0025~0028) job 정의. 앞 차수 job 넷을 이 넷으로 바꿨다(ADR-0007 N절).」 이다.
- job id 가 `cic-0025-static`·`cic-0026-unit`·`cic-0027-build`·`acceptance`, 이름이 `CIC-0025 의존성 설치와 웹 정적 검사(lint·타입)`·`CIC-0026 단위 시험(인수 시험 제외)`·`CIC-0027 정적 내보내기 빌드(개발·배포 두 꼴)`·`CIC-0028 acceptance 인수 시험` 이다.
- `cic-0025-static` 의 `run:` 단계는 `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit` 셋이다. 1절 CIC-0029 와 이미 같다(설치 단계 + 두 명령).
- `cic-0026-unit` 의 `run:` 단계는 설치와 1절 CIC-0030 명령이다. 이미 같다.
- `cic-0027-build` 의 `run:` 단계는 셋이다: `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npm run build`(개발), `npm --prefix apps/web ci && npm --prefix apps/web run build`(배포). 1절 CIC-0031 명령은 마지막 한 줄뿐이다. 앞 두 단계를 빼고 마지막 줄만 남긴다. 7절이 「명령은 `gates` 네 줄과 같다」 고 적었고 네 줄은 eslint·tsc·vitest·배포 빌드다(개발 빌드가 없다). N절의 「단계는 그대로」 와 어긋나는 한 곳이며 필수 job 명령은 7절을 따른다.
- `acceptance` job 의 단계(설치, `build`, `vitest-acceptance`, `playwright-acceptance`, 리포트 올리기)와 `if:` 는 1절 CIC-0032 와 이미 같다.
- `on:` 은 이미 `workflow_dispatch` 하나다. `uses:` 단계(checkout, setup-node, setup-java)는 그대로 둔다.
- `ultra.config.json` 은 Source 루트의 추적하지 않는 파일이고 에픽 worktree 에는 그 파일로 이어진 심볼릭 링크가 있다. 계획 세션은 그 내용을 읽지 못했다(작업 디렉토리 밖). 이 task 의 V2 가 `gates` 를 읽어 대조한다.
