<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-0a
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-0a.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0005 6절 새 lib 시그니처 스텁과 이번 에픽 UX Key 상수 2개 더하기

## 판정 요약

- 만드는 것: ADR-0005 6절의 lib 쪽 새 export(`storage.ts` 의 `PREV_TOTAL_STORAGE_KEY`·`PrevTotalHint`·`NextMonthStart`·함수 다섯, `split.ts` 의 `isAwaitingBillTotal`, `analytics.ts` 의 `ConsentOrigin`·`NEXT_MONTH_*` 상수 셋·함수 넷·새 이벤트 타입 셋)를 타입 기본값 스텁으로 더한다. `onConsentChange` 리스너 타입을 `(consent, origin)` 으로 넓히고 같은 탭 `setConsent` 가 `'this_tab'` 으로 부르게 한다. `uxKeys` 에 이번 에픽 Key 2개를 더하고 `ux-keys.test.ts` 를 네 묶음(53·38·8·2)과 전체 101개로 고친다. 화면 동작과 이벤트는 4차 그대로다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 아래 셋을 확인한다. 1번은 task V2 와 다르게 가는 결정이다.
  1. `lib/analytics.test.ts` 135행 `expect(listener).toHaveBeenCalledWith("granted")` 의 기대 인자를 `("granted", "this_tab")` 으로 고친다. task V2 는 「`analytics.test.ts` 의 기존 기대값은 바뀌지 않고 green」 이고 task 2절은 이 파일을 「컴파일만 맞춘다」 고 적었다. 그런데 같은 2절이 「같은 탭 `setConsent` 가 `(consent, 'this_tab')` 로 부르게 한다」 고도 적는다. `toHaveBeenCalledWith` 는 인자 개수까지 견주므로 둘째 인자가 붙는 순간 이 단언이 red 가 된다. 셋을 함께 만족하는 길은 이 한 단언의 인자만 새 호출 꼴로 맞추는 것이다. 같은 파일 114행 `(consent) => received.push(consent)` 는 인자 하나짜리라 그대로 green 이다(원문 위치: task 2절 analytics.ts 항목, 4절 V2 끝 문장, context 1절 `onConsentChange` 줄).
  2. 한 batch 에 파일 여섯이 든다(`storage.ts`·`split.ts`·`analytics.ts`·`analytics.test.ts`·`ux-keys.ts`·`ux-keys.test.ts`). 오케스트레이터가 batch 하나로 지시했고 합계 약 150줄이라 200줄 상한 안이다. 5개 상한은 1개 넘는다. 분할 대안과 거부 사유는 3절에 적었다.
  3. task V5 의 `git diff` 에는 이 구현 문서(`.planning/epics/multi-unit-utility-splitter-i5/impl/TASK-0a.md`)가 docs 커밋으로 함께 든다. V5 의 경로 판정에서 `.planning/` 아래 문서는 뺀다(A5). V5 의 비교 기준 `epic/multi-unit-utility-splitter-i5` 는 이 worktree 에서 원격 브랜치 `origin/epic/multi-unit-utility-splitter-i5` 로 읽는다(래퍼 `--base` 와 같다).
