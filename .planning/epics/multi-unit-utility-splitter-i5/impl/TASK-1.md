<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0a.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 정산 입력 화면 지난달 총액 참고 문구·총액 대기·`next_month_start` 와 파생 이벤트·첫 안내문 시각 함수(UX-i5-01)

## 판정 요약

- 만드는 것: TASK-0a 가 비워 둔 스텁 열 개(`storage.ts` 다섯, `split.ts` 하나, `analytics.ts` 넷)를 채우고, 정산 입력 화면에 참고 문구(`i5.01.prev_total_hint`)와 총액 대기 문장(`i5.01.total_wait`)을 단다. 「다음 달 정산 시작」 이 표지를 저장하고 `next_month_start` 를 보내며, 안내문·가격 화면 이벤트 뒤에 파생 이벤트를 붙인다. 첫 안내문 시각 판단은 `recordFirstNotice` 한 곳으로 모은다. batch 3개.
- 지금 판정할 것:
  - `isAwaitingBillTotal` 은 ADR-0005 6절 표기(`splitBill({ ...input, billTotal: 0 }).ok`)가 아니라 `billTotal: 1` 로 부른다. `splitBill` 은 총액 0 을 `incomplete` 로 돌려(`split.ts` 95~101줄, `split.test.ts` 「총액 0원이면 금액을 숨기고」) 표기대로면 늘 false 라 V1 의 TC-004(대기 입력에 true)를 못 맞춘다. 의도(총액 칸 말고는 다 들어온 입력)는 같고 V·TC 를 따른다. ADR 본문 표기 정정은 Product 저장소 몫이라 이 task 밖이다(Notes).
  - 표지 두 개(`muus.next_month_start.v1`·`muus.next_month_started.v1`)는 `getConsent() === 'granted'` 만이 아니라 `track` 과 같은 `canTrack()`(동의 + 측정 ID)일 때 쓴다. ADR 2절의 「실제로 보낸 경우에만 표지를 쓴다」를 따른 해석이고, 측정 ID 가 없는 빌드에서 이벤트 없이 표지만 남아 MET 분모·분자가 어긋나는 것을 막는다. TC-007 은 측정 ID 를 주고 돌아 맞다. `recordFirstNotice` 는 지금 동작 그대로 `getConsent()` 만 본다(TC-011 이 측정 ID 없이 돈다).
  - brief 4.1 과 다른 곳(구현 모양): 시안 문장은 「2열 격자의 왼쪽 칸 안」 이지만 지금 총액 칸은 한 열 폼의 한 칸(`settlement-form.tsx` 339~360줄)이라 격자가 없다. 문구는 총액 칸 묶음 `div` 안, 칸 바로 아래에 둔다(칸 너비를 넘지 않는다는 뜻은 그대로다). 동작·문구·Key 는 시안과 같다.
