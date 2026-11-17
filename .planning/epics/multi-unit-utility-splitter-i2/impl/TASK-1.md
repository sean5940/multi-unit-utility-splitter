<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: multi-unit-utility-splitter-i2
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i2/brief.md
  - .planning/epics/multi-unit-utility-splitter-i2/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 정산 입력 화면(UX-i2-01) Key 다시 달기, 하단 합계 Key, 정산 파일 내보내기·불러오기

## 판정 요약

- 만드는 것: `lib/settlement-file.ts` 스텁을 ADR-0002 2절 검사 규칙대로 채우고(검사·직렬화·파일 이름·빈 입력 판정·Blob 내려받기·`FileReader` 읽기), `settlement-file-bar.tsx` 에 보조 버튼 둘과 숨긴 파일 input·완료/오류 줄을 그려 `SettlementForm` 머리 아래에 붙인다. UX-i2-01 화면 파일의 `data-ux-key` 30곳을 이번 에픽 이름(`multiUnitUtilitySplitterI201…`)으로 바꾸고 하단 바 합계 금액을 `01.total_amount` 노드 하나로 둔다.
- 지금 판정할 것: (1) 불러오기 성공 직후 「다음 달 정산 시작」 을 보이고 첫 방문 설명 문장을 숨긴다. task·brief 에 적힌 동작이 아니라 UX-i2-01 `imported` 상태 원문(「default 와 같은 값이 채워지고」)을 읽어 더한 것이다. 1차는 이 두 요소를 「화면을 열 때 저장된 정산이 있었는가」 로만 정했다(`settlement-form.tsx` 103~104행 주석). 되돌리면 batch 4 에서 상태 한 줄과 호출 한 줄을 빼면 된다(1절 A9). (2) 정산 월이 비었거나 호실 이름이 40자를 넘는 입력으로 내보낸 파일은 그 정산기에서 다시 불러오지 못한다. ADR-0002 규칙 그대로 두고 이 task 에서 입력 칸 제한을 더하지 않는다(1절 A10, 미결 사안 표).
- 남은 위험: `verify_gate_mapping.py` 가 `GATE_MAPPING=red` 를 낸다. task 의 V1~V6 줄이 `V1 (integration, vitest):` 꼴이라 스크립트 정규식(`V(\d+)` 바로 뒤 `:`)이 V7 만 읽고 나머지를 「task 에 없는 V 번호」 로 센다. 매핑 표는 V1~V7 전부를 담았고 손으로 대조했다(Notes). 5초 뒤 완료 문구가 사라지는 동작에는 TC·기계 시험이 없다. 숨긴 `input[type=file]` 이 Playwright `filechooser` 를 내는지는 batch 4 의 인수 시험 실행으로만 닫힌다. 1차 Key 이름은 `lib/ux-keys.ts` 에 남아 있어 V5 범위 밖(`app/pricing/page.tsx` 4곳)과 함께 TASK-2 가 지운다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 불러온 직후 「다음 달 정산 시작」 표시와 첫 방문 설명 숨김(`imported` 상태 해석) | 오케스트레이터(무인이면 draft PR 로 사람 확인) | UX-i2-01 `imported` 상태가 default 와 같은 요소 구성인지 확인. 아니면 batch 4 의 `hasSaved` 상태 변경만 뺀다 |
| 내보낸 파일이 자기 자신에게 거절되는 입력(정산 월 비움, 호실 이름 41자 이상) | 기획·엔지니어 | 입력 칸에 길이·월 제한을 더할지, 내보내기에서 막을지, 지금 규칙대로 둘지 정한다. 이 task 는 ADR 규칙대로 두고 건드리지 않는다 |

## 1. 가정·전제