- 남은 위험: V4 의 「새 함수 본문이 스텁 규칙의 기본값을 돌려준다」 와 「상수가 ADR 값이다」 는 받을 기계 게이트가 없다. 스텁 본문 시험은 TASK-1·2 가 본문을 채우면 곧 빨개져 지우게 될 시험이고 결함 종류 다섯에 들지 않아 쓰지 않는다. 워커가 context 사본 1·2절과 줄 대 줄로 맞대 6절에 남기고, 본문 판정은 TASK-0d 인수 시험이 이어받는다. V5 는 `git diff` 검사라 `gate_verify.sh` 가 돌리지 않는다. 워커가 직접 돌려 6절에 남긴다. 판정 요약 1번 때문에 무인 PR 은 draft 로 간다. `verify_gate_mapping.py multi-unit-utility-splitter-i5 TASK-0a` 는 `GATE_MAPPING=red`(「task 에 없는 V 번호가 있다: V1, V2, V3 (task: V4, V5)」)다. task 4절의 V1~V3 줄이 `V1 (static):` 꼴이라 스크립트의 V 줄 정규식이 못 읽고 V4·V5 만 task V 로 센 결과이고 task 파일은 이 단계가 고치지 않는다. 손으로 확인한 결과 4절 표가 V1~V5 다섯을 모두 덮고 게이트 칸은 `static`·`unit` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1절 Key 표, `context/TASK-0a.md` 뿐이다. UI 명세가 없는 스캐폴드라 새 화면·뷰를 띄우지 않는다. 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. `components/**`·`app/**` 와 `data-ux-key` 값은 만들지도 고치지도 않는다(task 2절 non-goals, TASK-1·2).
- A2: 새 export 의 본문은 context 사본 1절 「스텁 규칙」 표의 기본값만 돌려준다. 안 쓰는 매개변수는 `_` 접두를 붙인다(`_hint`·`_month`·`_input`·`_prevTotalHint`·`_now`). `apps/web/eslint.config.mjs` 13행이 `argsIgnorePattern: "^_"` 로 허용한다(Read 확인). eslint 규칙을 끄지 않는다. 빈 본문 함수(`savePrevTotalHint`·`clearPrevTotalHint`·`trackNextMonthStart`·`recordFirstNotice`)에는 「스텁: TASK-N 이 채운다」 주석을 본문 안에 둔다. `startNextMonth(base)` 는 `base` 를 쓰므로 `_` 를 붙이지 않는다.
- A3: `onConsentChange` 외에 기존 함수 본문은 바꾸지 않는다. 바꾸는 곳은 `consentChangeListeners` 집합의 원소 타입, `setConsent` 의 `forEach` 호출 한 줄(`listener(consent, "this_tab")`), `onConsentChange` 의 매개변수 타입 둘이다. `window` 의 `storage` 리스너는 달지 않는다(TASK-2). `subscribeConsent` 안 `addEventListener("storage"` 한 줄(116행)이 파일의 유일한 `storage` 리스너로 남는다.
- A4: `trackNoticeGenerate`(`lib/notice.ts`)·`printNotices`(`lib/print.ts`)는 고치지 않고 `recordFirstNotice` 스텁을 부르지 않는다. 지금 동작(동의 granted 일 때만 첫 안내문 시각을 남김)이 TC-010 baseline 이다.
- A5: V5 판정은 `apps/web/` 아래 경로만 본다. 이 구현 문서는 별도 docs 커밋으로 같은 브랜치에 오르므로 `git diff --name-only` 에 `.planning/` 아래 경로가 든다. 이 경로는 코드 범위가 아니다.
- A6: `moveout-calculator.tsx` 220행 `onConsentChange((value) => …)` 는 인자 하나짜리 리스너다. 리스너 타입을 넓혀도 그대로 컴파일된다(Read 확인). 그 파일을 고치지 않는다.
- A7: `storage.ts` 는 이미 `./split` 에서 `FREE_UNIT_LIMIT`·`type SettlementInput` 을 import 한다(1행). `NextMonthStart` 가 `SettlementInput` 을 쓰므로 import 를 더하지 않는다. `split.ts` 는 아무것도 import 하지 않아 순환이 없다.
- A8: `isAwaitingBillTotal(_input: SettlementInput): boolean` 은 `false` 만 돌려준다. ADR 의 판정(`billTotal === null && splitBill({...input, billTotal: 0}).ok`)은 TASK-1 이 채운다. 이 task 는 `splitBill`·`SplitError`·`SettlementInput` 을 건드리지 않는다.
- A9: 시험 파일은 둘만 고친다. `lib/ux-keys.test.ts`(네 묶음)와 `lib/analytics.test.ts` 135행 인자 한 곳(판정 요약 1). `storage.test.ts`·`split.test.ts` 등 나머지 `lib/*.test.ts` 는 새 export 를 더할 뿐이라 컴파일되고 기대값이 같다. `analytics.test.ts` 의 `AnalyticsEvent` 합집합 비교는 없다(Grep 확인: 이벤트 이름 비교는 `track` 호출 입력이다).
- A10: Key 2개는 context 3절 순서대로 적는다. 값은 `uxkey:` 를 뗀 문자열이고 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다(`ux-keys.test.ts` 15~22행 `deriveName`). `i5` 는 `I5`, `01` 은 그대로다. 1~4차 99개의 이름·값·순서는 그대로 둔다.
- A11: 새 이벤트 타입 셋은 `AnalyticsEvent` 합집합 끝 `moveout_calc_pricing_view` 뒤에 더한다. 타입뿐이고 `track` 으로 보내는 코드는 없다(context 1절).

## 2. 영향 파일

