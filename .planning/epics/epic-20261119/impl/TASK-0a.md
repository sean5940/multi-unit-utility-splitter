<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0008 6절 `lib/consent-layout.ts` 시그니처 스텁과 이번 에픽 UX Key 상수 13개 더하기

## 판정 요약

- 만드는 것: 인수 시험이 import 할 새 모듈 `apps/web/lib/consent-layout.ts` 를 타입 기본값만 돌려주는 스텁으로 만들고, `lib/site.ts` 에 `SERVICE_NAME` 을 더하고, `lib/ux-keys.ts` 맨 끝에 이번 에픽 Key 13개를 더하고, `lib/ux-keys.test.ts` 를 일곱 묶음·전체 123개로 고친다. 파일 넷, batch 하나. 화면·동작·이벤트는 7차 그대로다.
- 지금 판정할 것: 없음. task V·brief·청사진과 다르게 가는 결정은 없다. 아래 가정(1절 A4~A6)은 관습대로 정한 것이라 승인 때 훑어 두면 된다.
- 남은 위험: (1) V4 의 스텁 본문 기본값(`'pending'`·`0`·`''`)은 이 task 에서 기계 단언이 없다. `consent-layout.test.ts` 를 이 task 가 만들지 않기 때문이고(task 2절), 값은 TASK-2 의 시험과 인수 시험 TC-epic-20261119-010 이 처음 단언한다. 이 task 에서는 소스 대조와 컴파일만 한다. (2) V5 의 기준 ref 를 `origin/epic/epic-20261119` 로 적었다(1절 A6). 로컬 `epic/epic-20261119` 이 없으면 task 원문 표기가 동작하지 않는다. (3) `verify_gate_mapping.py epic-20261119 TASK-0a` 가 red 다. task 의 V1~V3 줄이 `V1 (static):` 꼴(번호 뒤 괄호 주석)이라 스크립트 정규식(`V(\d+)` 바로 뒤 `:`·`.`·`)`)이 V4·V5 만 V 로 읽고, 「4. 검증 매핑」의 V1~V3 행을 「task 에 없는 V 번호」 로 센다. 매핑 누락이 아니라 task 줄 서식 때문이며 이 문서의 V1~V5 는 전수 배정했다. task 파일은 이 세션이 고칠 수 없다. 고치려면 task 의 V1~V3 줄을 `V1: (static) …` 꼴로 바꾸거나 스크립트를 보완한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Gate 1 통과. 영향 모듈은 파일 단위로 정해졌고(task 2절) 검증 기준 V1~V5 는 명령·개수·export 이름으로 적혀 있어 모호하지 않다. task `status: todo`, `deps: []`.
- A2: 입력 사본(`context/TASK-0a.md` 1~3절)이 원문이다. Product 저장소는 읽지 않는다. export 이름·타입은 2절 코드 블록과 글자까지 같게 쓰고, Key 값·이름·순서는 3절 표를 그대로 옮긴다.
- A3: 새 화면 부품·`lib/theme.ts`·`globals.css` 는 이 task 에서 만들지 않는다(task 2절 명시적 제외, N절). 새 컨테이너(라우트·모달·시트)를 띄우는 task 가 아니라 해당 사항이 없다.
- A4: 스텁은 안 쓰는 매개변수 이름 앞에 `_` 를 붙인다. `apps/web/eslint.config.mjs` 가 `@typescript-eslint/no-unused-vars` 를 `argsIgnorePattern: "^_"` 로 두었고 주석에 「스텁의 안 쓰는 매개변수」 라고 적어 두었다. 매개변수 이름은 공개 API 가 아니라서(ADR 6절은 타입만 정한다) `_consent`·`_mainTopBefore`·`_mainTopAfter`·`_ref`·`_name` 으로 써도 시그니처 호환이다. 본문이 빈 함수에는 「TASK-2 가 채운다」 한 줄 주석을 넣는다.
- A5: `Consent` 는 `import type { Consent } from "./analytics"`, `RefObject` 는 `import type { RefObject } from "react"` 로 가져온다. 값 import 가 없어 `analytics.ts` 의 부수 효과를 끌어오지 않는다. 기존 `lib/` 파일의 상대 경로 import 방식을 따른다. `consent-layout.ts` 에는 `"use client"` 를 달지 않는다(화면이 아직 부르지 않고, 훅 본문이 비어 있다).
- A6: V5 의 `git diff --name-only epic/epic-20261119...HEAD` 는 래퍼 기준 ref 와 같은 `origin/epic/epic-20261119...HEAD` 로 돌린다. 이 worktree 의 base ref 가 그것이고 로컬 브랜치 존재를 이 세션에서 확인하지 못했다(Bash 거부). 비교 대상 커밋은 같다는 가정이다. 둘 다 있으면 task 원문 표기로도 한 번 돌려 같은 결과인지 본다. 이 diff 는 커밋된 변경만 센다. 그래서 V5 는 batch 1 커밋 뒤에 보고, 커밋 전에는 `git status` 로 변경 파일 넷을 확인한다.
- A7: `SERVICE_NAME` 은 ADR 6절 코드 블록의 글자 값(`'호실 공과금 정산기'`)이 아니라 `export const SERVICE_NAME = SITE_NAME` 로 쓴다(task 2절·N절, ADR 괄호 글). 값이 같아 `SITE_NAME` 을 쓰는 여섯 곳(`app/page.tsx`·`app/notice/page.tsx`·`app/pricing/page.tsx`·`app/moveout/page.tsx`·`app/llms.txt/route.ts` 와 `lib/site.ts` 자신)은 그대로다.
- A8: 기존 `ux-keys.test.ts` 의 describe `이번 에픽 UX Key`(7차 접두 `i7`)는 이름만 `7차 에픽 UX Key` 로 바꾸고 기대값(3개, 목록)은 그대로 둔다(task 2절). 새 describe `이번 에픽 UX Key` 가 `ux.epic_20261119.` 묶음 13개를 본다.
- A9: prettier 는 래퍼가 변경 파일(`.ts`)에 돌린다(`ultra.config.json` format). 아래 코드 조각은 큰따옴표·후행 쉼표·80자 줄 기준으로 쓴다. 래퍼가 서식을 바꾸면 그 결과를 그대로 커밋한다.

