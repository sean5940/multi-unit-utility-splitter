<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: multi-unit-utility-splitter
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 웹 앱 뼈대와 ADR 6절 시그니처 스텁

## 판정 요약

- 만드는 것: `apps/web` Next.js 정적 내보내기 뼈대(설치·정적 빌드 green), ADR-0001 6절 export 를 타입 기본값으로 돌려주는 `lib/*.ts` 스텁 7개, 46개 Key 를 담은 `lib/ux-keys.ts` 와 그 단위 시험, 빈 라우트 자리 3개와 `ConsentBanner` 자리, 전부 거부하는 `firestore.rules`, `.tool-versions`·`.gitignore`.
- 지금 판정할 것: task V1~V6 와 다르게 가는 결정은 없다. 아래 가정만 확인한다.
  - A5: batch 를 지시의 예와 다르게 나눴다. 게이트 래퍼가 batch 1 에서 이미 단위 시험 1건 이상을 요구해서 `ux-keys.ts`·`ux-keys.test.ts` 를 batch 1 에 둔다.
  - A6: batch 1 이 파일 15개다(5개 상한 초과). 설정·빈 자리 파일이고 따로 떼면 게이트가 red 라서 예외로 둔다.
  - A7: `.gitignore` 에 task 2절 목록 밖 항목 둘(`next-env.d.ts`·`*.tsbuildinfo`)을 더한다.
  - A9: V6 의 경로 대조에서 하네스 산출물 `.planning/**` 는 뺀다.
  - A11(리뷰 뒤 추가): task 2절 목록 밖 devDependency `jsdom` 을 고정판으로 넣는다. TC-014(vitest)가 `saveSettlement`·`loadSettlement` 로 `localStorage` 를 쓰는데 Node 24 기본 vitest 환경(node)에는 `localStorage` 가 없다. 패키지 설치는 이 task 만 할 수 있어 뒤로 미루면 TASK-0d 가 `spec_gap` 으로 멈춘다. TASK-0d 는 파일 머리 `// @vitest-environment jsdom` 이나 설정의 `environment` 로 고를 수 있다.
  - A12(구현 중 변경): `.tool-versions` 의 nodejs 를 22.19.0 에서 24.22.2 로 올렸다. firebase 12 의 `@firebase/app` 이 engines `>=24.12.0` 을 요구한다. firebase 는 `@firebase/rules-unit-testing` 5 의 peer(`^12`) 에 맞춰 13 이 아니라 12 로 고정했다.
