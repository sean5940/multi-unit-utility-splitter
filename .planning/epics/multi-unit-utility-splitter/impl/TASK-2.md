<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: multi-unit-utility-splitter
task-id: TASK-2
input-docs:
  - .planning/epics/multi-unit-utility-splitter/brief.md
  - .planning/epics/multi-unit-utility-splitter/tasks/TASK-2.md
  - .planning/epics/multi-unit-utility-splitter/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 안내문(UX-02)·가격과 사전 등록(UX-03), Firestore 규칙, 통합 흐름 확인

## 판정 요약

- 만드는 것: 안내문 로직 3개(`lib/notice.ts`·`clipboard.ts`·`preregister.ts`)와 옆 단위 시험, `firestore.rules` 의 `preregistrations` create 규칙, `/notice` 화면(카드 목록·문자 복사·PDF 인쇄·빈 상태·noindex·인쇄 스타일), `/pricing` 화면(가격·출시 예정·이메일 사전 등록·loading·error·offline·done, 고유 title·description, h1 하나, Firestore SDK 동적 import).
- 지금 판정할 것:
  - D1(task V6 와 brief 4.5 가 부딪침): V6 은 `ui_lint.py apps/web` 종료 코드 0 을 요구한다. 그런데 `app/globals.css:21` 의 다크 바탕 `#101614`(DESIGN.md 승인 값)가 `ai_tell_hex`(`#111111` 과 세 채널 차가 1·5·3 으로 허용 8 이내)에 걸려 지금 종료 코드가 1 이다(TASK-1 6절도 이 줄을 제외해 두었다). 기본 결정: 다크 바탕을 `#0f1a16`(초록 채널 차 9)으로 한 줄 바꾼다. DESIGN.md 승인 값에서 벗어나고, 다크 `/` 모양이 한 단계 밝아진다(구현 때 `ink`/`canvas` 4.5 이상, `hairline`/`canvas` 3 이상은 다시 잰다). 값을 지키려면 DESIGN.md 를 바꾸는 쪽이라 사람이 정한다. batch 5 한 곳에서 되돌린다.
  - D2(task 와 다름): V2 손 명령은 옛 경로 `e2e/notice.spec.ts`·`e2e/pricing.spec.ts` 를 적었지만 실제 파일은 `e2e/acceptance/` 아래다(TASK-1 A12 와 같다). 4절은 실제 경로로 적었다.
  - D3(UX-02 「UX-01 로 돌아간다(pop)」 를 조건부로 따름, 메인 판정으로 고침): 두 화면의 「돌아가기」 는 `next/link` `href="/"` 로 둔다. 다만 onClick 에서 같은 출처에서 들어온 이력이 있으면(`document.referrer` 의 origin 이 `location.origin` 과 같고 `history.length > 1`) 기본 이동을 막고 `router.back()` 으로 pop 한다. 아니면 링크대로 `/` 로 간다. 주소로 바로 들어온 방문(UX-02 empty·UX-03 직접 진입)에서 사이트 밖으로 나가지 않게 하려는 결정이다. `/` 는 저장소에서 입력을 복원하므로 어느 쪽이든 화면은 같다.
  - D4(ADR 2절보다 엄격): 보안 규칙은 task 2절이 적은 조건에 더해 `plan` 이 `null`·`'monthly'`·`'yearly'` 중 하나이고 `createdAt == request.time`(서버 시각)일 때만 받는다. ADR 6절의 문서 모양(`plan: 'monthly' | 'yearly' | null`, `serverTimestamp`)을 그대로 규칙으로 옮긴 것이고 TC-013 의 허용 입력(`plan: 'monthly'`, `serverTimestamp()`)과 충돌하지 않는다.
  - D5(명세에 없음): `muus.first_notice_at.v1` 은 동의 여부와 상관없이 문자 복사 성공·인쇄 직전에 처음 한 번 쓴다(브라우저 안 값). `cycle_return` 전송은 TASK-1 의 `maybeTrackCycleReturn` 이 동의를 따로 본다. 동의 전에만 안내문을 만든 방문자가 나중에 동의하면 그 시각으로 20~40일 판정이 선다.
  - D6(명세에 없음): 서버 실패(10초 시간 초과 포함)는 UX-03 error 의 「같은 자리」 규칙대로 `prereg_error` Key 에 「신청을 보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.」 를 보인다(포커스는 옮기지 않는다).
  - D7(명세에 없음): 클립보드 쓰기 거절 때 `document.execCommand("copy")` 대체 경로를 한 번 시도한다(인수 시험 `denyClipboardWrite` 가 이 경로도 막는 전제).
  - D8(명세에 없음): 인쇄는 OS 가 다크여도 라이트 토큰(`globals.css` `@media print`)으로 찍는다. 안 그러면 흰 종이에 밝은 글자가 나온다.
- 남은 위험:
  - Firebase 웹 SDK 가 `firebase/app` 과 루트 `@firebase/firestore` 가 서로 다른 `@firebase/app` 사본을 읽어 「Service firestore is not available」 로 질 수 있다(TASK-0d 시험 주석이 같은 사실을 적었고 이 세션이 `node_modules` 에서 두 판 0.16.6·0.16.2 를 확인했다). 기본 결정으로 `@firebase/app`·`@firebase/firestore` 를 직접 import 해 둘 다 루트 판에서 읽는다. 빌드와 TC-012 에서만 닫힌다.
  - 인수 시험 실행 환경: java 21.0.13 과 `firebase` 명령은 있다. 8080(에뮬레이터)·4173(webServer) 점유는 못 확인했고 TASK-1 워커가 8080 점유로 에뮬레이터 래퍼를 못 띄운 이력이 있다. TC-011·012·013·020 은 에뮬레이터 없이는 판정이 안 난다.
  - 인쇄 PDF 가 정확히 3쪽이어야 한다(TC-009). 마지막 카드 뒤 `break-after` 나 바닥 여백이 4쪽째를 만들 위험은 5절 R2 로 대응한다.
  - 클립보드 거절의 실제 인앱 브라우저 꼴은 Playwright 가 흉내만 낸다(S5 사람 확인).
  - `verify_gate_mapping.py` 가 이 task 에서 `GATE_MAPPING=skipped`(「검증 기준」 에서 V 항목을 못 읽음)를 냈다. V 줄 꼴 `V1 (integration, ...): ...` 를 스크립트가 못 읽어서이고(TASK-1 은 같은 이유로 red), 판정을 안 한 것이라 통과로 세지 않는다. 4절은 V1~V8 을 손으로 모두 매핑했고 게이트 칸은 다섯 값뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| D1 다크 바탕 색 보정(`#0f1a16`) | 사람(PR 리뷰) | 받으면 그대로, 거절하면 batch 5 를 빼고 V6 은 `globals.css:21` 한 줄을 알려진 예외로 남긴다(DESIGN.md 를 바꾸는 쪽은 S3 몫) |
