<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0002 6절 새 시그니처 스텁과 이번 에픽 UX Key 상수 더하기

## 판정 요약

- 만드는 것: ADR-0002 6절의 새 export(정산 파일·요금제·인쇄 lib, 정산 파일 버튼 줄·안내문 카드 컴포넌트)를 타입 기본값만 돌려주는 스텁으로 만들고, `uxKeys` 에 이번 에픽 Key 53개를 더한다. 기존 `preregister.ts`·`pricing-view.tsx`·`pricing/page.tsx` 는 시그니처만 맞추고 화면 동작은 1차 그대로 둔다.
- 지금 판정할 것: 사람이 정할 결정 없음. 아래 가정만 확인한다. (1) `PricingView` 반환 타입을 `JSX.Element | null` 로 둔다 — ADR 6절은 `JSX.Element`, 스텁 규칙은 「null 반환」이라 둘이 어긋나고, 합집합 타입이 둘을 다 지킨다(1절 A3). (2) 파일 5개 상한을 지키려 batch 를 5개씩 둘로 나눴고, batch 2 에 두 책임(기존 파일 시그니처 맞추기, UX Key)이 같이 든다(1절 A6).
- 남은 위험: V4 의 「함수 본문이 기본값을 돌려준다」 는 기계 게이트가 없다. 스텁 시험 파일은 2절 범위 밖이라 V6 를 깨고, 있어도 TASK-1·2 가 본문을 채우면 곧 빨개진다. 이 부분은 PR 리뷰에서 코드를 읽어 맞대고, 본문 판정은 TASK-0d 인수 시험이 이어받는다. V5·V6 은 git diff 검사라 `gate_verify.sh` 가 돌리지 않는다. 워커가 직접 돌려 자가검증 기록에 남긴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1~4.3절 Key 표, `context/TASK-0a.md` 뿐이다. 이 task 는 UI 명세 표가 없는 스캐폴드라 새 화면·뷰를 띄우지 않는다. 컨테이너(라우트·모달·시트) 대안 검토는 해당 없음이다. 두 컴포넌트 스텁은 빈 fragment 라 어느 화면에도 붙지 않는다(붙이는 일은 TASK-1·2).
- A2: React 19.3.1 / `@types/react` 19.3.0 에는 전역 `JSX` 네임스페이스가 없다. 이 저장소의 관례는 `apps/web/components/consent-banner.tsx` 3행의 `import { ..., type JSX } from "react"` 와 `JSX.Element | null` 이다. 새 `.tsx` 도 이 형태를 따른다. `React.JSX.Element` 나 전역 `JSX` 는 쓰지 않는다. `node_modules` 가 이 worktree 에 없어(`apps/web/node_modules` 없음) 컴파일 확인은 못 했고, 위 관례가 현재 `tsc` 를 통과하는 코드라는 사실을 근거로 삼는다.
- A3: `PricingView` 는 `(_props: { plan: Plan | null }): JSX.Element | null` 로 쓰고 본문은 지금 그대로 `null` 을 돌려준다. 스텁 규칙 「지금 본문 그대로(null 반환)」를 지키면서 ADR 6절의 `JSX.Element` 와도 충돌하지 않는 가장 좁은 변경이다. 빈 fragment 로 바꾸면 스텁 규칙의 「null 반환」 과 어긋난다. `JSX.Element` 로 좁히는 일은 `plan` 줄을 그리는 TASK-2 의 몫이다. 안 쓰는 props 는 eslint 설정(`argsIgnorePattern: "^_"`)에 맞춰 `_props` 로 받는다. 구조 분해(`{ plan }`)는 쓰이지 않는 변수로 걸릴 수 있어 피한다.
- A4: 새 스텁의 안 쓰는 매개변수는 모두 `_` 접두를 붙인다(`_input`·`_now`·`_text`·`_file`·`_unitCount`·`_value`·`_plan`·`_props`). eslint 규칙을 끄지 않는다. 함수 본문은 한 줄 반환이고 `downloadSettlement`·`printNotices` 는 「스텁: TASK-N 이 채운다」 주석만 든 빈 본문이다.
- A5: `submitPreregistration` 의 `plan` 타입은 `lib/plan.ts` 의 `Plan | null` 로 바꾼다(`import type { Plan } from "./plan"`). `Plan` 은 `'monthly' | 'yearly'` 라 기존 인수 시험 `apps/web/test/acceptance/preregister.test.ts` 22행의 `"monthly"` 호출이 그대로 컴파일된다. 본문은 `{ ok: false, reason: "server" }` 스텁 그대로다. `isValidEmail` 은 열지 않는다(스텁 규칙).
- A6: Commit 로드맵의 파일 5개 상한 때문에 batch 를 5/5 로 나눴다. 오케스트레이터가 batch 를 2개 이하로 정했으므로 batch 2 는 「기존 3 파일 시그니처 맞추기」와 「UX Key 상수와 그 시험」 두 책임을 한 커밋에 담는다. 워커가 원하면 batch 2 안에서 두 번 커밋해도 된다(포함 파일은 같다).
- A7: Key 53개는 brief 표 순서(4.1절 190~224행, 4.2절 266~273행, 4.3절 328~337행)대로 적는다. 값은 `uxkey:` 를 뗀 문자열, 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다. 숫자 단어는 그대로 두고(`01`) `i2` 는 `I2` 가 된다. 예: `ux.multi_unit_utility_splitter_i2.01.file_export` 는 `multiUnitUtilitySplitterI201FileExport`. 1차 이름 46개는 지우지 않는다(`e2e/support/app.ts` 와 화면 코드 7개가 import 한다). 1차 `03.prereg_offline` 은 이번 목록에 없고, 새 Key 여덟은 `01.file_export`·`01.file_import`·`01.import_done`·`01.import_error`·`01.total_amount`·`02.copy_fallback`·`03.plan_selected`·`03.prereg_save_error` 다.
- A8: 시험 파일은 `ux-keys.test.ts` 하나만 고친다. 스텁 본문 시험은 만들지 않는다(판정 요약 남은 위험).

