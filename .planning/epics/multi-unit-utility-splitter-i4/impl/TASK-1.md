<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i4
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i4/brief.md
  - .planning/epics/multi-unit-utility-splitter-i4/tasks/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i4/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 퇴실 페이지 두 달 나눔·30일 고정 상한·날짜 글자 칸 검사·안내 문자·`span` 과 파생 이벤트(UX-i4-01)

## 판정 요약

- 만드는 것: TASK-0a 가 남긴 스텁 본문을 채우고(`isIsoDate`·`prevMonthStart`·`monthSegments`·`moveoutSpan`·`segmentBasisLabel`·`markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams`), `calcMoveout` 이 날짜 꼴·범위·touched 를 판정해 달 구간 목록과 30일 고정 상한을 계산하게 한다. `/moveout` 은 날짜 글자 칸·칸 아래 오류 문장·격월 도움말·구간 줄·상한 문장·두 달 안내 문자·계산 방법 두 줄을 보이고, `moveout_calc_complete` 를 span 값별 한 번으로 바꾸며 파생 이벤트 셋(`moveout_calc_two_month`·`moveout_two_month_notice_copy`·`moveout_calc_pricing_view`)을 낸다. 영향 파일 10개, batch 3개.
- 지금 판정할 것(무인 모드라 가장 관습적인 쪽으로 정했고, 아래 둘은 task 2절·ADR-0004 6절 원문과 다르게 가므로 사람이 먼저 본다):
  1. 안내 패널 `twoMonthSent` 선택 칸을 만들지 않는다. task 2절(`moveout-notice-panel.tsx`(`twoMonthSent` 선택 칸))과 ADR-0004 6절 `MoveoutNoticePanelProps { text: string | null; params; twoMonthSent? }` 는 패널이 이벤트를 직접 보내는 꼴이다. 그런데 지금 코드의 패널은 `{ text: string; onCopied: () => void }` 이고 이벤트는 `MoveoutCalculator` 가 `onCopied` 안에서 보낸다(Read 확인, ADR 이 3차 꼴을 잘못 옮긴 것으로 본다). `twoMonthSent` 를 prop 으로 내리면 렌더 때 값이 박혀 복사 성공 시점의 값과 어긋날 수 있다. 그래서 패널은 고치지 않고 `MoveoutCalculator` 의 `onCopied` 가 복사 성공 순간에 ref 를 읽어 `moveout_notice_copy` 와 `moveout_two_month_notice_copy` 를 같이 보낸다. 인수 시험은 DOM 과 이벤트로만 보므로 영향이 없다.
  2. 영향 파일에 `apps/web/components/moveout-utility-group.tsx` 를 더한다. 격월 도움말(`i4.01.month_share_hint`)이 붙는 「이 호실 한 달 몫(원)」 칸이 이 파일에 있고 TC-i4-001 이 그 도움말의 `id` 와 한 달 몫 칸의 `aria-describedby` 를 본다. task 2절 목록에 없었다.
  3. (가정) 시험과 명세가 어긋난 곳은 없다. TC 기대값(구간 근거 글·금액·안내 문자 열 줄·여덟 줄·이벤트 params)을 UX-i4-01 예시 문구와 ADR 2절 계산으로 다시 맞춰 봤고 모두 같았다(60,999 = 20,333+40,666 포함).
  4. (가정) brief 4.1 의 「호실 이름·퇴실일 줄」「일할 시작일·기준 일수 줄」은 두 칸이 한 줄인 배치로 읽히나 3차 구현은 칸마다 한 열로 쌓았다(`moveout-calculator.tsx` 227~303행). 배치는 바꾸지 않고 오류 문장을 해당 칸 바로 아래에 둔다. 4.6 DESIGN.md(2px error 테두리·아이콘·문장, 구간 몫 16px 700, 합계 20px, 상한 문장은 ink 와 정보 아이콘, 새 토큰 없음)와는 다른 곳이 없다.
  5. (가정) touched 는 blur 때 true 가 되고 되돌리지 않는다(ADR 2절 문구 그대로). 한 번 떠난 칸을 다시 고치는 도중 덜 쓴 값에 오류가 깜박일 수 있다.
  6. (가정) 상한 문장은 상한이 걸린 공과금 몫 금액 줄 바로 위마다 하나씩 둔다(둘 다 걸리면 `i4.01.cap_note` 둘). 안내 문자의 상한 줄은 하나다.
