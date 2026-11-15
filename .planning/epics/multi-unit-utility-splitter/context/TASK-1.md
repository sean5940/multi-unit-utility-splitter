# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 그대로 옮긴 원문이다. 화면 상태·문구·Key 원문과 DESIGN.md 는 `../brief.md` 4.1·4.4·4.5절에 있다.

## 1. 이 task 가 green 으로 만드는 TC 원문

- 원본: Product `epics/multi-unit-utility-splitter/test-plan.md` (git_blob `8f51dc3afeecef4f2ac629b2097df5f2af4793cc`)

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

### TC-multi-unit-utility-splitter-010 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 호실은 4개로 남는다
verifies: AC-multi-unit-utility-splitter-006; oracle: integration

- 전제·동작·관측: `/` 에서 `unit_add` 로 호실을 4개까지 늘린 뒤 한 번 더 누르면 `limit_dialog`(role=dialog)가 보이고 `limit_price_monthly` 「월 4,900원」, `limit_price_yearly` 「연 39,000원」, `limit_start_monthly`·`limit_start_yearly` 가 있다. `limit_close` 로 닫으면 `unit_row` 가 4개이고 포커스가 `unit_add` 에 있다. 다시 열어 ESC 로 닫아도 `unit_row` 가 4개다(Playwright).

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

## 2. ADR-0001 2절 「Decision」 부연(이 task 몫)

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - 라우트: `/`(UX-01), `/notice`(UX-02, `noindex`), `/pricing`(UX-03). Hosting 은 `cleanUrls: true` 로 `notice.html`·`pricing.html` 을 확장자 없이 연다.
> - 계산(`lib/split.ts`)은 정수 연산 순수 함수다. 원 단위 아래는 버리고, 나머지 원은 사용량이 가장 큰 호실(같으면 목록 앞)에 더해 합계를 고지서 총액과 맞춘다(PRD N절 가정). 공용분 분리에서 호실 i 의 금액은 `floor(총액 × (공용 사용량 + 호실 수 × 호실 사용량) ÷ (고지서 사용량 × 호실 수))` 다. 이는 「공용분을 호실 수로 똑같이 나누고 나머지 금액을 사용량 비례로 나눈다」 를 한 식으로 합친 것이다(AC-002: 21,000·30,000·39,000원). 입력 상한은 총액 99,999,999원, 눈금 9,999,999 로 두어 곱이 2^53 안에 든다.
> - 저장(`lib/storage.ts`): 계산이 완결되면(`splitBill` 이 ok) 그 입력을 `localStorage` 키 `muus.settlement.v1` 에 쓴다(REQ-004). 완결 전 입력은 `sessionStorage` 키 `muus.draft.v1` 에 둬서 UX-02·UX-03 에서 돌아와도 하던 입력(한도 창을 연 호실 4개 포함)이 그대로 있다. UX-01 은 draft 가 있으면 draft 를, 없으면 저장된 정산을 연다. 저장된 정산이 있을 때만 「다음 달 정산 시작」 이 보인다. UX-02 는 저장된 정산을 다시 계산해 안내문을 만들고, 없으면 empty 상태다.
> - 지표: GA4 측정 ID 는 `release.json` 의 `analytics.measurement_env` 가 가리키는 빌드 환경 변수 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 로 받는다. 코드에 값을 적지 않는다. **쿠키 동의 전에는 gtag 스크립트를 싣지도, 어떤 이벤트도 보내지도 않는다.** 거절하면 끝까지 보내지 않는다. 동의 전에 일어난 행동의 이벤트는 쌓아 두었다가 보내지 않고 버린다. 동의 상태는 `localStorage` 키 `muus.consent.v1` 에 둔다. 동의 띠 수락 버튼에는 `data-sdlc-consent="accept"` 를 단다. 이벤트 명세의 정본은 `epics/multi-unit-utility-splitter/analytics-spec.md` 다.
> - 검색 노출: 정적 내보내기라 `/` 의 본문(제목·설명·라벨·참고 금액 문장)이 `out/index.html` 에 그대로 들어 있어 검색 엔진이 JS 없이 읽는다. 메타·Open Graph 는 `app/layout.tsx`·각 `page.tsx` 의 `metadata` 가 빌드 때 만든다(`metadataBase` 는 `SDLC_SITE_URL`). `/` 에는 schema.org `WebApplication` 과 `FAQPage` JSON-LD 를 빌드 때 넣는다(FAQ 는 세 배분 방식과 원 단위 나머지 규칙을 묻고 답한다). `sitemap.xml`(`app/sitemap.ts`, `/`·`/pricing` 만)·`robots.txt`(`app/robots.ts`, `/notice` 제외)·`llms.txt`(`app/llms.txt/route.ts`, `dynamic = 'force-static'`)는 빌드 단계가 `SDLC_SITE_URL`(없으면 옛 별칭 `SITE_BASE_URL`)을 읽어 만든다. `/notice` 는 `robots: { index: false }` 다.
> - 운영자·개인정보처리방침 페이지는 앱이 만들지 않는다. S6 가 빌드 산출물에 넣는다.

