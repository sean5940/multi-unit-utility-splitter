<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 월별 정산 이력 입구·이력 머리 구독 안내 창·입구 이벤트와 사전 등록 파생 이벤트(UX-i6-01·02)

이 PR 은 UI task 다. 화면 명세(UX-i6-01·02)가 있고 batch 2 가 화면을 바꾼다. 화면 문구·Key·DESIGN.md 토큰은 brief 4.1·4.2·4.6·4.7절을 따른다.

## 판정 요약

- 만드는 것: batch 1 이 `lib/analytics.ts` 이력 입구 함수 셋 본문과 `NoticeCard` 의 `onGenerated`, `PreregForm` 의 `history_preregister_submit` 파생을 채운다. batch 2 가 2차 한도 창을 `SubscribeDialog`(변형 limit·history)로 옮기고 새 `HistoryDoor` 를 두 화면 하단 고정 바 맨 위 줄에 단다. 계산·안내문·정산 파일·가격·구독 기능 목록은 그대로다.
- 지금 판정할 것(task V·brief 와 다르게 가는 것은 없다. 아래는 문서가 정한 관습적 선택이다):
  - 한도 창은 닫혀 있을 때 DOM 에 없어야 한다(인수 시험 `i6-history-door.spec.ts` 가 닫은 뒤 `byKey(limitDialog)` `toHaveCount(0)` 를 본다). 지금 `LimitDialog` 는 항상 마운트된 닫힌 `<dialog>` 라 이 시험을 못 넘는다. 그래서 `SubscribeDialog` 는 열 때만 마운트하고(`useEffect` 에서 `showModal()`), 닫기·ESC·가림막이 `close` 이벤트 하나로 모여 부모가 상태를 비운다. 2차 시험은 `toBeHidden()` 이라 요소가 없어도 통과한다.
  - 닫을 때 포커스 복귀는 `SubscribeDialog` 의 `returnFocusRef` 로 한다(ADR 6절 이름). limit 은 「호실 추가」, history 는 입구다.
  - `limit-dialog.tsx` 는 삭제하고 `subscribe-dialog.tsx` 로 옮긴다(얇은 감싸개를 남기지 않는다). import 는 `settlement-form.tsx` 한 곳뿐이다.
  - 입구 라벨 크기: DESIGN.md 4.7절 「15px 500」 은 `globals.css` 토큰에 없다(`--text-label` 14, `--text-body` 16). 토큰을 더하는 일은 범위 밖이라 `text-body font-medium`(16px)을 쓴다. 입구 높이 44px·표지 13px(`text-meta`)은 그대로다.
  - batch 크기: 사용자 지시로 batch 를 둘로 두었다. batch 1 은 6파일(소스 3, 시험 3), batch 2 는 7파일이라 SKILL 의 5파일·200줄 상한을 넘을 수 있다. 워커가 diff 를 재서 넘으면 3절의 허용 분할선으로 나눠 커밋한다.
  - 새 단위 시험 `components/history-door.test.ts` 를 batch 2 에 더한다. 「방문당 한 번 노출」 이 화면 동작 판정이고 Strict Mode 이중 effect 에 닿아서다(task V4 에 파일명은 없다).
- 남은 위험: 하단 바가 두 줄이 되어 정산 입력 화면에서 호실 목록 높이가 44px 남짓 준다(UXDR-0006 Negative). 동의 전에 그려진 입구를 같은 방문에서 동의 뒤 누르면 클릭만 남는다(ADR-0006 3절 Risks). V2·V3·V5 의 인수 시험은 에뮬레이터와 `npm run build:acceptance` 빌드가 있어야 돌고 이 작업 트리에는 `node_modules` 가 없어 단위 시험 실행을 이 문서 작성 중 확인하지 못했다. `verify_gate_mapping.py multi-unit-utility-splitter-i6 TASK-1` 은 task 의 `V1 (integration, vitest):` 꼴 줄을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)로 끝났다. 통과로 세지 않고 표 V1~V8 을 task 원문과 손으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 은 TASK-0a 가 시그니처·상수·`AnalyticsEvent` 항목을 이미 두었다(`lib/analytics.ts` 12·82~87·94~95·276~288행 읽어 확인). 이 task 는 본문만 채운다. 5차 `trackNextMonthStart`·`hasRecentNextMonthStart` 와 같은 꼴(`canTrack()` 조건, 저장소 예외 삼킴)로 쓴다. 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)는 고치지 않는다.
- A2: 새 화면·라우트를 만들지 않는다. 새 컨테이너 후보와 배제 근거:
  - 라우트(`/history` 같은 화면): 이력 기능이 출시 예정이라 보여 줄 데이터가 없고, 이력 안내만 띄우면 입력 화면 맥락을 잃는다. UXDR-0006 이 「2차 한도 창과 같은 부품」 으로 정했다.
  - 바텀시트 부품 신설: 2차 한도 창이 이미 하단에 붙는 네이티브 `<dialog>` 라 같은 부품을 쓰는 것이 UXDR 결정이다.
  - 화면 안 접는 요소(아코디언): 가격 두 줄·구독 시작·포커스 가두기가 필요해 모달이 맞다.
  - 선택: 네이티브 `<dialog>` + `showModal()`(2차 그대로)를 열 때만 마운트한다.
