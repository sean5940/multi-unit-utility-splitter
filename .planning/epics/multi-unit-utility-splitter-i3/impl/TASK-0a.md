<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/tasks/TASK-0a.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0003 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 38개 더하기

## 판정 요약

- 만드는 것: ADR-0003 6절의 lib 쪽 새 export(퇴실 계산·안내문·이벤트 보조 모듈 셋, `plan.ts` 의 `PricingSource`·`parsePricingSource`·`MOVEOUT_PRICING_HREF`, `analytics.ts` 의 `moveout_` 이벤트 여덟·`pricing_view.source` 의 `'moveout'`·`onConsentChange`)를 타입 기본값만 돌려주는 스텁으로 만든다. `uxKeys` 에 이번 에픽 Key 38개를 더하고, `ux-keys.test.ts` 가 2차 묶음과 이번 묶음을 따로 세게 고친다. 화면 코드는 건드리지 않는다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 아래 둘만 확인한다. (1) V6 은 「`git diff --name-only` 가 `apps/web/lib/` 아래 일곱 파일에만 있다」 고 적었지만(task 4절 V6), 앞 에픽처럼 이 구현 문서(`.planning/epics/multi-unit-utility-splitter-i3/impl/TASK-0a.md`)를 docs 커밋으로 함께 올리므로 diff 에 `.planning/` 경로 하나가 더 든다. V6 의 코드 범위 판정에서 `.planning/` 아래 문서는 뺀다(1절 A6). (2) task V5·V6 의 비교 기준 `epic/multi-unit-utility-splitter-i3` 는 이 worktree 에서 원격 브랜치 `origin/epic/multi-unit-utility-splitter-i3` 로 읽는다(cut base 와 같다).
- 남은 위험: V4 의 「함수 본문이 스텁 규칙의 기본값을 돌려준다」 와 「상수가 ADR 값이다」 는 받을 기계 게이트가 없다. 스텁 본문 시험 파일은 V6 의 일곱 파일 범위를 깨고, 있어도 TASK-1·2 가 본문을 채우면 곧 빨개진다. 이 부분은 워커가 context 사본 1·2절과 줄 대 줄로 맞대 6절에 남기고, 본문 판정은 TASK-0d 인수 시험이 이어받는다. V5·V6 은 git diff 검사라 `gate_verify.sh` 가 돌리지 않는다. 워커가 직접 돌려 6절에 남긴다. `verify_gate_mapping.py multi-unit-utility-splitter-i3 TASK-0a` 는 `GATE_MAPPING=red`(「task 에 없는 V 번호가 있다: V1, V2, V3」)다. task 4절의 V1~V3 줄이 `V1 (static):` 꼴이라 스크립트의 V 줄 정규식(`V<번호>` 바로 뒤 `:`·`.`·`)`)이 못 읽고 V4~V6 만 task V 로 센 결과다. 매핑 쪽 결함이 아니고 task 파일은 이 단계가 고치지 않는다. 손으로 확인한 결과 4절 표가 V1~V6 여섯을 모두 덮고 게이트 칸은 `static`·`unit` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1·4.2절 Key 표(brief 208~244행 37개, 271행 1개), `context/TASK-0a.md` 뿐이다. UI 명세 표가 없는 스캐폴드라 새 화면·뷰를 띄우지 않는다. 컨테이너(라우트·모달·시트) 대안 검토는 해당 없음이다. 라우트 `app/moveout/**` 와 컴포넌트 스텁은 만들지 않는다(task 2절 non-goals, 인수 시험이 import 하지 않는다).
- A2: 안 쓰는 매개변수는 모두 `_` 접두를 붙인다(`_input`·`_date`·`_start`·`_end`·`_utility`·`_result`·`_pageUrl`·`_siteUrl`·`_now`·`_referrer`·`_search`·`_listener`·`_value`). `apps/web/eslint.config.mjs` 10~14행이 `argsIgnorePattern: "^_"` 로 이를 허용한다. eslint 규칙을 끄지 않는다. 빈 본문(`markMoveoutReferral`, `onConsentChange` 가 돌려주는 해제 함수)에는 「스텁: TASK-N 이 채운다」 주석을 넣는다.
- A3: 스텁은 아직 쓰지 않는 값을 import 하지 않는다. `moveout.ts` 주석의 `MAX_UNIT_NAME_LENGTH` 는 `apps/web/lib/settlement-file.ts` 7행(`= 40`)에 있지만 스텁이 쓰지 않으므로 주석으로만 가리킨다(import 하면 안 쓰는 import 로 lint 에 걸린다). `moveout-notice.ts` 도 `formatWon`(`apps/web/lib/format.ts` 3행)을 아직 import 하지 않는다.
- A4: `analytics.ts` 에는 `Consent`(3행 `"granted" | "denied"`)가 이미 있고, `Utility`·`Method` 는 1행에서 `./split` 의 타입으로 가져온다. 새 항목의 `MoveoutBasis`·`MoveoutUtilityChoice`·`DayRule` 은 `import type { DayRule, MoveoutBasis, MoveoutUtilityChoice } from "./moveout"` 로 가져온다. `moveout.ts` 는 아무것도 import 하지 않아 순환이 생기지 않지만 타입만 쓰므로 `import type` 으로 둔다.
- A5: 기존 export(`Plan`·`parsePlan`·`pricingHref`, `getConsent`·`setConsent`·`subscribeConsent`·`loadGtag`·`track`·`maybeTrackCycleReturn`)의 본문과 시그니처는 그대로 둔다. `analytics.ts` 에서 바뀌는 기존 줄은 13행 `pricing_view` 의 `source` 합집합에 `"moveout"` 하나를 더하는 것뿐이다. 합집합을 넓히기만 해서 기존 호출(`settlement-form.tsx` 227행 `source: "dialog"`, `pricing-view.tsx` 17행 `source: "page"`)은 그대로 컴파일된다.
- A6: V6 판정은 `apps/web/` 아래 경로만 본다. 이 구현 문서는 별도 docs 커밋으로 같은 브랜치에 오르므로 `git diff --name-only` 에 `.planning/epics/multi-unit-utility-splitter-i3/impl/TASK-0a.md` 가 든다. 이 경로는 코드 범위가 아니라 V6 판정에서 뺀다(판정 요약 (1)).
- A7: Key 38개는 brief 표 순서대로 적는다. 값은 `uxkey:` 를 뗀 문자열, 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(`ux-keys.test.ts` 9~16행 `deriveName`). `i3` 는 `I3`, `01` 은 그대로, `fixed30` 은 `Fixed30` 이 된다. 예: `ux.multi_unit_utility_splitter_i3.01.dayrule_fixed30` → `multiUnitUtilitySplitterI301DayruleFixed30`, `ux.multi_unit_utility_splitter_i3.02.moveout_link` → `multiUnitUtilitySplitterI302MoveoutLink`. 2차 53개는 이름·값·순서를 그대로 둔다.
- A8: 시험 파일은 기존 `apps/web/lib/ux-keys.test.ts` 하나만 고친다. 스텁 본문 시험은 만들지 않는다(판정 요약 남은 위험).

