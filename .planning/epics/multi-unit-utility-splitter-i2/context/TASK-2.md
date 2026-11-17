# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

## 1. 이 task 가 green 으로 만드는 TC 원문

- 원본: Product `epics/multi-unit-utility-splitter-i2/test-plan.md` (git_blob `4dfac0f7c46c34127036971c42edfff661e2308c`). 「기준 입력」 은 정산 월 2026-11, 전기, 총액 90000, 호실 「101호」「102호」「201호」, 지난달 1000·1000·1000, 이번 달 1100·1150·1200, 사용량 비례다(테스트 계획 1절).

### TC-multi-unit-utility-splitter-i2-001 기준 입력의 101호 문자 복사가 근거 문구 전체를 클립보드에 쓰고 복사 완료를 보인다
verifies: AC-multi-unit-utility-splitter-i2-001; oracle: integration

> - 전제·동작·관측: 저장소가 빈 상태로 `/` 를 열면 화면 제목 「공과금 정산」 이 보인다(release.json 스모크 문구). 기준 입력을 넣고 `01.notice_open` 을 누르면 `/notice` 에 `02.notice_card` 가 세 개다. `clipboard-read`·`clipboard-write` 권한을 준 Chromium 에서 첫 카드의 `02.notice_copy` 를 누르면 `navigator.clipboard.readText()` 값의 줄에 「101호 전기 요금 안내」「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 모두 있고, 첫 카드의 `02.notice_copied` 가 「복사했습니다」 이며 `02.notice_copy_error`·`02.copy_fallback` 은 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-002 buildNoticeText 가 정산 월과 근거 항목을 본문 틀 줄대로 낸다
verifies: AC-multi-unit-utility-splitter-i2-001; oracle: integration

> - 전제·동작·관측: 기준 입력을 `splitBill` 에 넣은 결과로 `buildNoticeText(input, result, 0)` 을 부르면 `'\n'` 으로 나눈 줄이 「101호 전기 요금 안내」「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「배분 방식 사용량 비례」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 순서이고 마지막 줄이 `REFERENCE_NOTE` 와 같으며, 「공용분」·「원 단위 아래를 버려」 줄이 없고 「2026년 11월」 이 들지 않는다. `unitIndex` 2 이면 첫 줄이 「201호 전기 요금 안내」, 부담액 줄이 「부담액 40,000원」 이다(vitest).

### TC-multi-unit-utility-splitter-i2-003 PDF 인쇄가 인쇄 미리보기를 한 번 열고 호실마다 한 쪽씩 세 쪽이 된다
verifies: AC-multi-unit-utility-splitter-i2-002; oracle: integration

> - 전제·동작·관측: `addInitScript` 로 `window.print` 를 불린 횟수를 세는 함수로 바꾼 뒤 기준 입력으로 `/notice` 를 열어 `02.notice_print` 를 누르면 `window.print` 가 정확히 한 번 불린다. `page.emulateMedia({ media: 'print' })` 뒤 보이는 `02.notice_card` 가 세 개이고 `02.notice_back`·`02.notice_print`·`02.notice_copy` 는 보이지 않는다. 같은 화면의 `page.pdf({ format: 'A4' })` 는 세 쪽이고 쪽 n(1~3)의 글에 n번째 호실의 「<호실 이름> 전기 요금 안내」·「정산 월 2026-11」·지난달·이번 달 눈금·「사용량 <n>」·「배분 비율 <비율>%」·「부담액 <금액>원」(101호 20,000원, 102호 30,000원, 201호 40,000원)과 「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 들고 「문자 복사」·「PDF 인쇄」 글은 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-004 클립보드 쓰기가 거절되면 실패 문구와 본문 전체 글 칸이 보이고 복사 완료는 없다
verifies: AC-multi-unit-utility-splitter-i2-003; oracle: integration

