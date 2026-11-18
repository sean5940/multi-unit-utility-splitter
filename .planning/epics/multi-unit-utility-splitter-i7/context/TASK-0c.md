# TASK-0c 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0c 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

- 원본: Product `decisions/adr/0007-midmonth-door-intent.md` (git_blob `88e0c2d6e7746396372712530ee76064bd9617a4`)

## 1. ADR-0007 7절 CI 체크

> CI 는 로컬에서 돈다(등록부 GitHub 줄, ADR-0049). job 은 `.github/workflows/ci.yml` 에 두고 job name 앞머리에 CIC-ID 를 둔다. 명령은 입력 `settings/local-gates.json` 의 `gates` 와 같고 Source 저장소 루트에서 그대로 돈다. 필수 체크는 CIC-0025~0027 이고 인수 시험 job(CIC-0028)은 비필수다. 6차 job(CIC-0021~0024)은 이 넷으로 바꾼다(N절). 이 에픽에는 NFR 이 없어 AC 만 잇는다.
>
> ### CIC-0025 의존성 설치와 웹 정적 검사(lint·타입)
> checks: AC-multi-unit-utility-splitter-i7-001, AC-multi-unit-utility-splitter-i7-002, AC-multi-unit-utility-splitter-i7-003, AC-multi-unit-utility-splitter-i7-004, AC-multi-unit-utility-splitter-i7-005
>
> - job: .github/workflows/ci.yml#cic-0025-static
> - 명령: `cd apps/web && npm ci --prefer-offline` 그리고 `cd apps/web && npx eslint .` 그리고 `cd apps/web && npx tsc --noEmit`
> - 필수: 예
>
> ### CIC-0026 단위 시험(인수 시험 제외)
> checks: AC-multi-unit-utility-splitter-i7-003, AC-multi-unit-utility-splitter-i7-004, AC-multi-unit-utility-splitter-i7-005
>
> - job: .github/workflows/ci.yml#cic-0026-unit
> - 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`
> - 필수: 예. 인수 시험(`apps/web/test/acceptance/**`, `apps/web/e2e/**`)은 경로로 뺀다(Flutter 의 `--exclude-tags acceptance` 와 같은 역할)
>
> ### CIC-0027 정적 내보내기 빌드(개발·배포 두 꼴)
> checks: AC-multi-unit-utility-splitter-i7-001, AC-multi-unit-utility-splitter-i7-002
>
> - job: .github/workflows/ci.yml#cic-0027-build
> - 명령: `cd apps/web && npm run build` 그리고 `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json 의 S6 빌드 명령과 같다)
> - 필수: 예
>
> ### CIC-0028 acceptance 인수 시험
> checks: AC-multi-unit-utility-splitter-i7-001, AC-multi-unit-utility-splitter-i7-002, AC-multi-unit-utility-splitter-i7-003, AC-multi-unit-utility-splitter-i7-004, AC-multi-unit-utility-splitter-i7-005
>
> - job: .github/workflows/ci.yml#acceptance
> - 명령: job 안 단계 셋으로 나눠 돈다. vitest 인수 시험과 Playwright 인수 시험은 서로의 실패와 상관없이 둘 다 돈다(6차 CIC-0024 와 같은 꼴).
>   1. 단계 `build`(id `build`): `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npm run build`
>   2. 단계 `vitest-acceptance`(id `vitest`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"`
>   3. 단계 `playwright-acceptance`(id `e2e`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/acceptance-e2e.json npx playwright test --reporter=list,json"`
> - 종료 코드: 단계마다 따로 모인다. 둘째 단계가 red 여도 셋째 단계가 돌고, 둘 가운데 하나라도 red 면 job 이 red 다. 빌드가 실패하면 둘 다 건너뛰고 job 은 red 다.
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 리포트: 시험 단계가 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
> - Playwright 는 `apps/web/out/` 을 정적 서버로 띄워 `/`·`/pricing` 을 연다(6차 `playwright.config.ts` 그대로, `workers: 1`). 보임 판정은 실제 브라우저에서만 돌아 노출 이벤트 시험은 이 job 이 본다

## 2. ADR-0007 N절 해당 줄

> - 로컬 게이트 맞춤: 입력 `settings/local-gates.json` 의 출처는 Source `ultra.config.json` 이고 `gates` 여섯 줄이 이미 7절 명령과 같다. 인수 시험이 경로 제외(`--exclude 'test/acceptance/**' --exclude 'e2e/**'`)로 빠져 있어 로컬 게이트를 고칠 일은 없다. 에뮬레이터 감싸기(`tc_runners` 의 `wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 는 1~6차대로 이미 있다고 보고 바꾸지 않는다.
> - CI job 교체: 6차 `ci.yml` 의 job `cic-0021-static`·`cic-0022-unit`·`cic-0023-build`·`acceptance`(이름 CIC-0021~0024)를 7절 job 넷(id `cic-0025-static`·`cic-0026-unit`·`cic-0027-build`·`acceptance`, 이름 CIC-0025~0028)으로 바꾼다. `run:`·`if:`·`uses:` 단계는 그대로이고 job 이름과 id 만 바뀐다(6차 TASK-0c PR #36 과 같은 꼴, diff 는 `ci.yml` 하나). CIC-ID 는 프로젝트 누적이라 6차 번호를 다시 쓰지 않았다. ADR-0006 은 승인된 6차 묶음이라 고치지 않는다.

## 3. 지금 파일과의 차이(계획 세션이 읽은 값)

지금 `.github/workflows/ci.yml` 은 6차 TASK-0c 가 만든 꼴이다. 머리 주석 첫 줄이 「ADR-0006 7절 CI 체크(CIC-0021~0024) job 정의. 앞 차수 job 넷을 이 넷으로 바꿨다(ADR-0006 N절).」 이고 job id 가 `cic-0021-static`·`cic-0022-unit`·`cic-0023-build`·`acceptance`, 이름 앞머리가 `CIC-0021 `~`CIC-0024 ` 이다. `run:` 명령은 1절 명령과 이미 글자 그대로 같다. 바꿀 곳은 머리 주석의 ADR·CIC 번호(두 곳의 `ADR-0006` 포함), job id 셋, `name:` 넷이다. `on:` 은 이미 `workflow_dispatch` 하나다.
