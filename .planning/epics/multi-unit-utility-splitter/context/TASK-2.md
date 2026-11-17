# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 그대로 옮긴 원문이다. 화면 상태·문구·Key 원문과 DESIGN.md 는 `../brief.md` 4.2·4.3·4.5절에 있다.

## 1. 이 task 가 green 으로 만드는 TC 원문

- 원본: Product `epics/multi-unit-utility-splitter/test-plan.md` (git_blob `8f51dc3afeecef4f2ac629b2097df5f2af4793cc`)
- TC-001(이 TC 들이 「TC-001 비례 결과」 로 부르는 입력): 총액 90000, 세 호실 지난달 1000·1000·1000, 이번 달 1100·1150·1200, `method_proportional`. TC-010(「TC-010 처럼 한도 창을 열고」): `/` 에서 `unit_add` 로 호실을 4개까지 늘린 뒤 한 번 더 누른다. 전문은 `TASK-0d.md` 2절.

### TC-multi-unit-utility-splitter-007 buildNoticeText 가 첫 호실 근거 항목을 모두 담는다
verifies: AC-multi-unit-utility-splitter-004; oracle: integration

- 전제·동작·관측: TC-002 의 proportional 입력·결과로 `buildNoticeText(input, result, 0)` 을 부르면 반환 문자열에 「1000」「1100」「사용량 100」「22.2%」「20,000원」 과 `REFERENCE_NOTE`(「사설 계량기 눈금으로 나눈 참고 금액입니다.」)가 모두 들고, 나머지를 받지 않은 호실이라 「원 단위 아래를 버려」 줄이 없다. billTotal 100000 결과의 세 번째 호실 본문에는 「남은 1원」 줄이 든다(vitest).

### TC-multi-unit-utility-splitter-008 문자 복사를 누르면 클립보드에 근거 문구가 들고 복사 완료가 보인다
verifies: AC-multi-unit-utility-splitter-004; oracle: integration

- 전제·동작·관측: 클립보드 권한을 준 Chromium 에서 TC-001 비례 결과를 만들고 `notice_open` 으로 `/notice` 에 가서 첫 `notice_card` 의 `notice_copy` 를 누르면 `navigator.clipboard.readText()` 값에 「1000」「1100」「사용량 100」「22.2%」「20,000원」「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 모두 들고 그 카드의 `notice_copied` 가 「복사했습니다」 로 보인다. 클립보드 쓰기를 거절하게 바꾸면 `notice_copied` 대신 `notice_copy_error` 가 보인다(Playwright).

### TC-multi-unit-utility-splitter-009 PDF 인쇄를 누르면 호실마다 한 쪽씩 세 쪽 인쇄본이 된다
verifies: AC-multi-unit-utility-splitter-005; oracle: integration

- 전제·동작·관측: TC-001 비례 결과로 `/notice` 를 열고 `window.print` 를 기록용 함수로 바꿔 둔 뒤 `notice_print` 를 누르면 `window.print` 가 한 번 불린다. 같은 화면을 인쇄 매체로 렌더한 PDF(Chromium `page.pdf`, A4)는 세 쪽이고 쪽마다 그 호실의 눈금 두 개·사용량·비율·부담액과 「사설 계량기 눈금으로 나눈 참고 금액입니다.」 가 들며 `notice_back`·`notice_print`·「문자 복사」 문구는 없다(Playwright).

### TC-multi-unit-utility-splitter-011 이메일 형식 검사가 형식 틀린 값을 막는다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: `isValidEmail('owner@example')`·`isValidEmail('@example.com')`·`isValidEmail('owner@')` 는 false, `isValidEmail('owner@example.com')` 은 true 다. `submitPreregistration('owner@example', 'monthly')` 는 `{ ok: false, reason: 'invalid_email' }` 이고 에뮬레이터 `preregistrations` 에 문서가 생기지 않는다(vitest, 에뮬레이터).

