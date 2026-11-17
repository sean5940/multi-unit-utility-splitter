# TASK-0c 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0c 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

- 원본: Product `decisions/adr/0003-moveout-page.md` (git_blob `555c72327cace70d825f509ee1dee7080e3cb2ec`)

## 1. ADR-0003 7절 CI 체크

> CI 는 로컬에서 돈다(등록부 GitHub 줄, ADR-0049). job 은 `.github/workflows/ci.yml` 에 두고 job name 앞머리에 CIC-ID 를 둔다. 명령은 입력 `settings/local-gates.json` 의 `gates` 와 같고 Source 저장소 루트에서 그대로 돈다. 필수 체크는 CIC-0009~0011 이고 인수 시험 job(CIC-0012)은 비필수다. 2차 job(CIC-0005~0008)은 이 넷으로 바꾼다(N절).
>
> ### CIC-0009 의존성 설치와 웹 정적 검사(lint·타입)
> checks: AC-multi-unit-utility-splitter-i3-001, AC-multi-unit-utility-splitter-i3-002, AC-multi-unit-utility-splitter-i3-003, AC-multi-unit-utility-splitter-i3-004, AC-multi-unit-utility-splitter-i3-005, AC-multi-unit-utility-splitter-i3-006, AC-multi-unit-utility-splitter-i3-007, AC-multi-unit-utility-splitter-i3-008
>
> - job: .github/workflows/ci.yml#cic-0009-static
> - 명령: `cd apps/web && npm ci --prefer-offline` 그리고 `cd apps/web && npx eslint .` 그리고 `cd apps/web && npx tsc --noEmit`
> - 필수: 예
>
> ### CIC-0010 단위 시험(인수 시험 제외)
> checks: AC-multi-unit-utility-splitter-i3-001, AC-multi-unit-utility-splitter-i3-002, AC-multi-unit-utility-splitter-i3-003, AC-multi-unit-utility-splitter-i3-004
>
> - job: .github/workflows/ci.yml#cic-0010-unit
> - 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`
> - 필수: 예. 인수 시험(`apps/web/test/acceptance/**`, `apps/web/e2e/**`)은 경로로 뺀다(Flutter 의 `--exclude-tags acceptance` 와 같은 역할)
>
> ### CIC-0011 정적 내보내기 빌드(개발·배포 두 꼴)
> checks: AC-multi-unit-utility-splitter-i3-008
>
> - job: .github/workflows/ci.yml#cic-0011-build
> - 명령: `cd apps/web && npm run build` 그리고 `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json 의 S6 빌드 명령과 같다)
> - 필수: 예
>
> ### CIC-0012 acceptance 인수 시험
> checks: AC-multi-unit-utility-splitter-i3-001, AC-multi-unit-utility-splitter-i3-002, AC-multi-unit-utility-splitter-i3-003, AC-multi-unit-utility-splitter-i3-004, AC-multi-unit-utility-splitter-i3-005, AC-multi-unit-utility-splitter-i3-006, AC-multi-unit-utility-splitter-i3-007, AC-multi-unit-utility-splitter-i3-008
>
> - job: .github/workflows/ci.yml#acceptance
> - 명령: job 안 단계 셋으로 나눠 돈다. vitest 인수 시험과 Playwright 인수 시험은 서로의 실패와 상관없이 둘 다 돈다(2차 CIC-0008 과 같은 꼴).
>   1. 단계 `build`(id `build`): `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npm run build`
>   2. 단계 `vitest-acceptance`(id `vitest`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"`
>   3. 단계 `playwright-acceptance`(id `e2e`, `if: always() && steps.build.outcome == 'success'`): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/acceptance-e2e.json npx playwright test --reporter=list,json"`
> - 종료 코드: 단계마다 따로 모인다. 둘째 단계가 red 여도 셋째 단계가 돌고, 둘 가운데 하나라도 red 면 job 이 red 다. 빌드가 실패하면 둘 다 건너뛰고 job 은 red 다.
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 리포트: 시험 단계가 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
> - Playwright 는 `apps/web/out/` 을 정적 서버로 띄워 `/`·`/notice`·`/pricing`·`/moveout` 을 연다(`playwright.config.ts` 의 `webServer`, `workers: 1`). 정적 서버가 확장자 없는 `/moveout` 을 `moveout.html` 로 열어야 한다(Hosting `cleanUrls: true` 와 같게)

## 2. ADR-0003 N절 해당 줄

> - 로컬 게이트 맞춤: 입력 `settings/local-gates.json` 의 출처는 Source `ultra.config.json` 이고 `gates` 가 이미 7절 명령과 같다. 인수 시험이 경로 제외(`--exclude 'test/acceptance/**' --exclude 'e2e/**'`)로 빠져 있어 로컬 게이트를 고칠 일은 없다. 에뮬레이터 감싸기(`tc_runners` 의 `wrap`·`prepare`)와 `allowlist` 의 `Bash(npx firebase-tools emulators:exec:*)` 는 ADR-0001·0002 N절대로 이미 있다고 보고 바꾸지 않는다.
> - CI job 교체: 2차 `ci.yml` 의 job `cic-0005-static`·`cic-0006-unit`·`cic-0007-build`·`acceptance`(이름 CIC-0005~0008)를 7절 job 넷(id `cic-0009-static`·`cic-0010-unit`·`cic-0011-build`·`acceptance`, 이름 CIC-0009~0012)으로 바꾼다. 명령은 그대로이고 job 이름과 id 만 바뀐다. CIC-ID 는 프로젝트 누적이라 2차 번호를 다시 쓰지 않았다(ADR-0002 와 같은 판단). ADR-0002 는 승인된 2차 묶음이라 고치지 않는다.

## 3. 지금 파일과의 차이

- 지금 `.github/workflows/ci.yml` 의 `run:` 명령은 위 7절 명령과 글자 그대로 같다(2차 TASK-0c 가 쓴 꼴). 바뀌는 것은 job id 셋(`cic-0005-static`→`cic-0009-static`, `cic-0006-unit`→`cic-0010-unit`, `cic-0007-build`→`cic-0011-build`), `name:` 넷의 CIC-ID, 머리 주석이다. job id `acceptance` 는 그대로다.
