<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-2
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/tasks/TASK-2.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 정산 입력 화면 정산 월 빈 내보내기 막기(UX-i4-02)

## 판정 요약

- 만드는 것: 정산 월이 `YYYY-MM` 이 아닌 채 「파일로 내보내기」 를 누르면 파일 없이 막는다. `isSettlementMonthMissing` 을 채우고, `SettlementFileBar` 에 선택 prop 둘(`onExportBlocked`·`exportDescribedBy`)을 더하고, `SettlementForm` 이 막힘 상태를 켜서 정산 월 칸 오류 테두리·`aria-invalid`·`aria-describedby`·칸 아래 문장(`i4.02.month_error`, role=alert)·포커스 이동을 한다. 정산 월이 올바른 달이 되면 그 자리에서 지운다. 파일 5개를 batch 하나·커밋 하나로 간다.
- 지금 판정할 것:
  1. 문장 자리: brief 4.2절 error 상태 원문은 「정산 월·공과금 줄 아래」, UXDR-0004 부연(4.5절)과 TC-i4-009 제목은 「정산 월 칸 아래」 다. 지금 코드는 정산 월 칸과 공과금 선택이 세로로 따로 쌓여 있어 두 말이 다른 자리를 가리킨다. 워커 세션이 이 판정을 고쳤다. 문장은 공과금 선택 바로 아래(정산 월 칸·공과금 선택 묶음 다음, 고지서 총액 칸 위)에 둔다. ADR-0004 2절·6절과 task 2절·brief 4.2절이 모두 「정산 월·공과금 줄 아래」 라고 적었고 4.5절·TC 제목의 「정산 월 칸 아래」 도 이 자리를 벗어나지 않는다. ADR 과 다르게 가면 불일치가 문서에 남으니 ADR 원문을 따른다. 정산 월 칸과 문장은 `aria-describedby` 로 잇는다. 시험은 자리를 보지 않는다(id·role·문구·포커스만 본다).
  2. 문장 요소 모양: TC-i4-009 가 `i4.02.month_error` 한 요소에서 `id`·`role=alert`·본문을 읽는다. 기존 `FieldError`(`unit-row.tsx`)는 `id` 가 `<p>`, Key 가 `<span>` 이고 role 이 없어 그대로 못 쓴다. `FieldError` 는 호출자가 셋이라 고치지 않고 `settlement-form.tsx` 안에서 한 요소(`<p id role="alert" data-ux-key>`)에 셋을 단다. 아이콘·글자 크기·색은 `FieldError`·불러오기 오류 문장(`text-label text-error` + 20px 원 안 느낌표)과 같다.
  3. ADR-0004 6절은 이 동작을 `app/page.tsx` 에 두라 했지만 실제 자리는 `components/settlement/settlement-form.tsx` 다(task 2절이 이미 정정). 그대로 따른다.
