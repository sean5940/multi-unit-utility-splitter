<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: multi-unit-utility-splitter
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/tasks/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 정산 입력·계산 화면(UX-01)과 계산·저장·지표·동의, 검색 노출 파일, 바닥 법적 링크

## 판정 요약

- 만드는 것: 계산 로직 4개 파일(`split`·`format`·`storage`·`analytics`)과 각 단위 시험, 입력 상태 모델, `/` 화면(입력·호실 줄·결과·하단 바·한도 창·동의 띠), 바닥 법적 링크, 검색 노출 파일(메타·JSON-LD·sitemap·robots·llms.txt·OG 이미지).
- 지금 판정할 것:
  - D1(task 와 다름): task 2절은 OG 이미지를 `public/og.png` 로 적었지만 무인 워커는 PNG 바이너리를 만들 수 없다. 대신 `app/og.png/route.ts`(`next/og` ImageResponse, `force-static`)를 1순위로 둔다. 출력이 `out/og.png` 로 확장자를 가져 Firebase Hosting 이 `image/png` 로 내보내서다. `app/opengraph-image.tsx` 는 정적 내보내기에서 확장자 없는 파일로 나갈 수 있어 2순위, 둘 다 빌드가 안 되면 `public/og.svg`(크롤러 중 SVG 를 못 읽는 곳이 있다)를 3순위로 둔다. 한글 글꼴 파일을 못 얻어 그림에는 글자 없이 계량기 숫자창 모양과 숫자만 그린다.
  - D2(명세에 없음): `nextMonthInput` 은 호실 이름·공과금 종류·방식은 두고 `billTotal`·`billUsage` 를 `null` 로 비운다. ADR 6절은 「이름·방식·공과금은 그대로」 라고만 적었다. 지난달 총액을 남기면 이번 달 눈금만 넣고도 틀린 총액으로 금액이 나와 세입자에게 잘못 청구될 수 있어 비웠다. 총액까지 남기자는 뜻이면 한 줄(`billTotal: saved.billTotal`)만 바꾸면 된다.
  - D3(명세에 없음): `localStorage`·`sessionStorage` 를 못 쓰는 브라우저(사생활 보호 모드 등)에서는 저장·불러오기를 조용히 건너뛴다. 문구·재시도 UI 가 없다(UX-01 의 na 상태는 loading·offline 뿐이다). 이 경우 다음 달 정산이 동작하지 않는다.
  - D4(명세 해석): `reading_error` 는 이번 달 눈금 칸이 포커스를 가지고 있는 동안은 숨기고 칸을 떠나면 보인다(TC-006 「칸을 떠나고」). 금액 숨김과 합계 「계산 전」 은 입력 즉시 바뀐다. UX-01 은 「입력 중 실시간 검사」 라고만 적었다. 숫자를 치는 중간값(`1` 등)이 지난달보다 작아 문구가 깜박이는 것을 막으려는 결정이다. `usage_sum_error` 는 즉시 보인다(TC-006 이 포커스를 옮기지 않고 단언).
  - D5(명세에 없음): 입력 상한은 ADR 2절 값(총액 99,999,999·눈금 9,999,999)을 입력 칸에서 자릿수로 잘라 받는다(총액 8자리, 눈금·고지서 사용량 7자리). 총액 0 은 `incomplete`(금액 숨김)다.
  - D6(조건부, 명세에 없는 문구): 정적 HTML 본문이 200자에 못 미치면(`static_text_empty`) 바닥 틀에 한 줄(「계산은 이 브라우저 안에서만 이뤄지고 호실 이름과 눈금은 서버로 보내지 않습니다.」)을 더한다. 동의 띠 본문·ADR 의 같은 사실이다. 보이는 문구를 UX-01 밖에서 늘리는 결정이라 올린다. 필요 없으면 더하지 않는다.
  - D7(명세 해석): 「다음 달 정산 시작」 은 화면을 열 때 저장된 정산이 있을 때만 보인다. 같은 방문에서 첫 계산을 막 마친 직후에는 뜨지 않는다(입력 중 머리 줄이 밀리지 않게).
