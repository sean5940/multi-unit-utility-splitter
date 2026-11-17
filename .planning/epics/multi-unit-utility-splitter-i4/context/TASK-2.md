# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 문구·Key 표·DESIGN.md 는 `../brief.md` 4.2·4.5·4.6절 사본을 본다.

## 1. 이 task 가 green 으로 만드는 TC

- 원본: Product `epics/multi-unit-utility-splitter-i4/test-plan.md` (git_blob `fd71b0efcf41bc0b1df61ba3d5315b4a49f09fb4`). 1절 기준 입력(정산 기준 입력)과 4·5절 실행 환경·회귀 보존은 `./TASK-0d.md` 1·4절 사본이다.
- 시험 파일(TASK-0d 가 쓴다): `apps/web/e2e/acceptance/i4-settlement-month.spec.ts`(TC-009), `apps/web/test/acceptance/i4-settlement-month.test.ts`(TC-010).

> ### TC-multi-unit-utility-splitter-i4-009 정산 월이 빈 내보내기는 파일 없이 정산 월 칸 아래 문장을 보이고, 정산 월을 넣고 내보낸 파일은 다시 불러와진다
> verifies: AC-multi-unit-utility-splitter-i4-007; oracle: integration
>
> - 전제·동작·관측: `/` 에 정산 기준 입력을 넣고 `i2.01.bill_month` 를 비운 뒤 `page.on('download')` 를 걸고 `i2.01.file_export` 를 누르면 download 이벤트가 2초 동안 한 번도 없다. `i4.02.month_error` 가 「정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요.」 이고 role 이 alert 이며, `i2.01.bill_month` 가 `aria-invalid="true"` 이고 `i2.01.bill_month`·`i2.01.file_export` 의 `aria-describedby` 가 둘 다 그 문장을 가리키며 포커스가 `i2.01.bill_month` 에 있다. `i2.01.file_export` 는 `disabled` 가 아니고 `i2.01.result_amount` 는 「20,000원」「30,000원」「40,000원」 그대로다. `i2.01.bill_month` 에 2026-11 을 넣으면 `i4.02.month_error` 가 사라지고 `aria-invalid="true"` 가 없다. 다시 `i2.01.file_export` 를 누르면 `page.waitForEvent('download')` 로 받은 파일 이름이 「공과금정산-2026-11.json」 이다. 저장소가 빈 새 컨텍스트의 `/` 에서 그 파일을 `i2.01.file_import` 로 불러오면 `i2.01.bill_month` 값이 2026-11 이고 `i2.01.result_amount` 가 「20,000원」「30,000원」「40,000원」 이다(Playwright). 근거: AC-multi-unit-utility-splitter-i4-007, UX-multi-unit-utility-splitter-i4-02 1절·3절, ADR-0004 6절 관측 방법.
>
> ### TC-multi-unit-utility-splitter-i4-010 isSettlementMonthMissing 이 YYYY-MM 이 아닌 정산 월을 빈 것으로 본다
> verifies: AC-multi-unit-utility-splitter-i4-007; oracle: integration
>
> - 전제·동작·관측: 정산 기준 입력의 `SettlementInput` 으로 `isSettlementMonthMissing` 은 month '2026-11' 이면 false, '' 이면 true, '2026-13'·'2026-1'·'2026-11-01' 이면 true 다(vitest). 근거: AC-multi-unit-utility-splitter-i4-007, ADR-0004 6절 `apps/web/lib/settlement-file.ts`.

## 2. ADR-0004 해당 절

- 원본: Product `decisions/adr/0004-two-month-moveout-calc.md` (git_blob `e8f209b7bb431d9acf06444a49dee14239994a22`)

2절 부연 「정산 월 막힘」:

> - 정산 월 막힘: `SettlementFileBar` 가 내보내기를 누른 순간 `isSettlementMonthMissing(input)` 이면 `downloadSettlement` 를 부르지 않고 `onExportBlocked('month_missing')` 를 부른다. 정산 입력 화면(`app/page.tsx`)이 그 신호로 `02.month_error`(role=alert)를 정산 월·공과금 줄 아래에 보이고 정산 월 칸에 `aria-invalid`, 칸과 버튼에 `aria-describedby`, 정산 월 칸으로 포커스를 옮긴다. 정산 월이 `YYYY-MM` 이 되면 문장을 지운다. 「정산 월이 빈」 의 판정은 `YYYY-MM` 꼴이 아닌 것이다. 정산 월 칸은 빈 값이나 올바른 달만 내므로 화면에서는 빈칸 검사와 같고, 저장된 초안에 꼴이 틀린 달이 남아 있어도 다시 불러올 수 없는 파일은 나가지 않는다. 버튼 비활성 규칙(`isEmptyInput`)과 파일 꼴(ADR-0002)은 그대로다.

