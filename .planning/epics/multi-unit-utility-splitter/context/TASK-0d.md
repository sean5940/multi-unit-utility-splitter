# TASK-0d 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 그대로 옮긴 원문이다. 사본마다 원본 경로와 git blob 을 적었다. brief.md 3절 표의 blob 과 대조해 낡았는지 본다.

## 1. 테스트 계획 1절 「범위와 전략」

- 원본: Product `epics/multi-unit-utility-splitter/test-plan.md` (git_blob `8f51dc3afeecef4f2ac629b2097df5f2af4793cc`)

> - 계산·안내문·저장·이메일 형식은 ADR-0001 6절의 순수 함수(`splitBill`·`buildNoticeText`·`nextMonthInput`·`isValidEmail`)를 vitest 인수 시험(`apps/web/test/acceptance/`)으로 숫자까지 본다. 화면 없이 AC 숫자를 고정한다.
> - 화면 동작은 Playwright 인수 시험(`apps/web/e2e/`)이 정적 내보내기(`apps/web/out/`)를 띄워 `[data-ux-key="<Key>"]` 로 요소를 찾아 본다. 되풀이 요소(`unit_row`·`result_amount`·`notice_card` 등)는 목록 순서로 찾는다. 보이는 문구는 화면 명세 3절 문구와 그대로 견준다.
> - 사전 등록은 Firestore 에뮬레이터(`demo-multi-unit-utility-splitter`)에 붙은 빌드로 본다(ADR-0001 7절 CIC-0004).
> - 지표 이벤트는 쿠키 동의 띠의 수락(`data-sdlc-consent="accept"`) 뒤 `window.dataLayer` 에 쌓인 `['event', name, params]` 항목으로 본다(ADR-0001 6절 `track` 관측). 측정 ID 는 시험 빌드에 가짜 값을 넣고 `googletagmanager.com` 요청은 Playwright 가 가로채 막는다. 동의 전·거절 뒤에는 `dataLayer` 가 없고 그 요청도 나가지 않아야 한다.
> - 운영 배포가 있어야 보이는 사전 등록 실제 저장 하나만 device_manual(post_deploy)로 둔다. 나머지는 모두 자동이다.
> - 테스트는 결과 객체를 통째로 견주지 않고 필요한 칸만 본다(`toMatchObject`, ADR-0001 6절 「응답 타입 변경」).
> - 화면 숫자 예시(20,000원 등)는 AC 입력에서 나오는 값이고 상수로 넣지 않는다. 시험은 AC 입력을 넣고 결과를 본다.

## 2. 테스트 계획 2·3절 TC 원문

- 원본: Product `epics/multi-unit-utility-splitter/test-plan.md` (git_blob `8f51dc3afeecef4f2ac629b2097df5f2af4793cc`)
- 화면 문구 원문은 `../brief.md` 4.1~4.3절에 있다.

### TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다
verifies: AC-multi-unit-utility-splitter-001; oracle: integration

- 전제·동작·관측: 저장소가 빈 상태로 `/` 를 열면 화면 제목 「공과금 정산」 이 보이고(release.json 스모크 문구), 총액 90000, 세 호실 지난달 1000·1000·1000, 이번 달 1100·1150·1200, `method_proportional` 을 넣으면 `result_amount` 세 개가 순서대로 「20,000원」「30,000원」「40,000원」, `result_ratio` 가 「22.2%」「33.3%」「44.4%」 이고, `method_equal` 을 누르면 `result_amount` 셋이 모두 「30,000원」 이며 하단 합계가 「90,000원」 이다(Playwright).

### TC-multi-unit-utility-splitter-002 splitBill 이 사용량 비례·균등 금액과 합계 불변식을 지킨다
verifies: AC-multi-unit-utility-splitter-001; oracle: integration