- A3: 입구 상태(`historyDoorShown`)는 저장하지 않는 `useState` 다. 입구 표지 저장(ADR 4절 대안 A)은 기각되었다.
- A4: 입구 노출 이벤트는 `HistoryDoor` 안 `useRef` 로 막은 첫 effect 에서 한 번 부른다. 입구를 누른 쪽(부모)이 `trackHistoryDoorClick` 과 창 열기를 맡고, 창(`SubscribeDialog`)은 이벤트를 보내지 않는다. 한도 창의 `unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}` 는 `addUnit` 에 그대로 둔다.
- A5: `aria-modal="true"` 는 네이티브 모달이 스스로 달지 않아 속성으로 단다. 포커스 가두기는 브라우저 기본이 창 밖(문서 끝)으로 빠질 수 있어 `keydown` 핸들러로 막는다(4절 DOM 계약 표).
- A6: graphify MCP 가 연결 실패(CONNECTION_CLOSED)라 관계 질의는 못 했다. 영향 파일은 단일 파일 Read·Grep 으로 확인했다(출처 `read`).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | 276~288행 스텁 셋 본문을 채운다. 아래 「analytics 본문」 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 435행 뒤(`첫 안내문 시각 기록` 앞)에 `이력 입구 이벤트와 표지` describe 를 더하고 import 에 새 이름을 더한다 | read |
| `apps/web/components/notice-card.tsx` | 수정 | `NoticeCardProps` 에 선택 prop `onGenerated?: () => void`. `handleCopy` 성공 갈래 `trackNoticeGenerate("sms", unitCount)` 다음 줄에서 부른다 | read |
| `apps/web/components/notice-card.test.ts` | 수정 | `onGenerated` 를 받아 그린 시험 셋(성공 호출·실패 미호출·실패 뒤 성공) | read |
| `apps/web/components/pricing/prereg-form.tsx` | 수정 | `preregister_submit` 바로 뒤 `hasRecentHistoryDoorClick()` 이면 `history_preregister_submit{plan: eventPlan}`. import 에 함수 더하기 | read |
| `apps/web/components/pricing/prereg-form.test.ts` | 수정 | `lib/analytics` 의 `track`·`hasRecentHistoryDoorClick` 를 대체하고 표지 있음·없음 시험을 더한다 | read |
| `apps/web/components/subscribe-dialog.tsx` | 신규 | `SubscribeDialog`·`SubscribeVariant`·`HISTORY_DIALOG_TITLE`·`HISTORY_DIALOG_DESC`. `limit-dialog.tsx` 내용을 옮기고 머리 두 줄만 변형으로 고른다 | read |
| `apps/web/components/settlement/limit-dialog.tsx` | 삭제 | `subscribe-dialog.tsx` 로 옮김. 다른 import 없음(Grep 확인) | read |
| `apps/web/components/history-door.tsx` | 신규 | `HistoryDoor`·`HISTORY_DOOR_LABEL`·`HISTORY_DOOR_BADGE`. 노출 effect 한 번 | read |
| `apps/web/components/history-door.test.ts` | 신규 | Strict Mode 에서도 노출 한 번, 입구 글, 누르면 `onOpen` | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | `LimitDialog`·`limitDialogRef` 를 `SubscribeDialog` 상태로 바꾸고 `handleStartNextMonth` 에서 입구를 켠다. `BottomDock` 안 `ConsentBanner` 와 `BottomBar` 사이에 입구 | read |
| `apps/web/components/settlement/settlement-form.test.ts` | 수정 | 입구는 「다음 달 정산 시작」 뒤에만 보이고 다시 눌러도 하나뿐인 시험 | read |
| `apps/web/components/notice/notice-view.tsx` | 수정 | `NoticeContent` 입구 상태·창 상태, `NoticeCard onGenerated`, 「PDF 인쇄」 핸들러, 인쇄 버튼 위 입구, history 창 | read |

`bottom-bar.tsx`·`bottom-dock.tsx` 는 고치지 않는다. 입구는 `BottomDock` 의 자식으로 부모가 끼우고, 높이는 `BottomDock` 의 `ResizeObserver` 가 `--dock-h` 로 따라가 본문 아래 여백이 맞춰진다(context 사본 4절). 줄이 늘어도 `globals.css` 를 건드리지 않는다.

**손대지 말 것**: `components/pricing-view.tsx`·`app/pricing/`(TASK-2), `components/consent-banner.tsx`, `lib/ux-keys.ts`(TASK-0a), `lib/notice.ts`·`lib/print.ts`·`lib/storage.ts`·`lib/split.ts`·정산 파일, `lib/analytics.ts` 의 `onConsentChange`·`setConsent`·`storage` 리스너·`track` 본문, `app/notice/page.tsx`, 인수 시험(`apps/web/test/acceptance/`·`apps/web/e2e/`), 2차 창의 머리 문구·Key·가격 줄·`subscribe_intent_click`, 5차 「다음 달 정산 시작」 의 참고 문구·`next_month_start`·표지, 인쇄 순서(이벤트 다음 `window.print()`), 패키지 추가.

### analytics 본문(batch 1)

```ts
// 이력 입구 노출. 동의 granted·측정 ID 일 때만 보낸다. 동의가 나중에 정해져도 따라잡지 않는다
export function trackHistoryDoorView(placement: HistoryPlacement): void {
  if (!canTrack()) return;
  track({ name: "history_door_view", params: { placement } });
}

// 이력 입구 클릭. 누를 때마다 클릭·pricing_view{history}(5차 표지가 있으면 next_month_pricing_view 도)를 보내고
// 실제로 보낸 순간에만 세션 표지를 쓴다. 저장소를 못 쓰면 표지만 건너뛴다
export function trackHistoryDoorClick(
  placement: HistoryPlacement,
  now: Date = new Date(),
): void {
  if (!canTrack()) return;
  track({ name: "history_door_click", params: { placement } });
  track({ name: "pricing_view", params: { source: "history" } });
  if (hasNextMonthStarted()) {
    track({ name: "next_month_pricing_view", params: { source: "history" } });
  }
  try {
    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, now.toISOString());
  } catch {
    // 표지를 못 써도 이벤트는 이미 보냈다
  }
}

// 세션 표지가 있고 30분(경계 포함) 안이면 true. 지우지 않는다
export function hasRecentHistoryDoorClick(now: Date = new Date()): boolean {
  try {
    const raw = sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY);
    if (raw === null) return false;
    const clickedAt = Date.parse(raw);
    if (Number.isNaN(clickedAt)) return false;
    return now.getTime() - clickedAt <= HISTORY_CLICK_SESSION_TTL_MS;
  } catch {
    return false;
  }
}
```