## 2. 영향 파일

모든 경로는 이 worktree 에서 실재를 확인했다(수정 대상은 Read, 신규 대상은 부모 디렉토리 `apps/web/lib/` 실재와 `apps/web/lib/moveout*` 파일이 아직 없음을 Glob 으로 확인).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/moveout.ts` | 신규 | 타입(`MoveoutUtility`·`MoveoutUtilityChoice`·`MoveoutBasis`·`DayRule`·`MeterInput`·`MoveoutInput`·`MeterShare`·`DaysShare`·`UtilityShare`·`MoveoutResult`·`MoveoutError`·`MoveoutOutcome`), 상수 `FIXED_BASIS_DAYS = 30`, 함수 여섯 스텁(`emptyMoveoutInput`·`calcMoveout`·`daysInMonth`·`occupiedDays`·`firstDayOfMonth`·`utilityUnit`) | read |
| `apps/web/lib/moveout-notice.ts` | 신규 | 상수 `MOVEOUT_REFERENCE_NOTE`·`MOVEOUT_PATH`, `buildMoveoutNotice` → `""`, `moveoutPageUrl` → `null`. `MoveoutResult` 는 `./moveout` 에서 `import type` | read |
| `apps/web/lib/moveout-analytics.ts` | 신규 | 상수 `MOVEOUT_REFERRAL_KEY`·`MOVEOUT_REFERRAL_TTL_MS`, `markMoveoutReferral` 빈 본문, `consumeMoveoutReferral`·`isOrganicSearchLanding` → `false`, `moveoutParams` → `{ basis: "meter", utility: "electric" }` | read |
| `apps/web/lib/plan.ts` | 수정 | 끝에 `PricingSource`·`parsePricingSource`(→ `null`)·`MOVEOUT_PRICING_HREF` 를 더한다. 기존 10행은 그대로 | read |
| `apps/web/lib/analytics.ts` | 수정 | `AnalyticsEvent` 에 `moveout_` 항목 여덟, 13행 `pricing_view.source` 에 `"moveout"`, `onConsentChange` 스텁. 기존 함수 본문은 그대로 | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 이번 에픽 Key 38개를 2차 블록 아래에 더하고 1행 설명 주석을 「2차 53개 + 이번 에픽 38개」로 고친다 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 2차 묶음(53)과 이번 묶음(38)을 따로 세고 전체 91개·이름 규칙·값 중복·묶음 합을 본다. 지금 「값은 모두 이번 에픽 앞머리로 시작한다」(42~46행)는 이번 Key 가 들어오면 거짓이 되어 묶음 합 시험으로 바꾼다 | read |

**손대지 말 것**
- `apps/web/app/**`·`apps/web/components/**`: 화면 코드와 `data-ux-key` 값(V5). `pricing-view.tsx` 의 `pricing_view`(source=page) 전송, `settlement-form.tsx` 의 `pricing_view`(source=dialog) 전송도 그대로다.
- `lib/plan.ts` 의 `parsePlan`·`pricingHref`, `lib/analytics.ts` 의 `track`·`setConsent`·`subscribeConsent`·`consentListeners`: 2차 TC 가 green 이다. `onConsentChange` 스텁은 `consentListeners` 에 등록하지 않는다(실제 연결은 TASK-1·2).
- `uxKeys` 2차 53개의 이름·값.
- `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`·`ultra.config.json`·`vitest.config.ts`: QA·인프라 소유이거나 범위 밖이다(V6).
- `lib/settlement-file.ts`·`lib/format.ts`·`lib/split.ts`: 가리키거나 타입만 가져올 뿐 열지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0003 6절 lib 시그니처를 타입 기본값 스텁으로 더한다 | `apps/web/lib/moveout.ts`, `apps/web/lib/moveout-notice.ts`, `apps/web/lib/moveout-analytics.ts`, `apps/web/lib/plan.ts`, `apps/web/lib/analytics.ts` | 이 batch 는 시험 파일이 없어 `--only` 대상이 없다. 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` 를 돌려 eslint·tsc·vitest·build 를 받는다 |
| 2 | 이번 에픽 UX Key 38개와 두 묶음 시험을 더한다 | `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | 중간: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3 --only apps/web/lib/ux-keys.test.ts`. 마지막 한 번은 `--only` 없이 같은 래퍼. 새 시험 파일은 없고 기존 `ux-keys.test.ts` 를 고친다 |

batch 1 커밋 메시지 안: `feat: 퇴실 계산 lib 시그니처를 타입 기본값 스텁으로 더한다`
batch 2 커밋 메시지 안: `feat: 이번 에픽 UX Key 38개를 더하고 두 묶음으로 센다`

게이트 규칙: 게이트·시험은 위 래퍼로만 돌린다. `~` 는 절대 경로로 풀지 않는다. vitest·eslint·tsc 를 직접 부르지 않는다. 래퍼 설정(메인 체크아웃 `ultra.config.json`)의 `gates` 가 `npm ci --prefer-offline` → `eslint .` → `tsc --noEmit` → task V2 와 같은 vitest 명령 → `npm run build` 순서이고, `partial_gate` 가 `apps/web/**/*.test.ts` 를 받는다. 이 worktree 에는 `apps/web/node_modules` 가 없어 첫 게이트가 설치한다. V5·V6 의 `git diff` 검사는 래퍼에 없어 워커가 직접 돌려 6절에 남긴다.

분할 근거: 파일 7개라 5개 상한 때문에 둘로 나눈다. `analytics.ts` 가 `./moveout` 의 타입을 가져오므로 `moveout.ts` 와 같은 batch 에 둔다. Key 와 그 시험은 한 책임이라 batch 2 로 묶는다. batch 1 은 대략 170줄, batch 2 는 대략 140줄로 200줄 상한 안이다.

### Batch 1 작성 요령

이름·타입·주석의 정본은 `context/TASK-0a.md` 2절이다. ADR 의 한 줄 인터페이스(`{ a; b }`)는 prettier 가 펼쳐도 된다.

- `moveout.ts`: 2절 순서대로 타입·상수·함수를 쓴다. `MoveoutInput.unitName` 주석은 「40자 이하(`MAX_UNIT_NAME_LENGTH`, `lib/settlement-file.ts`). 빈 문자열 허용」 으로 둔다. 함수마다 반환 타입을 적어 리터럴이 합집합에 맞게 한다.
  - `emptyMoveoutInput(): MoveoutInput` 은 부를 때마다 새 객체를 돌려준다: `unitName: ""`, `moveoutDate: ""`, `utility: "electric"`, `basis: "meter"`, `startDate: ""`, `dayRule: "actual"`, `meter.electric`·`meter.water` 는 `{ billTotal: null, billUsage: null, prev: null, moveout: null }`, `monthShare: { electric: null, water: null }`.
  - `calcMoveout(_input)` → `{ ok: false, reason: "invalid", errors: [] }`(`incomplete` 가 아닌 까닭은 task N절). `daysInMonth(_date)`·`occupiedDays(_start, _end)` → `0`, `firstDayOfMonth(_date)`·`utilityUnit(_utility)` → `""`.
- `moveout-notice.ts`: `MOVEOUT_REFERENCE_NOTE = "사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다."`, `MOVEOUT_PATH = "/moveout"`. `buildMoveoutNotice(_result: MoveoutResult, _pageUrl: string): string` → `""`, `moveoutPageUrl(_siteUrl: string | undefined): string | null` → `null`.
- `moveout-analytics.ts`: `MOVEOUT_REFERRAL_KEY = "muus.moveout_ref.v1"`, `MOVEOUT_REFERRAL_TTL_MS = 1_800_000`. `markMoveoutReferral(_now?: Date): void` 빈 본문, `consumeMoveoutReferral(_now?: Date): boolean` → `false`, `isOrganicSearchLanding(_referrer: string, _search: string): boolean` → `false`, `moveoutParams(_input: MoveoutInput): { basis: MoveoutBasis; utility: MoveoutUtilityChoice; day_rule?: DayRule }` → `{ basis: "meter", utility: "electric" }`. 타입은 `./moveout` 에서 `import type`. `sessionStorage` 를 만지지 않는다.
- `plan.ts`: 기존 10행 아래에 `export type PricingSource = "moveout"`, `export function parsePricingSource(_value: string | null): PricingSource | null` → `null`, `export const MOVEOUT_PRICING_HREF = "/pricing?source=moveout"`.
- `analytics.ts`: 2행 아래 `import type { DayRule, MoveoutBasis, MoveoutUtilityChoice } from "./moveout"`. 13행을 `source: "dialog" | "page" | "moveout"` 로 넓히고, 19행 `cycle_return` 뒤에 context 2절 122~130행의 여덟 항목을 같은 꼴로 잇는다(`moveout_main_calc_start` 의 params 는 기존 `Utility`·`Method`). `onConsentChange(_listener: (consent: Consent) => void): () => void` 는 `subscribeConsent` 아래에 두고 listener 를 부르지도 등록하지도 않은 채 빈 해제 함수를 돌려준다. 함수 위 주석에 ADR 동작(「setConsent 가 부를 때마다 listener 를 부른다. 돌려준 함수로 해제한다」)과 「스텁: TASK-N 이 채운다」 를 함께 적는다.

### Batch 2 작성 요령

- `ux-keys.ts`: 1행 주석을 「화면 요소를 가리키는 UX Key. 2차 에픽 53개와 이번 에픽 38개를 둔다.」 로 고친다. 115행(`multiUnitUtilitySplitterI203PreregDone`) 뒤에 빈 줄을 두고 `// UX-i3-01 퇴실 일할 계산 (37)` 블록과 `// UX-i3-02 정산 입력 퇴실 링크 (1)` 블록을 brief 표 순서대로 쓴다. 2차와 같은 두 줄 꼴(이름 줄, 값 줄)이고 `as const satisfies { readonly [id: string]: string }` 는 그대로 둔다.
- `ux-keys.test.ts`: 지금 구조(`entries`·`I2_PREFIX`·`deriveName`·`countOf`)를 살리고 최소로 바꾼다.
  - `I3_PREFIX = "ux.multi_unit_utility_splitter_i3."` 를 더하고 `i2Entries`·`i3Entries` 를 끝 점까지 포함한 앞머리로 거른다.
  - 2차 묶음: 53개, 화면별 `[35, 8, 10]`, 값 패턴(지금 36~37행 그대로), 새 Key 여덟과 `03.prereg_offline` 없음(지금 48~63행, 대상만 `i2Entries` 로).
  - 이번 묶음: 38개, 화면별 `[37, 1]`, 값 패턴 `^ux\.multi_unit_utility_splitter_i3\.(01|02)\.[a-z][a-z0-9_]*$`. 2차 패턴 `[a-z][a-z_]*` 를 그대로 쓰면 `dayrule_fixed30` 의 숫자에서 걸린다. 접미 목록(`01.main_link` … `02.moveout_link`)이 context 3절 38개 목록과 같다는 시험을 하나 둬 값 철자를 잡는다.
  - 전체: 91개, 모든 이름 = `deriveName(value)`(예시 단언에 `multiUnitUtilitySplitterI301MainLink`·`multiUnitUtilitySplitterI302MoveoutLink` 를 더한다), 값 중복 없음, `i2Entries.length + i3Entries.length === entries.length`(두 묶음 어디에도 안 든 값 없음). 42~46행 「값은 모두 이번 에픽 앞머리로 시작한다」 는 이 묶음 합 시험이 대신한다.
  - 테스트 이름은 한국어 완결 문장으로 쓴다. 묶음마다 `describe` 를 나눠도 된다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | static | 래퍼 gates 의 `npm ci --prefer-offline`·`npx eslint .`·`npx tsc --noEmit` 가 task V1 과 같은 명령이다. 안 쓰는 export·`_` 접두 매개변수·`import type` 이 lint·타입 검사를 통과하는지 batch 1 끝, batch 2 끝에 한 번씩 본다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(인수 시험 파일도 타입 검사에 든다). |