- 전제·동작·관측: `splitBill` 에 billTotal 90000, 세 호실 (1000→1100, 1000→1150, 1000→1200)을 넣으면 proportional 은 `units[].amount` 20000·30000·40000, `usage` 100·150·200, `ratioPct` 22.2·33.3·44.4, equal 은 30000·30000·30000 이고 `total` 이 90000 이다. 같은 사용량에 billTotal 100000(proportional)이면 원 단위 아래를 버린 나머지 1원이 사용량이 가장 큰 세 번째 호실에 더해져 22222·33333·44445, 그 호실 `remainder` 가 1, 나머지 호실은 0, 합이 100000 이다. 사용량이 같은 호실끼리는 목록 앞 호실이 나머지를 받는다(billTotal 100000, 사용량 100·100·100 이면 33334·33333·33333)(vitest).

### TC-multi-unit-utility-splitter-003 splitBill 이 공용분 분리 금액을 낸다
verifies: AC-multi-unit-utility-splitter-002; oracle: integration

- 전제·동작·관측: TC-002 첫 입력에 billUsage 500, method common_split 이면 `units[].amount` 21000·30000·39000, `commonUsage` 50, `commonAmount` 9000, `commonPerUnit` 3000, 호실마다 `commonShare` 3000, `total` 90000 이다(vitest).

### TC-multi-unit-utility-splitter-004 공용분 분리를 고르면 금액과 공용분 문장이 보인다
verifies: AC-multi-unit-utility-splitter-002; oracle: integration

- 전제·동작·관측: TC-001 입력에 `bill_usage` 500 을 넣고 `method_common` 을 누르면 `result_amount` 가 「21,000원」「30,000원」「39,000원」 이고 `common_share` 문구가 「공용분 9,000원(사용량 50)을 호실마다 3,000원씩 더했습니다.」 다. `method_proportional` 로 돌아가면 `common_share` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-005 splitBill 이 잘못된 눈금과 사용량 합 초과를 오류로 돌려준다
verifies: AC-multi-unit-utility-splitter-003; oracle: integration

- 전제·동작·관측: 세 번째 호실이 1200→1180 이면 `{ ok: false }` 이고 errors 에 `{ kind: 'reading_decreased', unitIndex: 2 }` 가 있으며 result 가 없다. common_split 에서 billUsage 200, 호실 사용량 100·150·200 이면 errors 에 `{ kind: 'usage_sum_exceeds_bill' }` 가 있다. proportional 에서는 billUsage 200 이어도 사용량 합 오류를 내지 않는다(vitest).

### TC-multi-unit-utility-splitter-006 잘못된 눈금을 넣으면 칸 옆 오류 문구가 보이고 금액이 숨는다
verifies: AC-multi-unit-utility-splitter-003; oracle: integration

- 전제·동작·관측: TC-001 결과가 보이는 상태에서 세 번째 호실을 지난달 1200·이번 달 1180 으로 고치고 칸을 떠나면 세 번째 `unit_row` 안 `reading_error` 가 「이번 달 눈금이 지난달 눈금보다 작습니다. 계량기를 다시 읽어 이번 달 눈금을 고쳐 주세요.」 이고 그 칸이 `aria-invalid="true"` 이며 `result_amount` 가 하나도 없고 합계가 「계산 전」, `notice_open` 이 비활성이다. 눈금을 고친 뒤 `method_common`·`bill_usage` 200 을 넣으면 `usage_sum_error` 가 「호실 사용량 합이 고지서 사용량보다 큽니다. 고지서의 사용량이나 호실 눈금을 다시 확인해 주세요.」 이고 `result_amount` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-007 buildNoticeText 가 첫 호실 근거 항목을 모두 담는다
verifies: AC-multi-unit-utility-splitter-004; oracle: integration