스텁 위 「본문은 TASK-1 이 채운다」 주석은 위 설명 주석으로 바꾼다. 이벤트 params 에 금액·눈금·호실 이름·이메일을 싣지 않는다(`placement`·`source` 만).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 입구 이벤트 로직: analytics 본문·안내문 `onGenerated`·사전 등록 파생 이벤트 | `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/components/notice-card.tsx`, `apps/web/components/notice-card.test.ts`, `apps/web/components/pricing/prereg-form.tsx`, `apps/web/components/pricing/prereg-form.test.ts` | 중간: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6 --only apps/web/lib/analytics.test.ts --only apps/web/components/notice-card.test.ts --only apps/web/components/pricing/prereg-form.test.ts --only apps/web/test/acceptance/i6-history-door.test.ts`. 마지막: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` |
| 2 | 입구·구독 안내 창 화면: 두 화면 하단 바 맨 위 줄 입구, 한도 창을 공용 `SubscribeDialog` 로 이전 | `apps/web/components/subscribe-dialog.tsx`, `apps/web/components/history-door.tsx`, `apps/web/components/history-door.test.ts`, `apps/web/components/settlement/limit-dialog.tsx`(삭제), `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement/settlement-form.test.ts`, `apps/web/components/notice/notice-view.tsx` | 중간: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6 --only apps/web/components/history-door.test.ts --only apps/web/components/settlement/settlement-form.test.ts --only apps/web/e2e/acceptance/i6-history-door.spec.ts --only apps/web/e2e/acceptance/i6-history-door-events.spec.ts --only apps/web/e2e/acceptance/i2-settlement.spec.ts`. 마지막: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` |

- 한 책임: batch 1 은 「입구가 낼 이벤트와 그 판정」, batch 2 는 「입구와 창이 화면에 보이는 것」. batch 1 만으로도 화면은 5차 그대로다(`onGenerated` 는 선택 prop 이고 `hasRecentHistoryDoorClick` 은 표지가 없으면 false).
- 단위 시험이 새로 쓰거나 고치는 결함 종류(`test-conventions.md`): batch 1 은 경계값(30분 포함 경계)·null 빈값(표지 없음·시각 아님)·판정 순서(복사 성공 때만 `onGenerated`, 표지 있을 때만 파생 이벤트), batch 2 는 화면 동작 판정(입구 조건부 렌더·방문당 노출 한 번). 시험 파일은 위 포함 파일에 모두 들어 있다.
- batch 2 실행 순서: (1) `subscribe-dialog.tsx` 신설과 `settlement-form.tsx` 의 한도 창 연결, `limit-dialog.tsx` 삭제 → 2차 시험(`i2-settlement.spec.ts`)이 그대로 green 인지 확인. (2) `history-door.tsx`·`history-door.test.ts`. (3) `settlement-form.tsx` 입구 연결·`settlement-form.test.ts`. (4) `notice-view.tsx` 연결.
- 허용 분할선: 워커가 batch 2 diff 가 5파일·200줄을 한참 넘기면 (1) 을 2a(한도 창 이전, 화면 동일), (2)~(4) 를 2b(입구 화면)로 나눠 커밋한다. 이때도 2b 는 입구 신설과 두 화면 배치를 같은 커밋에 둔다. 나눠도 검증 매핑의 batch 번호는 2 로 적는다.

### 파일별 변경 줄 단위(batch 1)

1. `analytics.ts`: 276~288행을 위 「analytics 본문」 으로 바꾼다. 상수·타입은 손대지 않는다(이미 있다).
2. `notice-card.tsx`: 8~11행 `NoticeCardProps` 에 `onGenerated?: () => void;` 를 더하고 17행 구조분해에 `onGenerated` 를 더한다. 45행 다음 줄에 `onGenerated?.();`. 실패 갈래(`else`)에는 부르지 않는다. `trackNoticeGenerate` 호출 순서·인자는 그대로다.
3. `prereg-form.tsx`: 4행 import 에 `hasRecentHistoryDoorClick` 을 더하고 48행 `preregister_submit` 바로 뒤에 아래를 둔다. `moveout_preregister_submit` 블록은 그대로 그 뒤다.

```ts
if (hasRecentHistoryDoorClick()) {
  track({ name: "history_preregister_submit", params: { plan: eventPlan } });
}
```

4. `analytics.test.ts`: 새 describe 안 `beforeEach` 에서 `sessionStorage.clear()`(파일 전역 `beforeEach` 는 `localStorage` 만 비운다). 사례는 4절 V4 행.

## 4. 검증 매핑

### 시험이 요구하는 DOM 계약(batch 2 구현자가 맞춘다)

인수 시험 원문(`i6-history-door.spec.ts`·`i6-history-door-events.spec.ts`·2차 `i2-settlement.spec.ts`·`i2-pricing.spec.ts`·`e2e/support/app.ts`)에서 뽑았다. Key 상수는 `lib/ux-keys.ts` 의 `uxKeys.multiUnitUtilitySplitterI601HistoryDoor` 같은 이름이고 시험은 `K6.door01` 등으로 읽는다.