- A1: 새 화면·라우트를 띄우지 않는다. 정산 파일 버튼 줄은 `/` 입력 화면 머리 아래 화면 안 요소이고, 파일 고르기는 브라우저 기본 창이다. 컨테이너 대안(모달·시트·별도 라우트)은 UXDR-0002 2절이 「머리 바로 아래 보조 버튼 두 개, 결과는 그 아래 한 줄」 로 정했고, 파일 입력 한 번에 모달을 더할 이유가 없어 배제한다.
- A2: 입력은 task 명세, `context/TASK-1.md`, brief 4.1·4.5·4.6절이다. 영향 파일은 worktree 에서 Read 한 파일뿐이다. qmd 인덱스가 비어 있고 graphify MCP 가 연결되지 않아 Read·Grep 만 썼다.
- A3: `app/page.tsx` 는 바꾸지 않는다. 이 파일에는 `data-ux-key` 가 없고(V5 grep 0건) `SettlementScreen` 만 그린다. 버튼 줄은 `SettlementForm` 안에 붙는다. task 2절 범위 추정에 `app/page.tsx` 가 있으나 실제 편집 대상은 `components/settlement/settlement-form.tsx` 다. `app/layout.tsx` 도 V5 범위지만 Key 가 없어 읽기만 했다.
- A4: `lib/settlement-file.ts` 는 이미 TASK-0a 스텁이 export 한 이름·시그니처를 유지한다(`serializeSettlement(input, now?)`·`parseSettlementFile`·`settlementFileName`·`isEmptyInput`·`downloadSettlement`·`readSettlementFile`). 시험(`i2-settlement-file.test.ts`)이 이 이름으로 부른다. 상수 `SETTLEMENT_FILE_FORMAT`·`SETTLEMENT_FILE_VERSION`·`MAX_SETTLEMENT_FILE_BYTES`(65,536)·`MAX_UNIT_NAME_LENGTH`(40)는 스텁에 이미 있어 그대로 쓰고, `MAX_BILL_TOTAL`·`MAX_READING`·`FREE_UNIT_LIMIT` 는 `./split` 에서 import 한다. `Method` 철자는 `split.ts` 가 `"common_split"` 이라 ADR 과 같아 PR 에 적을 차이가 없다.
- A5: 검사 규칙(`parseSettlementFile`)은 이 순서로 판정하고 처음 걸린 이유를 돌려준다. (1) 글자를 UTF-8 로 인코딩한 바이트 수가 65,536 을 넘으면 `too_large`. (2) `JSON.parse` 실패는 `not_json`. (3) 맨 위가 배열·null·원시값이거나 `format`·`version`(숫자 1)이 어긋나면 `wrong_format`. (4) `settlement` 가 객체가 아니거나 칸이 규칙을 어기면 `invalid_settlement`. 시험이 이 순서를 고정한다: `'{"units": []}'` 는 `wrong_format`, 표지·판이 맞고 `units` 가 없으면 `invalid_settlement`. 칸 규칙은 ADR 2절 그대로다: `month` 는 `/^\d{4}-(0[1-9]|1[0-2])$/`, `utility` 는 `electric|water`, `method` 는 `proportional|equal|common_split`, `billTotal` 은 null 이거나 0 이상 `MAX_BILL_TOTAL` 이하 정수, `billUsage`·`prev`·`curr` 는 null 이거나 0 이상 `MAX_READING` 이하 정수, `units` 는 1~`FREE_UNIT_LIMIT` 개, `name` 은 문자열이고 `.length` 40 이하. 모르는 칸은 읽어 만들 새 객체에 담지 않는다(`month`·`utility`·`billTotal`·`billUsage`·`method`·`units[].name|prev|curr` 만 골라 담는다).
- A6: 칸 자체가 없는 경우(`billUsage` 키 없음 등)는 `null` 로 보지 않고 `invalid_settlement` 로 거절한다. ADR 2절이 「null 이거나 정수」 라고만 적어 키 없음을 받는다는 근거가 없다. 내보내기는 항상 여섯 칸을 모두 쓰고 빈 칸은 명시적 `null` 로 쓴다(왕복 `toEqual` 에서 `billUsage: null` 이 그대로 돌아와야 한다). `exportedAt` 은 읽을 때 보지 않는다.
- A7: `serializeSettlement(input, now = new Date())` 는 `{format, version, exportedAt: now.toISOString(), settlement: {month, utility, billTotal, billUsage, method, units: [{name, prev, curr}]}}` 를 `JSON.stringify(…, null, 2)` 로 쓴다. `settlement` 는 칸을 하나씩 골라 새로 만들어 호출자가 넘긴 객체에 `amount`·`ratioPct` 가 섞여 있어도 파일에 새지 않는다(TC-009 가 글자 `"amount"`·`"ratioPct"` 부재를 본다).
- A8: `settlementFileName` 은 `month` 가 위 정규식에 맞을 때 `공과금정산-<month>.json`, 아니면 `공과금정산.json`. `isEmptyInput` 은 `billTotal`·`billUsage` 가 null 이고 모든 호실의 `name === ""`(공백 제거 없음, `settlement-form.tsx` 의 `hasAnyInput` 과 같은 기준)·`prev`·`curr` 가 null 일 때 true 다. `month`·`utility`·`method` 는 보지 않는다(시험의 빈 입력이 `month: "2026-11"` 을 든다. 첫 화면도 정산 월을 미리 채운다).
- A9: `readSettlementFile(file)` 은 `file.size > MAX_SETTLEMENT_FILE_BYTES` 면 읽지 않고 `too_large` 를 돌려주고(시험이 65,537바이트 `File` 로 본다), 아니면 `FileReader.readAsText` 로 읽어 `parseSettlementFile` 에 넘긴다. 읽기 오류(`onerror`)는 reject 하지 않고 `{ ok: false, reason: "not_json" }` 로 돌려줘 호출부가 `try/catch` 없이 한 문구로 보이게 한다. 실패 이유는 화면에서 모두 같은 오류 문구 하나로 보인다.
- A10: 입력 칸에는 호실 이름 길이 제한과 정산 월 필수 제한이 없다(`unit-row.tsx` 이름 input 에 `maxLength` 없음, `<input type="month">` 는 비울 수 있다). 그래서 41자 이름이나 빈 정산 월을 내보내면 파일이 ADR 규칙에 거절된다(월은 파일 이름만 `공과금정산.json` 으로 떨어진다). 이 task 는 규칙을 바꾸지 않고 입력 제한도 더하지 않는다(non-goals, 1차 화면 동작 회귀 방지). 판정 요약 미결 사안에 올렸다.
- A11: 불러오기 성공 뒤 화면은 `onImport` 안에서 `setForm(fromInput(input))`, `saveDraft(input)`, `splitBill(input).ok` 면 `saveSettlement(input)` 를 부른다(ADR-0002 「불러오기 성공 뒤」). 기존 `useEffect([hydrated, form])` 가 같은 저장을 다시 하지만 중복은 무해하고, 효과가 렌더 뒤에 도는 사이 탭이 닫혀도 저장을 잃지 않게 핸들러에서 즉시 쓴다. `calcStartedRef`·`track`·`maybeTrackCycleReturn` 은 건드리지 않는다. 그래서 불러온 값은 세지 않고, 불러온 뒤 첫 사용자 이번 달 눈금 입력에서 `calc_start`(동의 시 `cycle_return` 포함)가 한 번 난다(TC-012·016 원문 확인).
- A12: `hasSaved` 를 `useState(initial.hasSaved)` 로 바꾸고 `splitBill(input).ok` 인 불러오기 뒤 `true` 로 올린다(판정 요약 지금 판정할 것 1). 불러온 정산이 완결되지 않으면(저장소에 안 쓰이므로) 그대로 둔다.
- A13: 완료 문구는 `role="status"`, 오류 문구는 `role="alert"` 를 `data-ux-key` 를 단 요소 자신에 둔다. 시험이 `byKey(importDone)`·`byKey(importError)` 에 `toHaveAttribute("role", …)` 를 건다. 기존 `FieldError`(`unit-row.tsx`)는 `data-ux-key` 가 안쪽 `span` 에만 있고 `role` 이 없어 쓰지 않고, 같은 모양(아이콘 + 문장)을 `settlement-file-bar.tsx` 안에 둔다. `FieldError` 를 고치지 않으니 그 호출 2곳 회귀 위험이 없다. `errorBorderClass`(`border-2 border-error`)만 `./settlement/unit-row` 에서 import 한다.
- A14: 스택 규칙: ESLint 가 `react-hooks` 규칙(render 순수성·effect 안 동기 `setState` 금지)을 켠 `eslint-config-next` 16 이다. 5초 타이머는 `useEffect` 안에서 `setTimeout` 콜백으로만 `setState` 한다. `ref.current` 는 이벤트 핸들러에서만 읽고 쓴다. 현재 시각은 `serializeSettlement` 기본 인자(이벤트 핸들러 경로)에서만 부르고 렌더 본문에서 `Date` 를 부르지 않는다.
- A15: 시험 파일은 `lib/settlement-file.test.ts`(검사 규칙, vitest 기본 node 환경)와 `lib/settlement-file-io.test.ts`(`@vitest-environment jsdom` 도크블록, `File`·`FileReader`·`URL.createObjectURL` 용)다. 인수 시험(`test/acceptance/i2-settlement-file.test.ts`, `e2e/acceptance/*`)은 QA 소유라 고치지 않는다. 컴포넌트 렌더 시험은 만들지 않는다(`vitest` 가 `**/*.test.ts` 만 모으고 React 렌더 도구가 devDependencies 에 없다. 화면 동작은 V2·V3 인수 시험이 본다).

## 2. 영향 파일

