<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i7
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i7/brief.md
  - .planning/epics/multi-unit-utility-splitter-i7/tasks/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i7/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 달 중간 입주·퇴실 입구·달 중간 머리 구독 안내 창·보임 기준 노출과 클릭 이벤트·사전 등록 파생 이벤트(UX-i7-01)

## 판정 요약

- 만드는 것: 정산 입력 화면 참고 금액 문장 바로 뒤(퇴실 링크 문단 앞)에 잠긴 입구 `MidmonthDoor` 를 조건 없이 그리고, 누르면 2차 구독 안내 창을 달 중간 머리 문구로 연다. 입구가 절반 이상 처음 보이고 동의가 있는 순간 노출 1회, 누를 때마다 클릭과 `pricing_view{source:'midmonth'}`, 클릭 뒤 30분 안 사전 등록에 `midmonth_preregister_submit` 을 보낸다. 네 batch 로 나눈다(analytics 본문 / 입구·창·배치 / 노출 effect / 파생 이벤트).
- 지금 판정할 것: 아래 다섯 줄은 task 가 이미 허용했거나 코드를 따른 것이고, 사람이 보고 싶으면 이 줄만 보면 된다. 무인 경로라 가장 관습적인 쪽으로 정했다.
  - ADR-0007 6절과 다르게 간다(task N절·context 4절이 허용). 창 변형 타입은 `SubscribeDialogVariant` 가 아니라 지금 코드의 `SubscribeVariant` 에 `{ kind: "midmonth" }` 를 더한다. 창에 `open` prop 을 만들지 않고 부모가 열 때만 그린다(`{dialog && <SubscribeDialog …/>}` 유지). 파생 이벤트는 `pricing-view.tsx` 가 아니라 `components/pricing/prereg-form.tsx` 에서 낸다. 원문 위치: ADR-0007 6절 `components/subscribe-dialog.tsx`·`settlement-form.tsx`·`pricing-view.tsx` 항목, context/TASK-1.md 4절.
  - `MidmonthDoor` 의 ref 는 ADR 6절 시그니처대로 `forwardRef` 로 받는다(6차 `HistoryDoor` 의 `buttonRef` prop 과 다르다). 정산 화면이 그 버튼으로 포커스를 돌릴 수 있으면 된다는 task 문구에 맞춘 선택이다.
  - 사전 등록 성공 갈래의 이벤트 순서를 `preregister_submit` → `history_preregister_submit` → `midmonth_preregister_submit` → `moveout_preregister_submit` 로 둔다. 원문(ADR 2절, EVT-03)은 `preregister_submit` 뒤라고만 정했고 파생끼리의 순서는 정하지 않았다. 인수 시험도 파생 이벤트 순서를 단언하지 않는다(이름별 개수와 params 만 본다).
  - 입구 바깥 간격은 brief 4.1·DESIGN.md 가 수치를 주지 않아 DESIGN.md Layout 의 「절 사이 24」 를 따라 `mt-6` 래퍼로 둔다. 바로 뒤 퇴실 링크 문단의 `mt-2` 는 5차 이전 회귀를 피하려고 그대로 둔다.
  - 입구 표지의 위치·꼴·문구·Key 는 brief 4.1·4.4·4.5와 같고 다른 곳이 없다(이름 16px 500 = `text-body font-medium`, 표지 13px = `text-meta`, 최소 높이 64px = `min-h-16`, 표지는 이름 아래 줄).
- 남은 위험:
  - 정산 화면(`SettlementScreen`)이 hydration 뒤 `key` 를 바꿔 폼을 다시 만든다. 입구 부품도 다시 마운트되어 tracker 가 새로 생긴다. 첫 마운트의 보임 콜백이 해제 전에 불리지 않는 것에 기대므로, 정확히 1회를 세는 TC-i7-003 이 이 가정을 잡는다(5절 R1).
  - 「호실 추가」 → 입구까지 Tab 이 약 25번이다. TC-i7-002 의 상한 30 안이지만 여유가 5번이다(5절 R2).
  - jsdom 이 `<dialog>.showModal()` 을 지원하는지 확인되지 않았다. 없으면 시험 파일에서 스텁한다(5절 R3).
  - 입구가 절반 넘게 보이기 전에 키보드로 눌리면 클릭이 노출보다 먼저 난다(ADR-0007 3절). 다른 탭 동의 방문의 노출은 따라잡지 않는다(spec N절). 둘 다 시험 대상이 아니다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」 형식 밖이라 V 를 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않고, V1~V8 전수 매핑과 게이트 값(integration·unit·widget·static 만 사용)을 손으로 확인했다.
  - Playwright·에뮬레이터(Java 21)를 워커 환경에서 못 돌리면 V1~V3·V5 는 PR 의 CI `acceptance` job(CIC-0028)이 판정한다. 그 경우 자가검증 기록에 돌리지 못했다고 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 TASK-0a 가 남긴 스텁(`apps/web/lib/analytics.ts` 326~347행)과 `lib/ux-keys.ts` 의 Key 3개(240~245행), 인수 시험(`apps/web/test/acceptance/i7-midmonth-door.test.ts`, `apps/web/e2e/acceptance/i7-midmonth-door*.spec.ts`)이 이미 있는 상태에서 시작한다. 이 셋은 건드리지 않는다.