6절 해당 줄:

```text
apps/web/lib/settlement-file.ts                      // ADR-0002 위에 더한다
  export function isSettlementMonthMissing(input: SettlementInput): boolean
    // input.month 가 /^\d{4}-(0[1-9]|1[0-2])$/ 가 아니면 true('' 포함)

apps/web/components/settlement-file-bar.tsx          // ADR-0002 위에 선택 칸 둘
  export interface SettlementFileBarProps {
    input: SettlementInput
    onImport: (input: SettlementInput) => void
    onExportBlocked?: (reason: 'month_missing') => void   // 새 선택 칸
    exportDescribedBy?: string                              // 새 선택 칸. i2.01.file_export 의 aria-describedby
  }
  export function SettlementFileBar(props: SettlementFileBarProps): JSX.Element
    // i2.01.file_export 를 누르면 isSettlementMonthMissing(input) 이면 downloadSettlement 를 부르지 않고 onExportBlocked?.('month_missing'),
    // 아니면 2차 그대로 downloadSettlement(input). 비활성 규칙(isEmptyInput)은 그대로

apps/web/app/page.tsx                                // 정산 입력(UX-i4-02 = UX-i2-01)
  // onExportBlocked: 정산 월 막힘 상태를 켜고 i2.01.bill_month 로 포커스. 막힘 상태면 정산 월·공과금 줄 아래 i4.02.month_error(role=alert),
  // i2.01.bill_month 에 aria-invalid=true 와 aria-describedby, SettlementFileBar 에 exportDescribedBy. input.month 가 'YYYY-MM' 이 되면 막힘 상태를 끈다
```

- 지금 코드에서 `SettlementFileBar` 를 그리고 `i2.01.bill_month` 를 다는 곳은 `apps/web/components/settlement/settlement-form.tsx` 다(`app/page.tsx` 는 그 화면을 싣기만 한다). 위 `app/page.tsx` 줄의 동작을 그 파일에 둔다.

## 3. UX-i4-02 1절

- 원본: Product `epics/multi-unit-utility-splitter-i4/ux/screens/UX-multi-unit-utility-splitter-i4-02.md` (git_blob `a7d531eed85b09f141d3cf4c3157db53a1c0b6c1`)

> - **정산 월 빈칸 검사**(AC-i4-007): 입력이 있어 「파일로 내보내기」 를 누를 수 있을 때, 정산 월 칸이 비어 있으면 파일을 만들지 않는다. 대신 정산 월 칸을 오류 테두리(2px, error 색)와 `aria-invalid=true` 로 바꾸고, 정산 월·공과금 줄 바로 아래에 오류 아이콘과 막힘 문장을 `role=alert` 로 보이며, 포커스를 정산 월 칸으로 옮긴다. 막힘 문장은 정산 월 칸과 내보내기 버튼 둘 다에 `aria-describedby` 로 잇는다.
> - 버튼은 정산 월이 비어도 비활성으로 만들지 않는다. 비활성 버튼은 왜 안 되는지 알려 주지 않고, 정산 월 칸이 화면 위쪽에 있어 빈 것을 놓치기 쉽다.
> - 정산 월에 값이 들어오면 그 자리에서 오류 테두리와 문장을 지운다. 다시 누르면 2차 그대로 `공과금정산-<YYYY-MM>.json` 을 내려받게 한다.
> - 계산·저장·불러오기·안내문·하단 바는 바뀌지 않는다. 정산 월이 비어도 호실 금액은 그대로 보인다(정산 월은 계산에 쓰지 않는다).
> - 내보내기는 지표 이벤트 대상이 아니다(2차 그대로).

| 자리 | 문구 |
|---|---|
| 정산 월 막힘 문장 | 정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요. |