같은 파일 N절에서:

> - 사용량 합이 0(모든 호실 눈금이 그대로)인 입력은 비율을 낼 수 없어 `incomplete` 로 두었다. 화면 명세에 이 경우 문구가 없어 오류 문구 없이 금액만 숨긴다(빈 칸과 같다).
> - `cycle_return` 은 hypothesis MET-04(「다음 주기 재계산 비율」, GA4 코호트)를 S7 이 이벤트 수로 셀 수 있게 클라이언트가 직접 내는 이벤트다.

ADR 3절 Risks 에서:

> | 승인된 화면에 FAQ 화면·절이 없는데 S6 SEO 정적 검사가 FAQPage JSON-LD 를 요구한다 | JSON-LD 의 질문·답이 보이는 문구와 다르면 검색 엔진이 구조화 데이터를 무시한다 | FAQ 답은 UX-01 의 방식 이름·참고 금액 문장과 같은 사실만 담는다. 보이는 FAQ 절을 둘지는 다음 증분 디자이너가 정한다 |

`SDLC_SITE_URL`·`SITE_BASE_URL` 이 모두 없을 때(로컬 게이트 빌드)는 `https://hosil-utility-split.web.app`(release.json `site` 의 Firebase 기본 주소)을 쓴다. 이 값은 S4a 가 정한 기본값이다.

## 3. ADR-0001 6절 시그니처(이 task 가 채우는 파일)

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`). 6절 전문은 `TASK-0a.md` 2절.

```text
apps/web/lib/split.ts
  export type Utility = 'electric' | 'water'
  export type Method = 'proportional' | 'equal' | 'common_split'
  export const FREE_UNIT_LIMIT = 4
  export const MAX_BILL_TOTAL = 99_999_999
  export const MAX_READING = 9_999_999
  export interface UnitInput { name: string; prev: number | null; curr: number | null }
  export interface SettlementInput {
    month: string                 // 'YYYY-MM'
    utility: Utility
    billTotal: number | null      // 원
    billUsage: number | null      // common_split 에서만 필수
    method: Method
    units: UnitInput[]            // 1..FREE_UNIT_LIMIT
  }
  export interface UnitResult {
    name: string; prev: number; curr: number
    usage: number                 // curr - prev
    ratioPct: number              // usage / usageSum * 100, 소수 첫째 자리 반올림 (22.2)
    commonShare: number           // 이 호실에 더한 공용분(원). common_split 이 아니면 0
    remainder: number             // 원 단위 아래를 버려 이 호실에 더한 원. 받은 호실 하나만 0 보다 클 수 있다
    amount: number                // 최종 부담액(원), 정수
  }
  export interface SplitResult {
    units: UnitResult[]
    usageSum: number
    commonUsage: number | null    // common_split: billUsage - usageSum
    commonAmount: number | null   // common_split: 호실 commonShare 의 합
    commonPerUnit: number | null  // common_split: floor(commonAmount 정확값 / 호실 수)
    total: number                 // = billTotal, units[].amount 의 합과 같다
  }
  export type SplitError =
    | { kind: 'reading_decreased'; unitIndex: number }   // AC-003, UX-01 reading_error
    | { kind: 'usage_sum_exceeds_bill' }                  // AC-003, UX-01 usage_sum_error
    | { kind: 'incomplete' }                              // 빈 칸·사용량 합 0 등. 오류 문구 없이 금액만 숨긴다
  export type SplitOutcome = { ok: true; result: SplitResult } | { ok: false; errors: SplitError[] }
  export function splitBill(input: SettlementInput): SplitOutcome