## 2. 영향 파일

모두 실재를 확인했다. `consent-layout.ts` 만 아직 없는 신규 파일이다(`Glob apps/web/lib/consent-layout*.ts` 0건). `apps/web/app`·`apps/web/components` 아래 `consent-layout` 문자열은 0건이다(V4 의 출발 상태).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/consent-layout.ts` | 신규 | ADR-0008 6절 시그니처 일곱 export 를 context 사본 1절 「스텁 규칙」 본문으로 만든다. 인수 시험(TC-epic-20261119-010)이 import 한다 | read |
| `apps/web/lib/site.ts` | 수정 | `SITE_NAME`(1줄) 바로 아래에 `export const SERVICE_NAME = SITE_NAME;` 한 줄을 더한다. `SITE_NAME`·`siteUrl` 은 그대로 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 객체 맨 끝(7차 묶음 `UX-i7-01` 뒤, `} as const satisfies` 앞)에 이번 에픽 Key 13개를 3절 순서로 더한다. 머리 주석의 개수 글(1줄)을 맞춘다. 1~7차 항목은 그대로 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 개수를 110 에서 123 으로, 묶음을 여섯에서 일곱으로 고치고 이번 에픽 묶음 시험을 더한다 | read |

**손대지 말 것**(task 2절 이어받음)
- `uxKeys` 1~7차 항목의 이름·값·순서. 1~7차 인수 시험(`apps/web/e2e/**`, `apps/web/test/**`)은 지금 green 이다.
- `apps/web/lib/analytics.ts`(`Consent`·`CONSENT_STORAGE_KEY` 를 읽기만 한다), `apps/web/lib/site.test.ts`(`SITE_NAME` 시험).
- `apps/web/app/**`·`apps/web/components/**`·`apps/web/app/globals.css`(TASK-1·TASK-2), `apps/web/lib/theme.ts`(TASK-1), `apps/web/lib/consent-layout.test.ts`(TASK-2 가 더한다).
- `apps/web/test/**`·`apps/web/e2e/**`(QA, TASK-0d), `.github/**`(인프라, TASK-0c), `apps/web/package.json`, `ultra.config.json`.

## 3. Commit 로드맵

batch 하나. 책임은 「인수 시험이 import 할 스텁·상수를 컴파일되게 둔다」 하나다. 파일 넷, 바뀌는 줄은 대략 150줄(`ux-keys.ts` +19, `ux-keys.test.ts` +70 안팎, `consent-layout.ts` 약 40, `site.ts` +1)이라 200줄·5파일 상한 안이다. 나눌 근거가 없다. 스텁 모듈과 Key 상수를 갈라도 둘 다 어느 화면에도 닿지 않아 따로 리뷰·롤백할 이유가 안 생기고, 시험(`ux-keys.test.ts`)은 상수와 같은 batch 여야 개수 단언이 깨지지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | consent-layout 스텁과 이번 에픽 UX Key 13개·`SERVICE_NAME` 더하기 | `apps/web/lib/consent-layout.ts`, `apps/web/lib/site.ts`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | `ux-keys.test.ts`(전체 123개·묶음 일곱·13개 이름 목록과 순서·이름 규칙·값 중복 없음) + 래퍼 전체 게이트(build·eslint·tsc·vitest) |

이 batch 는 결함 종류 다섯 가운데 하나를 새로 쓰거나 고치는가를 따졌다. Key 개수·이름 규칙은 데이터 등록부 단언이고 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정이 아니다. 스텁의 `consentLayoutFor` 는 판정(`granted`/`denied` 에서 `decided`, `null` 에서 `pending`)을 가진 함수지만 이 task 에서는 늘 `'pending'` 만 돌려주는 자리 채움이고 판정은 TASK-2 가 쓴다. 그래서 이 batch 는 새 판정 테스트 파일을 만들지 않는다. 기존 `ux-keys.test.ts` 가 포함 파일에 이미 들어 있다.

### 구현 순서와 본문 (워커 안내)

1. `consent-layout.ts` 신규(스텁 일곱 export):

```ts
import type { RefObject } from "react";
import type { Consent } from "./analytics";

export type ConsentLayout = "pending" | "decided";

// <html> 에 다는 속성 이름
export const CONSENT_LAYOUT_ATTR = "data-consent";

// 스텁: 늘 'pending'. 실제 판정은 TASK-2 가 쓴다
export function consentLayoutFor(_consent: Consent | null): ConsentLayout {
  return "pending";
}

// 스텁: 아무것도 하지 않는다. TASK-2 가 채운다
export function applyConsentLayout(_consent: Consent | null): void {}

// 스텁: 빈 글자. TASK-2 가 채운다
export const CONSENT_BOOT_SCRIPT: string = "";

// 스텁: 늘 0. TASK-2 가 mainTopAfter - mainTopBefore 로 채운다
export function scrollCompensation(
  _mainTopBefore: number,
  _mainTopAfter: number,
): number {
  return 0;
}

// 스텁: 아무것도 하지 않는다(훅을 부르지 않는다). TASK-2 가 채운다
export function useRootSizeVar(
  _ref: RefObject<HTMLElement | null>,
  _name: "--consent-band-h" | "--action-bar-h",
): void {}
```

   - 빈 함수 본문(`{}`)을 eslint 가 막으면 본문에 주석 한 줄을 넣어 해결한다(규칙을 끄지 않는다). `const CONSENT_BOOT_SCRIPT: string = ""` 의 `: string` 을 `no-inferrable-types` 가 막으면 주석 없이 타입 표기만 뺀다(`""` 는 `string` 에 대입되므로 호환).
   - `CONSENT_STORAGE_KEY` 는 가져오지 않는다(스텁이 쓰지 않는다).
2. `site.ts`: 1줄 뒤에 `export const SERVICE_NAME = SITE_NAME;` 를 더한다.
3. `ux-keys.ts`: 머리 주석 첫 줄 끝을 「…6차 에픽 6개, 7차 에픽 3개, 이번 에픽 13개를 둔다.」 로 고친다. 맨 끝(7차 묶음 뒤)에 이어 쓴다.

```ts
  // UX-epic-20261119-01 정산 입력 다시 디자인 (8)
  epic2026111901SiteName: "ux.epic_20261119.01.site_name",
  epic2026111901ScreenTitle: "ux.epic_20261119.01.screen_title",
  epic2026111901Content: "ux.epic_20261119.01.content",
  epic2026111901UnitTitle: "ux.epic_20261119.01.unit_title",
  epic2026111901ConsentBand: "ux.epic_20261119.01.consent_band",
  epic2026111901ConsentText: "ux.epic_20261119.01.consent_text",
  epic2026111901ActionBar: "ux.epic_20261119.01.action_bar",
  epic2026111901BarTotalLabel: "ux.epic_20261119.01.bar_total_label",

  // UX-epic-20261119-02 세입자 안내문 다시 디자인 (3)
  epic2026111902ScreenTitle: "ux.epic_20261119.02.screen_title",
  epic2026111902Content: "ux.epic_20261119.02.content",
  epic2026111902ActionBar: "ux.epic_20261119.02.action_bar",

  // UX-epic-20261119-03 가격·사전 등록 다시 디자인 (2)
  epic2026111903ScreenTitle: "ux.epic_20261119.03.screen_title",
  epic2026111903Content: "ux.epic_20261119.03.content",
```

   - 기존 묶음 사이의 빈 줄·주석 꼴을 따른다. 맨 끝 7차 항목 뒤 쉼표는 이미 있다. `} as const satisfies …` 줄은 그대로.
4. `ux-keys.test.ts`:
   - 접두 상수 `const EPIC_20261119_PREFIX = "ux.epic_20261119.";` 와 `const epic20261119Entries = entries.filter(([, value]) => value.startsWith(EPIC_20261119_PREFIX));` 를 `I7_PREFIX`·`i7Entries` 정의 옆에 더한다.
   - 전체 개수 시험: 제목을 「Key 는 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개, 이번 13개를 합쳐 123개다」 로, `toHaveLength(123)`.
   - 묶음 합 시험: 제목을 「2차·3차·4차·5차·6차·7차·이번 묶음 어디에도 들지 않는 값이 없다」 로 하고 합에 `epic20261119Entries.length` 를 더한다.
   - 이름 규칙 시험: 끝에 `expect(uxKeys.epic2026111901SiteName).toBe("ux.epic_20261119.01.site_name");` 를 더한다(기존 `toBe` 줄은 그대로).
   - 기존 describe `"이번 에픽 UX Key"` 이름을 `"7차 에픽 UX Key"` 로 바꾼다(본문·기대값 그대로).
   - 새 describe `"이번 에픽 UX Key"` 를 맨 끝에 더한다. 시험 넷은 다른 묶음과 같은 꼴이다.
     - `Key 는 13개다`: `epic20261119Entries` 길이 13.
     - `화면별 Key 수는 정산 입력 8개, 세입자 안내문 3개, 구독 안내 2개다`: `[countOf(…, "01"), countOf(…, "02"), countOf(…, "03")]` 가 `[8, 3, 2]`.
     - `값은 모두 ux.epic_20261119.화면번호.이름 꼴이다`: 패턴 `/^ux\.epic_20261119\.(01|02|03)\.[a-z][a-z0-9_]*$/` 위반 목록이 빈 배열.
     - `값의 화면번호 뒤 이름이 정한 13개 목록과 순서까지 같다`: 접두 뒤 글자 목록이 `["01.site_name", "01.screen_title", "01.content", "01.unit_title", "01.consent_band", "01.consent_text", "01.action_bar", "01.bar_total_label", "02.screen_title", "02.content", "02.action_bar", "03.screen_title", "03.content"]` 와 같다.
   - 값 중복 없음 시험은 `entries` 전체를 보므로 고치지 않는다. 2~6차 describe 는 그대로 둔다.
   - 시험 이름·주석은 자연스러운 한국어로 쓴다. 시험 안에서 새 상수 이름 목록을 코드 값으로 다시 쓰지 않는다(`deriveName` 비교가 이미 이름을 지킨다).
5. 중간 확인은 래퍼의 부분 모드(`--only apps/web/lib/ux-keys.test.ts`)로 해도 된다. 커밋 전 마지막 한 번은 `--only` 없이 전체를 돌린다. 시험 러너(`npx vitest` 등)를 직접 부르는 명령은 계획에 넣지 않는다.

## 4. 검증 매핑

게이트·시험은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 래퍼로만 돈다. 래퍼는 `ultra.config.json` 의 `gates` 네 줄을 순서대로 돌린다: (g1) `npm --prefix apps/web ci && npm --prefix apps/web run build`, (g2) `cd apps/web && npx eslint .`, (g3) `cd apps/web && npx tsc --noEmit`, (g4) `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`. 끝 줄 `GATE_VERIFY_RESULT=green` 이 통과 신호다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 g1(`npm ci`가 먼저 설치) 뒤 g2 `eslint .`, g3 `tsc --noEmit` 이 종료 코드 0. 새 `consent-layout.ts`(`_` 접두 미사용 매개변수)와 늘어난 `ux-keys.ts` 가 린트·타입을 통과하고, `include: **/*.ts` 에 드는 1~7차 인수 시험 파일도 타입 검사를 통과한다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~7차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 1 | unit | `apps/web/lib/ux-keys.test.ts`: 전체 길이 123, 2차 53·3차 38·4차 8·5차 2·6차 6·7차 3·이번 13개, 이번 묶음 화면별 `[8, 3, 2]`, 13개 이름 목록과 순서(3절 표), 이름 규칙(`deriveName` 불일치 목록이 빈 배열, `epic2026111901SiteName` 한 줄 확인), 값 중복 없음. 래퍼 g4 가 같은 명령을 돌리고 종료 코드 0. g4 의 `.ultra-test-report.json`(`apps/web/` 아래)에서 시험 파일 경로를 읽어 `test/acceptance/`·`e2e/` 아래 파일이 하나도 없음을 확인한다 | ADR-0008 7절 CIC-0030 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 123개, 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개, 이번 13개(화면 01 8개·02 3개·03 2개)와 이번 13개의 이름 목록·순서(context 사본 3절), 이름 규칙(`epic2026111901SiteName` 꼴), 값 중복 없음을 본다. |
| V3 | 1 | static | 래퍼 g1 의 `npm --prefix apps/web ci && npm --prefix apps/web run build` 가 종료 코드 0. 새 파일이 어느 화면에서도 import 되지 않아 정적 내보내기 결과는 7차와 같다 | `npm --prefix apps/web ci && npm --prefix apps/web run build`(ADR-0008 7절 CIC-0031, release.json `build.command`)가 종료 코드 0 이다. |
| V4 | 1 | static | (가) g3 `tsc --noEmit` 이 `consent-layout.ts` 의 일곱 export 를 컴파일한다. (나) 소스를 context 사본 2절 코드 블록과 한 줄씩 대조: export 이름·타입이 같고 본문이 `consentLayoutFor` → `"pending"`, `applyConsentLayout` → 빈 본문, `CONSENT_BOOT_SCRIPT` → `""`, `scrollCompensation` → `0`, `useRootSizeVar` → 빈 본문, `CONSENT_LAYOUT_ATTR` → `"data-consent"`. (다) `consent-layout` 문자열 검색을 `apps/web/app`·`apps/web/components` 에 돌려 0건(Grep 도구 사용. `git grep` 은 워커 allowlist 에 없다). (나)의 값 대조에는 기계 단언이 없다(판정 요약 남은 위험 1) | `apps/web/lib/consent-layout.ts` 의 export 이름·타입이 context 사본 2절과 같고 본문이 context 사본 1절 「스텁 규칙」 의 기본값이다(`consentLayoutFor` → 늘 `'pending'`, `applyConsentLayout` → 아무것도 하지 않음, `CONSENT_BOOT_SCRIPT` → 빈 글자, `scrollCompensation` → `0`, `useRootSizeVar` → 아무것도 하지 않음). `CONSENT_LAYOUT_ATTR` 는 `'data-consent'` 다. `git grep -n "consent-layout" -- apps/web/app apps/web/components` 의 결과가 없다(화면이 아직 부르지 않는다). |
| V5 | 1 | static | batch 1 커밋 뒤 `git diff --name-only origin/epic/epic-20261119...HEAD`(1절 A6)의 출력이 정확히 `apps/web/lib/consent-layout.ts`·`apps/web/lib/site.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts` 네 줄이다. `apps/web/app/`·`apps/web/components/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다. 래퍼 format 단계가 이번 변경 밖 파일을 바꿨다는 `format WARN` 줄이 나오면 그 파일을 커밋에서 뺀다 | `git diff --name-only epic/epic-20261119...HEAD` 의 경로가 `apps/web/lib/consent-layout.ts`·`apps/web/lib/site.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts` 뿐이다(`apps/web/app/`·`apps/web/components/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

V1·V3 의 `npm ci` 는 설치를 겸하는 g1 이 한 번만 돈다(`ultra.config.json` 의 `_note_gates_once`). task V1 이 적은 `--prefer-offline` 옵션 유무는 같은 `package-lock.json` 을 설치하므로 결과가 같다.

## 5. 리스크·트레이드오프

- 리스크 1: 스텁 본문 기본값을 이 task 에서 기계로 못 잡는다(V4 나). `consentLayoutFor` 가 실수로 `"decided"` 를 돌려주거나 `useRootSizeVar` 에 본문을 채워도 이 task 의 게이트는 green 이다. 대응: 코드 블록을 그대로 쓰고 V4 소스 대조를 워커가 끝낸 뒤 「6. 자가검증 기록」에 적는다. 값 단언은 task 2절이 이 파일의 시험을 TASK-2 로 미뤘고, 인수 시험 TC-epic-20261119-010 이 이 스텁 위에서 assertion 실패(red)가 나야 하는 설계라 TASK-0d·TASK-2 가 이어받는다. 이 task 가 시험을 더해 앞당기지 않는다(task 2절·N절 범위 준수).
- 리스크 2: 공용 심볼 fan-in(`uxKeys`·`SITE_NAME`). `uxKeys` 를 가져다 쓰는 파일은 이 worktree 에서 단일 Grep(`uxKeys|ux-keys`, `node_modules` 제외)으로 센 결과 30곳(이 task 가 고치는 `ux-keys.ts`·`ux-keys.test.ts` 둘을 빼고)이고, `SITE_NAME` 은 `lib/site.ts` 밖 다섯 파일이다. 둘 다 기존 항목은 건드리지 않고 항목만 맨 끝에 더하는 변경이다. 객체 타입이 `as const satisfies { readonly [id: string]: string }` 라 새 키는 기존 호출처의 타입에 영향이 없고, `SERVICE_NAME` 은 새 export 라 기존 import 를 깨지 않는다. caller 가 5를 넘지만 호환 변경이라 분할하지 않는다. graphify skip 사유: graphify MCP 연결이 이 세션에서 끊겨 있다(`CONNECTION_CLOSED`). 대조군으로 호출된다고 아는 `SITE_NAME`(`app/page.tsx` 에서 쓰임)을 같은 Grep 으로 돌렸을 때 호출처가 잡혔다.
- 리스크 3: 이름 규칙. `deriveName` 은 `.`·`_` 로 나눈 낱말의 첫 글자만 대문자로 바꾼다. `epic_20261119` 는 `epic`·`20261119`·… 로 갈려 `epic2026111901SiteName` 이 되고(숫자 첫 글자의 `toUpperCase()` 는 그대로), 3절 표와 같다. 이름을 손으로 틀리면 이름 규칙 시험이 불일치 목록을 보여 준다.
- 리스크 4: 이름 변경(`이번 에픽 UX Key` → `7차 에픽 UX Key`)이 시험 이름을 참조하는 다른 도구(`-t` 필터 등)를 깨는지. 이 세션에서 그런 참조를 찾지 못했다(`ultra.config.json` 의 `partial_gate` 는 파일 경로만 받는다). 대응: 이름 바꾸기는 task 2절이 정했으므로 그대로 따른다.
- 리스크 5: 스텁이 화면에 닿지 않아 정적 내보내기(V3)는 7차와 같다. 이 task 의 build 통과는 새 모듈이 tree-shake 되어도 컴파일 오류가 없다는 뜻일 뿐이다. 새 모듈은 TASK-1·TASK-2 가 import 하는 순간 처음 번들에 든다.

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
| 1 | V1 충족 · static 래퍼 g2 eslint·g3 tsc 통과 (`GATE_VERIFY_RESULT=green checks=4`)<br>V2 충족 · unit apps/web/lib/ux-keys.test.ts (래퍼 g4 통과, `.ultra-test-report.json` 에 `acceptance/`·`e2e/` 경로 0건, 시험 파일은 ux-keys.test.ts 가 보고서에 있음)<br>V3 충족 · static 래퍼 g1 `npm ci` + `build` 통과<br>V4 충족 · static g3 tsc + 소스 대조(일곱 export 이름·타입이 context 사본 2절과 같고 본문이 `"pending"`·빈 본문·`""`·`0`·빈 본문, `CONSENT_LAYOUT_ATTR` 는 `"data-consent"`). `apps/web/app`·`apps/web/components` 의 `consent-layout` 검색 0건(Grep). 본문 기본값은 기계 단언 없이 소스 대조만 했다<br>V5 충족(커밋 전 대체 확인) · `git status --short` 의 변경은 `site.ts`·`ux-keys.ts`·`ux-keys.test.ts`·신규 `consent-layout.ts` 넷과 이 문서뿐. `git diff --name-only origin/epic/epic-20261119...HEAD` 는 메인이 커밋한 뒤 돌린다 | skip: graphify MCP 연결이 끊겨 있다(`CONNECTION_CLOSED`). 변경은 `uxKeys` 객체 끝에 항목 13개 추가, `SERVICE_NAME` 새 export 추가, 새 모듈 추가이고 기존 export 의 이름·타입·값은 그대로다. caller 는 계획 세션이 단일 Grep 으로 센 `uxKeys` 30곳·`SITE_NAME` 5곳이고 호환 변경이다 | 판별자: 단일 파일 Grep count 로 `ux.epic_20261119.` 가 `ux-keys.ts` 에 13건임을 확인한 뒤, 마지막 항목 `epic2026111903Content` 한 줄을 임시로 뺐다. `--only apps/web/lib/ux-keys.test.ts` 가 red(4개 실패, 28개 통과): 13개 목록·순서 시험이 `"03.content"` 누락을 보였다. 한 줄을 되돌린 뒤 같은 파일 green, 마지막 `--only` 없는 전체가 green (`GATE_VERIFY_RESULT=green checks=4`) | 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 4개(새 describe) + 고친 기존 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (데이터 등록부 단언이라 다섯 종류에 해당하지 않는다. 이미 포함 파일이던 등록부 시험의 개수·묶음 합·이름 규칙 줄을 이번 Key 에 맞춰 고쳤다)<br>테스트 이름: 제목 7개 대조(새 4개 + 고치거나 이름 바꾼 3개), 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2·등록부 개수 대응(새 describe 4개는 앞 묶음 describe 와 같은 꼴을 유지했다)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 63a363d
- stack_references: `~/.ai-config/stacks/nextjs/*.md`. 이 task 는 새 컴포넌트·라우트·상태 없이 상수·타입 스텁만 더해 스택 문서에서 따로 끌어온 규칙이 없다.
- 이 문서의 코드 조각은 워커가 옮겨 쓸 초안이다. 래퍼 format(prettier)이 서식을 바꾸면 그쪽이 우선이다.
- 새 화면 부품(`SiteHeader`·`PageShell`·`ActionBar`)과 `lib/theme.ts` 는 인수 시험이 import 하지 않아 이 task 가 만들지 않는다(TASK-1·TASK-2).