- 전제·동작·관측: TC-002 의 proportional 입력·결과로 `buildNoticeText(input, result, 0)` 을 부르면 반환 문자열에 「1000」「1100」「사용량 100」「22.2%」「20,000원」 과 `REFERENCE_NOTE`(「사설 계량기 눈금으로 나눈 참고 금액입니다.」)가 모두 들고, 나머지를 받지 않은 호실이라 「원 단위 아래를 버려」 줄이 없다. billTotal 100000 결과의 세 번째 호실 본문에는 「남은 1원」 줄이 든다(vitest).

### TC-multi-unit-utility-splitter-008 문자 복사를 누르면 클립보드에 근거 문구가 들고 복사 완료가 보인다
verifies: AC-multi-unit-utility-splitter-004; oracle: integration

- 전제·동작·관측: 클립보드 권한을 준 Chromium 에서 TC-001 비례 결과를 만들고 `notice_open` 으로 `/notice` 에 가서 첫 `notice_card` 의 `notice_copy` 를 누르면 `navigator.clipboard.readText()` 값에 「1000」「1100」「사용량 100」「22.2%」「20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 모두 들고 그 카드의 `notice_copied` 가 「복사했습니다」 로 보인다. 클립보드 쓰기를 거절하게 바꾸면 `notice_copied` 대신 `notice_copy_error` 가 보인다(Playwright).

### TC-multi-unit-utility-splitter-009 PDF 인쇄를 누르면 호실마다 한 쪽씩 세 쪽 인쇄본이 된다
verifies: AC-multi-unit-utility-splitter-005; oracle: integration

- 전제·동작·관측: TC-001 비례 결과로 `/notice` 를 열고 `window.print` 를 기록용 함수로 바꿔 둔 뒤 `notice_print` 를 누르면 `window.print` 가 한 번 불린다. 같은 화면을 인쇄 매체로 렌더한 PDF(Chromium `page.pdf`, A4)는 세 쪽이고 쪽마다 그 호실의 눈금 두 개·사용량·비율·부담액과 「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 들며 `notice_back`·`notice_print`·「문자 복사」 문구는 없다(Playwright).

### TC-multi-unit-utility-splitter-010 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 호실은 4개로 남는다
verifies: AC-multi-unit-utility-splitter-006; oracle: integration

- 전제·동작·관측: `/` 에서 `unit_add` 로 호실을 4개까지 늘린 뒤 한 번 더 누르면 `limit_dialog`(role=dialog)가 보이고 `limit_price_monthly` 「월 4,900원」, `limit_price_yearly` 「연 39,000원」, `limit_start_monthly`·`limit_start_yearly` 가 있다. `limit_close` 로 닫으면 `unit_row` 가 4개이고 포커스가 `unit_add` 에 있다. 다시 열어 ESC 로 닫아도 `unit_row` 가 4개다(Playwright).

### TC-multi-unit-utility-splitter-011 이메일 형식 검사가 형식 틀린 값을 막는다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: `isValidEmail('owner@example')`·`isValidEmail('@example.com')`·`isValidEmail('owner@')` 는 false, `isValidEmail('owner@example.com')` 은 true 다. `submitPreregistration('owner@example', 'monthly')` 는 `{ ok: false, reason: 'invalid_email' }` 이고 에뮬레이터 `preregistrations` 에 문서가 생기지 않는다(vitest, 에뮬레이터).

### TC-multi-unit-utility-splitter-012 구독 시작에서 가격 화면으로 가 사전 등록을 마친다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 TC-010 처럼 한도 창을 열고 `limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」, `prereg_email` 이 보인다. `owner@example` 을 넣고 `prereg_submit` 을 누르면 `prereg_error` 가 「이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.」 이고 포커스가 `prereg_email` 에 있으며 에뮬레이터 문서가 0개다. `owner@example.com` 으로 고쳐 제출하면 `prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 에뮬레이터에 `{ email: 'owner@example.com', plan: 'monthly' }` 문서가 하나 생긴다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: 에뮬레이터에 `firestore.rules` 를 싣고 클라이언트 SDK 로 `preregistrations` 에 `{email:'owner@example.com', plan:'monthly', createdAt: serverTimestamp()}` 를 만들면 성공하고, 필드를 하나 더 넣거나 email 이 `owner@example` 이거나 255자면 거부되며, 같은 컬렉션 읽기·수정·삭제와 다른 컬렉션 쓰기는 모두 거부된다(vitest, 에뮬레이터).