> - 전제·동작·관측: `addInitScript` 로 `navigator.clipboard.writeText` 가 늘 reject 하는 컨텍스트에서 기준 입력으로 `/notice` 를 열고 첫 카드의 `02.notice_copy` 를 누르면 그 카드의 `02.notice_copy_error` 가 「복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.」 이고 role 이 alert 다. 그 카드의 `02.copy_fallback` 은 `readonly` 인 글 칸이고 값이 TC-002 의 `buildNoticeText(input, result, 0)` 줄과 같은 줄들(「정산 월 2026-11」「지난달 눈금 1000」「이번 달 눈금 1100」「사용량 100」「배분 비율 22.2%(호실 사용량 합 450 기준)」「부담액 20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 포함)이며, 포커스가 그 칸에 있고 선택 범위가 글 전체(`selectionStart` 0, `selectionEnd` 값 길이)다. `02.notice_copied` 는 어느 카드에도 없고 다른 카드에는 `02.copy_fallback` 이 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-006 월 구독 시작에서 가격 화면으로 가 고른 요금제를 보이고 형식 검사 뒤 사전 등록을 저장한다
verifies: AC-multi-unit-utility-splitter-i2-005; oracle: integration

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 TC-005 처럼 한도 창을 열고 `01.limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `03.plan_selected` 가 하나, 글이 「고른 요금제」 이며 `aria-current="true"` 인 줄 안에 `03.plan_selected` 와 「월 4,900원」 인 `03.plan_monthly` 가 함께 있다. `03.coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」 이고 `03.prereg_email` 이 보인다. `abc@` 를 넣고 `03.prereg_submit` 을 누르면 `03.prereg_error` 가 「이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.」 이고 포커스가 `03.prereg_email` 에 있으며 `03.prereg_done` 이 없고 에뮬레이터 `preregistrations` 문서가 0개다. `owner@example.com` 으로 고쳐 제출하면 `03.prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 에뮬레이터에 `{ email: 'owner@example.com', plan: 'monthly' }` 문서가 하나 생긴다. `/pricing` 과 `/pricing?plan=free` 를 바로 열면 `03.plan_selected` 가 없다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-007 이메일 형식·요금제 해석·연결 없음 결과를 함수가 돌려준다
verifies: AC-multi-unit-utility-splitter-i2-005, AC-multi-unit-utility-splitter-i2-006; oracle: integration

> - 전제·동작·관측: `isValidEmail('abc@')` 는 false, `isValidEmail('owner@example.com')` 은 true 다. `parsePlan('monthly')` 는 'monthly', `parsePlan('yearly')` 는 'yearly', `parsePlan(null)`·`parsePlan('free')` 는 null 이고 `pricingHref('monthly')` 는 '/pricing?plan=monthly' 다. 에뮬레이터에 붙여 `submitPreregistration('abc@', 'monthly')` 는 `{ ok: false, reason: 'invalid_email' }`, `navigator.onLine` 을 false 로 둔 채 `submitPreregistration('owner@example.com', 'monthly')` 는 `{ ok: false, reason: 'offline' }` 이고 두 경우 모두 문서가 생기지 않는다. 온라인으로 `submitPreregistration('owner@example.com', null)` 은 `{ ok: true }` 이고 `{ email: 'owner@example.com', plan: null }` 문서가 하나 생긴다(vitest, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-008 연결이 끊긴 채 제출하면 저장 실패 문구와 적은 이메일이 남고 연결을 되살려 다시 내면 등록된다
verifies: AC-multi-unit-utility-splitter-i2-006; oracle: integration

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 `/pricing?plan=monthly` 를 연 뒤 `context.setOffline(true)` 로 연결을 끊고 `03.prereg_email` 에 `owner@example.com` 을 넣어 `03.prereg_submit` 을 누르면 `03.prereg_save_error` 가 「저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.」(role=alert)이고 `03.prereg_email` 값이 `owner@example.com` 그대로이며 `03.prereg_done` 이 없고 에뮬레이터 문서가 0개다. `context.setOffline(false)` 뒤 다시 `03.prereg_submit` 을 누르면 `03.prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 `03.prereg_save_error` 가 없으며 에뮬레이터에 `owner@example.com` 문서가 하나 생긴다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-013 문자 복사 성공과 PDF 인쇄에 notice_generate 가 나고 복사 실패에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-001, AC-multi-unit-utility-splitter-i2-002, AC-multi-unit-utility-splitter-i2-003; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-02