## 2. 영향 파일

모든 경로는 worktree 에서 실재를 확인했다(수정 대상은 Read, 신규 대상은 부모 디렉토리 실재 확인).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/settlement-file.ts` | 신규 | ADR 6절 상수 넷(`SETTLEMENT_FILE_FORMAT`·`SETTLEMENT_FILE_VERSION`·`MAX_SETTLEMENT_FILE_BYTES`·`MAX_UNIT_NAME_LENGTH`), 타입(`SettlementFile`·`SettlementFileError`·`ParseSettlementResult`), 함수 여섯 스텁. `SettlementInput` 은 `./split` 에서 가져온다 | read |
| `apps/web/lib/plan.ts` | 신규 | `Plan` 타입, `parsePlan` 스텁(`null`), `pricingHref` 스텁(`"/pricing"`) | read |
| `apps/web/lib/print.ts` | 신규 | `printNotices(_unitCount)` 빈 본문 스텁 | read |
| `apps/web/components/settlement-file-bar.tsx` | 신규 | `SettlementFileBarProps`(`input`·`onImport`)와 `SettlementFileBar` 빈 fragment 스텁. 위치는 `components/` 바로 아래다(`components/settlement/` 아님, ADR 6절 경로) | read |
| `apps/web/components/notice-card.tsx` | 신규 | `NoticeCardProps`(`text`·`unitCount`)와 `NoticeCard` 빈 fragment 스텁 | read |
| `apps/web/lib/preregister.ts` | 수정 | `PREREGISTER_TIMEOUT_MS = 10_000` 더하기, `submitPreregistration` 의 `plan` 을 `Plan \| null` 로 | read, qmd |
| `apps/web/components/pricing-view.tsx` | 수정 | props `{ plan: Plan \| null }` 를 받게 하고 반환 타입을 `JSX.Element \| null` 로. `pricing_view` 전송 `useEffect` 는 그대로 | read, qmd |
| `apps/web/app/pricing/page.tsx` | 수정 | 52행 `<PricingView />` 를 `<PricingView plan={null} />` 로 한 줄만 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 이번 에픽 Key 53개 추가, 1차 46개 위에 「TASK-2 가 지운다」 주석 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 1차 묶음(46)과 이번 묶음(53)을 각각 세도록 | read |

**손대지 말 것**
- `lib/split.ts`·`storage.ts`·`analytics.ts`·`notice.ts`·`clipboard.ts`: 열지 않는다. `buildNoticeText`·`copyText`·`isValidEmail` 은 스텁 그대로 두고 TASK-2 가 채운다. `analytics.ts` 의 `AnalyticsEvent` 는 새 스텁이 쓰지 않으므로 건드릴 이유가 없다.
- 기존 `.tsx` 의 `data-ux-key` 값(`app/`·`components/settlement/`·`consent-banner.tsx`): 바꾸면 TASK-0d 새 인수 시험이 처음부터 green 이 되어 red-first 가 깨진다. `pricing/page.tsx` 는 52행 한 줄 말고 건드리지 않는다. `uxKeys` 1차 이름의 값도 그대로다.
- `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`·`ultra.config.json`·`vitest.config.ts`: QA·인프라 소유이거나 범위 밖이다(V6).
- `pricing_view`(source=page) 전송 `useEffect` 본문과 의존성 배열: 1차 TC 가 green 이다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 새 시그니처 스텁 다섯을 더한다(정산 파일·요금제·인쇄 lib, 정산 파일 버튼 줄·안내문 카드) | `apps/web/lib/settlement-file.ts`, `apps/web/lib/plan.ts`, `apps/web/lib/print.ts`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/notice-card.tsx` | 테스트 파일이 없어 `--only` 대상이 없다. 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2` 를 돌려 eslint·tsc 를 받는다 |
| 2 | 기존 세 파일의 시그니처를 맞추고 이번 에픽 UX Key 53개와 두 묶음 시험을 더한다 | `apps/web/lib/preregister.ts`, `apps/web/components/pricing-view.tsx`, `apps/web/app/pricing/page.tsx`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | 중간: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2 --only apps/web/lib/ux-keys.test.ts`. 마지막 한 번은 `--only` 없이 같은 래퍼. 새 시험 파일은 없고 기존 `ux-keys.test.ts` 를 고친다 |

