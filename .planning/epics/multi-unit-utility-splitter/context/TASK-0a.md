# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 그대로 옮긴 원문이다. 사본마다 원본 경로와 git blob 을 적었다. brief.md 3절 표의 blob 과 대조해 낡았는지 본다. 테스트 계획 TC 원문은 인수 시험을 쓰는 `TASK-0d.md` 2절에 있다.

## 1. ADR-0001 2절 「Decision」 부연(뼈대에 닿는 줄)

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> **결정**: `apps/web` 에 Next.js App Router + Tailwind + shadcn/ui 앱을 두고 `output: 'export'` 정적 내보내기로 Firebase Hosting 에 올린다. 계산·안내문·저장은 모두 브라우저 안의 순수 함수와 Web Storage 로 끝내고, 사전 등록 이메일만 Firebase JS SDK 로 Firestore `preregistrations` 컬렉션에 쓴다.
>
> - 라우트: `/`(UX-01), `/notice`(UX-02, `noindex`), `/pricing`(UX-03). Hosting 은 `cleanUrls: true` 로 `notice.html`·`pricing.html` 을 확장자 없이 연다.
> - 사전 등록(`lib/preregister.ts`): 형식 검사 → `navigator.onLine` 이 거짓이면 `offline` → Firestore `addDoc` 를 10초 제한으로 부른다. 문서는 `{email, plan, createdAt}` 뿐이다. Firebase 웹 설정은 운영에서 Hosting 예약 주소 `/__/firebase/init.json` 으로 받는다(빌드 환경 변수가 필요 없다). 빌드 변수 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-multi-unit-utility-splitter` 의 에뮬레이터에 붙는다(인수 테스트 전용).
> - Firestore 보안 규칙(`firestore.rules`): `preregistrations` 에 create 만 허용하고 필드가 `email`·`plan`·`createdAt` 셋뿐이며 email 이 254자 이하 문자열이고 형식 정규식에 맞을 때만 받는다. read·update·delete 는 모두 거부한다. 다른 컬렉션은 모두 거부한다.
> - 지표: GA4 측정 ID 는 `release.json` 의 `analytics.measurement_env` 가 가리키는 빌드 환경 변수 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 로 받는다. 코드에 값을 적지 않는다. **쿠키 동의 전에는 gtag 스크립트를 싣지도, 어떤 이벤트도 보내지도 않는다.** 거절하면 끝까지 보내지 않는다. 동의 전에 일어난 행동의 이벤트는 쌓아 두었다가 보내지 않고 버린다. 동의 상태는 `localStorage` 키 `muus.consent.v1` 에 둔다. 동의 띠 수락 버튼에는 `data-sdlc-consent="accept"` 를 단다. 이벤트 명세의 정본은 `epics/multi-unit-utility-splitter/analytics-spec.md` 다.

TASK-0a 의 `firestore.rules` 는 스텁(모두 거부)이다. 위 규칙은 TASK-2 가 채운다. 이 파일을 묶는 `firebase.json` 은 TASK-0c(인프라)가 둔다.

## 2. ADR-0001 6절 「공개 API 시그니처」

- 원본: Product `decisions/adr/0001-static-nextjs-firebase.md` (git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

경로는 Source 저장소 기준이다. 웹 앱 루트는 `apps/web/` 이다. 화면 요소는 `ux/keys.md` 의 Key 를 `data-ux-key` 속성(접두 `uxkey:` 를 뗀 값)으로 단다. 되풀이 요소(`unit_row`·`unit_name`·`unit_prev`·`unit_curr`·`unit_remove`·`result_row`·`result_ratio`·`result_amount`·`reading_error`·`notice_card`·`notice_copy`·`notice_copied`·`notice_copy_error`)는 같은 Key 를 여러 번 달고 목록 순서로 찾는다. 테스트는 `[data-ux-key="<Key>"]` 선택자나 아래 `uxKeys` 상수로 요소를 찾는다.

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

apps/web/lib/notice.ts
  export function buildNoticeText(input: SettlementInput, result: SplitResult, unitIndex: number): string
    // UX-02 1절 「안내문 본문 틀」 의 줄을 '\n' 으로 잇는다. 문자 복사와 PDF 한 쪽이 같은 값을 쓴다
  export const REFERENCE_NOTE = '사설 계량기 눈금으로 나눈 참고 금액입니다.'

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

apps/web/lib/clipboard.ts
  export function copyText(text: string): Promise<boolean>  // 거절되면 false (UX-02 error)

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

apps/web/lib/preregister.ts
  export type PreregisterResult =
    | { ok: true }
    | { ok: false; reason: 'invalid_email' | 'offline' | 'server' }
  export function isValidEmail(email: string): boolean
    // '@' 앞뒤가 비지 않고 '@' 뒤 도메인에 점이 있다. 'owner@example' 은 false (AC-007)
  export function submitPreregistration(email: string, plan: 'monthly' | 'yearly' | null): Promise<PreregisterResult>

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // ux/keys.md 의 Key 마다 한 항목. 이름은 계약 5절 식별자 규칙(예: 'ux.multi_unit_utility_splitter.01.next_month' -> multiUnitUtilitySplitter01NextMonth), 값은 접두를 뗀 Key

apps/web/app/page.tsx                 // 라우트 '/' (UX-01). export default function SettlementPage(): JSX.Element
apps/web/app/notice/page.tsx          // 라우트 '/notice' (UX-02). export default function NoticePage(): JSX.Element
apps/web/app/pricing/page.tsx         // 라우트 '/pricing?plan=monthly|yearly' (UX-03). export default function PricingPage(): JSX.Element
apps/web/components/consent-banner.tsx
  export function ConsentBanner(): JSX.Element | null       // 수락 버튼 data-sdlc-consent="accept", data-ux-key 01.consent_accept

firestore.rules                        // preregistrations: create 만, 필드 email·plan·createdAt
Firestore 문서 preregistrations/{auto}: { email: string, plan: 'monthly' | 'yearly' | null, createdAt: Timestamp(serverTimestamp) }
```