- 남은 위험: V1 은 에뮬레이터 없이 워커 환경에서 돈다(`test/acceptance/global-setup.ts` 가 `FIRESTORE_EMULATOR_HOST` 없으면 바로 끝남). V2·V3·V6(Playwright)은 `webServer` 가 `build:acceptance`·`serve` 를 띄우고 Chromium 이 있어야 해서 워커에서 못 돌 수 있다(퇴실 시험은 에뮬레이터를 쓰지 않는다). 못 돌리면 사유를 6절에 적고 V4·`tsc`·빌드로 받는다. `verify_gate_mapping.py` 는 task V 줄이 `V1 (integration, ...)` 꼴이라 V 를 못 읽어 `GATE_MAPPING=skipped` 이고(TASK-0a 와 같은 현상, task 파일은 이 단계가 고치지 않는다) 4절이 V1~V9 아홉을 모두 덮는지 손으로 확인했다. 날짜 칸을 글자 칸으로 바꾸면 모바일 달력 선택기를 잃고, `moveout_calc_complete` 수가 배포일 앞뒤로 달라진다(task N절). batch 1·2 만 보면 두 달 결과에 「기준 null일」 이 나오고 3차 날짜 오류 문장이 안 뜨는 중간 상태라 batch 3 전에는 배포하지 않는다. batch 3 은 200줄을 넘긴다(3절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면·뷰를 띄우지 않는다. 기존 `/moveout` 한 페이지 안의 입력 칸·결과 줄·문장을 바꾸는 task 라 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다(UXDR-0003 이 이미 한 페이지로 정했다). 결함 수정 task 가 아니라 근본 원인 표는 뺐다.
- A2: 입력은 task 명세, brief, `context/TASK-1.md`, 직전 impl 문서와 인수 시험 파일이다. TC 원문의 구체값은 시험 파일에서 읽어 아래 작성 요령에 옮겼다. 시험 파일(`apps/web/test/acceptance/**`·`apps/web/e2e/**`)은 QA 소유라 고치지 않는다.
- A3: `lib/ux-keys.ts`·`lib/analytics.ts` 타입·settlement 관련 파일은 범위 밖이다. 새 Key 7개와 이벤트 타입 셋은 TASK-0a 가 이미 더했다(`uxKeys.multiUnitUtilitySplitterI401MoveoutDateError` 등, `analytics.ts` 29~67행 Read 확인).
- A4: `MoveoutError` 의 `date_out_of_range` 는 batch 1 에서 `calcMoveout` 이 더는 만들지 않게만 하고 타입에서는 batch 3 에서 뺀다. 지금 `moveout-calculator.tsx` 143행이 `error.kind === "date_out_of_range"` 로 비교해서, 타입에서 먼저 빼면 batch 1 의 `tsc` 가 깨진다. batch 3 이 그 줄을 지우며 타입도 함께 뺀다.
- A5: `isDateOutOfRange` 는 batch 1 에서 지운다. `fillStartDate`·`firstDayOfMonth` 는 이미 퇴실일이 올바른 날짜일 때만 채우므로(`parseDate` 판정) 바꾸지 않는다.
- A6: 날짜 판정은 `parseDate`(UTC, 정규식과 되돌려 읽기 대조)를 그대로 쓴다. `isIsoDate` 는 `parseDate(value) !== null` 이다.
- A7: 구간 몫은 정수 연산이다. `Math.floor(a / b)` 대신 `(a - (a % b)) / b` 로 나눈다. 눈금 방식 몫 계산은 3차 그대로다.
- A8: 오류 배열 순서는 눈금 오류(공과금 순), 퇴실일 꼴, 일할 시작일 꼴, 범위 오류 순이다. 범위 오류는 두 날짜가 모두 올바를 때만 하나 내고 `moveout_before_start` 와 `start_too_early` 는 동시에 성립하지 않는다.
- A9: `moveout_calc_complete` 를 「실제로 보낸」 순간은 동의가 granted 이고 span 이 처음이라 `track` 을 부른 순간으로 본다. 측정 ID 가 빌드에 없으면 `track` 이 버리지만 표지(`markMoveoutCalc`)는 쓴다.
- A10: 새 요소의 서식은 3차 클래스 재료를 쓴다. 날짜 오류는 `MoveoutFieldError`와 `errorBorderClass`, 격월 도움말은 `text-label break-keep text-ink-muted`, 구간 몫은 `text-body font-bold tabular-nums`, 계산 예시 작은 글은 `text-label text-ink-muted tabular-nums`, 상한 문장은 정보 아이콘(원 안에 i, `aria-hidden`, 20px)과 `text-label text-ink`. 새 토큰·`...`·화살표·hex 를 쓰지 않는다(`ui_lint`).

## 2. 영향 파일

모든 경로는 이 worktree 에서 Read 로 실재를 확인했다(qmd 색인이 비어 있고 graphify 연결이 끊겨 단일 파일 Read·Grep 으로 찾았다). 신규 파일은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/moveout.ts` | 수정 | 스텁 넷 채우기, `calcMoveout` 이 날짜 꼴·범위·touched·달 구간·상한을 판정, `isDateOutOfRange` 삭제(batch 3 에서 `MoveoutError` 의 `date_out_of_range` 도 삭제) | read |
| `apps/web/lib/moveout.test.ts` | 수정 | `date_out_of_range` 기대(298·304·344행)와 `incomplete` 표의 날짜 두 줄(371·372행)을 새 판정으로 고치고 두 달·상한·touched·`isIsoDate` 경계를 더한다 | read |
| `apps/web/lib/moveout-notice.ts` | 수정 | `buildMoveoutNotice` 를 두 달 본문 틀·상한 줄로, `segmentBasisLabel` 채우기 | read |
| `apps/web/lib/moveout-notice.test.ts` | 수정 | 두 달·상한·둘 다 본문과 `segmentBasisLabel` 시험 더하기. 3차 한 달 시험은 그대로 | read |
| `apps/web/lib/moveout-analytics.ts` | 수정 | `markMoveoutCalc`·`hasRecentMoveoutCalc`·`moveoutCalcParams` 채우기 | read |
| `apps/web/lib/moveout-analytics.test.ts` | 수정 | 표지 30분 경계·`moveoutCalcParams` 시험 더하기 | read |
| `apps/web/components/pricing-view.tsx` | 수정 | source moveout 마운트 때 `hasRecentMoveoutCalc()` 면 `moveout_calc_pricing_view` 한 번 | read |
| `apps/web/components/moveout-calculator.tsx` | 수정 | **화면 batch(3)**. 날짜 글자 칸·blur touched·칸 아래 오류·구간 줄·합계 라벨·상한 문장·span 별 이벤트·복사 파생 이벤트, 3차 `i3.01.date_error` 요소와 `date_out_of_range` 비교 삭제 | read |
| `apps/web/components/moveout-utility-group.tsx` | 수정 | **화면 batch(3)**. 거주 일수 방식 한 달 몫 칸 아래 격월 도움말과 `aria-describedby` | read |
| `apps/web/app/moveout/page.tsx` | 수정 | **화면 batch(3)**. 계산 방법 둘째 줄 바꿈, 넷째 줄 새로(UX-i4-01 3절) | read |

**손대지 말 것**
- `apps/web/components/moveout-notice-panel.tsx`: 판정 요약 1. 복사 성공 시 `onCopied` 만 부르는 3차 꼴을 그대로 둔다(`twoMonthSent` 를 더하지 않는다).
- `apps/web/lib/ux-keys.ts`(특히 `multiUnitUtilitySplitterI301DateError` 항목은 지도에 남긴다), `apps/web/lib/analytics.ts`, `apps/web/lib/settlement-file.ts`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/settlement/**`(TASK-2). `components/moveout-calculator.tsx` 가 `./settlement/bottom-dock`·`./settlement/unit-row` 를 import 하는 것은 그대로 둔다.
- `apps/web/test/**`·`apps/web/e2e/**`(QA 소유), `.github/`·`apps/web/package.json`·시험 설정, 사이트맵·llms.txt·`/moveout` 의 title·description·h1·JSON-LD.
- 3차 한 달 결과(10,000원·10,333원, 「기준 <n>일」 줄)와 3차 안내문 본문, 눈금 방식 계산, `moveoutParams`(3차 이벤트용), `moveout_view`·`moveout_organic_view` 효과, 퇴실 입력을 저장하지 않는 것(`localStorage`·`sessionStorage` 는 `lib/moveout-analytics.ts` 에만).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 달 구간·날짜 검사·30일 고정 상한을 `calcMoveout` 에 채운다 | `apps/web/lib/moveout.ts`, `apps/web/lib/moveout.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 와 `cd apps/web && npx vitest run test/acceptance/i4-moveout.test.ts -t "i4-00[23]"` 로 TC-i4-002·003 확인(007·014 는 batch 2 전이라 아직 red 가 정상). 결함 종류 다섯 중 경계값·단위 변환·판정 순서·null 빈값을 새로 쓰거나 고치므로 `lib/moveout.test.ts` 를 같은 batch 에 둔다 |
| 2 | 안내 문자 본문·표지·이벤트 params 와 가격 화면 표지 읽기 | `apps/web/lib/moveout-notice.ts`, `apps/web/lib/moveout-notice.test.ts`, `apps/web/lib/moveout-analytics.ts`, `apps/web/lib/moveout-analytics.test.ts`, `apps/web/components/pricing-view.tsx` | 같은 래퍼 한 줄과 `npx vitest run test/acceptance/i4-moveout.test.ts` 로 TC-i4-007·014(vitest) 확인. 판정(본문 줄 구성·30분 경계)을 새로 쓰므로 두 `lib/*.test.ts` 를 같은 batch 에 둔다 |
| 3 | **화면**: 퇴실 페이지 날짜 글자 칸·오류 문장·구간 줄·상한 문장·이벤트 배선·계산 방법 | `apps/web/components/moveout-calculator.tsx`, `apps/web/components/moveout-utility-group.tsx`, `apps/web/app/moveout/page.tsx`, `apps/web/lib/moveout.ts`(`MoveoutError` 의 `date_out_of_range` 한 줄만 삭제) | 같은 래퍼 한 줄, 그 뒤 4절 V1~V9 전체. 이 batch 는 새 판정을 쓰지 않는다(판정은 batch 1·2 의 순수 함수가 받는다). 화면에서 Playwright 로만 닿는 부분은 TC-i4-001·004·005·006·008·011~014 가 받는다 |

게이트 규칙: 게이트는 위 래퍼 한 줄로 돌린다(`~` 는 절대 경로로 풀지 않는다). 래퍼는 `npm ci --prefer-offline` → `eslint .` → `tsc --noEmit` → vitest(`test/acceptance/**`·`e2e/**` 제외) → `npm run build` 를 돈다. 인수 vitest 는 래퍼가 제외하므로 batch 1·2 끝에 `cd apps/web && npx vitest run test/acceptance/i4-moveout.test.ts` 를 직접 돌린다.

분할 근거: batch 1 은 계산·판정, batch 2 는 안내문·이벤트 보조 함수와 그 시험(5파일, 약 190줄), batch 3 은 화면 컴포넌트 하나라 칸·오류·구간 줄·이벤트를 가르지 않는다(`skills/commit/SKILL.md` 「UI 커밋 단위」). `moveout-calculator.tsx` 가 220~260줄 바뀌어 200줄 상한을 넘기지만 3 batch 안(오케스트레이터 요구)에서 한 컴포넌트 상태를 같이 쓰므로 한 커밋으로 둔다. 구간 줄·상한 문장은 같은 파일 안 하위 컴포넌트로 그린다.

커밋 메시지 안:
- batch 1: `feat: 퇴실 계산이 두 달 구간·날짜 검사·30일 고정 상한을 판정한다`
- batch 2: `feat: 퇴실 안내 문자에 두 달 구간과 상한 줄을 담고 계산 표지를 남긴다`
- batch 3: `feat: 퇴실 페이지에 날짜 글자 칸·구간 줄·상한 문장과 두 달 이벤트를 단다`

### Batch 1 작성 요령 (`lib/moveout.ts`)

- `isIsoDate(value)`: `parseDate(value) !== null`.
- `prevMonthStart(date)`: `parseDate` 가 null 이면 `""`. 아니면 `Date.UTC(연, 월-1-1, 1)` 의 `toISOString().slice(0, 10)`. `'2026-12-10'→'2026-11-01'`, `'2027-01-05'→'2026-12-01'`.
- `monthSegments(start, end)`: 둘 다 `isIsoDate` 이고 `start <= end` 가 아니면 `[]`. 같은 달이면 `[{ month: end.slice(0,7), start, end, days: occupiedDays(start, end) }]`. `start.slice(0,7) === prevMonthStart(end).slice(0,7)` 이면 둘: 앞 달 `{ month: start.slice(0,7), start, end: <start 달 말일>, days }` 와 퇴실 달 `{ month: end.slice(0,7), start: firstDayOfMonth(end), end, days }`(말일은 `` `${start.slice(0,8)}${String(daysInMonth(start)).padStart(2,"0")}` ``). 그 밖은 `[]`. 반환 객체는 네 칸뿐이다(TC-002 가 `toEqual`).
- `moveoutSpan(result)`: `result.span`.
- `daysShare(utility, input)` 를 구간 기준으로 다시 쓴다. `monthShare` 가 null 이거나 0 이하면 null. `segments = monthSegments(...)` 마다 `basisDays = input.dayRule === "actual" ? daysInMonth(seg.start) : FIXED_BASIS_DAYS`, `rawAmount = floorDiv(monthShare * days, basisDays)`, `capped = input.dayRule === "fixed30" && days > FIXED_BASIS_DAYS`, `amount = capped ? monthShare : rawAmount`. 공과금 몫: `occupiedDays` 는 구간 days 합, `basisDays` 는 구간 하나면 그 구간 값 둘이면 null, `span` 은 구간 수가 2 면 `"two_month"`, `capped` 는 구간 하나라도, `amount` 는 구간 amount 합. 구간이 비면 null(방어).
- `calcMoveout(input, opts)`: 둘째 인자 `touched` 기본 `{ moveoutDate: true, startDate: true }`. 판정 순서는 A8. 퇴실일 꼴은 두 방식 모두, 시작일 꼴과 범위는 `basis === "days"` 일 때만 본다. 비지 않았는데 `isIsoDate` 가 아니고 `touched` 가 true 인 칸만 `date_format`. 오류가 없으면 퇴실일이 올바르지 않거나(빈 칸·덜 쓴 값) 거주 일수 방식에서 시작일이 올바르지 않을 때 `incomplete`. ok 결과의 `span` 은 `shares` 에 `two_month` 가 있으면 `two_month`, `capped` 는 `shares` 하나라도.
- 지울 것: `isDateOutOfRange`. 지키는 것: `MoveoutError` 타입의 `date_out_of_range` 줄과 주석은 batch 3 이 지운다(A4).
- `lib/moveout.test.ts`: 아래 시험 이름은 한국어 완결 문장으로 쓴다. 기존 시험 가운데 바뀌는 곳은 「날짜 오류」 describe(2026-11-30·2027-01-05 `date_out_of_range`), 「판정 순서」 마지막 시험(2026-11-30, 기대 `[{ kind: "moveout_before_start" }]`), 「빈 입력」 표의 2026-02-30·2026-12-1 두 줄(기본 touched 로는 이제 `date_format` 이라 표에서 빼 아래 touched 시험으로 옮긴다)이다.
  - 두 달 몫: 시작일 2026-11-21 퇴실일 2026-12-10 한 달 몫 31,000 당월 일수는 구간 `[2026-11 10일 ÷30 10,333, 2026-12 10일 ÷31 10,000]`·합 20,333·`share.basisDays` null·`occupiedDays` 20, 30일 고정은 10,333+10,333=20,666. 앞 달 1일 시작(2026-11-01~12-10)은 31,000+10,000=41,000. 하루씩(2026-11-30~12-01)은 1,033+1,000=2,033. 해 넘김(2026-12-01~2027-01-05)은 31,000+5,000=36,000 이고 구간 달이 `2026-12`·`2027-01`. 윤년(2028-01-31~2028-02-29 당월)은 1,000+31,000=32,000 이고 둘째 구간 `basisDays` 29. 둘 다(전기 31,000·수도 62,000)는 20,333·40,666·합 60,999.
  - 상한: 30일 고정 2026-12-01~12-31 은 `rawAmount` 32,033·`amount` 31,000·`capped` true(공과금·결과 모두). 같은 입력 당월 일수는 31,000 이고 `capped` false. 30일 거주(2026-11-01~11-30, 30일 고정)는 `capped` false·31,000(경계 30). 앞 달 31일(2026-10-01~2026-11-10, 30일 고정)은 앞 구간만 묶여 31,000+10,333=41,333·결과 `capped` true. 눈금 방식은 `span` one_month·`capped` false.
  - 범위: 시작일 2026-11-01 은 통과, 2026-10-31 은 `start_too_early`. 퇴실일 2027-01-05 에서 시작일 2026-12-01 은 통과, 2026-11-30 은 `start_too_early`. 시작 2026-12-10 퇴실 2026-12-09 는 `moveout_before_start`, 같은 날은 하루 거주. 한 달 몫이 비어 있어도 범위 오류가 `incomplete` 보다 먼저다.
  - 꼴: 퇴실일 `2026-12-32`·`2026-02-30`·`2027-02-29`·`20261201`·`2026-1-05` 는 `date_format` field `moveoutDate`, 시작일 `20261201` 은 field `startDate`. 둘 다 틀리면 `[moveoutDate, startDate]` 순서. 눈금 방식에서도 퇴실일 꼴 오류가 나고 시작일 `abc` 는 무시한다. `meter_decreased` 와 함께면 눈금 오류가 앞이다.
  - touched: 퇴실일이 틀리고 `touched.moveoutDate` false 면 `incomplete`, true 면 `date_format`(시작일도 같다). 범위 오류는 `touched` false 여도 난다. 퇴실일 `''` 은 `incomplete`.
  - `isIsoDate` 참 `2026-12-10`·`2028-02-29`, 거짓 `2026-12-32`·`2026-02-30`·`2027-02-29`·`20261201`·`2026-1-05`·`''`. `prevMonthStart('2026-03-31')` 은 `2026-02-01`, 날짜 아님은 `''`. `monthSegments` 는 두 달 이상 앞이나 끝이 앞서면 `[]`, 윤년(2028-02-20~2028-03-05)은 앞 구간 끝 `2028-02-29`·days 10 와 5. `moveoutSpan` 은 두 달 `two_month`, 눈금 `one_month`.

### Batch 2 작성 요령

- `moveout-notice.ts`: `buildMoveoutNotice` 는 `result.span === "two_month"` 면 퇴실일 줄 앞에 `일할 시작일 <첫 거주 일수 몫의 startDate>` 줄을 낸다. 거주 일수 몫의 줄은 머리 `<전기|수도> 거주 일수 기준(<당월 일수|30일 고정>)` 뒤에 한 달이면 3차 그대로 `한 달 몫 <금액>, 거주 <n>일(<시작>~<퇴실>), 기준 <n>일`, 두 달이면 `한 달 몫 <금액>, 거주 <합계>일(<시작>~<퇴실>)` 과 구간마다 `` `${segmentBasisLabel(seg)} ${formatWon(seg.amount)}` ``. 마지막 합계 줄은 둘 다이거나 두 달이면 `퇴실 몫 합계 <금액>`, 아니면 `퇴실 몫 <금액>`. `result.capped` 면 `MOVEOUT_REFERENCE_NOTE` 바로 앞에 `FIXED30_CAP_NOTE` 한 줄. `segmentBasisLabel(segment)` 는 `` `${Number(segment.month.slice(5))}월 ${segment.days}일 ÷ ${segment.basisDays}일` `` 이다(`'11월 10일 ÷ 30일'`, 해 넘김 `'1월 5일 ÷ 31일'`).
  - TC-i4-007·008 이 줄 전체 일치로 보는 본문: 두 달 당월은 열 줄 `102호 퇴실 공과금 정산 안내`·`일할 시작일 2026-11-21`·`퇴실일 2026-12-10`·`수도 거주 일수 기준(당월 일수)`·`한 달 몫 31,000원, 거주 20일(2026-11-21~2026-12-10)`·`11월 10일 ÷ 30일 10,333원`·`12월 10일 ÷ 31일 10,000원`·`퇴실 몫 합계 20,333원`·참고 문장·`계산한 곳 <url>`. 상한은 여덟 줄 `102호 퇴실 공과금 정산 안내`·`퇴실일 2026-12-31`·`수도 거주 일수 기준(30일 고정)`·`한 달 몫 31,000원, 거주 31일(2026-12-01~2026-12-31), 기준 30일`·`퇴실 몫 31,000원`·`30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.`·참고 문장·`계산한 곳 <url>`.
- `moveout-notice.test.ts`: 위 두 본문을 `toEqual` 줄 배열로 보고, 두 달 30일 고정(구간 둘 다 `÷ 30일 10,333원`·합계 20,666), 두 달 둘 다(전기 31,000·수도 62,000: `전기 몫 20,333원`·수도 구간 `20,666원`·`20,000원`·`수도 몫 40,666원`·`퇴실 몫 합계 60,999원`, `퇴실 몫 <금액>` 단독 줄 없음), 상한이 걸린 공과금이 하나여도 상한 줄이 한 번뿐인 것, 한 달·당월 결과에는 상한 줄·`일할 시작일` 줄이 없는 것, `segmentBasisLabel` 세 경우를 본다. 3차 시험은 그대로 둔다.
- `moveout-analytics.ts`: `markMoveoutCalc(now)` 는 `sessionStorage.setItem(MOVEOUT_CALC_MARK_KEY, now.toISOString())` 를 `try`/`catch` 로 감싼다(`markMoveoutReferral` 과 같은 꼴). `hasRecentMoveoutCalc(now)` 는 표지가 없거나 읽기 실패·날짜 아님이면 false, 시각 차가 0 이상 `MOVEOUT_REFERRAL_TTL_MS` 이하이면 true 이고 표지를 지우지 않는다. `moveoutCalcParams(input, result)` 는 `{ ...moveoutParams(input), span: result.span }`.
- `moveout-analytics.test.ts`(`@vitest-environment jsdom` 이미 있음): 표지 없음 false, 정확히 30분 true·1ms 뒤 false, 읽은 뒤에도 표지가 남음, 날짜 아닌 글자 false, 저장소 거부에도 예외 없음(기존 `vi.spyOn(Storage.prototype, ...)` 꼴), `moveoutCalcParams` 는 눈금 입력 `{ basis: "meter", utility, span: "one_month" }`(`day_rule` 없음), 두 달 거주 일수 입력 `{ basis: "days", utility: "water", day_rule: "actual", span: "two_month" }` 이고 호실 이름·날짜·금액이 없다.
- `pricing-view.tsx`: `source === "moveout"` 분기에서 기존 두 `track` 다음 줄에 `if (hasRecentMoveoutCalc()) track({ name: "moveout_calc_pricing_view", params: {} });` 를 더한다. `source` 가 없는 마운트는 3차 그대로다. `PricingView()` 꼴은 그대로 둔다(ADR 2절 3차 발견 처리).

### Batch 3 작성 요령 (화면)

`moveout-calculator.tsx`:
- 상태: `touched: DateTouch` 상태 하나(처음 둘 다 false). `outcome` 은 `useMemo(() => calcMoveout(input, { touched }), [input, touched])`. 퇴실일 칸 `onBlur` 가 `moveoutDate` 를, 시작일 칸이 `startDate` 를 true 로 한다. `changeMoveoutDate` 의 자동 채움은 그대로(`fillStartDate`). `date_out_of_range` 비교·`dateOutOfRange`·`dateErrorId`·`DATE_ERROR` 상수·`uxKeys.multiUnitUtilitySplitterI301DateError` 사용을 모두 지운다.
- 날짜 칸 둘: `type="text"`, `autoComplete="off"`, `inputMode` 를 주지 않는다. `placeholder` 는 퇴실일 `2026-12-10`, 시작일 `2026-12-01`(`toHaveAttribute` 단언). 값은 글자 그대로 `input.moveoutDate`·`input.startDate` 에 넣고 고치지 않는다. Key 는 3차 `i3.01.moveout_date`·`i3.01.start_date` 그대로.
- 오류 문장: `errors` 에서 퇴실일 칸 몫(`date_format` field `moveoutDate` 또는 `moveout_before_start`)과 시작일 칸 몫(`date_format` field `startDate` 또는 `start_too_early`)을 하나씩 뽑는다. 있으면 그 칸에 `aria-invalid`·`aria-describedby`·`errorBorderClass` 를 주고 칸 바로 아래에 `MoveoutFieldError`(`uxKeys.multiUnitUtilitySplitterI401MoveoutDateError` / `I401StartDateError`)를 둔다. 문구(brief 4.1 원문 그대로):
  - 날짜 꼴(두 칸 같음): `날짜 꼴이 맞지 않거나 달력에 없는 날짜입니다. 2026-12-10 같은 꼴로 달력에 있는 날짜를 넣어 주세요.`
  - 퇴실일 순서: `퇴실일이 일할 시작일보다 앞섭니다. 일할 시작일과 같거나 그 뒤 날짜를 넣어 주세요.`
  - 시작일 범위: `일할 시작일이 너무 이릅니다. 퇴실일이 속한 달이나 그 앞 달의 날짜를 넣어 주세요.`
  - 요소의 글자는 문장뿐이다(`toHaveText` 가 정확히 맞춘다). 아이콘은 `MoveoutFieldError` 가 이미 `aria-hidden` 으로 그린다.
- 결과 면(`aria-live="polite"` 요소와 `blocked`·`empty` 분기는 그대로. 오류가 있으면 금액·구간 줄·빈 문장 모두 없다). `MoveoutResultRows` 를 span 으로 가른다.
  - 한 달(`result.span === "one_month"`): 3차 그대로 공과금마다 `거주 <n>일`(옆 `<시작>~<퇴실>`, Key `i3.01.result_days`)·`기준 <n>일`(옆 `<한 달 몫>원 × <n>일 ÷ <기준>일`, Key `i3.01.result_basis_days`, 기준은 `share.basisDays`) 줄. 상한이 걸린 공과금(`share.capped`)이면 몫 금액 줄 바로 위에 상한 문장. 금액은 한 달 몫이다.
  - 두 달: 맨 위에 거주 일수 줄 하나(`거주 <합계>일`, 옆 `<시작>~<퇴실>`, Key `i3.01.result_days`). 공과금마다 구간 줄 둘(앞 달, 퇴실 달) 그 아래 상한 문장(걸린 때만)과 몫 줄. 구간 줄은 `data-ux-key` `i4.01.segment_row` 컨테이너 하나이고 왼쪽 위 `<span data-ux-key=segment_basis>` 에 `segmentBasisLabel(segment)`, 그 아래 작은 글 `<한 달 몫>원 × <n>일 ÷ <기준>일`(Key 없음), 오른쪽 `<span data-ux-key=segment_share>` 에 `formatWon(segment.amount)`. 구간 줄 사이는 `divide-y divide-divider`. `i3.01.result_basis_days` 요소는 그리지 않는다. 공과금 하나면 몫 줄 라벨 `<호실> 퇴실 몫 합계`(Key `i3.01.result_share`, 호실 이름이 비면 `퇴실 몫 합계`). 둘 다면 공과금마다 `<전기|수도> 몫`(`i3.01.result_share`)과 맨 아래 `<호실> 퇴실 몫 합계`(`i3.01.result_total`)다.
  - 상한 문장: `FIXED30_CAP_NOTE` 글을 `i4.01.cap_note`(`uxKeys.multiUnitUtilitySplitterI401CapNote`)에 단 `<p>` 에 정보 아이콘(`aria-hidden`)과 `<span>` 문장을 둔다. 문장은 `30일 고정 기준이라 한 달 몫을 넘지 않게 묶었습니다.` 뿐이고 금액(`32,033원` 등)은 화면 어디에도 쓰지 않는다(TC-006 이 본문에 없음을 본다).
- 이벤트(동의 뒤에만, `track` 그대로): `sentSpansRef = useRef(new Set<MoveoutSpan>())`·`twoMonthSentRef = useRef(false)`. 효과 하나가 `granted && outcome.ok` 이고 `moveoutSpan(outcome.result)` 가 `sentSpansRef` 에 없으면 span 을 넣고 `track({ name: "moveout_calc_complete", params: moveoutCalcParams(input, outcome.result) })`, 바로 `markMoveoutCalc()`, `two_month` 면 `twoMonthSentRef.current = true` 와 `track({ name: "moveout_calc_two_month", params: { utility: input.utility, day_rule: input.dayRule } })`. 의존성은 `[granted, outcome, input]`. 동의 전에는 집합에 넣지 않으므로 동의가 granted 로 바뀐 순간 지금 결과의 span 으로 한 번 난다(동의 전 입력 이력은 보내지 않는다). 기존 `calcSentRef` 는 지운다.
- 복사: `MoveoutNoticePanel` 의 `onCopied` 가 `track({ name: "moveout_notice_copy", params: moveoutParams(input) })` 뒤에 `twoMonthSentRef.current` 가 true 면 `track({ name: "moveout_two_month_notice_copy", params: moveoutParams(input) })` 를 같은 params 로 보낸다. `moveout_notice_copy` params 에 `span` 이 없는 것은 3차 그대로다. 동의 전 복사는 `track` 이 버리고 `twoMonthSentRef` 도 false 라 둘 다 없다.
- `moveout-utility-group.tsx`: 거주 일수 방식 분기의 한 달 몫 입력에 `aria-describedby={hintId}` 를 주고 입력 아래에 `<p id={hintId} data-ux-key={uxKeys.multiUnitUtilitySplitterI401MonthShareHint} className="text-label break-keep text-ink-muted">격월 고지서면 두 달 치 호실 몫의 절반을 넣어 주세요.</p>`. `hintId = `${id}-share-hint``. 공과금마다(묶음마다) 늘 보인다.
- `app/moveout/page.tsx` 「계산 방법」: 둘째 줄을 `거주 일수: 이 호실 한 달 몫에 거주 일수를 곱하고 기준 일수로 나눕니다. 시작일과 퇴실일을 모두 셉니다. 기간이 앞 달부터 이어지면 달마다 나눠 계산하고 더합니다.` 로 바꾸고 셋째 줄(원 단위 아래) 뒤에 `30일 고정 기준에서는 한 달 구간의 몫이 한 달 몫을 넘지 않게 묶습니다.` 를 넷째 줄로 더한다.
- `moveout.ts`: `MoveoutError` 의 `{ kind: "date_out_of_range" }` 줄(과 앞 줄 끝 `|`)을 지운다.

## 4. 검증 매핑

게이트 값은 `integration` 이 task 원문의 (integration, vitest·Playwright) 표기를 따른 것이다. 실행 가능성은 시나리오 칸 끝에 적었다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `cd apps/web && npx vitest run test/acceptance/i4-moveout.test.ts`: TC-i4-002·003(batch 1 끝), TC-i4-007·014 vitest(batch 2 끝)가 green. 실행 가능: 에뮬레이터 없이 돈다(`global-setup.ts` 가 호스트 없으면 반환). 워커가 직접 돌린다 | 검증의 tc_runners vitest 인수 시험 실행에서 TC-i4-002·003·007 이 green 이다(TC-014 를 vitest 로 나눴으면 그것도). 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i4-moveout.test.ts"`. |
| V2 | 1, 2 | unit | `lib/moveout.test.ts`: 꼴 오류가 touched false 면 `incomplete`·true 면 `date_format`, 범위 오류는 touched 와 무관, 오류 종류로 화면이 문장을 붙일 칸이 정해진다. `lib/moveout-notice.test.ts`: 두 달·상한 본문 줄 전체와 `segmentBasisLabel` 이 TC-008 이 보는 줄과 같다 | 검증의 tc_runners Playwright 실행에서 TC-i4-001·004·005·006·008 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout.spec.ts"`. |
| V2 | 3 | integration | `e2e/acceptance/i4-moveout.spec.ts` 의 TC-001(구간 줄·합계·도움말 id 연결·글자 칸·자리 표시·시작일 덮어쓰지 않음)·004(범위 오류 칸 아래 문장·`aria-invalid`·막힘)·005(blur 뒤 꼴 오류, 고치면 바로 사라짐)·006(상한 문장·31,000원·안내 문자 여덟 줄)·008(복사 열 줄·`복사했습니다`). 실행 가능성: Playwright 의 `webServer`(`build:acceptance`·`serve`)와 Chromium 이 필요해 워커에서 못 돌 수 있다. 못 돌리면 6절에 사유를 적는다 | 검증의 tc_runners Playwright 실행에서 TC-i4-001·004·005·006·008 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout.spec.ts"`. |
| V3 | 2 | unit | `lib/moveout-analytics.test.ts`: `moveoutCalcParams`(눈금·두 달 거주 일수, 개인 값 없음)와 `hasRecentMoveoutCalc` 30분 경계가 EVT-01·06 판정 입력이다 | 같은 실행에서 TC-i4-011(EVT-01·03)·TC-i4-012(EVT-02·05)·TC-i4-013(EVT-04)·TC-i4-014(EVT-06)가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout-events.spec.ts"`. |
| V3 | 3 | integration | `e2e/acceptance/i4-moveout-events.spec.ts` 의 TC-011(span 별 한 번·두 달 이벤트·`muus.moveout_calc.v1`·동의 뒤 따라잡기·params 에 개인 값 없음)·012(복사 이벤트 둘, 한 달만이면 하나, 복사 실패·동의 전 없음)·013(3차 그대로, 현재 green)·014(가격 화면 30분 표지). 실행 가능성은 V2 와 같다 | 같은 실행에서 TC-i4-011(EVT-01·03)·TC-i4-012(EVT-02·05)·TC-i4-013(EVT-04)·TC-i4-014(EVT-06)가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i4-moveout-events.spec.ts"`. |
| V4 | 1, 2 | unit | `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts`. 두 달·해 넘김·상한·touched·`isIsoDate` 경계(윤년 2028-02-29, 2026-02-30)는 batch 1 작성 요령의 케이스. 실행 가능: 래퍼 gates 가 같은 vitest 를 돈다 | `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts` 가 green 이고 두 달·해 넘김·상한·touched·`isIsoDate` 경계(윤년 2028-02-29, 2026-02-30)를 각각 본다. `git grep -n "date_out_of_range" -- apps/web/lib apps/web/components apps/web/app` 의 결과가 없다. |
| V4 | 3 | static | `git grep -n "date_out_of_range" -- apps/web/lib apps/web/components apps/web/app` 결과 0줄(batch 3 에서 타입·calculator 비교를 지운 뒤) | `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts` 가 green 이고 두 달·해 넘김·상한·touched·`isIsoDate` 경계(윤년 2028-02-29, 2026-02-30)를 각각 본다. `git grep -n "date_out_of_range" -- apps/web/lib apps/web/components apps/web/app` 의 결과가 없다. |
| V5 | 3 | static | `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/components apps/web/app` 0줄, `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/lib/ux-keys.ts` 1줄 이상 | `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/components apps/web/app` 의 결과가 없고 `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/lib/ux-keys.ts` 는 한 줄 이상이다(지도에는 남고 화면에서만 뗀다, ADR-0004 2절). |
| V6 | 3 | integration | Playwright `e2e/acceptance`(TC-i4-009 제외)와 vitest `test/acceptance`(`i4-settlement-month.test.ts` 제외) 전체 green. vitest 쪽은 에뮬레이터 없이 돌고 Playwright 쪽은 V2 와 같은 제약. 3차 e2e 는 날짜 칸에 `fill` 만 써서 글자 칸이어도 그대로 돈다 | `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4-009"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i4-settlement-month.test.ts'"` 에서 실패가 0 이다(1·2·3차 인수 시험, TASK-0d 가 고친 TC-i3-002·004·012 포함). |
| V7 | 3 | static | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0. 실행 가능: 로컬 빌드와 스크립트뿐. 새 클래스는 A10 재료만 쓴다 | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V8 | 1, 2, 3 | static | 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 를 batch 끝마다 돌려 `GATE_VERIFY_RESULT=green`. 마지막 batch 뒤 `npm --prefix apps/web ci && npm --prefix apps/web run build`. 실행 가능: 이 worktree 에서 `npm ci` 가 필요할 수 있다 | `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V9 | 3 | static | `git grep -n -E "localStorage\|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/components/pricing-view.tsx apps/web/app/moveout` 0줄. `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 에 settlement 세 경로가 없다(이 impl 문서를 담은 `.planning/` 경로는 판정에서 뺀다) | `git grep -n -E "localStorage\|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/components/pricing-view.tsx apps/web/app/moveout` 의 결과가 없고(표지는 `lib/moveout-analytics.ts` 에만 있다), `git diff --name-only epic/multi-unit-utility-splitter-i4...HEAD` 에 `apps/web/lib/settlement-file.ts`·`apps/web/components/settlement-file-bar.tsx`·`apps/web/components/settlement/` 가 없다. |

`device`·`out-of-scope` 를 받은 V 는 없다. 화면 동작 V(V2·V3)는 순수 판정을 `unit` 으로 뽑아 받고 DOM 도달은 `integration` 이 받는다.

## 5. 리스크·트레이드오프

- 리스크 1: batch 1·2 만 놓고 보면 두 달 결과에 「기준 null일」 이 나오고 3차 날짜 오류 문장은 `date_out_of_range` 가 사라져 뜨지 않는다. 대응: 배포·인수 판정은 batch 3 뒤에만 한다. 래퍼 게이트는 batch 마다 green 이어야 한다.
- 리스크 2: batch 3 이 200줄을 넘는다. 대응: 칸·오류·구간 줄·이벤트가 한 컴포넌트 상태를 쓰므로 가르면 중간 커밋이 화면에서 깨진다. 작성 요령을 칸→결과→이벤트 순으로 적었다.
- 리스크 3: span 이 오가는 입력(한 달→두 달→한 달)에서도 `moveout_calc_complete` 는 집합 크기(최대 2)만 난다. 대응: TC-011 이 한 달·두 달·30일 고정·시작일 되돌림을 한 흐름으로 본다.
- 리스크 4: 글자 칸으로 바꿔 모바일 달력 선택기를 잃는다(UXDR-0004 3절 Negative). 대응: 자리 표시·기본 자판·오류 문장으로 꼴을 안내하고 값을 자동으로 고치지 않는다.
- 리스크 5: 인수 시험의 `K4.segmentRow` 개수(공과금 하나 두 달 2, 한 달 0)와 `K3.resultBasisDays` 개수(두 달 0)를 어기기 쉽다. 대응: 두 달 분기에서 `result_basis_days` 를, 한 달 분기에서 `segment_*` 를 그리지 않는다.
- 리스크 6(fan-in): 공용 심볼 수정은 `calcMoveout`·`buildMoveoutNotice`(소비 코드는 `moveout-calculator.tsx` 한 곳, 나머지는 시험), `MoveoutError`(`kind` 비교는 `moveout-calculator.tsx` 한 곳), `MoveoutUtilityGroup`(`moveout-calculator.tsx` 한 곳)이다. 호출자가 5곳 이하이고 `date_out_of_range` 삭제로 깨지는 소비자는 143행 하나라 batch 3 이 같은 커밋에서 지운다. graphify skip 사유: graphify MCP 연결 실패(`CONNECTION_CLOSED`)이고 qmd 색인이 비어 있어 `Grep` 으로 호출 파일을 세었다(대조군: 알려진 호출 `calcMoveout(` 의 파일 `moveout-calculator.tsx` 가 집계에 잡힘).
- 트레이드오프: 판정 요약 1 의 패널 prop 미추가는 ADR 6절 시그니처를 따르지 않는다. 대신 이벤트 판단을 한 컴포넌트에 두어 복사 성공 순간의 ref 를 읽는다. ADR 6절을 고치는 일은 이 task 범위 밖이다. 구간 줄·상한 문장은 새 파일 없이 `moveout-calculator.tsx` 안 하위 컴포넌트로 둔다.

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
| 1 | V1 충족(batch 1 몫) · integration `apps/web/test/acceptance/i4-moveout.test.ts` 를 래퍼 `--only` 로 돌려 TC-i4-002·003 green. TC-i4-007·014 는 batch 2 몫이라 red 가 정상(`buildMoveoutNotice`·`hasRecentMoveoutCalc` 스텁)<br>V2 충족(batch 1 몫) · unit `apps/web/lib/moveout.test.ts`: touched false 면 `incomplete`·true 면 `date_format`, 범위 오류는 touched 와 무관. notice 본문 몫은 batch 2<br>V4 충족(batch 1 몫) · unit `apps/web/lib/moveout.test.ts` green(두 달·해 넘김·상한·touched·`isIsoDate` 윤년 2028-02-29·2026-02-30). `date_out_of_range` git grep 0줄은 batch 3 몫이라 미판정<br>V8 충족 · static 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 전체 `GATE_VERIFY_RESULT=green`(eslint·tsc·vitest·build). `MoveoutError.date_out_of_range` 와 `moveout-calculator.tsx` 143행 비교는 그대로라 tsc·build green | skip: export 시그니처·이름 변경 없음(스텁 네 개는 인자 이름만 `_x` → `x`, `calcMoveout` 둘째 인자 `_opts` → `opts`, 타입 같음). graphify MCP 연결 실패(`CONNECTION_CLOSED`). 대신 `Grep` 으로 `calcMoveout(` 호출 파일 1곳(`components/moveout-calculator.tsx`)을 확인했다. `isDateOutOfRange` 는 export 가 아니라 영향 없음 | 판별자: 상한 판정 `segment.days > FIXED_BASIS_DAYS` 를 `>=` 로 Edit 해 임시로 넣고 `lib/moveout.test.ts` 를 `--only` 로 돌렸다. 「30일 고정 기준에서 정확히 30일을 거주하면 31,000원이고 상한 표시를 켜지 않는다」 한 건이 red(`capped` true), 되돌린 뒤 전체 게이트 green | 테스트: apps/web/lib/moveout.test.ts ← V2·V4 — 케이스 35개 추가(기존 3개 기대값 수정) / 경계값 12·단위 변환 11·판정 순서 3·null 빈값 9·화면 동작 0<br>테스트 이름: 제목 35개 대조, 걸린 것 없음(`date_out_of_range` 가 들어간 옛 제목 둘과 빈 입력 표의 두 줄은 새 판정에 맞춰 바꾸거나 touched 시험으로 옮김)<br>케이스 판단: 시나리오 35개 = 케이스 35개, 모두 V·결함 종류 대응. 구간 달 2026-12·2027-01 확인과 윤년 둘째 구간 기준 일수 29 확인은 같은 입력의 표 케이스와 관측 결과(합계 대 구간 달·기준 일수)가 달라 나눈 채 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · integration `apps/web/test/acceptance/i4-moveout.test.ts` 를 래퍼 `--only` 로 돌려 TC-i4-007·014(vitest)가 green, TC-i4-002·003 도 그대로 green<br>V2 충족(batch 2 몫) · unit `apps/web/lib/moveout-notice.test.ts`: 두 달·상한 본문 줄 전체(TC-008 이 보는 열 줄·여덟 줄과 같은 줄)와 `segmentBasisLabel` 이 green. DOM 도달(Playwright)은 batch 3 몫이라 미실행<br>V3 충족(batch 2 몫) · unit `apps/web/lib/moveout-analytics.test.ts`: `moveoutCalcParams`(눈금·두 달 거주 일수, 개인 값 없음)와 `hasRecentMoveoutCalc` 30분 경계가 green. TC-i4-011~014 의 Playwright 는 batch 3 몫이라 미실행<br>V4 충족(batch 2 몫) · unit 위 두 `lib/*.test.ts` 와 `lib/moveout.test.ts` 가 래퍼 전체 게이트 vitest 에서 green. `date_out_of_range` git grep 0줄은 batch 3 몫이라 미판정<br>V8 충족 · static 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` 전체 `GATE_VERIFY_RESULT=green`(prettier·npm ci·eslint·tsc·vitest·build) | skip: export 시그니처·이름·props 변경 없음(스텁 셋과 `segmentBasisLabel` 은 본문만 채웠고 인자 이름만 `_x` → `x`, 반환 타입 같음. `PricingView()` 꼴도 그대로). graphify MCP 연결 실패(`CONNECTION_CLOSED`). 대신 `Grep` 으로 `components/` 호출을 세었다: `buildMoveoutNotice(` 1곳(`moveout-calculator.tsx`), `hasRecentMoveoutCalc` 1곳(`pricing-view.tsx`, 이번 batch 가 더함), `markMoveoutCalc`·`moveoutCalcParams`·`segmentBasisLabel` 0곳(batch 3 이 연결). 대조군: 알려진 호출 `buildMoveoutNotice(` 가 집계에 잡힘 | 판별자 둘: (1) `hasRecentMoveoutCalc` 의 `<=` 를 `<` 로 Edit — 「정확히 30분이 지난 시각까지는 true」 한 건 red. (2) `buildMoveoutNotice` 합계 라벨 조건에서 `result.span === "two_month"` 를 지움 — 앞 달 31일 두 달 시험(`퇴실 몫 합계 41,333원`)과 두 달 본문 시험 등 3건 red(합쳐 4건 red). 둘 다 되돌린 뒤 전체 게이트 green | 테스트: apps/web/lib/moveout-notice.test.ts ← V2·V4 — 케이스 11개 추가 / 경계값 3·단위 변환 7·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트: apps/web/lib/moveout-analytics.test.ts ← V3·V4 — 케이스 10개 추가 / 경계값 3·단위 변환 2·판정 순서 1·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 21개 대조, 걸린 것 없음(`segmentBasisLabel` 표 제목의 `%s 은 달 일수 ÷ 기준 일수 꼴로 적는다` 는 입력 조건 → 반환값 꼴로 고정)<br>케이스 판단: 시나리오 21개 = 케이스 21개. 분석 이벤트 params 두 케이스(눈금 `day_rule` 없음·두 달 `span`)와 표지 읽은 뒤 유지 한 케이스는 plan 4절 V3 가 판정 입력으로 지목한 것이라 두되, 결함 종류 대응이 약하다(두 달 params 는 단위 변환, 읽은 뒤 유지는 판정 순서로 셈). 둘 다 상한 한 번 케이스는 plan 작성 요령의 「상한이 걸린 공과금이 하나여도」 를 같은 입력(두 공과금 모두 31일)으로는 못 만들어 둘 다 걸린 때 한 번으로 바꿨다(상한은 일수 기준이라 두 공과금이 같이 걸린다)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration `test/acceptance` vitest(`i4-settlement-month.test.ts` 제외)를 에뮬레이터 명령 그대로 돌려 11파일 17건 green(TC-i4-002·003·007·014 vitest 포함)<br>V2 충족 · integration `e2e/acceptance/i4-moveout.spec.ts` 5건 green(TC-i4-001·004·005·006·008)<br>V3 충족 · integration `e2e/acceptance/i4-moveout-events.spec.ts` 4건 green(TC-i4-011·012·013·014)<br>V4 충족 · static `git grep -n "date_out_of_range" -- apps/web/lib apps/web/components apps/web/app` 0줄. unit 세 파일은 래퍼 vitest 에서 green<br>V5 충족 · static `git grep -n "multiUnitUtilitySplitterI301DateError" -- apps/web/components apps/web/app` 0줄, `-- apps/web/lib/ux-keys.ts` 1줄(140행)<br>V6 충족 · integration Playwright `e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i4-009` 46건 green, vitest `test/acceptance`(month 제외) 17건 green<br>V7 충족 · static `npm run build` 뒤 `seo_static.py apps/web/out` `RESULT rc=0 errors=0 warnings=0`, `ui_lint.py apps/web` 출력 없음·종료 0<br>V8 충족 · static 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i4` `GATE_VERIFY_RESULT=green checks=6`(`npm --prefix apps/web ci && npm --prefix apps/web run build` 포함)<br>V9 충족 · static `git grep -n -E "localStorage\|sessionStorage"` 네 경로 0줄, `git diff --name-only origin/epic/multi-unit-utility-splitter-i4...HEAD` 와 작업 트리 변경에 settlement 세 경로 없음<br>화면 캡처(375·1280·다크)는 임시 Playwright 스크립트 실행 권한이 막혀 찍지 못했다. DOM 동작은 위 Chromium 인수 시험으로만 확인 | skip: graph.json 없음(`.planning/graphify-out/` 미존재), MCP `CONNECTION_CLOSED`. 공용 타입 `MoveoutError` 에서 `date_out_of_range` 멤버를 뺐다. `git grep` 으로 세면 `MoveoutError` 사용 파일은 `moveout-calculator.tsx` 한 곳(나머지는 정의 파일), `date_out_of_range` 잔여 참조는 `test/acceptance/i3-moveout.test.ts:96` 주석 하나. 대조군 `calcMoveout(` 은 7파일로 잡힘. `MoveoutUtilityGroup` props 는 바꾸지 않았다 | 판별자 둘: (1) `changeMoveoutDate` 의 `setDateTouched("moveoutDate", false)` 를 지움 — TC-i4-005 가 142행(꼴 오류 문장이 칸을 떠나기 전 0개)에서 red. (2) `dateErrorMessage` 의 범위 오류 칸을 `startDate` 에서 `moveoutDate` 로 바꿈 — TC-i4-004 가 106행(시작일 칸 오류 문장 없음)에서 red. 둘 다 되돌린 뒤 퇴실 Playwright 5건과 래퍼 전체 green | 테스트: 미작성 — 이 batch 가 새로 쓴 화면 동작 판정(오류 종류별 문장을 붙일 날짜 칸, 값을 고치면 touched 를 되돌리고 떠나면 켜기, 한 달·두 달 결과 줄 분기)은 QA 소유 Playwright TC-i4-001·004·005·006 이 실제 협력자로 모든 분기를 밟고, 판별자 둘의 revert-to-red 로 물리는 것을 확인했다. unit 으로 뽑으면 batch 밖 시험 파일이 필요하다. 이벤트 집합 판정은 「쓰지 않는 것」(분석 이벤트) 대상<br>테스트 이름: 새 제목 0개<br>케이스 판단: 새 케이스 0개, 판정마다 지목한 인수 시험 케이스가 위 revert-to-red 로 실제 변이를 문다<br>주석 문체: `moveout-calculator.tsx` CapNote 주석의 「규칙을 알리는 문장」(판단하지 않는 것을 주어로 세움) → 「계산 규칙 안내라서」 로 고침. 그 밖 직역·의인화·자리 0건 |

- 판정 요약 5번 가정과 다르게 갔다. touched 는 blur 때 켜고 그 칸 값을 다시 고치면 끈다. 「되돌리지 않음」 으로 두면 TC-i4-005 142행(칸을 떠나기 전 오류 문장 0개)이 red 다(batch 3 판별자 1). 그래서 5번이 적은 「고치는 도중 오류 깜박임」 위험도 없다. 3절 `moveout-calculator.tsx` 상태 줄의 blur 설명도 이 동작으로 읽는다.
- 화면 캡처는 batch 3 이 못 찍었고 메인이 `web_shot.py --out .shots/TASK-1 /moveout` 로 찍었다. 375·1280·375 다크 모두 HTTP 200, 가로 넘침 없음, 첫 로드 스크롤 0, 콘솔 오류 0(`WEB_SHOT_RESULT=ok shots=3`). 빈 입력 첫 화면만이라 두 달 결과 면은 Playwright TC-i4-001·006 으로만 확인했다.

## N. Notes

- 착수 지점: 6db10e5
- 시험에서 옮긴 단언 위치: 구간 값·오류 배열·touched·`isIsoDate` 는 `test/acceptance/i4-moveout.test.ts` 38~331행, 표지 30분은 333~344행, 화면 문구·Key·id 연결은 `e2e/acceptance/i4-moveout.spec.ts`, 이벤트 params 는 `i4-moveout-events.spec.ts`, 입력 순서 도우미(`enterMoveoutDaysInputWith`)는 `e2e/support/app.ts` 486~506행이다.
- TC-i4-013(`moveout_view`)은 테스트 계획이 `baseline: green` 으로 둔 3차 동작이라 이 task 는 그 효과를 바꾸지 않는다. TASK-2 와 영향 경로가 겹치지 않는다.