batch 1 커밋 메시지 안: `feat: ADR-0002 6절 새 시그니처를 타입 기본값 스텁으로 더한다`
batch 2 커밋 메시지 안: `feat: 이번 에픽 UX Key 53개를 더하고 요금제 시그니처를 맞춘다`

### Batch 1 작성 요령

이 task 는 줄 수가 작아 코드 조각 대신 계약만 적는다. 이름·타입은 `context/TASK-0a.md` 2절이 정본이다.

- `settlement-file.ts`: 상수 값은 `'hosil-utility-split/settlement'`·`1`·`65_536`·`40`. `SettlementFile` 의 `format`·`version` 은 `typeof` 상수로 적는다. 스텁 본문은 `serializeSettlement` → `""`, `parseSettlementFile` → `{ ok: false, reason: "not_json" }`, `settlementFileName` → `""`, `isEmptyInput` → `false`, `downloadSettlement` → 빈 본문, `readSettlementFile` → `Promise.resolve({ ok: false, reason: "not_json" })`. 반환 타입을 명시해 `reason` 이 리터럴 유니온에 맞게 한다.
- `plan.ts`: `export type Plan = "monthly" | "yearly"`. `parsePlan(_value: string | null): Plan | null` → `null`. `pricingHref(_plan: Plan): string` → `"/pricing"`.
- `print.ts`: `printNotices(_unitCount: number): void`. `analytics`·`window.print` 를 import 하지 않는다(TASK-2).
- `settlement-file-bar.tsx`·`notice-card.tsx`: `import type { JSX } from "react"` 와 `import type { SettlementInput } from "../lib/split"`(바 쪽). 함수 본문은 `<></>`. 클라이언트 지시문(`"use client"`)은 아직 넣지 않는다 — 상태를 쓰는 TASK-1·2 가 넣는다.