이벤트를 보내는 자리(화면 동작과 이벤트의 대응):

- `calc_start`: 페이지를 연 뒤 처음으로 어느 호실의 이번 달 눈금 칸 값이 사용자 입력으로 바뀐 순간 한 번. 저장된 정산을 불러와 채운 값은 세지 않는다. 그때 `muus.first_notice_at.v1` 이 20일 이상 40일 이하 전이면 `cycle_return` 도 함께 한 번 보낸다(브라우저마다 첫 안내문 뒤 한 번).
- `notice_generate`: 문자 복사가 성공한 순간(format=sms) 또는 「PDF 인쇄」 를 눌러 `window.print()` 를 부르기 직전(format=pdf). 처음이면 `muus.first_notice_at.v1` 에 시각을 쓴다.
- `unit_limit_hit`·`pricing_view`(source=dialog): 호실 4개에서 「호실 추가」 를 눌러 한도 창이 열린 순간.
- `subscribe_intent_click`: 한도 창 「월/연 구독 시작」 을 누른 순간. 그다음 `/pricing?plan=<plan>` 으로 간다.
- `pricing_view`(source=page): `/pricing` 이 화면에 들어온 순간.
- `preregister_submit`: `submitPreregistration` 이 `{ ok: true }` 를 돌려준 순간. 이메일 값은 싣지 않는다.

응답 타입 변경: 이번 에픽이 새로 만드는 타입뿐이라 기존 인수 테스트에 닿는 필수 칸 추가가 없다. `UnitResult`·`SplitResult` 는 뒤에 칸이 늘 수 있으므로 인수 테스트는 통째 비교(`toEqual`) 대신 필요한 칸만 본다(`toMatchObject`)고 정한다.

스텁 규칙(S4a 결정): 위 함수는 타입 기본값을 돌려준다(예: `splitBill` → `{ ok: false, errors: [] }`, `formatWon` → `''`, `loadSettlement` → `null`, `copyText` → `Promise.resolve(false)`, `submitPreregistration` → `Promise.resolve({ ok: false, reason: 'server' })`, `isValidEmail` → `false`, `track`·`setConsent`·`save*` → 아무것도 하지 않음). 상수와 `uxKeys` 는 실제 값이다.

## 3. ADR-0001 7절 CIC-0002 와 N절 로컬 게이트

- 원본: 같은 파일(git_blob `07d23f84629f8f3d7d42a269b407f0a0248df834`)

> - job: .github/workflows/ci.yml#cic-0002-unit
> - 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json`
> - 필수: 예. 인수 시험(`apps/web/test/acceptance/**`, `apps/web/e2e/**`)은 경로로 뺀다(Flutter 의 `--exclude-tags acceptance` 와 같은 역할)

> - 구현 워커에게 넘길 등록부 함정(task Notes `stack_references:` 에 적을 문서): `~/.ai-config/references/infra/firebase-gcp.md`. Source 루트 `.tool-versions` 에 `java zulu-21.54.109`(firebase-tools 15 는 Java 21 이상), `.gitignore` 에 `firestore-debug.log`.

`build:acceptance` 스크립트(S4a 결정): 로컬 task V 와 tc_runners 는 환경값 접두 대신 `npm run build:acceptance` 를 부른다. 이 스크립트가 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 과 `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 을 안에 담고 `next build` 를 돈다(CIC-0004 의 빌드 단계와 같은 산출물).
