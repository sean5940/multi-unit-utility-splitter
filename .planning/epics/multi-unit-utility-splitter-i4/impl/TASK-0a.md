<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/tasks/TASK-0a.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0004 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 8개 더하기

## 판정 요약

- 만드는 것: ADR-0004 6절의 lib 쪽 새 export(달 구간 타입 넷, `isIsoDate`·`prevMonthStart`·`monthSegments`·`moveoutSpan`, `FIXED30_CAP_NOTE`·`segmentBasisLabel`, `MOVEOUT_CALC_MARK_KEY`·`markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams`, `isSettlementMonthMissing`, 새 이벤트 타입 셋)를 타입 기본값 스텁으로 더한다. `DaysShare`·`MoveoutResult`·`MoveoutError`·`calcMoveout` 둘째 인자·`moveout_calc_complete` params 를 ADR 꼴로 넓히되 계산은 3차 그대로다. `uxKeys` 에 이번 에픽 Key 8개를 더하고 `ux-keys.test.ts` 가 세 묶음(53·38·8)과 전체 99개를 세게 고친다. 화면 동작은 바뀌지 않는다.
- 지금 판정할 것: 사람이 정할 결정은 없고, 아래 셋을 확인한다.
  1. `lib/moveout.test.ts` 135행이 `shares[0]` 을 `toEqual` 로 통째 비교한다. 새 칸(`span`·`segments`·`capped`)이 shares 에 붙으면 이 단언만 red 가 된다. task 2절은 「컴파일만 맞춘다」, ADR-0004 6절 마지막 인용은 「통째 비교 3차 시험은 시험 작성 task 가 고친다」 고 적었지만, task V2 는 이 파일이 green 이어야 한다고 적었다. 셋을 함께 만족하려고 이 한 단언의 matcher 만 `toEqual` → `toMatchObject` 로 바꾸고 기대 객체의 값은 그대로 둔다. 같은 파일의 다른 `toEqual`(61·197·201·224행 이하)은 새 칸이 없는 `MeterShare`·오류·`incomplete` 비교라 그대로 둔다(1절 A8).
  2. task V5·V6 의 `git diff` 에는 이 구현 문서(`.planning/epics/multi-unit-utility-splitter-i4/impl/TASK-0a.md`)가 docs 커밋으로 함께 든다. V6 의 경로 판정에서 `.planning/` 아래 문서는 뺀다(A6).
  3. task V5·V6 의 비교 기준 `epic/multi-unit-utility-splitter-i4` 는 이 worktree 에서 원격 브랜치 `origin/epic/multi-unit-utility-splitter-i4` 로 읽는다(래퍼 `--base` 와 같다).
