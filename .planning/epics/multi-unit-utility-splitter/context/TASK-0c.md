# TASK-0c 원문 사본

## 1. ADR-0001 7절 「CI 체크」 전문

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> CI 는 로컬에서 돈다(등록부 GitHub 줄, ADR-0049). 아래 job 은 `.github/workflows/ci.yml` 에 두고 job name 앞머리에 CIC-ID 를 둔다. 명령은 Source 저장소 루트에서 그대로 돈다. 필수 체크는 CIC-0001~0003 이고 인수 테스트 job(CIC-0004)은 비필수다.
>
> ### CIC-0001 웹 정적 검사(lint·타입)
> checks: AC-multi-unit-utility-splitter-001, AC-multi-unit-utility-splitter-002, AC-multi-unit-utility-splitter-003, AC-multi-unit-utility-splitter-004, AC-multi-unit-utility-splitter-005, AC-multi-unit-utility-splitter-006, AC-multi-unit-utility-splitter-007, AC-multi-unit-utility-splitter-008
>
> - job: .github/workflows/ci.yml#cic-0001-static
> - 명령: `cd apps/web && npx eslint .` 그리고 `cd apps/web && npx tsc --noEmit`
> - 필수: 예
>
> ### CIC-0002 단위 시험(인수 시험 제외)
> checks: AC-multi-unit-utility-splitter-001, AC-multi-unit-utility-splitter-002, AC-multi-unit-utility-splitter-003, AC-multi-unit-utility-splitter-004, AC-multi-unit-utility-splitter-008
>
> - job: .github/workflows/ci.yml#cic-0002-unit
> - 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`
> - 필수: 예. 인수 시험(`apps/web/test/acceptance/**`, `apps/web/e2e/**`)은 경로로 뺀다(Flutter 의 `--exclude-tags acceptance` 와 같은 역할)
>
> ### CIC-0003 정적 내보내기 빌드
> checks: AC-multi-unit-utility-splitter-005, AC-multi-unit-utility-splitter-007
>
> - job: .github/workflows/ci.yml#cic-0003-build
> - 명령: `cd apps/web && npm run build` (`next build`, `output: 'export'` 으로 `apps/web/out/` 을 만든다)
> - 필수: 예
>
> ### CIC-0004 acceptance 인수 시험
> checks: AC-multi-unit-utility-splitter-001, AC-multi-unit-utility-splitter-002, AC-multi-unit-utility-splitter-003, AC-multi-unit-utility-splitter-004, AC-multi-unit-utility-splitter-005, AC-multi-unit-utility-splitter-006, AC-multi-unit-utility-splitter-007, AC-multi-unit-utility-splitter-008
>
> - job: .github/workflows/ci.yml#acceptance
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npm run build && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/acceptance-e2e.json npx playwright test --reporter=list,json"`
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 리포트: 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
> - Playwright 는 `apps/web/out/` 을 정적 서버로 띄워 `/`·`/notice`·`/pricing` 을 연다(`playwright.config.ts` 의 `webServer`)

## 2. ADR-0001 N절 「로컬 게이트 맞춤」

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - 로컬 게이트 맞춤: S4a 가 만드는 `ultra.config.json` 은 `gates` 를 [`cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`, `cd apps/web && npm run build`], `test_report` 를 `apps/web/.ultra-test-report.json`, `format` 을 [`apps/web/node_modules/.bin/prettier --write {files:*.ts,*.tsx,*.css}`] 로 맞춘다. 인수 시험은 `tc_runners` 에 `wrap`(`npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter`)과 `prepare`(`NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 로 정적 빌드)를 적는다. `allowlist` 에 `Bash(npx firebase-tools emulators:exec:*)` 를 넣는다.

## 3. S4a 가 만든 Source 루트 `ultra.config.json` 의 `gates`(2026-11-16)

```text
cd apps/web && npm ci --prefer-offline
cd apps/web && npx eslint .
cd apps/web && npx tsc --noEmit
cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json
cd apps/web && npm run build
npm --prefix apps/web ci && npm --prefix apps/web run build
```

`test_report` 는 넣지 않았다(Flutter json 리포트 전용 키라서다). 마지막 줄은 release.json `build.command`(S6 운영 빌드)다.

## 4. ADR-0001 2절 중 `firebase.json` 에 닿는 줄

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - 라우트: `/`(UX-01), `/notice`(UX-02, `noindex`), `/pricing`(UX-03). Hosting 은 `cleanUrls: true` 로 `notice.html`·`pricing.html` 을 확장자 없이 연다.
> - 빌드 변수 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-multi-unit-utility-splitter` 의 에뮬레이터에 붙는다(인수 테스트 전용).

- ADR-0001 3절 Risks 첫 줄: 「S6 가 Hosting 만 배포하고 Firestore 데이터베이스 생성·보안 규칙 배포를 하지 않는다」 를 막으려고 `firebase.json` 에 `firestore.rules` 를 묶는다.
- release.json(git_blob `3466d905198eafb846843cb1fcc85039ddd629d1`): `"target": "firebase-hosting"`, `"build": {"output_dir": "apps/web/out", "cwd": "."}`. Hosting `public` 은 이 `output_dir` 와 같아야 한다.
- 등록부 「Firestore 에뮬레이터」: 시험 빌드는 `127.0.0.1:8080` 에 붙는다. 에뮬레이터 포트는 그 값과 같아야 한다.