### TC-multi-unit-utility-splitter-014 다음 달 정산 입력을 직전 이번 달 눈금으로 만든다
verifies: AC-multi-unit-utility-splitter-008; oracle: integration

- 전제·동작·관측: 세 호실(이번 달 1100·1150·1200, month '2026-11')을 `saveSettlement` 로 저장하고 `loadSettlement` 로 읽으면 같은 값이다. `nextMonthInput` 결과는 `units[].prev` 1100·1150·1200, `units[].curr` 모두 null, 호실 이름·방식·공과금 그대로, month '2026-12' 다. `nextMonth('2026-12')` 는 '2027-01' 이다(vitest).

### TC-multi-unit-utility-splitter-015 탭을 닫고 다시 열어 다음 달 정산을 시작한다
verifies: AC-multi-unit-utility-splitter-008; oracle: integration

- 전제·동작·관측: 첫 방문 `/` 에는 `next_month` 가 없다. TC-001 입력(이번 달 1100·1150·1200)으로 계산을 마친 뒤 그 탭을 닫고 같은 브라우저 컨텍스트에서 새 탭으로 `/` 를 열면 `next_month` 가 보이고, 누르면 `unit_prev` 세 칸이 1100·1150·1200, `unit_curr` 세 칸이 비어 있다(Playwright).

### TC-multi-unit-utility-splitter-016 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 동의 전·거절 뒤에는 아무것도 나가지 않는다
verifies: AC-multi-unit-utility-splitter-001; oracle: integration; observes: EVT-multi-unit-utility-splitter-01

- 전제·동작·관측: 동의 전에 TC-001 입력을 넣으면 `window.dataLayer` 가 없고 `googletagmanager.com` 요청이 0건이다. 새 컨텍스트에서 `consent_reject` 를 누른 뒤 같은 입력을 넣어도 둘 다 없다. 새 컨텍스트에서 `consent_accept`(`[data-sdlc-consent=accept]`)를 누른 뒤 이번 달 눈금 칸을 세 번 바꾸면 `dataLayer` 에 `calc_start` 가 정확히 한 번, params 가 `{utility:'electric', method:'proportional'}` 이고 호실 이름·눈금·금액 값이 params 에 없다. 저장된 정산을 불러와 채운 뒤 아무 칸도 바꾸지 않으면 `calc_start` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-017 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 난다
verifies: AC-multi-unit-utility-splitter-008; oracle: integration; observes: EVT-multi-unit-utility-splitter-07

- 전제·동작·관측: 동의를 마친 컨텍스트의 `localStorage` `muus.first_notice_at.v1` 에 25일 전 시각을 넣고 저장된 정산으로 `/` 를 열어 `next_month` 뒤 이번 달 눈금 하나를 넣으면 `dataLayer` 에 `calc_start` 와 `cycle_return`(`days_since_first_notice` 25)이 한 번씩 있다. 같은 브라우저에서 다시 열어 눈금을 넣어도 `cycle_return` 은 다시 나지 않는다. 시각이 10일 전이나 45일 전이면 `cycle_return` 이 없다(Playwright).

### TC-multi-unit-utility-splitter-018 문자 복사 성공과 PDF 인쇄에 notice_generate 가 난다
verifies: AC-multi-unit-utility-splitter-004, AC-multi-unit-utility-splitter-005; oracle: integration; observes: EVT-multi-unit-utility-splitter-02

