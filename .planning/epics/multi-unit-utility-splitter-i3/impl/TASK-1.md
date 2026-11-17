<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-1
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/tasks/TASK-1.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 퇴실 일할 계산 페이지(`/moveout`, UX-i3-01) — 계산·검사·안내 문자 복사·검색 노출·퇴실 페이지 이벤트

## 판정 요약

- 만드는 것: TASK-0a 스텁 세 모듈(`lib/moveout.ts`·`moveout-notice.ts`·`moveout-analytics.ts`)과 `analytics.ts` 의 `onConsentChange` 를 구현하고 단위 시험을 붙인다. 사이트맵·`llms.txt` 에 `/moveout` 을 더하고 동의 띠에 마지막 문장을 바꾸는 선택 prop `dataNote` 를 더한다. 정적 내보내기 페이지 `/moveout`(입력, 결과, 안내 문자 복사, 구독 안내, 계산 방법을 한 열에)을 새로 만들고 이번 에픽 Key 37개와 이벤트 다섯(`moveout_view`·`moveout_organic_view`·`moveout_calc_complete`·`moveout_notice_copy`·`moveout_to_main_click`)을 연결한다.
- 지금 판정할 것: brief UX 요지와 다르게 가는 결정은 없다. 아래 다섯은 task·brief 가 값을 정하지 않아 구현 기본값으로 정한 것이다. 이견이 있으면 알려 달라. (1) 날짜 칸 값이 `YYYY-MM-DD` 꼴이 아니거나 달력에 없는 날이면 오류가 아니라 비어 있는 것(`incomplete`)으로 본다(A4). (2) 눈금 오류 문장은 칸에 포커스가 있는 동안에도 바로 보인다. 2차 `unit-row.tsx` 의 「칸을 떠난 뒤 표시」 지연은 쓰지 않는다. TC-004 가 포커스를 둔 채 단언한다(A7). (3) 호실 이름은 앞뒤 공백을 떼어 쓴다(A3). (4) 복사 결과 문구·글 칸은 안내 문자 본문이 바뀌면 처음 상태로 돌아간다(A9). (5) task 2절 추정 목록에 없는 새 파일 둘을 더한다. `moveout-main-link.tsx` 는 서버 컴포넌트 머리의 링크가 클릭 때 이벤트·표지를 써야 해서, `moveout-utility-group.tsx` 는 계산기 파일 크기를 줄이려는 것이다.
- 남은 위험: (a) 근거 줄의 단가는 원 단위 아래를 버린 값이고 몫은 ADR 대로 정확한 비례라 「사용량 × 표시 단가」 와 몫이 1원 이상 다를 수 있다. (b) V1·V2·V3·V5 는 에뮬레이터 안 인수 시험이라 워커가 직접 돌리지 않는다. 오케스트레이터 검증의 `tc_runners` 가 돌리고 워커는 6절에 「위임」 으로 적는다. (c) TC-005 는 시험 빌드에 `SDLC_SITE_URL`·`SITE_BASE_URL` 이 없어야 통과한다. (d) `verify_gate_mapping.py` 가 task 의 `V1 (integration, vitest):` 꼴 V 줄을 못 읽어 `GATE_MAPPING=skipped` 다(5절 리스크 7). 손으로 4절이 V1~V8 을 모두 덮음을 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.1·4.6·4.7절, `context/TASK-1.md`, 앞 구현 문서(TASK-0a, 형식 참고), 인수 시험(읽기만)과 스텁이다. 아래 Key·문구·이벤트 params 는 모두 그 시험이 기대하는 값이다.
- A2: 새 화면의 컨테이너는 **라우트 `/moveout`** 이다. 근거는 UXDR-0003 「한 페이지 한 열」과 AC-i3-008(제목·설명·본문이 HTML 에 남고 사이트맵에 주소가 든다)이다. 배제: 모달·바텀시트와 정산 입력 화면(`/`) 안 요소는 검색으로 들어올 주소와 사이트맵 항목이 없고, 후자는 2차 첫 화면 위계도 바꾼다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: `calcMoveout` 은 `unitName` 을 `trim()` 해 `result.unitName` 에 넣고 이름이 비어도 계산한다(task N절 기본값 (가)). 이름이 비면 몫 라벨은 「퇴실 몫」, 합계 라벨은 「퇴실 몫 합계」, 안내 문자 첫 줄은 「퇴실 공과금 정산 안내」(앞 공백 없음)다.
- A4: 날짜 문자열은 `^\d{4}-\d{2}-\d{2}$` 이고 `Date.UTC` 로 되돌려 같은 날짜일 때만 유효하다. 유효하지 않은 날짜 칸은 비어 있는 것과 같이 다룬다(`incomplete` 이고 `date_out_of_range` 도 내지 않는다).
- A5: 필수 칸. 눈금 방식은 퇴실일과 고른 공과금마다 고지서 총액·고지서 사용량(>0)·지난 정산 눈금·퇴실일 눈금이 있어야 ok 다. 거주 일수 방식은 퇴실일·일할 시작일·고른 공과금마다 한 달 몫(>0)이 있어야 한다. 총액 0 은 채워진 값이다(몫 0원).
- A6: 오류 판정. 눈금 오류(`meter_decreased`)는 그 공과금의 네 칸이 모두 `null` 이 아닐 때만 낸다(고지서 사용량 0 이어도 네 칸이 찼으면 낸다). 날짜 오류(`date_out_of_range`)는 거주 일수 방식에서 두 날짜가 유효하고 퇴실일이 시작일보다 앞서거나 연월이 다를 때다. 오류가 하나라도 있으면 다른 칸이 비어 있어도 `invalid` 를 먼저 돌려준다. `errors` 순서는 눈금 오류(전기, 수도), 날짜 오류다. 퇴실일 눈금이 지난 눈금과 같으면 오류가 아니다(사용량 0, 몫 0원).
- A7: 오류 문장의 id 는 `data-ux-key` 요소 자신에 단다(TC-004 가 그 요소의 `id` 를 읽는다). 2차 `FieldError`(`unit-row.tsx`)는 id 가 `<p>`, Key 가 `<span>` 이라 그대로 못 쓴다. 복사 실패 문구 span 도 id·`role="alert"`·Key 를 한 요소에 둔다. 오류 칸은 `aria-invalid="true"`·`aria-describedby=<문장 id>`·2px 오류 테두리(`errorBorderClass`)를 가진다.
- A8: 퇴실 입력은 계산기 컴포넌트의 `useState` 에만 둔다(모듈 변수·context·저장소 금지). 그래야 TC-008 에서 `/` 로 갔다가 링크로 되돌아온 클라이언트 이동에서도 빈 상태로 열린다. V8 `git grep` 은 주석 글자도 세므로 페이지·컴포넌트 주석에 저장소 이름을 쓰지 않는다.
- A9: 복사 결과(성공·실패) 상태는 안내 문자 본문을 `key` 로 묶은 안쪽 컴포넌트에 둔다. 본문이 바뀌면 낡은 문구·글 칸이 사라진다. 「복사했습니다」 는 3초 뒤 사라진다(UX-i3-01 동작 절).
- A10: 동의 여부는 `track` 이 판정하므로 호출부는 다시 검사하지 않는다(동의 전 클릭·복사는 `track` 이 버린다). 「지금 보이는 상태」 이벤트(`moveout_view`·`moveout_organic_view`·`moveout_calc_complete`)만 동의가 granted 로 바뀐 순간 한 번 따라잡는다.
- A11: `moveoutPageUrl` 은 빈 문자열이거나 `new URL` 이 던지면 null 을 돌려준다(잘못된 빌드 변수가 빌드를 깨지 않게). 페이지는 `moveoutPageUrl(process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL)` 를 빌드 때 계산해 `pageUrl: string | null` 로 계산기에 넘긴다. `siteUrl()` 은 안내 문자에 쓰지 않는다. 서버에서 클라이언트로는 문자열·null 만 넘긴다(함수 금지, `stacks/nextjs/pitfalls.md` P7).
- A12: 화면 batch(5·6)는 `web-ui` 규칙과 brief 4.7절 프로젝트 DESIGN.md 를 따른다. `app/globals.css` 토큰만 쓰고 새 색·크기를 더하지 않는다. 눈금 숫자창 하나만 진하게, 금액은 20px tabular 숫자로 근거 줄 맨 아래 오른쪽에만, 카드·히어로 숫자·접는 FAQ·하단 고정 바 없이 내용 열 최대 480px(`max-w-content`), 입력·버튼 높이 44px 이상. `ui_lint` 가 잡는 글자(색 리터럴, 문구 끝 화살표, `...`)를 쓰지 않고 렌더 중 ref 쓰기와 effect 안 `setState` 도 쓰지 않는다(Next 16 lint).