- A2: 새 화면·뷰는 없다. 컨테이너 대안을 따져 배제했다. (가) 입구를 가격 화면으로 바로 보내는 라우트 이동 — AC-i7-001 이 「닫아도 호실·금액이 그대로」 이고 입력 상태를 유지해야 해 배제. (나) 하단 고정 바 세 줄 — UXDR-0007 이 호실 목록 가시 높이가 준다고 배제. (다) 새 모달 부품 — 2차 한도 창 부품(`SubscribeDialog`)을 머리 문구만 바꿔 재사용하는 것이 UX-i7-01 명세. 그래서 본문 안 입구 + 기존 네이티브 `<dialog>` 재사용이다.
- A3: 노출 판정은 `IntersectionObserver(cb, { threshold: 0.5 })` 의 `intersectionRatio >= 0.5` 이고 하단 바·동의 띠 겹침은 따지지 않는다(UXDR-0007). `IntersectionObserver` 가 없는 환경(jsdom)은 마운트 때 보인 것으로 친다.
- A4: tracker 의 「보냈다」(`sent`)는 `track` 을 실제로 부른 때만 켠다. 측정 ID 가 없거나 동의가 granted 가 아니면 켜지 않는다. 보임 사실(`visible`)은 동의와 상관없이 기억한다. 6차 `trackHistoryDoorView` 의 `canTrack()` 조건과 같은 꼴이다.
- A5: `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 은 6차 `trackHistoryDoorClick`·`hasRecentHistoryDoorClick`(analytics.ts 296~324행)과 같은 꼴이다. 저장소 예외는 삼키고, 세션 표지는 실제로 보낸 때만 쓰며, 읽기는 지우지 않고 30분 경계 포함이다.
- A6: 입구 effect 의 tracker 는 `useRef` 에 두고 effect 안에서 처음 한 번만 만든다(렌더 중 ref 접근은 `eslint-config-next` 의 react-hooks 규칙이 막는다). effect 정리 함수가 구독·관찰을 풀고 다시 걸어도 tracker 의 `sent` 가 두 번째 전송을 막는다.
- A7: 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)와 `ConsentBanner` 는 고치지 않는다. 입구는 `onConsentChange` 를 구독만 한다.
- A8: 1~6차 시험 중 `dataLayer` 목록을 통째로 견주는 곳은 `i2-settlement.spec.ts` 의 비동의·거절 컨텍스트 둘뿐이라(context/TASK-0d.md 6절) 고칠 시험이 없다. `apps/web/test/`·`apps/web/e2e/` 는 이 task 가 건드리지 않는다.
- A9: 입구·창은 `input`·`splitBill` 결과·`saveDraft` 를 건드리지 않는다. 날짜 칸·이메일 칸을 두지 않는다.

## 2. 영향 파일

검증한 경로만 적었다. qmd 색인이 비어(0 문서) 있어 Grep·Read 로 확인했다. graphify MCP 는 연결이 끊겨 쓰지 못했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | TASK-0a 스텁 셋(`createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick`) 본문을 채운다. 타입·상수·시그니처는 그대로 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | tracker·클릭·표지 경우를 「이력 입구 이벤트와 표지」 묶음 옆 새 describe 로 더한다 | read |
| `apps/web/components/midmonth-door.tsx` | 신규 | `MidmonthDoor`(forwardRef)·`MIDMONTH_DOOR_LABEL`·`MIDMONTH_DOOR_BADGE`. 입구 버튼과 보임·동의 effect | read |
| `apps/web/components/midmonth-door.test.ts` | 신규 | 노출 effect(IntersectionObserver 유무, 동의 순서, 다른 탭, 언마운트, Strict Mode)와 입구 꼴·누름 | read |
| `apps/web/components/subscribe-dialog.tsx` | 수정 | `SubscribeVariant` 에 midmonth 변형, `MIDMONTH_DIALOG_TITLE`·`MIDMONTH_DIALOG_DESC`, 머리 두 줄 세 갈래, midmonth 의 `aria-describedby` | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | 참고 금액 문장 뒤에 입구, 누르면 클릭 추적 뒤 창 열기, 포커스 복귀를 세 갈래로 | read |
| `apps/web/components/settlement/settlement-form.test.ts` | 수정 | 입구 자리·늘 하나·창 머리 문구·포커스 복귀·클릭 이벤트·2차 한도 창과 6차 이력 창 회귀 | read |
| `apps/web/components/pricing/prereg-form.tsx` | 수정 | 성공 갈래에서 `hasRecentMidmonthDoorClick()` 이면 `midmonth_preregister_submit{plan}` | read |
| `apps/web/components/pricing/prereg-form.test.ts` | 수정 | 표지 있음·없음·31분·두 표지 동시 경우 | read |

**손대지 말 것**:

- 금지 경로(V8): `apps/web/lib/ux-keys.ts`, `apps/web/components/history-door.tsx`, `apps/web/components/pricing-view.tsx`, `apps/web/app/pricing/`, `apps/web/components/consent-banner.tsx`, `apps/web/test/`, `apps/web/e2e/`.
- `apps/web/components/settlement/settlement-screen.tsx`(hydration 키 재마운트 구조는 그대로 둔다), `apps/web/components/notice/notice-view.tsx`(이력 창의 두 번째 호출처, 변형 합집합이 넓어져도 코드는 바꾸지 않는다), `lib/analytics.ts` 의 `onConsentChange`·`setConsent`·`track`·`canTrack`·6차 함수.
- 2차 한도 창(머리 문구·Key·`aria-labelledby`·`unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}`·닫은 뒤 「호실 추가」 포커스·`subscribe_intent_click`), 6차 이력 창과 입구 자리(하단 바), 5차 「다음 달 정산 시작」, `calc_start`·`cycle_return`, 정산 파일 버튼 줄, 하단 바 높이 여백(`BottomDock`).
- `components/midmonth-door.tsx`·`components/subscribe-dialog.tsx` 에는 한도 이벤트 이름 문자열을 코드에도 주석에도 쓰지 않는다(V8 의 `git grep` 이 글자로 찾는다).

## 3. Commit 로드맵

게이트 줄: 각 batch 끝에 `cd apps/web && npx eslint . && npx tsc --noEmit && npx vitest run <그 batch 시험> && npm run build` 가 green. 줄 수는 시험을 뺀 소스 기준 추정이다(시험을 더하면 batch 2 가 200줄 근처다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | analytics 본문: 노출 tracker·클릭·30분 표지 | `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts` | 새 시험 파일 `apps/web/lib/analytics.test.ts`(판정 순서·경계값·null 빈값). 게이트 4종 green. 손으로 `test/acceptance/i7-midmonth-door.test.ts`(TC-007) green. 소스 약 50줄 |
| 2 | 화면: 입구와 달 중간 창(보이고, 누르면 열리고, 닫으면 입구로 돌아온다) | `apps/web/components/midmonth-door.tsx`, `apps/web/components/subscribe-dialog.tsx`, `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement/settlement-form.test.ts` | 새 시험 파일 `apps/web/components/settlement/settlement-form.test.ts`(화면 동작 판정: 자리·창 머리 문구·포커스 복귀·클릭 이벤트·한도·이력 창 회귀). 게이트 4종 green. TC-i7-001·002·005 의 화면 부분. 소스 약 120줄 |
| 3 | 노출: 보임 기준 effect(IntersectionObserver·동의 구독·해제) | `apps/web/components/midmonth-door.tsx`, `apps/web/components/midmonth-door.test.ts` | 새 시험 파일 `apps/web/components/midmonth-door.test.ts`(판정 순서·화면 동작 판정). 게이트 4종 green. TC-i7-003·004·005 이벤트 부분. 소스 약 45줄 |
| 4 | 사전 등록 파생 이벤트와 전체 회귀·정적 점검 | `apps/web/components/pricing/prereg-form.tsx`, `apps/web/components/pricing/prereg-form.test.ts` | 새 시험 파일 `apps/web/components/pricing/prereg-form.test.ts`(null 빈값·경계). 게이트 4종 green. TC-i7-006. 마지막에 V5·V6·V7·V8 전수. 소스 약 10줄 |

### Batch 1 — `lib/analytics.ts`

- tracker: 클로저 안에 `visible`·`sent` 두 값. 보내기 한 곳만 둔다.

```ts
function trySend() {
  if (sent || !visible || !canTrack()) return;
  track({ name: "midmonth_door_view", params: {} });
  sent = true;
}
// markVisible(): visible = true; trySend()   onConsentGranted(): trySend()
// get sent() { return sent }
```

  `onConsentGranted` 는 `visible` 을 바꾸지 않으므로 「동의가 먼저, 보임이 나중」(TC-007 나)이 `markVisible` 에서 한 번 나간다. 거절·미정·측정 ID 없음은 `canTrack()` 이 막아 `sent` 가 켜지지 않는다.
- `trackMidmonthDoorClick(now = new Date())`: `canTrack()` 아니면 return. `midmonth_door_click{}` → `pricing_view{source:'midmonth'}` → `hasNextMonthStarted()` 면 `next_month_pricing_view{source:'midmonth'}` → try/catch 로 `sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, now.toISOString())`. 한도 이벤트는 보내지 않는다.
- `hasRecentMidmonthDoorClick(now = new Date())`: 표지 읽기 → `Date.parse` NaN 이면 false → `now - clickedAt <= MIDMONTH_CLICK_SESSION_TTL_MS`. 예외는 false. 지우지 않는다.
- 스텁 위 주석(「스텁: …」)은 본문 설명으로 바꾼다. 스텁 때 붙은 `_now` 밑줄 이름은 `now` 로 바꾼다(쓰게 되므로 `no-unused-vars` 와 무관).
- 시험(`analytics.test.ts`, 새 describe 「달 중간 입구 노출·클릭·표지」, 먼저 `sessionStorage.clear()`): (1) 미정에서 `markVisible` → 이벤트 없음·`sent` false, `setConsent("granted")` 뒤 `onConsentGranted` → 1회·`sent` true, 이어 둘을 다시 불러도 1회 (2) 동의가 먼저면 `onConsentGranted` 에 0회, `markVisible` 에 1회, 다시 불러도 1회 (3) denied 에서 `markVisible` 두 번 → 0회·`sent` false (4) 측정 ID `""`(`vi.stubEnv`) + granted → `watchDataLayer()` 접근 0·`sent` false·클릭 뒤 표지 없음 (5) 객체 둘이면 노출 둘 (6) granted 클릭 → click·`pricing_view{midmonth}` 가 순서대로, 표지가 `now` ISO, `unit_limit_hit` 없음. 5차 표지(`NEXT_MONTH_STARTED_KEY`)가 있으면 `next_month_pricing_view{midmonth}` 추가 (7) 미정·거절·측정 ID 없음 클릭 → 이벤트·표지 없음 (8) `Storage.prototype.setItem` 이 던져도 클릭이 던지지 않고 이벤트는 나감, `getItem` 이 던지면 `hasRecentMidmonthDoorClick` 이 던지지 않고 false (9) 정확히 30분 true, +1ms false, 표지 없음·`"방금"` false, 읽은 뒤에도 표지가 남음. 이력 입구 묶음(442~592행)의 꼴을 따른다.

### Batch 2 — 입구와 창과 배치

- `subscribe-dialog.tsx`: `SubscribeVariant` 에 `| { kind: "midmonth" }`. export `MIDMONTH_DIALOG_TITLE`·`MIDMONTH_DIALOG_DESC`(문구는 TASK-0a context 2절 ADR 원문 그대로). 머리 계산을 `history` 에서 `head`(제목·설명·Key) 하나로 바꾼다. history 면 `HISTORY_KEYS[screen]` 과 이력 문구, midmonth 면 `uxKeys.multiUnitUtilitySplitterI701MidmonthTitle`·`…Desc` 와 달 중간 문구, limit 이면 `null`(한도 문구·`aria-describedby` 없음 그대로). `aria-describedby={head ? descId : undefined}`, 제목 `<h2 id={titleId} data-ux-key={head?.title}>`, 설명 `<p id={descId} data-ux-key={head.desc}>`. 컴포넌트 위 주석의 「두 변형」 을 「세 변형」 으로 고친다.
- `midmonth-door.tsx`(이 batch 에서는 effect 없이): `forwardRef<HTMLButtonElement, MidmonthDoorProps>(function MidmonthDoor({ onOpen }, ref) …)`. 안쪽 `innerRef` 를 두고 `useImperativeHandle(ref, () => innerRef.current as HTMLButtonElement)` 로 바깥 ref 가 같은 버튼을 가리키게 한다(batch 3 의 effect 도 `innerRef` 를 쓴다). `<button type="button" data-ux-key={uxKeys.multiUnitUtilitySplitterI701MidmonthDoor} onClick={onOpen}>`. 클래스는 `HistoryDoor` 의 입구 버튼 클래스를 바탕으로 `min-h-16 w-full items-center gap-3 px-3 py-2 text-left` 로 키운다. 안에 자물쇠 SVG(`HistoryDoor` 와 같은 path, `aria-hidden`), 오른쪽 `<span className="flex flex-col items-start gap-1">` 안에 이름 `<span>`·`{" "}`·표지 `<span className="rounded-full border border-hairline px-2.5 py-0.5 text-meta font-normal text-ink-muted">`. 두 span 사이 공백 글자가 없으면 글 전체가 「…반영구독·출시 예정」 으로 붙어 TC-001 의 `toHaveText`·접근 이름이 깨진다.
- `settlement-form.tsx`: `import { MidmonthDoor }`, `trackMidmonthDoorClick`. `const midmonthDoorRef = useRef<HTMLButtonElement>(null)`. `function openMidmonth() { trackMidmonthDoorClick(); setDialog({ kind: "midmonth" }); }`. 536~538행 참고 금액 `<p>` 바로 다음, 539행 퇴실 링크 `<p>` 앞에 `<div className="mt-6"><MidmonthDoor ref={midmonthDoorRef} onOpen={openMidmonth} /></div>`. 창의 `returnFocusRef` 를 `{ limit: unitAddRef, history: doorRef, midmonth: midmonthDoorRef }[dialog.kind]` 로 바꾼다. `addUnit`·`openHistory`·`BottomDock` 은 그대로.
- 시험(`settlement-form.test.ts`, 기존 import 에 `setConsent` 등 추가, `afterEach` 에 `vi.unstubAllEnvs()`·`dataLayer`·`gtag`·`document.head` 정리를 더한다. 기존 시험이 영향받지 않게 정리만 더한다):
  1. 빈 첫 방문·저장된 정산(NOVEMBER)·「다음 달 정산 시작」 뒤 모두 입구가 하나이고 글 전체가 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」, 이력 입구와 다른 노드.
  2. 문서 순서: 「호실 추가」 < 입구 < 퇴실 링크(`compareDocumentPosition`), 참고 금액 문장 < 입구.
  3. 입구를 누르면 `i2.01.limit_dialog` Key 하나, 제목 Key 글이 달 중간 제목, 설명 Key 글이 달 중간 설명, `aria-labelledby`·`aria-describedby` 가 그 노드 id, 창 글에 「5번째 호실부터는 구독으로 계산합니다」 없음, `input[type=date]` 0. 닫기 뒤 창 0개·`document.activeElement` 가 입구, 입력값(호실 수·총액)은 그대로.
  4. 동의(granted + 측정 ID)에서 입구를 누르면 click·`pricing_view{midmonth}` 가 나가고 `unit_limit_hit`·`subscribe_intent_click` 은 없다. 동의 전·거절에서는 이벤트가 없다.
  5. 회귀: 호실을 4개로 늘린 뒤 「호실 추가」 → 한도 창(머리 「5번째 호실부터는…」, `aria-describedby` 없음, 닫으면 포커스 「호실 추가」). 「다음 달 정산 시작」 뒤 이력 입구 → 이력 창(제목 「월별 정산 이력은 구독 기능입니다」, 닫으면 포커스 이력 입구).
  - jsdom 에 `showModal`/`close` 가 없으면 이 파일 안에서 `HTMLDialogElement.prototype` 에 `open` 속성 토글과 `close` 이벤트 발행을 스텁한다(5절 R3).

### Batch 3 — 보임 기준 노출 effect (`midmonth-door.tsx`)

- 첫 effect(`useEffect(..., [])`): `trackerRef.current ??= createMidmonthViewTracker()`. `let active = true`. `onConsentChange((consent, origin) => { if (active && origin === "this_tab" && consent === "granted") tracker.onConsentGranted(); })` 의 반환값을 `offConsent` 로 쥔다. `typeof IntersectionObserver === "undefined"` 면 `tracker.markVisible()`. 있으면 `observer = new IntersectionObserver(entries => { if (!active) return; if (entries.some(e => e.intersectionRatio >= 0.5)) { tracker.markVisible(); observer.disconnect(); } }, { threshold: 0.5 })` 에 `innerRef.current` 를 `observe`. 정리 함수: `active = false; offConsent(); observer?.disconnect()`.
- `active` 플래그는 언마운트 뒤 늦게 도는 보임 콜백과 구독이 이벤트를 내지 않게 하는 안전장치다(hydration 뒤 재마운트, 5절 R1).
- 다른 탭 동의(`other_tab`)와 거절(`denied`)은 아무것도 부르지 않는다. spec N절대로 따라잡지 않는다.
- 시험(`midmonth-door.test.ts`, `history-door.test.ts` 의 구성을 따른다: `StrictMode`·`act`·`enableAnalytics`·`sentEvents`): (1) IntersectionObserver 없는 jsdom + granted → Strict Mode 로 그리고 다시 그려도 `midmonth_door_view` 1회 (2) IntersectionObserver 스텁(콜백과 옵션 저장): 옵션이 `{ threshold: 0.5 }`, ratio 0.4 에는 0회, 0.5 에 1회와 `disconnect` 호출, 이후 0.8 을 다시 줘도 1회 (3) 동의 전에 보임 → `setConsent("granted")`(같은 탭) 뒤 1회 (4) 동의 뒤 아직 안 보임 → 동의만으로 0회, 보임에서 1회 (5) `other_tab` 동의: `localStorage` 에 granted 를 쓰고 `StorageEvent("storage", { key: CONSENT_STORAGE_KEY, newValue: "granted" })` 를 보내도 0회 (6) 언마운트 뒤 `setConsent("granted")` 와 늦은 보임 콜백 모두 0회 (7) denied 에서 보임 → 0회 (8) 입구 글 전체·`type=button`·누르면 `onOpen` 1회·`ref.current` 가 그 버튼.

### Batch 4 — `prereg-form.tsx` 파생 이벤트

- `import { hasRecentMidmonthDoorClick, hasRecentHistoryDoorClick, track }`. `history_preregister_submit` 갈래 다음, `source === "moveout"` 갈래 앞에 `if (hasRecentMidmonthDoorClick()) track({ name: "midmonth_preregister_submit", params: { plan: eventPlan } })`. 표지는 지우지 않는다.
- 시험(`prereg-form.test.ts`, 기존 `enableAnalytics`·`sentEvents` 재사용, `MIDMONTH_CLICK_SESSION_KEY` import): (1) 표지가 지금이면 `[preregister_submit{monthly}, midmonth_preregister_submit{monthly}]` (2) 표지 없음 → `preregister_submit` 만 (3) 표지가 31분 전 → 파생 없음, 29분 전 → 있음 (4) 이력·달 중간 표지가 둘 다 있으면 두 파생 모두 같은 plan 으로 나간다 (5) 거절한 방문은 표지가 있어도 이벤트가 없다(`track` 의 동의 조건).
- 이 batch 끝에서 전체 회귀(V5), SEO·UI 품질(V6), 운영 빌드·게이트(V7), 범위(V8)를 한 번에 돈다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `test/acceptance/i7-midmonth-door.test.ts` TC-i7-007 — tracker 순서 (가)~(라), 클릭 (마), 표지 (바). 에뮬레이터 안 vitest | V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i7-007 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i7-midmonth-door.test.ts"`. |
| V2 | 2 | integration | `e2e/acceptance/i7-midmonth-door.spec.ts` TC-i7-001(입구 자리·창 머리 문구·닫은 뒤 포커스·계산 뒤 금액 유지)·TC-i7-002(다음 달 뒤 입구·Tab Enter Escape Space·월 구독 시작에서 사전 등록 완료) | V2 (integration, Playwright, 화면): 같은 검증의 Playwright 실행에서 TC-i7-001·002 가 green 이다(must AC-i7-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door.spec.ts"`. |
| V3 | 3 | integration | `e2e/acceptance/i7-midmonth-door-events.spec.ts` TC-i7-003(방문당 노출 1회·클릭 누를 때마다·새로 고침 재집계)·TC-i7-004(보인 뒤 동의의 노출 1회, 동의 전 누름 비추종)·TC-i7-005(거절 시 이벤트·표지·gtag 요청 0) | V3 (integration, 지표 이벤트): 같은 실행에서 TC-i7-003(EVT-01·02)·TC-i7-004(EVT-01·02)·TC-i7-005·TC-i7-006(EVT-03·04)이 green 이다(must AC-i7-003·004·005, AC-i7-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door-events.spec.ts"`. |
| V3 | 4 | integration | 같은 파일 TC-i7-006(입구 클릭 뒤 사전 등록 → `preregister_submit` 과 `midmonth_preregister_submit` 같은 plan, 표지 없음·31분 전 없음·29분 전 있음, 거절 시 둘 다 없음) | V3 (integration, 지표 이벤트): 같은 실행에서 TC-i7-003(EVT-01·02)·TC-i7-004(EVT-01·02)·TC-i7-005·TC-i7-006(EVT-03·04)이 green 이다(must AC-i7-003·004·005, AC-i7-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i7-midmonth-door-events.spec.ts"`. |
| V4 | 1 | unit | `lib/analytics.test.ts` — 측정 ID 없음에서 `sent` 가 켜지지 않고 세션 표지가 없음, 저장소 쓰기·읽기 거부에서 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않음, 30분 경계, 순서 갈래 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/midmonth-door.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 측정 ID 가 없을 때 tracker 가 `sent` 를 켜지 않고 세션 표지를 쓰지 않는 경우, 저장소를 못 쓸 때 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않는 경우, `other_tab` 동의로는 `midmonth_door_view` 를 보내지 않는 경우, IntersectionObserver 가 없을 때 마운트 때 보인 것으로 치는 경우, 언마운트 뒤 같은 탭 동의에 보내지 않는 경우, 표지 없을 때 `midmonth_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V4 | 2 | widget | `components/settlement/settlement-form.test.ts` — 입구 하나·자리·창 머리 문구·닫은 뒤 포커스, 한도·이력 창 회귀 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/midmonth-door.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 측정 ID 가 없을 때 tracker 가 `sent` 를 켜지 않고 세션 표지를 쓰지 않는 경우, 저장소를 못 쓸 때 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않는 경우, `other_tab` 동의로는 `midmonth_door_view` 를 보내지 않는 경우, IntersectionObserver 가 없을 때 마운트 때 보인 것으로 치는 경우, 언마운트 뒤 같은 탭 동의에 보내지 않는 경우, 표지 없을 때 `midmonth_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V4 | 3 | widget | `components/midmonth-door.test.ts` — `other_tab` 동의 0회, IntersectionObserver 없을 때 마운트 시 보임, 언마운트 뒤 같은 탭 동의 0회, 0.5 기준·재전송 없음 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/midmonth-door.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 측정 ID 가 없을 때 tracker 가 `sent` 를 켜지 않고 세션 표지를 쓰지 않는 경우, 저장소를 못 쓸 때 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않는 경우, `other_tab` 동의로는 `midmonth_door_view` 를 보내지 않는 경우, IntersectionObserver 가 없을 때 마운트 때 보인 것으로 치는 경우, 언마운트 뒤 같은 탭 동의에 보내지 않는 경우, 표지 없을 때 `midmonth_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V4 | 4 | widget | `components/pricing/prereg-form.test.ts` — 표지 없을 때 `midmonth_preregister_submit` 없음, 표지 있음·31분·두 표지 동시 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/midmonth-door.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 측정 ID 가 없을 때 tracker 가 `sent` 를 켜지 않고 세션 표지를 쓰지 않는 경우, 저장소를 못 쓸 때 `trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 이 던지지 않는 경우, `other_tab` 동의로는 `midmonth_door_view` 를 보내지 않는 경우, IntersectionObserver 가 없을 때 마운트 때 보인 것으로 치는 경우, 언마운트 뒤 같은 탭 동의에 보내지 않는 경우, 표지 없을 때 `midmonth_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V5 | 4 | integration | `npm run build` 뒤 에뮬레이터 안에서 `playwright test e2e/acceptance` 와 `vitest run test/acceptance` 전체. 2차 한도 창·6차 이력 입구와 창·5차 다음 달·2차 사전 등록 시험 실패 0 | V5 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 에서 실패가 0 이다(1~6차 인수 시험 포함, 특히 2차 한도 창·6차 이력 입구와 창·5차 다음 달·2차 사전 등록 시험). |
| V6 | 4 | static | `npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 | V6 (static, SEO·UI 품질, plan-infra-08): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V7 | 4 | static | `npm --prefix apps/web ci && npm --prefix apps/web run build` 종료 0, `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i7`(eslint·tsc·vitest·build) green. batch 1~3 끝에도 같은 게이트를 돈다 | V7 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V8 | 4 | static | `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 에 금지 경로 없음, `git grep -n "unit_limit_hit" -- apps/web/components/midmonth-door.tsx apps/web/components/subscribe-dialog.tsx` 결과 없음. batch 마다 같은 두 줄을 돈다 | V8 (범위·이벤트 자리): `git diff --name-only epic/multi-unit-utility-splitter-i7...HEAD` 에 `apps/web/lib/ux-keys.ts`·`apps/web/components/history-door.tsx`·`apps/web/components/pricing-view.tsx`·`apps/web/app/pricing/`·`apps/web/components/consent-banner.tsx`·`apps/web/test/`·`apps/web/e2e/` 가 없고, `git grep -n "unit_limit_hit" -- apps/web/components/midmonth-door.tsx apps/web/components/subscribe-dialog.tsx` 의 결과가 없다(입구와 창은 한도 이벤트를 보내지 않는다). |

TC-i7-005 의 「창·포커스·문구」 부분은 batch 2 끝에서, 「이벤트·표지·gtag 요청 0」 부분은 batch 3 끝에서 먼저 닫힌다. 마지막 판정은 batch 4 의 전체 실행이다.

## 5. 리스크·트레이드오프

- R1 (hydration 재마운트): `SettlementScreen` 은 hydration 뒤 `key` 를 `server` → `client` 로 바꿔 `SettlementForm` 을 다시 만든다. 입구 부품도 다시 마운트되고 tracker 가 새로 생긴다. 첫 마운트가 effect 를 돌린 뒤에 보임 콜백이 불리면 같은 방문에 노출이 둘 난다. 대응: (가) IntersectionObserver 콜백은 렌더링 기회 뒤 비동기로 불려, 동기로 이어지는 재마운트의 정리 함수(`active = false`, `disconnect`)가 먼저 돈다. (나) 정리 뒤 늦게 오는 콜백은 `active` 플래그가 버린다. (다) TC-i7-003 의 `[EMPTY]` 정확히 1회 단언이 실제 Chromium 에서 잡는다. 이 단언이 깨지면 우회하지 말고 보고한다(tracker 를 `SettlementScreen` 으로 올리는 일은 이 task 범위 밖이다). 잔여: IntersectionObserver 가 없는 오래된 브라우저에서는 마운트 때 보임 처리가 첫 마운트에서 먼저 나가 둘 날 수 있다. 측정 대상 브라우저 밖이라 받아들인다.
- R2 (Tab 횟수): 「다음 달 정산 시작」 뒤 화면에서 body 에서 입구까지 Tab 정지점이 약 25개다(다음 달 버튼 1, 정산 파일 버튼 2, 정산 월 1, 공과금 2, 총액·사용량 2, 배분 3, 호실 3줄 × 4 = 12, 호실 추가 1). TC-i7-002 의 `tabUntil(…, 30)` 안이지만 여유가 작다. 입구를 Tab 순서가 더 빠른 자리로 옮기지 않는다(ADR·UX 명세가 「호실 추가 → 입구 → 하단 바」 로 못 박았다). 시험이 깨지면 QA 쪽 상한을 올리는 일이고 이 task 가 `e2e/` 를 고치지 않는다.
- R3 (jsdom `<dialog>`): jsdom 31 이 `showModal()`·`close()`·`close` 이벤트를 구현하는지 계획 세션이 확인하지 못했다(작업 트리에 `node_modules` 가 없다). 대응: batch 2 시작 때 `settlement-form.test.ts` 에서 창을 열어 보고, 없으면 같은 파일 안에서만 `HTMLDialogElement.prototype.showModal/close` 를 스텁한다. 스텁은 `open` 속성을 켜고 끄며 `close` 때 `close` 이벤트를 낸다. 구현 코드는 바꾸지 않는다.
- R4 (diff 크기): batch 2 는 소스 약 120줄이지만 시험(약 100줄)을 더하면 200줄 근처다. 책임 하나(입구가 보이고 열고 닫는다)라 위젯 신설과 화면 배치를 가르지 않았다(`skills/commit` 「UI 커밋 단위」). 시험 줄이 200을 넘겨도 batch 를 더 가르지 않고 이 사유를 자가검증 기록에 적는다.
- R5 (fan-in, graphify skip): graphify MCP 연결이 끊겨(CONNECTION_CLOSED) 호출처를 Grep 으로 셌다. 대조군: 6차 `HistoryDoor`·`trackHistoryDoorClick` 은 같은 Grep 으로 호출처 2곳(`settlement-form.tsx`, `notice/notice-view.tsx`)이 나왔다. `SubscribeDialog`·`SubscribeVariant`(공용 컴포넌트·타입 수정)는 호출처가 `settlement-form.tsx`·`notice-view.tsx` 둘이다. 5개 이하이고 합집합에 항목만 더해 `notice-view` 의 `{ kind: "history", screen: "02" }` 가 그대로 컴파일된다. 머리 계산 리팩터가 한도·이력 변형의 출력을 바꾸지 않는 것은 batch 2 시험 5번과 V5(6차 이력·2차 한도 인수 시험)가 본다. `createMidmonthViewTracker`·`trackMidmonthDoorClick`·`hasRecentMidmonthDoorClick` 은 호출처가 시험 파일뿐이라(스텁 상태) 본문 채우기의 영향은 이 task 의 새 호출처 셋(`midmonth-door.tsx`, `settlement-form.tsx`, `prereg-form.tsx`)에 한정된다. `lib/analytics.ts` 의 공개 시그니처·타입은 바꾸지 않는다.
- R6 (노출 조건 대칭): `markVisible` 이 동의 전에도 보임을 기억해야 TC-i7-004 의 「동의 순간 1회」 가 선다. 기억만 하고 `sent` 는 켜지 않는다. 거절이면 기억해도 `canTrack()` 이 막아 끝까지 0회다.
- R7 (한도 이벤트 글자): 입구·창 파일 주석에 한도 이벤트 이름 글자를 쓰면 V8 의 `git grep` 이 걸린다. 설명은 「한도 이벤트」 로 쓴다.
- R8 (노출 이전 클릭): 입구가 절반 넘게 보이기 전에 키보드로 눌리면 클릭이 노출보다 먼저 난다. 겹침 판정을 두지 않았고(UXDR-0007) GA4 탐색에서 점검한다. 이 task 의 시험 대상이 아니다.
- R9 (UI 품질): 입구는 `HistoryDoor` 의 토큰 클래스(`rounded-control`·`border-hairline`·`bg-raised`·`text-body`·`text-meta`·`text-ink-muted`)만 쓰고 새 색·크기 토큰을 더하지 않는다. 포커스 링은 `focus-visible:ring-2 focus-visible:ring-action`. 잠김은 흐림·회색이 아니라 표지 글로 알린다. `ui_lint`(V6)가 hex 색·이모지를 잡으므로 새 코드에 쓰지 않는다.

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
| 1 | V4(batch 1 몫: 측정 ID 없음에서 sent 미켜짐·표지 없음, 저장소 쓰기·읽기 거부, 30분 경계, 순서 갈래) 충족 · unit apps/web/lib/analytics.test.ts, 래퍼 `GATE_VERIFY_RESULT=green`(eslint·tsc·vitest·build). V1(TC-i7-007) 본문은 채웠으나 인수 시험(에뮬레이터 안 vitest)은 이 워커 환경에서 돌리지 못해 `satisfied: not-yet`(CI acceptance job CIC-0028 이 판정). V7·V8 은 batch 4 몫 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED)이라 호출 못 함. 대신 Grep 으로 호출처 확인(계획 R5): 세 함수는 시그니처·타입 불변이고 호출처가 시험 파일뿐이라 caller 영향 0 | 스텁 세 개로 되돌리고 `--only` 래퍼로 돌려 `Tests 7 failed \| 60 passed`, `GATE_PARTIAL_RESULT=red`(노출 1회·클릭 이벤트·표지·30분 경계·쓰기 거부 시 이벤트 확인이 실패, 미정·거절 음성 케이스는 스텁에서도 통과). Edit 로 복구한 뒤 `git diff --stat` 이 되돌리기 전과 같음(analytics.ts 57줄, analytics.test.ts 204줄) | - 테스트: apps/web/lib/analytics.test.ts ← V4(V1 단위 대응) — 케이스 17개 / 경계값 2·단위 변환 0·판정 순서 7·null 빈값 8·화면 동작 0<br>- 테스트 이름: 제목 14개(each 행 포함 17개) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응. 분석 이벤트를 보낼지 가르는 판정이라 「쓰지 않는 것」에 가깝지만 계획 3절·V4·TC-i7-007 이 요구해 이력 입구 묶음과 같은 꼴로 썼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(batch 2 몫: 입구 하나·자리·창 머리 문구·닫은 뒤 포커스, 한도·이력 창 회귀) 충족 · widget apps/web/components/settlement/settlement-form.test.ts, `--only` 래퍼 `GATE_PARTIAL_RESULT=green` 과 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tree=a8016268`(npm ci·eslint·tsc·vitest·build·운영 빌드). V2(TC-i7-001·002)의 화면 부분은 같은 widget 시험이 jsdom 에서 확인했지만 Playwright 인수 시험은 이 워커 환경에서 돌리지 않아 `satisfied: not-yet`(CI acceptance job CIC-0028 이 판정). V8 두 줄은 batch 끝에 돌렸다: base 대비 바뀐 파일에 금지 경로 없음, 입구·창 파일의 한도 이벤트 글자 0건(`midmonth-door.tsx` 가 아직 추적 전이라 `git grep` 이 못 봐서 Grep 도구로 한 번 더 셈). 계획과 다른 곳: 시험 4번의 「동의 전·거절이면 이벤트 없음」 은 batch 1 `analytics.test.ts` (7) 이 같은 갈래를 잡고 있어(역변이 중복) 쓰지 않았다. 시험 5번은 머리 문구 두 개와 포커스 복귀 `test.each` 세 행으로 나눴다. jsdom 31 에 `showModal`·`close` 가 없어 R3 대로 시험 파일 안에서만 스텁했다 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED), qmd 색인 0 문서. Grep 으로 소스 호출처를 셈: `SubscribeDialog`·`SubscribeVariant` 2곳(`settlement/settlement-form.tsx`, `notice/notice-view.tsx`, `.next` 빌드 산출물 제외), 대조군 `HistoryDoor` 도 같은 2곳. 합집합에 항목만 더해 `notice-view` 는 그대로 컴파일(tsc green). 새 export `MidmonthDoor`·`MIDMONTH_DOOR_LABEL`·`MIDMONTH_DOOR_BADGE`·`MIDMONTH_DIALOG_TITLE`·`MIDMONTH_DIALOG_DESC` 의 호출처는 `settlement-form.tsx` 1곳 | 세 번 되돌려 `--only` 래퍼로 돌림. (1) 포커스 복귀 `midmonth: midmonthDoorRef` → `doorRef`: `Tests 1 failed \| 19 passed`, 포커스 복귀 each 의 달 중간 행만 실패(`expect(document.activeElement).toBe(opener)`). (2) 창 머리 `variant.kind === "midmonth"` → `false`: `Tests 1 failed \| 19 passed`, 달 중간 창 시험이 `expected undefined to be '달 중간 입주·퇴실 날짜 반영은 구독 기능입니다'` 로 실패. (3) 입구 렌더 줄 삭제: `Tests 7 failed \| 13 passed`. 이때 「열었다 닫아도 그대로」 시험이 입구 없이도 통과해 창이 열렸다는 단언을 더했다. 매번 Edit 로 복구하고 `git diff --stat` 로 되돌리기 흔적이 없음을 확인 | - 테스트: apps/web/components/settlement/settlement-form.test.ts ← V4(V2 화면 부분 대응) — 케이스 12개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 12<br>- 테스트 이름: 제목 7개(each 행 포함 12개) 대조, 걸린 것 없음. 「%s에 달 중간 입구가 이력 입구와 따로 하나 보이고 버튼 글은 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다」(3행), 「달 중간 입구는 「호실 추가」 와 참고 금액 문장 뒤, 퇴실 일할 계산기 링크 앞에 있다」, 「달 중간 입구를 누르면 구독 안내 창이 달 중간 제목과 설명으로 열리고 한도 문구와 날짜 칸이 없다」, 「계산한 정산에서 달 중간 입구로 창을 열었다 닫아도 호실 수와 고지서 총액이 그대로다」, 「동의한 방문에서 달 중간 입구를 누르면 midmonth_door_click 과 source 가 midmonth 인 pricing_view 가 나가고 unit_limit_hit 은 나가지 않는다」, 「4호실 화면에서 「호실 추가」 를 누르면 창 제목이 「5번째 호실부터는 구독으로 계산합니다」 이고 설명 연결이 없다」, 「「다음 달 정산 시작」 뒤 이력 입구를 누르면 창 제목이 「월별 정산 이력은 구독 기능입니다」 이고 설명이 이력 안내 문장으로 이어진다」, 「%s로 연 구독 안내 창을 닫으면 창이 사라지고 포커스가 누른 버튼으로 돌아온다」(3행)<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응. 계획 시험 4번의 동의 전·거절 음성 케이스는 batch 1 unit 과 중복이라 뺐다. 이벤트 케이스는 「분석 이벤트를 보낼지」 판정에 가깝지만 계획 3절·V4 가 요구하고 화면이 한도 갈래(`addUnit`)가 아니라 달 중간 갈래를 부르는지 보는 유일한 widget 관측점이라 남겼다. 자리 순서 케이스는 ADR 이 못 박은 Tab 순서(호실 추가 → 입구)를 본다<br>- 주석 문체: settlement-form.test.ts 헬퍼 주석 「Tab 도 이 순서로 지나간다」(Tab 을 주어로 세움) → 「Tab 키를 누르면 포커스도 이 순서로 옮겨 간다」 로 고침. 그 밖에 직역·의인화·자리 0건 |
| 3 | V4(batch 3 몫: `other_tab` 동의 0회, IntersectionObserver 없을 때 마운트 시 보임, 언마운트 뒤 같은 탭 동의 0회, 0.5 기준·재전송 없음) 충족 · widget apps/web/components/midmonth-door.test.ts, `--only` 래퍼 `GATE_PARTIAL_RESULT=green checks=1` 과 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=b43a420 tree=27d6fed8`(npm ci·eslint·tsc·vitest·build·운영 빌드). 기존 `settlement-form`·`history-door`·`notice-view`·`pricing` 시험도 같은 전체 vitest 에서 green 이라 고친 시험 없음. V3(TC-i7-003·004·005 이벤트 부분)은 Playwright 인수 시험을 이 워커 환경에서 돌리지 않아 `satisfied: not-yet`(CI acceptance job CIC-0028 이 판정). V8 두 줄: base 대비 바뀐 파일에 금지 경로 없음, 입구·창 파일의 한도 이벤트 글자 0건(Grep 도구). V7 마지막 판정은 batch 4 몫. 계획과 다른 곳: (가) 시험 (2)를 0.4 에 0회 / 0.5 에 1회(옵션 `{ threshold: 0.5 }` 확인 포함) / 보인 뒤 관찰 해제 세 시험으로 나눴다. 0.5 와 0.8 을 이어 넣고 1회만 보면 `>=` 를 `>` 로 바꿔도 통과해서다. 「0.8 을 다시 줘도 1회」 는 tracker 의 `sent` 가 막아 batch 1 `analytics.test.ts` (1)과 겹쳐 뺐다. (나) 시험 (6)을 언마운트 뒤 같은 탭 동의 / 언마운트 뒤 늦은 보임 알림 두 시험으로 나눴다. (다) 시험 (7) 거절은 뺐다. 거절이면 tracker 안의 `canTrack()` 이 막아 effect 의 `consent === "granted"` 를 지워도 결과가 같고 batch 1 (3)이 같은 갈래를 본다. (라) 시험 (8) 입구 글·누름·ref 는 뺐다. batch 2 `settlement-form.test.ts` 의 입구 글 시험·창 열기 시험·포커스 복귀 each 가 같은 변이를 잡는다. (마) `innerRef.current` 는 effect 안에서 늘 있으므로 조건문 대신 `!` 로 넘겼다 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED), qmd 색인 0 문서. export 시그니처·props 변경 없음(`MidmonthDoor` 의 `{ onOpen }`·forwardRef 그대로, effect 는 부품 안쪽). Grep 으로 센 소스 호출처: `MidmonthDoor` 1곳(`settlement/settlement-form.tsx:549`), 이번에 새로 부르는 `onConsentChange`·`createMidmonthViewTracker` 는 시그니처 불변 | 여덟 변이를 하나씩 넣고 `--only` 래퍼로 돌림. (1) `origin === "this_tab"` 을 늘 참으로: `Tests 1 failed \| 8 passed`, 다른 탭 동의 시험이 `expected 1 to be +0`. (2) 보임 콜백의 `if (!active) return` 무력화: 1 failed, 늦은 보임 알림 시험이 `expected 1 to be +0`. (3) `>= 0.5` → `> 0.5`: 2 failed(절반 보임 시험 `expected +0 to be 1`, 관찰 해제 시험). `>= 0.3`: 1 failed, 절반 못 미침 시험이 `expected 1 to be +0`. (4) 정리 함수의 `offConsent()` 만 뺌: green(동의 리스너의 `active` 검사가 가림). `offConsent()` 와 동의 리스너의 `active &&` 를 함께 뺌: 1 failed, 언마운트 뒤 같은 탭 동의 시험이 `expected 2 to be +0`. (5) `trackerRef.current ??=` → `=`: 1 failed, Strict Mode 시험에 노출 2개. (6) IntersectionObserver 없을 때 `markVisible` 제거: 2 failed(Strict Mode 시험, 동의 전 보임 뒤 같은 탭 동의 시험 `expected +0 to be 1`). (7) 동의 알림에서 `onConsentGranted` 대신 `markVisible`: 1 failed, 먼저 동의 나중 보임 시험이 동의 순간 `expected 1 to be +0`. (8) 보임 콜백의 `observer?.disconnect()` 제거: 1 failed, 관찰 해제 시험. 돌리지 않은 것: `consent === "granted"` 는 tracker 의 `canTrack()` 이 가려 관측되지 않는다. 매번 Edit 로 복구하고 `git diff --stat` 이 effect 추가분(`midmonth-door.tsx` +46/-1)만 남은 것을 확인 | - 테스트: apps/web/components/midmonth-door.test.ts ← V4(V3 이벤트 부분 대응) — 케이스 9개 / 경계값 2·단위 변환 0·판정 순서 3·null 빈값 1·화면 동작 3<br>- 테스트 이름: 제목 9개 대조, 「입구가 절반 보이고 나면 그 관찰자가 입구 관찰을 멈춘다」(관찰자를 주어로 세움) → 「입구가 절반 보이면 그 뒤로는 입구의 보임을 더 관찰하지 않는다」. 나머지 8개 「보임을 잴 수 없는 브라우저의 동의한 방문에서 개발 모드 이중 실행으로 입구를 그리고 다시 그리면 노출 이벤트가 한 번만 나간다」, 「동의한 방문에서 입구가 절반에 못 미치게 보이면 노출 이벤트가 나가지 않는다」, 「동의한 방문에서 입구가 절반 보이면 노출 이벤트가 한 번 나간다」, 「동의 전에 입구가 보인 방문에서 같은 탭의 동의 띠로 동의하면 노출 이벤트가 그때 한 번 나간다」, 「같은 탭에서 먼저 동의하고 나중에 입구가 절반 보이면 노출 이벤트가 동의 순간이 아니라 보인 순간에 한 번 나간다」, 「동의 전에 입구가 보인 방문에서 다른 탭이 동의를 저장해도 노출 이벤트가 나가지 않는다」, 「입구가 보인 뒤 화면에서 사라지고 나서 같은 탭에서 동의하면 노출 이벤트가 나가지 않는다」, 「동의한 방문에서 입구가 화면에서 사라진 뒤 늦게 보임 알림이 와도 노출 이벤트가 나가지 않는다」 는 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 계획 8개에서 (2)·(6)을 나누고 (7)·(8)을 중복으로 뺐다(V 대조 칸 (가)~(라)). 부정 단언 넷은 같은 조작의 양성 대조(절반 보임 1회, 같은 탭 동의 1회)와 짝이다. 분석 이벤트 판정이라 「쓰지 않는 것」 에 가깝지만 계획 3절·V4 가 요구하고 effect 안 판정이 한 줄 비교라 순수 함수로 뽑지 않았다. 대체 협력자는 IntersectionObserver 하나(측정 ID 는 환경값)<br>- 주석 문체: 헬퍼 주석 「시험이 보임 비율을 직접 넣는다」(시험을 주어로 세움) → 「보임 비율은 각 시험에서 직접 넣는다」, `lastObserver` 주석이 하지 않는 일(비율 넣기)을 적어 고침. `midmonth-door.tsx` 「동의 알림을 버린다」 → 「무시한다」. 그 밖에 직역·의인화·자리 0건 |
| 4 | V4(batch 4 몫: 표지 없을 때 `midmonth_preregister_submit` 없음, 표지 있음·오래된 표지·두 표지 동시) 충족 · widget apps/web/components/pricing/prereg-form.test.ts, `--only` 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=b0d03e8 files=1` 과 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 sha=b0d03e8 tree=3f0f63fe8e96503255b911c359a797bb623f3a19 tests=unset`(npm ci·eslint·tsc·vitest·build·운영 빌드). V7 충족 · static 같은 전체 래퍼(마지막 체크가 `npm --prefix apps/web ci && npm --prefix apps/web run build`). V8 충족 · static: `git diff --name-only origin/epic/multi-unit-utility-splitter-i7...HEAD` 의 8개 파일과 작업 트리 변경 2개(`prereg-form.tsx`·`prereg-form.test.ts`)에 금지 경로 없음, Grep 도구로 `midmonth-door.tsx`·`subscribe-dialog.tsx` 의 `unit_limit_hit` 0건. V3(TC-i7-006)은 Playwright 인수 시험을 이 워커가 돌리지 않아 `satisfied: not-yet`. V5·V6 은 메인이 돌린다(이 batch 에서 미실행, 충족으로 적지 않음). 계획과 다른 곳: (가) 시험 (3)의 31분 전·29분 전 쌍을 「두 시간 전」 하나로 바꿨다. widget 시험은 임계 근처 값을 다시 계산하지 않는다(test-conventions 「배정 기준」). 30분 경계 양옆은 batch 1 `analytics.test.ts`(정확히 30분 true, +1ms false)가, 29분·31분은 TC-i7-006 이 본다. (나) 시험 (2) 표지 없음은 새로 쓰지 않았다. 기존 「이력 입구를 누른 적이 없는…」 시험이 이벤트 목록 전체를 견주어 달 중간 이벤트가 없는 것까지 보므로 제목만 두 입구를 다 말하도록 고쳤다(변이 (4)로 확인). (다) 시험 (5) 거절 방문은 뺐다. `prereg-form.tsx` 에는 동의 판정이 없어 이 batch 코드의 어떤 변이도 물지 않고, `track` 의 동의 조건은 `analytics.test.ts` 가 본다 | skip: graphify MCP 연결 끊김(CONNECTION_CLOSED), qmd 색인 0 문서. export 시그니처·props 변경 없음(`PreregForm` 의 `{ plan, source }` 그대로, 성공 갈래 안 분기만 더함). Grep 으로 센 소스 호출처: `PreregForm` 1곳(`components/pricing-view.tsx`), `hasRecentMidmonthDoorClick` 은 이번에 `prereg-form.tsx` 가 첫 소스 호출처(나머지는 `analytics.test.ts`·`test/acceptance/i7-midmonth-door.test.ts`) | 네 변이를 하나씩 넣고 `--only` 래퍼로 돌림. (1) 조건을 `false &&` 로 끔: `Tests 2 failed \| 6 passed`, 방금 누른 시험과 두 표지 시험이 `midmonth_preregister_submit` 이 빠져 실패, `GATE_PARTIAL_RESULT=red`. (2) `hasRecentMidmonthDoorClick(new Date(0))`(표지가 있기만 하면 참): `Tests 1 failed \| 7 passed`, 두 시간 전 시험이 달 중간 이벤트가 더 나가 실패. (3) 이력 갈래 뒤 `else if` 로 붙임: `Tests 1 failed \| 7 passed`, 두 표지 시험이 달 중간 이벤트가 빠져 실패. (4) 조건을 `true \|\|` 로 엶: `Tests 3 failed \| 5 passed`, 표지 없음·두 시간 전·이력만 있는 기존 시험이 실패. 매번 Edit 로 복구하고 `git diff --stat` 이 `prereg-form.tsx` +11/-1(import 4줄·분기 6줄)만 남은 것을 확인 | - 테스트: apps/web/components/pricing/prereg-form.test.ts ← V4(V3 TC-i7-006 단위 대응) — 케이스 4개(새로 3개, 기존 1개 제목 고침) / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 4개 대조, 「이력 입구를 누른 적이 없는 방문에서 사전 등록이 저장되면 이력 사전 등록 이벤트는 나가지 않는다」(이제 달 중간 이벤트도 보는데 제목에 없음) → 「이력 입구도 달 중간 입구도 누른 적이 없는 방문에서 사전 등록이 저장되면 일반 등록 이벤트만 나간다」. 새 제목 「달 중간 입구를 방금 누른 방문에서 사전 등록이 저장되면 일반 등록 이벤트 다음에 달 중간 사전 등록 이벤트가 같은 요금제로 나간다」, 「달 중간 입구를 두 시간 전에 누른 방문에서 사전 등록이 저장되면 달 중간 사전 등록 이벤트는 나가지 않는다」, 「이력 입구와 달 중간 입구를 둘 다 방금 누른 방문에서 사전 등록이 저장되면 이력과 달 중간 사전 등록 이벤트가 이 순서로 같은 요금제로 나간다」 는 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 계획 5개에서 (2)는 기존 시험 재사용, (3)의 두 값을 하나로 합침, (5)는 이 batch 코드의 변이를 물지 않아 뺐다(V 대조 칸 (가)~(다)). 부정 단언 둘은 같은 조작의 양성 대조(방금 누른 시험)와 짝이다. 분석 이벤트를 보낼지 가르는 판정이라 「쓰지 않는 것」 에 가깝지만 계획 3절·V4 가 요구해 이력 사전 등록 시험과 같은 꼴로 썼다. 대체 협력자는 `submitPreregistration` 하나(기존 모킹 재사용)<br>- 주석 문체: 새 주석 없음. 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: ed1a496
- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`. design_md: brief 4.5절.
- 읽은 입력: task, brief, context/TASK-1·TASK-0a(2절)·TASK-0d(2절) 사본, 인수 시험 세 파일(읽기만), 영향 파일 전부. 다른 task 파일과 INDEX 는 읽지 않았다.
- 인수 시험이 DOM 에서 찾는 것(구현이 맞춰야 할 값): 입구 `button` 하나(`data-ux-key=…midmonth_door`), 글 전체·접근 이름 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」(두 span 사이 공백 글자 필수), 창은 `i2.01.limit_dialog` Key 그대로이고 `aria-modal="true"`, `aria-labelledby` = `i7.01.midmonth_title` 노드 id, `aria-describedby` = `i7.01.midmonth_desc` 노드 id, 창 안 `input[type=date]` 0개·한도 문구 없음, 닫은 뒤 DOM 에서 사라지고 `document.activeElement` 의 `data-ux-key` 가 입구, 이벤트는 `['event', name, params]` 이름별 개수와 params(`{}`·`{ source: 'midmonth' }`·`{ plan }`), 세션 표지 `muus.midmonth_door_click.v1` 이 ISO 시각. 시험 기대와 ADR·명세가 어긋난 곳은 찾지 못했다.
- 지금 코드 자리(작업 트리 기준): `settlement-form.tsx` 참고 금액 문장 536~538행, 퇴실 링크 539~548행, 창 렌더 569~575행, `addUnit` 299~316행, `openHistory` 319~322행. `subscribe-dialog.tsx` 머리 계산 60~61행, `aria-describedby` 99행. `prereg-form.tsx` 파생 이벤트 49~60행.
- 코드 주석·시험 이름은 한국어 동료 문체로 쓴다(`korean-writing-style.md`). 이모지·한자 금지.