- 전제·동작·관측: 동의 뒤 세 호실 결과로 `/notice` 에서 `notice_copy` 를 누르면 `dataLayer` 에 `notice_generate`(`{format:'sms', units:3}`)가 나고 `localStorage` `muus.first_notice_at.v1` 에 시각이 써진다. `notice_print` 를 누르면 `notice_generate`(`{format:'pdf', units:3}`)가 난다. 클립보드 쓰기를 거절하게 한 컨텍스트에서는 `notice_copy` 를 눌러도 `notice_generate` 가 없다(Playwright).

### TC-multi-unit-utility-splitter-019 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다
verifies: AC-multi-unit-utility-splitter-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-03, EVT-multi-unit-utility-splitter-04, EVT-multi-unit-utility-splitter-05

- 전제·동작·관측: 동의 뒤 호실 4개에서 `unit_add` 를 누르면 `dataLayer` 에 `unit_limit_hit` 과 `pricing_view`(`{source:'dialog'}`)가 한 번씩 난다. `limit_start_yearly` 를 누르면 `subscribe_intent_click`(`{plan:'yearly'}`)이 나고 주소가 `/pricing?plan=yearly` 이며 그 화면에서 `pricing_view`(`{source:'page'}`)가 난다(Playwright).

### TC-multi-unit-utility-splitter-020 가격 화면 직접 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-05, EVT-multi-unit-utility-splitter-06

- 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 동의 뒤 `/pricing` 을 바로 열면 `pricing_view`(`{source:'page'}`)가 난다. `owner@example` 제출과 연결을 끊은 상태(`context.setOffline(true)`)의 제출에는 `preregister_submit` 이 없고 연결 없음 때 `prereg_offline` 이 「연결이 없어 신청을 보내지 못했습니다. 적은 이메일은 그대로 있으니 연결된 뒤 다시 눌러 주세요.」 다. 연결을 되살려 `owner@example.com` 을 제출하면 `preregister_submit`(`{plan:'none'}`)이 한 번 나고 params 어디에도 이메일 값이 없다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-021 운영 배포본에서 사전 등록 한 건이 실제로 저장된다
verifies: AC-multi-unit-utility-splitter-007; oracle: device_manual; phase: post_deploy; web-path: /pricing

- 전제·동작·관측: S6 운영 배포가 끝난 뒤 운영 주소 `/pricing` 에서 쿠키 동의 후 시험용 이메일 하나를 제출하면 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 가 보이고, Firebase 콘솔의 운영 Firestore `preregistrations` 에 그 이메일 문서가 하나 생기며, GA4 실시간 보고서에 `preregister_submit` 이 보인다. 확인 뒤 시험 문서를 지운다. Firestore 데이터베이스 생성·보안 규칙 배포가 운영에 실제로 걸렸는지는 운영 배포 뒤에만 볼 수 있어 둔다(ADR-0001 3절 Risks 첫 줄).

(TC-021 은 사람이 S6 뒤에 서명한다. TASK-0d 는 이 TC 의 시험을 쓰지 않는다.)

## 3. 테스트 계획 4절 「실행 환경」

- 원본: Product `epics/multi-unit-utility-splitter/test-plan.md` (git_blob `8f51dc3afeecef4f2ac629b2097df5f2af4793cc`)