## 2. 영향 파일

기존 경로는 이 worktree 에서 Read 또는 Grep 으로 실재를 확인했다. 신규 경로는 부모 디렉토리가 실재하고 같은 이름 파일이 아직 없음을 Glob 으로 확인했다(`apps/web/app/moveout/` 는 `page.tsx` 와 함께 만든다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/moveout.ts` | 수정 | 스텁 여섯을 구현하고 보조 export `fillStartDate`·`parseCount` 를 더한다 | read |
| `apps/web/lib/moveout.test.ts` | 신규 | 계산·검사·날짜·보조 함수 단위 시험(V4) | read |
| `apps/web/lib/moveout-notice.ts` | 수정 | `buildMoveoutNotice`·`moveoutPageUrl` 구현 | read |
| `apps/web/lib/moveout-notice.test.ts` | 신규 | 안내 문자 줄·주소 단위 시험(V4) | read |
| `apps/web/lib/moveout-analytics.ts` | 수정 | 표지 쓰기·읽기, 검색 유입 판정, `moveoutParams` 구현 | read |
| `apps/web/lib/moveout-analytics.test.ts` | 신규 | 검색 엔진 일곱·`utm_medium`·`gclid`·빈 referrer·30분 경계·params 단위 시험(V4) | read |
| `apps/web/lib/analytics.ts` | 수정 | `onConsentChange` 구현(listener 집합과 `setConsent` 끝의 호출 한 줄) | read |
| `apps/web/lib/analytics.test.ts` | 수정 | `onConsentChange` 시험을 기존 「동의 값과 구독」 묶음에 더한다 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 선택 prop `dataNote` 로 본문 마지막 문장만 바꾼다 | read |
| `apps/web/app/sitemap.ts` | 수정 | `/moveout` 항목을 더한다 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | 퇴실 공과금 일할 계산기 한 줄과 `/moveout` 주소를 더한다 | read |
| `apps/web/app/moveout/page.tsx` | 신규 | 서버 컴포넌트: `metadata`, 머리, 구독 안내 줄, 계산 방법 절, `WebApplication` JSON-LD | read |
| `apps/web/components/moveout-main-link.tsx` | 신규 | `01.main_link` 클라이언트 잎(클릭 때 이벤트와 표지) | read |
| `apps/web/components/moveout-calculator.tsx` | 신규 | `'use client'`: 입력·상태, 결과 면, 동의 띠, 이벤트, 안내 문자 패널 배치 | read |
| `apps/web/components/moveout-utility-group.tsx` | 신규 | `'use client'`: 공과금 묶음 입력 면과 눈금 오류 문장 | read |
| `apps/web/components/moveout-notice-panel.tsx` | 신규 | `'use client'`: 미리보기·복사 버튼·복사 결과·실패 글 칸 | read |

읽기만 하는 기존 파일: `lib/format.ts`, `lib/clipboard.ts`, `lib/plan.ts`, `lib/site.ts`, `lib/ux-keys.ts`, `components/settlement/{form-state,bottom-dock,unit-row,settlement-form}.tsx`(자릿수 상수·`errorBorderClass`·숫자창·분할 버튼 마크업 참조), `components/notice-card.tsx`(복사 상태·글 칸 참조), `app/pricing/page.tsx`(메타데이터 꼴), `app/page.tsx`(JSON-LD 꼴).

**손대지 말 것**
- `components/settlement/**`·`app/page.tsx`·`app/pricing/**`·`components/pricing/**`·`components/notice*`(정산 입력 퇴실 링크·`moveout_main_calc_start`·가격 화면 `source=moveout` 처리는 TASK-2), `lib/plan.ts`·`lib/split.ts`·`lib/format.ts`·`lib/clipboard.ts`, `SettlementInput`·`splitBill`·`buildNoticeText`와 저장 키.
- `lib/analytics.ts` 의 `track`·`getConsent`·`setConsent` 시그니처와 `subscribeConsent` 동작, 2차 이벤트 이름·횟수·params.
- `app/robots.ts`, `app/layout.tsx`(바닥 법적 링크), `/`·`/pricing` 의 title·description·FAQPage JSON-LD, 사이트맵의 `/notice` 제외.
- `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json`·`ultra.config.json`·`firebase.json`·`firestore.rules`. 패키지를 더하지 않고 `/privacy`·`/operator` 를 만들지 않는다.

## 3. Commit 로드맵

게이트·시험은 래퍼로만 돌린다. `~` 는 절대 경로로 풀지 않고 vitest·eslint·tsc·playwright 를 직접 부르지 않는다. 래퍼 `gates` 는 `npm ci`, `eslint .`, `tsc --noEmit`, 인수 시험을 뺀 vitest, `npm run build`, 운영 빌드 순이고 `--only` 는 `apps/web/**/*.test.ts` 만 받는다. 인수 시험(V1·V2·V3·V5)은 오케스트레이터 검증의 `tc_runners` 가 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 퇴실 계산과 검사를 구현한다 | `apps/web/lib/moveout.ts`, `apps/web/lib/moveout.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3 --only apps/web/lib/moveout.test.ts` |
| 2 | 퇴실 정산 안내 문자를 만든다 | `apps/web/lib/moveout-notice.ts`, `apps/web/lib/moveout-notice.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3 --only apps/web/lib/moveout-notice.test.ts` |
| 3 | 퇴실 이벤트 보조 판정과 동의 변경 구독을 구현한다 | `apps/web/lib/moveout-analytics.ts`, `apps/web/lib/moveout-analytics.test.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3 --only apps/web/lib/moveout-analytics.test.ts --only apps/web/lib/analytics.test.ts` |
| 4 | 퇴실 페이지를 사이트맵·llms.txt 에 올리고 동의 띠 문장 prop 을 더한다 | `apps/web/app/sitemap.ts`, `apps/web/app/llms.txt/route.ts`, `apps/web/components/consent-banner.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(새 시험 파일 없음. 2차 회귀는 래퍼 vitest 와 오케스트레이터 V5 가 본다) |
| 5 | 퇴실 페이지의 입력과 결과 면을 화면에 올린다 | `apps/web/app/moveout/page.tsx`, `apps/web/components/moveout-main-link.tsx`, `apps/web/components/moveout-calculator.tsx`, `apps/web/components/moveout-utility-group.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` 뒤 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 와 V8 `git grep` |
| 6 | 안내 문자 미리보기·복사와 복사 이벤트를 붙인다 | `apps/web/components/moveout-notice-panel.tsx`, `apps/web/components/moveout-calculator.tsx`, `apps/web/app/moveout/page.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(`--only` 없이) 뒤 V6 `seo_static.py`·V7 `ui_lint.py`·V8 `git grep` |

분할 근거: lib 셋은 책임이 다르고 각각 시험이 붙어 batch 1·2·3 이다. 화면은 첫 batch 부터 눈에 보이게 나눈다(입력·결과 면이 먼저, 안내 문자 패널이 다음). batch 5 는 신규 화면이라 200줄을 넘기지만 위젯 신설과 배치를 나눌 수 없어 그대로 둔다. 판정 로직은 모두 lib 에 두고 화면은 부르기만 하므로 새 시험 파일은 batch 1·2·3 에만 있다. 시험 이름은 한국어 완결 문장이다. `moveout-analytics.test.ts`·`analytics.test.ts` 는 첫 줄 `// @vitest-environment jsdom` 이 필요하다.

### Batch 1 작성 요령(`moveout.ts`)

- 날짜 보조는 내부 `parseDate`(A4)로 만든다. `daysInMonth('2026-12-10')` 31, `'2027-02-01'` 28, `'2028-02-10'` 29, 무효 날짜 0. `occupiedDays(start, end)` 는 UTC 날짜 차 + 1(양끝 포함)이고 둘 다 유효하며 `end >= start` 일 때만 값을, 아니면 0. `firstDayOfMonth` 는 무효면 `''`. `utilityUnit` 은 `kWh`·`m³`.
- 새 export 둘(ADR 6절 목록 밖, 화면이 쓴다). `fillStartDate(startDate, moveoutDate): string` 은 `startDate === ''` 이고 `moveoutDate` 가 유효할 때만 그 달 1일을 돌려주고 아니면 `startDate` 를 그대로 돌려준다(값이 있으면 덮지 않는다). `parseCount(raw, maxDigits): number | null` 은 숫자 아닌 글자를 지우고 `maxDigits` 자리에서 자른 뒤 빈 문자열이면 `null`, 아니면 `Number`(`'0'` → 0).
- `calcMoveout`: 공과금 목록은 `both` 면 `['electric', 'water']`. A6 순서로 `errors` 를 모아 있으면 `invalid`, 없고 A5 필수 칸이 비면 `incomplete`, 아니면 몫을 낸다. 눈금 몫 `Math.floor(billTotal * usage / billUsage)`(곱은 입력 상한 안에서 2^53 안), 단가 `Math.floor(billTotal / billUsage)`. 일수 몫 `Math.floor(monthShare * occupiedDays / basisDays)`, `basisDays` 는 `actual` 이면 `daysInMonth(moveoutDate)`, 아니면 `FIXED_BASIS_DAYS`. `result.dayRule` 은 `basis === 'days'` 일 때만 입력값, 아니면 `null`. `total` 은 몫의 합.
- 시험 케이스(입력은 시험 안에 그대로 적고 `test/acceptance/support/i3-base.ts` 를 import 하지 않는다): ① 눈금 기준 단가 200원·사용량 60·몫 12,000원·`dayRule` null. ② 몫은 단가를 먼저 버리지 않는다(총액 10,000·고지서 사용량 3·사용량 3 → 단가 3,333, 몫 10,000). ③ 일수 몫: 당월(31일) 10,000, 30일 고정 10,333, 2월(28일) 달 10일 거주 한 달 몫 28,000 → 10,000. ④ 둘 다는 전기·수도 순서와 합계. ⑤ 눈금 오류: 작으면 `meter_decreased`, 같으면 ok(몫 0), 둘 다 방식에서 수도만 줄면 수도 오류만, 둘 다 줄면 전기·수도 순서. ⑥ 날짜 오류: 퇴실일이 시작일보다 앞이거나 다른 달이면 `date_out_of_range`, 시작일과 같으면 1일 거주로 ok. ⑦ 판정 순서: 전기 눈금이 줄고 수도 칸이 빈 둘 다 입력은 `invalid`, 눈금 네 칸이 다 차지 않은 공과금은 눈금 오류 없이 `incomplete`. ⑧ `emptyMoveoutInput()`·고지서 사용량 0·한 달 몫 0·일할 시작일 빈 값·`2026-02-30`·`2026-12-1` 는 모두 `incomplete`. ⑨ 호실 이름 앞뒤 공백을 뗀다. ⑩ 보조 함수: 날짜 값, `fillStartDate` 세 분기, `parseCount`(쉼표·문자 제거, 자릿수 자름, 빈값 null, `'0'` → 0, `'05'` → 5).

### Batch 2 작성 요령(`moveout-notice.ts`)

- `buildMoveoutNotice(result, pageUrl)` 는 줄을 `'\n'` 으로 잇고 끝에 개행을 붙이지 않는다. 줄 순서는 `context/TASK-1.md` 3절 「안내 문자 본문 틀」이다. 첫 줄 `${name} 퇴실 공과금 정산 안내`(이름이 비면 `퇴실 공과금 정산 안내`), 둘째 줄 `퇴실일 ${moveoutDate}`. 공과금마다(전기, 수도 순서) 눈금이면 `${전기|수도} 눈금 기준`, `지난 고지서 ${formatWon(billTotal)}·${billUsage}${단위}, 단가 ${formatWon(unitPriceWon)}/${단위}`, `눈금 ${prev}→${moveout}, 사용량 ${usage}${단위}`. 일수면 `${전기|수도} 거주 일수 기준(${당월 일수|30일 고정})`(`result.dayRule` 로 고른다), `한 달 몫 ${formatWon(monthShare)}, 거주 ${occupiedDays}일(${startDate}~${moveoutDate}), 기준 ${basisDays}일`. 공과금이 하나면 블록 뒤에 `퇴실 몫 ${formatWon(total)}`, 둘 다면 블록마다 `${전기|수도} 몫 ${formatWon(amount)}` 를 잇고 끝에 `${name} 퇴실 몫 합계 ${formatWon(total)}`(이름이 비면 `퇴실 몫 합계`)를 둔다. 마지막 두 줄은 `MOVEOUT_REFERENCE_NOTE` 와 `계산한 곳 ${pageUrl}`. 눈금·사용량은 쉼표 없이 `String` 으로 적는다.
- `moveoutPageUrl(siteUrl)`: `undefined`·빈 문자열·잘못된 주소는 null, 아니면 `new URL(MOVEOUT_PATH, siteUrl).toString()`(A11).
- 시험 케이스: ① 눈금 기준 여덟 줄(TC-006 값을 시험 안에 그대로 적는다). ② 일수 당월·30일 고정 일곱 줄. ③ 둘 다 줄 순서(전기 블록, 전기 몫, 수도 블록, 수도 몫, 합계)와 「퇴실 몫 12,000원」 줄 없음. ④ 이름이 비면 첫 줄·합계 줄에 앞 공백 없음. ⑤ 큰 값에서 금액은 쉼표(1,234,567원), 눈금·고지서 사용량은 쉼표 없음(`12345kWh`). ⑥ `moveoutPageUrl` 정상 주소와 `undefined`·`''`·잘못된 주소.

### Batch 3 작성 요령(`moveout-analytics.ts`·`analytics.ts`)

- `markMoveoutReferral(now = new Date())` 는 `sessionStorage` 에 `now.toISOString()` 을 쓰고 저장소 예외를 삼킨다. `consumeMoveoutReferral(now = new Date())` 는 표지를 읽고 **결과와 상관없이 지운 뒤** `0 <= now - 표지 <= MOVEOUT_REFERRAL_TTL_MS`(30분 경계 포함)이면 true, 표지가 없거나 깨졌거나 저장소 예외면 false.
- `isOrganicSearchLanding(referrer, search)`: referrer 가 비었거나 `new URL` 이 던지면 false. 호스트가 `^(?:.+\.)?(google|naver|daum|bing|yahoo|duckduckgo|zum)\.(?:co\.)?[a-z]{2,}$` 에 맞고(`www.google.co.kr`·`search.naver.com` 포함, `google.evil.com`·`notgoogle.com` 제외) `URLSearchParams(search)` 에 `utm_medium`·`gclid` 키가 없으면 true. `moveoutParams(input)` 는 `{ basis, utility }` 에 `basis === 'days'` 일 때만 `day_rule` 을 더한다.
- `analytics.ts`: 모듈 변수 `consentChangeListeners = new Set<(consent: Consent) => void>()`. `onConsentChange` 는 등록하고 해제 함수를 돌려준다. `setConsent` 는 기존 `consentListeners.forEach(...)` **뒤에** 방금 정한 값을 각 listener 에 넘긴다(`loadGtag()` 가 먼저 돌아 listener 안 `track` 이 동작한다). 기존 줄은 바꾸지 않고 호출 한 줄만 더하며 스텁 주석은 지운다.
- 시험 케이스: `moveout-analytics.test.ts` ① 표지를 쓰면 ISO 시각이 든다. ② 정확히 30분이면 true 이고 읽은 뒤 표지가 지워진다. ③ 30분 1ms 초과·표지 없음·깨진 값은 false 이고 표지는 지워진다. ④ `isOrganicSearchLanding`: 검색 엔진 일곱(각각 한 주소, 하위 도메인 포함)이 true, `utm_medium=cpc` 만·`gclid=x` 만 있으면 각각 false, 빈 referrer·검색 아닌 호스트·`google.evil.com`·잘못된 referrer 는 false. ⑤ `moveoutParams`: 눈금이면 `day_rule` 칸 없음(`toEqual`), 일수면 든다. `analytics.test.ts` ⑥ `setConsent` 마다 `onConsentChange` listener 가 새 값을 받고 해제하면 받지 않는다.

### Batch 4 작성 요령(검색 노출·동의 띠)

- `sitemap.ts` 에 `{ url: `${base}/moveout` }` 를 `/pricing` 뒤에 더한다(`/notice` 는 더하지 않는다). `llms.txt/route.ts` 본문에 퇴실 공과금 일할 계산기 한 줄(예: 「퇴실 공과금 일할 계산: 달 중간에 나가는 호실 하나의 전기·수도 몫을 사설 계량기 눈금이나 거주 일수로 나눕니다.」)과 「주소」 목록에 퇴실 공과금 일할 계산기의 `/moveout` 주소를 더한다. 기존 줄은 바꾸지 않는다.
- `ConsentBanner({ dataNote }: { dataNote?: string })`: 본문 마지막 문장을 `dataNote ?? "호실 이름과 눈금은 이 브라우저에만 저장됩니다."` 로 둔다. prop 이 없을 때 문단 글자는 지금과 한 글자도 다르지 않아야 한다(앞 두 문장 뒤 공백 한 칸 포함). 버튼·Key·`data-sdlc-consent` 는 그대로다.

### Batch 5 작성 요령(화면: 입력과 결과 면)

- `page.tsx`(서버): `metadata = { title: { absolute: "퇴실 공과금 일할 계산기 | 호실 공과금 정산기" }, description: "달 중간에 나가는 호실의 전기·수도 몫을 사설 계량기 눈금이나 거주 일수로 나눠 계산하고 퇴실 정산 안내 문자를 복사합니다.", alternates: { canonical: "/moveout" }, openGraph: { title, description, url: "/moveout", images: [og.png] } }`(제목은 `SITE_NAME` 으로 조립, 이미지 꼴은 `pricing/page.tsx`). `robots` 칸 없음. `WebApplication` JSON-LD 는 `app/page.tsx` 와 같은 `<script type="application/ld+json">` 꼴(`<` 이스케이프)에 `name`·`url`(`siteUrl()` + `/moveout`)·`description`·`applicationCategory`·`inLanguage` 를 담고 `FAQPage` 는 넣지 않는다. `<main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">` 안 순서: 머리(h1 하나, 설명 한 줄, 「매달 여러 호실을 나눈다면」 뒤에 `<MoveoutMainLink />`), `<MoveoutCalculator />`, 구분선(`border-t border-divider`) 아래 `01.sub_notice` 구독 안내 줄과 `next/link` `01.pricing_link`(`href={MOVEOUT_PRICING_HREF}`, 「구독 안내 보기」), 계산 방법 절(`h2` 「계산 방법」과 접지 않은 목록 셋). 문구는 brief 4.1절 「보이는 문구」 표 그대로다. 이 batch 에서는 `pageUrl` 을 넘기지 않는다.
- `moveout-main-link.tsx`: `next/link` `href="/"`, Key `01.main_link`, 글 「매달 호실 정산하기」, `inline-flex min-h-11 items-center`. `onClick` 에서 `track({ name: 'moveout_to_main_click', params: {} })` 뒤 `markMoveoutReferral()`.
- `moveout-calculator.tsx`: 상태는 `useState<MoveoutInput>(emptyMoveoutInput)` 하나(숫자 칸은 `number | null`). 숫자 칸 `onChange` 는 `parseCount(value, 자릿수)`(총액·한 달 몫 `BILL_TOTAL_MAX_DIGITS`, 사용량·눈금 `READING_MAX_DIGITS`)로 상태를 바꾸고, 표시는 총액·한 달 몫만 `formatThousands(String(n))`, 눈금·고지서 사용량은 그대로(`type="text"`·`inputMode="numeric"`·`autoComplete="off"`). 위에서 아래로: ① 호실 이름(`01.unit_name`, 자리 표시 「201호」, `maxLength` 40)과 퇴실일(`01.moveout_date`, `type="date"`). 퇴실일 `onChange` 는 `moveoutDate` 와 `startDate: fillStartDate(prev.startDate, value)` 를 한 번에 바꾼다. 날짜 오류면 이 칸이 오류 테두리·`aria-invalid`·`aria-describedby` 를 갖고 바로 아래에 `01.date_error`(아이콘 + 문장). ② 분할 버튼 「공과금」(`01.utility_electric`·`_water`·`_both`)과 「계산 방식」(`01.basis_meter`·`01.basis_days`), 버튼마다 `aria-pressed`, 마크업은 `settlement-form.tsx` 의 `Segmented` 와 같은 모양으로 이 파일 안에 둔다. 거주 일수면 이어서 「일할 시작일」(`01.start_date`, `type="date"`)과 「기준 일수」 분할 버튼(`01.dayrule_actual`·`01.dayrule_fixed30`). 초기값은 전기·눈금·`actual`. ③ 고른 공과금마다 `<MoveoutUtilityGroup />`(전기, 수도 순서). ④ 결과 면. ⑤ 동의 띠. 칸마다 `<label htmlFor>` 를 둔다.
- `moveout-utility-group.tsx`: 올린 면 하나(`rounded-surface bg-raised p-4`, Key `01.utility_group`), `h2` 「전기」/「수도」. 눈금 방식은 설명 「지난 고지서의 건물 전체 값과 이 호실 눈금」, 「고지서 총액(원)」(`01.bill_total`), 「고지서 사용량(kWh)」·「(m³)」(`01.bill_usage`), 계량기 숫자창 둘 「지난 정산 눈금」(`01.meter_prev`)·「퇴실일 눈금」(`01.meter_moveout`)을 2열로(클래스는 `unit-row.tsx` 의 `meterClass` 와 같은 재료, 자리 표시 `0000`). `meter_decreased` 가 이 공과금 몫이면 퇴실일 눈금 칸이 오류 테두리·`aria-invalid="true"`·`aria-describedby` 를 갖고 숫자창 두 칸 아래에 `01.meter_error`(아이콘 + 문장)가 즉시 보인다(A7). 일수 방식은 「이 호실 한 달 몫(원)」(`01.month_share`) 한 칸뿐이다.
- 결과 면: 늘 있는 `<div data-ux-key=01.result aria-live="polite">` 하나(`rounded-surface bg-raised p-4`). `incomplete` 면 `01.result_empty` 에 방식별 빈 문장, `invalid` 면 `01.result_blocked` 「표시한 칸을 고치면 퇴실 몫이 나옵니다.」 만(금액·근거 줄·참고 금액 문장 없음). ok 면 공과금마다 근거 줄을 왼쪽 라벨·오른쪽 근거 글의 `flex justify-between` 한 줄로 둔다. 눈금: `01.result_unit_price`(「단가 200원/kWh」 옆 「90,000원 ÷ 450kWh」)·`01.result_usage`(「사용량 60kWh(1100→1160)」 옆 「60 × 200원」). 일수: `01.result_days`(「거주 10일」 옆 「2026-12-01~2026-12-10」)·`01.result_basis_days`(「기준 31일」 옆 「31,000원 × 10일 ÷ 31일」). 줄 요소 하나가 라벨과 근거를 함께 담는다(시험이 `toContainText`). 몫은 공과금이 하나면 라벨 「<호실> 퇴실 몫」 오른쪽의 금액만 든 `01.result_share`(20px 굵은 tabular 숫자, 시험이 `toHaveText("12,000원")` 로 정확히 본다), 둘 다면 공과금마다 「전기 몫」·「수도 몫」 라벨과 `01.result_share`, 끝에 「<호실> 퇴실 몫 합계」 라벨과 금액만 든 `01.result_total`. `01.reference_note` 는 ok 일 때만 한 번 둔다. 금액은 `formatWon`, 눈금·사용량은 쉼표 없이.
- 동의 띠: 계산기 끝에 `<BottomDock><ConsentBanner dataNote="퇴실 계산에 넣은 값은 저장하지 않고 이 기기 밖으로 보내지 않습니다." /></BottomDock>`. `BottomDock` 이 `--dock-h` 로 본문 아래 여백을 만들어 띠가 「안내 문자 복사」 를 가리지 않는다.
- 이벤트(이 batch 몫): `useSyncExternalStore(subscribeConsent, getConsent, () => undefined)` 로 `granted` 를 얻는다. (가) 노출: 마운트 effect 에서 `sent` ref 가드가 든 `sendView()`(`track(moveout_view)`, `isOrganicSearchLanding(document.referrer, location.search)` 면 `track(moveout_organic_view)` 도)를 정의해 `getConsent() === 'granted'` 면 바로 부르고, 아니면 `onConsentChange` 로 granted 가 될 때 부르며, 정리에서 구독을 푼다. (나) 계산 완료: ok 일 때 `params = moveoutParams(input)` 를 렌더에서 계산하고, effect 가 `granted && params !== null && !sentRef.current` 일 때 `track(moveout_calc_complete, params)` 후 ref 를 켠다(처음 ok 일 때 값으로 한 번뿐이고 동의 뒤 따라잡기도 같은 effect 가 한다). params 에 호실 이름·날짜·눈금·금액·안내문을 넣지 않는다.

### Batch 6 작성 요령(화면: 안내 문자 패널)

- `moveout-notice-panel.tsx`: props `{ text: string; onCopied: () => void }`. `h2` 「퇴실 정산 안내 문자」. `text === ''` 면 `01.notice_empty` 와 비활성 `01.notice_copy`(「안내 문자 복사」), 있으면 `01.notice_preview`(올린 면, `whitespace-pre-line`, 본문 그대로)와 활성 `01.notice_copy`. 복사 상태는 `text` 를 `key` 로 받는 안쪽 컴포넌트에 둔다(A9). 클릭은 `copyText(text)` 만 쓴다. 성공이면 `onCopied()` 를 부르고 버튼 옆에 확인 아이콘과 `role="status"` 의 `01.notice_copied`(3초 뒤 사라짐, `notice-card.tsx` 의 `aria-live` 영역·타이머 패턴). 실패면 버튼 옆에 `role="alert"` 의 `01.notice_copy_error`(id·Key·role 이 한 요소), `01.notice_copy` 의 `aria-describedby` 를 그 id 로, 그 아래 `<label>` 「복사할 안내 문구」 와 `readOnly` `<textarea data-ux-key=01.copy_fallback>`(값 `text`, `rows` 줄 수, 테두리 2px `border-action`)를 펼치고 실패 횟수가 바뀔 때 effect 로 `focus()` 후 `select()`. 실패일 때 「복사했습니다」 는 그리지 않는다.
- `moveout-calculator.tsx` 수정: `{ pageUrl }: { pageUrl: string | null }` 를 받는다. ok 면 `buildMoveoutNotice(result, 주소)` 를 만들고 주소는 `pageUrl` 이 null 일 때 `location.origin` 뒤에 `MOVEOUT_PATH` 를 붙인 값이다(`location` 은 ok 분기 안에서만 읽는다. 서버 렌더·hydration 때는 ok 가 아니라 영향이 없다). 아니면 `''`. `<MoveoutNoticePanel text onCopied={() => track({ name: 'moveout_notice_copy', params: moveoutParams(input) })} />` 를 결과 면 바로 아래에 둔다. `page.tsx` 수정: `pageUrl={moveoutPageUrl(process.env.SDLC_SITE_URL ?? process.env.SITE_BASE_URL)}` 를 넘긴다.

## 4. 검증 매핑

인수 시험 V(V1·V2·V3·V5)는 에뮬레이터와 정적 빌드가 필요해 워커가 직접 돌리지 않고 오케스트레이터 검증의 `tc_runners` 가 돌린다. 마지막 열의 명령은 task 원문 그대로이며 사람이 손으로 확인할 때 쓴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 4, 5 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(vitest 인수 시험). `i3-moveout.test.ts` TC-002(`calcMoveout`)는 batch 1, TC-006(`buildMoveoutNotice`·`moveoutPageUrl`)은 batch 2, `i3-build.test.ts` TC-010(`out/moveout.html` 제목·설명·noindex 없음·h1·계산 방법 글, `sitemap.xml` 의 `/moveout`)은 batch 4(사이트맵)와 5(페이지 머리) | (integration, vitest): 검증의 tc_runners vitest 인수 시험 실행에서 TC-i3-002·006·010 이 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i3-moveout.test.ts test/acceptance/i3-build.test.ts"`. |
| V2 | 5, 6 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(Playwright). `i3-moveout.spec.ts` TC-001·003·004(입력·결과·오류·막힘)는 batch 5, TC-005·007(복사 본문 전체·복사 실패 글 칸)은 batch 6 | (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i3-001·003·004·005·007 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts"`. |
| V3 | 3, 5, 6 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(Playwright). `i3-moveout-events.spec.ts` TC-011(노출·검색 유입·동의 뒤 따라잡기·거절)은 batch 3(`onConsentChange`·검색 유입 판정)과 5(노출 이벤트), TC-012(`moveout_calc_complete`·`moveout_notice_copy` 횟수·params·복사 실패 때 없음)는 batch 5(계산 완료)와 6(복사) | (integration, 지표 이벤트): 같은 실행에서 TC-i3-011(EVT-01·06)·TC-i3-012(EVT-02·03)가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-moveout-events.spec.ts"`. |
| V4 | 1, 2, 3 | unit | `lib/moveout.test.ts`(batch 1 ①~⑩), `lib/moveout-notice.test.ts`(batch 2 ①~⑥), `lib/moveout-analytics.test.ts`(batch 3 ①~⑤). `isOrganicSearchLanding` 케이스는 검색 엔진 일곱(하위 도메인 포함)·`utm_medium`·`gclid`·빈 referrer 를 각각 따로 단언한다. batch 끝마다 `gate_verify.sh --only` 로 돌린다 | (unit): `cd apps/web && npx vitest run lib/moveout.test.ts lib/moveout-notice.test.ts lib/moveout-analytics.test.ts` 가 green 이고, `isOrganicSearchLanding` 시험이 검색 엔진 일곱(하위 도메인 포함)·`utm_medium`·`gclid`·빈 referrer 를 각각 본다. |
| V5 | 4, 6 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(1·2차 인수 시험 Playwright·vitest). 동의 띠 prop 추가(batch 4)와 최종(batch 6) 뒤 실패 0 을 본다. 워커는 래퍼 vitest(인수 시험 제외)로 2차 단위 시험이 안 깨지는지만 확인한다 | (회귀): `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i3-*'"` 에서 실패가 0 이다(1·2차 인수 시험). |
| V6 | 4, 5, 6 | static | batch 6 끝에 래퍼가 `apps/web/out` 을 만든 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 의 종료 코드 0 과 「찾은 것 0건」을 6절에 붙이고, `apps/web/out/moveout.html` 의 `application/ld+json` 글자를 Grep 으로 확인한다 | (static, SEO): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`page_title_duplicate`·`page_description_duplicate`·`page_h1_not_one` 없음). `apps/web/out/moveout.html` 에 `application/ld+json` 블록이 있다. |
| V7 | 5, 6 | static | batch 5 끝과 6 끝에 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 | (static, UI 품질): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V8 | 5, 6 | static | batch 5 끝과 6 끝에 아래 `git grep` 결과가 없다. 새 파일 둘(`moveout-main-link.tsx`·`moveout-utility-group.tsx`)도 경로에 더해 한 번 더 본다 | (저장하지 않음): `git grep -n -E "localStorage\|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/app/moveout` 의 결과가 없다(`sessionStorage` 표지는 `lib/moveout-analytics.ts` 에만 있다). 표 안이라 파이프를 `\|` 로 적었고 실제 정규식은 `localStorage|sessionStorage` 다. |

`device` 를 받은 V 는 없다. `out-of-scope` 로 뺀 V 도 없다. V6·V7·V8 은 task 에 적힌 검사 명령이 이미 있어 검사를 따로 만들 batch 가 없다.

## 5. 리스크·트레이드오프

- 리스크 1: 눈금 오류가 입력 중간값에서 깜박인다(지난 눈금 1100 에서 「1」「11」「116」 순으로 치면 보였다 사라진다). 대응: TC-004 가 포커스를 둔 채 단언하므로 2차의 지연 표시를 쓰지 않는다. 오류는 문장·테두리와 금액 숨김뿐이라 해가 작다.
- 리스크 2: 정수 단가 × 사용량과 몫이 다를 수 있다(총액 10,000·고지서 사용량 3·사용량 3 이면 단가 3,333, 몫 10,000). 대응: ADR-0003 2절이 몫을 정확한 비례로, 단가를 표시용으로 정했다. batch 1 시험 ②가 이 차이를 고정하고 남은 위험에 올렸다.
- 리스크 3: 동의 띠가 「안내 문자 복사」 를 가린다. 대응: `BottomDock` 의 `--dock-h` 본문 여백(2차와 같은 부품).
- 리스크 4: 이벤트 중복·누락. `moveout_view` 는 마운트 effect 와 동의 listener 가 모두 granted 를 볼 수 있어 `sent` ref 로 막는다. `moveout_calc_complete` 는 첫 ok 때의 params 를 쓰므로 TC-012 의 일수 기준(30일 고정을 먼저 고름)이 `day_rule: 'fixed30'` 으로 나온다. 동의 전 복사는 `track` 이 버려 큐를 만들지 않는다.
- 리스크 5: 시험 빌드에 `SDLC_SITE_URL`·`SITE_BASE_URL` 이 있으면 TC-005 의 「계산한 곳」 이 어긋난다. 대응: 코드는 ADR 대로 두고 오케스트레이터가 `build:acceptance` 환경에 두 변수가 없는지 확인한다. 워커가 환경을 고치지 않는다.
- 리스크 6: fan-in. 공용 심볼 수정은 `lib/analytics.ts`(import 7곳: `lib/notice.ts`·`lib/analytics.test.ts`·`settlement-form.tsx`·`limit-dialog.tsx`·`prereg-form.tsx`·`pricing-view.tsx`·`consent-banner.tsx`)와 `ConsentBanner`(import 1곳: `settlement-form.tsx`)다. 둘 다 추가형(함수·집합·호출 한 줄, 선택 prop)이라 기존 시그니처·본문이 그대로이고 caller 5곳 초과여도 batch 를 더 쪼개지 않는다. 호환은 래퍼의 `tsc --noEmit` 이 받는다. `lib/moveout*.ts` 소비자는 시험·타입 import 5곳이다. graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`)이고 qmd 색인은 0건이라 `Grep` 으로 import 줄을 셌다. 대조군: 알려진 호출 `settlement-form.tsx` 가 두 집계에 모두 잡혔다.
- 리스크 7: `verify_gate_mapping.py` 가 `V1 (integration, vitest):` 꼴 V 줄을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)다. TASK-0a 와 같은 결과다. 손으로 4절이 V1~V8 을 모두 덮고 게이트 칸이 `integration`·`unit`·`static` 뿐임을 확인했다. task 파일은 이 단계가 고치지 않는다.
- 트레이드오프: 화면 안 이벤트 판정(한 번만 보내기·동의 뒤 따라잡기)은 렌더 상태·effect 에 묶여 뽑으면 ref 가드를 되읽는 시험이 되므로 단위 시험을 두지 않고 TC-011·012(V3)가 받는다. 화면이 쓰는 나머지 판정(시작일 자동 채움, 숫자 파싱, 계산, 안내 문자, 검색 유입)은 lib 로 뽑아 V4 가 받는다.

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
| 1 | V4 충족 · unit apps/web/lib/moveout.test.ts(`gate_verify.sh --only`, GATE_PARTIAL_RESULT=green). V1 의 TC-002(`calcMoveout`)는 인수 시험이라 오케스트레이터 tc_runners 에 위임(워커 미실행) | skip: graphify 그래프 파일 없음(`graphify-out/graph.json` 미존재, MCP 연결 실패). export 시그니처 변경 없음. 스텁 함수 다섯의 시그니처는 그대로이고 보조 export `fillStartDate`·`parseCount` 만 더했다(추가형, 기존 caller 영향 없음) | 판별자 2건. (1) 눈금 몫 `Math.floor` 를 `Math.round` 로 바꿈 → 「몫이 원 단위로 떨어지지 않으면 원 단위 아래를 버린다」 red(`expected 667 to be 666`), 복구 뒤 green. (2) `errors.length > 0` 의 invalid 반환을 지움(판정 순서를 incomplete 뒤로 미룬 옛 코드) → 「판정 순서」 두 시험 포함 7건 red(`expected incomplete to deeply equal invalid`), 복구 뒤 green | - 테스트: apps/web/lib/moveout.test.ts ← V4 — 케이스 33개 / 경계값 8·단위 변환 0·판정 순서 4·null 빈값 11·화면 동작 0(나머지 10은 몫 계산·보조 함수 값 판정, `test.each` 확장 포함)<br>- 테스트 이름: 제목 25개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 25개 = 케이스 25개, 모두 V4·결함 종류 대응(`test.each` 는 시나리오 하나가 케이스 하나로 세지 않고 입력별로 펼쳐져 vitest 가 33개로 센다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 충족 · unit apps/web/lib/moveout-notice.test.ts(`gate_verify.sh --only`, GATE_PARTIAL_RESULT=green). V1 의 TC-006(`buildMoveoutNotice`·`moveoutPageUrl`)은 인수 시험이라 오케스트레이터 tc_runners 에 위임(워커 미실행) | skip: graphify 그래프 파일 없음. export 시그니처는 스텁 그대로(`buildMoveoutNotice(result, pageUrl)`·`moveoutPageUrl(siteUrl)`)이고 파라미터 이름만 바뀌었다. 소비자는 시험·화면 batch 5·6 이 이어 붙일 곳뿐 | 판별자 1건. `hasBoth` 조건을 `length > 5` 로 바꿈(공과금 둘 다 분기 제거) → 「공과금 둘 다는 블록마다 몫 줄을 잇고…」·「호실 이름이 비어 있으면…」 2건 red(`expected '퇴실 몫 15,000원' to be '퇴실 몫 합계 15,000원'`), 복구 뒤 green | - 테스트: apps/web/lib/moveout-notice.test.ts ← V4 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0(나머지 5는 줄 문구·금액 형식 판정)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V4(안내 문자 본문 틀)·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · unit apps/web/lib/moveout-analytics.test.ts·apps/web/lib/analytics.test.ts(`gate_verify.sh --only` 둘, GATE_PARTIAL_RESULT=green). V3 의 `onConsentChange`·검색 유입 판정 부분은 인수 시험(TC-011)이라 오케스트레이터 tc_runners 에 위임(워커 미실행) | skip: graphify 그래프 파일 없음. 공용 심볼은 `onConsentChange`(스텁 시그니처 그대로, 기존 caller 0)와 `setConsent` 끝 호출 한 줄 추가뿐이다. `analytics` 모듈의 import 지점은 Grep 으로 `lib/notice.ts`·`consent-banner.tsx`·`pricing-view.tsx` 등을 확인했고 기존 동작은 바뀌지 않았다(tsc·eslint·vitest 전체 green) | 판별자 3건을 한 번에 넣어 4건 red. (1) 30분 경계 `<=` 를 `<` 로 → 「정확히 30분이 지난 시각까지는 true…」 red. (2) `isOrganicSearchLanding` 에서 gclid 제외를 지움 → 「gclid 가 있으면 false」 red. (3) `setConsent` 끝 `consentChangeListeners.forEach` 를 지움 → 「동의 변경 구독자가 방금 정한 값을 받는다」·「구독을 끊으면…」 red. 셋 다 복구 뒤 green | - 테스트: apps/web/lib/moveout-analytics.test.ts ← V4 — 케이스 20개(vitest 펼침 기준) / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0(나머지는 검색 호스트·params 판정)<br>- 테스트: apps/web/lib/analytics.test.ts ← V3(소비자 계약) — 케이스 2개 추가 / 판정 순서 1(구독자가 새 값을 받음)·화면 동작 0·null 빈값 0(나머지 1은 구독 해제)<br>- 테스트 이름: 제목 22개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개(`test.each` 는 호스트·사유별로 펼쳐짐), 모두 V4·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | 메인 세션이 직접 구현(파일 셋, 작은 변경). 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(--only 없음) GATE_VERIFY_RESULT=green checks=6 sha=a78a473(커밋 전 작업트리). V1 의 TC-010(사이트맵 `/moveout`)은 batch 6 뒤 래퍼 `--only i3-build.test.ts` 와 메인의 vitest 인수 시험 실행에서 green. V5 의 정산 입력 화면 띠 문장 회귀는 1·2차 Playwright 26건 green 으로 확인 | skip: `ConsentBanner` 에 선택 prop 하나를 더했다. prop 이 없을 때 본문 글자는 같다(JSX 줄바꿈이 공백 한 칸으로 접히는 것과 `{" "}` 없는 `{dataNote ?? 기본}` 앞 공백 한 칸이 같다). 호출부는 `components/settlement/settlement-form.tsx`(prop 없음)와 이번 퇴실 페이지 `moveout-calculator.tsx` 둘이다. graphify MCP 연결 실패 | 안 돌림: 새 시험이 없고 기존 띠 문장은 2차 인수 시험이 본다 | - 테스트: 미작성 — sitemap·llms.txt 는 정적 출력이라 V1 TC-010(사이트맵)이 갖고, 띠 문장은 1·2차 인수 시험 회귀(V5)가 본다<br>- 테스트 이름: 새 제목 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 메인 확인 | 마지막 커밋 410931e 뒤 메인이 `npm --prefix apps/web run build:acceptance` 다음에 task V 명령을 직접 돌렸다. V2·V3: `npx firebase-tools emulators:exec … "cd apps/web && npx playwright test e2e/acceptance/i3-moveout.spec.ts e2e/acceptance/i3-moveout-events.spec.ts"` 7 passed(TC-001·003·004·005·007·011·012). V5: `… playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i3` 26 passed. V1·V5: `… "cd apps/web && npx vitest run test/acceptance"` Test Files 10 passed, Tests 13 passed(i3 의 TC-002·006·010 포함). 화면: `web_shot.py --out .shots/TASK-1 /moveout` 375·1280·375 다크 모두 HTTP 200, 가로 넘침 없음, 첫 로드 scrollY 0, 콘솔 오류 0 | - | - | - 테스트: 새로 쓴 시험 없음(QA 소유 인수 시험을 돌리기만 했다) |
| 리뷰 수정 | 사전 리뷰 확인필요 1건을 고쳤다. `document.referrer` 는 앱 안 이동에서 바뀌지 않아 검색으로 들어와 다른 화면에 갔다가 퇴실 페이지로 돌아오면(또는 TASK-2 링크로 `/` 에서 넘어오면) `moveout_organic_view` 가 옛 referrer 로 다시 나갔다. `moveout-calculator.tsx` 에 `isDocumentLanding()` 을 두어 문서를 처음 연 주소가 퇴실 페이지이고 그 문서에서 처음 셀 때만 검색 유입을 본다. 수정 뒤 래퍼 GATE_VERIFY_RESULT=green checks=6, `build:acceptance` 뒤 i3 Playwright 7 passed(TC-011 의 검색 referrer 분기 포함). 고치지 않은 확인필요 둘: 다른 탭에서 동의했을 때 `moveout_view` 를 따라잡지 않는다(ADR 이 정한 `onConsentChange` 는 같은 탭 `setConsent` 만 알린다), 30일 고정에서 31일 거주면 몫이 한 달 몫보다 크다(명세 공식 `floor(한 달 몫 × 거주 일수 ÷ 기준 일수)` 그대로) | skip: 파일 안 함수 하나 추가, export 변화 없음 | 안 돌림: 앱 안 이동 경로는 인수 시험 밖이고 이 분기를 볼 단위 시험 층이 없다(화면 이벤트 판정은 test-conventions 「쓰지 않는 것」) | - 테스트: 새로 쓴 시험 없음 |
| 5 | V7 충족 · static `ui_lint.py apps/web` 종료 0(첫 회 `app/moveout/page.tsx:10 caps_label` 1건 — 제목 템플릿이 `${HEADING} \| ${SITE_NAME}` 라 한글 없는 대문자 글자로 잡혔다. 한글 제목 글자를 직접 넣어 고친 뒤 0건). V8 충족 · static `git grep -n -E "localStorage\|sessionStorage" -- …`(새 파일 둘 포함) 출력 없음. 새 파일이 아직 추적되지 않아 `git grep` 이 못 보는 것을 막으려고 Grep 도구로 같은 정규식을 `app/moveout/**`·`components/moveout-*` 에 한 번 더 돌려 0건. V1(TC-010 페이지 머리)·V2(TC-001·003·004)·V3(TC-011·TC-012 계산 완료)는 인수 시험이라 오케스트레이터 tc_runners 에 위임(워커 미실행). 래퍼 `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3` GATE_VERIFY_RESULT=green checks=6(eslint·tsc·vitest·build 포함). 빌드된 `out/moveout.html` 에 제목 「퇴실 공과금 일할 계산기 \| 호실 공과금 정산기」·canonical `/moveout`·`application/ld+json` 이 있음을 Grep 으로 확인 | skip: 새 파일 셋(`moveout-calculator.tsx`·`moveout-utility-group.tsx`·`moveout-main-link.tsx`)과 새 페이지만 더했고 기존 export 의 시그니처·이름·props 는 바꾸지 않았다(`ConsentBanner` 는 batch 4 의 선택 prop 을 그대로 쓴다). graphify MCP 연결 실패(`CONNECTION_CLOSED`) | 안 돌림: 이 batch 는 새 단위 시험이 없다. 화면이 쓰는 판정(`calcMoveout`·`fillStartDate`·`parseCount`·`isOrganicSearchLanding`·`moveoutParams`)의 판별자는 batch 1·3 에서 이미 red 를 확인했다 | - 테스트: 미작성 — 화면의 분기는 `calcMoveout` 결과(incomplete·invalid·ok)를 그대로 그리는 것이고 그 판정 순서·빈값은 batch 1 `lib/moveout.test.ts`(V4)가 갖는다. 조건부 렌더(빈 문장·막힘 문장·근거 줄·오류 문장)는 V2 인수 시험(TC-001·003·004, integration)이 실제 브라우저로 본다. 노출·계산 완료 이벤트를 보낼지 가르는 판정은 test-conventions 「쓰지 않는 것」(분석 이벤트) 대상이고 V3(TC-011·012)이 받는다. 추가 시험 파일도 batch 포함 파일에 없다<br>- 테스트 이름: 새 제목 없음(대조 0개)<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V6 충족 · static `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`, `out/moveout.html` 에 `application/ld+json` 1건(Grep). V7 충족 · static `ui_lint.py apps/web` 종료 0, 출력 없음. V8 충족 · static `git grep -n -E "localStorage\|sessionStorage" -- apps/web/components/moveout-calculator.tsx apps/web/components/moveout-notice-panel.tsx apps/web/app/moveout` 출력 없음, 새 파일이 추적 전이라 Grep 도구로 `app/moveout/**`·`components/moveout-*` 를 다시 세어 0건. V1 일부 확인: 래퍼 `--only apps/web/test/acceptance/i3-build.test.ts`(TC-010) GATE_PARTIAL_RESULT=green, `--only apps/web/test/acceptance/i3-moveout.test.ts`(TC-002·006)는 처음 red(아래 lib 수정) 뒤 green. V2(TC-001·003·004·005·007)·V3(TC-011·012)·V5 는 Playwright 인수 시험이라 래퍼가 받지 않아 오케스트레이터 tc_runners 에 위임(워커 미실행). 빌드된 `out/moveout.html` 의 계산기 prop 은 `pageUrl:null`(빌드 환경에 사이트 주소 변수 없음, TC-005 가 기대하는 origin 경로). 최종 래퍼(--only 없음) GATE_VERIFY_RESULT=green checks=6 tree=fad7324c | skip: 기존 export 중 바뀐 것은 없다. `buildMoveoutNotice` 는 시그니처 그대로이고 공과금 둘 다일 때 합계 줄 글자만 바뀌었다(소비자: 이 batch 의 `moveout-calculator.tsx`, 단위·인수 시험). 새 export 는 `MoveoutNoticePanel` 과 `MoveoutCalculator` 의 `pageUrl` prop(호출부 `app/moveout/page.tsx` 하나). graphify MCP 연결 실패(`CONNECTION_CLOSED`) | 판별자 1건. `lib/moveout-notice.ts` 합계 줄을 고치기 전 꼴(`${namePrefix}퇴실 몫 합계`)로 Edit 로 잠시 되돌림 → 「공과금 둘 다는 블록마다 몫 줄을 잇고 합계 줄로 끝내며 퇴실 몫 단독 줄은 없다」 red(`- 퇴실 몫 합계 15,000원 / + 201호 퇴실 몫 합계 15,000원`), Edit 로 복구 뒤 green. 같은 결함을 인수 시험 TC-006 이 먼저 red 로 잡았다 | - 테스트: apps/web/lib/moveout-notice.test.ts ← V4·V1(TC-006 본문 틀) — 기존 케이스 2개 수정, 새 케이스 0개 / null 빈값 1(호실 이름이 빈 첫 줄)·판정 순서 0·경계값 0·단위 변환 0·화면 동작 0(나머지 1은 둘 다 줄 순서 판정). 화면 파일(`moveout-notice-panel.tsx`·`moveout-calculator.tsx`)은 미작성 — 복사 성공·실패·글 칸 포커스·선택은 클립보드와 포커스가 실제 브라우저에서만 관측돼 V2 인수 시험(TC-005·007, integration)이 갖고, 복사 이벤트 판정은 test-conventions 「쓰지 않는 것」(분석 이벤트) 대상이며 V3(TC-012)이 받는다<br>- 테스트 이름: 제목 1개 대조, 「호실 이름이 비어 있으면 첫 줄과 합계 줄이 앞 공백 없이 시작한다」 → 「호실 이름이 비어 있으면 첫 줄이 앞 공백 없이 시작한다」(합계 줄이 이름과 상관없어져 결과에서 뺐다)<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 1개 줄임 — 이름이 빈 둘 다 입력의 합계 줄 단언은 둘 다 시험의 합계 줄 단언과 같은 결함을 보게 돼(역변이) 지웠다<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/pitfalls.md`(P7, P27), `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`.
- 인수 시험이 기대하는 값: 안내 문자는 TC-005·006 의 줄 배열(눈금 8줄, 일수 7줄)과 한 글자도 다르면 안 된다. `moveout_calc_complete`·`moveout_notice_copy` params 는 `{ basis, utility }`(눈금이면 `day_rule` 칸 없음), `moveout_view`·`moveout_organic_view`·`moveout_to_main_click` 은 비어 있다. 시험이 보는 속성은 3절 batch 5·6 요령에 적었다.
- 호실 이름이 비어도 계산하는 기본값은 task N절 (가) 를 따른다. TASK-2 가 정산 입력의 퇴실 링크·가격 화면 처리·`moveout_main_calc_start`(`consumeMoveoutReferral` 읽는 쪽)를 이어서 한다.
