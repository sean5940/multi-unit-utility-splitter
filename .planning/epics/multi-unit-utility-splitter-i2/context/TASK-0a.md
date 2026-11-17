# TASK-0a 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다.

## 1. 스텁 규칙

새 export 의 본문은 아래 기본값만 돌려준다. 상수는 ADR 값 그대로다.

| export | 스텁 본문 |
|---|---|
| `serializeSettlement(input, now?)` | `""` |
| `parseSettlementFile(text)` | `{ ok: false, reason: 'not_json' }` |
| `settlementFileName(input)` | `""` |
| `isEmptyInput(input)` | `false` |
| `downloadSettlement(input)` | 아무것도 하지 않는다 |
| `readSettlementFile(file)` | `Promise.resolve({ ok: false, reason: 'not_json' })` |
| `SettlementFileBar(props)` | 빈 fragment(`<></>`) |
| `NoticeCard(props)` | 빈 fragment(`<></>`) |
| `printNotices(unitCount)` | 아무것도 하지 않는다 |
| `parsePlan(value)` | `null` |
| `pricingHref(plan)` | `"/pricing"` |
| `PricingView({ plan })` | 지금 본문 그대로(마운트 때 `pricing_view`(source=page) 한 번, `null` 반환). `plan` 은 아직 쓰지 않는다 |
| `submitPreregistration(email, plan)` | 지금 스텁 그대로(`{ ok: false, reason: 'server' }`) |

`buildNoticeText`·`copyText`·`isValidEmail` 은 이 task 에서 열지 않는다(지금 스텁 그대로 두고 TASK-2 가 채운다).

## 2. ADR-0002 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0002-settlement-file-json.md` (git_blob `16e57263fda73575b02850c04d540c2c91101908`)

> 경로는 Source 저장소 기준이고 웹 앱 루트는 `apps/web/` 이다. ADR-0001 6절의 심볼은 아래에 다시 적은 것 말고는 그대로다(`splitBill`·`SettlementInput`·`SplitResult`·`formatWon`·`formatRatio`·`formatMonth`·`saveSettlement`·`loadSettlement`·`saveDraft`·`loadDraft`·`nextMonthInput`·`AnalyticsEvent`·`track`·`setConsent`·`isValidEmail`·`ConsentBanner`·라우트 셋). 화면 요소는 이번 에픽 `ux/keys.md` 의 Key 를 `data-ux-key`(접두 `uxkey:` 를 뗀 값)로 단다. 되풀이 요소(`01.unit_row`·`01.unit_name`·`01.unit_prev`·`01.unit_curr`·`01.unit_remove`·`01.result_row`·`01.result_ratio`·`01.result_amount`·`01.reading_error`·`02.notice_card`·`02.notice_copy`·`02.notice_copied`·`02.notice_copy_error`·`02.copy_fallback`)는 같은 Key 를 여러 번 달고 목록 순서로 찾는다.