> - 테스트 루트: vitest 인수 시험 `apps/web/test/acceptance/`, Playwright 인수 시험 `apps/web/e2e/`(ADR-0001 7절 CIC-0004). 둘 다 CIC-0002 단위 시험에서 경로로 빠지고 CIC-0004(비필수, `acceptance` job)에서만 돈다.
> - 실행 명령: ADR-0001 7절 CIC-0004 명령 그대로. Firestore 에뮬레이터(`firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter`) 안에서 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 으로 빌드한 `apps/web/out/` 을 쓴다. 이벤트 TC(016~020)는 같은 빌드에 가짜 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(예: `G-TEST000000`)를 넣는다.
> - 브라우저: Playwright Chromium(클립보드 권한 `clipboard-read`·`clipboard-write`, `page.pdf` 가 Chromium 에서만 된다). 뷰포트 390×844(UXDR-0001 폰 폭).
> - 도구 판: Node 와 Next.js·vitest·Playwright 판은 S4a 가 `apps/web/package.json` 에 고정한다. firebase-tools 15 는 Java 21 이상(`.tool-versions` `java zulu-21.54.109`).
> - 리포트: vitest `apps/web/test-results/acceptance-vitest.json`, Playwright `apps/web/test-results/acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다.
> - device_manual TC-021 은 운영 주소와 Firebase·GA4 콘솔 접근이 있는 사람이 한다.

## 4. ADR-0001 6절 「공개 API 시그니처」

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)
- 전문(시그니처 블록과 이벤트를 보내는 자리)은 `TASK-0a.md` 2절에 그대로 있다. 인수 시험은 그 사본의 export 이름·타입과 아래 두 줄을 따른다.

> 화면 요소는 `ux/keys.md` 의 Key 를 `data-ux-key` 속성(접두 `uxkey:` 를 뗀 값)으로 단다. 되풀이 요소(`unit_row`·`unit_name`·`unit_prev`·`unit_curr`·`unit_remove`·`result_row`·`result_ratio`·`result_amount`·`reading_error`·`notice_card`·`notice_copy`·`notice_copied`·`notice_copy_error`)는 같은 Key 를 여러 번 달고 목록 순서로 찾는다. 테스트는 `[data-ux-key="<Key>"]` 선택자나 아래 `uxKeys` 상수로 요소를 찾는다.
>
> 응답 타입 변경: 이번 에픽이 새로 만드는 타입뿐이라 기존 인수 테스트에 닿는 필수 칸 추가가 없다. `UnitResult`·`SplitResult` 는 뒤에 칸이 늘 수 있으므로 인수 테스트는 통째 비교(`toEqual`) 대신 필요한 칸만 본다(`toMatchObject`)고 정한다.

## 5. ADR-0001 7절 CIC-0004

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - job: .github/workflows/ci.yml#acceptance
> - 명령: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 npm run build && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/acceptance-e2e.json npx playwright test --reporter=list,json"`
> - 필수: 아니오(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
> - 리포트: 실패해도 `apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`)
> - Playwright 는 `apps/web/out/` 을 정적 서버로 띄워 `/`·`/notice`·`/pricing` 을 연다(`playwright.config.ts` 의 `webServer`)

로컬 task V 와 tc_runners 는 환경값 접두 대신 `npm run build:acceptance`(TASK-0a 가 package.json 에 둔다, 에뮬레이터 주소와 가짜 측정 ID 를 스크립트 안에 담는다)를 부른다. Playwright json 리포트 경로는 `playwright.config.ts` 에 적어 환경값 없이 같은 파일이 나오게 한다.

## 6. 등록부 「Firestore 에뮬레이터」 함정(하네스 `references/infra/integrations.md` 3절)

- `firebase-tools` 15 는 Java 21 이상을 요구한다. 워커 머신 기본 Java 는 17 이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(TASK-0a 가 적는다).
- 에뮬레이터를 읽는 인수 테스트는 시험 명령을 `firebase-tools emulators:exec --only firestore --project demo-<이름>` 으로 감싸야 돈다. 에뮬레이터 포트·규칙 파일은 루트 `firebase.json`(TASK-0c)에 있다.
- 에뮬레이터가 남기는 `firestore-debug.log` 를 `.gitignore` 에 넣는다(TASK-0a).
- `emulators:exec` 는 자식 프로세스에 `FIRESTORE_EMULATOR_HOST` 를 넘긴다. 전역 준비가 이 값이 있을 때만 비우기를 하면 에뮬레이터 밖 단위 게이트에 영향이 없다.