- 남은 위험: V4(`java -version`·`git check-ignore`)와 V5(스텁 기본값 대조)는 반복 실행되는 CI 게이트가 없다. 워커가 한 번 돌린 기록(6절)이 전부다. V2 의 `out/*.html` 존재 확인도 래퍼가 보지 않는다. 패키지 판은 설치 시점에 정해지므로 TASK-0d 의 시험 도구 판과 어긋나면 그 task 가 `spec_gap` 으로 멈춘다. `verify_gate_mapping.py` 는 이 문서에서 `GATE_MAPPING=red`("task 에 없는 V 번호: V3")를 낸다. task 파일의 V3 줄이 `V3 (설명):` 꼴이라 스크립트의 V 줄 정규식(`V3:`)이 못 읽어서다. 4절 V3 행은 task V3 를 그대로 옮긴 것이라 지우지 않았고 task 파일은 입력이라 고치지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 저장소는 `README.md` 와 `.planning/` 뿐이라 앱 코드가 없다(Glob 으로 확인). 모든 영향 파일은 신규다. 신규 파일은 "실재 확인" 대신 task 2절·context 사본에 적힌 경로와 이름만 근거로 삼는다.
- A2: 패키지 판은 설치 시점의 최신 안정판을 정확한 판으로 고정한다(`npm install --save-exact`, 캐럿·물결표 없음). 이 문서는 숫자를 정하지 않는다. 메이저 하한만 정한다: Next 15 이상(스택 문서 기준 16 도 허용), React 19, Tailwind 4, vitest 3 이상(CLI `--outputFile.json` 때문), eslint 9 flat config. `eslint-config-next` 는 `next` 와 같은 판으로 맞춘다. `npm install` 이 peer 충돌 없이 끝나야 한다(`--legacy-peer-deps` 금지). 특히 `@firebase/rules-unit-testing` 이 요구하는 `firebase` 범위를 `firebase` 고정판이 만족해야 `npm ci` 가 깨지지 않는다.
- A3: shadcn/ui 는 CLI 를 돌리지 않는다. `components.json`·`lib/utils.ts`(`cn`)는 2절 범위 밖이라 만들지 않고 기반 의존성 `class-variance-authority`·`clsx`·`tailwind-merge` 만 `dependencies` 에 넣는다. 화면을 짓는 TASK-1 이 `cn` 이 필요하면 자기 범위의 `components/**` 안에 둔다(이 task 는 `lib/utils.ts` 를 만들지 않는다). `lucide-react` 는 DESIGN.md 가 인라인 SVG 만 쓰라고 해서 넣지 않는다.
- A4: `package.json` 의 스크립트는 task 2절이 정한 `dev`·`build`·`build:acceptance` 셋뿐이다. `lint`·`typecheck`·`test` 는 더하지 않는다(`test` 를 맨몸 `vitest run` 으로 두면 TASK-0d 의 인수 시험까지 CIC-0002 밖에서 돈다). `build:acceptance` 는 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 next build` 로 쓴다(POSIX 환경값 접두. CI 가 ubuntu 라 `cross-env` 를 더하지 않는다).
- A5: batch 는 둘로 나눈다. 게이트 래퍼(`gate_verify.sh`)는 vitest 가 시험 0건이면 red(`tests_run=0`, vitest 도 "No test files" 로 종료 코드 1)로 센다. 지시의 예(batch 1 에 시험 없음)대로면 batch 1 게이트가 못 통과해서, 설정 파일과 함께 `ux-keys.ts`·`ux-keys.test.ts` 를 batch 1 에 둔다. batch 2 는 7개 lib 스텁·`ConsentBanner`·`firestore.rules` 다.
- A6: batch 1 파일 수 15개는 "한 batch 5개 상한"을 넘는다. 이유: (a) 설정·빈 `<main>` 자리라 리뷰할 로직이 없다, (b) `npm ci`·`eslint`·`tsc`·`vitest`·`next build` 를 한 번에 통과하는 최소 집합이 이것이라 더 쪼개면 중간 커밋의 게이트가 red 다, (c) `package-lock.json` 은 생성물이다(줄 수 상한 대상 아님).
- A7: `.gitignore` 에 task 가 적은 여섯 항목(`node_modules`·`.next`·`out`·`test-results`·`.ultra-test-report.json`·`firestore-debug.log`)에 더해 `next-env.d.ts`·`*.tsbuildinfo` 를 넣는다. 스택 pitfalls P28 때문이다(`next build` 가 `next-env.d.ts` 를 `.next` 아래 타입 import 로 고쳐 써 깨끗한 checkout 의 typecheck 를 깬다. 빌드 때 `tsconfig.tsbuildinfo` 가 작업트리를 더럽힌다). 항목 추가는 V4(세 항목 존재)를 해치지 않는다.
- A8: `lib/ux-keys.ts` 는 `export const uxKeys = { ... } as const satisfies { readonly [id: string]: string }` 로 쓴다. ADR 6절 시그니처(`{ readonly [id: string]: string }`)에 대입 가능하면서 키 철자 오류를 `tsc` 가 잡는다. 이름은 `ux.` 접두를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(`ux.multi_unit_utility_splitter.01.next_month` → `multiUnitUtilitySplitter01NextMonth`). Key 46개는 brief 4.1(30)·4.2(7)·4.3(9)의 UXKEY 표 그대로이고 값은 `uxkey:` 를 뗀 문자열이다.
- A9: V6 의 `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 에는 이 문서(`.planning/epics/**/impl/TASK-0a.md`)처럼 하네스가 커밋하는 `.planning/**` 가 섞일 수 있다. 앱 소스 경로만 2절 범위와 대조하고 `.planning/**` 는 범위 대조에서 뺀다.
- A10: 스텁의 안 쓰는 매개변수는 이름 앞에 `_` 를 붙인다(`_input`). `eslint.config.mjs` 에 `@typescript-eslint/no-unused-vars` 의 `argsIgnorePattern: '^_'` 를 둔다. 안 그러면 recommended 규칙이 스텁의 미사용 인자를 오류로 세서 V1 이 red 다. export 이름·타입이 계약이고 매개변수 이름은 아니다.
- A11: React 19 는 전역 `JSX` 네임스페이스를 없앴다. 라우트 자리와 `ConsentBanner` 는 반환 타입을 추론에 맡기고, ADR 이 `JSX.Element | null` 을 적은 `ConsentBanner` 만 `import type { JSX } from 'react'` 로 같은 뜻을 쓴다.
- A12: 첫 `next build` 가 `tsconfig.json` 을 고쳐 쓰면(P28) 그 정규화된 판을 batch 1 에 담는다. 이후 빌드에서 `git diff apps/web/tsconfig.json` 이 비는지 확인한다. `include` 에는 `**/*.ts`·`**/*.tsx` 가 남아 있어야 한다(QA 시험 파일이 타입 검사에 들어야 하므로). `next-env.d.ts` 는 무시 목록이라 커밋하지 않는다.
- A13: `apps/web/vitest.config.*`·`playwright.config.*` 는 만들지 않는다(QA 소유). `lib/ux-keys.test.ts` 는 `vitest` 에서 `describe`·`it`·`expect` 를 명시 import 하고 `./ux-keys` 상대 경로로 가져와 설정 없이 돈다. vitest 기본 환경은 node 라 이 시험에 충분하다.
- A14: 새 화면을 띄우는 task 가 아니다(라우트 자리는 빈 `<main>`). 컨테이너 대안 비교는 해당 없음. 라우트 `/`·`/notice`·`/pricing` 은 brief·ADR-0001 이 정했다.