| D3 돌아가기가 pop 이 아니라 링크 이동 | 사람(PR 리뷰) | 다르면 두 화면의 링크 하나씩(`notice-screen.tsx`·`pricing-screen.tsx`)을 `router.back()` 으로 바꾼다 |
| Firebase SDK 두 판 충돌 여부 | batch 10 의 TC-012 실행 | 안 되면 `preregister.ts` 의 import 이름만 `firebase/app`·`firebase/firestore` 로 바꾸고 다시 본다. 둘 다 안 되면 blocker |

## 1. 가정·전제

- A1(컨테이너): `/notice`·`/pricing` 은 라우트다(ADR-0001 2절·UXDR-0001). 대안과 배제 근거. 모달·바텀시트는 카드 목록 전체를 인쇄 매체 PDF(카드당 한 쪽)로 내야 해서 맞지 않고, 화면 안 요소(`/` 에 접기)는 `/pricing` 을 주소로 바로 열어도 같은 화면이어야 하고(UX-03) `noindex` 를 `/notice` 에만 걸어야 해서 맞지 않다.
- A2(서버 HTML 과 hydration): 두 `page.tsx` 는 서버 컴포넌트로 `metadata` 만 내고 화면은 클라이언트 컴포넌트가 그린다. 서버가 `localStorage` 를 못 읽으므로 TASK-1 A2 틀을 쓴다. `NoticeScreen` 이 `useSyncExternalStore(noopSubscribe, () => true, () => false)` 로 `hydrated` 를 얻고 서버 HTML 에는 머리(돌아가기·`h1`·설명)만 그린다(UX-02 loading 은 na). hydrated 가 되면 `NoticeBody` 를 `key` 로 새로 만들고 지연 초기값 `useState(() => loadSettlement() → splitBill)` 이 저장소를 읽는다. 호출마다 새 객체를 주는 `loadSettlement()` 를 `useSyncExternalStore` 스냅샷으로 쓰면 무한 렌더가 나므로 쓰지 않는다.
- A3(안내문 본문, `buildNoticeText`): UX-02 1절 「안내문 본문 틀」 의 줄을 `'\n'` 으로 잇는다. 카드 표시와 문자 복사가 같은 문자열을 쓴다. ① `<이름> <formatMonth(month)> <전기|수도> 요금 안내`(이름이 비면 `<unitIndex+1>번째 호실`) ② `지난달 눈금 <prev>` ③ `이번 달 눈금 <curr>`(쉼표 없이 `String(n)`) ④ `사용량 <usage> (호실 사용량 합 <usageSum> 중 <formatRatio(ratioPct)>)` ⑤ `배분 방식: 사용량 비례|균등|공용분 분리` ⑥ `result.commonUsage !== null` 이면 `공용분 <formatWon(commonPerUnit)> 포함(공용 사용량 <commonUsage>, 공용분 <formatWon(commonAmount)>을 <호실 수>호실이 똑같이 나눔)` ⑦ `unit.remainder > 0` 이면 `원 단위 아래를 버려 남은 <remainder>원을 사용량이 가장 많은 이 호실에 더했습니다.` ⑧ `부담액 <formatWon(amount)>` ⑨ `REFERENCE_NOTE`. 범위 밖 `unitIndex` 는 빈 문자열이다. 숫자 표시는 `lib/format.ts`(TASK-1)를 쓴다. 인수 시험의 결과는 손으로 적은 값이라 `result.units[unitIndex]` 와 `input.month`·`utility`·`method` 만 읽는다.
- A4(첫 안내문 기록과 이벤트): `lib/notice.ts` 에 `recordNoticeGenerate(format: "sms" | "pdf", units: number, now: Date = new Date())` 를 더한다. `localStorage` 의 `muus.first_notice_at.v1`(`FIRST_NOTICE_STORAGE_KEY`, `analytics.ts` 가 이미 내보낸다)이 없거나 유효한 ISO 가 아니면 `now.toISOString()` 을 쓰고, 이어서 `track({ name: "notice_generate", params: { format, units } })` 를 부른다. 저장소 예외는 삼킨다. `analytics.ts` 는 고치지 않는다. 문자 복사는 `copyText` 가 `true` 일 때만, 인쇄는 `window.print()` 직전에 부른다(TC-018).
- A5(클립보드): `copyText(text)` 는 `navigator.clipboard?.writeText` 가 있으면 먼저 쓰고 던지면 `false` 로 가지 않고 대체 경로(숨은 `textarea` 선택 후 `document.execCommand("copy")`, D7)를 한 번 시도한다. 대체 경로도 `false` 를 돌려주거나 던지면 `false`, 대체 요소는 항상 지운다. 인수 시험의 `denyClipboardWrite` 는 `writeText` 를 `NotAllowedError` 로 거절하고 `execCommand` 를 `() => false` 로 막는다.
- A6(카드와 복사 상태): `NoticeCard` 는 `<article data-ux-key=notice_card>` 하나가 호실 하나다. 본문은 `whitespace-pre-line` 인 요소이고 `ref` 를 둔다. 카드마다 `copyState: "idle" | "copied" | "error"` 를 갖는다. 복사 성공은 `copied` 로 두고 3초 뒤 `idle`(타이머는 언마운트 때 지운다)이며 `role="status"` 래퍼 안에 `data-ux-key=notice_copied`(텍스트가 정확히 「복사했습니다」, 확인 아이콘은 `aria-hidden`)를 그린다. 실패는 `error` 로 두고 `window.getSelection().selectAllChildren(본문 ref)` 로 본문을 선택 상태로 만든 뒤 버튼 아래 `role="alert"` 에 `data-ux-key=notice_copy_error` 로 「이 브라우저가 복사를 막았습니다. 위 글을 선택해 두었으니 길게 눌러 복사해 주세요.」 를 그린다. `copied` 와 `error` 는 서로 배타적으로 그린다(시험이 오류 때 `notice_copied` count 0 을 본다).
- A7(`/notice` 구성): 머리 = `notice_back`(「입력으로 돌아가기」 `next/link` `href="/"`, 보조 버튼 모양 44px) + `h1` 「세입자 안내문」 + 설명 「호실마다 한 장씩 만들었습니다. 문자로 붙여 보내거나 PDF로 인쇄하세요.」. 본문 = 호실 순서대로 카드 목록(카드마다 따로 흰 면. DESIGN.md 「호실마다 카드를 따로 만들지 않는다」 는 `/` 입력 목록 얘기이고 UX-02 1절이 「호실마다 흰 면 한 장」 이라 적었다). 하단 `BottomDock`(TASK-1 `bottom-dock.tsx` 재사용) 안 주 행동 `notice_print`(「PDF 인쇄」, `h-13` 주 버튼). 계산 결과가 없으면(`loadSettlement()` 가 `null` 이거나 `splitBill` 이 `ok:false`) empty 상태다. 머리 링크 대신 `notice_empty`(「아직 계산한 결과가 없습니다. 입력 화면에서 호실 금액을 먼저 계산해 주세요.」)와 주 버튼 모양 `notice_back`(52px)만 그린다. 한 화면에 `notice_back` 은 하나뿐이다. `metadata` 는 `title: "세입자 안내문 - " + SITE_NAME`, `robots: { index: false }`(출력 `<meta name="robots" content="noindex">`)이고 `sitemap.ts` 에는 `/notice` 를 넣지 않는다(이미 없다).
- A8(인쇄): 인쇄 매체에서 머리·복사 버튼·복사 상태 문구·하단 바·바닥 법적 링크를 숨긴다(`print:hidden`). 카드는 `print:break-after-page print:last:break-after-auto break-inside-avoid` 라 마지막 카드 뒤에 빈 쪽이 없다. `globals.css` `@media print` 가 `body { padding-bottom: 0; background: none }` 과 라이트 토큰을 둔다(D8). `PDF 인쇄` 는 `window.print()` 를 호출 시점에 읽어 부른다(시험이 덮어쓴다).
- A9(`/pricing` 구성): `app/pricing/page.tsx`(서버)가 `metadata`(`title: "구독 안내 - " + SITE_NAME`, 입력 화면과 다른 `description` 한 문장)와 `<main>` 안 `<PricingScreen />` 을 낸다. `PricingScreen`(클라이언트) = `pricing_back`(「계산으로 돌아가기」 `Link href="/"`) + `h1` 「구독 안내」 + `coming_soon`(「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」) + 올린 면 하나(월 구독 `plan_monthly`「월 4,900원」·연 구독 `plan_yearly`「연 39,000원」 두 줄, 「출시되면 열리는 것」 제목과 목록 셋 「5호실 이상 계산」·「월별 정산 이력」·「퇴실 날짜로 나누는 일할 정산」) + `PreregForm`. `h1` 은 이 화면에 하나뿐이다(`page_h1_not_one`). `plan` 은 `useSyncExternalStore(noopSubscribe, () => window.location.search, () => "")` 로 읽고 `monthly`·`yearly` 가 아니면 `null` 이다(`useSearchParams` 는 정적 내보내기에서 Suspense 를 요구해 정적 HTML 에서 폼이 빠진다).
- A10(`pricing_view`): 마운트 effect 한 번에 `track({ name: "pricing_view", params: { source: "page" } })`. 한도 창의 `source: "dialog"` 는 TASK-1 몫이라 건드리지 않는다. 동의 띠는 `/` 에만 있으므로 이 화면은 저장된 동의만 따른다(`track` 이 `loadGtag` 를 스스로 부른다).
- A11(`PreregForm` 상태): `status: "idle" | "sending" | "done"`, `error: null | "invalid" | "server" | "offline"`. `<form noValidate>`(`type="email"` 의 브라우저 검사가 제출 이벤트를 막지 않게), `prereg_email`(`type="email"`, `autoComplete="email"`, 자리 표시 `name@example.com`, 라벨 「출시 알림 받을 이메일」), `prereg_submit`(「출시 알림 신청」, 주 버튼 52px). 제출 처리: `status` 를 `sending` 으로 두고 `submitPreregistration(email.trim(), plan)` 을 기다린다. `sending` 동안 칸은 `readOnly`, 버튼은 `disabled` 와 「신청 보내는 중」, 폼에 `aria-busy="true"`. `invalid_email` → `prereg_error`(칸 아래, 아이콘 `aria-hidden`, 칸 `aria-invalid`·`aria-describedby`, 테두리 2px)를 보이고 `inputRef.current?.focus()`. `offline` → 버튼 아래 `role="alert"` `prereg_offline`, 적은 이메일 유지. `server` → D6. `{ ok: true }` → `status = "done"`, 폼 자리에 `role="status"` `prereg_done` 을 그리고 `track({ name: "preregister_submit", params: { plan: plan ?? "none" } })`(이메일 값 없음). 이메일 쓰임 문장 「이메일은 출시 알림을 보내는 데만 씁니다.」 은 폼 아래에 늘 보인다.
- A12(`submitPreregistration`): ① `email.trim()` 이 `isValidEmail` 이 아니면 `{ ok: false, reason: "invalid_email" }`(SDK 를 불러오지 않는다) ② `typeof navigator !== "undefined" && navigator.onLine === false` 면 `offline`(SDK 를 불러오지 않는다) ③ `withTimeout(write(), 10_000)` 이 던지거나 시간 초과면 `server`. `write` 는 `await import("@firebase/app")`·`import("@firebase/firestore")` 로 지연 로드하고(`/` 번들에 SDK 가 안 실린다. 두 판 충돌은 판정 요약 「남은 위험」 첫 항목) `addDoc(collection(db, "preregistrations"), { email, plan, createdAt: serverTimestamp() })`. 앱 설정은 `process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST`(빌드 때 값이 박히도록 이 식 그대로 쓴다)가 있으면 `{ projectId: "demo-multi-unit-utility-splitter", apiKey: "demo-api-key" }` 로 앱을 만들고 `connectFirestoreEmulator(db, host, Number(port))`, 없으면 `fetch("/__/firebase/init.json")` 의 JSON 으로 `initializeApp`(응답이 ok 가 아니면 `server`). 앱은 모듈 변수에 한 번만 만든다(`getApps()` 로 중복 방지). `isValidEmail(email)` 은 길이 254 이하이고 `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` 에 맞을 때만 `true` 다(규칙의 정규식과 같은 뜻).
- A13(보안 규칙): `firestore.rules` 는 `rules_version = '2'` 아래 `match /preregistrations/{id}` 에서만 `allow create` 를 주고(`keys().hasOnly(['email','plan','createdAt'])` 와 `hasAll` 로 셋만, `email is string`·`size() <= 254`·`matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')`, `plan == null || plan in ['monthly','yearly']`, `createdAt == request.time`), 같은 경로 `read, update, delete` 와 `match /{document=**}` 의 나머지는 `if false` 다. 정규식은 `isValidEmail` 과 같은 뜻이다. `firebase.json` 은 이미 `"firestore": { "rules": "firestore.rules" }` 를 갖고 있어(Read 로 확인) V8 은 규칙만 고치면 되고 `firebase.json` 은 건드리지 않는다.
- A14(시험 실행): 실제 e2e 파일은 `e2e/acceptance/{notice,pricing,settlement,settlement-events}.spec.ts` 다(D2). Playwright `webServer` 가 `build:acceptance`(에뮬레이터 주소 `127.0.0.1:8080`·시험 측정 ID 박음)를 스스로 돌리고 `serve out` 으로 연다. 컴포넌트 시험 도구가 없고 패키지 추가가 금지라 화면 동작 V 의 게이트는 `integration`(Playwright)이다(TASK-1 4절과 같다).
- A15(탐색): qmd 색인이 코드 0건이고 graphify MCP 가 `CONNECTION_CLOSED` 라 Read·Glob 으로 탐색했다. 2절 경로는 모두 그렇게 실재를 확인했다.