| 대상 | 시험이 보는 것(출처) | 구현 계약 |
|---|---|---|
| 입구 요소 | `byKey(K6.door02)` `tagName === "BUTTON"`, `toHaveText("월별 정산 이력 구독·출시 예정")`, `toHaveAccessibleName` 같은 글(i6-history-door TC-001) | `<button type="button" data-ux-key=…>`. 안에 `<svg aria-hidden="true">`, `<span>월별 정산 이력</span>`, **글 노드 `{" "}` 한 칸**, `<span>구독·출시 예정</span>`. 공백 노드가 없으면 `textContent` 가 「…이력구독·출시…」 로 붙어 `toHaveText` 가 진다 |
| 입구가 없는 때 | 첫 방문 계산 직후 `door01` count 0. 「다음 달 정산 시작」 누르기 전 `door01` count 0. 안내문 화면에 막 들어온 상태·복사 실패 뒤 `door02` count 0 | 부모 상태가 false 면 요소를 아예 그리지 않는다(숨김 아님) |
| 입구가 생기는 때 | 「다음 달 정산 시작」 뒤 `door01` count 1, 한 번 더 눌러도 1. 101호 복사 성공 뒤 `door02` count 1, 102호 더 복사·3초 뒤 「복사했습니다」 사라져도 1. 「PDF 인쇄」 클릭 뒤 `printCalls === 1` 이고 `door02` count 1 | 정산 화면은 `handleStartNextMonth` 에서 `if (!saved) return` 다음 `setHistoryDoorShown(true)`. 안내문 화면은 `onGenerated` 와 「PDF 인쇄」 핸들러(`printNotices` 호출 앞) |
| 인쇄 미디어 | `emulateMedia("print")` 뒤 `door02` `toBeHidden` | `NoticeContent` 의 하단 바 묶음 `div.print:hidden` 안에 둔다(이미 있다) |
| 본문 불변 | 복사 뒤 입구가 나타나도 첫 카드 문서 기준 top 불변 | 입구는 `BottomDock`(fixed) 안이라 본문이 밀리지 않는다. 입구를 카드 목록 안에 끼우지 않는다 |
| 창 틀 | `getByRole("dialog").and(byKey(limitDialog))` 가 보임, `byKey(limitDialog)` count 1, `toHaveAttribute("aria-modal","true")` | 네이티브 `<dialog>` + `showModal()`(role dialog 암시). `aria-modal="true"` 를 속성으로 단다. 열린 동안 이 Key 요소는 하나 |
| 창 이름 | `byKey(title0N)` `toHaveText("월별 정산 이력은 구독 기능입니다")`, 그 요소의 `id` 가 있고 창 `aria-labelledby` 와 같다 | history 변형 `h2` 에 `data-ux-key=title0N`·`id={useId()}`, 창 `aria-labelledby` 가 그 id. limit 변형은 2차 그대로(`h2` id, Key 없음) |
| 창 설명 | `byKey(desc0N)` `toHaveText("지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.")`, 요소 `id` 와 창 `aria-describedby` 같음 | history 변형 설명 `p` 에 `data-ux-key=desc0N`·`id`, 창 `aria-describedby` 가 그 id. limit 변형에는 `aria-describedby` 를 달지 않는다(2차 그대로) |
| 창 안 요소 | `limitPriceMonthly` 가 「4,900원」, `limitPriceYearly` 가 「39,000원」, `limitStartMonthly`·`limitStartYearly` 각 count 1, 창에 「5번째 호실부터는 구독으로 계산합니다」 없음, 닫기 `limitClose`. 2차 시험은 `toHaveText("월 4,900원")`·`"월 구독 시작"` | 가격 두 줄·구독 시작 링크·닫기는 2차 `PLANS` 그대로(Key 2차 `i2.01.*`). history 머리 문구일 때 limit 머리 문구를 그리지 않는다 |
| 포커스 가두기 | 입구를 Enter 로 열고 `Tab` 열 번, 매번 `poll(focusInside)` 가 true(`byKey(limitDialog).contains(document.activeElement)`) | 창이 열린 동안 `document` 에 capture `keydown` 을 걸어 `Tab` 일 때: 포커스가 창 밖(`body` 포함)이면 첫 요소로, 마지막 요소에서 `Tab` 이면 첫 요소로, 첫 요소에서 `Shift+Tab` 이면 마지막 요소로 `preventDefault` 후 이동. 대상은 창 안 `button`·`a[href]`(history 변형 셋: 닫기·월·연). 닫히면 리스너를 푼다 |
| 닫기 | 「닫기」 클릭, `Escape` 모두 `byKey(limitDialog)` **count 0**, 그 뒤 `door` `toBeFocused`(2차: 「호실 추가」 `toBeFocused`), 호실 값·`billMonth`·카드 금액 그대로 | `close` 이벤트(닫기·ESC·가림막 클릭 공통)에서 `onClose()` 로 부모가 창 상태를 비워 마운트를 없애고 `returnFocusRef.current?.focus()`. 입력 상태는 건드리지 않는다 |
| 다시 열기 | `Space` 로 입구를 다시 열면 `dialog` 보임 | 열 때마다 새로 마운트·`showModal()`. 이미 열린 `dialog` 에는 `showModal()` 을 부르지 않는다(`if (!dialog.open)`) |
| 구독 시작 | `limitStartMonthly` 클릭 → `/pricing?plan=monthly`, `selectedPlan`, 사전 등록 완료 문장 | `Link href="/pricing?plan=…"` 와 `subscribe_intent_click{plan}` 2차 그대로. history 창을 열 때 `subscribe_intent_click` 은 0(TC-003) |
| 이벤트 | 입구 클릭 한 번에 `history_door_click`·`pricing_view{source:"history"}` 한 번씩, `unit_limit_hit` 0, 닫고 다시 누르면 클릭 이벤트만 하나씩 더(노출은 그대로), 인쇄·복사 거절 뒤 노출 0, 거절한 브라우저 이벤트 0·세션 표지 null·`blockedRequests` 0, 동의 전 그려진 입구는 동의 뒤에도 노출·클릭 0 | 창은 이벤트를 보내지 않는다. 입구는 `HistoryDoor` 안 ref 로 노출 한 번. 클릭은 부모 `onOpen` 이 `trackHistoryDoorClick(placement)` 뒤 창을 연다. 동의를 따라잡는 리스너를 만들지 않는다 |
| 2차 한도 창 | `openLimitDialog`(4호실에서 「호실 추가」)가 `getByRole("dialog").and(byKey(limitDialog))` 를 찾음, `unit_limit_hit`·`pricing_view{dialog}` 각 한 번 | `addUnit` 은 `setDialog({kind:"limit"})` 와 기존 `track` 호출을 그대로 둔다. 창 틀 role dialog·Key 유지 |