### TC-multi-unit-utility-splitter-012 구독 시작에서 가격 화면으로 가 사전 등록을 마친다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 TC-010 처럼 한도 창을 열고 `limit_start_monthly` 를 누르면 주소가 `/pricing?plan=monthly` 이고 `coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」, `prereg_email` 이 보인다. `owner@example` 을 넣고 `prereg_submit` 을 누르면 `prereg_error` 가 「이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.」 이고 포커스가 `prereg_email` 에 있으며 에뮬레이터 문서가 0개다. `owner@example.com` 으로 고쳐 제출하면 `prereg_done` 이 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 이고 에뮬레이터에 `{ email: 'owner@example.com', plan: 'monthly' }` 문서가 하나 생긴다(Playwright, 에뮬레이터).

### TC-multi-unit-utility-splitter-013 Firestore 보안 규칙이 사전 등록 생성만 받는다
verifies: AC-multi-unit-utility-splitter-007; oracle: integration

- 전제·동작·관측: 에뮬레이터에 `firestore.rules` 를 싣고 클라이언트 SDK 로 `preregistrations` 에 `{email:'owner@example.com', plan:'monthly', createdAt: serverTimestamp()}` 를 만들면 성공하고, 필드를 하나 더 넣거나 email 이 `owner@example` 이거나 255자면 거부되며, 같은 컬렉션 읽기·수정·삭제와 다른 컬렉션 쓰기는 모두 거부된다(vitest, 에뮬레이터).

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

(TC-021 은 S6 뒤 사람이 서명한다. 이 task 는 돌리지 않는다.)

## 2. ADR-0001 2·3절(이 task 몫)

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - 라우트: `/`(UX-01), `/notice`(UX-02, `noindex`), `/pricing`(UX-03). Hosting 은 `cleanUrls: true` 로 `notice.html`·`pricing.html` 을 확장자 없이 연다.
> - 저장(`lib/storage.ts`): … UX-02 는 저장된 정산을 다시 계산해 안내문을 만들고, 없으면 empty 상태다.
> - 사전 등록(`lib/preregister.ts`): 형식 검사 → `navigator.onLine` 이 거짓이면 `offline` → Firestore `addDoc` 를 10초 제한으로 부른다. 문서는 `{email, plan, createdAt}` 뿐이다. Firebase 웹 설정은 운영에서 Hosting 예약 주소 `/__/firebase/init.json` 으로 받는다(빌드 환경 변수가 필요 없다). 빌드 변수 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-multi-unit-utility-splitter` 의 에뮬레이터에 붙는다(인수 테스트 전용).
> - Firestore 보안 규칙(`firestore.rules`): `preregistrations` 에 create 만 허용하고 필드가 `email`·`plan`·`createdAt` 셋뿐이며 email 이 254자 이하 문자열이고 형식 정규식에 맞을 때만 받는다. read·update·delete 는 모두 거부한다. 다른 컬렉션은 모두 거부한다.
> - 검색 노출: … `sitemap.xml`(`app/sitemap.ts`, `/`·`/pricing` 만)·`robots.txt`(`app/robots.ts`, `/notice` 제외) … `/notice` 는 `robots: { index: false }` 다.

3절 Negative·Risks 에서:

> - Firestore SDK 가 `/pricing` 번들을 키운다. `/pricing` 에서만 동적 import 한다.
>
> | S6 가 Hosting 만 배포하고 Firestore 데이터베이스 생성·보안 규칙 배포를 하지 않는다 | 운영에서 사전 등록이 늘 「신청을 보내지 못했습니다」 로 끝나 MET-03 분자가 0 | `firebase.json` 에 `firestore.rules` 를 묶고, 배포 뒤 확인 TC(post_deploy)로 실제 제출 한 번을 본다. 0 이 이어지면 S7 스냅샷에서 드러난다 |
> | 클립보드 쓰기를 막는 브라우저(일부 인앱 브라우저) | 문자 복사 실패 | UX-02 error 상태(본문 선택 + 안내)로 처리한다. 이벤트는 보내지 않는다 |

N절에서:

> - 공용분 분리의 `commonPerUnit` 은 안내문 「공용분 <호실당 공용분>원 포함」 줄에 쓰는 표시값이고, 부담액은 위 2절 한 식으로 낸다. 정수로 떨어지지 않는 입력에서 `commonShare` 합과 `commonAmount` 표시가 1원 다를 수 있어 `commonAmount` 는 호실 `commonShare` 의 합으로 정의했다.

## 3. ADR-0001 6절 시그니처(이 task 가 채우는 파일과 부르는 파일)

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`). 6절 전문(`split.ts`·`storage.ts`·`analytics.ts` 타입 포함)은 `TASK-0a.md` 2절.