apps/web/lib/format.ts
  export function formatWon(amount: number): string        // 20000 -> '20,000원' (Intl.NumberFormat('ko-KR'))
  export function formatRatio(ratioPct: number): string    // 22.2 -> '22.2%' (소수 첫째 자리 고정)
  export function formatMonth(month: string): string       // '2026-11' -> '2026년 11월'

apps/web/lib/storage.ts
  export const SETTLEMENT_STORAGE_KEY = 'muus.settlement.v1'   // localStorage, 완결된 정산
  export const DRAFT_STORAGE_KEY = 'muus.draft.v1'             // sessionStorage, 완결 전 입력
  export function saveSettlement(input: SettlementInput): void
  export function loadSettlement(): SettlementInput | null
  export function saveDraft(input: SettlementInput): void
  export function loadDraft(): SettlementInput | null
  export function nextMonthInput(saved: SettlementInput): SettlementInput
    // AC-008: units[i].prev = saved.units[i].curr, units[i].curr = null, month 를 한 달 올린다. 이름·방식·공과금은 그대로
  export function nextMonth(month: string): string          // '2026-12' -> '2027-01'

apps/web/lib/analytics.ts
  export type Consent = 'granted' | 'denied'
  export const CONSENT_STORAGE_KEY = 'muus.consent.v1'
  export type AnalyticsEvent =
    | { name: 'calc_start'; params: { utility: Utility; method: Method } }
    | { name: 'notice_generate'; params: { format: 'sms' | 'pdf'; units: number } }
    | { name: 'unit_limit_hit'; params: Record<string, never> }
    | { name: 'pricing_view'; params: { source: 'dialog' | 'page' } }
    | { name: 'subscribe_intent_click'; params: { plan: 'monthly' | 'yearly' } }
    | { name: 'preregister_submit'; params: { plan: 'monthly' | 'yearly' | 'none' } }
    | { name: 'cycle_return'; params: { days_since_first_notice: number } }
  export function getConsent(): Consent | null
  export function setConsent(consent: Consent): void        // granted 면 그때 gtag 를 싣는다
  export function track(event: AnalyticsEvent): void
    // 동의가 granted 이고 측정 ID 가 있을 때만 window.gtag('event', name, params) 를 부른다. 그 밖에는 아무것도 하지 않는다
    // 관측: 동의 뒤 window.dataLayer 에 ['event', name, params] 항목이 쌓인다. 동의 전·거절 뒤에는 dataLayer 자체가 없다
  export const FIRST_NOTICE_STORAGE_KEY = 'muus.first_notice_at.v1'   // cycle_return 판단용 첫 안내문 시각(ISO)

apps/web/app/page.tsx                 // 라우트 '/' (UX-01). export default function SettlementPage(): JSX.Element
apps/web/components/consent-banner.tsx
  export function ConsentBanner(): JSX.Element | null       // 수락 버튼 data-sdlc-consent="accept", data-ux-key 01.consent_accept