- 남은 위험: 저장된 초안에 꼴이 틀린 정산 월이 남아 있으면 칸이 비어 보이지 않는데도 막힘 문장이 뜬다(ADR-0004 2절이 받아들인 동작). 모바일 브라우저에서 정산 월 칸으로 포커스를 옮길 때 달 선택기가 열릴 수 있으나 UX 명세가 포커스 이동을 요구한다. `verify_gate_mapping.py` 는 이 세션이 셸을 쓸 수 없어 돌리지 못했다. 5절 끝 표기를 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 판정 기준은 `MONTH_PATTERN`(`/^\d{4}-(0[1-9]|1[0-2])$/`)이고 `settlement-file.ts` 에 이미 있다(`settlementFileName`·`toSettlement` 가 쓴다). `isSettlementMonthMissing` 은 `!MONTH_PATTERN.test(input.month)` 한 줄이다. 정규식에 `g` 플래그가 없어 `test` 를 거듭 불러도 `lastIndex` 가 남지 않는다.
- A2: 현재 `isSettlementMonthMissing` 은 `false` 를 돌려주는 스텁으로 이미 export 되어 있다(TASK-0m 이 인수 시험 import 가 깨지지 않게 둔 것). 이 task 는 본문만 채운다. 시그니처·export 이름은 바꾸지 않는다.
- A3: 막힘 상태는 `SettlementForm` 의 `useState<boolean>` 하나다. 켜는 곳은 `onExportBlocked` 하나, 끄는 곳은 셋이다. 정산 월 칸 `onChange` 가 올바른 달을 받을 때, 파일 불러오기(`importSettlement`), 「다음 달 정산 시작」(`startNextMonth`). 뒤 둘은 입력 전체를 바꾸고 정산 월은 항상 올바른 달이라 무조건 끈다. 파생값으로 감추지 않고 상태를 직접 끄는 이유: 올바른 달을 넣었다가 다시 비웠을 때 문장이 다시 나타나면 「누른 순간에만 막는다」 는 UXDR-0004 뜻과 어긋난다.
- A4: 포커스는 막힘을 알리는 핸들러 안에서 `monthRef.current?.focus()` 로 곧바로 옮긴다. 정산 월 칸은 처음부터 DOM 에 있어 상태 갱신을 기다릴 필요가 없다. 버튼 클릭이 먼저 버튼에 포커스를 주고 핸들러가 그 뒤에 칸으로 옮기므로 최종 포커스는 칸이다.
- A5: 새 화면·뷰를 띄우지 않는다(기존 입력 화면 안 요소 하나). 컨테이너 대안(모달·토스트·바텀시트)은 UXDR-0004 가 「버튼을 살려 둔 채 칸 옆에서 막는다」 로 이미 배제했다. 모달은 포커스를 칸이 아니라 창으로 가져가고 토스트는 `aria-describedby` 로 칸과 못 잇는다.
- A6: 내보내기는 지표 이벤트 대상이 아니다(2차 그대로). `track` 을 부르지 않는다.
- A7: 프로젝트 DESIGN.md 는 따로 파일이 없고 `.planning/epics/multi-unit-utility-splitter-i4/brief.md` 의 「4.6 프로젝트 DESIGN.md」 절(승인 blob `dff4ead0ea04306f167a98bdfa77182c1144d2c4`)이 사본이다. 화면 batch brief 에 `design_md` 로 그 경로를 넘긴다. 이 task 가 쓰는 규칙은 두 줄이다. 오류 색 `error`(라이트 #B42318·다크 #FF8A7A), 「오류는 색만으로 알리지 않는다. 입력 칸 테두리를 2px 로 두껍게 하고 칸 아래에 원인과 고치는 법 문장을 둔다」. 테두리는 기존 `errorBorderClass`(`border-2 border-error`)를 그대로 쓴다.

UX 요지 대조(brief 4.2·4.5절):

| 항목 | brief 원문 | 이 계획 |
|---|---|---|
| 버튼 | 정산 월이 비어도 비활성으로 만들지 않는다 | `disabled` 는 `isEmptyInput(input)` 그대로 |
| 칸 | 오류 테두리 2px·`aria-invalid=true` | `errorBorderClass`·`aria-invalid` |
| 문장 | 아이콘 + 막힘 문장, `role=alert`, 정산 월 칸·버튼 둘 다 `aria-describedby` | 같음(요소 모양은 판정 요약 2) |
| 포커스 | 정산 월 칸 | 같음 |
| 해제 | 값이 들어오면 그 자리에서 테두리·문장을 지운다 | 같음(A3) |
| 자리 | 「정산 월·공과금 줄 아래」(4.2) / 「정산 월 칸 아래」(4.5) | 공과금 선택 바로 아래, 고지서 총액 칸 위(판정 요약 1) |
| 문구 | 정산 월이 비어 있어 파일로 내보내지 않았습니다. 정산 월을 넣고 다시 눌러 주세요. | 같은 글자. 시험이 `MONTH_ERROR_TEXT` 로 맞춘다 |
| Key | `uxkey:ux.multi_unit_utility_splitter_i4.02.month_error` | `uxKeys.multiUnitUtilitySplitterI402MonthError`(`apps/web/lib/ux-keys.ts:214` 에 이미 있다. 새 Key 없음) |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/settlement-file.ts` | 수정 | `isSettlementMonthMissing` 본문을 `!MONTH_PATTERN.test(input.month)` 로 채우고 스텁 주석을 지운다 | trace, read |
| `apps/web/lib/settlement-file.test.ts` | 수정 | 경계값 시험 추가(「빈 입력 판정」 뒤에 `describe` 하나) | read |
| `apps/web/components/settlement-file-bar.tsx` | 수정 | props 에 `onExportBlocked?`·`exportDescribedBy?` 추가, 내보내기 클릭 핸들러가 막힘이면 `downloadSettlement` 를 부르지 않고 신호만 보낸다. 내보내기 버튼에 `aria-describedby` 를 단다 | trace, read |
| `apps/web/components/settlement-file-bar.test.ts` | 수정 | 막힘·정상 클릭과 `aria-describedby` 시험 추가 | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | 막힘 상태·정산 월 칸 ref·문장·테두리·`aria-*`, `SettlementFileBar` 에 prop 두 개를 넘긴다 | trace, read |

실재 확인: 위 다섯을 모두 Read 했다. `SettlementFileBar` 를 쓰는 곳은 Grep 으로 `settlement-form.tsx` 하나뿐임을 확인했다(`apps/web` 안 ts·tsx 전체에서 다섯 파일만 걸렸고, 나머지는 시험 두 개와 `settlement-file.ts`·`settlement-file-bar.tsx` 자신이다).

읽기만 하는 파일(QA 소유, 고치지 않는다): `apps/web/e2e/acceptance/i4-settlement-month.spec.ts`(TC-009), `apps/web/test/acceptance/i4-settlement-month.test.ts`(TC-010), `apps/web/test/acceptance/support/i4-base.ts`(`MONTH_ERROR_TEXT`), `apps/web/e2e/support/app.ts`(`K4.monthError`·`describedByIds`·`fillVisible`).

**손대지 말 것**: 퇴실 페이지와 `lib/moveout*.ts`·`components/moveout-*`·`components/pricing-view.tsx`(TASK-1). `isEmptyInput` 과 버튼 비활성 규칙. `serializeSettlement`·`parseSettlementFile`·`settlementFileName` 과 정산 파일 꼴(ADR-0002). `unit-row.tsx` 의 `FieldError`(호출자 셋, 고치지 않고 `errorBorderClass` 만 import 한다). 계산·저장·안내문·하단 바·「다음 달 정산 시작」 동작·퇴실 링크(`i3.02.moveout_link`). 지표 이벤트(`calc_start`·`moveout_main_calc_start`). `apps/web/lib/ux-keys.ts`(Key 가 이미 있다). 인수 시험·시험 설정.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 정산 월 빈 내보내기 막기 | `apps/web/lib/settlement-file.ts`, `apps/web/lib/settlement-file.test.ts`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/settlement-file-bar.test.ts`, `apps/web/components/settlement/settlement-form.tsx` | 새 시험 파일 없이 기존 시험 두 개에 경우를 더한다(포함 파일에 이미 있다). `gate_verify.sh --only` 를 시험 파일마다 한 번(4·5절), 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` |

커밋은 하나다(`feat:`). 책임은 「정산 월 빈 내보내기 막기」 하나이고 바뀌는 코드는 약 70줄, 시험 약 70줄이라 200줄·파일 5개 기준 안이다. lib+bar 와 form 으로 나누지 않는 이유: 앞 커밋만 있으면 정산 월이 빈 채 누른 내보내기가 아무 소리 없이 아무 일도 하지 않는 반쪽 상태(신호를 받는 화면이 없다)가 한 커밋 동안 머문다. 위젯 신설과 화면 배치를 나누지 않는다는 규칙(`skills/commit/SKILL.md` 「UI 커밋 단위」)과도 맞다.

batch 안 작업 순서(워커용):

1. `settlement-file.ts`: `export function isSettlementMonthMissing(input: SettlementInput): boolean { return !MONTH_PATTERN.test(input.month); }` 로 바꾸고 스텁 주석을 「input.month 가 YYYY-MM 이 아니면 true('' 포함)」 로 정리한다. 시험을 먼저 쓰고 red 를 본 뒤 채운다.
2. `settlement-file-bar.tsx`: `SettlementFileBarProps` 에 `onExportBlocked?: (reason: "month_missing") => void` 와 `exportDescribedBy?: string` 을 더한다. 내보내기 버튼에 `aria-describedby={exportDescribedBy}` 를 달고 `onClick` 을 아래로 바꾼다. `disabled={isEmptyInput(input)}`·`className`·Key 는 그대로다. import 에 `isSettlementMonthMissing` 을 더한다.

   ```tsx
   onClick={() => {
     if (isSettlementMonthMissing(input)) {
       onExportBlocked?.("month_missing");
       return;
     }
     downloadSettlement(input);
   }}
   ```

3. `settlement-form.tsx`:
   - import 에 `isSettlementMonthMissing` 을 더한다(`../../lib/settlement-file`).
   - `const monthRef = useRef<HTMLInputElement>(null);`, `const [monthBlocked, setMonthBlocked] = useState(false);`, `const monthErrorId = `${id}-month-error`;`.
   - `function blockExport() { setMonthBlocked(true); monthRef.current?.focus(); }` (`onExportBlocked` 로 넘긴다).
   - `function changeMonth(month: string) { update({ month }); if (!isSettlementMonthMissing({ ...currentInput, month })) setMonthBlocked(false); }`
   - `startNextMonth`·`importSettlement` 안에서 `setMonthBlocked(false)`.
   - `<SettlementFileBar input={currentInput} onImport={importSettlement} onExportBlocked={blockExport} exportDescribedBy={monthBlocked ? monthErrorId : undefined} />`.
   - 정산 월 `<input>`: `ref={monthRef}`, `aria-invalid={monthBlocked || undefined}`, `aria-describedby={monthBlocked ? monthErrorId : undefined}`, `onChange={(event) => changeMonth(event.target.value)}`, `className={`${fieldBaseClass} ${monthBlocked ? errorBorderClass : fieldBorderClass}`}`. `type="month"`·Key `i2.01.bill_month`·`id`·`value` 는 그대로다.
   - 같은 칸 묶음(`<div className="flex flex-col gap-1">`) 안, 입력 바로 뒤에 `monthBlocked &&` 로 문장을 둔다.

   ```tsx
   <p
     id={monthErrorId}
     role="alert"
     data-ux-key={uxKeys.multiUnitUtilitySplitterI402MonthError}
     className="flex gap-1.5 text-label text-error"
   >
     <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-px size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
       <circle cx="10" cy="10" r="7.25" />
       <path d="M10 6.25v4.5M10 13.75v.01" />
     </svg>
     {MONTH_ERROR}
   </p>
   ```

   `MONTH_ERROR` 는 파일 위쪽 `USAGE_SUM_ERROR` 옆에 상수로 두고 글자는 위 표의 문구와 한 글자도 다르지 않게 한다. 문장을 span 으로 한 번 더 싸지 않는다(`toHaveText` 는 `<p>` 의 글자만 읽고 svg 는 `aria-hidden` 이라 글자가 없다).

## 4. 검증 매핑

task 4절 V1~V7 전부를 batch 1 에 연결한다. 시험이 이미 있는 V1·V2 는 QA 가 쓴 인수 시험이 red 에서 green 으로 바뀌는 것을 본다(TASK-0d 판 기준 red 였다). 새 시험은 V3 의 두 파일에 더한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4 --only apps/web/e2e/acceptance/i4-settlement-month.spec.ts`. TC-i4-009: 정산 월을 비우고 내보내기를 눌러 2초 동안 download 0, `i4.02.month_error` 문구·role=alert, `aria-invalid`, `aria-describedby` 둘, 포커스, 버튼 활성, 금액 그대로. 2026-11 을 넣으면 문장·`aria-invalid` 가 사라지고 다시 눌러 `공과금정산-2026-11.json` 을 받으며 빈 새 컨텍스트에서 불러온다 | V1 (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i4-009 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-settlement-month.spec.ts"`. |
| V2 | 1 | integration | `... --only apps/web/test/acceptance/i4-settlement-month.test.ts`. TC-i4-010: '2026-11' false, '' · '2026-13' · '2026-1' · '2026-11-01' true | V2 (integration, vitest): 같은 검증에서 TC-i4-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i4-settlement-month.test.ts"`. |
| V3 | 1 | unit | `apps/web/lib/settlement-file.test.ts` 에 `describe("정산 월 빈 판정")` 를 더한다. 올바른 달 `2026-01`·`2026-12`·`2026-11` 은 false, `''`·`2026-00`·`2026-13`·`2026-1`·`2026-11-01`·`12026-11`·`2026-11 `(끝 공백)은 true. 경계값 케이스라 한 `test` 에 묶지 않고 「올바른 달」·「빈 값과 꼴 틀린 값」 둘로 나눈다 | V3 (unit): `cd apps/web && npx vitest run lib/settlement-file.test.ts components/settlement-file-bar.test.ts` 가 green 이고, 정산 월 '' 인 입력으로 내보내기를 누르면 `onExportBlocked` 가 `'month_missing'` 으로 한 번 불리고 내려받기가 일어나지 않는 경우와 '2026-11' 이면 2차 그대로 내려받는 경우를 각각 본다. |
| V3 | 1 | widget | `apps/web/components/settlement-file-bar.test.ts`(jsdom 렌더, 기존 `act`·`createRoot` 틀). 파일 위에 `vi.mock("../lib/settlement-file", async (importOriginal) => ({ ...(await importOriginal<typeof import("../lib/settlement-file")>()), downloadSettlement: vi.fn() }))` 로 `downloadSettlement` 만 대체한다(협력자 1개). 시험 셋: (a) `{ ...SHOWN, month: "" }` 로 렌더하고 `i2.01.file_export` 를 누르면 `onExportBlocked` 가 `"month_missing"` 으로 정확히 한 번, `downloadSettlement` 는 0번. (b) `SHOWN`(month '2026-11')으로 누르면 `downloadSettlement` 가 `SHOWN` 으로 한 번, `onExportBlocked` 0번(prop 을 넘기고도 안 불린다). (c) `exportDescribedBy="x"` 를 넘기면 내보내기 버튼의 `aria-describedby` 가 `"x"`, 넘기지 않으면 속성이 없다. 버튼은 `disabled` 가 아니다 | V3 (unit): 위와 같음(내려받기가 일어나지 않는 경우와 '2026-11' 이면 2차 그대로 내려받는 경우를 각각 본다) |
| V4 | 1 | integration | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 한 번. 1·2차 인수 시험, `i3-links.spec.ts`, 3차 TC-i3-008·009·013·014 와 `test/acceptance` vitest 가 이 래퍼 안에서 돈다. 파일 이름 `공과금정산-<YYYY-MM>.json`·내보내기 후 불러오기(TC-i2-009 류)가 정산 월이 있는 입력으로 계속 통과해야 한다 | V4 (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i[34]"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i3-*' --exclude 'test/acceptance/i4-*'"` 에서 실패가 0 이다(1·2차 인수 시험과 정산 입력 화면을 지나는 3차 TC-i3-008·009·013·014). |
| V5 | 1 | static | 래퍼가 빌드 뒤 `seo_static.py`·`ui_lint.py` 를 돌린다. 이 task 가 더하는 UI 는 문장 한 줄과 테두리뿐이라 새 위반 후보는 `text-error` 대비·아이콘 `aria-hidden` 정도다(`FieldError` 와 같은 클래스) | V5 (static, SEO·UI 품질): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V6 | 1 | static | 래퍼가 `npm --prefix apps/web ci && npm --prefix apps/web run build` 와 `ultra.config.json` 의 정적 게이트(타입·lint)를 돌린다. `useRef` import 는 이미 있다 | V6 (운영 빌드·게이트): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V6 | 1 | integration | 같은 래퍼의 나머지 게이트(인수 시험 전부)가 `GATE_VERIFY_RESULT=green` | V6 (운영 빌드·게이트): 위와 같음 |
| V7 | 1 | static | 비교 기준 `origin/epic/multi-unit-utility-splitter-i4` 로 `git diff --name-only` 를 읽어 `apps/web/` 아래 바뀐 경로가 다섯(2절)뿐인지 본다. `.planning/` 아래 산출물(이 구현 문서)은 task V7 이 보는 앱 코드 범위 밖이다 | V7 (범위): `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 의 경로가 `apps/web/lib/settlement-file.ts`·`apps/web/lib/settlement-file.test.ts`·`apps/web/components/settlement-file-bar.tsx`·`apps/web/components/settlement-file-bar.test.ts`·`apps/web/components/settlement/` 아래뿐이다. |

위 시나리오 칸의 `...` 는 V1 행의 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 와 같은 앞부분이다. `~` 는 풀지 않는다. 테스트 러너(`vitest`·`playwright`)를 직접 부르지 않고 이 래퍼만 쓴다. batch 확인은 `--only <시험 파일>` 을 `apps/web/lib/settlement-file.test.ts`·`apps/web/components/settlement-file-bar.test.ts`·`apps/web/test/acceptance/i4-settlement-month.test.ts`·`apps/web/e2e/acceptance/i4-settlement-month.spec.ts` 에 각각 한 번씩 부른다.

V7 의 경로 목록은 task 원문이 앱 코드 파일만 적었다. 이 구현 문서(`impl/TASK-2.md`)는 구현 batch 커밋과 분리해 별도 `docs:` 커밋으로 낸다(TASK-0d 판과 같다). V7 은 그 문서를 뺀 `apps/web/` 경로로 읽는다.

## 5. 리스크·트레이드오프

- 공용 심볼 fan-in: 바뀌는 export 는 `SettlementFileBar`(props 선택 칸 둘 추가)와 `isSettlementMonthMissing`(스텁 본문 채움)이다. `SettlementFileBar` 의 호출자는 `settlement-form.tsx` 하나이고(Grep, `apps/web` ts·tsx 전체) 새 props 는 선택이라 호출자가 안 넘겨도 컴파일된다. `isSettlementMonthMissing` 은 지금 소스 호출자가 없고 이 task 가 `settlement-file-bar.tsx` 에서 처음 부른다. 시험 호출자는 `i4-settlement-month.test.ts`. 5 이하라 batch 를 나누지 않는다. graphify skip 사유: graphify MCP 가 `CONNECTION_CLOSED` 로 연결되지 않았고 worktree 에서 막힌다. 대조군으로 같은 Grep 이 호출된다고 아는 `SettlementFileBar` 의 호출(`settlement-form.tsx`)을 찾아냈다.
- `onExportBlocked` 가 없는 호출자: 정산 월이 빈데 prop 을 안 넘기면 누른 내보내기가 아무 일도 하지 않는다. ADR-0004 6절이 `onExportBlocked?.(...)` 로 정한 모양이고 호출자가 하나뿐이라 그대로 둔다. 새 호출자가 생기면 반드시 넘긴다.
- 해제 시점: 막힘 상태를 정산 월 칸 `onChange` 에서 끈다. `type="month"` 는 브라우저가 달을 다 채우기 전에는 `''` 를 내므로 덜 쓴 동안 문장이 남고, 올바른 달이 되는 순간 사라진다. TC-009 의 `fill("2026-11")` 이 그 경로다. 다시 비우면 문장은 돌아오지 않고 다음 누름에서 다시 막는다.
- 스크린 리더: `role=alert` 문장은 막힘 상태가 켜질 때 DOM 에 끼워진다. 이미 막힘 상태에서 다시 눌러도 문장은 그대로라 두 번째는 읽지 않을 수 있다. 포커스가 칸으로 가고 칸이 `aria-describedby` 로 문장을 읽으므로 알림은 채워진다.
- 저장된 초안의 꼴 틀린 정산 월(예 `2026-13`): 칸이 빈 것처럼 안 보여도 막힌다. ADR-0004 2절이 「다시 불러올 수 없는 파일은 나가지 않는다」 로 받아들인 동작이라 고치지 않는다.
- 모바일 달 선택기: `type="month"` 칸에 `focus()` 하면 일부 모바일 브라우저가 선택기를 연다. UX 명세가 포커스 이동을 요구하므로 받아들이고 TC-009 가 데스크톱 Chromium 에서 포커스를 본다.
- 인수 시험 기대값 불일치 시: 시험은 QA 소유라 고치지 않는다. 문구·Key·aria 가 어긋나면 구현을 시험에 맞춘다(문구 출처는 `i4-base.ts` 의 `MONTH_ERROR_TEXT` 와 UX-i4-02 3절이 같은 글자다).
- 에뮬레이터 포트 공유: 같은 기기의 다른 세션이 Firestore 에뮬레이터(8080·4400)를 쓰고 있으면 V1·V2·V4 가 시작하지 못한다. 기다렸다가 다시 돌린다.
- 게이트 배정 자동 검사: 이 세션은 셸을 쓸 수 없어 `python3 ~/.ai-config/scripts/verify_gate_mapping.py multi-unit-utility-splitter-i4 TASK-2` 를 돌리지 못했다. 4절은 task V1~V7 일곱을 모두 행으로 두었고 게이트 칸은 다섯 값만 썼음을 손으로 확인했다. 오케스트레이터나 워커가 한 번 돌려 `GATE_MAPPING=green` 을 확인한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미충족(not-yet) · 미실행 — TC-i4-009 는 Playwright 라 tc_runners 몫이고 래퍼 `--only` 가 e2e 파일을 받지 않는다(`partial_gate 의 어느 명령에도 안 맞는 파일`).<br>V2 충족 · integration `apps/web/test/acceptance/i4-settlement-month.test.ts`(래퍼 `--only`, `GATE_PARTIAL_RESULT=green`).<br>V3 충족 · unit `apps/web/lib/settlement-file.test.ts` + widget `apps/web/components/settlement-file-bar.test.ts`(래퍼 `--only`, green).<br>V4 일부 · vitest 인수 시험 `i2-settlement-file`·`i2-notice`·`notice`·`split`·`storage` green, `i2-pricing` 은 `에뮬레이터 없음(FIRESTORE_EMULATOR_HOST 가 없다)` 로 red(사전 등록 Firestore 시험이라 이번 변경과 무관), Playwright 회귀는 tc_runners 몫이라 미실행.<br>V5 충족 · static `ui_lint.py apps/web` rc 0, `seo_static.py apps/web/out` `errors=0 warnings=0`.<br>V6 충족 · static·전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`(npm ci·eslint·tsc·vitest·build·운영 빌드). 인수 시험은 config 가 gates 에서 뺐다.<br>V7 충족 · static `git diff --name-only origin/epic/multi-unit-utility-splitter-i4` 가 2절 다섯 파일뿐 | skip: graphify MCP `CONNECTION_CLOSED`, worktree 에 `.planning/graphify-out/graph.json` 없음. 대신 단일 Grep(`apps/web` ts·tsx): `SettlementFileBar` 소스 호출자 1(`settlement-form.tsx`), `isSettlementMonthMissing` 소스 호출자 2(`settlement-file-bar.tsx`·`settlement-form.tsx`) + 시험 2. 새 props 는 선택이라 호출자 수정 불필요 | 구현 전 실행: 새 경우 2건 red(빈 판정 탈락 쌍, 바 막힘). 구현 뒤 `isSettlementMonthMissing` 을 `input.month === ""` 로, 바 `onClick` 을 `downloadSettlement(input)` 하나로 되돌리자 `정산 월이 비었거나 …` 와 `정산 월이 빈 입력에서 내보내기를 누르면 …` 두 건 red, 양성 대조 둘은 green. 복구 뒤 green | 테스트: `apps/web/lib/settlement-file.test.ts` ← V3 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트: `apps/web/components/settlement-file-bar.test.ts` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 — `settlement-file.test.ts::정산 월 빈 판정 > 정산 월이 1월·12월처럼 YYYY-MM 꼴의 달이면 비었다고 보지 않는다`, `settlement-file.test.ts::정산 월 빈 판정 > 정산 월이 비었거나 00월·13월·한 자리 달·날짜·다섯 자리 연도·끝 공백이면 비었다고 본다`, `settlement-file-bar.test.ts::정산 월이 빈 입력에서 내보내기를 누르면 파일을 내려받지 않고 막혔다는 신호를 한 번 보낸다`, `settlement-file-bar.test.ts::정산 월이 있는 입력에서 내보내기를 누르면 그 입력을 파일로 내려받고 막혔다는 신호는 보내지 않는다`<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. 4절 widget (c)(`exportDescribedBy` 를 버튼 `aria-describedby` 로 넘기는지)는 prop 을 그대로 옮기는 매핑이라 결함 종류가 없고 TC-i4-009 의 `describedByIds(fileExport)` 가 같은 변이를 잡아 쓰지 않았다. 버튼이 비활성이 아닌지는 (a) 가 클릭으로 신호를 받아야 통과하므로 (a) 에 담겼다. 대체한 협력자는 `downloadSettlement` 하나다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 는 UI 를 바꾸는 task 다. 화면 batch brief 에 `design_md` 로 `.planning/epics/multi-unit-utility-splitter-i4/brief.md` 의 「4.6 프로젝트 DESIGN.md」 절을 넘긴다(별도 DESIGN.md 파일은 이 worktree 에 없다).
- TASK-1 과 영향 경로가 겹치지 않는다. 서로의 심볼을 import 하지 않으므로 병렬로 돌려도 충돌하지 않는다.
- 원문 사본: `../context/TASK-2.md`(TC-i4-009·010 원문, ADR-0004 2절·6절, UX-i4-02 1절). 문구·Key·DESIGN.md 는 `../brief.md` 4.2·4.5·4.6절.