- 남은 위험: (1) 30분 안 규칙이 느린 사용자를 빼 MET-01 분자가 작다(ADR-0005 3절, task Notes). (2) 총액 대기 문장은 삽입 때 `role=status` 로 읽히는 정도가 브라우저·스크린 리더마다 다르다(notice-card 의 「복사했습니다」 와 달리 항상 있는 aria-live 감싸개를 두지 않는다. UX-i5-01 명세가 요소에 `role=status` 만 요구). (3) 화면 widget 시험은 jsdom 에서 `next/link`·`ResizeObserver` 가 걸릴 수 있다(5절). (4) `verify_gate_mapping.py` 는 이 세션에 Bash 권한이 없어 돌리지 못했다. 표는 스크립트 규칙(V 칸 `V{n}`, 게이트 다섯 값, 표 한 개)대로 손으로 맞췄다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1·4.6·4.7절, context 사본(TASK-1·0a 2절·0d 2절)뿐이다. 코드 읽기는 `qmd` 색인이 0건이라 Grep·Read 로 했고 graphify 는 MCP 연결 실패(CONNECTION_CLOSED)라 쓰지 못했다.
- A2: 컨테이너: 새 화면·모달·라우트를 띄우지 않는다. 참고 문구와 대기 문장은 UX-i5-01 이 정한 대로 기존 정산 입력 화면 안 요소 둘이다(별도 라우트·바텀시트 대안은 명세가 배제: 문구가 칸과 같은 시야에 있어야 이번 달 총액과 견준다). 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: 인수 시험(`test/acceptance/i5-*.test.ts`, `e2e/acceptance/i5-*.spec.ts`)과 도우미(`e2e/support/app.ts`, `test/acceptance/support/i5-base.ts`)는 QA 소유라 고치지 않는다. 안 맞으면 구현을 고치고, 시험 쪽이 틀렸다고 보이면 고치지 않고 보고한다.
- A4: `hasRecentNextMonthStart(now)` 는 `now - 표지 시각 <= NEXT_MONTH_SESSION_TTL_MS`(30분 정확히는 true, 1밀리초 넘으면 false)이고 표지가 없거나 시각 글자가 아니면 false 다. 시험(29분·31분)은 경계 양옆을 건드리지 않아 포함 여부는 이 문서가 정한다.
- A5: 참고 문구 표지는 화면 상태 `prevHint`(`PrevTotalHint` 또는 null)로 들고 초기값을 `initialState(hydrated)` 에서 `hydrated` 일 때만 `loadPrevTotalHint()` 로 읽는다(서버 HTML 은 비운다). 보이는 값은 렌더마다 `prevTotalHintFor(prevHint, currentInput.month)` 로 얻는다. 저장소를 못 쓰면 이번 화면 동안은 상태로 보이고 새로 고치면 사라진다(ADR 「조용히 건너뛴다」).
- A6: 「다음 달 정산 시작」 의 `saveDraft` 는 지금처럼 `useEffect([hydrated, form])` 가 맡는다(ADR 6절의 `saveDraft(input)` 와 결과가 같다). 핸들러에서 따로 부르지 않는다.
- A7: 이 task 의 단위 시험은 `test-conventions.md` 「쓰지 않는 것」대로 분석 이벤트를 보낼지 가르는 판정(`trackNoticeGenerate` 의 파생 이벤트, `pricing-view.tsx` 의 `next_month_pricing_view`, `trackNextMonthStart` 의 이벤트 전송)에 새 단위 시험을 쓰지 않는다. 그 몫은 인수 시험 TC-006~009 가 받는다. 표지·시각·경계·조건부 렌더는 시험을 쓴다.
- A8: `lib/print.ts`·`components/notice-card.tsx` 는 `trackNoticeGenerate` 를 그대로 부르므로 고치지 않는다. `window.print()` 앞 이벤트 순서는 `printNotices` 가 그대로 지킨다.
- A9: 게이트 래퍼(`ultra.config.json` `gates`)는 `test/acceptance/**`·`e2e/**` 를 돌리지 않는다. V1~V3·V5 의 인수 시험은 task 의 손 명령(Firestore 에뮬레이터 감싸기)으로 돌린다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/storage.ts` | 수정 | 스텁 다섯(`startNextMonth`·`savePrevTotalHint`·`loadPrevTotalHint`·`clearPrevTotalHint`·`prevTotalHintFor`) 본문. 저장소 예외는 삼킨다 | read |
| `apps/web/lib/storage.test.ts` | 수정 | 표지 쓰기·읽기 거부·꼴 틀림 경우(V4) | read |
| `apps/web/lib/split.ts` | 수정 | `isAwaitingBillTotal` 본문(`billTotal: 1` 로 `splitBill`) | read |
| `apps/web/lib/split.test.ts` | 수정 | 대기 판정 경우(눈금 하나 빔·눈금 줄어듦·총액 0원, V4) | read |
| `apps/web/lib/analytics.ts` | 수정 | 다음 달 함수 넷 본문(`trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`). 동의 리스너 자리(96~147줄)는 TASK-2 몫이라 건드리지 않는다 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 30분 경계·시각 글자 아님·`recordFirstNotice` 동의 전·거절·이미 있음·저장소 거부(V4). 새 describe 를 파일 끝에 붙인다 | read |
| `apps/web/lib/notice.ts` | 수정 | `trackNoticeGenerate` 가 `recordFirstNotice()` 를 부르고 `hasRecentNextMonthStart()` 면 `next_month_notice_generate` 를 같은 params 로 보낸다 | read |
| `apps/web/components/pricing-view.tsx` | 수정 | 마운트 `pricing_view`(page·moveout) 뒤 `hasNextMonthStarted()` 면 `next_month_pricing_view`(같은 source) | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | 지역 `startNextMonth` 를 lib 함수로 교체, 참고 문구·대기 문장·`aria-describedby`, 불러오기 때 표지 지우기, 한도 창 `pricing_view` 뒤 파생 이벤트 | read |
| `apps/web/components/settlement/settlement-form.test.ts` | 신규 | 참고 문구·대기 문장 조건부 렌더와 「다음 달 정산 시작」 뒤 표지(V2 widget). 같은 폴더에 `form-state.test.ts` 가 있다 | read |

**손대지 말 것** (확인만 하고 고치지 않는다):

- 범위 밖: `components/consent-banner.tsx`, `components/moveout-calculator.tsx`, `app/moveout/**`, `lib/settlement-file.ts`, `components/settlement-file-bar.tsx`, `lib/ux-keys.ts`(Key 2개는 이미 있다, 218~221줄), `lib/analytics.ts` 의 `onConsentChange`·`setConsent`·`subscribeConsent`·`storage` 리스너 자리(TASK-2), `splitBill`·`SplitError`·`nextMonthInput`·`SettlementInput`, 안내문 본문·인쇄 쪽 나눔, 사이트맵·llms.txt·메타, 인수 시험·시험 설정·CI 정의·패키지. V8 이 diff 로 확인한다.
- 그대로 둘 호출자: `lib/print.ts`(5줄), `components/notice-card.tsx`(45줄), `components/notice-card.test.ts`(green 만 본다), `components/settlement/{bottom-bar,unit-row,limit-dialog,form-state}.tsx·ts`, `lib/format.ts`(`formatWon` 만 쓴다).
- 회귀 지점: 1·2차 「다음 달 정산 시작」(지난달 눈금 채우기·총액 비우기·월 올리기)과 `hasSaved`, 4차 `monthBlocked`, `calc_start`·`moveout_main_calc_start`·`cycle_return`·`unit_limit_hit`·`pricing_view`·`moveout_pricing_view`·`moveout_calc_pricing_view`·`notice_generate` 의 이름·params·횟수, 첫 안내문 시각이 동의 granted 일 때만 한 번 남는 동작(TC-010 baseline), 인쇄 순서(이벤트 다음 `window.print()`).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지난달 총액 표지와 총액 대기 판정(lib) | `lib/storage.ts`, `lib/storage.test.ts`, `lib/split.ts`, `lib/split.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5 --only apps/web/lib/storage.test.ts --only apps/web/lib/split.test.ts` |
| 2 | 다음 달 시작 표지·첫 안내문 시각 함수와 안내문·가격 파생 이벤트 배선 | `lib/analytics.ts`, `lib/analytics.test.ts`, `lib/notice.ts`, `components/pricing-view.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5 --only apps/web/lib/analytics.test.ts --only apps/web/lib/notice.test.ts --only apps/web/components/notice-card.test.ts --only apps/web/test/acceptance/i5-next-month.test.ts` |
| 3 | 정산 입력 화면: 참고 문구·총액 대기·시작 이벤트(UX-i5-01) | `components/settlement/settlement-form.tsx`, `components/settlement/settlement-form.test.ts` | `--only apps/web/components/settlement/settlement-form.test.ts` 로 중간 확인, 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5`(`--only` 없이) 한 번, 이어 V2·V3·V5 손 명령 |

경로는 모두 `apps/web/` 아래다(표에서 `apps/web/` 를 줄여 적었다). 결함 종류 다섯을 새로 쓰는 batch 마다 새 시험을 포함 파일에 넣었다: batch 1 은 null·빈값(총액 null 대 0)·경계, batch 2 는 경계(30분)·판정 순서(동의 → 빈 칸), batch 3 은 화면 동작 판정(조건부 렌더).

batch 1 의 `--only` 에 인수 시험 파일을 넣지 않는다. `test/acceptance/i5-next-month.test.ts` 는 TC-007·011 이 batch 2 전까지 red 라 파일 전체가 red 로 나온다. TC-002·004(batch 1 몫)는 batch 2 끝에서 그 파일을 한 번에 본다.

### batch 1 상세

`lib/storage.ts` (스텁 주석 「스텁: TASK-1 이 채운다」 는 지운다)

- `startNextMonth(base)`: `{ input: { ...nextMonthInput(base), billTotal: null }, prevTotal: base.billTotal }`. 순수 함수이고 `base` 를 바꾸지 않는다(`nextMonthInput` 이 새 객체를 만든다).
- `savePrevTotalHint(hint)`: `localStorage.setItem(PREV_TOTAL_STORAGE_KEY, JSON.stringify({ month: hint.month, total: hint.total }))`. `try/catch` 로 삼킨다.
- `loadPrevTotalHint()`: 키가 없으면 null. JSON 이 아니거나 `typeof month !== "string"` 이거나 `total` 이 유한한 숫자가 아니면 null. 읽기 거부도 null. 값은 `{ month, total }` 만 돌려준다.
- `clearPrevTotalHint()`: `localStorage.removeItem`, `try/catch`.
- `prevTotalHintFor(hint, month)`: `hint !== null && hint.month === month ? hint.total : null`.

`lib/split.ts`

- `isAwaitingBillTotal(input)`: `input.billTotal === null && splitBill({ ...input, billTotal: 1 }).ok`. 위 주석에 「0 은 splitBill 이 incomplete 로 보므로 양수 하나로 총액 말고 나머지가 온전한지만 본다」 를 한 줄 적는다. 총액 칸에 0 이 들어 있으면(`billTotal === 0`) null 이 아니라 false 다. `splitBill`·`SplitError` 는 바꾸지 않는다.

시험 경우 (한 테스트 한 시나리오)

- `storage.test.ts`(새 describe 「지난달 총액 표지」, `vi.restoreAllMocks` 는 파일 `afterEach` 가 이미 부른다):
  - 쓰기를 거부하는 저장소에서 `savePrevTotalHint`·`clearPrevTotalHint` 가 던지지 않는다.
  - 읽기를 거부하는 저장소에서 `loadPrevTotalHint` 가 null 이다(먼저 정상 저장한 뒤 `getItem` 을 막는다).
  - 꼴이 틀린 값 — `total` 이 문자열, `month` 가 숫자 — 을 넣으면 `loadPrevTotalHint` 가 null 이다(TC-002 가 이미 보는 `not json`·`total` 없음은 되풀이하지 않는다).
- `split.test.ts`(새 describe `isAwaitingBillTotal`, 기존 `inputOf`·`THREE_UNITS` 를 쓴다):
  - 총액이 null 이고 이번 달 눈금이 다 있으면 true 다.
  - 같은 입력에 총액을 넣으면 false 다(양성 대조).
  - 이번 달 눈금 하나가 비면 false 다(V4).
  - 한 호실 이번 달 눈금이 지난달보다 작으면 false 다(V4).
  - 총액 칸에 0 이 들어 있으면 false 다(null 과 0 의 경계).

### batch 2 상세

`lib/analytics.ts` — 스텁 넷 본문만 바꾼다. 기존 `canTrack()`·`track` 을 쓴다.

- `trackNextMonthStart(prevTotalHint, now = new Date())`: `if (!canTrack()) return;` → `track({ name: "next_month_start", params: { prev_total_hint: prevTotalHint } })` → 같은 `now.toISOString()` 을 `sessionStorage[NEXT_MONTH_SESSION_KEY]` 와 `localStorage[NEXT_MONTH_STARTED_KEY]` 에 쓴다. 두 쓰기는 각자 `try/catch` 로 하나가 막혀도 다른 하나를 쓴다. 금액·눈금·호실 이름은 params 에 싣지 않는다.
- `hasRecentNextMonthStart(now = new Date())`: 세션 표지를 읽어 `Date.parse` 가 NaN 이면 false, 아니면 `now.getTime() - 시각 <= NEXT_MONTH_SESSION_TTL_MS`. 지우지 않는다. 동의·측정 ID 를 보지 않는다(TC-008 이 표지만 심은 컨텍스트에서 true 를 기대한다).
- `hasNextMonthStarted()`: `localStorage.getItem(NEXT_MONTH_STARTED_KEY) !== null`, 읽기 거부는 false.
- `recordFirstNotice(now = new Date())`: `getConsent() !== "granted"` 면 return, `FIRST_NOTICE_STORAGE_KEY` 가 null 일 때만 `now.toISOString()` 을 쓴다. `try/catch`. 측정 ID 는 보지 않는다.

`lib/notice.ts`

- `trackNoticeGenerate(format, units)` 를 `recordFirstNotice(); const params = { format, units }; track({ name: "notice_generate", params }); if (hasRecentNextMonthStart()) track({ name: "next_month_notice_generate", params });` 로 바꾼다. import 는 `hasRecentNextMonthStart`·`recordFirstNotice`·`track` 으로 줄이고(`FIRST_NOTICE_STORAGE_KEY`·`getConsent` 는 안 쓰면 지운다) 위 주석 「동의해서 이벤트가 나가는 때만…」 을 새 동작에 맞게 고친다. 복사 실패 때는 `NoticeCard` 가 이 함수를 안 부르므로 두 이벤트 모두 없다(TC-008 끝 장면).

`components/pricing-view.tsx`

- 마운트 효과를 `const viewSource = source === "moveout" ? "moveout" : "page"` 로 두고 `track(pricing_view)` 바로 뒤 `if (hasNextMonthStarted()) track({ name: "next_month_pricing_view", params: { source: viewSource } })` 를 더한다. `moveout_pricing_view`·`moveout_calc_pricing_view` 의 순서·조건은 그대로다. `hasNextMonthStarted` 는 `lib/analytics` 에서 import 한다.

시험 경우 (`analytics.test.ts` 새 describe 들. 이 파일 `beforeEach` 는 `localStorage.clear()` 만 하므로 새 describe 의 `beforeEach` 에서 `sessionStorage.clear()` 도 한다. 측정 ID 는 파일 `beforeEach` 가 이미 `G-TEST123` 으로 준다):

- 세션 표지가 정확히 30분 전이면 `hasRecentNextMonthStart` 가 true 다.
- 세션 표지가 30분 1밀리초 전이면 false 다(경계 양옆 한 쌍).
- 세션 표지가 시각 글자가 아니면 false 다(null·빈값).
- `recordFirstNotice` 는 동의를 정하지 않았으면 시각을 쓰지 않는다 / 거절했으면 쓰지 않는다 / 동의하고 비어 있으면 `now` 의 ISO 를 쓴다(양성 대조) / 이미 값이 있으면 동의해도 그대로 둔다(V4). 각각 한 테스트.
- 측정 ID 가 비어 있으면 동의해도 `trackNextMonthStart` 가 두 표지를 쓰지 않고 `hasNextMonthStarted` 가 false 다.
- `setItem` 을 거부하는 저장소에서 `trackNextMonthStart`·`recordFirstNotice` 가 던지지 않고, `getItem` 을 거부하면 `hasRecentNextMonthStart`·`hasNextMonthStarted` 가 던지지 않고 false 다(동의는 먼저 `setConsent("granted")` 로 저장해 두고 `setItem` 만 막는다).

`notice.test.ts`·`notice-card.test.ts` 는 고치지 않고 green 만 본다(A7).

### batch 3 상세

`components/settlement/settlement-form.tsx`

- import: `lib/analytics` 에 `hasNextMonthStarted`·`trackNextMonthStart`, `lib/split` 에 `isAwaitingBillTotal`, `lib/storage` 에 `clearPrevTotalHint`·`loadPrevTotalHint`·`prevTotalHintFor`·`savePrevTotalHint`·`startNextMonth`·`type PrevTotalHint` 를 더하고 `nextMonthInput` import 는 지운다(쓰는 곳이 지역 함수뿐이다).
- 이름 겹침: 지역 `function startNextMonth()` 를 `handleStartNextMonth()` 로 바꾸고 버튼 `onClick` 도 따라 바꾼다(lib 함수는 원래 이름으로 import).
- `initialState` 반환에 `prevHint: PrevTotalHint | null` 을 더한다(`hydrated` 일 때만 `loadPrevTotalHint()`). `const [prevHint, setPrevHint] = useState(initial.prevHint)`.
- `handleStartNextMonth`: `setMonthBlocked(false)` 는 지금처럼 먼저 부른다. `loadSettlement()` 가 null 이면 거기서 끝(이벤트·표지 없음). 있으면 `const { input, prevTotal } = startNextMonth(saved)` → `setForm(fromInput(input))` → `prevTotal !== null` 이면 `{ month: input.month, total: prevTotal }` 로 `savePrevTotalHint` 와 `setPrevHint`, 아니면 `clearPrevTotalHint()` 와 `setPrevHint(null)` → `trackNextMonthStart(prevTotal !== null ? "shown" : "none")`. 포커스는 옮기지 않는다(`monthRef.focus()` 호출 없음).
- `importSettlement`: 맨 앞쪽에서 `clearPrevTotalHint(); setPrevHint(null);` 를 부른다(`SettlementFileBar` 가 검사 통과 때만 `onImport` 를 부르므로 성공 때만이다).
- `addUnit` 한도 창: `track(pricing_view, dialog)` 바로 뒤 `if (hasNextMonthStarted()) track({ name: "next_month_pricing_view", params: { source: "dialog" } })`.
- 파생 값: `const prevTotal = prevTotalHintFor(prevHint, currentInput.month); const awaitingTotal = isAwaitingBillTotal(currentInput);` 와 id 둘(`${id}-prev-total`, `${id}-total-wait`). 총액 칸 `aria-describedby` 는 `[prevTotal !== null ? 참고id : null, awaitingTotal ? 대기id : null]` 에서 null 을 걸러 공백으로 잇고 비면 `undefined`. `aria-invalid`·오류 테두리는 총액 칸에 더하지 않는다.
- 참고 문구 `<p>`: 총액 칸 `input` 바로 뒤(같은 `flex flex-col gap-1` 묶음 안). 3.2절 표 참고.
- 대기 문장 `<p>`: 호실 `<ul>` 을 `<div className="mt-3 rounded-surface bg-raised">` 로 감싸고(`ul` 에서는 `mt-3 rounded-surface bg-raised` 를 빼고 `divide-y divide-divider` 만 둔다) 그 `ul` 바로 뒤에 둔다. 「호실 추가」 버튼은 그 감싸개 밖 그대로다. 눈금 오류 문장(`표시한 칸을 고치면…`)은 `decreasedUnits`·`usageSumExceeded` 일 때 지금처럼 나가고 `isAwaitingBillTotal` 이 false 라 겹치지 않는다.
- `BottomBar` 는 건드리지 않는다. `result` 가 null 이면 이미 「계산 전」 과 비활성이다.

`settlement-form.test.ts`(widget, jsdom, `act`·`createRoot`, `notice-card.test.ts` 와 같은 꼴). 대체하는 것은 둘이다: `vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))` 와 `ResizeObserver`(`BottomDock` 이 부름) 스텁. 분석은 대체하지 않는다(이벤트를 단언하지 않는다). `SettlementForm` 을 `hydrated` 로 직접 그린다. 초기 저장소는 `beforeEach` 에서 `localStorage`·`sessionStorage` 를 비우고 시험마다 심는다(완결 정산은 `lib/storage` 의 `saveSettlement`, draft 는 `saveDraft`, 표지는 `localStorage` 의 `muus.prev_total.v1`). 입력은 `prereg-form.test.ts` 의 `typeEmail` 처럼 원래 value setter 와 `input` 이벤트로 넣는다.

- 같은 달 표지가 있으면 총액 칸 아래 `i5.01.prev_total_hint` 가 「지난달 총액 90,000원」 이고 총액 칸 `aria-describedby` 가 그 id 를 담는다.
- 표지의 달이 정산 월과 다르면 `i5.01.prev_total_hint` 가 없다.
- 이번 달 눈금이 다 있고 총액이 비면 `i5.01.total_wait` 가 role status 로 있고 `i2.01.result_amount` 가 없으며 총액 칸에 `aria-invalid` 가 없고 `aria-describedby` 가 두 id 를 담는다.
- 같은 상태에서 총액을 넣으면 `i5.01.total_wait` 가 사라지고 `i5.01.prev_total_hint` 는 남는다.
- 저장된 정산이 있는 화면에서 「다음 달 정산 시작」 을 누르면 지난달 눈금 칸이 채워지고 「지난달 총액 90,000원」 이 보이며 `muus.prev_total.v1` 에 `{ month, total }` 이 저장된다.
- 총액이 비어 저장된 정산에서 누르면 참고 문구가 없고 남아 있던 `muus.prev_total.v1` 이 지워진다.

jsdom 에서 `next/link` 나 `dialog` 가 막히면 막힌 이유를 보고하고 협력자 셋 이상이 되는 대체를 임의로 늘리지 않는다(`test-conventions.md` 모킹 상한).

### 3.1 인수 시험이 찾는 값 (시험 코드에서 뽑았다. 구현은 정확히 맞춘다)

| 대상 | 시험이 보는 값 | 출처 |
|---|---|---|
| 참고 문구 Key | `[data-ux-key="ux.multi_unit_utility_splitter_i5.01.prev_total_hint"]` 요소가 1개, 글 전체가 `지난달 총액 90,000원`(`toHaveText` 정확 일치), `id` 가 있다. 요소 안과 조상에 `button`·`a` 가 없고 눌러도 총액 칸 값은 빈 문자열 그대로, 총액 칸 `placeholder` 에 `90,000`·`90000` 이 없다 | TC-001 |
| 참고 문구 수명 | 새로 고친 뒤에도 같은 글, 이번 달 총액 85000 을 넣고 새로 고쳐도 같은 글, 다시 「다음 달 정산 시작」 하면 `지난달 총액 85,000원` 과 정산 월 `2027-01`, `i2.01.bill_month` 를 `2026-11` 로 바꾸면 요소 0개, `i2.01.file_import` 로 불러오면 요소 0개이고 `localStorage['muus.prev_total.v1']` 이 null | TC-001·005 |
| 대기 문장 Key | `[data-ux-key="ux.multi_unit_utility_splitter_i5.01.total_wait"]`: 이번 달 눈금 첫 칸만 넣었을 때 0개, 셋 다 넣으면 1개, 글 전체 `고지서 총액을 넣으면 호실 금액이 나옵니다.`, `role="status"`, `id` 가 있다. 총액 90000 을 넣으면 0개 | TC-003 |
| `i2.01.bill_total` 속성 | `aria-describedby`(공백으로 나눈 id 목록)가 참고 문구 id 를 담고, 대기 중이면 대기 문장 id 도 함께 담는다. 대기 중 `aria-invalid="true"` 가 없다 | TC-001·003 |
| 대기 중 화면 | `i2.01.result_amount`·`i2.01.result_row` 0개, 본문에 `20,000원`·`30,000원`·`40,000원` 이 없다(그래서 대기 문장·참고 문구에 이 금액을 쓰지 않는다), `i2.01.total_amount` 글 `계산 전`, `i2.01.notice_open` `disabled`, `i2.01.reading_error` 0개 | TC-001·003 |
| 총액 뒤 화면 | `i2.01.result_amount` 가 `20,000원`·`30,000원`·`40,000원`, `i2.01.total_amount` 가 `90,000원`, `i2.01.notice_open` 활성 | TC-003 |
| 눈금 오류 우선 | 이번 달 눈금 `1200`·`1300`·`1050` 을 넣고 셋째 칸을 떠나면 `i2.01.reading_error` 가 보이고 `i5.01.total_wait` 는 0개 | TC-003 |
| 저장소 키 | `localStorage['muus.prev_total.v1']` JSON `{ month, total }`, `sessionStorage['muus.next_month_start.v1']`·`localStorage['muus.next_month_started.v1']` 은 `new Date(Date.parse(값)).toISOString() === 값` 인 ISO 글자, `localStorage['muus.first_notice_at.v1']`, `muus.settlement.v1`, `muus.consent.v1` | TC-002·005·006·010 |
| `next_month_start` | 동의 뒤 누를 때마다 `["event","next_month_start",{ prev_total_hint: "shown" }]` 가 정확히 하나씩(`toEqual`, 다른 params 키 없음). 거절·동의 전 누름·나중 동의 모두 0개이고 두 표지 null, 거절 쪽 `googletagmanager.com` 요청 0건 | TC-006 |
| 안내문 파생 | 복사 성공 때 `notice_generate`·`next_month_notice_generate` 가 둘 다 `{ format: "sms", units: 3 }`, 인쇄 때 `{ format: "pdf", units: 3 }` 이고 `window.print` 호출 시점의 `dataLayer` 에 둘 다 이미 있다. 표지 없음·31분 전은 `next_month_notice_generate` 0개, 29분 전은 1개, 복사 거절(`writeText` reject)은 두 이벤트 모두 0개 | TC-008 |
| 가격 파생 | `/pricing` 은 `{ source: "page" }`, `/pricing?source=moveout` 은 `{ source: "moveout" }` 로 `pricing_view`·`next_month_pricing_view` 가 한 번씩. 새 페이지에서도 한 번씩(표지는 localStorage). 시작 안 한 컨텍스트는 `pricing_view` 만, 거절은 둘 다 0개 | TC-009 |
| 첫 안내문 시각 | 동의 전 복사 뒤 null, 동의 뒤 첫 복사 뒤 ISO 가 복사 직전·직후 시각 사이, 이어 인쇄 뒤 같은 값, 거절은 끝까지 null, 미리 심은 `2026-10-01T00:00:00.000Z` 는 그대로 | TC-010 |
| 단위 호출 | `startNextMonth(base)` → `{ input: { ...nextMonthInput(base), billTotal: null }, prevTotal: 90000 }` 이고 `base` 불변, `billTotal: null` 바탕은 `prevTotal: null`. `prevTotalHintFor` 는 같은 달만 값. `savePrevTotalHint` 뒤 키 JSON 이 `{ month, total }`. `isAwaitingBillTotal` 은 대기 입력만 true. `trackNextMonthStart('none', t)` 는 `["event","next_month_start",{ prev_total_hint: "none" }]` 하나와 두 표지, `hasRecentNextMonthStart(t+29분)` true·`(t+31분)` false, 부른 뒤에도 표지가 남고 `NEXT_MONTH_SESSION_TTL_MS === 1800000`. `recordFirstNotice` 는 동의 전·거절에 쓰지 않고 granted 첫 호출에 `t1.toISOString()`, 이후 `t2`·거절 뒤에도 `t1` 그대로 | TC-002·004·007·011 |
| 이미 있는 Key·선택자 | `i2.01.next_month`·`bill_total`·`bill_month`·`unit_row`·`unit_prev`·`unit_curr`·`result_amount`·`result_row`·`total_amount`·`notice_open`·`reading_error`·`file_export`·`file_import`·`import_done`·`consent_reject`, `i2.02.notice_card`·`notice_copy`·`notice_copied`·`notice_copy_error`·`notice_print`·`notice_back`, `i3.01.pricing_link`, 동의 수락 `[data-sdlc-consent=accept]`. 모두 지금 코드에 있고 바꾸지 않는다 | `e2e/support/app.ts`, i5 spec |

### 3.2 디자인·UI 명세 (UX-i5-01, DESIGN.md = brief 4.7절, Tailwind 토큰은 기존 클래스)

| 요소 | 위치 | 클래스·속성 | 규칙 |
|---|---|---|---|
| 지난달 총액 참고 문구 `i5.01.prev_total_hint` | 총액 칸 `input` 바로 아래, 칸 묶음 `div`(`flex flex-col gap-1`) 안 | `<p id data-ux-key className="text-meta break-keep text-ink-muted tabular-nums">`, 글 `지난달 총액 {formatWon(total)}` | 13px(`text-meta`)·ink-muted·tabular. 링크·버튼·`role` 없음. 자리 표시(placeholder)로 넣지 않고 칸 값도 아니다. 총액 칸이 `aria-describedby` 로 잇는다. ink-muted/raised 대비 7.3:1(DESIGN.md) |
| 총액 대기 문장 `i5.01.total_wait` | 호실 목록 바로 아래, 호실 면(`rounded-surface bg-raised`) 안 | `<p id role="status" data-ux-key className="border-t border-divider px-4 py-3 text-label break-keep text-ink-muted">` | 오류 색·아이콘을 쓰지 않는다(기다림이지 틀림이 아니다). 총액이 비어 있고 이번 달 눈금이 다 온전할 때만 있다 |
| 총액 칸 | 기존 | `aria-describedby` 만 더한다. `aria-invalid`·`errorBorderClass` 는 더하지 않는다 | 빈 칸은 틀린 값이 아니라 아직 넣지 않은 값 |
| 하단 바 | 기존 | 변경 없음 | 대기 때 「계산 전」·비활성 「안내문 만들기」(`result` 가 null) |
| 「다음 달 정산 시작」 | 기존 헤더 버튼 | 변경 없음(핸들러만) | 포커스를 옮기지 않는다 |

새 색·크기 토큰을 더하지 않는다(DESIGN.md 5차 줄). 다크는 같은 토큰이라 따로 둘 것이 없다. 이모지·화살표·가운데점 메타 줄을 쓰지 않는다. V6 의 `ui_lint.py` 는 이 클래스들로 통과해야 한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `test/acceptance/i5-next-month.test.ts` 의 TC-002(`startNextMonth`·표지 함수)·TC-004(`isAwaitingBillTotal`)가 green(batch 2 끝에서 파일 전체 확인) | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i5-002·004·007·011 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i5-next-month.test.ts"`. |
| V1 | 2 | integration | 같은 파일의 TC-007(`trackNextMonthStart`·30분 경계)·TC-011(`recordFirstNotice`)이 green. 위 손 명령과 batch 2 `--only` 로 본다 | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i5-002·004·007·011 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i5-next-month.test.ts"`. |
| V2 | 3 | integration | `e2e/acceptance/i5-next-month.spec.ts` 의 TC-001(시작 뒤 참고 문구·두 칸 빔·새로 고침)·TC-003(대기 문장·총액 뒤 금액·눈금 오류 우선)·TC-005(총액 뒤에도 남음·불러오기·월 변경에 사라짐) | 같은 검증의 Playwright 실행에서 TC-i5-001·003·005 가 green 이다(must AC-i5-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month.spec.ts"`. |
| V2 | 3 | widget | `components/settlement/settlement-form.test.ts`: 같은 달 표지에만 참고 문구, 눈금 다 있고 총액 빈 때만 대기 문장(role status·`aria-invalid` 없음·describedby 두 id), 총액을 넣으면 대기 문장만 사라짐, 시작 버튼 뒤 문구·표지 저장 | 같은 검증의 Playwright 실행에서 TC-i5-001·003·005 가 green 이다(must AC-i5-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month.spec.ts"`. |
| V3 | 3 | integration | `e2e/acceptance/i5-next-month-events.spec.ts` TC-006(`next_month_start`)·TC-008(안내문 파생)·TC-009(가격 파생)·TC-010(baseline green 유지). 버튼 핸들러(batch 3)가 있어야 표지가 생겨 TC-006·008·009 가 닿는다 | 같은 실행에서 TC-i5-006(EVT-01)·TC-i5-008(EVT-02·03)·TC-i5-009(EVT-04·05)가 green 이고(must AC-i5-003) TC-i5-010 이 green 그대로다(AC-i5-004). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-next-month-events.spec.ts"`. |
| V4 | 1 | unit | `storage.test.ts`(쓰기·읽기 거부에 던지지 않음·꼴 틀림 null)·`split.test.ts`(`isAwaitingBillTotal` 눈금 하나 빔·눈금 줄어듦·총액 0원·총액 있음 대조) | `cd apps/web && npx vitest run lib/storage.test.ts lib/split.test.ts lib/analytics.test.ts lib/notice.test.ts components/notice-card.test.ts` 가 green 이고, 저장소를 못 쓸 때 표지 함수가 던지지 않는 경우, `isAwaitingBillTotal` 의 눈금 하나 빔·눈금 줄어듦 경우, `recordFirstNotice` 의 동의 전·거절·이미 있음 경우를 각각 본다. |
| V4 | 2 | unit | `analytics.test.ts`(`recordFirstNotice` 동의 전·거절·이미 있음·첫 기록, 30분 경계 한 쌍, 시각 글자 아님, 측정 ID 없음, 저장소 거부에 던지지 않음). `notice.test.ts`·`notice-card.test.ts` 는 고치지 않고 green | `cd apps/web && npx vitest run lib/storage.test.ts lib/split.test.ts lib/analytics.test.ts lib/notice.test.ts components/notice-card.test.ts` 가 green 이고, 저장소를 못 쓸 때 표지 함수가 던지지 않는 경우, `isAwaitingBillTotal` 의 눈금 하나 빔·눈금 줄어듦 경우, `recordFirstNotice` 의 동의 전·거절·이미 있음 경우를 각각 본다. |
| V5 | 3 | integration | batch 3 끝에서 1~4차 인수 시험 포함 전체 실패 0: `npx firebase-tools emulators:exec ... "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5-012"` 와 vitest `test/acceptance`(`i5-consent-tab.test.ts` 제외) | `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5-012"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i5-consent-tab.test.ts'"` 에서 실패가 0 이다(1~4차 인수 시험 포함). |
| V6 | 3 | static | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V7 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5` 가 `GATE_VERIFY_RESULT=green`(eslint·tsc·vitest 단위·빌드 포함 `gates` 전부) | `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V8 | 3 | static | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 결과에 범위 밖 다섯 경로가 없고 `git grep -n "prev_total" -- apps/web/lib/settlement-file.ts` 가 비어 있다 | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 에 `apps/web/components/consent-banner.tsx`·`apps/web/components/moveout-calculator.tsx`·`apps/web/app/moveout/`·`apps/web/lib/settlement-file.ts`·`apps/web/lib/ux-keys.ts` 가 없고, `git grep -n "prev_total" -- apps/web/lib/settlement-file.ts` 의 결과가 없다(정산 파일에 지난달 총액을 담지 않는다). |

## 5. 리스크·트레이드오프

- 리스크: `lib/analytics.ts` 를 TASK-2 도 고친다. 이 task 는 203~228줄 스텁 넷만 바꾸고 `analytics.test.ts` 에는 새 describe 를 파일 끝에 붙여 TASK-2 의 편집 자리(96~147줄, 「동의 값과 구독」 describe)와 겹치지 않게 한다. 둘 다 파일 끝에 붙이면 단순 겹침이라 양쪽을 남긴다.
- 리스크: 공용 심볼 fan-in(graphify skip 사유: MCP 연결 실패 CONNECTION_CLOSED, Grep 으로 대신 셌다). `trackNoticeGenerate` 호출자 2곳(`notice-card.tsx` 45줄, `print.ts` 5줄), 시그니처 불변. `PricingView` 호출자 1곳(`app/pricing/page.tsx`), props 불변. `SettlementForm` 호출자 1곳(`settlement-screen.tsx`), props 불변. storage·split·analytics 의 채우는 스텁은 export 가 이미 있어 import 하는 곳은 이 task 의 파일들과 인수 시험뿐이다. 모두 5곳 이하라 batch 분할이나 호환 전략이 필요 없다(대조군: 같은 Grep 이 `trackNoticeGenerate` 에서 2건을 찾았다).
- 리스크: 총액 칸 `aria-describedby` 에 두 id 가 들어가므로 1~4차 시험이 이 속성을 통째로 견주면 깨진다. 확인한 바로는 `describedByIds(...).toContain` 꼴뿐이다(TASK-0d 문서 A3). V5 가 본다.
- 리스크: 호실 `ul` 을 `div` 로 감싸 DOM 이 한 단계 늘어난다. 시험은 `data-ux-key` 로만 찾아 영향이 없지만 `ui_lint.py`·시각 간격(`mt-3` 위치)은 batch 3 에서 눈으로 한 번 본다(`web_shot.py` 375·1280 폭).
- 리스크: `isAwaitingBillTotal` 의 `billTotal: 1` 은 `splitBill` 이 총액 하한을 바꾸면(예: 1 미만 허용) 같이 봐야 하는 숨은 결합이다. 코드 주석 한 줄과 split 시험의 「총액 0원은 대기가 아니다」 가 그 결합을 문다.
- 리스크: 사용자가 다음 달 정산 중 총액을 늦게 넣어 완결 정산이 안 저장된 채 탭을 닫으면 저장된 정산은 전달 것이고 draft 는 사라진다. 이 task 가 만든 경로가 아니고 1·2차 그대로다. 참고 문구 표지는 같은 달일 때만 보여 다시 「다음 달 정산 시작」 을 누르면 같은 문구가 나온다(ADR 2절 「연달아 누르면」).
- 대응: batch 1·2 는 화면 없이 lib 이라 각자 단위 시험으로 닫고, batch 3 끝에서 인수 시험 전부(V1~V3·V5)와 게이트 래퍼를 한 번 돈다. 한 batch 가 200줄을 넘으면(batch 3 이 가장 크다) `settlement-form.test.ts` 를 별도 커밋으로 나눈다.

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
| 1 | V4 충족 · unit apps/web/lib/storage.test.ts·split.test.ts(래퍼 `--only` green). V1(batch 1 몫 TC-002·004) 충족 · integration apps/web/test/acceptance/i5-next-month.test.ts(batch 1·2 끝 `--only` 한 번에 green) | skip: MCP 연결 실패(CONNECTION_CLOSED). 스텁 본문만 채웠고 export 이름·시그니처 불변이라 호환 문제 없음. Grep 으로 센 호출처는 이 task 파일과 인수 시험뿐 | `prevTotalHintFor` 의 달 비교 제거 → `표지의 달이 같은 달일 때만 총액을 돌려준다` red 확인 후 복원. `isAwaitingBillTotal` 의 `billTotal: 1` 을 0 으로 → `총액이 비어 있고 이번 달 눈금이 모두 있으면 총액을 기다리는 중이다` red 확인 후 복원. 구현 전 red 는 node_modules 가 없어 시작 오류(vitest/config)로만 나와 단언 red 가 아니다(전체 게이트가 `npm ci` 를 한 뒤에야 러너가 돈다) | 테스트: apps/web/lib/storage.test.ts ← V4 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 6·화면 동작 0<br>테스트: apps/web/lib/split.test.ts ← V4 — 케이스 5개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>시험 이름(storage.test.ts, describe 「지난달 총액 표지」): 「지난달 총액이 있는 정산으로 다음 달을 시작하면 그 총액을 돌려주고 원본은 그대로다」·「지난달 총액이 비어 있는 정산으로 다음 달을 시작하면 총액은 null 이다」·「표지의 달이 같은 달일 때만 총액을 돌려준다」·「저장한 표지를 읽으면 달과 총액만 돌려주고 지우면 null 이다」·「총액이 문자열이거나 달이 숫자인 표지는 null 이다」·「저장소가 쓰기를 거부해도 표지를 쓰고 지울 때 예외가 나지 않는다」·「저장소가 읽기를 거부하면 표지는 null 이다」<br>시험 이름(split.test.ts, describe 「isAwaitingBillTotal 총액 대기 판정」): 「총액이 비어 있고 이번 달 눈금이 모두 있으면 총액을 기다리는 중이다」·「같은 입력에 총액이 들어 있으면 기다리는 중이 아니다」·「총액이 비어 있어도 이번 달 눈금 하나가 비어 있으면 기다리는 중이 아니다」·「총액이 비어 있어도 한 호실의 이번 달 눈금이 지난달보다 작으면 기다리는 중이 아니다」·「총액 칸에 0 이 들어 있으면 비어 있는 것이 아니므로 기다리는 중이 아니다」 |
| 2 | V4 충족 · unit apps/web/lib/analytics.test.ts(래퍼 `--only` green, notice.test.ts·notice-card.test.ts 는 고치지 않고 green). V1(batch 2 몫 TC-007·011) 충족 · integration apps/web/test/acceptance/i5-next-month.test.ts(`--only` green). V3(TC-006·008·009 e2e)는 batch 3 의 버튼 핸들러가 있어야 닿아 이 batch 밖 | skip: MCP 연결 실패(CONNECTION_CLOSED). 공용 심볼 시그니처 호환: `trackNextMonthStart`·`hasRecentNextMonthStart`·`recordFirstNotice` 는 `_now?: Date` 에서 `now: Date = new Date()` 로 바뀌었고 호출 모양은 같다. `trackNoticeGenerate` 시그니처 불변(Grep 호출처 2곳: notice-card.tsx, print.ts). `PricingView` props 불변(Grep 호출처 1곳) | 30분 경계 `<=` 를 `<` 로 → `표지를 쓴 지 정확히 30분이 지났으면 아직 30분 안이다` red 확인 후 복원. 구현 전 red 는 batch 1 과 같은 사유(러너 시작 오류)라 단언 red 가 아니다 | 테스트: apps/web/lib/analytics.test.ts ← V4 — 케이스 12개 / 경계값 2·단위 변환 0·판정 순서 5·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응. 분석 이벤트를 보내는지 가르는 판정(`trackNoticeGenerate` 파생·`pricing-view`·`next_month_start` 전송)은 A7 대로 새 단위 시험을 쓰지 않고 인수 시험 TC-006~009 몫<br>주석 문체: 직역·의인화·자리 0건<br>시험 이름(analytics.test.ts, describe 「다음 달 정산 시작 뒤 30분 안 판정」): 「표지를 쓴 지 정확히 30분이 지났으면 아직 30분 안이다」·「표지를 쓴 지 30분에서 1밀리초가 더 지났으면 30분 안이 아니다」·「표지가 없거나 시각 글자가 아니면 30분 안이 아니다」. describe 「다음 달 정산 시작 표지 쓰기」: 「동의했고 측정 ID 가 있으면 두 표지에 같은 시각을 쓴다」·「측정 ID 가 비어 있으면 동의해도 표지를 쓰지 않는다」·「동의하지 않았으면 표지를 쓰지 않는다」·「저장소가 쓰기를 거부해도 표지와 첫 안내문 시각을 쓸 때 예외가 나지 않는다」·「저장소가 읽기를 거부하면 30분 안 판정과 시작 표지 확인이 던지지 않고 false 다」. describe 「첫 안내문 시각 기록」: 「동의를 정하지 않았으면 시각을 쓰지 않는다」·「거절했으면 시각을 쓰지 않는다」·「동의했고 비어 있으면 그 시각을 쓴다」·「이미 값이 있으면 동의해도 그 값을 그대로 둔다」 |
| 3 | V2(widget) 충족 · widget apps/web/components/settlement/settlement-form.test.ts(래퍼 `--only` green 6/6). V7 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6`(npm ci·eslint·tsc·vitest 단위·build·release build). V8 충족 · static `git diff --name-only origin/epic/multi-unit-utility-splitter-i5` 에 범위 밖 다섯 경로 없음, `apps/web/lib/settlement-file.ts` 에 `prev_total` 0건. 미충족(미실행): V2(integration TC-001·003·005)·V3(integration TC-006·008·009·010)·V5(integration 1~5차 인수 시험 전체)·V6(static seo_static·ui_lint) — 이 위임은 게이트를 래퍼로만 돌리고 npm·playwright 를 직접 부르지 못하게 했고 래퍼 `gates` 는 `e2e/**`·`test/acceptance/**` 와 ui_lint 를 돌리지 않는다. 메인이 4절 손 명령으로 돌려야 한다 | skip: export 변경 없음(`SettlementForm` props `{ hydrated }` 그대로, 새 export 없음). graphify MCP 도 연결 실패(CONNECTION_CLOSED) | 구현 뒤 `handleStartNextMonth` 의 else 가지(`clearPrevTotalHint`·`setPrevHint(null)`)와 describedby 의 대기 id 를 지움 → 「총액이 빈 채 저장된 정산에서 …」·「총액이 빈 채 이번 달 눈금 세 칸을 다 넣으면 …」 두 개 red 확인 후 복원. 구현 전 첫 실행은 5 red·1 green(문구가 없다는 음성 시험만 통과) |

메인이 batch 3 뒤에 돌린 인수 시험·정적 검사(2026-11-18, HEAD c7a3f91):

- V5·V2·V3(Playwright): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5-012"` → 54건 중 53 통과, TC-i5-005 하나 실패. TC-i5-001·003·006·008·009·010 은 통과.
- V1·V5(vitest 인수): `... "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i5-consent-tab.test.ts'"` → 13 파일 22건 통과(TC-i5-002·004·007·011 포함).
- V6: `seo_static.py apps/web/out` → `errors=0 warnings=0 rc=0`. `ui_lint.py apps/web` → 출력 없이 종료 코드 0.
- 화면: `web_shot.py --out .shots/TASK-1 /` → 375·1280·375 다크 셋 모두 통과(가로 넘침 없음, 첫 로드 스크롤 0, 콘솔 오류 0). 다음 달 시작·총액 대기 상태는 저장된 정산이 있어야 보여 이 래퍼로 찍지 못했고 Playwright TC-i5-001·003 이 그 동작을 본다.
- 결정 기록(TC-i5-005, QA 소유 시험 수정 요청): `e2e/acceptance/i5-next-month.spec.ts:222` 가 파일을 불러온 뒤 총액 칸 DOM 값을 `"90000"` 으로 단언한다. 총액 칸은 2차부터 `formatThousands` 로 천 단위 쉼표를 찍고(`settlement-form.tsx` 의 `value={formatThousands(form.billTotal)}`, 이번 diff 밖), 같은 칸을 같은 불러오기 뒤에 보는 2차 인수 시험 `e2e/acceptance/i2-settlement.spec.ts:133` 은 `"90,000"` 을 단언하고 통과한다. 테스트 계획 원문(`context/TASK-0d.md` 2절 TC-i5-005)은 「`i2.01.bill_total` 값이 90000 이다」 로 수 값을 적었고 표시 꼴은 정하지 않았다. 그래서 시험이 2차 표시 규칙과 다른 문자열을 단언하는 것으로 판단했다(엔지니어 쪽 (나) 경우). 구현을 쉼표 없이 바꾸면 i2 TC-009 가 깨진다. 임시 탐침으로 222줄만 `"90,000"` 으로 바꾸면 i5 Playwright 두 파일 7건이 모두 통과했고 탐침은 되돌렸다(커밋하지 않음). 테스트: apps/web/components/settlement/settlement-form.test.ts ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 5<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 정산 월 변경·파일 불러오기로 문구가 사라지는 경우는 `prevTotalHintFor` 단위 시험(batch 1)과 e2e TC-005 몫이라 쓰지 않았다<br>모킹: 대체 협력자 2개(`next/navigation` 의 `useRouter`, `ResizeObserver` 전역) — 상한 3 미만. 분석·저장소는 실제 모듈<br>주석 문체: 직역·의인화·자리 0건(`settlement-form.tsx` 의 「남기고, 비어 있으면」 연결어미 뒤 쉼표를 지움)<br>시험 이름: 「정산 월과 같은 달의 지난달 총액이 저장된 화면을 열면 총액 칸 아래 「지난달 총액 90,000원」 이 보이고 총액 칸이 그 문구를 설명으로 잇는다」·「저장된 지난달 총액의 달이 정산 월과 다르면 화면을 열어도 지난달 총액 문구가 없다」·「총액이 빈 채 이번 달 눈금 세 칸을 다 넣으면 호실 금액 대신 총액 대기 문장이 보이고 총액 칸은 오류로 표시되지 않는다」·「총액 대기 중에 총액을 넣으면 대기 문장만 사라지고 지난달 총액 문구는 남는다」·「저장된 정산이 있는 화면에서 「다음 달 정산 시작」 을 누르면 「지난달 총액 90,000원」 이 보이고 새로 고쳐도 보이게 저장된다」·「총액이 빈 채 저장된 정산에서 「다음 달 정산 시작」 을 누르면 지난달 총액 문구가 없고 남아 있던 지난달 총액이 지워진다」 |
- 시험 수정 머지 뒤 재확인(2026-11-18, HEAD 8700456 = 시험 수정 PR #34 와 에픽 브랜치를 합친 PR head): `i5-next-month.spec.ts:223` 이 `"90,000"` 을 단언한다. `emulators:exec … playwright test e2e/acceptance/i5-next-month.spec.ts e2e/acceptance/i5-next-month-events.spec.ts` → 7 passed(TC-i5-001·003·005·006·008·009·010). 게이트 래퍼 `--base origin/epic/multi-unit-utility-splitter-i5` → `GATE_VERIFY_RESULT=green checks=6 sha=8700456`.

- 결정 기록 (2026-11-18, 하네스): `apps/web/e2e/acceptance/i5-next-month.spec.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #34)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

- 착수 지점: (승인 뒤 `/implement` 가 채운다)
- ADR-0005 6절의 `isAwaitingBillTotal` 표기(`billTotal: 0`)는 `splitBill` 동작과 어긋난다. 구현은 `billTotal: 1` 로 가고, Product 저장소 ADR 본문 정정은 S3 후속이다. 이 task 의 PR 본문에 같은 줄을 옮긴다.
- 확인한 코드 사실: `startNextMonth` 지역 함수(`settlement-form.tsx` 184~188줄)는 `saved` 가 null 이어도 `setMonthBlocked(false)` 를 부르는 지금 동작을 유지한다. `nextMonthInput` 은 이미 `billTotal: null`·`billUsage: null` 을 둔다(`storage.ts` 77~89줄). `lib/ux-keys.ts` 에 이번 에픽 Key 2개가 이미 있고 `ux-keys.test.ts` 60줄이 그 값을 본다.
- 인수 시험이 요구하는 시험 도우미 `eventParams`·`newTrackedContext`·`openNextMonth`·`describedByIds`·`recordPrint` 는 이미 `e2e/support/app.ts` 에 있다.
- 남은 위험(task Notes): 30분 안 규칙이 느린 사용자의 안내문을 빼 MET-01 분자가 작게 나올 수 있다. 저장소를 지우면 참고 문구와 MET-02 표지가 함께 사라진다.