> - 전제·동작·관측: 동의 뒤 기준 입력으로 `/notice` 에서 첫 `02.notice_copy` 를 누르면 `notice_generate`(`{ format: 'sms', units: 3 }`)가 한 번 나고 `localStorage['muus.first_notice_at.v1']` 에 시각이 써진다. `window.print` 를 기록 함수로 바꾼 채 `02.notice_print` 를 누르면 `notice_generate`(`{ format: 'pdf', units: 3 }`)가 `window.print` 호출보다 먼저 dataLayer 에 있다. `navigator.clipboard.writeText` 가 reject 하는 새 컨텍스트에서 동의 뒤 `02.notice_copy` 를 누르면 `notice_generate` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-i2-014 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다
verifies: AC-multi-unit-utility-splitter-i2-004, AC-multi-unit-utility-splitter-i2-005; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-03, EVT-multi-unit-utility-splitter-i2-04, EVT-multi-unit-utility-splitter-i2-05

> - 전제·동작·관측: 동의 뒤 호실 4개에서 `01.unit_add` 를 누르면 `unit_limit_hit` 과 `pricing_view`(`{ source: 'dialog' }`)가 한 번씩 난다. `01.limit_start_yearly` 를 누르면 `subscribe_intent_click`(`{ plan: 'yearly' }`)이 나고 주소가 `/pricing?plan=yearly` 이며, 그 화면에서 `pricing_view`(`{ source: 'page' }`)가 한 번 나고 `03.plan_selected` 가 「연 39,000원」 줄 안에 있다(페이지 이동을 넘어 모은 dataLayer, Playwright).

### TC-multi-unit-utility-splitter-i2-015 가격 화면 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-i2-005, AC-multi-unit-utility-splitter-i2-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i2-05, EVT-multi-unit-utility-splitter-i2-06

> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 동의 뒤 `/pricing` 을 바로 열면 `pricing_view`(`{ source: 'page' }`)가 난다. `abc@` 제출과 `context.setOffline(true)` 상태의 `owner@example.com` 제출에는 `preregister_submit` 이 없다. 연결을 되살려 다시 제출하면 `preregister_submit`(`{ plan: 'none' }`)이 한 번 나고 params 어디에도 이메일 값이 없다. 새 컨텍스트에서 동의 뒤 `/pricing?plan=monthly` 로 `owner2@example.com` 을 저장하면 `preregister_submit` 의 params 가 `{ plan: 'monthly' }` 다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-i2-017 운영 배포본에서 사전 등록 한 건이 실제로 저장된다
verifies: AC-multi-unit-utility-splitter-i2-005; oracle: device_manual; phase: post_deploy; web-path: /pricing

S6 배포 뒤 사람이 서명한다. 이 task 는 돌리지 않는다.

## 2. ADR-0002 2절(이 task 몫)

- 원본: Product `decisions/adr/0002-settlement-file-json.md` (git_blob `16e57263fda73575b02850c04d540c2c91101908`)