모든 경로는 worktree 에서 Read 로 실재를 확인했다(신규 시험 파일은 부모 디렉토리 `apps/web/lib` 실재 확인).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/settlement-file.ts` | 수정 | 스텁 본문 여섯을 ADR-0002 2절 규칙으로 채운다. 상수·타입은 유지, `MAX_BILL_TOTAL`·`MAX_READING`·`FREE_UNIT_LIMIT` import 추가 | read |
| `apps/web/lib/settlement-file.test.ts` | 신규 | 경계값(64KiB·40자·4호실·상한·월 01~12)·null 빈값(`isEmptyInput`·null 칸)·판정 순서(`wrong_format` → `invalid_settlement`) 단위 시험 | read |
| `apps/web/lib/settlement-file-io.test.ts` | 신규 | `readSettlementFile` 정상 읽기·`too_large` 바이트 기준 선판정, `downloadSettlement` 의 Blob·`a[download]` 이름·클릭 단위 시험(jsdom) | read |
| `apps/web/components/settlement-file-bar.tsx` | 수정 | 빈 fragment 스텁을 버튼 둘·숨긴 input·완료/오류 줄로 채운다. Key 는 처음부터 이번 에픽 이름 | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | Key 12곳 이름 바꾸기, 머리 아래에 `SettlementFileBar` 붙이기, `importSettlement` 핸들러, `hasSaved` 상태화 | read |
| `apps/web/components/settlement/unit-row.tsx` | 수정 | Key 9곳 이름 바꾸기만 | read |
| `apps/web/components/settlement/limit-dialog.tsx` | 수정 | Key 6곳 이름 바꾸기만(`/pricing?plan=` 이동 방식은 그대로) | read |
| `apps/web/components/settlement/bottom-bar.tsx` | 수정 | Key 1곳 이름 바꾸기와 합계 금액 노드를 「합계」 라벨과 나눈 `01.total_amount` 하나로 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | Key 2곳 이름 바꾸기(`data-sdlc-consent="accept"` 유지) | read |

읽기만 한 파일: `lib/split.ts`·`lib/storage.ts`·`lib/analytics.ts`·`lib/format.ts`·`lib/ux-keys.ts`(이번 에픽 이름 `multiUnitUtilitySplitterI201…` 35개가 이미 있다)·`components/settlement/form-state.ts`·`components/settlement/settlement-screen.tsx`·`components/settlement/bottom-dock.tsx`·`app/page.tsx`·`app/layout.tsx`·`app/globals.css`, 인수 시험 `test/acceptance/i2-settlement-file.test.ts`·`e2e/acceptance/i2-settlement.spec.ts`·`e2e/acceptance/settlement.spec.ts`·`e2e/acceptance/settlement-events.spec.ts`·`e2e/support/app.ts`·`test/acceptance/support/i2-base.ts`.

**손대지 말 것**: `lib/ux-keys.ts`·`lib/ux-keys.test.ts`(1차 이름 지우기는 TASK-2), `app/pricing/page.tsx`(1차 Key 4곳이 남아 있으나 V5 범위 밖, TASK-2), `/notice`·`/pricing` 관련 파일(`lib/notice.ts`·`clipboard.ts`·`print.ts`·`plan.ts`·`preregister.ts`·`components/notice-card.tsx`·`components/pricing-view.tsx`), `lib/split.ts`·`storage.ts`·`analytics.ts` 동작, `app/page.tsx`·`app/layout.tsx`(바닥 법적 링크·`metadata`·JSON-LD), `sitemap.ts`·`robots.ts`·`llms.txt`, `FieldError`·`UnitRow` 의 동작, 한도 창의 `/pricing?plan=` 링크, 인수 시험·`playwright.config.ts`·`vitest.config.ts`, CI 정의, `package.json`(패키지 추가 없음).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 정산 파일 검사 규칙·직렬화·파일 이름·빈 입력 판정 | `apps/web/lib/settlement-file.ts`, `apps/web/lib/settlement-file.test.ts` | `lib/settlement-file.test.ts` 가 경계값·null 빈값·판정 순서를 본다(시험 파일은 포함 파일에도 있다). `cd apps/web && npx vitest run lib/settlement-file.test.ts test/acceptance/i2-settlement-file.test.ts` 에서 새 시험 전부 green. TC-010 은 마지막 `too_large` 단언만 아직 빨갛다(`readSettlementFile` 은 batch 2 몫이라 시험 하나가 끝까지 못 간다) |
| 2 | 내려받기와 파일 읽기(`FileReader`) | `apps/web/lib/settlement-file.ts`, `apps/web/lib/settlement-file-io.test.ts` | `lib/settlement-file-io.test.ts`(jsdom). `npx vitest run lib/settlement-file-io.test.ts test/acceptance/i2-settlement-file.test.ts` 에서 TC-010 전체 green. batch 끝에 `gate_verify.sh` |
| 3 | 화면 Key 다시 달기와 하단 합계 금액 Key | `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement/unit-row.tsx`, `apps/web/components/settlement/limit-dialog.tsx`, `apps/web/components/settlement/bottom-bar.tsx`, `apps/web/components/consent-banner.tsx` | V5 `git grep`(범위 안 0건), `gate_verify.sh`, 손으로 `ui_lint.py`. 인수 시험 실행(오케스트레이터)에서 1차 TC-001·004·006·010·015·016·017(Playwright)·TC-002·003·005·014(vitest)와 TC-i2-005 가 이 batch 부터 green 이어야 한다. 합계 노드는 문장 교체라 결함 종류 다섯 중 새 판정이 아니어서 새 시험 파일은 없다 |
| 4 | 정산 파일 버튼 줄과 불러오기 연결 | `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/settlement/settlement-form.tsx` | `gate_verify.sh`, V5·V6 명령, 인수 시험 실행(TC-i2-009·011·012·016). 위젯 신설과 화면 배치를 한 commit 에 둔다 |

batch 1·2 를 나눈 이유: `settlement-file.ts` 본문(약 170줄)과 시험을 한 commit 에 담으면 200줄을 넘는다. batch 1 은 순수 함수 여섯 중 넷(`serializeSettlement`·`parseSettlementFile`·`settlementFileName`·`isEmptyInput`)과 그 시험, batch 2 는 브라우저 API 둘(`downloadSettlement`·`readSettlementFile`)과 그 시험이다. batch 2 는 같은 파일을 한 번 더 고친다.

batch 3 을 batch 4 앞에 둔 이유: TASK-0d 가 1차 인수 시험을 이번 Key 이름으로 옮겼고(`e2e/support/app.ts` 의 `K` 가 `multiUnitUtilitySplitterI201…` 를 쓴다), 그 때문에 화면이 아직 1차 Key 를 달고 있는 지금은 화면 시험이 거의 다 빨갛다. Key 를 먼저 바꿔야 batch 4 의 시험 결과가 「Key 문제」 와 「파일 기능 문제」 로 갈린다.

batch 3 Key 바꾸기는 파일마다 `Edit` 의 `replace_all` 로 접두 `multiUnitUtilitySplitter01` 을 `multiUnitUtilitySplitterI201` 로 한 번에 바꾼다. 파일마다 바꾸기 전후 `grep -c "multiUnitUtilitySplitter01"` 가 `settlement-form.tsx` 12→0, `unit-row.tsx` 9→0, `limit-dialog.tsx` 6→0, `bottom-bar.tsx` 1→0, `consent-banner.tsx` 2→0 인지 센다(합 30). 접두가 길어져 80자를 넘는 줄이 생기면 `npx prettier --check` 로 보고 맞춘다.

### batch 1 구현 요점 (`lib/settlement-file.ts`)

- 보조 함수 `isCount(value, max)`, `isRecord(value)`. `parseSettlementFile` 은 1절 A5 순서, 바이트 수는 `new TextEncoder().encode(text).length`. 나머지 함수는 A6~A8.
- 시험(`lib/settlement-file.test.ts`, 이름은 시나리오 문장으로): 정확히 65,536바이트 글자는 크기 검사를 지나가고 65,537 은 `too_large`, `name` 40자 ok·41자 거절, 호실 4개 ok·0개·5개 거절, `billTotal`·`billUsage`·`prev`·`curr` 상한 ok·상한+1·음수·소수·문자열 거절, 월 `2026-12` ok·`2026-00`·`2026-13` 거절, `version` 2 거절, 맨 위 배열·`null` 은 `wrong_format`, `billUsage` 키 없음은 `invalid_settlement`, null 칸은 ok, `isEmptyInput` 에서 이름 한 글자만 있거나 `prev` 가 0 이면 false(null 과 0 이 다르다), 직렬화 결과에 `amount`·`ratioPct` 가 없다. 인수 시험의 왕복·모르는 칸 단언을 되읽지 않는다.

### batch 2 구현 요점

- `downloadSettlement(input)`: `new Blob([serializeSettlement(input)], { type: "application/json" })` → `URL.createObjectURL` → `a.href`·`a.download = settlementFileName(input)` → `document.body.appendChild(a)` → `a.click()` → `a.remove()` → `setTimeout(() => URL.revokeObjectURL(url), 1000)`. 곧바로 해제하면 일부 브라우저에서 내려받기가 끊기는 경우가 있어 지연 해제한다.
- `readSettlementFile(file)`: 1절 A9. `FileReader` 만 쓴다(ADR 2절). 서버로 보내지 않는다.
- 시험(`lib/settlement-file-io.test.ts`): jsdom 에서 정상 파일 글자가 `{ ok: true, input }` 이 되고, 크기 초과 `File` 은 `FileReader` 를 만들지 않고 `too_large`(예: `FileReader` 생성 횟수 0)이며, `downloadSettlement` 가 `a.download` 에 파일 이름을 넣고 한 번 클릭한다. `URL.createObjectURL`·`revokeObjectURL` 은 jsdom 에 없어 시험에서 대체한다(대체 협력자 2개).

### batch 3 구현 요점

- `bottom-bar.tsx` 합계 노드: 지금은 `{total === null ? <span 계산 전/> : <span 금액/>}` 두 가지 요소다. 하나의 `<span data-ux-key={uxKeys.multiUnitUtilitySplitterI201TotalAmount}>` 에 클래스와 글자만 분기한다(`total === null` 이면 `text-body text-ink-muted` + 「계산 전」, 아니면 `text-amount font-bold tabular-nums` + `formatWon(total)`). 「합계」 라벨 `span` 은 그대로 둔다. 바깥 `div` 의 `aria-live="polite"` 도 그대로 둔다. 시험이 `byKey(totalAmount)` 를 `toHaveText("90,000원")`·`toHaveText("계산 전")` 로 본다(1차 `settlement.spec.ts` 36·78행).
- 나머지 네 파일은 접두 교체뿐이다. `UnitRow` 의 `uxKey` prop 으로 흐르는 `FieldError` 인자도 같은 접두 교체(`unit-row.tsx` 148행)다.

### batch 4 구현 요점

`settlement-file-bar.tsx`(`"use client"`, `JSX` 는 `import type { JSX } from "react"`):

- 상태: `notice: { kind: "done" | "error"; id: number } | null`, `inputRef`, `seqRef`(마지막으로 고른 파일 번호), `useId` 로 오류 문장 id.
- 버튼 줄: `<div className="mt-3 flex gap-2">` 에 버튼 둘. 공통 클래스는 `h-11 min-w-0 flex-1 rounded-control bg-raised px-3 text-body font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-action`. 경계는 `border border-hairline`, 오류일 때 불러오기 버튼만 `errorBorderClass`(`border-2 border-error`)로 바꾼다. 내보내기는 `disabled:bg-divider disabled:text-ink-muted`(`bottom-bar.tsx` 의 비활성 클래스와 같다). 이모지·화살표·`...` 를 문구에 쓰지 않는다(`ui_lint` 규칙).
- 내보내기: `data-ux-key={uxKeys.multiUnitUtilitySplitterI201FileExport}`, `disabled={isEmptyInput(input)}`, 글자 「파일로 내보내기」, `onClick` 에서 `downloadSettlement(input)`.
- 불러오기: `data-ux-key={uxKeys.multiUnitUtilitySplitterI201FileImport}`, 글자 「파일 불러오기」, `aria-describedby={notice?.kind === "error" ? errorId : undefined}`, `onClick={() => inputRef.current?.click()}`. 핸들러 안에서 `input.click()` 을 바로 부른다(비동기·`setTimeout` 을 끼우면 `filechooser` 가 안 나거나 모바일 브라우저가 막는다).
- 숨긴 input: `<input ref={inputRef} type="file" accept=".json,application/json" className="hidden" tabIndex={-1} onChange={…} />`. `data-ux-key` 를 달지 않는다(`byKey(fileImport)` 가 버튼 하나만 잡아야 한다).
- `onChange`: ① `const file = event.target.files?.[0]` 를 먼저 변수에 받고 ② `event.target.value = ""` 로 비운다(같은 파일을 다시 골라도 `change` 가 난다) ③ `setNotice(null)` 로 지난 문구를 지운다 ④ `file` 이 없으면 끝 ⑤ `const seq = ++seqRef.current` ⑥ `const result = await readSettlementFile(file)` ⑦ `seq !== seqRef.current` 면 버린다 ⑧ `result.ok` 면 `onImport(result.input)` 후 `setNotice({ kind: "done", id: seq })`, 아니면 `setNotice({ kind: "error", id: seq })`. 실패 이유 4종(`too_large`·`not_json`·`wrong_format`·`invalid_settlement`)은 구분하지 않고 같은 문구를 보인다.
- 5초 소멸: `useEffect` 가 `notice?.kind === "done"` 일 때 `setTimeout(() => setNotice(null), IMPORT_DONE_VISIBLE_MS)` 를 걸고 정리 함수에서 `clearTimeout`. 상수 `IMPORT_DONE_VISIBLE_MS = 5000` 는 파일 안 로컬 상수다. 연속으로 두 번 불러오면 `id` 가 달라 타이머가 다시 걸린다.
- 완료 줄: `notice.kind === "done"` 일 때 `<p className="mt-2 flex gap-1.5 text-label text-ink">` 안에 확인 아이콘(인라인 SVG 20px, 선 굵기 1.75, `aria-hidden`)과 `<span role="status" data-ux-key={uxKeys.multiUnitUtilitySplitterI201ImportDone}>정산 파일을 불러왔습니다.</span>`. 아이콘 SVG 는 글자를 담지 않아 `toHaveText` 가 요소 글자만 본다.
- 오류 줄: `notice.kind === "error"` 일 때 `<p id={errorId} className="mt-2 flex gap-1.5 text-label text-error">` 안에 `FieldError` 와 같은 모양의 아이콘과 `<span role="alert" data-ux-key={uxKeys.multiUnitUtilitySplitterI201ImportError}>불러오지 못했습니다. 이 정산기에서 내보낸 정산 파일(.json)을 골라 주세요.</span>`. 불러오기 버튼의 `aria-describedby` 가 `<p>` 를 가리키고 그 안에 key 요소가 든다(시험은 가리키는 요소가 key 요소이거나 그것을 품으면 통과로 본다).
- 반환은 `<div>` 한 겹이다. 바깥 여백은 `SettlementForm` 이 정한다.

`settlement-form.tsx`:

- 머리(`<header>`) 바로 뒤, 첫 방문 설명 `<p>` 뒤에 `<SettlementFileBar input={currentInput} onImport={importSettlement} />` 를 둔다. 첫 방문이면 「제목 아래 설명 문장 → 버튼 줄」 순서다(UX `empty` 상태 원문이 설명을 제목 아래에 붙여 쓴다). 버튼 줄은 `showBar`(하단 바 노출 조건)와 무관하게 항상 보인다. 저장소를 지운 건물주가 첫 화면에서 바로 눌러야 한다(TC-012 도 동의 직후 빈 화면에서 불러온다).
- `const currentInput = toInput(form)` 를 렌더 본문에서 한 번 만들고 `splitBill(currentInput)` 에도 쓴다.
- `importSettlement(input: SettlementInput)`: 1절 A11·A12.
- `hasSaved`: `const [hasSaved, setHasSaved] = useState(initial.hasSaved)` 로 바꾸고 `initial.hasSaved` 를 읽는 두 곳(`{initial.hasSaved && …}` 「다음 달 정산 시작」 줄과 `{!initial.hasSaved && …}` 설명 줄)을 `hasSaved` 로 바꾼다. `importSettlement` 가 `splitBill(input).ok` 일 때 `setHasSaved(true)`.

## 4. 검증 매핑

게이트 실행은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2` 로만 돈다(`~` 를 절대 경로로 풀지 않는다). gates 는 `apps/web` 의 `npm ci`·eslint·`tsc --noEmit`·vitest(인수 시험·e2e 제외)·build 다. `ultra.config.json` 은 이 worktree 에 없어 V7 문구를 확인하지 못했다. 인수 시험 V1~V4 는 오케스트레이터 `tc_runners` 가 돌리고, 워커가 손으로 돌릴 때는 task V 문구의 `npx firebase-tools emulators:exec …` 명령을 쓴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `test/acceptance/i2-settlement-file.test.ts` TC-i2-010: 왕복 `toEqual`, 모르는 칸 버림, 파일 이름, `isEmptyInput`, `not_json`·`invalid_settlement`·`wrong_format`, 5호실·`other`·`prev` -1 거절, 65,537바이트 `too_large`. batch 2 에서 전체 green | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i2-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i2-settlement-file.test.ts"`. |
| V1 | 1 | unit | `lib/settlement-file.test.ts`: 경계값(64KiB·40자·4호실·`MAX_BILL_TOTAL`·`MAX_READING`·월 01~12)과 null 빈값(`isEmptyInput`·null 칸)과 판정 순서(`wrong_format` 다음 `invalid_settlement`) | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i2-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i2-settlement-file.test.ts"`. |
| V1 | 2 | unit | `lib/settlement-file-io.test.ts`(jsdom): `readSettlementFile` 정상 읽기·크기 초과 선판정, `downloadSettlement` 파일 이름과 클릭 | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i2-010 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i2-settlement-file.test.ts"`. |
| V2 | 3, 4 | integration | `e2e/acceptance/i2-settlement.spec.ts` TC-i2-005(batch 3 에서 green: 한도 창 Key 와 포커스 복귀), TC-i2-009(내보내기 `download`·`suggestedFilename`·`amount` 칸 없음 → 빈 컨텍스트에서 `filechooser` 로 불러오기 → 값·금액·`total_amount`·`import_done` role=status·저장소), TC-i2-011(`memo.txt`·`units` 없는 JSON → `import_error` role=alert, `file_import` 의 `aria-describedby`, 화면 값·저장소 불변). batch 4 에서 전부 green | 검증의 tc_runners Playwright 실행에서 TC-i2-005·009·011 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i2-settlement.spec.ts"`. |
| V3 | 4 | integration | 같은 spec 의 TC-i2-012(동의 전·거절 뒤 `dataLayer` 0건, 동의 뒤 불러오기는 `calc_start` 0건, 이어서 `unit_curr` 세 번 바꾸면 `calc_start` 한 번 `{ utility: 'electric', method: 'proportional' }`), TC-i2-016(25일 전 첫 안내문 + 불러오기는 `calc_start`·`cycle_return` 0건, 눈금 한 칸 바꾸면 각 한 번 `{ days_since_first_notice: 25 }`, 같은 컨텍스트 새 탭은 `cycle_return` 없음, 10일·45일 전은 없음) | 같은 실행에서 TC-i2-012(EVT-01 `calc_start`, 불러온 값은 세지 않음)·TC-i2-016(EVT-07 `cycle_return`)이 green 이다. |
| V4 | 3, 4 | integration | batch 3 에서 1차 Playwright(`e2e/acceptance/settlement.spec.ts`·`settlement-events.spec.ts`)의 TC-001·004·006·010·015·016·017 과 vitest(`test/acceptance/split.test.ts`·`storage.test.ts`)의 TC-002·003·005·014 가 green, batch 4 끝에서 한 번 더 돌려 파일 버튼 줄이 1차 화면 동작을 깨지 않았는지 본다 | (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/settlement.spec.ts e2e/acceptance/settlement-events.spec.ts"` 에서 1차 TC-001·004·006·010·015·016·017 이 green 이고, `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/split.test.ts test/acceptance/storage.test.ts"` 에서 1차 TC-002·003·005·014 가 green 이다. |
| V5 | 3, 4 | static | worktree 루트에서 `git grep -n "multiUnitUtilitySplitter0[123]" -- apps/web/app/page.tsx apps/web/app/layout.tsx apps/web/components/settlement apps/web/components/consent-banner.tsx apps/web/components/settlement-file-bar.tsx` 의 결과 0줄. batch 3 끝과 batch 4 끝에 돌린다 | (Key 다시 달기, 범위는 이 task 화면 파일): `git grep -n "multiUnitUtilitySplitter0[123]" -- apps/web/app/page.tsx apps/web/app/layout.tsx apps/web/components/settlement apps/web/components/consent-banner.tsx apps/web/components/settlement-file-bar.tsx` 의 결과가 없다. |
| V6 | 3, 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 `components/settlement-file-bar.tsx`·`components/settlement/`·`app/page.tsx` 경로 줄이 0(다른 경로 줄은 이 task 몫이 아니다). 검사 규칙: `ai_tell_hex`·`raw_color`·`caps_label`·`arrow_suffix`·`vague_cta`·`ascii_ellipsis` | (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 결과 가운데 `components/settlement-file-bar.tsx`·`components/settlement/`·`app/page.tsx` 경로 줄이 0 이다. |
| V7 | 1, 2, 3, 4 | static | batch 마다 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i2` 의 `npm ci`·eslint·`tsc --noEmit`·build | `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |
| V7 | 1, 2 | unit | 같은 실행의 vitest 게이트에서 새 시험 `lib/settlement-file.test.ts`·`lib/settlement-file-io.test.ts` 와 기존 `lib/*.test.ts` 가 green | `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |

## 5. 리스크·트레이드오프

- 리스크 1(`filechooser` 가 안 나는 경우, task N절 남은 위험): 숨긴 `input[type=file]` 을 라벨이나 비동기 호출로 열면 Playwright `filechooser` 이벤트가 안 난다. 대응: 버튼 `onClick` 핸들러 안에서 `inputRef.current?.click()` 을 동기로 바로 부른다. 닫히지 않으면 batch 4 시험 실행에서 TC-i2-009·011·012·016 이 한꺼번에 시간 초과로 빨개져서 바로 드러난다.
- 리스크 2(같은 파일 두 번 선택): `change` 가 안 나면 TC-011 의 두 번째 파일(`fileWithoutUnits`)이나 같은 파일 재선택이 무반응이다. 대응: `files[0]` 를 변수로 받은 뒤 `value = ""`(batch 4 `onChange` ①②). 순서가 바뀌면 `File` 이 비는지 브라우저마다 다르므로 ①을 ②보다 먼저 둔다.
- 리스크 3(`calc_start` 오집계, TC-012·016): 불러오기 경로에 `track`·`maybeTrackCycleReturn` 호출이 새면 「불러온 값은 세지 않는다」 가 깨진다. 대응: `importSettlement` 는 `changeUnit` 을 거치지 않고 `setForm` 만 쓰며 `calcStartedRef` 를 건드리지 않는다. 불러온 뒤 첫 사용자 눈금 입력은 `calcStartedRef` 가 아직 `false` 라 `calc_start` 가 한 번 나고, 같은 컨텍스트 새 탭은 `cycle_return` 보냄 표지(`muus.cycle_return_sent.v1`)가 있어 다시 안 난다(`analytics.ts` 기존 동작).
- 리스크 4(저장소 불변, TC-011): 오류 경로에서 `setForm`·`saveDraft`·`saveSettlement` 가 한 번이라도 불리면 시험의 `storedSettlement(page) === before` 가 깨진다. 대응: `onImport` 는 `result.ok` 일 때만 부르고 `SettlementFileBar` 가 검사 통과 전에는 부모에 아무것도 알리지 않는다.
- 리스크 5(`role="alert"`·`role="status"` 위치): 시험이 key 요소 자신에서 role 을 읽는다. `FieldError` 를 재사용하면 `data-ux-key` 가 안쪽 `span` 이라 `role` 을 둘 곳이 어긋난다. 대응: 1절 A13, 파일 바 안에 같은 모양을 새로 둔다. 상태 문구는 조건부 렌더라 일부 보조기기가 `role="status"` 의 첫 삽입을 읽지 못할 수 있다. 시험이 `role=status` 요소가 없을 때 개수 0 을 요구하므로 항상 렌더하는 빈 live 영역은 쓰지 못한다.
- 리스크 6(합계 노드 한 요소화): 1차 시험은 `K.totalAmount` 하나만 `90,000원`·`계산 전` 에 건다(`settlement.spec.ts` 36·78행). batch 3 시험 실행에서 확인한다.
- 리스크 7(`hasSaved` 상태화 회귀): `hasSaved` 가 렌더마다 바뀌면 「다음 달 정산 시작」 이 입력 중에 갑자기 나타난다. 대응: 값이 `false → true` 로 바뀌는 곳은 `importSettlement` 하나뿐이고 `startNextMonth`·1차 TC-004·006 경로는 읽기 전용이다. 1차 TC-004(`nextMonth` 0개 확인 `settlement.spec.ts` 125행)는 파일을 불러오지 않는 흐름이라 영향이 없다.
- 리스크 8(5초 소멸 무시험): TC 가 없다. 대응: 타이머를 `useEffect` 한 곳, 상수 `IMPORT_DONE_VISIBLE_MS` 하나로 드러내 PR 리뷰에서 코드로 맞대어 본다(1절 A15).
- 리스크 9(공용 심볼 fan-in): 변경하는 export 는 `lib/settlement-file.ts`(본문만 채움, 시그니처 불변)와 `bottom-bar.tsx` 의 `BottomBar`(props 불변)뿐이다. 두 심볼의 caller 를 Grep 으로 셌다. `BottomBar` 는 `settlement-form.tsx` 1곳이다. `settlement-file` 을 import 하는 파일은 `settlement-file-bar.tsx`(스텁 시점 import 는 타입뿐, batch 4 에서 함수 연결)와 인수 시험 `i2-settlement-file.test.ts` 둘이다. 모두 5 이하라 batch 분할·호환 전략이 따로 필요 없다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 `.planning/graphify-out/graph.json` 이 없다.
- 트레이드오프: `settlement-file.ts` 를 두 batch 로 나눠 같은 파일이 두 commit 에 든다. 대신 각 commit 이 200줄 안이고 시험이 같이 간다. `hasSaved` 상태화는 UX 원문을 따르는 대신 task 문구에 없는 동작이다(판정 요약).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/lib/settlement-file.test.ts(18 케이스 green), integration apps/web/test/acceptance/i2-settlement-file.test.ts 를 래퍼 `--only` 로 돌려 green(Firestore 에뮬레이터 없이 vitest 로 돈다). V7 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 변경 export 는 `settlement-file.ts` 본문 채움뿐(시그니처 불변), caller 는 Grep 기준 `settlement-file-bar.tsx`(타입 import)와 인수 시험 `i2-settlement-file.test.ts` 2곳 | 판별자: Grep `TextEncoder` 건수 1 → 0(바이트 수 판정을 `text.length` 글자 수로 교체). 결과: `lib/settlement-file.test.ts` 2 failed / 16 passed, `GATE_PARTIAL_RESULT=red`(65,537바이트 쌍과 한글 채움 케이스가 `expected too_large, received ok: true`). 복원 뒤 Grep 건수 1 | 테스트: apps/web/lib/settlement-file.test.ts ← V1 — 케이스 18개 / 경계값 8·단위 변환 1·판정 순서 4·null 빈값 4·화면 동작 0 (합 17, 나머지 1개는 직렬화 케이스로 다섯 종류 밖)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 17개는 V·결함 종류 대응. 직렬화 케이스 1개는 결함 종류에 직접 들지 않으나 V2 TC-009 의 amount·ratioPct 부재를 batch 4 전에 보는 유일한 관측점이라 남겼다. 눈금 음수·소수·문자열은 isCount 의 서로 다른 세 조건이라 한 케이스에 묶었다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit apps/web/lib/settlement-file-io.test.ts(jsdom, 4 케이스 green), integration apps/web/test/acceptance/i2-settlement-file.test.ts TC-010 전체 green(래퍼 `--only`). V7 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 변경 export 는 `downloadSettlement`·`readSettlementFile` 본문 채움뿐(시그니처 불변), caller 는 batch 4 가 연결하기 전이라 0곳(인수 시험은 `readSettlementFile` 호출) | 판별자: Grep `setTimeout\(\(\) => URL` 건수 1 → 0(지연 해제를 즉시 해제로 교체). 결과: `lib/settlement-file-io.test.ts` 1 failed / 3 passed, `expected "vi.fn()" to not be called at all, but actually been called 1 times`, `GATE_PARTIAL_RESULT=red`. 복원 뒤 건수 1 | 테스트: apps/web/lib/settlement-file-io.test.ts ← V1 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (합 4: 크기 선판정은 경계값, 읽기 전 판정이라 판정 순서도 겹쳐 세지 않고 정상 읽기 1개는 판정 순서에 둔다)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응. 정상 읽기는 FileReader 경로가 파싱까지 이어지는지 보는 유일한 관측점이다. 파일 이름·클릭과 지연 해제는 결과가 달라 나눴다<br>모킹: `URL.createObjectURL` ← V1, `URL.revokeObjectURL` ← V1 (jsdom 에 없어 대체, 협력자 2개. `FileReader` 는 크기 선판정 케이스에서만 호출 0회를 보려고 대체해 케이스 안에서 3개를 넘지 않는다)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · static: Grep 도구로 `multiUnitUtilitySplitter0[123]` 를 `app/page.tsx`·`app/layout.tsx`·`components/settlement/**`·`components/consent-banner.tsx`·`components/settlement-file-bar.tsx` 에서 찾아 0건(대조군: 같은 범위 `multiUnitUtilitySplitterI201` 31건 = 바꾼 30곳 + `TotalAmount` 1곳. `apps/web` 전체에서 남은 1차 이름은 V5 범위 밖 `app/pricing/page.tsx` 4·`lib/ux-keys.ts` 46·`.next` 빌드 산출물뿐). 파일별 1차 접두 건수 settlement-form 12→0, unit-row 9→0, limit-dialog 6→0, bottom-bar 1→0, consent-banner 2→0. V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 0줄. V7 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=6 sha=b7e31ff`(eslint·tsc·vitest·build, prettier 서식 단계 통과). V2(TC-i2-005)·V4(1차 TC) · integration 미실행 — 인수 시험은 오케스트레이터 tc_runners 몫. 대신 `e2e/support/app.ts` 의 `K` 와 `i2-settlement.spec.ts`·`settlement.spec.ts` 를 읽어 대조: `K` 의 `I201` 31개 가운데 화면에 없는 것은 batch 4 몫 `FileExport`·`FileImport`·`ImportDone`·`ImportError` 넷뿐이고, `totalAmount` 는 글자가 `formatWon(total)`(「90,000원」) 또는 「계산 전」 만 든 `span` 하나라 `toHaveText` 정확 일치 조건에 맞는다 | skip: 공용 심볼 변경 없음(`BottomBar` props 불변, export 이름·시그니처 불변, `data-ux-key` 값만 바뀜). graphify MCP 도 연결 실패(`CONNECTION_CLOSED`) | 미실행: 래퍼 게이트(eslint·tsc·vitest·build)는 Key 값과 무관해 되돌려도 green 이라 판별자가 못 된다. Key 를 보는 판별자는 인수 시험뿐이고 래퍼가 그것을 제외한다. 대신 V5 Grep 이 바꾸기 전 30건 → 뒤 0건으로 달라지는 것을 확인했다 | 테스트: 미작성 — 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 합계 노드는 이미 있던 `total === null` 분기를 두 요소에서 한 요소의 글자·클래스 분기로 옮긴 것이고 판정 조건은 그대로다. 관측은 인수 시험 `settlement.spec.ts` 36·78행(`toHaveText("90,000원")`·`toHaveText("계산 전")`)이 맡고, `vitest` 가 `**/*.test.ts` 만 모으고 React 렌더 도구가 없어 단위 렌더 시험을 둘 곳도 없다(1절 A15)<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 해당 없음(새 케이스 0개)<br>주석 문체: 이 batch 가 더하거나 고친 주석 0줄, 직역·의인화·자리 0건 |
| 4 | V2 일부 기계 확인 · widget apps/web/components/settlement-file-bar.test.ts(jsdom, 1 케이스 green, 오류 뒤 올바른 파일로 바뀌는 흐름. 계획 A15 는 렌더 도구가 없다고 봤으나 `react-dom/client` 의 `createRoot` 와 `react` 의 `act` 로 패키지 추가 없이 렌더했다). V2(TC-i2-009·011)·V3(TC-i2-012·016)·V4(1차 회귀) · integration 미실행 — 인수 시험은 오케스트레이터 tc_runners 몫이고 래퍼는 e2e 를 돌리지 않는다. 대신 `e2e/acceptance/i2-settlement.spec.ts`·`e2e/support/app.ts`·`settlement-events.spec.ts`·`settlement.spec.ts` 를 읽어 문구·role·`aria-describedby`·`filechooser`(클릭 핸들러 안 동기 `input.click()`)·`calc_start` 흐름을 대조했다. satisfied: not-yet. V5 충족 · static Grep `multiUnitUtilitySplitter0[123]` 를 `components/` 전체에서 0건, `app/` 은 범위 밖 `app/pricing/page.tsx` 4건뿐. V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 0줄. V7 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=6 sha=412fb16 tree=9e729d08360e955e078370899e1aa949718d00f3` | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 바꾼 export 는 `SettlementFileBar` 본문뿐(props `input`·`onImport` 는 스텁 그대로), caller 는 Grep 기준 `settlement-form.tsx` 1곳과 새 시험 1곳 | 판별자: Grep `aria-describedby=\{showError` 건수 1 → 0(불러오기 버튼의 오류 연결 조건을 「알림이 있으면」 으로 넓힘). 결과: `components/settlement-file-bar.test.ts` 1 failed, `AssertionError: expected '_r_0_' to be null`, `GATE_PARTIAL_RESULT=red`. 복원 뒤 건수 1, 전체 게이트 green | 테스트: apps/web/components/settlement-file-bar.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·화면 동작 대응. 오류 경로 단독(TC-011)과 완료 경로 단독(TC-009)은 인수 시험과 겹쳐 쓰지 않았다. 오류에서 완료로 바뀔 때 오류 문구와 `aria-describedby` 가 남는 결함은 인수 시험이 보지 않아 이 케이스만 잡는다. 5초 뒤 완료 문구가 사라지는 동작과 늦게 끝난 앞 파일 결과를 버리는 동작은 지목할 V 줄이 없어 쓰지 않았다(test-conventions 「언제 테스트를 쓰는가」 3)<br>주석 문체: settlement-file-bar.tsx 「누른 그 자리에서」 → 「클릭 핸들러 안에서」 로 고친 뒤 직역·의인화·자리 0건 |
| 전체(메인, 3049f2b) | V1 충족 · integration `npx firebase-tools emulators:exec … "cd apps/web && npx vitest run test/acceptance/i2-settlement-file.test.ts test/acceptance/split.test.ts test/acceptance/storage.test.ts"` 3 files / 5 tests passed. V2·V3 충족 · integration `… npx playwright test e2e/acceptance/i2-settlement.spec.ts` 5 passed(TC-i2-005·009·011·012·016). V4 충족 · integration `… npx playwright test e2e/acceptance/settlement.spec.ts e2e/acceptance/settlement-events.spec.ts` 7 passed(1차 TC-001·004·006·010·015·016·017), vitest 1차 split·storage 는 위 V1 실행에 함께 green. V6 충족 · `ui_lint.py apps/web` 출력 0줄. 화면 확인 · `web_shot.py --out .shots/TASK-1 /` 375·1280·375 다크 모두 HTTP 200, 가로 넘침 없음, 첫 로드 scrollY 0, 콘솔 오류 0(`WEB_SHOT_RESULT=ok shots=3`). 첫 방문 화면에서 내보내기 비활성·불러오기 활성을 눈으로 확인 | 해당 없음(메인 확인) | 해당 없음(batch 별 기록 참고) | 테스트: 새 시험 없음. 위는 QA 소유 인수 시험을 돌린 결과다 |
| 리뷰 반영 | 사전 리뷰 지적 넷을 고쳤다. (1) 호실 이름 칸에 `maxLength={MAX_UNIT_NAME_LENGTH}`(40)를 달아 내보낸 파일이 이름 길이로 거절되지 않게 했다. 정산 월을 비운 입력은 명세 판단이라 그대로 두고 미결 사안에 남긴다. (2) 불러온 뒤 「다음 달 정산 시작」 은 `loadSettlement()` 가 실제로 값을 돌려줄 때만 켠다. (3) 완료 문구를 늘 있는 `aria-live="polite"` 자리 안에 넣었다(`role=status` 는 key 요소 자신에 그대로). (4) 파일 바 시험이 고정 50ms 대기 대신 결과 문구가 생길 때까지 `vi.waitFor` 로 기다린다. 재확인: 전체 게이트 `GATE_VERIFY_RESULT=green sha=8b6cddc tree=cabc12fa`, Playwright i2-settlement·settlement·settlement-events 12 passed | 해당 없음 | 해당 없음(기존 시험의 대기 방식만 바꿈) | 테스트: apps/web/components/settlement-file-bar.test.ts 대기 방식만 바꿈. 새 케이스 없음 |

## N. Notes

- 인수 시험 기대값에서 읽은 주의점(시험은 고치지 않는다):
  - `e2e/acceptance/i2-settlement.spec.ts` TC-009 는 `file.settlement` 를 `toMatchObject` 로 `units: BASE_INPUT.units` 와 견준다. 배열은 길이가 같아야 하고 호실 객체에 `name`·`prev`·`curr` 외 칸이 있어도 통과하지만, 글자 `"amount"`·`"ratioPct"` 가 파일 어디에도 있으면 안 된다(A7).
  - `test/acceptance/i2-settlement-file.test.ts` 의 왕복은 `toEqual({ ok: true, input: BASE_INPUT })` 이고 `BASE_INPUT.billUsage` 는 `null` 이다. 직렬화가 `billUsage` 를 빼면 파싱이 키 없음을 거절해(A6) 왕복이 깨지므로 여섯 칸을 모두 쓴다.
  - TC-011 은 `aria-describedby` 가 가리키는 요소가 key 요소이거나 그것을 품는 요소이면 통과로 본다. `role="alert"` 는 key 요소 자신에 있어야 한다(A13).
  - TC-009 는 저장소가 빈 새 컨텍스트에서 `fileExport` 가 `toBeDisabled()` 이고 `nextMonth` 가 0개다. 첫 화면에서 `isEmptyInput` 이 true 여야 하므로 `month` 를 미리 채워도 true 로 나와야 한다(A8).
  - `e2e/support/app.ts` 의 `importSettlementFile` 은 `fileImport.click()` 과 `waitForEvent("filechooser")` 를 `Promise.all` 로 묶는다. 이벤트는 클릭 핸들러가 동기로 `input.click()` 을 부를 때만 난다(리스크 1). 또 `expect(fileImport).toBeVisible()` 이 먼저 걸리므로 파일 바는 동의 띠·하단 바 노출 조건과 무관하게 첫 화면에서 보여야 한다.
  - TC-012·016 은 불러오기 직후 `calc_start` 0건을 `EVENT_SETTLE_MS`(1초) 기다린 뒤 확인하고, 이어서 `unit_curr` 를 `1100 → 1110` 처럼 다른 값으로 `fill` 한다. 같은 값으로 `fill` 하면 `onChange` 가 안 나는데 시험 값은 다르다. 불러오기 직후 `calcStartedRef` 가 `true` 가 되면 안 된다(리스크 3).
  - TC-005 는 한도 창 동작을 바꾸지 않아 batch 3 의 Key 교체만으로 green 이어야 한다(`getByRole("dialog").and(byKey(limitDialog))`).
  - 1차 인수 시험이 이미 이번 Key 로 옮겨져 있어 batch 3 전 화면 시험의 실패는 정상 red 다.
- `verify_gate_mapping.py multi-unit-utility-splitter-i2 TASK-1` 결과는 `GATE_MAPPING=red`(`task 에 없는 V 번호가 있다: V1~V6 (task: V7)`)다. 원인은 task 파일 V 줄 형식이다. 스크립트 `V_ITEM_RE` 는 `V1:` 꼴만 받는데 V1~V6 은 `V1 (integration, vitest):` 라 읽지 못한다. task 는 시점 박제라 고치지 않는다. 손 대조 결과 V1~V7 이 표에 모두 있고 게이트 칸은 `integration`·`unit`·`static` 뿐이며 `out-of-scope`·`device` 는 없다.