| V2 | 2 | unit | `apps/web/lib/ux-keys.test.ts`: 전체 91개, 2차 53개(`[35, 8, 10]`), 이번 38개(`[37, 1]`), 값 패턴, 이번 접미 목록, 이름 규칙(`I3`·`Fixed30` 포함), 값 중복 없음, 묶음 합 = 전체. 래퍼 gates 의 vitest 명령이 task V2 의 CIC-0010 명령과 같은 문자열이다. 리포트 `apps/web/.ultra-test-report.json` 에 `test/acceptance/`·`e2e/` 경로 시험이 0건인지 본다 | (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0003 7절 CIC-0010 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 91개, 2차 53개(01 35·02 8·03 10), 이번 38개(01 37·02 1), 이름 규칙, 값 중복 없음을 본다. |
| V3 | 1, 2 | static | 래퍼 gates 의 `cd apps/web && npm run build` 가 받는다 | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1 | static | `tsc --noEmit` 이 새 export 의 시그니처(이름·인자·반환 타입)와 반환 리터럴이 선언 타입에 맞는지 본다. 이름·타입이 context 2절과 같은지, 본문 기본값이 1절 표와 같은지, 상수 여섯 값(`30`·`"사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다."`·`"/moveout"`·`"muus.moveout_ref.v1"`·`1_800_000`·`"/pricing?source=moveout"`)이 ADR 값인지는 워커가 줄 대 줄로 맞대 6절에 남긴다(판정 요약 남은 위험) | 새 export 의 이름·타입이 context 사본 2절(ADR-0003 6절)과 같고 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`calcMoveout` → `{ ok: false, reason: 'invalid', errors: [] }`, `buildMoveoutNotice` → `''`, `parsePricingSource` → `null` 등). 상수 다섯과 `MOVEOUT_PRICING_HREF` 는 ADR 값이다. |
| V5 | 2 | static | 워커가 `git diff origin/epic/multi-unit-utility-splitter-i3...HEAD -- apps/web/app apps/web/components` 를 돌려 출력이 비었음을 6절에 붙인다 | `git diff epic/multi-unit-utility-splitter-i3...HEAD -- apps/web/app apps/web/components` 가 비어 있다(화면 코드와 `data-ux-key` 를 바꾸지 않는다). |
| V6 | 1, 2 | static | 워커가 batch 마다 `git diff --name-only origin/epic/multi-unit-utility-splitter-i3...HEAD` 와 `git status --short` 를 돌려 `apps/web/` 아래 경로가 2절 일곱 파일뿐인지 본다. `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 보이면 red. `.planning/` 아래 이 구현 문서는 판정에서 뺀다(A6) | `git diff --name-only epic/multi-unit-utility-splitter-i3...HEAD` 의 경로가 2절 범위 안(`apps/web/lib/` 아래 일곱 파일)에만 있다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

`device` 를 받은 V 는 없다. `out-of-scope` 로 뺀 V 도 없다. V5·V6 의 `static` 은 「그 검사가 실제로 있어야 한다」 조건을 task 에 적힌 `git diff` 명령으로 채운 것이다.

## 5. 리스크·트레이드오프

- 리스크 1: 안 쓰는 매개변수나 빈 함수 본문이 lint 에 걸려 V1 이 진다. 대응: `_` 접두(A2), 빈 본문에 주석. 그래도 걸리면 규칙을 끄지 말고 6절과 PR 에 적는다.
- 리스크 2: 이번 묶음 값 패턴을 2차 패턴(`[a-z][a-z_]*`)으로 복사하면 `dayrule_fixed30` 에서 V2 가 거짓 red 가 난다. 대응: 이번 패턴은 `[a-z][a-z0-9_]*`(batch 2 요령).
- 리스크 3: Key 38개를 옮겨 적다 철자를 틀린다. `deriveName` 시험은 이름과 값이 서로 맞는지만 보므로 값 자체의 오타는 못 잡는다. 대응: 값은 brief 표에서 `uxkey:` 만 떼서 복사하고, 이번 접미 목록 시험이 context 3절 목록과 맞댄다.
- 리스크 4: `pricing_view.source` 를 넓히면서 기존 줄을 잘못 건드려 2차 이벤트 전송이 바뀐다. 대응: 타입 줄 한 곳만 고치고 `track` 호출부(`components/`)는 열지 않는다(V5 가 함께 막는다).
- 리스크 5(fan-in): 공용 심볼 수정은 셋이다. `uxKeys` 는 import 16곳(`e2e/support/app.ts`, `app/pricing/page.tsx`, `components/consent-banner.tsx`·`notice-card.tsx`·`notice-card.test.ts`·`settlement-file-bar.tsx`·`settlement-file-bar.test.ts`, `components/settlement/bottom-bar.tsx`·`unit-row.tsx`·`limit-dialog.tsx`·`settlement-form.tsx`, `components/notice/notice-view.tsx`, `components/pricing/prereg-form.tsx`·`prereg-form.test.ts`·`plan-list.tsx`, `lib/ux-keys.test.ts`). `analytics.ts` 는 import 7곳(`consent-banner.tsx`·`pricing-view.tsx`·`lib/notice.ts`·`limit-dialog.tsx`·`settlement-form.tsx`·`prereg-form.tsx`·`lib/analytics.test.ts`). `plan.ts` 는 import 5곳(`pricing-view.tsx`·`test/acceptance/i2-pricing.test.ts`·`prereg-form.tsx`·`lib/preregister.ts`·`plan-list.tsx`). 셋 다 caller 가 5곳 이상이지만 항목·export 를 더하고 합집합을 넓힐 뿐 기존 이름·값·본문을 바꾸지 않아 호환된다. batch 를 더 나누지 않는다. 호환 여부는 V1 의 전체 `tsc --noEmit` 이 받는다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 `.planning/graphify-out/graph.json` 도 이 worktree 에 없다. 대신 `Grep` 으로 import 줄 끝(`ux-keys"`·`/analytics"`·`/plan"`)을 셌다. 여러 줄 import 도 끝 줄로 잡힌다. 대조군: 알려진 호출 `settlement-form.tsx` 227행 `track({ name: "pricing_view", ... })` 의 파일이 `/analytics"` 집계에 잡혔다.
- 리스크 6: `--only` 는 `partial_gate` 에 달려 있다. 메인 체크아웃 `ultra.config.json` 에 `apps/web/**/*.test.ts` 를 받는 `partial_gate` 가 있어 쓸 수 있다. 래퍼가 설정을 못 찾아 종료 코드 2 가 나면 중간 확인을 건너뛰고 마지막 전체 래퍼로 확인한다. 설정 파일을 만들거나 고치지 않는다.
- 트레이드오프: 스텁 본문을 시험하지 않는다. V6 범위와 곧 바뀔 본문 때문이며, TASK-0d 인수 시험이 이 스텁 위에서 red 로 시작해 TASK-1·2 가 green 으로 바꾸는 흐름이 본문 판정을 이어받는다.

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
| 1 | V1 충족(batch 1 몫) · static 래퍼 gates 의 `npm ci`·`eslint .`·`tsc --noEmit` ok<br>V3 충족(batch 1 몫) · static 래퍼 gates 의 `npm run build` ok<br>V4 충족 · static `tsc --noEmit` ok + context 사본 1·2절과 줄 대 줄 대조: 새 export 이름·인자·반환 타입 일치, 본문 기본값 일치(`calcMoveout` → `{ ok: false, reason: "invalid", errors: [] }`, `buildMoveoutNotice` → `""`, `moveoutPageUrl` → `null`, `parsePricingSource` → `null`, `daysInMonth`·`occupiedDays` → `0`, `firstDayOfMonth`·`utilityUnit` → `""`, `consumeMoveoutReferral`·`isOrganicSearchLanding` → `false`, `moveoutParams` → `{ basis: "meter", utility: "electric" }`, `emptyMoveoutInput` 빈 입력, `onConsentChange` 해제 함수만 돌려줌), 상수 여섯 일치(`30`·`"사설 계량기 눈금이나 거주 일수로 나눈 참고 금액입니다."`·`"/moveout"`·`"muus.moveout_ref.v1"`·`1_800_000`·`"/pricing?source=moveout"`)<br>V6 batch 1 몫 충족 · static `git status --short` 의 `apps/web/` 경로가 `lib/analytics.ts`·`lib/plan.ts`·`lib/moveout.ts`·`lib/moveout-notice.ts`·`lib/moveout-analytics.ts` 다섯뿐(`.planning/` 문서는 A6 로 제외), `git diff origin/epic/multi-unit-utility-splitter-i3...HEAD --name-only` 는 커밋 전이라 빈 출력. 커밋 뒤 메인이 다시 본다<br>V2·V5 는 batch 2 몫(V5 는 `git diff ... -- apps/web/app apps/web/components` 가 지금도 0줄)<br>래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=6 sha=cb77122 tree=f8d17ecb772e39ad703f23c619d86e57f6791953 tests=unset` | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`), 대신 계획 5절 리스크 5 의 import 줄 집계로 대체(`analytics.ts` import 7곳, `plan.ts` 5곳). 기존 이름·본문·시그니처는 안 바꾸고 `pricing_view.source` 합집합만 넓혀 호환, 전체 `tsc --noEmit` green | 미실행 — 이 batch 는 판정 로직이 없는 스텁이고 시험 파일이 없어 되돌려 볼 새 시험이 없다 | 테스트: 미작성 — 본문이 타입 기본값만 돌려주는 스텁이라 새 판정(경계값·단위 변환·판정 순서·null 빈값·화면 동작)이 없고, 시험 파일은 V6 의 일곱 파일 범위 밖이다. 본문 판정은 TASK-0d 인수 시험이 받는다<br>테스트 이름: 제목 0개 대조, 작성한 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 gates 의 `npm ci`·`eslint .`·`tsc --noEmit` ok(전체 래퍼)<br>V2 충족 · unit `apps/web/lib/ux-keys.test.ts` 12개 green(전체 91·2차 53 `[35, 8, 10]`·이번 38 `[37, 1]`·값 패턴·이번 접미 목록·이름 규칙·값 중복 없음·묶음 합), 래퍼 gates 의 vitest 명령 green(리포트 103개 전부 통과, 실패 0), `apps/web/.ultra-test-report.json` 에 `test/acceptance`·`e2e` 경로 0건(Grep)<br>V3 충족 · static 래퍼 gates 의 `npm run build` ok<br>V5 충족 · static `git diff origin/epic/multi-unit-utility-splitter-i3 -- apps/web/app apps/web/components` 출력이 비었다<br>V6 충족 · static `git diff --name-only origin/epic/multi-unit-utility-splitter-i3...HEAD` 는 batch 1 커밋의 다섯 파일(`lib/analytics.ts`·`lib/moveout-analytics.ts`·`lib/moveout-notice.ts`·`lib/moveout.ts`·`lib/plan.ts`)뿐이고, `git status --short` 의 이번 batch 몫은 `lib/ux-keys.ts`·`lib/ux-keys.test.ts` 둘이다. 합치면 `apps/web/` 아래 2절 일곱 파일이다. `apps/web/test/`·`e2e/`·`.github/`·`package.json` 은 없다. 점 둘 diff(`origin/epic/...` 바로 비교)에는 `.github/workflows/ci.yml` 과 `impl/TASK-0c.md` 가 뜨는데, 원격 에픽 브랜치가 우리 분기점보다 앞서 간 것이라 우리 변경이 아니다<br>V4 는 batch 1 에서 충족<br>래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=6 sha=ba45319 tree=1665f9acdc9b5dec80fa682e60f2be5b21f478b2 tests=unset` | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 `.planning/graphify-out/graph.json` 도 없음. 대신 계획 5절 리스크 5 의 import 줄 집계로 대체(`uxKeys` import 16곳). 기존 53개 이름·값·순서는 안 바꾸고 38개만 더해 호환, 전체 `tsc --noEmit` green | 판별자: `ux-keys.ts` 의 `01.dayrule_fixed30` 값을 `01.dayrule_fixed3o` 로 임시 변경 → `--only` 래퍼 `GATE_PARTIAL_RESULT=red`(실패 2개: 이번 접미 목록 시험, 이름 규칙 시험). 원래 값으로 되돌린 뒤 전체 래퍼 green | 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 12개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. V2 가 요구하는 레지스트리 정합(개수·화면별 수·값 패턴·이름 규칙·중복·묶음 합·접미 목록) 확인이라 결함 종류 다섯 밖이다. 기존 시험을 묶음별로 나눠 38개 Key 몫을 더했다<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 기존 「값은 모두 이번 에픽 앞머리로 시작한다」 1개 삭제 — 이번 Key 가 들어오면 거짓이 되고 「묶음 합 = 전체」 시험이 대신한다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 영향 파일은 7개(신규 3·수정 4)다. batch 1 이 5개, batch 2 가 2개라 한 batch 가 파일 5개를 넘지 않는다.
- Key 수: ADR-0003 2절과 6절 주석은 「37개」 라 적었지만 레지스트리(brief 4.1·4.2절 표)는 38개다. 정본인 레지스트리대로 38개를 더한다(task N절, context 3절).
- 이 task 는 화면을 바꾸지 않는 스캐폴드라 일반 PR 로 간다.