- 남은 위험:
  - 인수 시험이 이 화면에서 처음 돌아간다. 하단 고정 영역이 칸을 가려 클릭이 가로채이는지, 정적 HTML 이 `seo_static` 문턱(본문 200자)을 넘는지, `eslint-config-next` 16 의 `react-hooks` 규칙(`set-state-in-effect`)이 저장소 읽기 코드에 걸리는지는 구현해 보아야 닫힌다(5절 대응 있음).
  - `app/globals.css:21`(`--canvas` 다크 `#101614`)은 이미 `ui_lint` `ai_tell_hex` 에 걸린다(`#111111` 근접). DESIGN.md 승인 값이고 TASK-0a 가 만든 줄이라 V6(task 가 만든 `app/page.tsx`·`app/layout.tsx`·`components/**` 경로 한정)에서는 뺀다. 고치려면 DESIGN.md 를 바꿔야 한다.
  - 총액 칸의 쉼표 표시는 칸 중간을 고칠 때 캐럿이 끝으로 튄다. 끝에서 치는 일반 경우만 매끄럽다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=red`(`task 에 없는 V 번호가 있다: V1~V6 (task: V7)`)를 낸다. 이 task 의 V 줄이 `V1 (integration, vitest): ...` 꼴이라 스크립트의 V 정규식(`V<n>` 바로 뒤 `:`)이 V7 만 읽는다. 4절은 V1~V7 을 모두 매핑했고 배정 누락은 없다. task 파일은 시점 박제라 고치지 않았고 가짜 게이트도 지어내지 않았다. 판정 전에 사람·오케스트레이터가 이 사유를 알고 있어야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| OG 이미지 방식 D1: `app/og.png/route.ts` 가 `output: export` 빌드에서 `out/og.png`(PNG 시그니처)를 내는지 | batch 13 워커의 빌드 결과 | 안 되면 2순위·3순위로 내리고 Notes 에 최종 선택과 사유를 적는다. 사람은 그림 모양만 본다 |
| D2·D4·D6·D7 의 명세 해석 | 사람(PR 리뷰) | 위 해석과 다르면 D2 는 `storage.ts` 한 줄, D4 는 `unit-row.tsx` 조건 한 줄, D6 은 문구 한 줄이라 batch 하나에서 되돌린다 |

## 1. 가정·전제

- A1(컨테이너): 한도 창은 같은 페이지의 네이티브 `<dialog>`(`showModal()`)다. 대안과 배제 근거. 라우트(`/limit`)는 호실 목록을 4개로 남긴 채 닫아야 하는 TC-010 과 draft 유지에 맞지 않고, UXDR-0001 이 「UX-01 위 대화 창」 으로 정했다. `div` 모달은 ESC·포커스 가두기·배경 비활성을 손으로 짜야 한다. `<dialog>` 는 셋 다 기본이고 role=dialog 요소에 `data-ux-key` 를 바로 달 수 있다(`getByRole("dialog").and(byKey(...))`). 열기는 클릭 핸들러가 `ref.current.showModal()` 을 부르고 React state 를 두지 않는다. 닫기·ESC·바깥 누르기는 모두 `close` 이벤트로 모여 그때 「호실 추가」 로 포커스를 돌린다(바깥은 `e.target === e.currentTarget` 일 때 `close()`, 안쪽 래퍼가 창 전체를 채워 패딩 클릭이 바깥으로 안 새게 한다).
- A2(정적 렌더·hydration): 서버 HTML 은 빈 상태(호실 줄 하나, 띠·하단 바·다음 달 버튼 없음, 정산 월 빈 값)다. `settlement-screen.tsx` 가 `useSyncExternalStore(noopSubscribe, () => true, () => false)` 로 `hydrated` 를 얻고 `<SettlementForm key={hydrated ? "client" : "server"} hydrated={hydrated} />` 를 그린다. 키가 바뀌면 폼이 다시 만들어지고 `useState` 지연 초기값이 그때 저장소를 읽는다(draft → saved → 빈 상태 순, 정산 월 기본값은 오늘이 속한 달 `currentMonth()`). effect 안에서 setState 를 하지 않아 린트 규칙도 피한다. 저장 effect(draft·saved 쓰기)는 `hydrated` 일 때만 돈다. 안 그러면 서버 키 폼의 빈 값이 draft 를 먼저 덮는다. `Date` 는 `lib/format.ts` 안에서만 부른다(렌더 순수성 규칙).
- A3(입력 모델): `form-state.ts` 는 칸을 문자열로 들고(`billTotal`·`billUsage`·호실의 `prev`·`curr`, 호실마다 정수 `id`) `toInput(form)`(빈 문자열 → `null`, 숫자 → 정수)·`fromInput(input)`·`sanitizeDigits(raw, maxDigits)`(숫자만, 앞자리 0 은 그대로 두되 최대 자릿수에서 자름)를 낸다. 총액 칸은 `type="text" inputMode="numeric"` 이고 표시만 쉼표(`formatThousands`)다. 눈금 칸 둘은 쉼표 없이 값 그대로다(`toHaveValue("1100")`). 호실 이름이 비면 화면 이름은 「N번째 호실」(삭제 버튼 접근 이름 포함)이고 `splitBill` 결과의 `name` 은 입력 그대로다. 호실은 1개까지 지울 수 있고 마지막 하나는 삭제 버튼을 `disabled` 로 둔다. 새 호실 자리 표시는 `101호` 부터 1씩 올린다.
- A4(`splitBill`, ADR 2절 정수 식): 칸이 비었거나 유한 정수가 아니거나 음수이거나 상한을 넘으면 그 호실·총액은 빈 칸으로 본다. 오류 판정 순서: 호실마다 눈금이 둘 다 있고 `curr < prev` 면 `reading_decreased`(호실 번호 순). `common_split` 이면 눈금이 온전한 호실의 사용량 합(감소 호실은 0 으로 센다)이 `billUsage` 보다 크면 `usage_sum_exceeds_bill`. 위 둘이 하나라도 있으면 `{ ok: false, errors }`(에는 `result` 키가 없다)이고, 없는데 빈 칸·총액 없음(0 이하)·사용량 합 0·`common_split` 인데 `billUsage` 없음이면 `[{ kind: "incomplete" }]`. 눈금 감소와 합 초과가 겹치면 둘 다 낸다(UX-01 error 상태). 계산은 `floorDiv(a, b) = (a - (a % b)) / b`(부동소수 나눗셈 오차 회피)로 한다. 비례 `floorDiv(total*usage_i, usageSum)`, 균등 `floorDiv(total, n)`, 공용분 `floorDiv(total*(commonUsage + n*usage_i), billUsage*n)` 와 `commonShare_i = floorDiv(total*commonUsage, billUsage*n)`. `commonAmount` 는 호실 `commonShare` 의 합, `commonPerUnit` 은 `commonShare_i` 값이다. 남은 원(`total - 합`)은 사용량이 가장 큰 호실(같으면 앞)의 `amount`·`remainder` 에 더한다. `ratioPct = Math.round(usage*1000/usageSum)/10`(균등에서도 계산). 곱은 최대 5e15 로 2^53 안이다.
- A5(오류 표시 규칙): `splitBill` 이 `ok:false` 면 금액 줄(`result_row`)을 모두 그리지 않고, 하단 합계는 「계산 전」, `notice_open` 은 `disabled` 다. 오류 문구가 있을 때(`reading_decreased`·`usage_sum_exceeds_bill` 이 있을 때)만 목록 아래에 「표시한 칸을 고치면 호실 금액이 나옵니다.」 를 그린다. `reading_error` 는 그 호실 줄 안 이번 달 칸 바로 아래이고 칸에 `aria-invalid="true"`·`aria-describedby` 를 단다(D4 시점 규칙). `usage_sum_error` 는 고지서 사용량 칸 아래이고 같은 속성을 단다. 오류 칸 테두리는 2px. 오류가 있어도 포커스를 옮기지 않는다.
- A6(하단 고정 영역): `bottom-dock.tsx` 가 `fixed inset-x-0 bottom-0 mx-auto max-w-[480px]` 컨테이너 하나에 동의 띠와 하단 바를 쌓는다. `ResizeObserver` 가 컨테이너 높이를 `document.documentElement.style` 의 `--dock-h` 로 쓰고(React state 아님), `globals.css` 가 `body { padding-bottom: var(--dock-h, 0px) }` 와 `html { scroll-padding-bottom: var(--dock-h, 0px) }` 로 목록 끝과 바닥 틀을 가리지 않게 하고 Playwright 의 스크롤이 가려진 자리에 서지 않게 한다. 하단 바는 입력이 하나라도 있거나(이름·총액·사용량·눈금 중 하나) 동의가 정해졌을 때(`granted`·`denied`) 그린다(empty 상태 원문 + TC-001·006 이 동의 띠를 닫지 않은 채 바를 본다). 바 안의 「합계」 라벨과 금액·「계산 전」 은 각각 단독 요소다(시험의 `getByText("90,000원", { exact: true })`·`"계산 전"` strict). 그 글자를 가진 다른 요소를 화면에 두지 않는다.
- A7(저장·다음 달): `splitBill` 이 ok 면 `saveSettlement(toInput(form))`, 입력이 바뀔 때마다 `saveDraft`(둘 다 `hydrated` 일 때). 저장 값은 JSON 이고 읽을 때 모양을 검사해 틀리면 `null` 이다. 다음 달 버튼은 눌렀을 때 `loadSettlement()` 를 다시 읽어 `fromInput(nextMonthInput(saved))` 를 폼에 넣는다. `nextMonth('2026-12') = '2027-01'`, 형식이 틀린 월은 그대로 돌려준다. `notice_open` 은 눌렀을 때 먼저 저장을 한 번 쓰고 `router.push('/notice')` 한다(그 화면은 TASK-2).
- A8(동의·지표): 동의 값은 `muus.consent.v1`. `analytics.ts` 가 `getConsent`·`setConsent`·`subscribeConsent`(`storage` 이벤트 포함)를 내고 컴포넌트는 `useSyncExternalStore(subscribeConsent, getConsent, () => undefined)` 로 읽는다(`undefined` 는 서버·hydration 전이라 띠·바를 그리지 않는다). `granted` 이고 측정 ID(`process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID`, 호출 시점에 읽는다)가 있을 때만 gtag 를 싣는다: `window.dataLayer = window.dataLayer || []`, `window.gtag = function () { window.dataLayer.push(arguments) }`(`arguments` 객체여야 gtag 가 읽는다. `prefer-rest-params` 린트는 사유를 붙여 그 줄만 끈다), `gtag('js', new Date())`, `gtag('config', ID)`, `https://www.googletagmanager.com/gtag/js?id=ID` 스크립트 요소. 동의 전·거절 뒤에는 `window.dataLayer` 를 만지지도 않는다(시험이 getter 를 걸어 둔다). `track` 은 `granted` 이고 ID 가 있을 때 gtag 가 없으면 싣고 `gtag('event', name, params)` 를 부른다. `ConsentBanner` 는 마운트 때 `granted` 면 gtag 를 싣는다(이미 동의한 재방문). `calc_start`: `SettlementForm` 의 ref 플래그가 꺼져 있을 때 `unit_curr` 의 `onChange`(사용자 입력)에서 한 번만 `track(calc_start { utility, method })` 하고 이어서 `maybeTrackCycleReturn()` 을 부른다. 플래그는 동의 여부와 상관없이 켠다(동의 전 행동 이벤트는 버린다). 불러오기·다음 달 채우기는 핸들러를 안 거쳐 세지 않는다. `maybeTrackCycleReturn(now = new Date())`: `granted` 이고 `muus.first_notice_at.v1` 이 유효한 ISO 이고 `Math.floor((now - 첫 시각) / 86_400_000)` 가 20 이상 40 이하이고 `muus.cycle_return_sent.v1` 이 없을 때만 `track(cycle_return { days_since_first_notice })` 를 부르고 표지를 쓴다.
- A9(검색 노출): `lib/site.ts` 가 `SITE_NAME = "호실 공과금 정산기"` 와 `siteUrl()`(`SDLC_SITE_URL` → `SITE_BASE_URL` → `https://hosil-utility-split.web.app`, 빈 문자열은 건너뛰고 끝 `/` 를 뗀다)을 낸다. `app/page.tsx` 는 서버 컴포넌트로 `metadata`(title 에 서비스 이름과 「계산기」, description, `openGraph` 제목·설명·이미지 `/og.png`)와 `WebApplication` + `FAQPage` JSON-LD(`@graph`, `<script type="application/ld+json">` 의 `<` 를 `<` 로 바꿔 넣는다)를 낸다. FAQ 질문은 세 배분 방식(사용량 비례·균등·공용분 분리) 각각과 원 단위 나머지 규칙 하나, 답은 UX-01 문장의 같은 사실만 쓴다. `app/layout.tsx` 는 `metadataBase = new URL(siteUrl())` 를 둔다. `sitemap.ts`·`robots.ts`·`llms.txt/route.ts` 는 `export const dynamic = "force-static"` 이고 `robots` 는 `{ userAgent: "*", allow: "/", disallow: "/notice" }` 와 `sitemap` 줄을 낸다.
- A10(UI 품질·린트): `ui_lint` 는 `.tsx` 의 hex·`rgb(` 를 막는다. 화면은 `globals.css` 토큰 클래스(`bg-canvas`·`bg-raised`·`text-ink`·`text-ink-muted`·`bg-action`·`text-on-action`·`border-hairline`·`text-error`·`bg-divider`)만 쓰고, DESIGN.md 의 글자 크기·radius·그림자 단계는 `@theme inline` 에 `text-meta`(13)·`text-label`(14)·`text-body`(16)·`text-section`(17)·`text-amount`(20)·`text-title`(22)·`rounded-control`(8)·`rounded-surface`(12)·`shadow-overlay`(DESIGN 의 두 겹 그림자) 로 더한다(`globals.css` 는 테마 파일이라 `rgba` 가 허용된다). 문구에 `...`·끝 화살표·「확인」 단독 버튼·영문 대문자 3자 이상 라벨을 쓰지 않는다. 아이콘은 인라인 SVG `aria-hidden`(삭제 버튼은 `aria-label`)이고 이모지가 없다. OG 라우트는 `.ts`(`createElement`)로 써서 hex 가 `raw_color` 에 안 걸리게 하되 `ai_tell_hex` 근접 색(`#101614` 등)은 쓰지 않는다. 눈금 칸은 DESIGN.md 의 숫자창(높이 44, 바탕 `ink`, 글자 `canvas`, `font-mono` 18px, 오른쪽 정렬, 포커스 때 `action` 2px 링)이고 주 버튼 52px, 분할 버튼 44px, 내용 열 최대 480px 가운데다.
- A11(인수 시험이 정한 DOM 계약): 첫 화면에 `unit_row` 가 하나 있고 `unit_add` 로 늘린다(4개일 때 누르면 늘리지 않고 한도 창). 4개째까지는 포커스를 옮기지 않는다. `bill_usage` 칸은 방식과 무관하게 늘 보인다. `result_ratio`·`result_amount` 는 노드 텍스트가 정확히 「22.2%」「20,000원」 이다(사용량 「사용량 100」 은 다른 요소). `reading_error` 는 `unit_row` 안, `common_share` 는 `unit_row` 목록 밖 아래다. `consent_accept` 에 `data-sdlc-consent="accept"` 와 `data-ux-key`. 한도 창 안에 `limit_price_*`·`limit_start_*`·`limit_close`. `limit_start_*` 는 `subscribe_intent_click` 을 보낸 뒤 `/pricing?plan=<plan>` 으로 가는 `next/link` 링크이고 `data-ux-key` 는 링크 요소에 단다.
- A12(시험 경로): task V2·V3 의 손 명령은 옛 경로를 적었다. 실제 파일은 `e2e/acceptance/settlement.spec.ts`·`settlement-events.spec.ts` 이고 webServer 가 `build:acceptance` 를 스스로 돌린다(TASK-0d A10·A11). 아래 검증 칸은 그 경로로 적었다. TASK-1 의 TC 는 Firestore 에 닿지 않아 에뮬레이터 래퍼 없이도 돈다.