## 2. 영향 파일

경로는 모두 `apps/web/` 기준이다(`.planning/` 문서와 `firestore.rules`·`firebase.json` 은 저장소 루트 기준). 기존 파일은 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/notice.ts` | 수정 | `buildNoticeText` 구현(A3), `recordNoticeGenerate` 추가(A4). `REFERENCE_NOTE`·시그니처는 그대로 | read |
| `lib/notice.test.ts` | 신규 | 줄 조건(공용분·나머지·빈 이름)·첫 안내문 시각 기록 단위 시험 | read |
| `lib/clipboard.ts` | 수정 | `copyText` 구현(A5) | read |
| `lib/clipboard.test.ts` | 신규 | 성공·거절·대체 경로 시험(jsdom) | read |
| `lib/preregister.ts` | 수정 | `isValidEmail`·`submitPreregistration`·`withTimeout`(A12). `PreregisterResult` 타입은 그대로 | read |
| `lib/preregister.test.ts` | 신규 | 형식 경계·offline·시간 초과 시험 | read |
| `firestore.rules` | 수정 | `preregistrations` create 규칙(A13). 스텁은 전부 거부 | read |
| `app/globals.css` | 수정 | 다크 `--canvas` 보정(D1), `@media print` 토큰·여백(D8, A8) | read |
| `app/notice/page.tsx` | 수정 | 서버 컴포넌트: `metadata`(noindex), `NoticeScreen` 마운트 | read |
| `components/notice/notice-screen.tsx` | 신규 | 클라이언트 진입(hydrated 분기, 머리, 카드 목록, 빈 상태, 하단 인쇄 바) | read |
| `components/notice/notice-card.tsx` | 신규 | 카드 하나(본문, 문자 복사, 복사 상태) | read |
| `components/settlement/bottom-dock.tsx` | 수정 | 루트에 `print:hidden` 한 단어 추가(A8). 동작 변경 없음 | read |
| `components/site-footer.tsx` | 수정 | `<footer>` 에 `print:hidden` 한 단어 추가(A8) | read |
| `app/pricing/page.tsx` | 수정 | 서버 컴포넌트: 고유 `metadata`, `PricingScreen` 마운트 | read |
| `components/pricing/pricing-screen.tsx` | 신규 | 가격·출시 예정·목록, `pricing_view`, `plan` 읽기 | read |
| `components/pricing/prereg-form.tsx` | 신규 | 사전 등록 폼과 loading·error·offline·done(A11) | read |
| `.planning/epics/multi-unit-utility-splitter/impl/TASK-2.md` | 신규 | 이 문서(6절은 워커가 채운다) | read |

**손대지 말 것**: `app/page.tsx`·`components/settlement/{settlement-form,unit-row,bottom-bar,limit-dialog,settlement-screen,form-state}.*`(`/` 화면 동작 변경 금지. 한도 창 `limit-dialog.tsx:83` 의 `href={`/pricing?plan=${item.plan}`}` 는 TC-012·019 의 기대 주소와 이미 같아 고치지 않는다. 어긋나면 그 줄만 예외로 고치고 PR 「먼저 볼 곳」 에 적는다), `lib/split.ts`·`storage.ts`·`analytics.ts`·`format.ts`·`ux-keys.ts`·`site.ts`, `app/layout.tsx`·`sitemap.ts`(`/notice` 를 넣지 않는다), `components/consent-banner.tsx`, 인수 시험 `test/acceptance/**`·`e2e/**`, `playwright.config.ts`·`vitest.config.ts`·`eslint.config.mjs`·`next.config.ts`·`package.json`·`package-lock.json`(패키지 추가 금지), `firebase.json`(TASK-0c).

## 3. Commit 로드맵

공통 검증은 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter`(eslint·tsc·단위 vitest·build, 인수 시험 제외)이고 batch 마다 돈다. 에뮬레이터가 필요한 인수 시험은 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "<명령>"` 안에서 돌린다. 화면 batch(6~10)는 위젯 신설과 그 배치를 나누지 않고 눈에 보이는 순서로 나눈다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 안내문 본문과 첫 안내문 기록 | `lib/notice.ts`, `lib/notice.test.ts` | 단위 시험: 비례 호실 줄 전체(눈금 쉼표 없음·사용량 쉼표)·`common_split` 공용분 줄이 있고 비례에는 없음·`remainder > 0` 줄은 그 호실에만·빈 이름 「N번째 호실」·범위 밖 `unitIndex` 빈 문자열·`recordNoticeGenerate` 가 첫 시각을 한 번만 쓰고 두 번째 호출에 안 덮어씀·손상된 값은 다시 씀. 인수 `npx vitest run test/acceptance/notice.test.ts`(에뮬레이터 불필요) TC-007 green. 게이트 |
| 2 | 클립보드 쓰기 | `lib/clipboard.ts`, `lib/clipboard.test.ts` | 단위 시험(jsdom): `writeText` 성공 `true`·거절 뒤 `execCommand` 성공 `true`·둘 다 실패 `false`·`navigator.clipboard` 없음에서 대체 경로·대체 요소가 DOM 에 안 남음. 게이트 |
| 3 | 사전 등록 로직 | `lib/preregister.ts`, `lib/preregister.test.ts` | 단위 시험: `isValidEmail` 경계(254자 true·255자 false·`owner@example` false·`@example.com`·`owner@`·공백 포함·`@` 둘 false)·`submitPreregistration` 형식 오류 시 `invalid_email`·`navigator.onLine` 거짓일 때 `offline`·`withTimeout` 이 10초 안엔 값, 넘으면 던짐(fake timer). 인수 `preregister.test.ts` TC-011 은 에뮬레이터 래퍼 안에서 green(`readEmulatorDocuments` 가 문서 0개). 게이트 |
| 4 | 보안 규칙 | `firestore.rules` | 인수 `rules.test.ts` TC-013 을 에뮬레이터 래퍼 안에서 green(규칙을 스텁으로 되돌리면 `create` 가 `denied` 라 red). `grep` 대신 `firebase.json` 단일 파일 Read 로 `"rules": "firestore.rules"` 확인. 게이트 |
| 5 | 다크 바탕 색 보정 | `app/globals.css` | `ui_lint.py apps/web` 종료 코드 0(전: `globals.css:21 ai_tell_hex` 1건). 게이트(build). 다크 대비는 `ink`/`canvas`·`hairline`/`canvas` 만 다시 계산해 Notes 에 적는다(D1) |
| 6 | `/notice` 화면: 머리·카드·빈 상태 | `app/notice/page.tsx`, `components/notice/notice-screen.tsx`, `components/notice/notice-card.tsx` | 게이트(build). `out/notice.html` 단일 파일 Grep 으로 `noindex`·「세입자 안내문」. `ui_lint` 0건. 카드 수·본문은 batch 7 의 TC-008 이 본다(이 batch 만으로는 복사 버튼이 없다) |
| 7 | `/notice` 문자 복사·PDF 인쇄 동작 | `components/notice/notice-card.tsx`, `components/notice/notice-screen.tsx` | 게이트. `cd apps/web && npx playwright test e2e/acceptance/notice.spec.ts -g "TC-multi-unit-utility-splitter-008"`·`-g "TC-multi-unit-utility-splitter-018"` green(TC-009 의 `window.print` 한 번 호출 단언도 여기서 통과) |
| 8 | 인쇄 스타일 | `app/globals.css`, `components/settlement/bottom-dock.tsx`, `components/site-footer.tsx` | 게이트. `notice.spec.ts` `-g "TC-multi-unit-utility-splitter-009"` green(인쇄 매체 숨김·PDF 3쪽). 회귀: `settlement.spec.ts` TC-001·004·006(하단 바 `print:hidden` 이 화면 표시에 영향 없음) |
| 9 | `/pricing` 화면 | `app/pricing/page.tsx`, `components/pricing/pricing-screen.tsx` | 게이트(build). `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 의 `page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one`·`page_title_missing`·`page_description_missing` 0건. `pricing.spec.ts` TC-019 green(`pricing_view` page). `ui_lint` 0건 |
| 10 | 사전 등록 폼 | `components/pricing/prereg-form.tsx`, `components/pricing/pricing-screen.tsx` | 게이트. 에뮬레이터 래퍼 안에서 `npx playwright test e2e/acceptance/pricing.spec.ts`(TC-012·019·020 green). 그 뒤 전체 회귀 `npx playwright test`·`npx vitest run test/acceptance` 전부 green. `seo_static` 종료 코드 0(찾은 것 0건). `ui_lint` 종료 코드 0 |

## 4. 검증 매핑

시험 이름·TC 번호는 TASK-0d 가 만든 인수 시험을 그대로 쓴다. 게이트 칸의 `integration` 은 task 가 V1~V4 에 붙인 값을 따랐다(웹에서는 vitest 인수 시험·Playwright 가 이 게이트다). V8 의 TC-021(`device_manual`, `phase: post_deploy`)은 task 가 S6 배포 뒤 사람 서명이라고 적은 것이라 이 task 에서 돌리지 않고 V8 행의 범위도 `firebase.json` 가리킴 확인으로 한정한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 3, 4 | integration | `test/acceptance/notice.test.ts`(TC-007)·`preregister.test.ts`(TC-011)·`rules.test.ts`(TC-013)을 에뮬레이터 래퍼 안에서 실행해 3개 green. 손 명령은 task 원문 | (integration, vitest·에뮬레이터): 검증의 tc_runners `vitest-acceptance` 실행에서 TC-007·011·013 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/notice.test.ts test/acceptance/preregister.test.ts test/acceptance/rules.test.ts"`. |
| V1 | 1, 2, 3 | unit | `lib/notice.test.ts`·`clipboard.test.ts`·`preregister.test.ts`: 줄 조건, 대체 복사 경로, 이메일 경계, 시간 초과 | 같은 V1 |
| V2 | 6, 7, 8 | integration | `e2e/acceptance/notice.spec.ts` TC-008(복사 후 `notice_copied`·클립보드 값·거절 때 `notice_copy_error`)·TC-009(`window.print` 한 번·인쇄 매체 PDF 3쪽) | (integration, Playwright): 검증의 tc_runners `playwright-e2e` 실행에서 TC-008·009·012 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/notice.spec.ts e2e/pricing.spec.ts"`. (실제 파일은 `e2e/acceptance/` 아래, D2) |
| V2 | 9, 10 | integration | `e2e/acceptance/pricing.spec.ts` TC-012(`/pricing?plan=monthly` 이동·형식 오류·포커스·문서 0개·완료 문장·문서 `{email, plan: 'monthly'}` 하나) | 같은 V2 |
| V3 | 7 | integration | `e2e/acceptance/notice.spec.ts` TC-018(복사 성공 `{format:'sms', units:3}`·`muus.first_notice_at.v1`·인쇄 `{format:'pdf', units:3}`·거절 컨텍스트에 이벤트 없음) | (integration, 지표 이벤트): 같은 실행에서 TC-018(EVT-02)·TC-019(EVT-03·04·05)·TC-020(EVT-05·06)이 green 이다. |
| V3 | 9, 10 | integration | `e2e/acceptance/pricing.spec.ts` TC-019(`unit_limit_hit`·`pricing_view` dialog·`subscribe_intent_click`·`/pricing?plan=yearly` 이동·`pricing_view` page)·TC-020(직접 진입 `pricing_view`·형식 오류와 연결 없음에 `preregister_submit` 없음·복구 뒤 `{plan:'none'}` 한 번·이메일 값 없음) | 같은 V3 |
| V4 | 10 | integration | 에뮬레이터 래퍼 안에서 `cd apps/web && npx playwright test` 전체(`settlement.spec.ts`·`settlement-events.spec.ts` 의 TC-001·004·006·010·015·016·017 포함)와 `npx vitest run test/acceptance` 전체 green | (회귀): 같은 실행에서 TASK-1 의 TC-001~006·010·014~017 이 그대로 green 이다(`npx playwright test` 전체와 `npx vitest run test/acceptance` 전체). |
| V5 | 6, 9, 10 | static | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 종료 코드 0(0건), `apps/web/out/notice.html` 단일 파일 Grep 으로 `noindex` | (static, SEO 0건): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`/pricing` 의 `page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one` 포함). `apps/web/out/notice.html` 에 `noindex` 메타가 있다. |
| V6 | 5, 6, 7, 8, 9, 10 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0(batch 5 가 `globals.css:21` 을 먼저 닫아 뒤 batch 가 전부 0건을 본다) | (static, UI 품질 0건): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V7 | 1~10 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter` 의 eslint·tsc·build(`npm ci` 와 운영 빌드 `npm --prefix apps/web ci && npm --prefix apps/web run build` 포함) | (운영 빌드): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V7 | 1, 2, 3 | unit | 같은 래퍼의 단위 vitest(인수 시험 제외)가 새 `lib/notice.test.ts`·`clipboard.test.ts`·`preregister.test.ts` 를 포함해 green | 같은 V7 |
| V8 | 4 | static | `firebase.json` 단일 파일 Read 로 `"firestore": { "rules": "firestore.rules" }` 확인(이미 있음, 수정 없음). 같은 파일 경로를 `rules.test.ts`(`RULES_PATH`)가 읽어 TC-013 이 이 규칙을 시험함. TC-021 은 이 task 에서 돌리지 않음(task 원문) | (배포 뒤 확인 준비): 저장소 루트 `firebase.json`(TASK-0c 가 둔다)의 `firestore.rules` 키가 이 task 가 고친 `firestore.rules` 를 가리킨다. TC-021(device_manual, `phase: post_deploy`, `/pricing` 운영 사전 등록 한 건)은 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다. |

## 5. 리스크·트레이드오프

- R1(SDK 두 판): 판정 요약 「남은 위험」 첫 항목 참고. `@firebase/app`·`@firebase/firestore` 직접 import 는 `package.json` 의 직접 의존성(`firebase`)이 아니라 전이 의존성을 이름으로 부르는 것이다. 패키지는 추가하지 않는다. 시험도 같은 이름을 쓴다. 대응: batch 3 에서 단위 시험은 SDK 를 부르지 않고(`invalid_email`·`offline` 은 로드 전에 끝난다), batch 10 의 TC-012 가 처음으로 SDK 를 부른다. 빌드가 `@firebase/*` 를 못 풀면 `firebase/app`·`firebase/firestore` 로 바꾸고 「Service firestore is not available」 여부를 본다. `/` 번들에 SDK 가 안 실리는지는 `out/_next/static` 의 `/` 청크가 아니라 `pricing` 청크에만 있는지로 본다(`next build` 의 라우트별 크기 출력).
- R2(인쇄 쪽 수): 마지막 카드 뒤 `break-after`·바닥 `padding-bottom: var(--dock-h)`·바닥 링크 `pb-8` 이 4쪽째를 만든다. 대응: A8 의 `print:last:break-after-auto`, `@media print { body { padding-bottom: 0 } }`, 바닥 링크 `print:hidden`. 카드 높이가 A4 한 쪽(약 1100px)보다 한참 작아 카드 하나가 두 쪽으로 넘치지는 않는다. batch 8 에서 TC-009 로 먼저 닫는다.
- R3(고정 영역 가림): 하단 바가 마지막 카드 복사 버튼을 가려 클릭이 가로채일 수 있다. 대응: `BottomDock` 의 `--dock-h` 여백과 `scroll-padding-bottom` 을 그대로 재사용한다(TASK-1 R2 와 같다). 가려지면 `body` 여백이 맞는지 batch 7 에서 먼저 본다.
- R4(인쇄 토큰 hex): `@media print` 의 라이트 토큰은 hex 이나 `globals.css` 는 테마 파일이라 `raw_color` 면제이고 값이 이미 라이트 값이라 `ai_tell_hex` 에 안 걸린다. batch 5·8 의 `ui_lint` 로 본다.
- R5(10초 시간 초과 뒤 늦은 쓰기): 응답이 늦으면 사용자가 다시 눌러 같은 이메일이 두 번 쌓일 수 있다. 문서는 출시 알림용이라 중복은 해롭지 않고 중복 제거는 범위 밖이다.
- R6(클립보드 시험): 설정이 `clipboard-read`·`clipboard-write` 권한을 주므로 성공 경로는 실제 `writeText` 이고 거절은 init script 가 만든다. 실제 인앱 브라우저는 S5 사람 확인이다.
- R7(`plan` 읽기): `getSnapshot` 이 `window.location.search` 문자열이라 안정적이다. 한도 창 링크는 `/` 에서 `/pricing` 으로 새로 들어오므로 `popstate` 구독이 필요 없다. 서버 스냅샷 `""` 때문에 hydration 직후 한 번 다시 그려진다.
- R8(공용 심볼 fan-in): graphify skip 사유: MCP 연결 끊김(`CONNECTION_CLOSED`), `graph.json` 도 없음. Read 로 호출처를 확인했다. `BottomDock` 은 `settlement-form.tsx` 하나가 부르고 batch 6 이 `notice-screen.tsx` 를 더해 둘이다(caller 5 이하, 시그니처 그대로, 클래스만 추가). `SiteFooter` 는 `app/layout.tsx` 하나이고 클래스만 더한다. `globals.css` 는 모든 화면이 읽으나 변수 한 줄 값과 `@media print` 블록 추가뿐이다. `analytics.ts`·`storage.ts`·`split.ts`·`format.ts` 는 읽기만 한다. caller 0 단정은 하지 않았다.
- R9(규칙 파일): `firebase.json` 이 이미 규칙을 가리키므로 규칙 내용만 바꾼다. 규칙이 틀리면 운영에서 사전 등록이 늘 실패로 보이므로(ADR-0001 3절 Risks 첫 줄) TC-013 으로 에뮬레이터에서 닫고 운영은 TC-021(S6 뒤)이 맡는다.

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
| 1 | V1 충족 · unit apps/web/lib/notice.test.ts(`--only` 래퍼 GATE_PARTIAL_RESULT=green)와 인수 test/acceptance/notice.test.ts TC-007 green(`--only` 래퍼, 에뮬레이터 불필요). V7 unit 충족(전체 게이트는 batch 4 뒤 한 번 돌림) | skip: MCP 연결 끊김(`CONNECTION_CLOSED`). `buildNoticeText` 시그니처 그대로, `recordNoticeGenerate` 는 신규 export 라 기존 caller 없음 | `unit.remainder > 0` 을 `>= 0` 으로 임시 변경 → 「원 단위 나머지를 받은 호실에만 나머지 안내 줄이 나온다」 red, 되돌린 뒤 green | 테스트: apps/web/lib/notice.test.ts ← V1 — 케이스 7개 / 경계값 2·단위 변환 1·판정 순서 1·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit apps/web/lib/clipboard.test.ts(`--only` 래퍼 GATE_PARTIAL_RESULT=green). 화면 쪽 복사 V2·V3(TC-008·018)은 batch 7 몫이라 이 batch 에서는 해당 없음 | skip: MCP 연결 끊김(`CONNECTION_CLOSED`). `copyText` 시그니처(`Promise<boolean>`) 그대로, 내부만 구현 | 대체 요소 제거 줄 `area.remove()` 를 임시로 빼 → 「대체 경로가 예외를 던져도 ... 임시 입력칸이 화면에 남지 않는다」 red, 되돌린 뒤 green | 테스트: apps/web/lib/clipboard.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit apps/web/lib/preregister.test.ts(`--only` 래퍼 GATE_PARTIAL_RESULT=green)와 integration test/acceptance/preregister.test.ts TC-011 green(에뮬레이터 래퍼 안, 아래 4행과 같은 실행). 에뮬레이터 없이 `--only` 로만 돌리면 「문서 0개」 단언이 사유 문자열을 받아 red 라 에뮬레이터 안에서만 판정한다. V7 전체 게이트 GATE_VERIFY_RESULT=green(batch 1~4 반영 뒤 한 번) | skip: MCP 연결 끊김(`CONNECTION_CLOSED`). `isValidEmail`·`submitPreregistration` 시그니처 그대로, `withTimeout` 은 신규 export 라 기존 caller 없음 | `email.length <= MAX_EMAIL_LENGTH` 를 `<` 로 임시 변경 → 「254자 이메일은 받고 255자 이메일은 거절한다」 red, 되돌린 뒤 green. SDK 쓰기 경로(`getDb`·`writePreregistration`)는 단위 시험이 닿지 않아 batch 10 의 TC-012 가 처음 닫는다 | 테스트: apps/web/lib/preregister.test.ts ← V1 — 케이스 6개 / 경계값 3·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0 (254/255자 1, 제한 시간 안·밖 2는 경계값, 오프라인 대 형식 오류 우선 1은 판정 순서, 앞뒤 공백 제거 1과 형식 틀린 값 1은 null 빈값)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · integration test/acceptance/rules.test.ts TC-013 green. V8 충족 · static: 저장소 루트 firebase.json 8행 `"rules": "firestore.rules"` 확인(수정 없음). 인수 시험 3개(notice·preregister·rules)를 에뮬레이터 래퍼 맨 명령으로 한 번에 돌려 Test Files 3 passed, Tests 3 passed(`npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/notice.test.ts test/acceptance/preregister.test.ts test/acceptance/rules.test.ts"`, 저장소 루트 실행). 전체 게이트 GATE_VERIFY_RESULT=green checks=6 | skip: 코드가 아닌 규칙 파일이라 호출처 없음 | 규칙의 이메일 길이 상한 `size() <= 254` 를 `<= 300` 으로 임시 변경 → TC-013 red(`email255` 가 allowed), 되돌린 뒤 green | 테스트: 미작성 — 이 batch 는 규칙 파일뿐이고 시험은 TASK-0d 의 인수 시험 rules.test.ts(TC-013, QA 소유)가 맡는다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0(편집 전 `app/globals.css:21 ai_tell_hex --canvas: #101614` 1건으로 종료 1). V7 충족 · static 게이트 래퍼 GATE_VERIFY_RESULT=green checks=6(build 포함). 바꾼 파일: apps/web/app/globals.css 다크 `--canvas` 한 줄 `#101614` → `#0f1a16`. 다크 대비 다시 잼(WCAG 상대 휘도 손 계산): ink/canvas 15.5 → 15.1, hairline/canvas 3.4 → 3.3, ink-muted/canvas 8.4 → 8.1, action/canvas 8.2 → 8.0. 모두 기준(4.5·3) 이상 | skip: 테마 변수 값 한 줄이라 호출 시그니처 변화 없음. MCP 연결 끊김(`CONNECTION_CLOSED`) | 판별자 ui_lint. 편집 전 값에서 종료 1(red)을 먼저 보고 바꾼 뒤 종료 0 | 테스트: 미작성 — 색 변수 값 한 줄이라 결함 종류 다섯에 해당하지 않고 ui_lint 가 이 V 의 게이트다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건(주석 변경 없음) |
| 6 | V5(noindex 부분) 충족 · static: 게이트 래퍼 build 뒤 `apps/web/out/notice.html` 단일 파일 Grep 으로 `<meta name="robots" content="noindex"/>` 와 `<title>세입자 안내문 - 호실 공과금 정산기</title>` 확인. V6 충족 · static ui_lint 종료 코드 0. V7 충족 · static GATE_VERIFY_RESULT=green checks=6. V2 의 카드 수·본문은 batch 7 의 TC-008 실행에서 본다. 바꾼 파일: apps/web/app/notice/page.tsx, apps/web/components/notice/notice-screen.tsx(신규), apps/web/components/notice/notice-card.tsx(신규). 판정 요약 D3 줄을 메인 판정대로 고쳤다(같은 출처 이력이면 `router.back()`, 아니면 링크 `/`) | skip: 새 컴포넌트 export(`NoticeScreen`·`NoticeCard`)만 더했고 기존 export 시그니처 변화 없음. MCP 연결 끊김(`CONNECTION_CLOSED`) | 판별자 noindex Grep. 편집 전 `page.tsx` 는 `<main />` 뿐이라 metadata 가 없었다(정적 확인, 빌드 산출을 따로 되돌려 보지 않음) | 테스트: 미작성 — 빈 상태로 갈지 정하는 판정(`loadNotices`)은 화면 동작 판정이지만 대응하는 V 줄이 없다(V2 는 TC-008·009 복사·인쇄). 빈 상태는 web_shot 화면 확인으로 본다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족(복사 부분) · integration e2e/acceptance/notice.spec.ts TC-008 green. V3 충족 · integration 같은 파일 TC-018 green(`{format:'sms',units:3}`·`muus.first_notice_at.v1`·`{format:'pdf',units:3}`·거절 컨텍스트에 이벤트 없음). 회귀 settlement-events.spec.ts TC-016·017 green. 실행: 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/acceptance/notice.spec.ts e2e/acceptance/settlement-events.spec.ts"` → 5개 중 4 passed, TC-009 만 `notice_print` 가 인쇄 매체에서 보여 red(하단 바 `print:hidden` 은 batch 8 몫이라 예상한 실패). V6 ui_lint 종료 0, V7 GATE_VERIFY_RESULT=green checks=6. 바꾼 파일: apps/web/components/notice/notice-card.tsx(복사·복사 상태·선택), apps/web/components/notice/notice-screen.tsx(`BottomDock` 안 PDF 인쇄, `recordNoticeGenerate` 호출) | skip: `NoticeCard` props(`onCopied`)는 이번 task 에서 새로 만든 컴포넌트라 호출처가 `notice-screen.tsx` 하나뿐(Read 확인). MCP 연결 끊김(`CONNECTION_CLOSED`) | 복사 실패 경로에서도 `onCopied()` 를 부르게 임시 변경 → TC-018 red(`Expected length: 0, Received length: 1`), 되돌림 | 테스트: 미작성(새 단위 시험 없음) — 복사 성공·실패에 따라 상태와 이벤트가 갈리는 판정은 화면 동작 판정이고 V2·V3 에 대응하지만, 컴포넌트 시험 도구가 없고 패키지 추가가 금지라 배정 게이트가 integration(Playwright TC-008·018, QA 소유)이다(A14)<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족(인쇄 부분) · integration e2e/acceptance/notice.spec.ts TC-009 green(`window.print` 한 번·인쇄 매체에서 머리·인쇄 버튼·문자 복사 숨김·PDF 3쪽). 회귀 settlement.spec.ts TC-001·004·006·010·015 green, settlement-events.spec.ts TC-016·017 green, notice.spec.ts TC-008·018 green. 실행: 저장소 루트에서 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npm run build:acceptance && npx playwright test e2e/acceptance/notice.spec.ts e2e/acceptance/settlement-events.spec.ts e2e/acceptance/settlement.spec.ts"` → 10 passed. V6 ui_lint 종료 0. V7 GATE_VERIFY_RESULT=green checks=6. V5 noindex: 게이트 build 뒤 `apps/web/out/notice.html` 에 `<meta name="robots" content="noindex"/>`. 바꾼 파일: apps/web/app/globals.css(`@media print` 라이트 토큰, body 여백 0·바탕 없음), apps/web/components/settlement/bottom-dock.tsx·apps/web/components/site-footer.tsx(`print:hidden` 한 단어씩). 화면 확인 뒤 batch 6·7 파일(notice-screen.tsx·notice-card.tsx)의 한국어 문단에 `break-keep` 을 더했다(375·1280 캡처에서 「금액/을」·「주/세요」 로 어절이 잘림). web_shot `WEB_SHOT_RESULT=ok shots=3`(빈 상태만, 375·1280·375 다크 넘침 0·scrollY 0·콘솔 0) | skip: `BottomDock`·`SiteFooter` 는 클래스 한 단어만 더했고 props·시그니처 그대로. 호출처는 Read 로 `settlement-form.tsx`·`notice-screen.tsx`(BottomDock), `app/layout.tsx`(SiteFooter). MCP 연결 끊김(`CONNECTION_CLOSED`) | batch 8 적용 전 상태(batch 7 끝)에서 TC-009 가 `notice_print` 가 인쇄 매체에서 보여 red, 적용 뒤 green. body 인쇄 여백·라이트 토큰 줄만 따로 되돌려 쪽 수를 본 실행은 하지 않았다 | 테스트: 미작성 — 인쇄 매체 스타일은 결함 종류 다섯에 해당하지 않고 V2 의 배정 게이트가 integration TC-009(QA 소유)다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | | | | |
| 10 | | | | |

## N. Notes

- 참고 입력: `context/TASK-2.md`, `brief.md` 4.2·4.3 절의 문구·UXKEY 표. 화면 batch 의 DESIGN.md 는 `brief.md` 「4.5 프로젝트 DESIGN.md」 다.
- 시험 셀렉터는 모두 `data-ux-key`(`e2e/support/app.ts` 의 `byKey`, 값은 `lib/ux-keys.ts` 상수)다. `/notice`: `notice_card`(호실마다)·`notice_copy`·`notice_copied`·`notice_copy_error`(카드 안)·`notice_print`·`notice_back`·`notice_empty`. `/pricing`: `pricing_back`·`coming_soon`·`plan_monthly`·`plan_yearly`·`prereg_email`·`prereg_submit`·`prereg_error`·`prereg_offline`·`prereg_done`. 동의 수락은 `[data-sdlc-consent="accept"]`(TASK-1). 시험이 `toHaveText` 로 정확히 비교하므로 4.2·4.3 표의 문장을 글자 하나 바꾸지 않는다.
- 이벤트 꼴: `['event','notice_generate',{format:'sms'|'pdf',units:3}]`, `['event','pricing_view',{source:'page'}]`, `['event','preregister_submit',{plan:'none'|'monthly'|'yearly'}]`. 이메일·호실 이름·금액은 params 에 넣지 않는다.
- 인수 시험 실행 가능 여부(이 세션): `java -version` → OpenJDK 21.0.13, `firebase` 명령이 asdf shim 으로 있음. Bash 가 단일 명령만 허용돼 8080·4173 점유와 `npx firebase-tools` 가 되는지는 못 봤고 시험도 안 돌렸다. 워커는 batch 3 에서 에뮬레이터 래퍼가 뜨는지 먼저 본다. 점유로 못 뜨면 TC-011·013·012·020 은 판정이 안 나므로 가짜 통과를 만들지 않고 6절에 미실행 사유를 적는다. 포트(`firebase.json`·`build:acceptance`)는 고치지 않는다.
- D1 의 다른 값을 쓰려면 `#111111`·`#0b0b0b`·`#f4f1ea`·`#d97757` 중 어느 것과도 세 채널이 모두 8 이내가 아니어야 한다.