```text
apps/web/lib/notice.ts
  export function buildNoticeText(input: SettlementInput, result: SplitResult, unitIndex: number): string
    // UX-02 1절 「안내문 본문 틀」 의 줄을 '\n' 으로 잇는다. 문자 복사와 PDF 한 쪽이 같은 값을 쓴다
  export const REFERENCE_NOTE = '사설 계량기 눈금으로 나눈 참고 금액입니다.'

apps/web/lib/clipboard.ts
  export function copyText(text: string): Promise<boolean>  // 거절되면 false (UX-02 error)

apps/web/lib/preregister.ts
  export type PreregisterResult =
    | { ok: true }
    | { ok: false; reason: 'invalid_email' | 'offline' | 'server' }
  export function isValidEmail(email: string): boolean
    // '@' 앞뒤가 비지 않고 '@' 뒤 도메인에 점이 있다. 'owner@example' 은 false (AC-007)
  export function submitPreregistration(email: string, plan: 'monthly' | 'yearly' | null): Promise<PreregisterResult>

apps/web/app/notice/page.tsx          // 라우트 '/notice' (UX-02). export default function NoticePage(): JSX.Element
apps/web/app/pricing/page.tsx         // 라우트 '/pricing?plan=monthly|yearly' (UX-03). export default function PricingPage(): JSX.Element

firestore.rules                        // preregistrations: create 만, 필드 email·plan·createdAt
Firestore 문서 preregistrations/{auto}: { email: string, plan: 'monthly' | 'yearly' | null, createdAt: Timestamp(serverTimestamp) }
```

이벤트를 보내는 자리(이 task 몫):

> - `notice_generate`: 문자 복사가 성공한 순간(format=sms) 또는 「PDF 인쇄」 를 눌러 `window.print()` 를 부르기 직전(format=pdf). 처음이면 `muus.first_notice_at.v1` 에 시각을 쓴다.
> - `pricing_view`(source=page): `/pricing` 이 화면에 들어온 순간.
> - `preregister_submit`: `submitPreregistration` 이 `{ ok: true }` 를 돌려준 순간. 이메일 값은 싣지 않는다.

`preregister_submit` 의 `plan` 은 `/pricing?plan=` 값이 없으면 `'none'` 이다(analytics-spec EVT-06). Firestore 문서의 `plan` 은 그때 `null` 이다.

## 4. UX-02 1절 「목적과 진입 경로」(안내문 본문 틀)

- 원본: Product `epics/multi-unit-utility-splitter/ux/screens/UX-multi-unit-utility-splitter-02.md` (git_blob `38dd532529b9a23ed19af89321c0a023a156482f`)