## 2. 영향 파일

경로는 모두 `apps/web/` 기준이다(`.planning/` 문서 제외). 기존 파일은 Glob·Read 로 실재를 확인했다. qmd 색인에 코드가 없어(0건) 탐색은 Glob·Read 로 했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/format.ts` | 수정 | `formatWon`·`formatRatio`·`formatMonth` 구현, `formatThousands`·`currentMonth` 추가 | read |
| `lib/format.test.ts` | 신규 | 단위 변환·경계 시험 | read |
| `lib/split.ts` | 수정 | `splitBill` 구현(A4). 타입·상수는 그대로 | read |
| `lib/split.test.ts` | 신규 | 경계·판정 순서·빈 칸 시험 | read |
| `lib/storage.ts` | 수정 | 저장·불러오기·draft·`nextMonthInput`·`nextMonth`(A7) | read |
| `lib/storage.test.ts` | 신규 | jsdom 저장 시험(경계·null·손상값) | read |
| `lib/analytics.ts` | 수정 | 동의·gtag 싣기·`track`·`subscribeConsent`·`maybeTrackCycleReturn`(A8). 이벤트 타입·키 상수는 그대로 | read |
| `lib/analytics.test.ts` | 신규 | jsdom 시험(동의 전 dataLayer 없음, 20·40일 경계) | read |
| `lib/site.ts` | 신규 | `SITE_NAME`·`siteUrl()` (layout·sitemap·robots·llms 공용) | read |
| `components/settlement/form-state.ts` | 신규 | 입력 문자열 모델·`toInput`·`fromInput`·`sanitizeDigits` | read |
| `components/settlement/form-state.test.ts` | 신규 | 빈값·쉼표·상한 시험 | read |
| `components/settlement/settlement-screen.tsx` | 신규 | client 진입점, `hydrated` 키 분기(A2) | read |
| `components/settlement/settlement-form.tsx` | 신규 | 상태·핸들러·화면 틀·저장 effect·calc_start | read |
| `components/settlement/unit-row.tsx` | 신규 | 호실 줄(이름·눈금 숫자창·삭제·오류·결과) | read |
| `components/settlement/bottom-dock.tsx` | 신규 | 하단 고정 영역과 높이 측정(A6) | read |
| `components/settlement/bottom-bar.tsx` | 신규 | 합계·「안내문 만들기」 | read |
| `components/settlement/limit-dialog.tsx` | 신규 | 한도 창(A1) | read |
| `components/consent-banner.tsx` | 수정 | 동의 띠(스텁은 null 반환) | read |
| `components/site-footer.tsx` | 신규 | 바닥 `/privacy`·`/operator` 링크 | read |
| `app/page.tsx` | 수정 | 서버 컴포넌트: 화면 마운트, `metadata`, JSON-LD | read |
| `app/layout.tsx` | 수정 | `metadataBase`, 바닥 틀 | read |
| `app/globals.css` | 수정 | 크기·radius·그림자 토큰, `--dock-h` 여백 | read |
| `app/sitemap.ts` | 신규 | `/`·`/pricing` | read |
| `app/robots.ts` | 신규 | `/notice` 제외, `Sitemap:` | read |
| `app/llms.txt/route.ts` | 신규 | `force-static` 텍스트 | read |
| `app/og.png/route.ts` | 신규 | OG 이미지(D1 1순위) | read |
| `app/opengraph-image.tsx`·`public/og.svg` | 조건부 신규 | D1 2·3순위. 1순위가 빌드에서 실패할 때만 만든다 | read |
| `.planning/epics/multi-unit-utility-splitter/impl/TASK-1.md` | 신규 | 이 문서(6절은 워커가 채운다) | read |

**손대지 말 것**: `lib/ux-keys.ts`(Key 값, 단위 시험이 46개를 센다), `package.json`·`package-lock.json`(의존성 추가 금지), `next.config.ts`·`eslint.config.mjs`·`tsconfig.json`, 인수 시험·`e2e/support/**`·`playwright.config.ts`·`vitest.config.ts`(QA 소유), `app/notice/page.tsx`·`app/pricing/page.tsx`·`lib/notice.ts`·`lib/clipboard.ts`·`lib/preregister.ts`(TASK-2), `firestore.rules`·`firebase.json`(TASK-0c). 「안내문 만들기」·「월/연 구독 시작」 은 이동만 한다.

## 3. Commit 로드맵

공통 검증은 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter`(eslint·tsc·단위 vitest·build)이고 batch 마다 돈다. Playwright 는 `cd apps/web && npx playwright test e2e/acceptance/<파일> -g <TC>`(또는 에뮬레이터 래퍼 안). 화면 batch(6~10)는 위젯과 그 배치를 나누지 않고 눈에 보이는 순서로 나눈다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표시 형식 | `lib/format.ts`, `lib/format.test.ts` | 단위 시험: 쉼표·「원」, 비율 소수 첫째 자리 고정(`22.2`·`33.0`), 월 `'2026-01'` → `2026년 1월`. 게이트 |
| 2 | 계산 | `lib/split.ts`, `lib/split.test.ts` | 단위 시험: TC-002·003·005 값 + 경계(빈 칸·총액 0·사용량 합 0·나머지 2원·상한값 곱). 인수 `split.test.ts` green. 게이트 |
| 3 | 저장 | `lib/storage.ts`, `lib/storage.test.ts` | 단위 시험(jsdom): 왕복, 손상 JSON·모양 틀림 `null`, 12월→1월, 저장소 예외 무시. 인수 `storage.test.ts` green. 게이트 |
| 4 | 동의·지표 | `lib/analytics.ts`, `lib/analytics.test.ts` | 단위 시험(jsdom, `vi.stubEnv`): 동의 전 `dataLayer` 없음, 거절 뒤 `track` 무동작, 동의 뒤 `['event', name, params]`, ID 없으면 무동작, `cycle_return` 19·20·40·41일과 표지. 게이트 |
| 5 | 입력 모델 | `components/settlement/form-state.ts`, `components/settlement/form-state.test.ts` | 단위 시험: 빈 문자열 → `null`, 쉼표 제거, 자릿수 상한, `fromInput(toInput(x))` 왕복. 게이트 |
| 6 | 화면 1: 입력과 호실 줄 | `app/page.tsx`, `app/globals.css`, `components/settlement/settlement-screen.tsx`, `components/settlement/settlement-form.tsx`, `components/settlement/unit-row.tsx` | 게이트(build). `out/index.html` 에 「공과금 정산」·「호실 추가」·「사설 계량기 눈금으로 나눈 참고 금액입니다.」 포함(단일 파일 Grep). `ui_lint` 해당 경로 0건 |
| 7 | 화면 2: 결과·오류·하단 바 | `components/settlement/bottom-dock.tsx`, `components/settlement/bottom-bar.tsx`, `components/settlement/settlement-form.tsx`, `components/settlement/unit-row.tsx`, `app/globals.css` | 게이트. Playwright `settlement.spec.ts` 의 TC-001·004·006 green |
| 8 | 한도 창 | `components/settlement/limit-dialog.tsx`, `components/settlement/settlement-form.tsx` | 게이트. Playwright TC-010 green |
| 9 | 저장 복원·다음 달 정산 | `components/settlement/settlement-form.tsx` | 게이트. Playwright TC-015 green |
| 10 | 동의 띠·calc_start·cycle_return(하단 바 표시 조건에 「동의가 정해짐」 추가) | `components/consent-banner.tsx`, `components/settlement/settlement-form.tsx` | 게이트. Playwright `settlement.spec.ts`·`settlement-events.spec.ts` 전체(TC-001·004·006·010·015·016·017) green |
| 11 | 바닥 법적 링크 | `components/site-footer.tsx`, `app/layout.tsx` | 게이트. `out/index.html` 에 `href="/privacy"`·`href="/operator"`(단일 파일 Grep) |
| 12 | 검색 노출 파일 | `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts` | 게이트. `out/sitemap.xml`·`out/robots.txt`(`Disallow: /notice`, `Sitemap:`)·`out/llms.txt` 존재와 내용 |
| 13 | 메타·JSON-LD·OG 이미지 | `app/page.tsx`, `app/layout.tsx`, `app/og.png/route.ts`(차선 시 `app/opengraph-image.tsx` 또는 `public/og.svg`) | 게이트(`npm run build`). `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 에 V4 코드 0건(`page_*` 제외). `out/og.png` 가 PNG 시그니처(`head -c 8`). `static_text_empty` 면 D6 문구 추가 |

## 4. 검증 매핑

시험 이름·TC 번호는 TASK-0d 가 만든 인수 시험을 그대로 쓴다. 게이트 칸의 `integration` 은 task 가 V1~V3 에 붙인 값을 따랐다(웹에서는 vitest 인수 시험·Playwright 가 이 게이트다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `test/acceptance/split.test.ts`(TC-002·003·005)·`storage.test.ts`(TC-014) 단언. 손 명령은 task 원문 | (integration, vitest): 검증의 tc_runners `vitest-acceptance` 실행에서 TC-002·003·005·014 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/split.test.ts test/acceptance/storage.test.ts"`. |
| V1 | 1, 2, 3 | unit | `lib/format.test.ts`·`lib/split.test.ts`·`lib/storage.test.ts`: 나머지 원 규칙, 빈 칸·0·상한, 월 올림 경계, 저장소 손상 | 같은 V1 |
| V2 | 6, 7, 8, 9, 10 | integration | `e2e/acceptance/settlement.spec.ts` TC-001·004·006·010·015(A12 경로) | (integration, Playwright 화면): 검증의 tc_runners `playwright-e2e` 실행에서 TC-001·004·006·010·015 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/settlement.spec.ts"`. |
| V2 | 5 | unit | `form-state.test.ts`: 입력 칸 문자열 → 계산 입력 변환의 빈값·쉼표·상한 | 같은 V2 |
| V3 | 10 | integration | `e2e/acceptance/settlement-events.spec.ts` TC-016·017 | (integration, 지표 이벤트): TC-016(EVT-01 `calc_start`, 동의 전·거절 뒤 `dataLayer` 없음과 `googletagmanager.com` 요청 0건)·TC-017(EVT-07 `cycle_return`)이 green 이다. 손으로는 V2 명령의 파일을 `e2e/settlement-events.spec.ts` 로 바꿔 돌린다. |
| V3 | 4 | unit | `lib/analytics.test.ts`: 동의 전·거절 뒤 dataLayer 없음, 20·40일 경계, 표지 | 같은 V3 |
| V4 | 11, 12, 13 | static | `cd apps/web && npm run build` 뒤 `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 의 V4 코드 14개가 0건 | (static, SEO): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 의 결과에 `sitemap_missing`·`sitemap_base_mismatch`·`robots_missing`·`robots_no_sitemap`·`robots_blocks_search_bot`·`llms_missing`·`title_missing`·`title_missing_service_name`·`description_missing`·`og_missing`·`jsonld_missing`·`faq_missing`·`static_text_empty`·`legal_link_missing` 코드가 하나도 없다. `page_*` 코드는 `/pricing` 몫이라 TASK-2 가 닫는다. |
| V5 | 11, 12 | static | `seo_static` 의 `legal_link_missing` 0건, `out/index.html` 의 두 `href`, `out/robots.txt` 의 `Disallow: /notice`(단일 파일 Grep) | (static, 바닥 링크): V4 결과에 `legal_link_missing` 이 없고 `apps/web/out/index.html` 에 `href="/privacy"` 와 `href="/operator"` 가 있다. `out/robots.txt` 에 `Disallow: /notice` 가 있다. |
| V6 | 6, 7, 8, 10, 11, 13 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 중 `app/page.tsx`·`app/layout.tsx`·`components/**` 줄 0건(`app/globals.css:21` 기존 위반은 뺀다) | (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 이 task 가 만든 `app/page.tsx`·`app/layout.tsx`·`components/**` 경로에 위반 0건이다. |
| V7 | 1~13 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter` 의 eslint·tsc·build | `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |
| V7 | 1~5 | unit | 같은 래퍼의 단위 vitest(인수 시험 제외)가 새 `lib/*.test.ts`·`form-state.test.ts` 를 포함해 green | 같은 V7 |

## 5. 리스크·트레이드오프

- 리스크 R1(린트): `eslint-config-next` 16 의 `react-hooks` 규칙이 효과 안 setState 를 막을 수 있다. 대응: A2 구조(키 분기 + 지연 초기값)가 setState-in-effect 를 만들지 않는다. 그래도 걸리면 저장소 읽기를 `useSyncExternalStore` 로 옮기고 `eslint-disable` 로 덮지 않는다. `gtag` 의 `arguments` 줄만 사유 주석과 함께 `prefer-rest-params` 를 끈다.
- R2(가려짐): 고정 영역이 칸을 가리면 Playwright 클릭이 가로채인다. 대응: A6 의 `--dock-h` 여백과 `scroll-padding-bottom`. batch 7 에서 TC-001·004·006 으로 먼저 확인한다.
- R3(정적 본문 200자): 명세 문구만으로는 200자 안팎이다(정산 월·공과금·총액·사용량 라벨, 방식 셋, 호실 절, 버튼, 참고 문장, 바닥 링크). 대응: batch 13 에서 `static_text_empty` 가 나오면 D6 문구를 더한다. 빈 상태 SSR 에는 동의 띠 문구·하단 바가 없다.
- R4(OG): D1 의 세 단계. 한글을 그리지 못해 그림이 글자 없는 장식이다. 서비스 이름은 `alt`·`og:title` 이 맡는다.
- R5(hydration): 폼이 한 번 다시 만들어져 첫 페인트 뒤 값이 채워지는 깜박임이 있다. 서버 HTML 이 빈 상태라 불일치 경고는 없다. 반대 선택(서버에서 저장소를 읽기)은 정적 내보내기에서 불가능하다.
- R6(공용 심볼 fan-in): graphify skip 사유: MCP 연결 끊김(`CONNECTION_CLOSED`). 대신 `apps/web` 을 Grep 해 확인했다. `lib/split.ts` 는 `lib/notice.ts`(타입만)·인수 시험 `notice.test.ts`·`storage.test.ts`·`split.test.ts` 가 읽고, `lib/storage.ts` 는 `e2e/support/app.ts`(키 상수)·`storage.test.ts` 가 읽는다. caller 5 이하이고 내보낸 이름·시그니처를 바꾸지 않는다(추가만). `lib/analytics.ts` 는 TASK-2 화면이 `track`·`getConsent` 로 부를 예정이라 시그니처를 유지한다. `app/layout.tsx` 는 `/notice`·`/pricing` 이 함께 쓰므로 바닥 링크와 메타 기본값이 두 화면에도 나타난다(의도).
- R7(범위): 첫 안내문 시각 쓰기(`FIRST_NOTICE_STORAGE_KEY`)와 `/notice`·`/pricing` 의 `track` 호출은 TASK-2 몫이다. 이 task 는 읽기와 판단만 한다. `analytics.ts` 스텁 주석(「TASK-2 가 채운다」)은 task 범위와 달라 구현하면서 지운다.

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
| 1 | V1(unit) 충족 · unit apps/web/lib/format.test.ts, 래퍼 `--only` green. V7(unit) 부분 충족(전체 래퍼는 batch 5 뒤 한 번). V1·V7 의 integration·static 행은 이 batch 배정 아님 | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). 기존 export 시그니처는 그대로이고 `formatThousands`·`currentMonth` 를 더했을 뿐이다 | `formatRatio` 를 `String(ratioPct)` 로 바꾸니 「소수 첫째 자리까지 고정해서 …」 가 red(`expected '33%' to be '33.0%'`), 원복 뒤 green | - 테스트: apps/web/lib/format.test.ts ← V1 — 케이스 6개 / 경계값 3·단위 변환 2·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 1개 삭제 — `formatWon(0)` 은 Intl 기본 동작이라 어떤 변이도 못 물어 지웠다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(unit) 충족 · unit apps/web/lib/split.test.ts, 래퍼 `--only` green(15개). V1(integration) 인수 `split.test.ts` TC-002·003·005 는 batch 3 뒤 인수 시험 한 번 실행으로 확인(결과는 batch 3 행·최종 보고). V7 은 전체 래퍼를 batch 5 뒤 한 번 돌려 닫는다 | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). `splitBill` 시그니처·타입은 그대로이고 스텁 본문만 채웠다 | 남은 원 받는 호실 비교를 `>` 에서 `>=` 로 바꾸니 「사용량이 같은 호실이 …」 와 「총액과 고지서 사용량이 상한값이어도 …」 2개가 red(받는 호실이 앞에서 뒤로 바뀜), 원복 뒤 green | - 테스트: apps/web/lib/split.test.ts ← V1 — 케이스 15개 / 경계값 6·단위 변환 1·판정 순서 5·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 15개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응. 금액을 숨기는 입력 6개는 같은 방향이지만 `incomplete` 판정식의 서로 다른 항(총액 0·총액 비어 있음·눈금 비어 있음·사용량 합 0·고지서 사용량 비어 있음·상한 초과)을 각각 하나만 보는 관측점이라 남겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(unit) 충족 · unit apps/web/lib/storage.test.ts, 래퍼 `--only` green(7개). V1(integration) 충족 · 인수 시험 `test/acceptance/split.test.ts`(TC-002·003·005)·`storage.test.ts`(TC-014) 를 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/split.test.ts test/acceptance/storage.test.ts"` 로 한 번 돌려 2파일 4개 green(batch 2 몫 포함) | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). 내보낸 이름·시그니처는 그대로이고 스텁 본문만 채웠다(`nextMonthInput` D2 로 총액 비움) | `nextMonth` 의 12월 판정 `next > 12` 를 `next >= 12` 로 바꾸니 「12월 다음은 …」 와 「지난달 총액과 …」 2개가 red(11월이 `2027-01` 로 나옴), 원복 뒤 green | - 테스트: apps/web/lib/storage.test.ts ← V1 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0 (나머지 1개는 아래)<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개. 「정산은 localStorage 에, draft 는 sessionStorage 에 …」 1개는 결함 종류 다섯에 안 든다. 정산이 탭을 닫아도 남아야 한다는 V2(TC-015)의 전제를 단위에서도 지키려고 남겼고, 인수 시험은 저장 위치를 직접 보지 않는다. 대체 협력자는 브라우저 `Storage` 하나뿐이라 상한 안이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3(unit) 충족 · unit apps/web/lib/analytics.test.ts, 래퍼 `--only` green(15개). V3(integration) 의 Playwright TC-016·017 은 batch 10 배정이라 이 batch 에서는 미실행. V7(static) 래퍼 전체 green(`GATE_VERIFY_RESULT=green`, eslint·tsc·vitest·build). V7(unit) 부분 충족(batch 5 뒤 한 번 더) | skip: `.planning/graphify-out/graph.json` 없음(MCP 도 `CONNECTION_CLOSED`). 기존 export(`getConsent`·`setConsent`·`track`·타입·키 상수)의 시그니처는 그대로이고 `subscribeConsent`·`loadGtag`·`maybeTrackCycleReturn`·`CYCLE_RETURN_SENT_STORAGE_KEY` 를 더했을 뿐이다 | `maybeTrackCycleReturn` 의 상한 판정 `days > 40` 을 `>=` 로 바꾸니 「40일을 채우고 하루가 덜 지났으면 …」 1개가 red(`expected [] to deeply equal [cycle_return 40]`), 원복 뒤 green | - 테스트: apps/web/lib/analytics.test.ts ← V3 — 케이스 15개 / 경계값 4·단위 변환 0·판정 순서 5·null 빈값 3·화면 동작 0 (나머지 3개는 아래)<br>- 테스트 이름: 제목 15개 대조(`test.each` 4행 포함), 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V3 대응. 경계값 4개는 `test.each` 의 19일 23시간 59분·20일·40일 23시간 59분·41일(방향이 반대인 쌍 둘)이다. 결함 종류 다섯에 안 드는 3개는 이유가 있어 남겼다. 「동의를 바꾸면 구독한 쪽에 알리고 …」 는 동의 띠·하단 바가 이 구독으로 켜지고 꺼진다. 「동의한 뒤 이벤트를 보내면 …」 와 「동의하면 측정 ID 로 구성한 gtag 스크립트를 …」 는 동의 전·거절 뒤 부정 단언 쪽에 붙는 양성 대조다<br>- 모킹: 협력자는 `process.env` 한 개(`vi.stubEnv`)와 `window.dataLayer` getter 한 개뿐이라 상한 안<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V2(unit) 충족 · unit apps/web/components/settlement/form-state.test.ts, 래퍼 `--only` green(5개). V2(integration) 의 Playwright TC-001·004·006·010·015 는 batch 6~10 배정이라 이 batch 에서는 미실행. V7(static·unit) 충족 · 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`(eslint·tsc·vitest·build, batch 1~5 시험 포함) | skip: `.planning/graphify-out/graph.json` 없음(MCP 도 `CONNECTION_CLOSED`). 신규 파일이라 기존 export 변경이 없다 | `sanitizeDigits` 의 `slice(0, maxDigits)` 를 `slice(0, maxDigits + 1)` 로 바꾸니 「최대 자릿수까지만 받고 …」 1개가 red, 원복 뒤 green | - 테스트: apps/web/components/settlement/form-state.test.ts ← V2 — 케이스 5개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 5개, 1개 삭제 — 검증 매핑이 적은 `fromInput(toInput(x))` 왕복은 필드를 그대로 옮기는 매핑만 확인해 지웠다(「쓰지 않는 것」). null 을 `"null"` 로 바꾸는 변이는 왕복이 못 물어(`toCount` 가 `"null"` 을 다시 null 로 읽는다) 「null 은 빈 문자열이 되고 …」 가 잡는다. 「숫자가 아닌 글자는 지우고 앞자리 0 은 …」 은 쉼표 제거(V2 입력 칸 변환)이고 null 빈값 쪽에 센다. 호실 id 부여는 「null 은 빈 문자열이 되고 …」 와 같은 시나리오의 단언이라 합쳤다<br>- 모킹: 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V2(integration) 이 batch 는 Playwright 배정 없음(TC-001·004·006 은 batch 7). 대신 3절 검증대로 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6`(eslint·tsc·vitest·build) 뒤 `apps/web/out/index.html` 단일 파일 Grep 으로 「공과금 정산」·「호실 추가」·「사설 계량기 눈금으로 나눈 참고 금액입니다.」 3개 모두 확인. V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21 ai_tell_hex` 1줄뿐(기존 위반, 제외 대상). V7(static) 충족 · 같은 래퍼 green | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). 새 컴포넌트 파일과 `app/page.tsx` 본문만 바꿨고 기존 export 시그니처 변경이 없다 | 안 돌림 — 배정된 실행 시험이 없는 batch 다. 판별자는 out/index.html Grep 3문구이고 화면 동작은 batch 7~10 의 Playwright 로 넘긴다 | - 테스트: 미작성 — 이 batch 가 쓴 판정은 호실 추가 4개 한도(경계값)·마지막 호실 삭제 비활성(경계값)·분할 버튼 선택(화면 동작)이다. 한도는 batch 8 의 TC-010 이, 분할 버튼은 batch 7 의 TC-001·004 가 관측한다. 마지막 호실 삭제 비활성은 관측하는 시험이 없고 batch 파일 목록에 시험 파일이 없어 남은 문제로 보고한다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V2(integration) 충족 · Playwright `e2e/acceptance/settlement.spec.ts` TC-001·004·006 3개 green. 지정 명령(에뮬레이터 래퍼)은 Firestore 포트 8080 이 다른 프로세스에 점유돼(`Could not start Firestore Emulator, port taken`) 4번 모두 시작하지 못했다. A12 대로 이 TC 들은 Firestore 에 닿지 않고 `global-setup.ts` 도 `FIRESTORE_EMULATOR_HOST` 가 없으면 바로 끝나서 `cd apps/web && npx playwright test e2e/acceptance/settlement.spec.ts -g ...` 로 돌렸다(webServer 가 `build:acceptance` 를 스스로 돈다). V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21` 기존 위반 1줄뿐. V7(static) 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6` | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). `UnitRow` props 추가는 같은 batch 묶음 안 호출부 하나(`settlement-form.tsx`)뿐이고 `FieldError`·`errorBorderClass`·`BottomDock`·`BottomBar` 는 새 export 다 | `unit-row.tsx` 의 눈금 오류 표시 조건 `readingDecreased && !currFocused` 를 `&& currFocused` 로 바꾸니 TC-006 이 red(`reading_error` element(s) not found, 칸을 떠난 뒤 문장이 안 보임), 원복 뒤 green | - 테스트: 미작성 — 이 batch 의 판정(오류 때 금액 숨김·「계산 전」·주 행동 비활성, 눈금 오류는 칸을 떠난 뒤 표시, 공용분 문장은 공용분 분리에서만)은 화면 동작 판정이고 관측점은 인수 시험 TC-001·004·006 이다. 계산 판정 자체는 batch 2 `split.test.ts` 가 갖는다. batch 파일 목록에 새 시험 파일이 없다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V2(integration) 커밋 시점 미실행 — `settlement.spec.ts` TC-010 을 지정 명령으로 1번(Firestore 포트 8080 점유로 시작 못 함), 에뮬레이터 없이 7번 돌렸으나 webServer 포트 4173 이 점유돼(`http://localhost:4173 is already used`) 시작하지 못했다. batch 7 때도 같은 점유가 몇 분 뒤 풀렸으므로 batch 10 전체 실행에서 TC-010 결과를 확인해 batch 10 행에 적는다. V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21` 기존 위반 1줄뿐. V7(static) 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6` | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). `LimitDialog` 는 새 export 이고 기존 export 변경이 없다 | 커밋 시점 미실행 — Playwright 가 포트 점유로 시작하지 못했다. batch 10 에서 돌린다 | - 테스트: 미작성 — 이 batch 의 판정은 호실 4개에서 호실 추가를 누르면 늘리지 않고 창을 여는 경계값(`>= FREE_UNIT_LIMIT`)과 닫힌 뒤 포커스 이동(화면 동작)이다. 관측점은 인수 시험 TC-010 이고 batch 파일 목록에 새 시험 파일이 없다. 지표 전송 판정은 「쓰지 않는 것」 이라 시험하지 않는다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | V2(integration) 충족 · Playwright `e2e/acceptance/settlement.spec.ts` 파일 전체 5개 green(TC-001·004·006·010·015). batch 8 에서 포트 점유로 못 돌린 TC-010 도 여기서 green 을 확인했다. 지정 명령(에뮬레이터 래퍼)은 포트 8080 점유가 이어져 batch 7 과 같은 이유로 `cd apps/web && npx playwright test …` 로 돌렸다. V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21` 기존 위반 1줄뿐. V7(static) 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6` | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). 폼 안 핸들러만 더했고 export 변경이 없다(`lib/storage.ts` 의 기존 함수를 부르기만 한다) | `startNextMonth` 의 `fromInput(nextMonthInput(saved))` 를 `fromInput(saved)` 로 바꾸니 TC-015 가 red(첫 지난달 칸 `Expected "1100" Received "1000"`), 원복 뒤 green | - 테스트: 미작성 — 이 batch 의 판정은 화면을 열 때 draft → 저장된 정산 → 빈 상태 순으로 채우기(null 빈값)와 「다음 달 정산 시작」 표시 조건·누른 뒤 채우기(화면 동작)다. 저장 모양 검사와 다음 달 변환은 batch 3 `storage.test.ts` 가, 화면 흐름은 인수 시험 TC-015 와 batch 10 의 TC-016(불러와 채운 값) 이 관측한다. batch 파일 목록에 새 시험 파일이 없다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 10 | V2(integration) 충족 · Playwright `e2e/acceptance/settlement.spec.ts` TC-001·004·006·010·015 5개 green(batch 8 에서 미실행으로 남긴 TC-010 포함). V3(integration) 충족 · `e2e/acceptance/settlement-events.spec.ts` TC-016·017 2개 green. 마지막 실행은 두 파일 7개 모두 green(32.9s). 지정 명령(에뮬레이터 래퍼)은 Firestore 포트 8080 점유로 계속 시작하지 못해 batch 7 과 같은 이유로 `cd apps/web && npx playwright test e2e/acceptance/settlement.spec.ts e2e/acceptance/settlement-events.spec.ts` 로 돌렸다. V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21` 기존 위반 1줄뿐. V7(static) 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6`. 화면 확인: 임시 캡처 시험(커밋 안 함, 돌린 뒤 지움)으로 375·1280·375 다크에서 빈 상태·TC-001 입력·오류·한도 창을 찍었다. 세 폭 모두 `scrollWidth == innerWidth`, 첫 로드 `scrollY` 0, 콘솔 오류 0 | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). `ConsentBanner` 는 시그니처(`(): JSX.Element \| null`) 그대로 스텁 본문만 채웠고 caller 는 `settlement-form.tsx` 하나다(Grep) | `changeUnit` 의 `calcStartedRef.current = true;` 줄을 지우니 TC-016 이 red(`calc_start` 개수 `Expected: 1 Received: 3`), 원복 뒤 green | - 테스트: 미작성 — 이 batch 의 판정은 동의 띠 표시(동의 미정일 때만)·하단 바 표시 조건에 「동의가 정해짐」 추가(화면 동작)와 calc_start 를 화면당 한 번만 보내는 판정이다. 동의 띠·하단 바는 TC-016 의 거절·수락 흐름이 관측한다. calc_start·cycle_return 전송 판정은 「쓰지 않는 것」(분석 이벤트를 보낼지 확인하는 테스트)이라 단위 시험을 더하지 않았고, 인수 시험 TC-016·017 이 V3 원문 그대로 관측한다. 20·40일 경계는 batch 4 `analytics.test.ts` 가 갖는다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 11 | V5(static) 이 batch 몫 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6`(eslint·tsc·vitest·build) 뒤 `apps/web/out/index.html` 단일 파일 Grep 으로 `href="/privacy"`·`href="/operator"` 둘 다 확인. `out/robots.txt` 의 `Disallow: /notice` 는 batch 12 몫이라 아직 없다. V4(static) 이 batch 몫 충족 · `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 결과에 `legal_link_missing`·`static_text_empty` 가 없다. 남은 코드 8개(`faq_missing`·`description_missing`·`jsonld_missing`·`og_missing`·`title_missing`·`llms_missing`·`robots_missing`·`sitemap_missing`)는 batch 12·13 이 닫는다. V6(static) 충족 · `ui_lint.py apps/web` 출력이 `app/globals.css:21` 기존 위반 1줄뿐. V7(static) 충족 · 같은 래퍼 green. 회귀 확인 · `cd apps/web && npx playwright test e2e/acceptance/settlement.spec.ts e2e/acceptance/settlement-events.spec.ts` 7개 green(21.0s). 바닥 틀은 `body` 안에 있어 `--dock-h` 여백 위에 놓인다. 375·1280 화면 캡처는 이번에 찍지 않았다. 앞선 워커의 초안에서 링크 높이가 20px(`text-label` 줄 높이)이라 `inline-flex min-h-11 items-center` 를 더해 44px 로 맞췄다(ui-quality 규칙 8) | skip: graphify MCP 연결 끊김(`CONNECTION_CLOSED`). `SiteFooter` 는 새 export 이고 caller 는 `app/layout.tsx` 하나다. `RootLayout` 시그니처는 그대로다 | `app/layout.tsx` 에서 `<SiteFooter />` 와 import 를 빼고 래퍼로 다시 빌드하니 `out/index.html` 의 두 `href` Grep 이 0건, `seo_static` 에 `legal_link_missing`(바닥 링크가 없다: /privacy, /operator)이 새로 났다. 원복 뒤 래퍼 green(트리 해시가 원복 전과 같은 `e5fcadd`), 두 `href` 다시 확인, `legal_link_missing` 사라짐 | - 테스트: 미작성 — 이 batch 는 조건 없이 늘 그리는 링크 두 개라 결함 종류 다섯 중 어느 판정도 새로 쓰지 않았다. 링크가 있는지는 V5 의 정적 Grep 과 `seo_static` 이 관측한다<br>- 테스트 이름: 해당 없음(시험 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 12 | | | | |
| 13 | | | | |

## N. Notes

- 참고 입력: `context/TASK-1.md`(TC 원문·ADR 2·6절), `brief.md` 4.1·4.4·4.5절. 화면 문구는 4.1 「보이는 문구」 표 그대로 쓴다.
- 화면 순서: 머리(`h1` 「공과금 정산」 + 있을 때 `next_month`) → 첫 방문 설명(저장된 정산이 없을 때) → 올린 면 하나(정산 월·공과금 분할 버튼·총액·고지서 사용량·배분 방식 분할 버튼) → 호실 절(제목 + 알약 「무료로 4호실까지」, 구분선 목록의 `unit_row`, `unit_add`) → 오류 안내·`common_share`·참고 금액 문장 → 바닥 링크. 하단 고정 영역에 동의 띠 위, 바 아래 순서로 쌓는다.