```text
apps/web/lib/settlement-file.ts                      // 새로
  export const SETTLEMENT_FILE_FORMAT = 'hosil-utility-split/settlement'
  export const SETTLEMENT_FILE_VERSION = 1
  export const MAX_SETTLEMENT_FILE_BYTES = 65_536
  export const MAX_UNIT_NAME_LENGTH = 40
  export interface SettlementFile {
    format: typeof SETTLEMENT_FILE_FORMAT
    version: typeof SETTLEMENT_FILE_VERSION
    exportedAt: string            // ISO 8601. 읽을 때는 보지 않는다
    settlement: SettlementInput   // ADR-0001 lib/split.ts
  }
  export type SettlementFileError = 'too_large' | 'not_json' | 'wrong_format' | 'invalid_settlement'
  export type ParseSettlementResult =
    | { ok: true; input: SettlementInput }
    | { ok: false; reason: SettlementFileError }
  export function serializeSettlement(input: SettlementInput, now?: Date): string
    // JSON.stringify(SettlementFile, null, 2). parseSettlementFile(serializeSettlement(x)) 은 { ok: true, input: x } 와 같은 입력을 돌려준다
  export function parseSettlementFile(text: string): ParseSettlementResult
    // 2절 검사 규칙. 모르는 칸은 버린다. 돌려주는 input 은 SettlementInput 칸만 가진다
  export function settlementFileName(input: SettlementInput): string
    // '2026-11' -> '공과금정산-2026-11.json', 꼴이 아니면 '공과금정산.json'
  export function isEmptyInput(input: SettlementInput): boolean
    // billTotal·billUsage 가 null 이고 모든 호실의 name 이 빈 문자열이며 prev·curr 가 null 이면 true
  export function downloadSettlement(input: SettlementInput): void
    // Blob('application/json') + <a download=settlementFileName(input)> 를 눌러 내려받게 한다
  export function readSettlementFile(file: File): Promise<ParseSettlementResult>
    // file.size > MAX_SETTLEMENT_FILE_BYTES 면 too_large, 아니면 file.text() 를 parseSettlementFile 에 넘긴다

apps/web/components/settlement-file-bar.tsx         // 새로. UX-i2-01 머리 아래 보조 버튼 줄
  export interface SettlementFileBarProps {
    input: SettlementInput
    onImport: (input: SettlementInput) => void       // 검사를 통과한 파일만 부른다
  }
  export function SettlementFileBar(props: SettlementFileBarProps): JSX.Element
    // 01.file_export(isEmptyInput 이면 disabled), 01.file_import(숨긴 input[type=file] 을 연다),
    // 01.import_done(role=status, 5초 뒤 사라진다), 01.import_error(role=alert, 실패 이유와 상관없이 같은 문구)

apps/web/app/page.tsx                                // UX-01 → UX-i2-01
  // onImport: 입력 상태를 바꾸고 saveDraft(input), splitBill(input).ok 면 saveSettlement(input). calc_start·cycle_return 은 보내지 않는다
  // 하단 합계 금액 노드(01.total_amount)는 금액 글자만 담는다('90,000원' 또는 '계산 전'). 「합계」 라벨은 다른 노드다

apps/web/lib/notice.ts
  export function buildNoticeText(input: SettlementInput, result: SplitResult, unitIndex: number): string
    // 시그니처 그대로. 내용이 UX-i2-02 1절 본문 틀로 바뀐다. 줄을 '\n' 으로 잇는다. 첫 두 줄은
    // '<호실 이름> <전기|수도> 요금 안내', '정산 월 <YYYY-MM>'. 비율 줄은 '배분 비율 <formatRatio>(호실 사용량 합 <usageSum> 기준)'.
    // 눈금·사용량·usageSum 은 쉼표 없이, 금액은 formatWon 으로 적는다
  export const REFERENCE_NOTE = '사설 계량기 눈금으로 나눈 참고 금액입니다.'

apps/web/lib/clipboard.ts
  export function copyText(text: string): Promise<boolean>
    // navigator.clipboard.writeText 만 쓴다. API 가 없거나 거절(reject)되면 false. execCommand 로 다시 시도하지 않는다

apps/web/components/notice-card.tsx                 // UX-i2-02 카드
  export interface NoticeCardProps { text: string; unitCount: number }
  export function NoticeCard(props: NoticeCardProps): JSX.Element
    // 02.notice_card 안에 본문, 02.notice_copy. 성공: 02.notice_copied(role=status, 3초) + track notice_generate{format:'sms', units:unitCount}.
    // 실패: 02.notice_copy_error(role=alert) + 02.copy_fallback(textarea readonly, value=text, 포커스와 전체 선택). 이벤트 없음

apps/web/lib/print.ts                                // 새로
  export function printNotices(unitCount: number): void
    // track({name:'notice_generate', params:{format:'pdf', units:unitCount}}) 다음 window.print(). 02.notice_print 가 부른다

apps/web/lib/plan.ts                                 // 새로
  export type Plan = 'monthly' | 'yearly'
  export function parsePlan(value: string | null): Plan | null   // 'monthly'|'yearly' 말고는 null
  export function pricingHref(plan: Plan): string                // '/pricing?plan=monthly'

apps/web/components/pricing-view.tsx                 // UX-i2-03
  export function PricingView(props: { plan: Plan | null }): JSX.Element
    // plan 이 있으면 그 가격 줄 안에 03.plan_selected('고른 요금제') 하나와 aria-current="true". 마운트 때 pricing_view{source:'page'} 한 번
apps/web/app/pricing/page.tsx
  export default function PricingPage(): JSX.Element  // Suspense 안에서 useSearchParams().get('plan') 을 parsePlan 으로 읽어 PricingView 에 넘긴다

apps/web/lib/preregister.ts
  export const PREREGISTER_TIMEOUT_MS = 10_000
  export type PreregisterResult =
    | { ok: true }
    | { ok: false; reason: 'invalid_email' | 'offline' | 'server' }   // ADR-0001 그대로. 화면은 offline·server 를 03.prereg_save_error 한 문구로 보인다
  export function isValidEmail(email: string): boolean                 // 'abc@' 는 false
  export function submitPreregistration(email: string, plan: Plan | null): Promise<PreregisterResult>
    // 형식 검사 → navigator.onLine === false 면 offline → import('@firebase/app')·import('@firebase/firestore')
    // (실패하면 server) → addDoc(preregistrations, {email, plan, createdAt: serverTimestamp()}) 를 PREREGISTER_TIMEOUT_MS 제한(넘으면 server)
    // 성공하면 { ok: true } 다음 화면이 track preregister_submit{plan: plan ?? 'none'}

apps/web/lib/ux-keys.ts
  export const uxKeys: { readonly [id: string]: string }
    // 이번 에픽 ux/keys.md 의 Key 마다 한 항목. 이름은 계약 5절 식별자 규칙
    // (예: 'ux.multi_unit_utility_splitter_i2.01.file_export' -> multiUnitUtilitySplitterI201FileExport), 값은 접두를 뗀 Key.
    // 1차 이름(multiUnitUtilitySplitter01…)은 남기지 않는다

firestore.rules                                      // ADR-0001 그대로
Firestore 문서 preregistrations/{auto}: { email: string, plan: 'monthly' | 'yearly' | null, createdAt: Timestamp(serverTimestamp) }
```