- 남은 위험: V4 의 「새 함수 본문이 스텁 규칙의 기본값을 돌려준다」 와 「상수가 ADR 값이다」 는 받을 기계 게이트가 없다. 스텁 본문 시험은 곧 TASK-1·2 가 본문을 채우면 빨개져 지우게 될 시험이고 결함 종류 다섯에 들지 않아 쓰지 않는다. 워커가 context 사본 1·2절과 줄 대 줄로 맞대 6절에 남기고, 본문 판정은 TASK-0d 인수 시험이 이어받는다. V5·V6 은 git diff 검사라 `gate_verify.sh` 가 돌리지 않는다. 워커가 직접 돌려 6절에 남긴다. 인수 시험 `apps/web/test/acceptance/i3-moveout.test.ts` 는 `toMatchObject` 라 새 칸에 영향이 없다(Read 로 확인). `verify_gate_mapping.py multi-unit-utility-splitter-i4 TASK-0a` 는 `GATE_MAPPING=red`(「task 에 없는 V 번호가 있다: V1, V2, V3」)다. task 4절의 V1~V3 줄이 `V1 (static):` 꼴이라 스크립트의 V 줄 정규식이 못 읽고 V4~V6 만 task V 로 센 결과이고 task 파일은 이 단계가 고치지 않는다. 같은 스크립트가 V5 에 「화면 동작 V 에 unit·widget 이 없다」 경고를 내지만 V5 는 `git diff` 경로 검사라 화면 동작이 아니다. 손으로 확인한 결과 4절 표가 V1~V6 여섯을 모두 덮고 게이트 칸은 `static`·`unit` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1·4.2절 Key 표, `context/TASK-0a.md` 뿐이다. UI 명세 표가 없는 스캐폴드라 새 화면·뷰를 띄우지 않는다. 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. `moveout-notice-panel.tsx`·`settlement-file-bar.tsx`·`pricing-view.tsx`·`app/**` 의 prop 과 동작은 만들지도 고치지도 않는다(task 2절 non-goals, TASK-1·2).
- A2: 3차와 달리 `lib/moveout*.ts` 는 이미 실제 본문이 있다. 새 export 만 스텁이고 기존 함수의 본문은 아래 둘만 바꾼다. `calcMoveout` 의 시그니처(둘째 인자)와 ok 결과에 새 칸을 채우는 줄. 나머지(`parseDate`·`daysInMonth`·`occupiedDays`·`firstDayOfMonth`·`utilityUnit`·`fillStartDate`·`parseCount`·`isDateOutOfRange`·눈금 계산)는 그대로다.
- A3: 안 쓰는 매개변수는 `_` 접두를 붙인다(`_value`·`_date`·`_start`·`_end`·`_result`·`_segment`·`_now`·`_input`·`_opts`). `apps/web/eslint.config.mjs` 10~14행이 `argsIgnorePattern: "^_"` 로 허용한다(Read 확인). eslint 규칙을 끄지 않는다. 빈 본문(`markMoveoutCalc`)에는 「스텁: TASK-N 이 채운다」 주석을 넣는다.
- A4: `calcMoveout(input, _opts?)` 는 `opts` 를 받기만 한다. `date_out_of_range` 는 `MoveoutError` 합집합에 남기고 `isDateOutOfRange` 도 그대로 둔다(task N절, TASK-1 이 뺀다). 합집합에 `date_format`·`moveout_before_start`·`start_too_early` 를 더하는 것은 타입뿐이고 `calcMoveout` 이 그 값을 만들지 않는다.
- A5: 새 칸의 값. ok 결과 `span: "one_month"`·`capped: false`, 거주 일수 몫 `span: "one_month"`·`segments: []`·`capped: false`. 눈금 몫(`MeterShare`)과 `UtilityShare` 합집합은 그대로다. `DaysShare.basisDays` 는 타입만 `number | null` 이고 값은 3차 그대로 숫자다.
- A6: V6 판정은 `apps/web/` 아래 경로만 본다. 이 구현 문서는 별도 docs 커밋으로 같은 브랜치에 오르므로 `git diff --name-only` 에 `.planning/epics/multi-unit-utility-splitter-i4/impl/TASK-0a.md` 가 든다. 이 경로는 코드 범위가 아니라 V6 판정에서 뺀다.
- A7: `lib/analytics.ts` 는 이미 `import type { DayRule, MoveoutBasis, MoveoutUtilityChoice } from "./moveout"`(1행)가 있다. 여기에 `MoveoutSpan` 만 더한다(`import type` 유지). `moveout.ts` 는 아무것도 import 하지 않아 순환이 없다.
- A8: 시험 파일은 두 개만 고친다. `lib/ux-keys.test.ts`(세 묶음) 와 `lib/moveout.test.ts` 135행 matcher 한 곳(판정 요약 1). 다른 `lib/*.test.ts` 는 건드리지 않는다. `moveout-notice.test.ts`(`resultOf` 가 `calcMoveout` 결과를 쓴다)·`moveout-analytics.test.ts`(`moveoutParams` 는 그대로)·`analytics.test.ts`(moveout 이벤트 언급 0건, Grep 확인)는 타입이 넓어져도 컴파일되고 기대값이 같다.
- A9: `MoveoutCalculator` 의 `MoveoutResultRows`(423·424행)가 `${share.basisDays}` 를 문자열 안에 쓴다. `number | null` 이 되어도 템플릿 문자열이라 컴파일되고 3차 값은 숫자라 화면 글이 같다. 이 두 줄은 고치지 않는다.
- A10: Key 8개는 brief 4.1·4.2절 순서대로 적는다(01 7개, 02 1개). 값은 `uxkey:` 를 뗀 문자열이고 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(`ux-keys.test.ts` 12~20행 `deriveName`). `i4` 는 `I4`, `01` 은 그대로다. 1~3차 91개(`multiUnitUtilitySplitterI301DateError` 포함)는 이름·값·순서를 그대로 둔다.

## 2. 영향 파일