> UX-01 의 계산 결과로 호실마다 안내문 한 장을 만들어 보여 준다. 건물주는 호실별로 문자 텍스트를 복사하거나, 모든 호실을 한 번에 PDF 로 인쇄한다(브라우저 인쇄 대화 상자에서 PDF 로 저장).
> 진입: UX-01 「안내문 만들기」. 이 화면 주소는 검색 색인에서 뺀다(`noindex`, PRD 5절).
>
> ### 안내문 본문 틀
>
> 문자 복사와 PDF 의 한 쪽은 같은 본문을 쓴다. 줄마다 아래 순서다. `<…>` 는 계산 값이고 대괄호 줄은 조건부다.
>
> ```text
> <호실 이름> <YYYY>년 <M>월 <전기|수도> 요금 안내
> 지난달 눈금 <지난달>
> 이번 달 눈금 <이번 달>
> 사용량 <사용량> (호실 사용량 합 <합> 중 <비율>%)
> 배분 방식: <사용량 비례|균등|공용분 분리>
> [공용분 분리] 공용분 <호실당 공용분>원 포함(공용 사용량 <공용 사용량>, 공용분 <공용분 금액>원을 <호실 수>호실이 똑같이 나눔)
> [나머지 원을 받은 호실] 원 단위 아래를 버려 남은 <n>원을 사용량이 가장 많은 이 호실에 더했습니다.
> 부담액 <금액>원
> 사설 계량기 눈금으로 나눈 참고 금액입니다.
> ```
>
> - AC-004 예시(101호, 비례): 눈금 1000·1100, 사용량 100, 비율 22.2%, 부담액 20,000원과 참고 금액 문장이 모두 든다.
> - 숫자는 천 단위 쉼표(`Intl.NumberFormat('ko-KR')`), 눈금은 쉼표 없이 계량기에 보이는 그대로 적는다.
> - 「문자 복사」 를 누르면 그 카드 본문을 클립보드에 쓰고 버튼 옆에 「복사했습니다」 를 보인다(3초 뒤 사라진다, `role=status`). GA4 `notice_generate`(format=sms, units=호실 수)를 보낸다(동의 뒤).
> - 「PDF 인쇄」 를 누르면 `window.print()` 를 부른다. 인쇄 스타일은 머리·버튼·하단 바를 숨기고 카드 하나를 한 쪽(A4)에 둔다(`break-after: page`). 세 호실이면 세 쪽이다(AC-005). GA4 `notice_generate`(format=pdf)를 보낸다.

같은 파일 4절 동작 칸:

> | 입력으로 돌아가기 | uxkey:ux.multi_unit_utility_splitter.02.notice_back | UX-01 로 돌아간다(pop). empty 에서는 주 버튼 모양 |
> | 안내문 카드 | uxkey:ux.multi_unit_utility_splitter.02.notice_card | 호실마다 하나. 목록 순서 = UX-01 호실 순서. 인쇄 때 한 쪽 |
> | 문자 복사 | uxkey:ux.multi_unit_utility_splitter.02.notice_copy | 카드 안. 그 카드 본문을 클립보드에 쓴다 |
> | 복사 완료 문구 | uxkey:ux.multi_unit_utility_splitter.02.notice_copied | 카드 안, 버튼 옆 |
> | 복사 실패 문구 | uxkey:ux.multi_unit_utility_splitter.02.notice_copy_error | 카드 안, 버튼 아래 |
> | PDF 인쇄 | uxkey:ux.multi_unit_utility_splitter.02.notice_print | 브라우저 인쇄를 연다 |
> | 결과 없음 문구 | uxkey:ux.multi_unit_utility_splitter.02.notice_empty | empty 에서만 |

## 5. UX-03 1절 「목적과 진입 경로」

- 원본: Product `epics/multi-unit-utility-splitter/ux/screens/UX-multi-unit-utility-splitter-03.md` (git_blob `ddd339adbc36ff59c3c4ca7ce1219e77ec2474c8`)