```

이벤트를 보내는 자리(이 task 몫):

> - `calc_start`: 페이지를 연 뒤 처음으로 어느 호실의 이번 달 눈금 칸 값이 사용자 입력으로 바뀐 순간 한 번. 저장된 정산을 불러와 채운 값은 세지 않는다. 그때 `muus.first_notice_at.v1` 이 20일 이상 40일 이하 전이면 `cycle_return` 도 함께 한 번 보낸다(브라우저마다 첫 안내문 뒤 한 번).
> - `unit_limit_hit`·`pricing_view`(source=dialog): 호실 4개에서 「호실 추가」 를 눌러 한도 창이 열린 순간.
> - `subscribe_intent_click`: 한도 창 「월/연 구독 시작」 을 누른 순간. 그다음 `/pricing?plan=<plan>` 으로 간다.

## 4. UX-01 1절 「목적과 진입 경로」

- 원본: Product `epics/multi-unit-utility-splitter/ux/screens/UX-multi-unit-utility-splitter-01.md` (git_blob `c823fca7f4a5d5b521051d0f20029e5a16151cd6`)

> 건물주가 정산 월, 공과금 종류, 고지서 총액(공용분 분리면 고지서 사용량도), 배분 방식, 호실(최대 4개)별 이름과 지난달·이번 달 눈금을 넣고 호실별 금액을 본다. 입력이 바뀔 때마다 금액을 바로 다시 계산한다(계산 버튼이 없다).
> 진입: 사이트 첫 화면(`/`)이다. 검색·커뮤니티 링크로 들어온다. 안내문(UX-02)과 가격 화면(UX-03)에서 돌아오면 입력이 그대로 있다.
>
> - 계산을 마치면(모든 호실 금액이 나오면) 호실 이름·눈금·정산 월·공과금 종류·배분 방식을 브라우저 저장소에만 저장한다(REQ-004). 서버로 보내지 않는다.
> - 저장된 정산이 있으면 머리에 「다음 달 정산 시작」 이 보인다. 누르면 각 호실의 지난달 눈금 칸에 직전 이번 달 눈금을 채우고 이번 달 눈금 칸을 비우며 정산 월을 다음 달로 올린다(AC-008).
> - 원 단위 아래는 버리고, 버려서 생긴 나머지 원은 사용량이 가장 큰 호실(같으면 목록 앞 호실)에 더해 합계를 고지서 총액과 맞춘다(PRD N절 가정). 그 호실 금액 줄에는 따로 표시하지 않고 안내문에만 한 줄로 적는다(UX-02).
> - 비율은 호실 사용량 ÷ 호실 사용량 합을 소수 첫째 자리까지 퍼센트로 적는다. 균등 방식이어도 사용량 비율은 근거로 보인다.
> - 공용분 분리: 공용 사용량 = 고지서 사용량 − 호실 사용량 합, 공용분 금액 = 총액 × 공용 사용량 ÷ 고지서 사용량을 호실 수로 똑같이 나누고, 나머지 금액은 호실 사용량 비율로 나눈다.
> - 첫 방문에 쿠키 동의 띠가 하단에 붙는다. 동의 전에는 GA4 를 부르지 않는다. 수락 버튼에 `data-sdlc-consent="accept"` 를 단다.

같은 파일 4절 「요소와 Key」 의 동작 칸(요소 표 전체는 brief 4.1절):

> | 다음 달 정산 시작 버튼 | uxkey:ux.multi_unit_utility_splitter.01.next_month | 저장된 정산이 있을 때만 보인다. 지난달 칸을 직전 이번 달 눈금으로 채우고 이번 달 칸을 비운다(AC-008) |
> | 정산 월 입력 | uxkey:ux.multi_unit_utility_splitter.01.bill_month | 연·월 입력. 기본값은 오늘이 속한 달 |
> | 공과금 전기 | uxkey:ux.multi_unit_utility_splitter.01.utility_electric | 분할 버튼. 고르면 `aria-pressed=true` |
> | 고지서 총액 입력 | uxkey:ux.multi_unit_utility_splitter.01.bill_total | 숫자 키패드. 천 단위 쉼표로 보인다 |
> | 고지서 사용량 입력 | uxkey:ux.multi_unit_utility_splitter.01.bill_usage | 공용분 분리에서만 필수 |
> | 호실 삭제 | uxkey:ux.multi_unit_utility_splitter.01.unit_remove | 아이콘 버튼. 접근 이름 「<호실 이름> 삭제」 |
> | 호실 결과 줄 | uxkey:ux.multi_unit_utility_splitter.01.result_row | 호실 줄 안. 오류가 있으면 사라진다 |
> | 공용분 문장 | uxkey:ux.multi_unit_utility_splitter.01.common_share | 공용분 분리에서만 보인다 |
> | 호실 추가 | uxkey:ux.multi_unit_utility_splitter.01.unit_add | 호실이 4개면 늘리지 않고 한도 창을 연다(AC-006) |
> | 눈금 오류 문장 | uxkey:ux.multi_unit_utility_splitter.01.reading_error | 그 호실 줄 안, 칸 바로 아래 |
> | 사용량 합 오류 문장 | uxkey:ux.multi_unit_utility_splitter.01.usage_sum_error | 고지서 사용량 칸 아래 |
> | 안내문 만들기 | uxkey:ux.multi_unit_utility_splitter.01.notice_open | 모든 금액이 나왔을 때만 누를 수 있다. UX-02 로 간다 |
> | 동의 거절 | uxkey:ux.multi_unit_utility_splitter.01.consent_reject | 띠를 닫고 GA4 를 끝까지 부르지 않는다 |
> | 동의 수락 | uxkey:ux.multi_unit_utility_splitter.01.consent_accept | `data-sdlc-consent="accept"`. 띠를 닫고 GA4 를 켠다 |
> | 한도 대화 창 | uxkey:ux.multi_unit_utility_splitter.01.limit_dialog | `role=dialog`, 포커스를 안에 가둔다. 열릴 때 GA4 `unit_limit_hit`·`pricing_view` |
> | 월 구독 시작 | uxkey:ux.multi_unit_utility_splitter.01.limit_start_monthly | GA4 `subscribe_intent_click`(plan=monthly) 뒤 UX-03 |
> | 연 구독 시작 | uxkey:ux.multi_unit_utility_splitter.01.limit_start_yearly | GA4 `subscribe_intent_click`(plan=yearly) 뒤 UX-03 |
> | 한도 창 닫기 | uxkey:ux.multi_unit_utility_splitter.01.limit_close | 창을 닫고 「호실 추가」 로 포커스를 돌린다 |

같은 파일 N절: 「화면 폭이 넓으면 내용 열을 최대 480px 로 가운데 둔다(DESIGN.md Layout).」

## 5. analytics-spec 이 task 몫 이벤트와 2절

- 원본: Product `epics/multi-unit-utility-splitter/analytics-spec.md` (git_blob `a60feaf6aa1f745797547c742eb76782a736a7d5`)

> 개인을 알아볼 수 있는 값(호실 이름·눈금·금액·이메일)은 어떤 매개변수에도 넣지 않는다.
>
> ### EVT-multi-unit-utility-splitter-01 계산 시작(첫 이번 달 눈금 입력)
> instruments: MET-multi-unit-utility-splitter-01; event-name: calc_start; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `utility`=electric|water, `method`=proportional|equal|common_split
>
> ### EVT-multi-unit-utility-splitter-03 무료 한도 도달(한도 창 노출)
> instruments: MET-multi-unit-utility-splitter-02; event-name: unit_limit_hit; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: 없음
>
> ### EVT-multi-unit-utility-splitter-04 구독 시작 버튼 클릭(의향)
> instruments: MET-multi-unit-utility-splitter-02; event-name: subscribe_intent_click; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `plan`=monthly|yearly
>
> ### EVT-multi-unit-utility-splitter-05 가격 안내 노출
> instruments: MET-multi-unit-utility-splitter-03; event-name: pricing_view; trigger-path: /pricing; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: `source`=dialog|page
>
> (이 task 는 `source`=dialog 만 보낸다. page 는 TASK-2 몫이다.)
>
> ### EVT-multi-unit-utility-splitter-07 다음 주기 재계산
> instruments: MET-multi-unit-utility-splitter-04; event-name: cycle_return; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `days_since_first_notice`=첫 안내문 생성 뒤 지난 일수(20~40)
>
> ## 2. 동의 전에는 보내지 않는다(쿠키 동의 배너)
>
> GA4 를 쓰므로 UX-01 첫 방문 하단에 쿠키 동의 띠가 붙는다. 동의 전에는 gtag 스크립트를 싣지 않고 어떤 이벤트도 보내지 않는다. 거절하면 끝까지 보내지 않는다.
> 동의 전에 일어난 행동의 이벤트는 쌓아 두었다가 나중에 보내지 않고 버린다. 수락 버튼은 `data-sdlc-consent="accept"` 를 달아 S6 스모크가 찾는다.
> 측정 ID 는 빌드 환경 변수 `NEXT_PUBLIC_GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로 받고 코드에 적지 않는다.

## 6. release.json(검색 노출·운영 빌드 값)

- 원본: Product `epics/multi-unit-utility-splitter/release.json` (git_blob `3466d905198eafb846843cb1fcc85039ddd629d1`)

> `"service_name": "호실 공과금 정산기"`, `"site": "hosil-utility-split"`, `"build": {"command": "npm --prefix apps/web ci && npm --prefix apps/web run build", "output_dir": "apps/web/out", "cwd": "."}`, `"smoke": [{"path": "/", "tc": "TC-multi-unit-utility-splitter-001", "expect_text": "공과금 정산"}]`

S6 의 `seo_static` 은 index title 에 `service_name` 이 있는지 본다(`title_missing_service_name`).