> 응답 타입 변경: 기존 타입에 필수 칸을 더하지 않는다. `buildNoticeText` 는 반환 문자열 내용만 바뀌어 1차 안내문 시험의 기대 문자열을 고친다(2절 마지막 줄). 새 타입(`ParseSettlementResult` 등)은 인수 시험이 통째 비교(`toEqual`)해도 되고, `SplitResult` 류는 ADR-0001 대로 `toMatchObject` 로 본다.

`PREREGISTER_TIMEOUT_MS` 가 지금 `lib/preregister.ts` 에 없으면 이 task 가 값 `10_000` 으로 더한다(상수라 스텁 규칙의 예외).

## 3. 1차 이름을 남기는 까닭(ADR 「1차 이름은 남기지 않는다」 와의 관계)

ADR 의 끝 상태는 1차 이름이 없는 것이다. 지금 1차 인수 시험(`apps/web/e2e/support/app.ts` 의 `K` 등)과 1차 화면 코드가 1차 이름을 import 한다. 시험은 QA 소유라 이 task 가 고칠 수 없고 `tsc --noEmit` 는 게이트다. 그래서 순서를 셋으로 나눴다.

1. TASK-0a(이 task): 이번 이름 53개를 더하고 1차 이름은 둔다.
2. TASK-0d(QA): 1차·이번 인수 시험을 모두 이번 이름으로 옮긴다.
3. TASK-1·2: 화면 코드를 이번 이름으로 옮기고 TASK-2 가 1차 이름 46개를 지운다(끝 상태가 ADR 과 같다).

## 4. Key 목록

- 원본: Product `epics/multi-unit-utility-splitter-i2/ux/keys.md` (git_blob `a9616142a619721cdc9c62c8b566081d03e32773`). Key 표는 `../brief.md` 4.1·4.2·4.3절에 그대로 있다(01 35개·02 8개·03 10개, 합 53).
- 1차에 없던 새 Key 여덟: `01.file_export`·`01.file_import`·`01.import_done`·`01.import_error`·`01.total_amount`·`02.copy_fallback`·`03.plan_selected`·`03.prereg_save_error`. 1차의 `03.prereg_offline` 은 이번 목록에 없다.