## 2. 영향 파일

저장소 상태: Glob 결과 `README.md`·`.planning/**` 외 파일 없음(qmd 코드 컬렉션은 0건). graphify 서버는 이번 세션 연결 실패라 쓰지 못했다. 아래는 전부 신규이고 경로·이름은 task 2절과 context 사본(ADR-0001 2·6·7절)에서 읽어 옮겼다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/package.json` | 신규 | 앱 의존성·고정판·스크립트 3개(`dev`·`build`·`build:acceptance`). dependencies: `next`·`react`·`react-dom`·`firebase`·`class-variance-authority`·`clsx`·`tailwind-merge`. devDependencies: `typescript`·`@types/node`·`@types/react`·`@types/react-dom`·`tailwindcss`·`@tailwindcss/postcss`·`eslint`·`eslint-config-next`·`prettier`·`vitest`·`@playwright/test`·`@firebase/rules-unit-testing`·`serve` | read |
| `apps/web/package-lock.json` | 신규 | `npm install` 이 만든 잠금 파일. `npm ci --prefer-offline` 이 이것을 쓴다. 손으로 고치지 않는다 | read |
| `apps/web/next.config.ts` | 신규 | `output: 'export'`, `trailingSlash: false`. 그 밖 옵션 없음 | read |
| `apps/web/tsconfig.json` | 신규 | strict, `noEmit`, `jsx: react-jsx`, `include` 에 `**/*.ts`·`**/*.tsx`(QA 시험 파일 포함). A12 참조 | read |
| `apps/web/eslint.config.mjs` | 신규 | flat config. 설치된 `eslint-config-next` 판이 제공하는 flat 방식을 따른다(15 면 `FlatCompat`, 16 이면 기본 flat export). ignore: `.next`·`out`·`node_modules`·`next-env.d.ts`·`test-results`. 미사용 인자 규칙(A10) | read |
| `apps/web/postcss.config.mjs` | 신규 | Tailwind 4: `plugins: { '@tailwindcss/postcss': {} }` | read |
| `apps/web/app/globals.css` | 신규 | `@import "tailwindcss"`. DESIGN.md 색 토큰을 CSS 변수로 두고 `@theme inline` 으로 Tailwind 색에 잇는다. 라이트 기본, `prefers-color-scheme: dark` 에서 다크 값. 아래 토큰 표 참조 | read |
| `apps/web/app/layout.tsx` | 신규 | `<html lang="ko"><body>{children}</body></html>` 와 `globals.css` import. 바닥 자리(동의 띠)는 비워 둔다(TASK-1 이 채움) | read |
| `apps/web/app/page.tsx` | 신규 | `export default function SettlementPage()` 가 빈 `<main />` 반환(TASK-1 이 채움) | read |
| `apps/web/app/notice/page.tsx` | 신규 | `export default function NoticePage()` 가 빈 `<main />` 반환(TASK-2 가 채움) | read |
| `apps/web/app/pricing/page.tsx` | 신규 | `export default function PricingPage()` 가 빈 `<main />` 반환(TASK-2 가 채움) | read |
| `apps/web/components/consent-banner.tsx` | 신규 | `export function ConsentBanner(): JSX.Element \| null` 이 `null` 반환(A11) | read |
| `apps/web/lib/split.ts` | 신규 | ADR 6절 타입·상수(`FREE_UNIT_LIMIT=4`·`MAX_BILL_TOTAL=99_999_999`·`MAX_READING=9_999_999`)와 `splitBill` 스텁(`{ ok: false, errors: [] }`) | read |
| `apps/web/lib/format.ts` | 신규 | `formatWon`·`formatRatio`·`formatMonth` 가 `''` 반환 | read |
| `apps/web/lib/notice.ts` | 신규 | `buildNoticeText` 가 `''` 반환, `REFERENCE_NOTE` 는 ADR 값 그대로 | read |
| `apps/web/lib/storage.ts` | 신규 | 저장 키 2개는 ADR 값 그대로. `saveSettlement`·`saveDraft` 는 아무것도 안 함, `loadSettlement`·`loadDraft` 는 `null`. `nextMonthInput`·`nextMonth` 는 타입 기본값(아래 기본값 표) | read |
| `apps/web/lib/clipboard.ts` | 신규 | `copyText` 가 `Promise.resolve(false)` | read |
| `apps/web/lib/analytics.ts` | 신규 | `Consent`·`AnalyticsEvent` 타입, `CONSENT_STORAGE_KEY`·`FIRST_NOTICE_STORAGE_KEY` 상수. `getConsent` 는 `null`, `setConsent`·`track` 은 아무것도 안 함 | read |
| `apps/web/lib/preregister.ts` | 신규 | `PreregisterResult` 타입, `isValidEmail` 은 `false`, `submitPreregistration` 은 `Promise.resolve({ ok: false, reason: 'server' })` | read |
| `apps/web/lib/ux-keys.ts` | 신규 | 스텁이 아니라 실제 값. Key 46개(A8) | read |
| `apps/web/lib/ux-keys.test.ts` | 신규 | V3 의 단위 시험. 아래 시험 케이스 참조 | read |
| `firestore.rules` | 신규 | 모든 읽기·쓰기 거부(`match /{document=**} { allow read, write: if false; }`, `rules_version = '2'`) | read |
| `.tool-versions` | 신규 | `nodejs 22.19.0`, `java zulu-21.54.109`(asdf 에 설치돼 있음) | read |
| `.gitignore` | 신규 | `node_modules`·`.next`·`out`·`test-results`·`.ultra-test-report.json`·`firestore-debug.log` + A7 의 둘. 줄마다 한 항목, 슬래시 없는 이름 그대로 | read |

타입 기본값 규칙(context 「스텁 규칙」): `splitBill` → `{ ok: false, errors: [] }`, `formatWon`·`formatRatio`·`formatMonth`·`buildNoticeText`·`nextMonth` → `''`, `loadSettlement`·`loadDraft`·`getConsent` → `null`, `copyText` → `Promise.resolve(false)`, `isValidEmail` → `false`, `submitPreregistration` → `Promise.resolve({ ok: false, reason: 'server' })`, `save*`·`setConsent`·`track` → 본문 비움. `nextMonthInput(saved)` 는 반환 타입이 `SettlementInput` 이라 타입 기본값이 없다. 입력을 그대로 돌려주는 `return _saved` 로 두고(AC-008 계산은 TASK-1), 이 선택을 6절 V 대조에 적는다.

색 토큰(`globals.css`, DESIGN.md 4.5 Colors 표 그대로. 라이트 / 다크): canvas #F5F7F6 / #101614, raised #FFFFFF / #1A2320, ink #16201C / #E6EEEA, ink-muted #4A5A53 / #A3B3AC, action #0F6B57 / #4FC1A2, on-action #FFFFFF / #0B1F19, hairline #7A8A83 / #5E6E68, error #B42318 / #FF8A7A, divider(목록 구분선·비활성 바탕) #D5DDD9 / #2A3532. 서체 변수는 본문 `Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif`, 숫자창 `ui-monospace`. 웹폰트를 불러오지 않는다(외부 요청 없음, TASK-1 이 필요하면 정한다).

`ux-keys.test.ts` 시험 케이스(vitest, 시험 이름은 한글):
1. Key 가 46개다(`Object.keys(uxKeys).length`).
2. 화면별 Key 수가 01 은 30, 02 는 7, 03 은 9 다(값의 `.NN.` 으로 센다).
3. 모든 값이 `^ux\.multi_unit_utility_splitter\.(01|02|03)\.[a-z][a-z_]*$` 꼴이다.
4. 모든 이름이 값에서 규칙대로 유도된 이름과 같다(A8 의 camelCase 규칙).
5. 값에 중복이 없다.
시험 작성은 `~/.ai-config/references/test-conventions.md` 를 따른다.

**손대지 말 것**: `README.md`, Source 루트 `ultra.config.json`(추적하지 않는 파일, 읽기만), `apps/web/test/**`·`apps/web/e2e/**`(QA·TASK-0d), `apps/web/vitest.config.*`·`playwright.config.*`, `firebase.json`·`.firebaserc`(TASK-0c), `.github/**`(TASK-0c), `apps/web/lib/utils.ts`·`apps/web/components.json`(범위 밖, A3), 시험 파일 중 `ux-keys.test.ts` 이외의 것. 계산·저장·안내문·이메일·이벤트 로직과 화면 배치·문구는 TASK-1·2 소관이라 스텁 본문에 넣지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 웹 앱 뼈대와 UX Key 상수 | `.tool-versions`, `.gitignore`, `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/next.config.ts`, `apps/web/tsconfig.json`, `apps/web/eslint.config.mjs`, `apps/web/postcss.config.mjs`, `apps/web/app/globals.css`, `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/app/notice/page.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | 새 시험 파일 `apps/web/lib/ux-keys.test.ts`(Key 46개·값 꼴·이름 규칙). 게이트 래퍼 한 줄. 뒤이어 `apps/web/out/{index,notice,pricing}.html` 존재와 `java -version`·`git check-ignore` 를 워커가 한 번 확인 |
| 2 | ADR 6절 스텁과 보안 규칙 자리 | `apps/web/lib/split.ts`, `apps/web/lib/format.ts`, `apps/web/lib/notice.ts`, `apps/web/lib/storage.ts`, `apps/web/lib/clipboard.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/preregister.ts`, `apps/web/components/consent-banner.tsx`, `firestore.rules` | 게이트 래퍼 한 줄(`tsc` 가 스텁 타입을 컴파일). V5 는 워커가 context 사본 2절과 export 이름·타입·기본값을 한 줄씩 대조해 6절에 적는다. 이 batch 는 결함 종류 다섯을 새로 쓰지 않는다(본문이 타입 기본값뿐) |

batch verification_commands(각각 이 한 줄만 쓴다. `~` 는 글자 그대로):

```text
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter
```

작업 순서(batch 1): ① `.tool-versions` 와 `.gitignore` 작성 → ② `apps/web` 에서 `npm install --save-exact` 로 의존성 설치(A2, 판 숫자는 설치가 정함. 끝나면 `package.json` 에 `^`·`~` 가 없는지 본다) → ③ 설정·라우트·`ux-keys` 파일 작성 → ④ 래퍼 실행 → ⑤ 첫 `next build` 뒤 tsconfig 정규화 확인(A12) → ⑥ 커밋. batch 2 도 같은 흐름이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `npm ci --prefer-offline` 뒤 `npx eslint .`·`npx tsc --noEmit` 종료 코드 0(래퍼의 npm ci·eslint·tsc 단계) | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다. |
| V1 | 2 | static | 스텁 7개·`ConsentBanner` 추가 뒤 같은 명령이 종료 코드 0(미사용 인자 규칙 A10 포함) | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다. |
| V2 | 1 | integration | 래퍼의 `npm run build` 종료 코드 0. 끝나면 워커가 `apps/web/out/index.html`·`notice.html`·`pricing.html` 존재를 확인해 6절에 적는다(래퍼는 파일 존재를 보지 않는다) | `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/notice.html`·`apps/web/out/pricing.html` 이 생긴다. `cd apps/web && npm run build:acceptance` 도 종료 코드 0 이다. |
| V2 | 2 | integration | 래퍼의 `npm run build` 재실행 + 워커가 `npm run build:acceptance` 를 한 번 돌려 종료 코드 0 과 `out/*.html` 3개 확인(래퍼는 이 스크립트를 부르지 않는다) | `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/index.html`·`apps/web/out/notice.html`·`apps/web/out/pricing.html` 이 생긴다. `cd apps/web && npm run build:acceptance` 도 종료 코드 0 이다. |
| V3 | 1 | unit | `apps/web/lib/ux-keys.test.ts` 5케이스(Key 46개·화면별 30/7/9·값 꼴·이름 유도 규칙·중복 없음). 래퍼의 vitest 단계가 CIC-0002 명령으로 이 파일 하나를 돌려 `tests_run>0`. 워커가 `ultra.config.json` 의 `gates` 에 같은 문자열이 있는지 읽기만 해서 대조 | ADR 7절 CIC-0002 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 `lib/ux-keys.test.ts` 하나를 돌려 종료 코드 0 이다. 같은 문자열이 Source 루트 `ultra.config.json` 의 `gates` 에 있다. |
| V4 | 1 | static | 워커가 batch 1 에서 `java -version`(21 표시)과 `git check-ignore -v firestore-debug.log apps/web/test-results apps/web/out` 를 한 번 돌려 6절에 적는다. 반복 실행되는 CI 검사는 없다(남은 위험) | `java -version` 이 21 을 보인다(`.tool-versions` 적용). `.gitignore` 에 `firestore-debug.log`·`test-results`·`out` 이 있다. |
| V5 | 2 | static | `tsc --noEmit`(래퍼)이 스텁의 export 타입을 컴파일. 워커가 `apps/web/lib/*.ts` 를 context 사본 2절과 export 이름·타입·기본값별로 대조해 6절에 적는다. 본문이 곧 교체될 스텁이라 기본값 단위 시험은 만들지 않는다(범위 밖이기도 하다) | `apps/web/lib/*.ts` 의 export 이름·타입이 context 사본의 ADR 6절과 같고 함수 본문은 context 사본 「스텁 규칙」 의 기본값을 돌려준다(`splitBill` → `{ ok: false, errors: [] }` 등). |
| V6 | 2 | static | 워커가 batch 2 끝에서 `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 를 돌려 앱 소스 경로가 2절 목록 안인지, `apps/web/test/`·`apps/web/e2e/`·`firebase.json` 이 없는지 확인(A9: `.planning/**` 는 제외). 결과를 6절에 적는다 | `git diff --name-only epic/multi-unit-utility-splitter...HEAD` 의 경로가 2절 범위 안에만 있다(`apps/web/test/`·`apps/web/e2e/` 아래 파일과 `firebase.json` 이 없다). |

## 5. 리스크·트레이드오프

- 리스크: 패키지 판이 설치 시점에 정해져서 Next 15·16, `eslint-config-next` 의 flat config 제공 방식, Tailwind 4 PostCSS 플러그인 이름이 이 문서의 가정과 다를 수 있다. 대응: 설치된 판의 동봉 문서·`node_modules` 를 읽고 맞는 방식으로 쓴다(15 는 `FlatCompat`, 16 은 기본 flat). 막히면 `spec_gap` 으로 멈춘다. `eslint-config-next`·`next`·`react`·`react-dom` 판을 서로 맞춘다.
- 리스크: `@firebase/rules-unit-testing`·`@playwright/test` 가 `firebase`·Node 판 peer 를 걸어 `npm ci` 가 실패한다. 대응: batch 1 에서 `npm ci --prefer-offline` 이 깨끗한 `node_modules` 로 통과하는지 본다(래퍼 첫 단계). peer 충돌 해소를 위해 `--legacy-peer-deps` 를 쓰지 않는다.
- 리스크: Playwright 브라우저 바이너리는 `npm ci` 가 받지 않는다. 대응: TASK-0d 가 `npx playwright install` 을 소유한다(이 task 는 패키지만 넣는다).
- 리스크: 첫 `next build` 가 `tsconfig.json` 을 고쳐 쓰고 `next-env.d.ts` 를 만든다(P28). 대응: A7·A12(정규화된 tsconfig 한 번 커밋, `next-env.d.ts` 무시, 이후 빌드 diff 0 확인).
- 리스크: V4·V5·V6 와 V2 의 `out/*.html` 존재는 래퍼가 반복해서 보지 않는다. 대응: 워커가 batch 끝에 한 번씩 돌린 결과를 6절에 적는다. 이 값은 이후 task 의 회귀를 CI 가 막아 주지 않는다. TASK-0c 의 CI 와 이후 task 의 시험이 각자 소유한다(스텁 기본값은 TASK-1·2 가 본문을 채우면서 시험으로 대체된다).
- 리스크: `ultra.config.json`(추적하지 않는 파일, 메인 체크아웃에만 있음)의 `gates` 와 V3 의 CIC-0002 문자열이 어긋날 수 있다. 대응: 워커는 읽기만 하고 고치지 않는다. 어긋나면 `spec_gap` 으로 멈춘다.
- 리스크: batch 1 이 15파일이다(A6). 대응: 모두 설정·빈 자리·잠금 파일이고 로직은 `ux-keys.ts` 의 상수 표뿐이다. 리뷰는 `package.json`(고정판·스크립트 3개)·`tsconfig.json`(`include`)·`eslint.config.mjs`(미사용 인자 규칙)·`ux-keys.ts`(46개)를 본다.
- 리스크: `ConsentBanner`·`layout.tsx` 가 빈 상태라 동의 띠가 없다. 이 task 로는 분석 쿠키·gtag 가 아무것도 실리지 않으므로 동의 전 gtag 를 싣지 않는다는 ADR 규칙 위반이 생기지 않는다.
- 대응(공용 심볼 fan-in): graphify skip 사유 — 이번 변경은 전부 신규 파일이고(호출하는 쪽이 아직 없다), 이번 세션 graphify MCP 서버 연결이 실패했으며 `.planning/graphify-out/graph.json` 도 없다. caller 0 근거로 쓰지 않는다. 이후 task 가 이 스텁 export 를 호출하므로 export 이름·타입을 바꾸면 TASK-0d·1·2 가 같이 깨진다. 그래서 이름·타입은 ADR 6절 그대로 두고 매개변수 이름만 `_` 접두로 바꾼다(A10).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static, 래퍼의 `npm ci --prefer-offline`·`npx eslint .`·`npx tsc --noEmit` 모두 ok<br>V2 충족 · integration, 래퍼의 `npm run build` ok + Glob 으로 `apps/web/out/index.html`·`notice.html`·`pricing.html` 확인 + `npm run build:acceptance` 종료 코드 0<br>V3 충족 · unit `apps/web/lib/ux-keys.test.ts` 5/5 통과(`.ultra-test-report.json` numPassedTests 5). CIC-0002 명령이 Source 루트 `ultra.config.json` gates 4번째 줄과 같은 문자열임을 읽어 대조(읽기만 함)<br>V4 충족 · static, `java -version` 이 Zulu 21.0.13 을 표시. `.gitignore` 에 `firestore-debug.log`·`test-results`·`out` 줄이 있다. `git check-ignore` 는 권한 거부로 못 돌려 `git status --short --ignored` 로 대체했고 `out/`·`.ultra-test-report.json`·`tsconfig.tsbuildinfo`·`next-env.d.ts`·`.next/`·`node_modules/` 가 무시로 보인다(`firestore-debug.log`·`test-results` 파일은 아직 없어 줄 존재로만 확인)<br>설치 판: next 16.4.6·react 19.3.1·firebase 12.19.0(13.3.0 은 `@firebase/rules-unit-testing@5.0.2` 의 peer `^12.0.0` 과 ERESOLVE 충돌이라 12 로 고정, `--legacy-peer-deps` 안 씀)·typescript 6.0.3·vitest 5.1.0·@playwright/test 1.65.1·eslint 9.39.5·tailwindcss 4.3.5·@types/node 22.x. `firebase` 12.x 의 `@firebase/app` 이 engines `>=24.12.0` 이라 Node 22.19.0(.tool-versions)에서 EBADENGINE 경고만 난다(설치·빌드는 통과)<br>첫 `next build` 가 tsconfig 에 `.next/dev/types/**/*.ts` 를 더했다. 그 정규화판을 담았고 이후 빌드에서 더 바뀌지 않았다(`**/*.ts`·`**/*.tsx` 유지) | skip: 전부 신규 파일이라 caller 가 없고 이번 세션 graphify MCP 서버 연결이 실패했다 | `ux-keys.ts` 의 마지막 Key(`PreregDone`) 한 줄을 임시로 지우고 `--only apps/web/lib/ux-keys.test.ts` 를 돌려 red(`2 failed, 3 passed`: Key 46개, 화면별 30/7/9 케이스)를 확인한 뒤 복원했고 전체 래퍼가 다시 green | - 테스트: apps/web/lib/ux-keys.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 다섯에 안 든다. task V3 가 요구한 상수 표 대조라 impl-plan 이 정한 5케이스를 썼다)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응. 결함 종류는 못 댔지만 V3 의 개수·꼴·유도 규칙 요구가 그대로 케이스다<br>주석 문체: 직역·의인화·자리 0건 |
| 1 (후속) | 메인이 `.tool-versions` 를 nodejs 24.22.2 로, `@types/node` 를 24 로 바꾼 뒤 래퍼 green(tree 449009c) | | | |
| 2 | V1 충족 · static, 래퍼의 `npm ci --prefer-offline`·`npx eslint .`·`npx tsc --noEmit` 모두 ok(스텁 7개·`ConsentBanner` 추가 뒤, 미사용 인자 `_` 접두 규칙 포함)<br>V2 충족 · integration, 래퍼의 `npm run build` ok + `npm run build:acceptance` 종료 코드 0 + `apps/web/out/index.html`·`notice.html`·`pricing.html` 존재 확인(Bash `ls`)<br>V5 충족 · static, `tsc --noEmit` ok + 아래 대조. 마지막 래퍼 끝 줄: `GATE_VERIFY_RESULT=green checks=6 sha=03e2cf8 tree=7367aee7227e08b2b1d8b49604398179b8c77cca tests=unset`<br>V5 대조(context 사본 2절 대비 export 이름·타입·기본값, 37개 export 가 사본과 일치): `split.ts` 12개(타입 `Utility`·`Method`·`UnitInput`·`SettlementInput`·`UnitResult`·`SplitResult`·`SplitError`·`SplitOutcome`, 상수 `FREE_UNIT_LIMIT=4`·`MAX_BILL_TOTAL=99_999_999`·`MAX_READING=9_999_999`, `splitBill` → `{ ok: false, errors: [] }`) / `format.ts` 3개(`formatWon`·`formatRatio`·`formatMonth` → `''`) / `notice.ts` 2개(`buildNoticeText` → `''`, `REFERENCE_NOTE` ADR 문구 그대로) / `storage.ts` 8개(키 2개 `muus.settlement.v1`·`muus.draft.v1`, `saveSettlement`·`saveDraft` 본문 비움, `loadSettlement`·`loadDraft` → `null`, `nextMonthInput`, `nextMonth` → `''`) / `clipboard.ts` 1개(`copyText` → `Promise.resolve(false)`) / `analytics.ts` 7개(`Consent`·`CONSENT_STORAGE_KEY`·`AnalyticsEvent` 7변종·`FIRST_NOTICE_STORAGE_KEY`, `getConsent` → `null`, `setConsent`·`track` 본문 비움; `Utility`·`Method` 는 `./split` 에서 import) / `preregister.ts` 3개(`PreregisterResult`, `isValidEmail` → `false`, `submitPreregistration` → `Promise.resolve({ ok: false, reason: 'server' })`) / `consent-banner.tsx` 1개(`ConsentBanner(): JSX.Element \| null` → `null`)<br>`nextMonthInput` 판단: 반환 타입 `SettlementInput` 에 타입 기본값이 없어 `return _saved`(입력을 그대로 돌려줌)로 뒀다. AC-008 의 prev←curr·월 증가 계산은 TASK-1 소관<br>`ConsentBanner` 판단: React 19 는 전역 `JSX` 가 없어 `import type { JSX } from 'react'` 로 같은 뜻의 `JSX.Element \| null` 을 썼다<br>V6 충족 · static, `git diff --name-only origin/epic/multi-unit-utility-splitter...HEAD`(batch 1 커밋분, `.planning/**` 제외)와 batch 2 작업트리 신규 파일(`git status --short`)이 모두 2절 목록 안이고 `apps/web/test/`·`apps/web/e2e/`·`firebase.json` 는 없다. 비교 기준은 지시대로 `origin/epic/...`(문서의 `epic/...` 로컬 브랜치 대신)<br>다른 기록: 래퍼의 prettier 단계가 이 batch 파일의 따옴표를 큰따옴표·세미콜론 꼴로 바꿨다(내용 변화 없음) | skip: 전부 신규 파일이라 caller 가 없다. 이번 세션 graphify MCP 서버 연결 실패(`CONNECTION_CLOSED`)이고 `.planning/graphify-out/graph.json` 도 없다 | 해당 없음: 이 batch 는 새 시험을 만들지 않았다(본문이 타입 기본값뿐이라 결함 종류 다섯을 새로 쓰지 않는다) | - 테스트: 미작성 — 이 batch 본문이 타입 기본값뿐이고 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정을 새로 쓰지 않는다. 기본값은 TASK-1·2 가 본문을 채우며 시험으로 대체한다(V5 는 static)<br>테스트 이름: 제목 0개 대조, 새 시험 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 시험 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 후속 | 리뷰가 짚은 두 가지를 고쳤다. (1) devDependency `jsdom` 31.0.1 을 고정판으로 더했다(A11). 커밋하지 않은 탐침 시험(파일 머리 `// @vitest-environment jsdom`, `localStorage` 왕복)을 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green` 을 본 뒤 지웠다. (2) `eslint.config.mjs`·`postcss.config.mjs` 에 prettier 를 돌려 나머지 파일과 따옴표·세미콜론 꼴을 맞췄다. 그 뒤 전체 래퍼 결과는 커밋 뒤 마지막 실행 줄을 PR 확인 기록에 적는다 | skip: 신규 파일만 바뀐다 | 해당 없음: 탐침은 환경 확인이라 커밋하지 않았다 | - 테스트: 미작성 — 의존성·포맷 변경뿐이다<br>테스트 이름: 제목 0개 대조, 새 시험 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 참고: 이 task 는 QA 가 쓸 시험 도구 패키지(`vitest`·`@playwright/test`·`@firebase/rules-unit-testing`·`serve`)를 미리 넣는다. 설치 판이 TASK-0d 의 시험과 맞지 않으면 TASK-0d 가 `spec_gap` 으로 멈춘다(task Notes 와 같다).
- stack_references 를 읽은 범위: `~/.ai-config/stacks/nextjs/{conventions,pitfalls}.md`(P27 빈 `generateStaticParams` 없음, P28 tsconfig·`next-env.d.ts`·`tsbuildinfo`). `~/.ai-config/references/infra/firebase-gcp.md` 의 Java 21·`firestore-debug.log` 함정은 task·ADR 사본에 이미 있는 두 항목(`.tool-versions`·`.gitignore`)으로 반영했다.