모든 경로는 이 worktree 에서 Read 로 실재를 확인했다. 신규 파일은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/moveout.ts` | 수정 | 타입 `MoveoutSpan`·`MoveoutDateField`·`DateTouch`·`DaySegment` 신설. `DaysShare` 에 `span`·`segments`·`capped` 를 더하고 `basisDays` 를 `number \| null` 로. `MoveoutResult` 에 `span`·`capped`. `MoveoutError` 에 세 종류. `calcMoveout(input, _opts?)` 와 새 칸 채움. 스텁 `isIsoDate`→`false`, `prevMonthStart`→`""`, `monthSegments`→`[]`, `moveoutSpan`→`"one_month"` | read |
| `apps/web/lib/moveout.test.ts` | 수정 | 135행 `shares[0]` 단언의 matcher 를 `toEqual` → `toMatchObject` 로(기대 객체 값 그대로). 새 칸이 붙어도 3차 단언이 green 이어야 한다 | read |
| `apps/web/lib/moveout-notice.ts` | 수정 | `FIXED30_CAP_NOTE` 상수와 `segmentBasisLabel(_segment: DaySegment)` → `""` 스텁. `DaySegment` 는 기존 `./moveout` import 블록에 `type` 으로 더한다. `buildMoveoutNotice` 는 그대로 | read |
| `apps/web/lib/moveout-analytics.ts` | 수정 | `MOVEOUT_CALC_MARK_KEY` 상수, `markMoveoutCalc(_now?)` 빈 본문, `hasRecentMoveoutCalc(_now?)` → `false`, `moveoutCalcParams(_input, _result)` → `{ basis: "meter", utility: "electric", span: "one_month" }`. `MoveoutResult`·`MoveoutSpan` 은 기존 `import type` 블록에 더한다. `moveoutParams` 는 그대로 | read |
| `apps/web/lib/analytics.ts` | 수정 | `moveout_calc_complete` params 에 `span: MoveoutSpan`, 새 항목 `moveout_calc_two_month`·`moveout_two_month_notice_copy`·`moveout_calc_pricing_view`(타입만, 보내는 코드 없음) | read |
| `apps/web/lib/settlement-file.ts` | 수정 | `isSettlementMonthMissing(_input: SettlementInput)` → `false` 스텁. `SettlementInput` 은 이미 2행에서 `import type` 중이다 | read |
| `apps/web/components/moveout-calculator.tsx` | 수정 | 186행 `moveout_calc_complete` 를 보내는 `track` 호출의 params 한 줄만 `{ ...moveoutParams(input), span: "one_month" }` 로(필수 칸 `span` 때문에 컴파일을 맞춘다). 다른 줄·`data-ux-key` 는 그대로 | read, qmd |
| `apps/web/lib/ux-keys.ts` | 수정 | 이번 에픽 Key 8개를 194~195행(`...I302MoveoutLink`) 뒤에 더하고 1행 주석을 「2차 53개, 3차 38개, 이번 에픽 8개」로 고친다 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 3차 묶음(38)·이번 묶음(8)을 따로 세고 전체 99개, 묶음 합, 이름·값 규칙, 이번 접미 목록을 본다 | read |

출처 칸의 `qmd`: 이 worktree 의 qmd 색인에 이 코드베이스 문서가 없어(0 documents) 경로 탐색은 실제로는 Read·단일 디렉토리 Grep 으로 했다. `moveout-calculator.tsx` 는 `moveoutParams` 호출 위치를 Grep 으로 찾았다.

**손대지 말 것**
- `apps/web/app/**`(V5), `apps/web/components/**` 중 `moveout-calculator.tsx` 의 `track` 호출 한 줄 밖의 모든 줄과 다른 컴포넌트(`moveout-notice-panel.tsx`·`settlement-file-bar.tsx`·`pricing-view.tsx`·`components/settlement/**`), `data-ux-key` 값.
- `MoveoutError` 의 `date_out_of_range`, `isDateOutOfRange`, `calcMoveout` 의 3차 검사 순서와 계산.
- `buildMoveoutNotice` 본문, `moveoutParams`(moveout_notice_copy 용), `fillStartDate`·`parseCount`(ADR 이 적지 않은 기존 export).
- `uxKeys` 1~3차 91개의 이름·값·순서, 특히 `multiUnitUtilitySplitterI301DateError`.
- `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`·`ultra.config.json`·`vitest.config.ts`: QA·인프라 소유이거나 범위 밖이다(V6).
- `lib/moveout-notice.test.ts`·`lib/moveout-analytics.test.ts`·`lib/analytics.test.ts` 등 `moveout.test.ts` 135행 밖의 3차 시험.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 달 구간 타입과 새 결과 칸을 더하고 계산은 3차 그대로 둔다 | `apps/web/lib/moveout.ts`, `apps/web/lib/moveout.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4`. 새 시험 파일은 없다. 판정을 바꾸지 않아(결함 종류 다섯 밖) 시험을 새로 쓰지 않고 3차 `moveout.test.ts` 가 그대로 green 인지가 판별이다 |
| 2 | 안내문·이벤트·정산 월 스텁과 이벤트 타입을 더한다 | `apps/web/lib/moveout-notice.ts`, `apps/web/lib/moveout-analytics.ts`, `apps/web/lib/settlement-file.ts`, `apps/web/lib/analytics.ts`, `apps/web/components/moveout-calculator.tsx` | 같은 래퍼 한 줄. 새 시험 파일은 없다. `analytics.ts` 의 `span` 필수 칸과 `moveout-calculator.tsx` 의 호출 한 줄은 한 커밋이어야 컴파일된다 |
| 3 | 이번 에픽 UX Key 8개를 더하고 세 묶음으로 센다 | `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | 같은 래퍼 한 줄. 새 시험 파일은 없고 기존 `ux-keys.test.ts` 를 고친다(레지스트리 정합 확인이라 결함 종류 다섯 밖) |

게이트 규칙: 게이트·시험은 위 래퍼 한 줄로만 돌린다. `~` 는 절대 경로로 풀지 않는다. vitest·eslint·tsc 를 직접 부르지 않는다. 래퍼가 `npm ci --prefer-offline` → `eslint .` → `tsc --noEmit` → task V2 와 같은 vitest 명령 → `npm run build` 를 돈다. 이 worktree 에는 `apps/web/node_modules` 가 없어 첫 게이트가 설치한다. V5·V6 의 `git diff` 검사는 래퍼에 없어 워커가 batch 마다 직접 돌려 6절에 남긴다.

분할 근거: 파일이 9개라 5개 상한 때문에 셋으로 나눈다. batch 1 은 달 구간 타입과 `calcMoveout` 새 칸을 한 책임으로 두고, `DaysShare` 가 넓어지면 바로 red 가 되는 `moveout.test.ts` 135행을 같은 batch 에 둔다(안 그러면 batch 1 커밋이 vitest 에서 red). batch 2 는 나머지 lib 스텁과 이벤트 타입, 그 타입이 요구하는 호출 한 줄을 묶는다. `moveoutCalcParams` 가 `MoveoutSpan` 을 쓰므로 batch 1 뒤여야 한다. batch 3 은 Key 와 그 시험이다. 줄 수는 batch 1 이 약 70줄, batch 2 가 약 50줄, batch 3 이 약 80줄이라 200줄 상한 안이다.

batch 1 커밋 메시지 안: `feat: 퇴실 계산 결과에 달 구간 칸을 더하고 계산은 3차 그대로 둔다`
batch 2 커밋 메시지 안: `feat: 안내문·이벤트·정산 월 스텁과 두 달 이벤트 타입을 더한다`
batch 3 커밋 메시지 안: `feat: 이번 에픽 UX Key 8개를 더하고 세 묶음으로 센다`

### Batch 1 작성 요령

이름·타입·주석의 정본은 `context/TASK-0a.md` 2절이다. ADR 의 한 줄 인터페이스(`{ a; b }`)는 prettier 가 펼쳐도 된다.

- `moveout.ts` 타입(기존 `DayRule` 아래, `FIXED_BASIS_DAYS` 근처): `MoveoutSpan = "one_month" | "two_month"`, `MoveoutDateField = "moveoutDate" | "startDate"`, `DateTouch { moveoutDate: boolean; startDate: boolean }`, `DaySegment { month; start; end; days; basisDays; rawAmount; amount; capped }`(칸 주석은 ADR 원문).
- `DaysShare`: 기존 칸 뒤에 `span: MoveoutSpan`, `segments: DaySegment[]`, `capped: boolean` 을 더하고 `basisDays` 를 `number | null` 로, 주석을 ADR 문구(「one_month 면 그 구간의 basisDays, two_month 면 null」)로 바꾼다. `MoveoutResult`: `span: MoveoutSpan`, `capped: boolean` 을 `dayRule` 뒤에 더한다. `MoveoutError`: 기존 두 종류 아래에 `date_format { field: MoveoutDateField }`·`moveout_before_start`·`start_too_early` 를 더한다. `date_out_of_range` 줄은 그대로이고 그 줄 주석에 「TASK-1 이 뺀다」 를 덧붙인다.
- `calcMoveout(input, _opts?: { touched?: DateTouch })`: 함수 위 주석에 「opts 는 받기만 한다. TASK-1 이 채운다」 를 적는다. `daysShare` 의 반환에 `span: "one_month"`, `segments: []`, `capped: false` 를, ok 결과 객체에 `span: "one_month"`, `capped: false` 를 더한다. 그 밖 줄은 건드리지 않는다.
- 새 함수 넷은 `utilityUnit` 아래에 둔다: `isIsoDate(_value: string): boolean` → `false`, `prevMonthStart(_date: string): string` → `""`, `monthSegments(_start: string, _end: string): Array<{ month: string; start: string; end: string; days: number }>` → `[]`, `moveoutSpan(_result: MoveoutResult): MoveoutSpan` → `"one_month"`. 각 함수 위 주석에 ADR 동작 한 줄과 「스텁: TASK-1 이 채운다」 를 적는다.
- `moveout.test.ts` 135행: `expect(outcome.ok && outcome.result.shares[0]).toEqual({` 의 `toEqual` 을 `toMatchObject` 로만 바꾼다. 기대 객체(`kind`~`amount: 10000`)와 다른 줄은 그대로다.

### Batch 2 작성 요령

- `moveout-notice.ts`: 상수 `FIXED30_CAP_NOTE = "30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다."` 를 `MOVEOUT_PATH` 아래에 둔다. `segmentBasisLabel(_segment: DaySegment): string` → `""` 를 `buildMoveoutNotice` 아래에 둔다(주석: 「'11월 10일 ÷ 30일'. 스텁: TASK-1 이 채운다」). `DaySegment` 를 기존 `import { utilityUnit, type DayRule, ... } from "./moveout"` 에 `type` 으로 더한다(알파벳 순서는 prettier 가 정한다).
- `moveout-analytics.ts`: `MOVEOUT_CALC_MARK_KEY = "muus.moveout_calc.v1"` 을 `MOVEOUT_REFERRAL_TTL_MS` 아래에 둔다(주석: sessionStorage, `moveout_calc_complete` 를 보낸 시각(ISO)). `markMoveoutCalc(_now: Date = new Date()): void` 빈 본문(주석 「스텁」), `hasRecentMoveoutCalc(_now: Date = new Date()): boolean` → `false`, `moveoutCalcParams(_input: MoveoutInput, _result: MoveoutResult)` → `{ basis: "meter", utility: "electric", span: "one_month" }`(반환 타입 ADR 원문). `sessionStorage` 를 만지지 않는다. 기본값 인자가 있어도 `_` 접두 매개변수는 lint 가 허용한다. 걸리면 `_now?: Date` 로 바꾼다(ADR 시그니처는 `now?: Date`).
- `analytics.ts`: 1행 import 에 `MoveoutSpan` 을 더한다. `moveout_calc_complete` params 에 `span: MoveoutSpan` 을 더하고, 끝 항목 뒤에 `moveout_calc_two_month`(params `{ utility: MoveoutUtilityChoice; day_rule: DayRule }`), `moveout_two_month_notice_copy`(params 는 `moveout_notice_copy` 와 같은 꼴), `moveout_calc_pricing_view`(params `Record<string, never>`)를 같은 꼴로 잇는다. 기존 항목·함수는 그대로다.
- `settlement-file.ts`: `isSettlementMonthMissing(_input: SettlementInput): boolean` → `false` 를 `isEmptyInput` 근처에 둔다(주석: 「input.month 가 YYYY-MM 이 아니면 true. 스텁: TASK-2 가 채운다」).
- `moveout-calculator.tsx` 186행: `track({ name: "moveout_calc_complete", params: { ...moveoutParams(input), span: "one_month" } });` 로 바꾸는 것이 전부다. 이 줄은 prettier 가 줄바꿈해도 되지만 다른 줄은 열지 않는다.

### Batch 3 작성 요령

- `ux-keys.ts`: 1행 주석을 「화면 요소를 가리키는 UX Key. 2차 에픽 53개, 3차 에픽 38개, 이번 에픽 8개를 둔다.」 로 고친다. `...I302MoveoutLink` 항목 뒤에 빈 줄을 두고 `// UX-i4-01 퇴실 일할 계산(두 달 나눔) (7)` 블록(`moveout_date_error`, `start_date_error`, `month_share_hint`, `segment_row`, `segment_basis`, `segment_share`, `cap_note`)과 `// UX-i4-02 정산 입력 정산 월 막힘 (1)` 블록(`month_error`)을 쓴다. 2차·3차와 같은 두 줄 꼴(이름 줄, 값 줄)이고 `} as const satisfies { readonly [id: string]: string };` 는 그대로 둔다. 값은 brief 표에서 `uxkey:` 만 떼서 옮긴다.
- `ux-keys.test.ts`: 지금 구조(`entries`·`I2_PREFIX`·`I3_PREFIX`·`deriveName`·`countOf`)를 살리고 최소로 바꾼다.
  - `I4_PREFIX = "ux.multi_unit_utility_splitter_i4."` 와 `i4Entries` 를 더한다.
  - 전체: 「Key 는 2차 53개, 3차 38개, 이번 8개를 합쳐 99개다」(99), 묶음 합 `i2Entries.length + i3Entries.length + i4Entries.length === entries.length`, 이름 규칙 단언에 `multiUnitUtilitySplitterI401SegmentRow`·`multiUnitUtilitySplitterI402MonthError` 예시를 더한다. 값 중복 없음은 그대로다.
  - 2차 묶음(53, `[35, 8, 10]`)과 3차 묶음(38, `[37, 1]`, 접미 38개 목록)은 현재 단언을 그대로 둔다.
  - 이번 묶음 `describe("이번 에픽 UX Key")`: 8개, 화면별 `[7, 1]`, 값 패턴 `^ux\.multi_unit_utility_splitter_i4\.(01|02)\.[a-z][a-z0-9_]*$`, 접미 목록이 `["01.moveout_date_error", "01.start_date_error", "01.month_share_hint", "01.segment_row", "01.segment_basis", "01.segment_share", "01.cap_note", "02.month_error"]` 와 순서까지 같다는 시험을 하나 둔다. 지금 「이번 에픽 UX Key」 로 부르는 3차 `describe` 는 「3차 에픽 UX Key」 로 이름을 바꾸고 그 안 단언 문구의 「38개」 는 그대로 둔다.
  - 테스트 이름은 한국어 완결 문장으로 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | static | 래퍼 gates 의 `npm ci --prefer-offline`·`npx eslint .`·`npx tsc --noEmit` 이 task V1 과 같은 명령이다. `_` 접두 매개변수·빈 본문 스텁·`import type`·`number \| null` 로 넓어진 `basisDays` 가 lint·타입 검사를 통과하는지(1~3차 인수 시험 파일의 타입 검사 포함) batch 마다 한 번씩 본다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~3차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 1, 3 | unit | `apps/web/lib/ux-keys.test.ts`(batch 3): 전체 99개, 2차 53개(`[35, 8, 10]`), 3차 38개(`[37, 1]`), 이번 8개(`[7, 1]`)와 접미 목록·순서, 이름 규칙, 값 중복 없음, 묶음 합 = 전체. `apps/web/lib/moveout.test.ts`(batch 1): 135행 `toMatchObject` 로 3차 거주 일수 몫(10,000원)이 새 칸과 함께 green. 3차 `moveout-notice.test.ts` 는 바뀌지 않고 green. 래퍼 gates 의 vitest 명령이 task V2 의 CIC-0014 명령과 같은 문자열이다. 리포트 `apps/web/.ultra-test-report.json` 에 `test/acceptance/`·`e2e/` 경로 시험이 0건인지 본다 | (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0004 7절 CIC-0014 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 99개, 2차 53개, 3차 38개, 이번 8개(01 7·02 1)와 이번 8개의 이름 목록·순서, 이름 규칙, 값 중복 없음을 본다. 3차 `lib/moveout.test.ts`·`lib/moveout-notice.test.ts` 의 기대값은 바뀌지 않고 green 이다. |
| V3 | 1, 2, 3 | static | 래퍼 gates 의 `cd apps/web && npm run build` 가 받는다 | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1, 2 | static | `tsc --noEmit` 이 새 export 의 이름·인자·반환 타입과 반환 리터럴이 선언 타입에 맞는지 본다. 타입 이름·필드가 context 2절과 같은지, 본문 기본값(`isIsoDate`→`false`, `prevMonthStart`→`""`, `monthSegments`→`[]`, `moveoutSpan`→`"one_month"`, `segmentBasisLabel`→`""`, `markMoveoutCalc` 무동작, `hasRecentMoveoutCalc`→`false`, `moveoutCalcParams`→`{ basis: "meter", utility: "electric", span: "one_month" }`, `isSettlementMonthMissing`→`false`)이 1절 표와 같은지, 상수 둘(`"30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다."`·`"muus.moveout_calc.v1"`)이 ADR 값인지는 워커가 줄 대 줄로 맞대 6절에 남긴다(판정 요약 남은 위험) | 새 export 의 이름·타입이 context 사본 2절(ADR-0004 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`isIsoDate` → `false`, `monthSegments` → `[]`, `hasRecentMoveoutCalc` → `false`, `isSettlementMonthMissing` → `false` 등). 상수 `FIXED30_CAP_NOTE`·`MOVEOUT_CALC_MARK_KEY` 는 ADR 값이다. |
| V5 | 2 | static | 워커가 batch 2 끝과 마지막에 `git diff origin/epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/app` 이 빈 출력이고 `git diff origin/epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/components` 가 `moveout-calculator.tsx` 한 파일의 `track` 호출 한 곳만 바꿈을 6절에 붙인다 | `git diff epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/app` 이 비어 있고, `git diff epic/multi-unit-utility-splitter-i4...HEAD -- apps/web/components` 가 `apps/web/components/moveout-calculator.tsx` 의 `track` 호출 한 곳만 바꾼다(`data-ux-key` 와 화면 구조를 바꾸지 않는다). |
| V6 | 1, 2, 3 | static | 워커가 batch 마다 `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 와 `git status --short` 를 돌려 `apps/web/` 아래 경로가 2절 아홉 파일뿐인지 본다. `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 보이면 red. `.planning/` 아래 이 구현 문서는 판정에서 뺀다(A6) | `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 의 경로가 `apps/web/lib/` 아래와 `apps/web/components/moveout-calculator.tsx` 뿐이다(`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

`device` 를 받은 V 는 없다. `out-of-scope` 로 뺀 V 도 없다. V5·V6 의 `static` 은 「그 검사가 실제로 있어야 한다」 조건을 task 에 적힌 `git diff` 명령으로 채운 것이다.

## 5. 리스크·트레이드오프

- 리스크 1: `DaysShare` 에 새 필수 칸이 붙어 3차 통째 비교가 red 가 된다. 대응: 영향은 `lib/moveout.test.ts` 135행 한 곳뿐이다(`toEqual(` 열두 곳을 모두 Read 로 확인, 나머지는 `MeterShare`·오류·`incomplete`·`map` 결과). 인수 시험 `i3-moveout.test.ts` 55·66행은 `toMatchObject` 다. batch 1 에서 matcher 만 바꾸고 기대값은 그대로 둔다(판정 요약 1).
- 리스크 2: `basisDays: number | null` 이 되어 산술에 쓰는 호출부가 컴파일 오류를 낸다. 대응: 쓰는 곳은 `moveout.ts` 안 `daysShare` 가 값을 만드는 줄과 `moveout-calculator.tsx` 423·424행 템플릿 문자열, `moveout-notice.ts` 28행 템플릿 문자열뿐이다(Grep 확인). 모두 문자열 보간이라 컴파일되고 3차 값이 같다. `tsc --noEmit` 이 전체를 받는다.
- 리스크 3: 안 쓰는 매개변수나 빈 본문이 lint 에 걸려 V1 이 진다. 대응: `_` 접두(A3), 빈 본문에 주석. 기본값 인자(`_now: Date = new Date()`)가 걸리면 `_now?: Date` 로 바꾼다. 규칙을 끄지 않는다.
- 리스크 4: Key 8개를 옮겨 적다 철자를 틀린다. `deriveName` 시험은 이름과 값이 서로 맞는지만 보므로 값 자체의 오타는 못 잡는다. 대응: 값은 brief 표에서 `uxkey:` 만 떼서 복사하고, 이번 접미 목록 시험이 context 3절 목록과 맞댄다.
- 리스크 5: `analytics.ts` 의 `moveout_calc_complete` 에 `span` 이 필수가 되어 다른 호출부가 깨진다. 대응: 이 이벤트를 보내는 곳은 `moveout-calculator.tsx` 186행 하나뿐이다(Grep 확인). batch 2 에서 같은 커밋으로 고친다.
- 리스크 6(fan-in): 공용 심볼 수정은 넷이다. `moveout.ts` 타입은 import 10곳(`components/moveout-calculator.tsx`·`moveout-utility-group.tsx`, `lib/moveout-notice.ts`·`moveout-analytics.ts`·`analytics.ts`, `lib/moveout.test.ts`·`moveout-analytics.test.ts`·`moveout-notice.test.ts`, `test/acceptance/i3-moveout.test.ts`·`support/i3-base.ts`). `analytics.ts` 는 import 12곳 내외(`consent-banner.tsx`·`pricing-view.tsx`·`moveout-calculator.tsx`·`moveout-main-link.tsx`·`prereg-form.tsx`·`limit-dialog.tsx`·`settlement-form.tsx`, `lib/notice.ts`, `lib/analytics.test.ts` 등). `uxKeys` 는 import 20곳 내외. `settlement-file.ts` 는 import 9곳 내외. 모두 caller 가 5곳 이상이지만 새 필드·export·합집합 항목을 더하고 `basisDays` 만 `number | null` 로 넓힐 뿐 기존 이름·값·시그니처를 깨지 않는다. `MoveoutError` 는 `kind` 비교만 하는 호출부라 새 종류가 컴파일을 깨지 않는다. batch 를 더 나누지 않고 호환 여부는 V1 의 전체 `tsc --noEmit` 이 받는다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 qmd 색인이 0 documents 다. 대신 `Grep` 으로 import 줄 끝(`./moveout`·`lib/analytics`·`lib/ux-keys`·`settlement-file`)을 모아 줄을 셌다. 대조군: 알려진 호출 `moveout-calculator.tsx` 186행 `track({ name: "moveout_calc_complete", ...})` 의 파일이 `analytics` 집계에 잡혔다.
- 트레이드오프: 스텁 본문을 시험하지 않는다. TASK-1·2 가 본문을 채우면 곧 빨개질 시험이고 결함 종류 다섯 밖이다. TASK-0d 인수 시험이 이 스텁 위에서 red 로 시작해 TASK-1·2 가 green 으로 바꾸는 흐름이 본문 판정을 이어받는다. 대신 V4 본문 항목은 줄 대 줄 대조 기록(6절)에만 남는다.
- 트레이드오프: `moveout.test.ts` 135행을 batch 1 에서 고치는 것은 task 2절 「컴파일만 맞춘다」 보다 한 걸음 더 간다. 안 고치면 V2(3차 단위 시험 green)가 깨지고, ADR 은 이 수정을 TASK-0d 소관으로 적었지만 TASK-0d 는 이 task 보다 뒤라 그때까지 CI 가 red 로 남는다.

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
| 1 | V1 충족 · static 래퍼 `npx eslint .`·`npx tsc --noEmit`(GATE_VERIFY_RESULT=green checks=6)<br>V2 부분 충족(batch 1 몫) · unit `apps/web/lib/moveout.test.ts` 135행 `toMatchObject` 로 거주 일수 몫(10,000원)이 새 칸 `span`·`segments`·`capped` 와 함께 green, 래퍼 vitest 명령 green<br>V3 충족 · static `npm run build` 래퍼 green<br>V4 충족(batch 1 몫) · static `tsc --noEmit` + context 사본 2절과 줄 대 줄 대조: 타입 `MoveoutSpan`·`MoveoutDateField`·`DateTouch`·`DaySegment` 필드·주석이 ADR 원문과 같다. `DaysShare`(`basisDays: number \| null`, `span`, `segments`, `capped`)·`MoveoutResult`(`span`, `capped`)·`MoveoutError` 세 종류 추가 확인. 스텁 본문 `isIsoDate`→`false`, `prevMonthStart`→`""`, `monthSegments`→`[]`, `moveoutSpan`→`"one_month"`가 context 1절 표와 같다. `calcMoveout` ok 결과 `span: "one_month"`·`capped: false`, 거주 일수 몫 `span: "one_month"`·`segments: []`·`capped: false`<br>V6 충족(batch 1 몫) · static `git status --short` 의 `apps/web/` 변경은 `lib/moveout.ts`·`lib/moveout.test.ts` 뿐. `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 는 커밋 전이라 빈 출력 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 공용 심볼 호환은 import 10곳을 impl-plan 5절 리스크 6 에서 Grep 으로 센 값을 쓰고, 래퍼 전체 `tsc --noEmit` green 으로 caller 컴파일을 확인했다 | 판별자: 135행 `toMatchObject` → `toEqual`. 결과: `--only apps/web/lib/moveout.test.ts` 가 red(`capped`·`segments`·`span` 이 받은 쪽에만 있다는 AssertionError, 1 failed / 32 passed). `toMatchObject` 로 되돌린 뒤 전체 래퍼 green | 테스트: 미작성 — 이 batch 는 판정을 바꾸지 않고 새 칸을 타입 기본값으로만 채운다(결함 종류 다섯 밖). 기존 135행 단언의 matcher 만 `toEqual` → `toMatchObject` 로 바꿨고 기대 객체 값은 그대로다<br>테스트 이름: 제목 0개 추가·수정(기존 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 추가, 기존 케이스 1개의 matcher 만 변경<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 `npx eslint .`·`npx tsc --noEmit`(GATE_VERIFY_RESULT=green checks=6). `_` 접두 매개변수·빈 본문 스텁·기본값 인자(`_now: Date = new Date()`)가 lint 를 통과해 `_now?: Date` 로 바꿀 필요가 없었다<br>V3 충족 · static `npm run build` 래퍼 green<br>V4 충족(batch 2 몫) · static `tsc --noEmit` + context 사본 1·2절과 줄 대 줄 대조: `segmentBasisLabel`→`""`, `markMoveoutCalc` 무동작(주석만), `hasRecentMoveoutCalc`→`false`, `moveoutCalcParams`→`{ basis: "meter", utility: "electric", span: "one_month" }`(반환 타입이 ADR 원문), `isSettlementMonthMissing`→`false`. 상수 `FIXED30_CAP_NOTE` = `"30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다."`, `MOVEOUT_CALC_MARK_KEY` = `"muus.moveout_calc.v1"` 가 ADR 값과 글자까지 같다. `AnalyticsEvent` 의 `moveout_calc_complete` 에 `span: MoveoutSpan`, 새 항목 `moveout_calc_two_month`·`moveout_two_month_notice_copy`·`moveout_calc_pricing_view` 가 ADR 꼴. `analytics.ts` 의 `MoveoutSpan` 은 `import type`<br>V5 충족 · static `git diff origin/epic/multi-unit-utility-splitter-i4 -- apps/web/app` 빈 출력, `-- apps/web/components` 는 `moveout-calculator.tsx` 186행 `track` 호출의 `params` 한 곳(`{ ...moveoutParams(input), span: "one_month" }`, prettier 가 줄바꿈)뿐. 비교는 커밋 전이라 `...HEAD` 대신 작업 트리 기준이다<br>V6 충족 · static `git status --short` 의 `apps/web/` 변경은 2절 파일 안(`lib/moveout.ts`·`lib/moveout.test.ts`·`lib/moveout-notice.ts`·`lib/moveout-analytics.ts`·`lib/analytics.ts`·`lib/settlement-file.ts`·`components/moveout-calculator.tsx`)이고 `apps/web/test/`·`e2e/`·`.github/`·`package.json` 변경 없음 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). `analytics.ts` 는 `moveout_calc_complete` 에 필수 칸 `span` 을 더했으므로 호출부를 Grep 으로 확인했다: 이 이벤트를 보내는 곳은 `components/moveout-calculator.tsx` 하나뿐이고 같은 batch 에서 고쳤다. 래퍼 전체 `tsc --noEmit` green 이 나머지 caller(12곳 내외)의 호환을 받았다 | 안 돌림 — 판정을 바꾸지 않는 스텁·타입 추가라 되돌려 빨갛게 만들 새 판정이 없다. 기계 판별자는 `tsc --noEmit`(필수 칸 `span` 을 빼면 호출부가 컴파일 오류)이다 | 테스트: 미작성 — 스텁 본문(`false`·`""`·`[]`)은 TASK-1·2 가 채우면 빨개질 시험이고 결함 종류 다섯 밖이다. 본문 판정은 TASK-0d 인수 시험이 받는다(impl-plan 5절 트레이드오프)<br>테스트 이름: 제목 0개 추가·수정, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 래퍼 `npx eslint .`·`npx tsc --noEmit`(GATE_VERIFY_RESULT=green checks=6)<br>V2 충족 · unit `apps/web/lib/ux-keys.test.ts`: 전체 99개, 묶음 합 = 전체, 2차 53개(`[35, 8, 10]`), 3차 38개(`[37, 1]`, 접미 38개 목록), 이번 8개(`[7, 1]`)와 접미 8개 목록·순서, 이름 규칙(예시에 `multiUnitUtilitySplitterI401SegmentRow`·`multiUnitUtilitySplitterI402MonthError` 추가), 값 중복 없음이 green. 같은 래퍼 vitest 에서 `lib/moveout.test.ts`·`lib/moveout-notice.test.ts` 도 기대값 변경 없이 green. 래퍼 vitest 명령은 task V2 CIC-0014 명령과 같은 문자열이고 `test/acceptance/`·`e2e/` 를 제외한다<br>V3 충족 · static `npm run build` 래퍼 green<br>V6 충족 · static `git status --short` 의 `apps/web/` 변경 아홉 파일은 2절 목록과 같고 `apps/web/test/`·`e2e/`·`.github/`·`package.json` 변경 없음. 참고: `git diff origin/epic/multi-unit-utility-splitter-i4 --stat` 에 `.github/workflows/ci.yml` 이 보이지만 작업 트리 변경이 아니라 원격 base 가 이 worktree 의 HEAD 보다 앞서 있어서다(`git status` 에 없다)<br>Key 값 대조: ADR 원문(context 3절) 8개 목록과 이름·값·순서가 같다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). `uxKeys` 는 새 키만 더하고 기존 91개 이름·값·순서를 그대로 둔다. 래퍼 전체 `tsc --noEmit` green 이 caller(20곳 내외) 호환을 받았다 | 판별자: `ux-keys.ts` 의 `01.cap_note` 값을 `01.cap_nots` 로 잠시 바꿈. 결과: `--only apps/web/lib/ux-keys.test.ts` 가 red(2 failed / 14 passed, 이번 8개 접미 목록 시험이 `01.cap_note` 가 `01.cap_nots` 로 달라졌다고 실패). 되돌린 뒤 전체 래퍼 green | 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 이번에 더한 케이스 4개(8개·`[7, 1]`·값 패턴·접미 목록 순서) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 레지스트리 정합 확인이라 결함 종류 다섯 밖이고 task V2 가 지목한 시험이다. 기존 3개 케이스(합계 99·묶음 합·이름 규칙)는 숫자와 예시만 고쳤다<br>테스트 이름: 제목 7개 대조(새 4개와 고친 3개), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개(새로 더한 것), 모두 V2 대응. 3차 describe 이름만 「3차 에픽 UX Key」 로 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 영향 파일은 9개(전부 수정)다. batch 1 이 2개, batch 2 가 5개, batch 3 이 2개라 한 batch 가 파일 5개를 넘지 않는다.
- `date_out_of_range` 를 이 task 에서 빼지 않는다(task N절). 지금 `calcMoveout`·`moveout-calculator.tsx` 143행·3차 시험이 그 종류를 쓴다. TASK-1 이 계산을 바꾸며 빼고 그 V 가 남지 않았는지 본다.
- `calcMoveout` 이 3차 계산을 유지하는 까닭: 3차 인수 시험과 단위 시험이 진입 웨이브 동안 green 이어야 한다. 새 칸은 비어 있어(`segments: []`) 이번 에픽 TC-002 의 한 달 구간 단언과 두 달 단언이 모두 red 다.
- 이 task 는 화면을 바꾸지 않는 스캐폴드라 일반 PR 로 간다. 판정 요약 1 의 matcher 변경을 사람이 먼저 보고 싶으면 draft 로 보내도 된다.