### V 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `apps/web/test/acceptance/i6-history-door.test.ts` TC-i6-005: 동의 없음·거절 때 이벤트·표지 없음, granted 때 `history_door_view`·`history_door_click`·`pricing_view{history}`, 5차 표지가 있으면 `next_month_pricing_view{history}`, 표지 시각, 29분 true·31분 false·시각 아님 false, 상수 두 값. `gate_verify.sh --only` 로 돌린다 | V1 (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i6-005 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i6-history-door.test.ts"`. |
| V2 | 2 | integration | `e2e/acceptance/i6-history-door.spec.ts` TC-i6-001(안내문 뒤 입구·창·닫은 뒤 입구 포커스·호실 금액 그대로·복사 거절·PDF 인쇄 때 입구, 인쇄 미디어 숨김)·TC-i6-002(다음 달 입구·Enter·Tab 열 번·ESC·Space·월 구독 시작·사전 등록 완료) | V2 (integration, Playwright, 화면): 같은 검증의 Playwright 실행에서 TC-i6-001·002 가 green 이다(must AC-i6-001·002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i6-history-door.spec.ts"`. |
| V3 | 2 | integration | `e2e/acceptance/i6-history-door-events.spec.ts` TC-i6-003(방문당 노출 한 번·클릭 때마다 이벤트·개인 값 없음·PDF 인쇄·복사 거절)·TC-i6-004(next_month 자리·거절·동의 전 그린 입구)·TC-i6-006(표지 있음·31분 전·29분 전·입구 안 누름·거절). 세 TC 모두 입구를 눌러야 해 batch 2 뒤에 돌린다. TC-i6-006 의 파생 이벤트 판정은 batch 1 단위 시험(V4)이 먼저 받는다 | V3 (integration, 지표 이벤트): 같은 실행에서 TC-i6-003(EVT-01·02)·TC-i6-004(EVT-01·02)·TC-i6-006(EVT-03·04)이 green 이다(must AC-i6-003·004, AC-i6-002). 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i6-history-door-events.spec.ts"`. |
| V4 | 1 | unit | `lib/analytics.test.ts`: (a) 동의 granted 에서 `trackHistoryDoorView` 가 `["event","history_door_view",{placement}]` 한 줄, 동의 없음·거절은 dataLayer 를 만지지 않음 (b) `trackHistoryDoorClick` 이 클릭·`pricing_view{history}` 를 보내고 표지에 `now` ISO 를 씀, 누를 때마다 반복, 5차 표지가 있으면 `next_month_pricing_view{history}` 추가 (c) 측정 ID 가 비면 동의해도 세션 표지 없음 (d) `setItem` 이 던져도 `trackHistoryDoorClick` 이 던지지 않고 이벤트는 감 (e) `getItem` 이 던져도 `hasRecentHistoryDoorClick` 이 던지지 않고 false (f) 정확히 30분 true·1ms 더 false·표지 없음·시각 아님 false. `components/notice-card.test.ts`: 복사 성공이면 `onGenerated` 한 번, 복사 실패면 호출 0, 실패 뒤 성공이면 한 번. `components/pricing/prereg-form.test.ts`: `hasRecentHistoryDoorClick` 이 true 면 `preregister_submit` 다음 `history_preregister_submit` 이 같은 plan 으로, false 면 `history_preregister_submit` 없음 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/notice-card.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 저장소를 못 쓸 때 `trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 이 던지지 않는 경우, 측정 ID 가 없을 때 세션 표지를 쓰지 않는 경우, 복사 실패 때 `onGenerated` 를 부르지 않는 경우, 표지 없을 때 `history_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V4 | 2 | unit | `components/settlement/settlement-form.test.ts`: 저장된 정산이 있는 화면에서 입구는 처음엔 없고 「다음 달 정산 시작」 을 누르면 `door01` 이 하나 생기고 글이 「월별 정산 이력 구독·출시 예정」, 다시 눌러도 하나. `components/history-door.test.ts`: `StrictMode` 로 그려도 `trackHistoryDoorView` 가 `placement` 로 한 번, 다시 그려도 한 번, 누르면 `onOpen` 한 번 | V4 (unit): `cd apps/web && npx vitest run lib/analytics.test.ts components/notice-card.test.ts components/pricing/prereg-form.test.ts components/settlement/settlement-form.test.ts` 가 green 이고, 저장소를 못 쓸 때 `trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 이 던지지 않는 경우, 측정 ID 가 없을 때 세션 표지를 쓰지 않는 경우, 복사 실패 때 `onGenerated` 를 부르지 않는 경우, 표지 없을 때 `history_preregister_submit` 을 보내지 않는 경우를 각각 본다. |
| V5 | 2 | integration | `npm run build` 뒤 `playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i6-007` 와 `vitest run test/acceptance --exclude 'test/acceptance/i6-pricing-consent.test.ts'` 가 실패 0. 특히 2차 한도 창(`i2-settlement.spec.ts` TC-i2-005, `i2-pricing.spec.ts` TC-i2-006·014)·안내문·인쇄·5차 다음 달 시험 | V5 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i6-007"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i6-pricing-consent.test.ts'"` 에서 실패가 0 이다(1~5차 인수 시험 포함, 특히 2차 한도 창·안내문·인쇄 시험과 5차 다음 달 시험). |
| V6 | 2 | static | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 0건·종료 코드 0, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0. 새 마크업은 토큰 클래스(`text-body`·`text-meta`·`border-hairline`·`rounded-control`)만 쓰고 임의 값(`[15px]`)·이모지·새 hex 를 쓰지 않는다 | V6 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V7 | 2 | static | `npm --prefix apps/web ci && npm --prefix apps/web run build` 종료 코드 0, `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` 에서 `GATE_VERIFY_RESULT=green`(batch 마지막 회차) | V7 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V8 | 2 | static | `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 가 2절 영향 파일과 이 문서 경로뿐이고 금지 경로가 없음. `git grep -n "unit_limit_hit" -- apps/web/components/subscribe-dialog.tsx apps/web/components/history-door.tsx` 결과 없음(주석에도 이 낱말을 쓰지 않는다) | V8 (범위·이벤트 자리): `git diff --name-only epic/multi-unit-utility-splitter-i6...HEAD` 에 `apps/web/components/pricing-view.tsx`·`apps/web/app/pricing/`·`apps/web/components/consent-banner.tsx`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/notice.ts`·`apps/web/lib/print.ts` 가 없고, `git grep -n "unit_limit_hit" -- apps/web/components/subscribe-dialog.tsx apps/web/components/history-door.tsx` 의 결과가 없다(창과 입구는 한도 이벤트를 보내지 않는다). |

### 화면 구현 요지(batch 2)

`subscribe-dialog.tsx`:

```tsx
export type SubscribeVariant =
  | { kind: "limit" }
  | { kind: "history"; screen: "01" | "02" };

export const HISTORY_DIALOG_TITLE = "월별 정산 이력은 구독 기능입니다";
export const HISTORY_DIALOG_DESC =
  "지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";

export function SubscribeDialog({ variant, returnFocusRef, onClose }: {
  variant: SubscribeVariant;
  returnFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  // 열 때만 마운트된다. mount effect 에서 showModal(), document capture keydown 으로 Tab 가두기
}
```

- `variant` 로 고르는 것은 `h2` 문구·Key, 설명 `p` 문구·Key, `aria-describedby` 뿐이다. 01·02 Key 는 `uxKeys.multiUnitUtilitySplitterI601HistoryTitle`·`…I601HistoryDesc`·`…I602HistoryTitle`·`…I602HistoryDesc`.
- 창 틀 `data-ux-key` 는 두 변형 모두 `uxKeys.multiUnitUtilitySplitterI201LimitDialog`(2차 `openLimitDialog` 가 찾는다). 클래스(`rounded-t-surface bg-raised shadow-overlay backdrop:bg-ink/55` 등)는 기존 `LimitDialog` 그대로 옮긴다.
- `onClose`(`<dialog onClose>`)는 `handleClose` 로 `onClose()` 다음 `returnFocusRef.current?.focus()`. 가림막 클릭(`event.target === event.currentTarget`)은 `close()` 호출 그대로.
- 마운트 effect: `const d = ref.current; if (d && !d.open) d.showModal();` 로 Strict Mode 이중 실행에서 두 번 열지 않고, cleanup 에서 `close()` 를 부르지 않는다(부르면 `close` 이벤트가 부모를 다시 비운다).
- 이 파일에 이벤트 호출(`unit_limit_hit` 포함 어떤 `track` 도 한도 이벤트)을 두지 않는다. `subscribe_intent_click` 만 구독 시작 링크 `onClick` 에서 보낸다(2차 그대로).

`history-door.tsx`:

```tsx
export const HISTORY_DOOR_LABEL = "월별 정산 이력";
export const HISTORY_DOOR_BADGE = "구독·출시 예정";

export function HistoryDoor({ placement, uxKey, buttonRef, onOpen }: {
  placement: HistoryPlacement;
  uxKey: string;
  buttonRef?: Ref<HTMLButtonElement>; // React 19 라 ref 를 prop 으로 받는다
  onOpen: () => void;
}) {
  const viewedRef = useRef(false);
  useEffect(() => {
    if (viewedRef.current) return;
    viewedRef.current = true;
    trackHistoryDoorView(placement);
  }, [placement]);
  // <button type="button" ref=… data-ux-key=… onClick={onOpen} className=…> 아이콘 · 라벨 · {" "} · 표지
}
```

- 클래스: 버튼 `flex h-11 w-full items-center gap-2 rounded-control border border-hairline bg-raised px-3 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action`, 표지 `ml-auto shrink-0 rounded-full border border-hairline px-2.5 py-0.5 text-meta font-normal text-ink-muted`(정산 화면 「무료로 4호실까지」 알약과 같다). 흐림·`disabled`·`opacity` 를 쓰지 않는다(눌리는 버튼이다). 자물쇠는 20px `viewBox="0 0 20 20"`, `strokeWidth={1.75}`, `aria-hidden="true"`, 예: `<rect x="4.5" y="9" width="11" height="7.5" rx="2"/><path d="M7 9V6.5a3 3 0 016 0V9"/>`. 이모지·새 색 없음.
- 부모가 ref 로 버튼에 포커스를 돌려줘야 하므로 `buttonRef` 는 입구 하나당 부모가 하나씩 든다.

`settlement-form.tsx`(줄 번호는 편집 전 기준):

1. 57행 import 를 `SubscribeDialog`·`HistoryDoor`·`trackHistoryDoorClick`(`../../lib/analytics` import 묶음 13~19행)로 바꾼다. 157행 `limitDialogRef` 를 지우고 `const [dialog, setDialog] = useState<SubscribeVariant | null>(null)`, `const [historyDoorShown, setHistoryDoorShown] = useState(false)`, `const doorRef = useRef<HTMLButtonElement>(null)` 를 둔다.
2. 211~226행 `handleStartNextMonth`: `const saved = loadSettlement(); if (!saved) return;` 바로 다음 줄에 `setHistoryDoorShown(true);`. 이후 줄은 그대로.
3. 292~309행 `addUnit`: `limitDialogRef.current?.showModal()` 을 `setDialog({ kind: "limit" })` 로 바꾼다. 아래 `track` 셋·`return` 은 그대로.
4. `openHistory()` 신설: `trackHistoryDoorClick("next_month"); setDialog({ kind: "history", screen: "01" });`.
5. 537~549행: `BottomDock` 안에서 `<ConsentBanner />` 다음, `{showBar && <BottomBar/>}` 앞에 `{historyDoorShown && <div className="px-4 pt-3"><HistoryDoor placement="next_month" uxKey={uxKeys.multiUnitUtilitySplitterI601HistoryDoor} buttonRef={doorRef} onOpen={openHistory} /></div>}`. 546~549행 `LimitDialog` 대신 `{dialog && <SubscribeDialog variant={dialog} returnFocusRef={dialog.kind === "limit" ? unitAddRef : doorRef} onClose={() => setDialog(null)} />}`.

`notice-view.tsx`(줄 번호는 편집 전 기준):

1. `NoticeContent` 안 `useState(notice)` 다음, `if (notice === null)`(36행) **앞**에 `const [historyDoorShown, setHistoryDoorShown] = useState(false)`, `const [historyOpen, setHistoryOpen] = useState(false)`, `const doorRef = useRef<HTMLButtonElement>(null)`(훅은 조건 return 앞이어야 한다).
2. 75~79행 `NoticeCard` 에 `onGenerated={() => setHistoryDoorShown(true)}`.
3. 88행 「PDF 인쇄」 `onClick` 을 `setHistoryDoorShown(true); printNotices(result.units.length);` 로(상태를 켠 다음 `printNotices`, 인쇄 순서 `trackNoticeGenerate` → `window.print()` 는 `printNotices` 안이라 그대로).
4. 84~93행 `BottomDock` 안: 인쇄 버튼 `div` 앞에 `{historyDoorShown && <div className="px-4 pt-3"><HistoryDoor placement="after_notice" uxKey={uxKeys.multiUnitUtilitySplitterI602HistoryDoor} buttonRef={doorRef} onOpen={() => { trackHistoryDoorClick("after_notice"); setHistoryOpen(true); }} /></div>}`. 이미 이 묶음이 `div.print:hidden` 안이다.
5. `</BottomDock>` 뒤(같은 `print:hidden` 안 또는 fragment 끝): `{historyOpen && <SubscribeDialog variant={{ kind: "history", screen: "02" }} returnFocusRef={doorRef} onClose={() => setHistoryOpen(false)} />}`. 창은 `print:hidden` 래퍼 밖에 있어도 모달이 닫힌 채로는 마운트되지 않아 인쇄에 찍히지 않는다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. 영향받는 export 와 caller(graphify 없이 Grep 으로 센 값): `NoticeCard` caller 1곳(`notice-view.tsx`), `PreregForm` caller 1곳(`pricing-view.tsx`, 이 task 에서 안 고침), `LimitDialog` caller 1곳(`settlement-form.tsx`, 삭제 대상), `lib/analytics.ts` 의 세 함수는 TASK-0a 스텁이라 caller 는 이 task 가 새로 만든다. `onGenerated` 는 선택 prop 이라 기존 호출·시험이 그대로 컴파일된다. caller 5 이하라 batch 분할·호환 전략은 필요 없다. graphify skip 사유: MCP 연결 끊김(CONNECTION_CLOSED).
- 리스크: `SubscribeDialog` 를 열 때만 마운트하는 변경이 2차 한도 창 시험에 영향을 줄 수 있다. 2차 시험은 `toBeHidden()`·`toBeVisible()`·`toBeFocused()` 로 보므로 통과하고 새 시험만 `toHaveCount(0)` 이다. 대응: batch 2 (1) 단계에서 `i2-settlement.spec.ts`·`i2-pricing.spec.ts` 를 먼저 돌린다.
- 리스크: Chromium 이 모달 안 `Tab` 을 창 밖(문서 끝)으로 보낼 수 있어 TC-i6-002 의 열 번 `Tab` 이 깨진다. 대응: 창 안에서만 도는 capture `keydown` 핸들러(4절 DOM 계약 표). 핸들러가 `Escape`·`Enter`·`Space` 를 가로채지 않게 `Tab` 만 다룬다.
- 리스크: 입구 라벨의 공백 노드 누락. 대응: `{" "}` 와 `history-door.test.ts` 가 `textContent` 를 본다.
- 리스크: 노출 effect 가 Strict Mode 개발 모드에서 두 번 불린다. 대응: `useRef` 로 막고 `history-door.test.ts` 가 `StrictMode` 로 그려 본다(ADR 요구).
- 리스크: `verify_gate_mapping.py` 가 task V 줄을 `V1 (integration, vitest):` 꼴로 못 읽을 수 있다(TASK-0a 문서가 같은 형식에서 red 를 만났다). 대응: 표는 task 원문 V1~V8 을 모두 담았고 손으로 대조했다. 스크립트 결과는 `skipped`(형식 밖, scope=assignment-only)다. task 파일은 시점 박제라 고치지 않는다.
- 리스크: `gate_verify.sh --only` 는 `ultra.config.json` 에 `partial_gate` 가 있어야 하고 이 작업 트리에서는 설정 파일을 찾지 못했다. 대응: `--only` 가 오류로 끝나면 전체 게이트(`--only` 없이)로 batch 중간 확인을 대신한다.
- 리스크: 입구 때문에 하단 바가 두 줄이 되어 호실 목록 높이가 44px 남짓 준다. 대응: `--dock-h` 가 자동으로 본문 아래 여백을 늘린다(UXDR-0006 Negative로 받아들인 비용).
- 리스크: 동의 전에 그려진 입구를 같은 방문에서 동의 뒤 누르면 `history_door_click` 만 나고 노출이 없다(ADR-0006 3절). 대응: 동의 띠가 하단 바를 덮어 드문 경로이고 GA4 탐색이 본다. 이 task 는 따라잡기를 만들지 않는다(TC-i6-004 가 단언).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `apps/web/test/acceptance/i6-history-door.test.ts` TC-i6-005 green (`GATE_PARTIAL_RESULT=green`, 인수 시험 포함 4파일)<br>V4(batch 1 몫) 충족 · unit `lib/analytics.test.ts`·`components/notice-card.test.ts`·`components/pricing/prereg-form.test.ts` green. V4 의 `settlement-form.test.ts` 는 batch 2 몫<br>전체 게이트 `GATE_VERIFY_RESULT=green checks=6` | 공용 심볼 시그니처 변경 없음(`trackHistoryDoorView`·`trackHistoryDoorClick`·`hasRecentHistoryDoorClick` 은 TASK-0a 스텁 시그니처 그대로 본문만 채움, `NoticeCardProps.onGenerated` 는 선택 prop 추가). graphify MCP 연결 실패(CONNECTION_CLOSED)로 호출 못 함. skip: MCP 끊김, Grep 으로 `NoticeCard` caller 1곳(`notice-view.tsx`)·`PreregForm` caller 1곳(`pricing-view.tsx`) 확인, 둘 다 기존 호출이 그대로 컴파일 | 돌림. 판별자 셋을 임시로 뒤집어 빨간불을 확인한 뒤 되돌림: (1) `hasRecentHistoryDoorClick` 의 `<=` 를 `<` 로 (2) `notice-card.tsx` 의 `onGenerated?.()` 호출 삭제 (3) `prereg-form.tsx` 의 `hasRecentHistoryDoorClick()` 을 부정으로. 세 파일 모두 red(3파일 5건 실패, `GATE_PARTIAL_RESULT=red`), 되돌린 뒤 green | - 테스트: apps/web/lib/analytics.test.ts ← V1·V4 — 케이스 14개(test.each 로 펼친 것 포함) / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 4·화면 동작 0. 나머지 7개는 동의·측정 ID 조건과 저장소 예외 삼킴 판정(`trackHistoryDoorView`·`trackHistoryDoorClick` 이 보낼지 가르는 판정과 표지 쓰기)이다<br>- 테스트: apps/web/components/notice-card.test.ts ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 0 (복사 성공 때만 `onGenerated`)<br>- 테스트: apps/web/components/pricing/prereg-form.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (표지 있을 때만 파생 이벤트)<br>- 테스트 이름: 제목 19개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 19개 = 케이스 19개. 이벤트를 보낼지 가르는 판정 테스트는 test-conventions 의 「쓰지 않는 것」 대상이나 task V4 와 impl-plan 4절이 명시해 남겼다(V 줄을 지목할 수 있음). 세션 표지 시각·30분 경계·null 빈값은 V1·V4 가 직접 요구<br>- 모킹: 상한 안 — prereg-form 시험은 `lib/analytics` 를 대체하지 않고 실제 전송 함수로 `window.dataLayer` 를 읽어 협력자를 `submitPreregistration` 하나로 유지(impl-plan 3절은 `track`·`hasRecentHistoryDoorClick` 대체를 적었으나 그러면 셋이라 상한을 넘는다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(batch 2 몫) 충족 · unit `components/history-door.test.ts`·`components/settlement/settlement-form.test.ts` green (`GATE_PARTIAL_RESULT=green checks=1 files=2`)<br>V2·V3 미실행 — Playwright 가 래퍼 게이트(`partial_gate`)에 없어 `--only <spec>` 이 「어느 명령에도 안 맞는 파일」 로 거부됨. 4절 DOM 계약 표를 spec 원문(`i6-history-door.spec.ts`·`i6-history-door-events.spec.ts`·`e2e/support/app.ts`)과 항목별로 대조해 코드에 반영했다. satisfied: not-yet<br>V5 미실행(같은 사유) — 2차 `i2-settlement.spec.ts` TC-i2-005·`i2-pricing.spec.ts`·`pricing.spec.ts`·`i2-notice.spec.ts`·`i5-next-month*.spec.ts` 원문을 읽고 충돌 없음 확인(닫힌 창은 `toBeHidden` 이라 마운트 해제로도 통과). satisfied: not-yet<br>V6 충족 · static `seo_static.py apps/web/out` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`, `ui_lint.py apps/web` 종료 0(출력 없음)<br>V7 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`(npm ci·eslint·tsc·vitest·build·release build)<br>V8 충족 · static 변경 파일이 batch 2 목록뿐(금지 경로 없음), `unit_limit_hit` Grep 결과 `subscribe-dialog.tsx`·`history-door.tsx` 0건(`settlement-form.tsx` `addUnit` 한 줄만) | `LimitDialog` export 삭제(caller 1곳 `settlement-form.tsx`, 같은 batch 에서 `SubscribeDialog` 로 바꿈), 새 export `SubscribeDialog`·`SubscribeVariant`·`HISTORY_DIALOG_TITLE`·`HISTORY_DIALOG_DESC`·`HistoryDoor`·`HISTORY_DOOR_LABEL`·`HISTORY_DOOR_BADGE`. skip: graphify MCP 연결 실패(CONNECTION_CLOSED). Grep 으로 `LimitDialog`·`limit-dialog` 를 찾아 소스 참조 0건 확인(`.next` 빌드 산출물만) | 돌림. (1) `history-door.tsx` 의 `if (viewedRef.current) return;` 삭제 (2) 같은 파일 `onClick={onOpen}` 삭제 (3) 같은 파일 라벨 뒤 `{" "}` 삭제 → 3건 red(`GATE_PARTIAL_RESULT=red`). (4) `settlement-form.tsx` 의 `historyDoorShown` 초기값을 `true` 로 → 「막 열면 입구가 없고」 시험 red. 되돌린 뒤 green. 「두 번 눌러도 하나」 시험은 boolean 상태라 물 변이를 만들지 못해 돌리지 않았다 | - 테스트: apps/web/components/history-door.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (Strict Mode 이중 effect 에서도 노출 한 번, 누르면 `onOpen` 한 번)<br>- 테스트: apps/web/components/settlement/settlement-form.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (「다음 달 정산 시작」 뒤에만 입구, 다시 눌러도 하나)<br>- 테스트 이름: 제목 4개 대조, 「그 자리 이름으로」 → 「입구 위치 값으로」<br>- 케이스 판단: 시나리오 4개 = 케이스 4개. 노출 이벤트 한 번 시험은 test-conventions 「쓰지 않는 것」(이벤트 전송 판정) 대상이나 task V4 와 impl-plan 4절 V4 행이 `StrictMode` 로 한 번을 명시해 남겼다. 「두 번 눌러도 하나」 는 역변이로 물 변이가 없지만 V4 가 「다시 눌러도 하나」 를 직접 요구해 남겼다. 입구 글(공백 노드)은 V4 가 settlement-form 시험에 두라고 해 history-door 시험에 겹쳐 두지 않았다<br>- 모킹: 상한 안 — history-door 시험은 `lib/analytics` 를 대체하지 않고 실제 전송 함수로 `window.dataLayer` 를 읽음(대체 0개). settlement-form 은 기존 `next/navigation` 대체 하나 그대로<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 원문 사본: `.planning/epics/multi-unit-utility-splitter-i6/context/TASK-1.md`(ADR-0006 2절 부연·UX-i6-01·02 1절·analytics-spec EVT-01~04·지금 코드의 자리). TC 원문은 `context/TASK-0d.md` 2절, ADR 6절 시그니처는 `context/TASK-0a.md` 2절.
- TASK-2 와 나란히 돈다. 이 task 는 `prereg-form.tsx`, TASK-2 는 `pricing-view.tsx`·`app/pricing/page.tsx` 라 겹치지 않는다. `hasRecentHistoryDoorClick` 은 TASK-0a 스텁이었고 batch 1 에서 본문이 채워진다.
- 인수 시험 계약 출처: `apps/web/e2e/acceptance/i6-history-door.spec.ts`(TC-i6-001·002), `i6-history-door-events.spec.ts`(TC-i6-003·004·006), `apps/web/test/acceptance/i6-history-door.test.ts`(TC-i6-005), `apps/web/e2e/support/app.ts`. `node_modules` 가 없어 시험은 돌려 보지 못했고 소스 읽기로만 확인했다.