> - 안내문 본문: `buildNoticeText` 의 시그니처는 그대로 두고 내용을 UX-i2-02 1절 「안내문 본문 틀」 로 바꾼다(정산 월 `YYYY-MM` 한 줄, 비율 줄에 호실 사용량 합). 문자 복사·복사 실패 글 칸·PDF 한 쪽이 같은 함수 값을 쓴다.
> - 복사: `copyText` 는 `navigator.clipboard.writeText` 하나만 쓰고 API 가 없거나 거절되면 false 다. `document.execCommand('copy')` 로 다시 시도하지 않는다(실패 결과가 브라우저마다 달라 AC-i2-003 을 관측할 수 없게 된다). false 면 카드 안 읽기 전용 글 칸을 펼친다(UXDR-0002).
> - 인쇄: 「PDF 인쇄」 는 `notice_generate`(format=pdf) 를 보낸 뒤 `window.print()` 를 부른다. 인쇄 CSS(`@media print`)가 카드 밖을 숨기고 카드마다 `break-after: page` 를 둔다. 기준 입력이면 A4 세 쪽이다.
> - 고른 요금제: `/pricing` 은 `useSearchParams` 의 `plan` 을 `parsePlan` 으로 읽는다(정적 내보내기라 `Suspense` 경계 안에서 읽는다). `monthly|yearly` 가 아니면 null 이고, null 이면 「고른 요금제」 표지가 없고 `preregister_submit` 의 `plan` 은 `none` 이다.
> - 사전 등록: ADR-0001 의 순서(형식 검사 → `navigator.onLine` 거짓이면 offline → Firestore `addDoc` 10초 제한)를 그대로 쓴다. Firestore 모듈은 `firebase/app`·`firebase/firestore` 대신 `@firebase/app`·`@firebase/firestore` 를 `/pricing` 에서 동적 import 한다. 1차 보안 규칙 시험이 같은 방식으로 `@firebase/app` 두 판 문제를 피했다. 동적 import 실패(연결 끊김 중 청크 받기 실패)는 `server` 로 돌려준다. 화면은 `offline`·`server` 를 한 문장(UX-i2-03 저장 실패)으로 보이고 이메일 칸을 지우지 않는다. 같은 이메일을 다시 내도 새 문서를 하나 더 쓰고 등록 완료를 보인다(spec N절). 보안 규칙(`firestore.rules`)은 ADR-0001 그대로다.
> - UX Key: `lib/ux-keys.ts` 의 `uxKeys` 를 이번 에픽 레지스트리(`ux.multi_unit_utility_splitter_i2.` 앞머리)로 다시 만든다. 옛 이름을 별칭으로 남기지 않는다. 화면의 `data-ux-key` 값과 1차 증분 인수 시험이 쓰는 Key·`uxKeys` 이름을 같은 task 안에서 함께 바꾼다(UXDR-0002 2절).

3절 Risks 에서:

> | `@firebase/app`·`@firebase/firestore` 직접 import 도 번들러가 다른 판을 묶어 `Service firestore is not available` 이 난다 | 사전 등록이 늘 저장 실패로 끝나 MET-03 분자가 0 | 에뮬레이터 인수 시험(AC-i2-005 저장 성공)이 정적 빌드 산출물로 실제 저장을 본다. 배포 뒤 확인 TC(post_deploy)로 운영 저장 한 번을 본다 |
> | 연결이 끊긴 채 시간 초과된 `addDoc` 가 연결 뒤 나중에 저장된다 | 다시 제출하면 같은 이메일 문서가 둘 생긴다 | 중복은 spec N절이 허용한다. 수신자 목록을 뽑을 때 이메일로 묶는다 |

계획의 적용(UX Key): TASK-0a 가 이번 이름을 더했고 TASK-0d 가 시험을, TASK-1 이 UX-i2-01 화면을 옮겼다. 이 task 는 UX-i2-02·03 화면을 옮긴 뒤 1차 이름 46개를 지워 끝 상태를 ADR 과 같게 만든다.

TC-i2-008 은 `context.setOffline(true)` 로 `navigator.onLine` 이 거짓이 되어 `offline` 갈래로 간다. 동적 import 가 이미 끝난 뒤 연결이 끊겨도 `onLine` 검사가 먼저라 문서가 생기지 않는다.

## 3. ADR-0002 6절(이 task 가 채우는 시그니처)

`TASK-0a.md` 2절 전문 가운데 `lib/notice.ts`·`lib/clipboard.ts`·`components/notice-card.tsx`·`lib/print.ts`·`lib/plan.ts`·`components/pricing-view.tsx`·`app/pricing/page.tsx`·`lib/preregister.ts`·`lib/ux-keys.ts`·`firestore.rules` 항목이 이 task 몫이다.