> 결제 없이 구독 가격(월 4,900원·연 39,000원)과 출시 예정 사실을 알리고, 출시 알림용 이메일을 받는다(REQ-003). 결제·계정 입력은 없다.
> 진입: UX-01 한도 창의 「월 구독 시작」·「연 구독 시작」. 화면에 들어오면 GA4 `pricing_view` 를 보낸다(동의 뒤). 주소(`/pricing`)로 바로 들어와도 같은 화면이다.
>
> - 이메일 형식 검사는 제출 때 한다. `@` 앞뒤가 비지 않고 `@` 뒤에 점이 든 도메인이 있어야 한다. 틀리면 보내지 않고 칸 아래 오류를 보이며 그 칸으로 포커스를 옮긴다(AC-007).
> - 제출이 성공하면 폼을 「등록했습니다…」 문장으로 바꾸고 GA4 `preregister_submit` 을 보낸다. 이메일 값은 이벤트에 싣지 않는다.
> - 이메일 수신처는 엔지니어 ADR 이 정한다.

같은 파일 4절 동작 칸:

> | 계산으로 돌아가기 | uxkey:ux.multi_unit_utility_splitter.03.pricing_back | UX-01 로 돌아간다(pop) |
> | 이메일 입력 | uxkey:ux.multi_unit_utility_splitter.03.prereg_email | `type=email`, `autocomplete=email` |
> | 출시 알림 신청 | uxkey:ux.multi_unit_utility_splitter.03.prereg_submit | 형식 검사 뒤 제출 |
> | 형식 오류 문장 | uxkey:ux.multi_unit_utility_splitter.03.prereg_error | 칸 아래. 칸과 `aria-describedby` 로 잇는다 |
> | 연결 없음 문장 | uxkey:ux.multi_unit_utility_splitter.03.prereg_offline | 버튼 아래 |
> | 등록 완료 문장 | uxkey:ux.multi_unit_utility_splitter.03.prereg_done | 폼 자리 |

## 6. analytics-spec 이 task 몫 이벤트

- 원본: Product `epics/multi-unit-utility-splitter/analytics-spec.md` (git_blob `a60feaf6aa1f745797547c742eb76782a736a7d5`)

> ### EVT-multi-unit-utility-splitter-02 안내문 생성(North Star 분자)
> instruments: MET-multi-unit-utility-splitter-01, MET-multi-unit-utility-splitter-04; event-name: notice_generate; trigger-path: /notice; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `format`=sms|pdf, `units`=호실 수(1~4)
> 세는 시점: UX-02 에서 「문자 복사」 가 성공한 순간(sms) 또는 「PDF 인쇄」 를 눌러 인쇄 대화 상자를 부르기 직전(pdf). 복사가 거절되면 보내지 않는다.
>
> ### EVT-multi-unit-utility-splitter-05 가격 안내 노출
> instruments: MET-multi-unit-utility-splitter-03; event-name: pricing_view; trigger-path: /pricing; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: `source`=dialog|page
>
> ### EVT-multi-unit-utility-splitter-06 사전 등록 제출 성공
> instruments: MET-multi-unit-utility-splitter-03; event-name: preregister_submit; trigger-path: /pricing; trigger: flow; conversion: true; collects: preregister_email
>
> 매개변수: `plan`=monthly|yearly|none(주소로 바로 들어와 plan 이 없을 때)
> 세는 시점: 이메일 저장이 성공해 「등록했습니다」 문장이 보인 순간. 형식 오류·연결 없음·전송 실패에는 보내지 않는다. 이메일 값은 이벤트에 싣지 않고 Firestore 에만 저장한다.

## 7. 배포 전 검사 값

- release.json(git_blob `3466d905198eafb846843cb1fcc85039ddd629d1`): `"build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."}`, `"site": "hosil-utility-split"`.
- `seo_static.py` 의 `--base-url` 은 `https://hosil-utility-split.web.app` 이다(S4a 가 정한 기본값. TASK-1 의 `metadataBase` 기본값과 같다). 사이트맵 페이지가 둘 이상이면 페이지마다 title·description 이 달라야 하고 `<h1>` 이 하나여야 한다(`page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one`).