### Batch 2 작성 요령

- `preregister.ts`: 파일 맨 위 `import type { Plan } from "./plan"`, `export const PREREGISTER_TIMEOUT_MS = 10_000`. `PreregisterResult`·`isValidEmail` 은 그대로.
- `pricing-view.tsx`: `import { useEffect, type JSX } from "react"` 와 `import type { Plan } from "../lib/plan"`. 함수 머리만 `PricingView(_props: { plan: Plan | null }): JSX.Element | null` 로 바꾼다. 위 주석 문장은 유지하고, `plan` 은 아직 쓰지 않는다는 한 줄을 덧붙인다.
- `ux-keys.ts`: 맨 위 설명 주석을 「1차 46개 + 이번 에픽 53개」로 고친다. 1차 블록 앞에 `// 1차 Key 46개. TASK-2 가 지운다(끝 상태는 이번 에픽 이름만 둔다)` 를 단다. 그 아래에 `// UX-i2-01 정산 입력·계산 (35)`·`// UX-i2-02 세입자 안내문 (8)`·`// UX-i2-03 구독 안내와 출시 알림 신청 (10)` 블록을 brief 순서로 쓴다. `as const satisfies { readonly [id: string]: string }` 꼴은 그대로 둔다.
- `ux-keys.test.ts`: 두 묶음을 가르는 필터는 1차가 `value.startsWith("ux.multi_unit_utility_splitter.")`(끝 점 포함), 이번이 `value.startsWith("ux.multi_unit_utility_splitter_i2.")` 다. 이번 값도 `ux.multi_unit_utility_splitter` 로 시작하므로 점 없는 접두로 가르면 1차 묶음에 53개가 섞인다. 묶음마다 `describe` 를 두고 아래를 본다.
  - 1차: 46개, 화면별 `[30, 7, 9]`, 값 패턴 `^ux\.multi_unit_utility_splitter\.(01|02|03)\.[a-z][a-z_]*$`.
  - 이번: 53개, 화면별 `[35, 8, 10]`, 값 패턴 `^ux\.multi_unit_utility_splitter_i2\.(01|02|03)\.[a-z][a-z_]*$`.
  - 이번 묶음의 접미(`01.file_export` 따위)가 1차 접미에서 `03.prereg_offline` 을 빼고 새 Key 여덟을 더한 집합과 같다(옮겨 적다 틀린 글자를 잡는다).
  - 전체: 모든 이름이 `deriveName(value)` 와 같다(`_i2` 가 `I2` 로 나오는지 포함), 값 중복 없음, 두 묶음 합이 전체 항목 수와 같다(둘 어디에도 안 든 값 없음).
  - 기존 `deriveName` 헬퍼는 그대로 쓴다. 테스트 이름은 한국어 완결 문장으로 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | static | 래퍼가 eslint 와 `tsc --noEmit` 을 돈다(1차 인수 시험 파일도 타입 검사에 든다). 안 쓰는 export 와 `_` 접두 매개변수가 lint 에 걸리지 않는지 batch 1 끝에서 한 번, batch 2 끝에서 한 번 본다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 2 | unit | `lib/ux-keys.test.ts`: 1차 46개·이번 53개·화면별 수·값 패턴·이름 규칙(`I2` 포함)·값 중복 없음. 래퍼의 전체 게이트가 CIC-0006 명령(인수 시험·e2e 제외)을 돈다. 리포트에서 `test/acceptance/` 아래 시험이 0건인지 확인한다 | (인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0002 7절 CIC-0006 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 1차 46개·이번 53개·이름 규칙·값 중복 없음을 본다. |
| V3 | 2 | static | task V3 의 build 명령이 래퍼의 게이트에 들어 있으면 래퍼가 받는다. 아니면 워커가 task V3 명령을 직접 돌려 종료 코드를 자가검증 기록에 적는다 | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1, 2 | static | `tsc --noEmit` 이 시그니처(이름·인자·반환 타입)를 맞대고, `submitPreregistration` 의 `plan` 타입과 `PricingView` props 는 기존 호출처(`app/pricing/page.tsx`, 인수 시험 `preregister.test.ts`)가 컴파일되는 것으로 본다. 상수 값 네 개와 스텁 본문 기본값은 리뷰어가 `context/TASK-0a.md` 1절 표와 줄 대 줄로 맞댄다(남은 위험) | 새 export 의 이름·타입이 context 사본 2절(ADR-0002 6절)과 같고 함수 본문이 context 사본 「스텁 규칙」 의 기본값을 돌려준다(`parseSettlementFile` → `{ ok: false, reason: 'not_json' }`, `parsePlan` → `null` 등). `SETTLEMENT_FILE_FORMAT`·`SETTLEMENT_FILE_VERSION`·`MAX_SETTLEMENT_FILE_BYTES`·`MAX_UNIT_NAME_LENGTH` 는 ADR 값이다. |
| V5 | 2 | static | task V5 에 적힌 `git diff` 검사를 워커가 돌려 `data-ux-key` 줄 변경이 0건임을 자가검증 기록에 붙인다. `pricing/page.tsx` 의 변경이 52행 한 줄뿐인지도 같은 diff 에서 본다 | `apps/web/` 아래 `.tsx` 파일에서 `data-ux-key` 가 붙은 값이 이 task 전후로 같다(`git diff epic/multi-unit-utility-splitter-i2...HEAD -- apps/web/app apps/web/components/settlement apps/web/components/consent-banner.tsx` 에 `data-ux-key` 줄 변경이 없다). |
| V6 | 1, 2 | static | task V6 에 적힌 `git diff --name-only` 결과가 2절 영향 파일 열 개 안에만 있는지 batch 마다 대조한다. 포함 경로가 `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이면 red | `git diff --name-only epic/multi-unit-utility-splitter-i2...HEAD` 의 경로가 2절 범위 안에만 있다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

`device` 를 받은 V 는 없다. `out-of-scope` 로 뺀 V 도 없다. V5·V6 의 `static` 은 「그 검사가 실제로 있어야 한다」 조건을 task 에 적힌 `git diff` 명령으로 채운 것이다. 워커가 출력을 6절에 붙인다.

## 5. 리스크·트레이드오프

- 리스크 1: 안 쓰는 export 나 빈 함수 본문이 lint 에 걸려 V1 이 진다. 대응: 안 쓰는 매개변수는 `_` 접두(eslint 설정이 허용), 빈 본문에는 주석을 넣는다. 그래도 걸리면 규칙을 끄지 말고 PR 에 적는다(task Notes).
- 리스크 2: 전역 `JSX` 를 쓰면 React 19 타입에서 `Cannot find namespace 'JSX'` 로 tsc 가 진다. 대응: A2 의 `import type { JSX } from "react"`. 이 worktree 에 `node_modules` 가 없어 워커가 `npm ci --prefer-offline` 을 먼저 돌려야 하고, 컴파일이 안 되면 `React.JSX.Element` 로 바꾼다(둘 다 같은 타입이다).
- 리스크 3: 1차 필터를 점 없는 접두로 쓰면 1차 묶음에 이번 값 53개가 섞여 개수 시험이 어긋난다. 대응: 끝 점을 포함한 접두와 「두 묶음 합 = 전체」 시험.
- 리스크 4: Key 53개를 옮겨 적다 철자·순서를 틀린다. 대응: 값은 brief 표에서 `uxkey:` 만 떼서 복사하고, 이름은 `deriveName` 시험이 값과 대조하며, 새 Key 여덟을 포함한 접미 집합 시험이 누락·오타를 잡는다.
- 리스크 5(fan-in): 공용 심볼 수정은 `submitPreregistration`(호출처 1곳: `apps/web/test/acceptance/preregister.test.ts`, 리터럴 `"monthly"` 를 넘겨 `Plan` 과 호환), `PricingView`(호출처 1곳: `app/pricing/page.tsx`, 이 task 가 같이 고친다), `uxKeys`(import 8곳: `ux-keys.test.ts`·`e2e/support/app.ts`·`unit-row.tsx`·`settlement-form.tsx`·`limit-dialog.tsx`·`bottom-bar.tsx`·`consent-banner.tsx`·`pricing/page.tsx`). `uxKeys` 는 caller 가 5곳을 넘지만 항목을 더하기만 하고 1차 이름·값을 바꾸지 않아 호환된다(분할 불필요). graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)라 호출하지 못했다. 대신 `Grep` 으로 심볼을 직접 셌다. 대조군은 `PricingView` 를 import 하는 `app/pricing/page.tsx` 가 잡힌 것이다(0건이 아니라 알려진 호출처가 잡혔다).
- 리스크 6: `--only` 가 `ultra.config.json` 의 `partial_gate` 에 달려 있어(이 worktree 에는 그 파일이 없다) 종료 코드 2(설정 문제)가 날 수 있다. 대응: 2 가 나면 중간 확인을 건너뛰고 마지막 전체 래퍼로 확인한다. 설정 파일을 만들거나 고치지 않는다.
- 트레이드오프: `PricingView` 가 `JSX.Element | null` 이라 ADR 6절의 `JSX.Element` 보다 넓다. 호출처가 JSX 로만 쓰므로 영향이 없고 TASK-2 가 좁힌다.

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
| 1 | V1 충족 · static `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2`(eslint·tsc 통과, `GATE_VERIFY_RESULT=green checks=6`)<br>V4 시그니처 충족 · static 같은 래퍼의 `tsc --noEmit`. 상수 넷(`'hosil-utility-split/settlement'`·`1`·`65_536`·`40`)과 스텁 본문 기본값은 context 사본 1·2절과 줄 대 줄로 맞대 같음을 확인했다(기계 게이트 없음, PR 리뷰 몫은 판정 요약 그대로)<br>V6 충족 · static `git status --short`: 새 파일 다섯만 생겼고 `apps/web/test/`·`e2e/`·`.github/`·`package.json` 변경 없음 | skip: 새 export 만 더했고 호출처가 없다. 이 worktree 에 `graphify-out/graph.json` 이 없고(`graphify explain` 이 graph file not found) MCP 도 연결 실패다 | 안 돌림 — 이 batch 는 시험 파일이 없다(스텁 본문 시험은 A8·판정 요약대로 만들지 않는다) | 테스트: 미작성 — 스텁 다섯은 타입 기본값만 돌려주고 결함 종류 다섯 중 어느 판정도 새로 쓰지 않는다. 본문 판정은 TASK-0d 인수 시험이 이어받는다<br>테스트 이름: 해당 없음(시험 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 마지막 전체 래퍼 eslint·tsc 통과(1차 인수 시험 `preregister.test.ts` 의 `"monthly"` 호출도 타입 검사 통과)<br>V2 충족 · unit `apps/web/lib/ux-keys.test.ts` 10개 통과. 래퍼 vitest 게이트(CIC-0006 명령) 통과, `.ultra-test-report.json` 에 `test/acceptance` 0건, 전체 63개 통과·실패 0<br>V3 충족 · static 래퍼의 `cd apps/web && npm run build` 게이트 통과<br>V4 충족 · static `tsc --noEmit`(`submitPreregistration(_email, _plan: Plan \| null)`, `PricingView(_props: { plan: Plan \| null }): JSX.Element \| null`, `PREREGISTER_TIMEOUT_MS = 10_000`)<br>V5 충족 · static `git diff origin/epic/multi-unit-utility-splitter-i2 -- apps/web/app apps/web/components/settlement apps/web/components/consent-banner.tsx` 출력은 `pricing/page.tsx` 52행 `<PricingView />` → `<PricingView plan={null} />` 한 줄뿐, `data-ux-key` 줄 변경 0건<br>V6 충족 · static `git status --short`: 수정 다섯(`pricing/page.tsx`·`pricing-view.tsx`·`preregister.ts`·`ux-keys.ts`·`ux-keys.test.ts`)과 batch 1 새 파일 다섯뿐, `test/`·`e2e/`·`.github/`·`package.json` 없음<br>마지막 래퍼: `GATE_VERIFY_RESULT=green checks=6 sha=799b3d0 tree=054074ff1abec11a9258252a5605bb3cda6d9b58 tests=unset` | skip: 이 worktree 에 `graphify-out/graph.json` 이 없고(`graphify explain "PricingView"` 가 graph file not found) MCP 도 연결 실패다. 공용 심볼 셋(`uxKeys` 항목 추가만, `submitPreregistration` 의 `plan` 은 같은 리터럴 유니온을 `Plan` 별칭으로, `PricingView` 호출처 1곳은 이 batch 가 고침)의 호출처는 전체 `tsc --noEmit` 통과로 확인했다. 호출처 수는 5절 리스크 5의 Grep 집계를 따른다(`uxKeys` 8곳, 나머지 각 1곳) | 판별자: `ux-keys.ts` 의 `03.prereg_save_error` 값을 `03.prereg_offline` 으로 임시로 바꿈 → `--only` 래퍼 red(10개 중 2개 실패: 이름 규칙, 접미 목록). 값을 되돌린 뒤 전체 래퍼 green | 테스트: `apps/web/lib/ux-keys.test.ts` ← V2 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 결함 종류 다섯이 아니라 V2 가 직접 요구한 Key 표 옮겨 적기 대조다<br>테스트 이름: 제목 10개 대조, 걸린 것 없음(「1차 Key 는 46개다」·「1차 화면별 Key 수는 정산 입력 30개, 안내문 7개, 구독 안내 9개다」·「1차 값은 모두 ux.multi_unit_utility_splitter.화면번호.이름 꼴이다」·「이번 에픽 Key 는 53개다」·「이번 에픽 화면별 Key 수는 정산 입력 35개, 안내문 8개, 구독 안내 10개다」·「이번 에픽 값은 모두 ux.multi_unit_utility_splitter_i2.화면번호.이름 꼴이다」·「이번 에픽 Key 목록은 1차 목록에서 03.prereg_offline 을 빼고 새 Key 여덟을 더한 목록과 같다」·「상수 이름은 값을 .·_ 로 나눠 camelCase 로 이은 이름과 같다」·「같은 값을 가진 Key 가 없다」·「모든 Key 가 1차 묶음과 이번 에픽 묶음 중 하나에 든다」)<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V2 대응. 묶음별 개수·화면별 수·값 패턴·접미 목록·이름 규칙·값 중복·묶음 합은 각각 다른 오기(누락·화면 번호·철자·이름)를 잡는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 2절 파일 수가 영향 파일 10개(신규 5·수정 5)다. batch 1 은 신규 다섯, batch 2 는 수정 다섯이라 한 batch 에 파일 5개를 넘지 않는다.
- `apps/web/e2e/support/app.ts` 의 `K` 는 1차 이름을 import 한다. 이 task 가 1차 이름을 지우지 않는 까닭은 `context/TASK-0a.md` 3절이다. 순서는 TASK-0a(이번 이름 추가) → TASK-0d(QA, 인수 시험을 이번 이름으로 이동) → TASK-1·2(화면 코드 이동, TASK-2 가 1차 이름 46개 삭제)다.
- 스텁 본문이 기본값을 돌려주는 부분의 기계 검증이 비어 있는 점은 TASK-0d 의 새 인수 시험이 이번 이름 위에서 red 로 시작해 TASK-1·2 가 green 으로 바꾸는 흐름이 이어받는다.