> 이벤트를 보내는 자리는 ADR-0001 6절 목록 그대로이고 정본은 `epics/multi-unit-utility-splitter-i2/analytics-spec.md` 다. 이번 증분에서 처음 실제로 나는 것은 `notice_generate`(NoticeCard·printNotices)·`preregister_submit`(PricingView 저장 성공)이다. 정산 파일 내보내기·불러오기는 이벤트를 보내지 않는다.

## 4. UX-i2-02 1절(안내문 본문 틀과 동작)

- 원본: Product `epics/multi-unit-utility-splitter-i2/ux/screens/UX-multi-unit-utility-splitter-i2-02.md` (git_blob `b9f1947547e73a2a1df9302f64b1ad73a9d5a04e`). 상태·문구·Key 표는 `../brief.md` 4.2절.

> 문자 복사, 복사 실패 때의 글 칸, PDF 한 쪽이 모두 같은 본문을 쓴다. 줄마다 아래 순서다. `<…>` 는 계산 값이고 대괄호 줄은 조건부다.

```text
<호실 이름> <전기|수도> 요금 안내
정산 월 <YYYY-MM>
지난달 눈금 <지난달>
이번 달 눈금 <이번 달>
사용량 <사용량>
배분 비율 <비율>%(호실 사용량 합 <합> 기준)
배분 방식 <사용량 비례|균등|공용분 분리>
[공용분 분리] 공용분 <호실당 공용분>원 포함(공용 사용량 <공용 사용량>, 공용분 <공용분 금액>원을 <호실 수>호실이 똑같이 나눔)
[나머지 원을 받은 호실] 원 단위 아래를 버려 남은 <n>원을 사용량이 가장 많은 이 호실에 더했습니다.
부담액 <금액>원
사설 계량기 눈금으로 나눈 참고 금액입니다.
```

> - 기준 입력 101호(AC-i2-001): 정산 월 2026-11, 눈금 1000·1100, 사용량 100, 비율 22.2%, 부담액 20,000원과 참고 금액 문장이 모두 든다. 기준 입력은 나머지 원이 없어 대괄호 줄 둘 다 빠진다.
> - 정산 월은 `YYYY-MM` 꼴(2026-11)로 적는다. 금액은 천 단위 쉼표(`Intl.NumberFormat('ko-KR')`), 눈금은 쉼표 없이 계량기에 보이는 그대로 적는다.

> - 「문자 복사」 를 누르면 그 카드 본문을 클립보드에 쓴다. 성공하면 버튼 옆에 확인 아이콘과 「복사했습니다」 를 `role=status` 로 보이고(3초 뒤 사라진다) GA4 `notice_generate`(format=sms, units=호실 수)를 보낸다(동의 뒤).
> - 클립보드 쓰기가 거절되면(권한 거부, API 없음) 버튼 옆에 복사 실패 문구를 `role=alert` 로 보이고, 그 아래에 본문 전체를 담은 읽기 전용 글 칸(`textarea readonly`)을 펼친다. 칸에 포커스를 옮기고 글 전체를 선택해 둔다. 이때 「복사했습니다」 는 보이지 않고 `notice_generate` 도 보내지 않는다(AC-i2-003, spec 4절).
> - 「PDF 인쇄」 를 누르면 `notice_generate`(format=pdf)를 보낸 뒤 `window.print()` 를 부른다. 인쇄 스타일은 머리·버튼·하단 바·복사 문구와 글 칸을 숨기고 카드 하나를 한 쪽(A4)에 둔다(`break-after: page`). 기준 입력이면 세 쪽이다(AC-i2-002).

나머지 원 줄·공용분 줄의 「호실 수」 와 값은 1차 `SplitResult` 의 `remainder`·`commonPerUnit`·`commonUsage`·`commonAmount` 를 쓴다(`apps/web/lib/split.ts`).

## 5. UX-i2-03 1절

