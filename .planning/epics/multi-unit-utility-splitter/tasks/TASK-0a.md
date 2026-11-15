<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: multi-unit-utility-splitter
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 웹 앱 뼈대와 ADR 6절 시그니처 스텁

## 1. 목적

앱 뼈대와 인터페이스 스텁을 만든다. 인수 시험은 QA 소유 경로라(Product `pipeline.yaml` 의 `owns.qa.source`) 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁 위에 쓴다. 뒤 구현 task 는 이 뼈대 위에서 스텁을 채운다.

- 연결되는 brief 능력: ADR-0001 2절 결정(Next.js 정적 내보내기 + Firebase Hosting + Firestore 사전 등록), 6절 공개 API 시그니처.
- 끝나면: `apps/web` 이 설치·정적 빌드되고, ADR 6절의 모든 export 가 타입 기본값을 돌려주며, 인수 시험을 CI 필수 체크에서 빼는 단위 시험 명령이 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 앱 뼈대: `apps/web/package.json`(Next.js App Router·React·TypeScript·Tailwind·shadcn/ui 기반, `firebase` JS SDK. devDependencies 에 TASK-0d 가 쓸 `vitest`·`@playwright/test`·`@firebase/rules-unit-testing`·`serve` 와 `eslint`·`prettier` 를 넣는다. 판은 모두 고정한다)·`apps/web/package-lock.json`·`apps/web/next.config.ts`(`output: 'export'`, `trailingSlash: false`)·`apps/web/tsconfig.json`(include `**/*.ts`·`**/*.tsx`, 그래서 QA 시험 파일도 타입 검사에 든다)·`apps/web/eslint.config.mjs`·`apps/web/postcss.config.mjs`·`apps/web/app/globals.css`(DESIGN.md 색 토큰을 테마 변수로, ui-quality 4절 표).
  - package 스크립트: `dev`(`next dev`), `build`(`next build`), `build:acceptance`(에뮬레이터 주소 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 가짜 측정 ID `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 을 스크립트 안에 담고 `next build`). V 줄과 tc_runners 가 환경값 접두 없이 이 스크립트를 부른다.
  - 스텁(ADR 6절 시그니처 그대로, 본문은 타입 기본값): `apps/web/lib/split.ts`·`apps/web/lib/format.ts`·`apps/web/lib/notice.ts`·`apps/web/lib/storage.ts`·`apps/web/lib/clipboard.ts`·`apps/web/lib/analytics.ts`·`apps/web/lib/preregister.ts`. 상수(`FREE_UNIT_LIMIT`·`MAX_BILL_TOTAL`·`MAX_READING`·저장 키·`REFERENCE_NOTE`)는 ADR 값 그대로 둔다. `apps/web/lib/ux-keys.ts` 는 스텁이 아니라 `ux/keys.md` 46개 Key(UX-01 30·UX-02 7·UX-03 9)를 모두 담는다(이름 규칙은 ADR 6절, Key 목록은 brief 4.4절). 그 옆 단위 시험 `apps/web/lib/ux-keys.test.ts` 는 Key 개수 46 과 값 꼴 `ux.multi_unit_utility_splitter.NN.<element>` 를 본다(상대 경로 import, vitest 설정 파일 없이 돈다).
  - 라우트 자리: `apps/web/app/layout.tsx`(`lang="ko"`, 바닥 자리 비움)·`apps/web/app/page.tsx`·`apps/web/app/notice/page.tsx`·`apps/web/app/pricing/page.tsx`(각각 빈 `<main>` 하나를 돌려주는 export default)·`apps/web/components/consent-banner.tsx`(`null` 반환). 뒤 task 가 채운다. TASK-1 이 `layout.tsx`·`app/page.tsx`·`components/**`·SEO 파일을, TASK-2 가 `app/notice/**`·`app/pricing/**` 를 맡도록 자리를 나눠 둔다.
  - 보안 규칙 스텁: 저장소 루트 `firestore.rules`(모든 읽기·쓰기 거부). 규칙 본문은 TASK-2 가 채운다.
  - 런타임·무시 목록: 루트 `.tool-versions`(`nodejs` 고정 판, `java zulu-21.54.109`), 루트 `.gitignore`(`node_modules`·`.next`·`out`·`test-results`·`.ultra-test-report.json`·`firestore-debug.log`).
- 명시적 제외 (non-goals): 계산·저장·안내문·이메일·이벤트 로직 구현과 화면 배치·문구(TASK-1·2), 인수 시험과 시험 실행 설정(QA 소유, TASK-0d), Firebase 프로젝트 설정 파일(인프라 소유, TASK-0c), CI workflow(TASK-0c). `ultra.config.json` 은 고치지 않는다(추적하지 않는 파일이다).
- 건드리면 회귀 나는 것: 없음(새 저장소, 커밋은 README 하나).

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0001 6절 시그니처, 등록부 「Firestore 에뮬레이터」 함정(Java 21, `firestore-debug.log`). 패키지 설치는 이 task 만 한다. 뒤 task 가 패키지를 더해야 하면 `spec_gap` 으로 멈춘다.

## 4. 검증 기준

- [ ] V1: `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다.
- [ ] V2: `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/notice.html`·`apps/web/out/pricing.html` 이 생긴다. `cd apps/web && npm run build:acceptance` 도 종료 코드 0 이다.
- [ ] V3 (인수 시험을 CI 필수 체크에서 빼는 명령, Flutter `--exclude-tags acceptance` 의 웹 꼴): ADR 7절 CIC-0002 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 `lib/ux-keys.test.ts` 하나를 돌려 종료 코드 0 이다. 같은 문자열이 Source 루트 `ultra.config.json` 의 `gates` 에 있다.
- [ ] V4: `java -version` 이 21 을 보인다(`.tool-versions` 적용). `.gitignore` 에 `firestore-debug.log`·`test-results`·`out` 이 있다.
- [ ] V5: `apps/web/lib/*.ts` 의 export 이름·타입이 context 사본의 ADR 6절과 같고 함수 본문은 context 사본 「스텁 규칙」 의 기본값을 돌려준다(`splitBill` → `{ ok: false, errors: [] }` 등).
- [ ] V6: `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 의 경로가 2절 범위 안에만 있다(`apps/web/test/`·`apps/web/e2e/` 아래 파일과 `firebase.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 원문 사본: `../context/TASK-0a.md`(ADR-0001 2·6·7절).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만, 인수 시험 경로가 Product `pipeline.yaml` 의 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 S4b 가 `foreign_owned` 로 막는다(S4a 게이트 `task_path_foreign`, iter-01). 그래서 인수 시험은 QA task TASK-0d 가 쓴다. INDEX N절에 적었다.
- 남은 위험: 이 task 는 QA 가 쓸 시험 도구 패키지를 미리 넣는다. 판이 맞지 않아 TASK-0d 가 패키지를 바꿔야 하면 TASK-0d 가 `spec_gap` 으로 멈춘다.