모든 경로는 이 worktree 에서 Read 로 실재를 확인했다. 신규 파일은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/storage.ts` | 수정 | `PREV_TOTAL_STORAGE_KEY = "muus.prev_total.v1"`, `PrevTotalHint`, `NextMonthStart` 신설. 스텁 `startNextMonth`→`{ input: base, prevTotal: null }`, `savePrevTotalHint`·`clearPrevTotalHint` 무동작, `loadPrevTotalHint`·`prevTotalHintFor`→`null`. 기존 `nextMonthInput`·`nextMonth`·`save*`·`load*` 는 그대로 | read |
| `apps/web/lib/split.ts` | 수정 | `isAwaitingBillTotal(_input)`→`false` 스텁 한 함수. `splitBill`·타입은 그대로 | read |
| `apps/web/lib/analytics.ts` | 수정 | `ConsentOrigin` 타입, `consentChangeListeners`·`onConsentChange` 리스너 타입을 `(consent, origin)` 으로, `setConsent` 가 `"this_tab"` 으로 부름. 상수 `NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS`, 스텁 `trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`, `AnalyticsEvent` 새 항목 셋(타입만) | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 135행 `toHaveBeenCalledWith("granted")` 를 `("granted", "this_tab")` 으로. 그 밖 줄은 그대로(판정 요약 1) | read |
| `apps/web/lib/ux-keys.ts` | 수정 | 1행 주석을 4차 8개·이번 2개로 고치고 `...I402MonthError`(214~215행) 뒤에 이번 에픽 Key 2개를 더한다 | read |
| `apps/web/lib/ux-keys.test.ts` | 수정 | 「이번 에픽 UX Key」 를 「4차 에픽 UX Key」 로 이름만 바꾸고 이번 묶음(2개)과 `I5_PREFIX`·`i5Entries` 를 더한다. 전체 101개, 묶음 합, 이름 규칙 예시를 고친다 | read |

출처 칸: 이 worktree 의 qmd 색인에 이 코드베이스 문서가 없고(0 documents) graphify MCP 는 연결 실패라, 경로 탐색은 단일 파일 Read 와 Grep 으로 했다. 그래서 출처가 모두 `read` 다.

**손대지 말 것**
- `apps/web/lib/notice.ts`·`apps/web/lib/print.ts`(V5): `trackNoticeGenerate`·`printNotices`.
- `apps/web/components/**`·`apps/web/app/**`·`data-ux-key` 값: `moveout-calculator.tsx` 의 `onConsentChange` 인자 하나 리스너 포함.
- `apps/web/test/`·`apps/web/e2e/`(QA, TASK-0d), `.github/`(인프라, TASK-0c), `apps/web/package.json`·`ultra.config.json`.
- `uxKeys` 1~4차 99개의 이름·값·순서, 3차 이후 `ux-keys.test.ts` 의 2차·3차·4차 묶음 기대값.
- `lib/storage.ts` 의 `nextMonthInput`·`saveSettlement`·`loadSettlement`·`saveDraft`·`loadDraft`, `lib/split.ts` 의 `splitBill`·`SplitError`·`SettlementInput`.
- `window` 의 `storage` 리스너 추가(TASK-2). `analytics.ts` 에서 `track` 으로 새 이벤트를 보내는 코드.
- `analytics.test.ts` 135행 밖의 줄, `storage.test.ts`·`split.test.ts`·그 밖 `lib/*.test.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0005 6절 lib 스텁과 동의 리스너 origin 인자, 이번 에픽 UX Key 2개를 더한다 | `apps/web/lib/storage.ts`, `apps/web/lib/split.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/lib/ux-keys.ts`, `apps/web/lib/ux-keys.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5`. 새 시험 파일은 없다. 판정을 바꾸지 않아(결함 종류 다섯 밖) 시험을 새로 쓰지 않는다. 고친 `ux-keys.test.ts` 가 레지스트리 정합을 보고 `analytics.test.ts` 135행이 같은 탭 `this_tab` 호출을 본다 |

게이트 규칙: 게이트·시험은 위 래퍼 한 줄로만 돌린다. `~` 는 절대 경로로 풀지 않는다. vitest·eslint·tsc 를 직접 부르지 않는다. 래퍼가 `npm ci --prefer-offline` → `eslint .` → `tsc --noEmit` → task V2 와 같은 vitest 명령 → `npm run build` 를 돈다. 이 worktree 에는 `apps/web/node_modules` 가 없을 수 있어 첫 게이트가 설치한다. V5 의 `git diff` 검사는 래퍼에 없어 워커가 직접 돌려 6절에 남긴다.

분할 근거: 오케스트레이터가 batch 하나로 지시했다(스텁·Key·옆 시험이 같은 책임이다). 파일은 여섯이라 SKILL 의 5개 상한을 1개 넘고, 줄 수는 `storage.ts` 약 35, `split.ts` 약 6, `analytics.ts` 약 55, `analytics.test.ts` 1, `ux-keys.ts` 약 8, `ux-keys.test.ts` 약 45 로 합 150줄 안쪽이다. 분할 대안은 `analytics.ts`+`analytics.test.ts` 를 먼저 두고 나머지 넷을 뒤에 두는 것이다. 그러면 `analytics.test.ts` 가 `analytics.ts` 와 같은 커밋이어야 vitest 가 green 이라는 제약은 지켜진다. 그래도 거부한 까닭은 둘이다. 각 커밋이 따로 단위 의미를 갖지 못하고(스텁 묶음과 Key 묶음이 서로 무관하다), 승인자가 한 PR 에서 줄 대 줄 대조(6절)를 한 번에 끝내는 쪽이 이 스캐폴드에 맞다. 이 예외가 걸리면 위 대안으로 나눈다.

커밋 메시지 안: `feat: ADR-0005 lib 스텁과 동의 리스너 origin 인자, 이번 에픽 UX Key 2개를 더한다`

### Batch 1 작성 요령

이름·타입·주석의 정본은 `context/TASK-0a.md` 2절이다. ADR 의 한 줄 인터페이스(`{ a; b }`)는 prettier 가 펼쳐도 된다.

- `storage.ts`: `DRAFT_STORAGE_KEY` 아래에 `PREV_TOTAL_STORAGE_KEY = "muus.prev_total.v1"`(주석: localStorage, JSON `{ month, total }`)를 둔다. `nextMonth` 아래에 `PrevTotalHint`(`month: string` 주석 「이 문구를 보일 정산 월(다음 달)」, `total: number` 주석 「직전 정산 billTotal」)·`NextMonthStart { input: SettlementInput; prevTotal: number | null }` 와 함수 다섯을 둔다.
  - `startNextMonth(base: SettlementInput): NextMonthStart` → `{ input: base, prevTotal: null }`. 주석: 「ADR: input = { ...nextMonthInput(base), billTotal: null }, prevTotal = base.billTotal. 스텁: TASK-1 이 채운다」.
  - `savePrevTotalHint(_hint: PrevTotalHint): void`, `clearPrevTotalHint(): void` 는 본문에 주석만. `loadPrevTotalHint(): PrevTotalHint | null` → `null`. `prevTotalHintFor(_hint: PrevTotalHint | null, _month: string): number | null` → `null`. 각 함수 위에 ADR 동작 한 줄과 「스텁: TASK-1 이 채운다」.
- `split.ts`: 파일 끝에 `isAwaitingBillTotal(_input: SettlementInput): boolean` → `false`. 주석에 ADR 판정 한 줄과 「스텁: TASK-1 이 채운다」.
- `analytics.ts`:
  - `Consent` 타입 아래에 `export type ConsentOrigin = "this_tab" | "other_tab";`.
  - 84행 `consentChangeListeners` 를 `Set<(consent: Consent, origin: ConsentOrigin) => void>` 로, 107행을 `consentChangeListeners.forEach((listener) => listener(consent, "this_tab"));` 로, `onConsentChange` 매개변수 타입을 `(consent: Consent, origin: ConsentOrigin) => void` 로 바꾼다. 123행 위 주석은 「같은 탭 setConsent 는 'this_tab' 으로 부른다. 다른 탭 동의(other_tab)는 TASK-2 가 더한다」 로 고친다.
  - `CYCLE_RETURN_SENT_STORAGE_KEY` 아래에 `NEXT_MONTH_SESSION_KEY = "muus.next_month_start.v1"`(주석: sessionStorage, next_month_start 를 보낸 시각(ISO)), `NEXT_MONTH_STARTED_KEY = "muus.next_month_started.v1"`(주석: localStorage, 같은 시각), `NEXT_MONTH_SESSION_TTL_MS = 30 * 60 * 1000`.
  - 파일 끝에 `trackNextMonthStart(_prevTotalHint: "shown" | "none", _now?: Date): void`(본문 주석만), `hasRecentNextMonthStart(_now?: Date): boolean` → `false`, `hasNextMonthStarted(): boolean` → `false`, `recordFirstNotice(_now?: Date): void`(본문 주석만). 각 함수 위에 ADR 동작 한 줄과 「스텁: TASK-1 이 채운다」. 이 함수들은 `sessionStorage`·`localStorage` 를 만지지 않는다.
  - `AnalyticsEvent` 끝에 `next_month_start`(params `{ prev_total_hint: "shown" | "none" }`), `next_month_notice_generate`(params `{ format: "sms" | "pdf"; units: number }`, 주석 「notice_generate 와 같은 값」), `next_month_pricing_view`(params `{ source: "dialog" | "page" | "moveout" }`, 주석 「pricing_view 와 같은 값」)를 더한다. 기존 마지막 항목 끝 `;` 를 옮긴다.
- `analytics.test.ts` 135행: `expect(listener).toHaveBeenCalledWith("granted");` → `expect(listener).toHaveBeenCalledWith("granted", "this_tab");`. 그 밖 줄은 그대로다.
- `ux-keys.ts`: 1행 주석을 「화면 요소를 가리키는 UX Key. 2차 에픽 53개, 3차 에픽 38개, 4차 에픽 8개, 이번 에픽 2개를 둔다.」 로 고친다. `...I402MonthError` 항목 뒤에 빈 줄과 `// UX-i5-01 정산 입력 다음 달 정산 고리 (2)` 블록을 쓴다: `multiUnitUtilitySplitterI501PrevTotalHint` → `"ux.multi_unit_utility_splitter_i5.01.prev_total_hint"`, `multiUnitUtilitySplitterI501TotalWait` → `"ux.multi_unit_utility_splitter_i5.01.total_wait"`. 기존과 같은 두 줄 꼴(이름 줄, 값 줄)이고 `} as const satisfies ...;` 는 그대로다.
- `ux-keys.test.ts`: 지금 구조(`entries`·`I2_PREFIX`~`I4_PREFIX`·`deriveName`·`countOf`)를 살리고 최소로 바꾼다.
  - `I5_PREFIX = "ux.multi_unit_utility_splitter_i5."` 와 `i5Entries` 를 더한다.
  - 전체 문구 「Key 는 2차 53개, 3차 38개, 4차 8개, 이번 2개를 합쳐 101개다」(101). 묶음 합 문구 「2차·3차·4차·이번 묶음 어디에도 들지 않는 값이 없다」 와 `i2Entries.length + i3Entries.length + i4Entries.length + i5Entries.length === entries.length`. 이름 규칙 단언에 `multiUnitUtilitySplitterI501PrevTotalHint`·`multiUnitUtilitySplitterI501TotalWait` 예시를 더한다. 값 중복 없음은 그대로다.
  - 2차(53, `[35, 8, 10]`)·3차(38, `[37, 1]`, 접미 38개 목록) 묶음 단언은 그대로 둔다. 지금 `describe("이번 에픽 UX Key")` 는 `describe("4차 에픽 UX Key")` 로 이름만 바꾸고 안 단언(8개·`[7, 1]`·값 패턴·접미 8개 목록)은 그대로 둔다.
  - 이번 묶음 `describe("이번 에픽 UX Key")`: 2개, 화면별 `countOf(i5Entries, "01")` 가 2, 값 패턴 `^ux\.multi_unit_utility_splitter_i5\.01\.[a-z][a-z0-9_]*$`, 접미 목록이 `["01.prev_total_hint", "01.total_wait"]` 와 순서까지 같다는 시험을 둔다.
  - 테스트 이름은 한국어 완결 문장으로 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 gates 의 `npm ci --prefer-offline`·`npx eslint .`·`npx tsc --noEmit` 이 task V1 과 같은 명령이다. `_` 접두 매개변수·빈 본문 스텁·넓어진 리스너 타입이 lint·타입 검사를 통과하는지(1~4차 인수 시험 파일의 타입 검사 포함) 본다 | `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~4차 인수 시험 파일도 타입 검사에 든다). |
| V2 | 1 | unit | `apps/web/lib/ux-keys.test.ts`: 전체 101개, 2차 53개(`[35, 8, 10]`), 3차 38개(`[37, 1]`), 4차 8개(`[7, 1]`, 접미 목록), 이번 2개(`01` 2, 접미 `01.prev_total_hint`·`01.total_wait` 순서), 이름 규칙, 값 중복 없음, 묶음 합 = 전체. `apps/web/lib/analytics.test.ts` 는 135행 인자만 새 호출 꼴로 고쳐(판정 요약 1) green, `storage.test.ts`·`split.test.ts` 는 기대값 변경 없이 green. 래퍼 gates 의 vitest 명령이 task V2 의 CIC-0018 명령과 같은 문자열이다. 리포트 `apps/web/.ultra-test-report.json` 에 `test/acceptance/`·`e2e/` 경로 시험이 0건인지 본다 | (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0005 7절 CIC-0018 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 101개, 2차 53개, 3차 38개, 4차 8개(목록 그대로), 이번 2개(01 2)와 이번 2개의 이름 목록·순서(`01.prev_total_hint`, `01.total_wait`), 이름 규칙, 값 중복 없음을 본다. `lib/analytics.test.ts`·`lib/storage.test.ts`·`lib/split.test.ts` 의 기존 기대값은 바뀌지 않고 green 이다. |
| V3 | 1 | static | 래퍼 gates 의 `cd apps/web && npm run build` 가 받는다 | `cd apps/web && npm run build` 가 종료 코드 0 이다. |
| V4 | 1 | static | `tsc --noEmit` 이 새 export 의 이름·인자·반환 타입과 반환 리터럴이 선언 타입에 맞는지 본다. 타입 이름·필드가 context 2절과 같은지, 본문 기본값(`startNextMonth`→`{ input: base, prevTotal: null }`, `loadPrevTotalHint`·`prevTotalHintFor`→`null`, `isAwaitingBillTotal`·`hasRecentNextMonthStart`·`hasNextMonthStarted`→`false`, `trackNextMonthStart`·`recordFirstNotice`·`savePrevTotalHint`·`clearPrevTotalHint` 무동작)이 1절 표와 같은지, 상수 넷(`"muus.prev_total.v1"`·`"muus.next_month_start.v1"`·`"muus.next_month_started.v1"`·`30 * 60 * 1000`)이 ADR 값인지는 워커가 줄 대 줄로 맞대 6절에 남긴다(판정 요약 남은 위험). `git grep -n "addEventListener(\"storage\"" -- apps/web/lib/analytics.ts` 는 워커가 돌려 출력이 `subscribeConsent` 안 한 줄뿐임을 6절에 붙인다(명령 검사라 `static`) | 새 export 의 이름·타입이 context 사본 2절(ADR-0005 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`startNextMonth` → `{ input: base, prevTotal: null }`, `loadPrevTotalHint`·`prevTotalHintFor` → `null`, `isAwaitingBillTotal`·`hasRecentNextMonthStart`·`hasNextMonthStarted` → `false`, `trackNextMonthStart`·`recordFirstNotice`·`savePrevTotalHint`·`clearPrevTotalHint` → 아무것도 하지 않음). 상수 `PREV_TOTAL_STORAGE_KEY`·`NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS` 는 ADR 값이다. `git grep -n "addEventListener(\"storage\"" -- apps/web/lib/analytics.ts` 는 지금처럼 `subscribeConsent` 안 한 줄뿐이다. |
| V4 | 1 | unit | `apps/web/lib/analytics.test.ts` 135행: `onConsentChange` 리스너가 같은 탭 `setConsent("granted")` 로 `("granted", "this_tab")` 을 받는다(둘째 인자 `ConsentOrigin` 호출 꼴의 기계 판정) | 새 export 의 이름·타입이 context 사본 2절(ADR-0005 6절)과 같고 새 함수 본문이 context 사본 1절 「스텁 규칙」 의 기본값을 돌려준다(`startNextMonth` → `{ input: base, prevTotal: null }`, `loadPrevTotalHint`·`prevTotalHintFor` → `null`, `isAwaitingBillTotal`·`hasRecentNextMonthStart`·`hasNextMonthStarted` → `false`, `trackNextMonthStart`·`recordFirstNotice`·`savePrevTotalHint`·`clearPrevTotalHint` → 아무것도 하지 않음). 상수 `PREV_TOTAL_STORAGE_KEY`·`NEXT_MONTH_SESSION_KEY`·`NEXT_MONTH_STARTED_KEY`·`NEXT_MONTH_SESSION_TTL_MS` 는 ADR 값이다. `git grep -n "addEventListener(\"storage\"" -- apps/web/lib/analytics.ts` 는 지금처럼 `subscribeConsent` 안 한 줄뿐이다. |
| V5 | 1 | static | 워커가 batch 끝(커밋 뒤)에 `git diff --name-only origin/epic/multi-unit-utility-splitter-i5...HEAD` 와 `git status --short` 를 돌려 `apps/web/` 아래 경로가 2절 여섯 파일뿐이고 그 가운데 `lib/notice.ts`·`lib/print.ts` 가 없음을 6절에 붙인다. `apps/web/components/`·`apps/web/app/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 보이면 red. `.planning/` 아래 이 구현 문서는 판정에서 뺀다(A5) | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 의 경로가 `apps/web/lib/` 아래뿐이고 그 가운데 `apps/web/lib/notice.ts`·`apps/web/lib/print.ts` 가 없다(`apps/web/components/`·`apps/web/app/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다). |

`device` 를 받은 V 는 없다. `out-of-scope` 로 뺀 V 도 없다. V4 는 행 둘이다. 이름·타입·기본값·상수·`storage` 리스너 줄 수는 `tsc` 와 명령 검사(static)가 받고, 같은 탭 호출이 `this_tab` 을 넘기는지는 `analytics.test.ts` 가 받는다. V5 의 `static` 은 「그 검사가 실제로 있어야 한다」 조건을 task 에 적힌 `git diff` 명령으로 채운 것이다.

## 5. 리스크·트레이드오프

- 리스크 1: `setConsent` 가 리스너를 `(consent, "this_tab")` 으로 불러 `analytics.test.ts` 135행 `toHaveBeenCalledWith("granted")` 가 red 가 된다. 대응: 영향은 그 한 단언뿐이다(`onConsentChange` 호출 지점을 Grep 으로 모두 확인: `analytics.test.ts` 114·128행, `moveout-calculator.tsx` 220행). 114행은 인자 하나로 받아 green 이고 220행은 인자 하나 리스너라 컴파일되고 동작이 같다. 같은 batch 에서 135행 인자만 고친다(판정 요약 1).
- 리스크 2: 안 쓰는 매개변수나 빈 본문이 lint 에 걸려 V1 이 진다. 대응: `_` 접두(A2), 빈 본문에 주석. 규칙을 끄지 않는다. 선택 인자 `_now?: Date` 는 기본값 인자가 없어 걸릴 일이 적다.
- 리스크 3: Key 2개를 옮겨 적다 철자를 틀린다. `deriveName` 시험은 이름과 값이 서로 맞는지만 보므로 값 자체의 오타는 못 잡는다. 대응: 값은 context 3절 표에서 복사하고, 이번 묶음 접미 목록 시험이 `01.prev_total_hint`·`01.total_wait` 를 맞댄다.
- 리스크 4: 스텁 `startNextMonth` 가 `base` 를 그대로 돌려줘 TASK-0d 의 인수 시험(TC-002 등)이 스텁 위에서 red 로 시작한다. 대응: 의도된 흐름이다(task N절). 화면은 이 task 에서 새 함수를 부르지 않아 동작에 닿지 않는다.
- 리스크 5(fan-in): 공용 심볼 수정은 둘이다. `analytics.ts` 는 `onConsentChange` 리스너 타입을 넓히고 `AnalyticsEvent` 에 항목 셋을 더한다. `uxKeys` 는 키 2개를 더한다. 나머지는 신규 export 라 기존 caller 가 없다. `lib/analytics`·`lib/storage`·`lib/split`·`lib/ux-keys` 를 import 하는 파일은 `apps/web` 아래 41개다(Grep 개수 집계, 시험·`e2e` 포함). caller 5곳 이상이지만 모두 새 필드·export·합집합 항목을 더할 뿐이고 기존 이름·값·시그니처를 깨지 않는다. `onConsentChange` 자체의 caller 는 위 셋 뿐이고 모두 호환된다. 호환 여부는 V1 의 전체 `tsc --noEmit` 이 받는다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 qmd 색인이 0 documents 다. 대조군: 알려진 호출 `moveout-calculator.tsx` 220행의 `onConsentChange` 가 같은 Grep 에 잡혔다.
- 트레이드오프: 스텁 본문을 시험하지 않는다. TASK-1·2 가 본문을 채우면 곧 빨개질 시험이고 결함 종류 다섯 밖이다. TASK-0d 인수 시험이 이 스텁 위에서 red 로 시작해 TASK-1·2 가 green 으로 바꾸는 흐름이 본문 판정을 이어받는다. V4 본문 항목은 줄 대 줄 대조 기록(6절)에만 남는다.
- 트레이드오프: `analytics.test.ts` 135행을 고치는 것은 task 2절 「컴파일만 맞춘다」·V2 「기존 기대값은 바뀌지 않는다」 보다 한 걸음 더 간다. 안 고치면 같은 탭 `this_tab` 호출(task 2절)과 V2 green 이 함께 만족되지 않는다. 원문 인자 의미는 그대로(같은 탭 동의 값 `"granted"`)이고 둘째 인자만 새 호출 꼴로 맞춘다.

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
| 1 | 게이트: `GATE_VERIFY_RESULT=green checks=6 sha=659f7bc tree=3d06275a8730ac2235bed32dc4a56704bbe17f6c tests=unset` (npm ci, eslint, tsc --noEmit, vitest, npm run build 모두 ok)<br>V1 충족 · static eslint·tsc 래퍼 게이트 ok<br>V2 충족 · unit apps/web/lib/ux-keys.test.ts(101·53·38·8·2, 접미 목록 순서), apps/web/lib/analytics.test.ts 135행 인자만 `("granted", "this_tab")` 으로 고침(판정 요약 1), storage.test.ts·split.test.ts 기대값 변경 없음. 래퍼 vitest 명령이 CIC-0018 명령과 같은 문자열<br>V3 충족 · static npm run build ok<br>V4 충족 · static tsc ok + 줄 대 줄 대조(아래), unit analytics.test.ts 135행(`this_tab` 호출 꼴)<br>V5 충족 · static `git diff --name-only origin/epic/multi-unit-utility-splitter-i5` 출력 여섯 줄 모두 `apps/web/lib/` 아래: analytics.test.ts, analytics.ts, split.ts, storage.ts, ux-keys.test.ts, ux-keys.ts. notice.ts·print.ts·components·app·test·e2e·.github·package.json 없음. 추적 안 된 파일은 `.planning/` 아래 이 구현 문서와 편집 경계 파일뿐<br>V4 줄 대 줄 대조(context 1·2절): 상수 `PREV_TOTAL_STORAGE_KEY="muus.prev_total.v1"`, `NEXT_MONTH_SESSION_KEY="muus.next_month_start.v1"`, `NEXT_MONTH_STARTED_KEY="muus.next_month_started.v1"`, `NEXT_MONTH_SESSION_TTL_MS=30 * 60 * 1000` 같음. `PrevTotalHint{month:string;total:number}`·`NextMonthStart{input:SettlementInput;prevTotal:number\|null}`·`ConsentOrigin="this_tab"\|"other_tab"` 같음. `startNextMonth(base)`→`{ input: base, prevTotal: null }`, `loadPrevTotalHint`·`prevTotalHintFor`→`null`, `isAwaitingBillTotal`·`hasRecentNextMonthStart`·`hasNextMonthStarted`→`false`, `savePrevTotalHint`·`clearPrevTotalHint`·`trackNextMonthStart`·`recordFirstNotice` 본문은 주석뿐 같음. `onConsentChange` 리스너 타입 `(consent: Consent, origin: ConsentOrigin) => void`, `setConsent` 가 `"this_tab"` 으로 부름. `AnalyticsEvent` 에 `next_month_start`·`next_month_notice_generate`·`next_month_pricing_view` 셋을 더함(params 같음). `uxKeys` 새 Key 2개 이름·값 context 3절 표와 같음<br>`git grep -n "addEventListener(\"storage\"" -- apps/web/lib/analytics.ts` 출력: `apps/web/lib/analytics.ts:131:  window.addEventListener("storage", onStorage);` (`subscribeConsent` 안 한 줄뿐) | 공용 심볼 변경: `onConsentChange` 리스너 타입 넓힘, `AnalyticsEvent` 항목 셋 추가, `uxKeys` Key 2개 추가. skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 qmd 색인이 0 documents 라 호출하지 못했다. 대체로 단일 파일 Grep 으로 `onConsentChange` 호출 지점 셋(analytics.test.ts 둘, moveout-calculator.tsx 220행 인자 하나 리스너)을 확인했고 전체 tsc 가 받는다 | 1) `uxKeys` 에서 `multiUnitUtilitySplitterI501TotalWait` 를 임시로 뺌 → `ux-keys.test.ts` 5건 red(전체 101개, 묶음 합, 이번 묶음 2개·화면 01 2개·접미 목록), 복원 뒤 green<br>2) `setConsent` 호출을 `listener(consent)` 로 임시로 되돌림 → `analytics.test.ts` 135행 `toHaveBeenCalledWith("granted", "this_tab")` red, 복원 뒤 green | - 테스트: apps/web/lib/ux-keys.test.ts ← V2 — 케이스 7개(새로 쓴 것 4개, 고친 것 3개) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 레지스트리 정합 시험이라 결함 종류 다섯에 들지 않고 task V2 가 이름·개수·순서를 직접 요구해 남긴다<br>- 테스트: apps/web/lib/analytics.test.ts ← V4 — 케이스 1개(기존 단언의 인자만 고침) / 화면 동작 0·나머지 0, 같은 탭 `setConsent` 가 `this_tab` 을 넘기는 호출 꼴 판정<br>- 테스트 이름: 제목 4개(새 describe 의 `it` 4개)와 고친 제목 2개를 korean-writing-style §1 로 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2 대응. 스텁 본문은 TASK-1·2 가 채우면 빨개질 시험이라 쓰지 않음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 영향 파일은 6개(전부 수정)다. 한 batch 에 모두 든다(오케스트레이터 지시, 3절 분할 근거).
- 이 task 는 화면을 바꾸지 않는 스캐폴드라 일반 PR 이지만, 판정 요약 1번(`analytics.test.ts` 135행 인자 변경)이 task V2 와 다르게 가므로 무인 PR 은 draft 로 보낸다.
- `trackNoticeGenerate`(`lib/notice.ts`)에 `recordFirstNotice` 를 잇지 않는 까닭: 지금 동작(동의 granted 일 때만 남김)이 TC-010 baseline 이다. TASK-1 이 판단을 이 함수로 옮기며 잇는다.
- `startNextMonth` 스텁이 `nextMonthInput` 결과가 아니라 `base` 를 그대로 돌려주는 까닭: 지금 `nextMonthInput` 이 이미 `billTotal: null` 을 둬서 그것을 돌려주면 TC-002 의 `input` 단언이 스텁에서 맞는다(task N절). 구현은 context 1절 표대로 `base` 를 그대로 돌려준다.