- 원본: Product `epics/multi-unit-utility-splitter-i2/ux/screens/UX-multi-unit-utility-splitter-i2-03.md` (git_blob `abfeb01e20a4360f8cd056948053ca34eb2938a5`). 상태·문구·Key 표는 `../brief.md` 4.3절.

> - **고른 요금제**(AC-i2-005): 주소의 `plan` 이 monthly 면 월 구독 줄, yearly 면 연 구독 줄의 이름 옆에 「고른 요금제」 표지를 달고 그 줄을 굵게 하며 `aria-current=true` 를 준다. `plan` 이 없거나 다른 값이면 표지가 없다. 표지는 색만이 아니라 글로 알린다.
> - **형식 검사**: 제출 때 한다. `@` 앞뒤가 비지 않고 `@` 뒤에 점이 든 도메인이 있어야 한다(`abc@` 는 틀림). 틀리면 보내지 않고 칸 아래에 형식 오류를 보이며 그 칸으로 포커스를 옮긴다.
> - **저장**(AC-i2-005·006): 형식이 맞으면 보내는 동안 loading 이 된다. 성공하면 폼 자리를 등록 완료 문장으로 바꾼다. 저장이 실패하면(연결 끊김·서버 오류·시간 초과 모두) 적은 이메일을 칸에 그대로 두고 칸 아래에 저장 실패 문장을 `role=alert` 로 보인다. 연결이 되살아난 뒤 다시 누르면 같은 흐름으로 저장한다.
> - 이미 등록한 이메일을 다시 내도 등록 완료 문장을 보인다(spec N절). 이메일 수신처와 저장 방식은 엔지니어 ADR 이 정한다.
> - 지표 이벤트(정본은 엔지니어 analytics-spec): 화면에 들어오면 `pricing_view`(source=page), 저장 성공 때 `preregister_submit`(plan=monthly|yearly|none). 이메일 값은 싣지 않는다.

## 6. 보안 규칙(ADR-0001, ADR-0002 가 그대로 쓴다)

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`). 1차 사본 `../../multi-unit-utility-splitter/context/TASK-2.md` 2절과 같다.

> - Firestore 보안 규칙(`firestore.rules`): `preregistrations` 에 create 만 허용하고 필드가 `email`·`plan`·`createdAt` 셋뿐이며 email 이 254자 이하 문자열이고 형식 정규식에 맞을 때만 받는다. read·update·delete 는 모두 거부한다. 다른 컬렉션은 모두 거부한다.
> - 사전 등록(`lib/preregister.ts`): 형식 검사 → `navigator.onLine` 이 거짓이면 `offline` → Firestore `addDoc` 를 10초 제한으로 부른다. 문서는 `{email, plan, createdAt}` 뿐이다. Firebase 웹 설정은 운영에서 Hosting 예약 주소 `/__/firebase/init.json` 으로 받는다(빌드 환경 변수가 필요 없다). 빌드 변수 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-multi-unit-utility-splitter` 의 에뮬레이터에 붙는다(인수 테스트 전용).

1차 TC-013(보안 규칙 시험, `apps/web/test/acceptance/rules.test.ts`)이 이 규칙을 본다: create 성공, 필드 하나 더·email `owner@example`·255자 거부, 같은 컬렉션 읽기·수정·삭제와 다른 컬렉션 쓰기 거부. 지금 `firestore.rules` 는 모두 거부하는 스텁이라 1차 TC-013 은 아직 red 다.

## 7. 배포 전 검사 값

- release.json(git_blob `b7aa58fdcada99a562b2e5d0475d3941e58e762c`): `"build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."}`, `"site": "hosil-utility-split"`, `"service_name": "호실 공과금 정산기"`, 스모크 `/` 의 `expect_text` 「공과금 정산」.
- seo_static `--base-url` 은 `https://hosil-utility-split.web.app`(1차와 같다). sitemap 은 `/`·`/pricing` 이라 두 페이지의 title·description 이 서로 다르고 `<h1>` 이 하나씩이어야 한다.
