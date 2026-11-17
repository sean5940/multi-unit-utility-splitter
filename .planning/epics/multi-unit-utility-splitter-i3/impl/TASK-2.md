<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: multi-unit-utility-splitter-i3
task-id: TASK-2
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i3/brief.md
  - .planning/epics/multi-unit-utility-splitter-i3/tasks/TASK-2.md
  - .planning/epics/multi-unit-utility-splitter-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 정산 입력 화면 퇴실 링크(UX-i3-02)·가격 화면 `source=moveout`(UX-i3-03)·파생 이벤트, 통합 흐름과 배포 전 검사

## 판정 요약

- 만드는 것: `lib/plan.ts` 의 `parsePricingSource` 스텁을 채우고 단위 시험(`lib/plan.test.ts`)을 새로 둔다. 가격 화면이 주소의 `source=moveout` 을 읽어 마운트 때 `pricing_view{source:'moveout'}` 와 `moveout_pricing_view` 를 보내고(아니면 2차 그대로 `source:'page'`), 사전 등록 성공 때 `moveout_preregister_submit` 을 더 보낸다. 「계산으로 돌아가기」 는 새 클라이언트 컴포넌트가 `source` 를 읽어 href 를 `/moveout` 또는 `/` 로 둔다. 정산 입력 화면에는 참고 금액 문장 바로 뒤에 「달 중간에 나가는 호실이 있으면 퇴실 일할 계산기」 한 줄을 더하고, `calc_start` 를 보내는 자리에서 `consumeMoveoutReferral()` 이 true 면 `moveout_main_calc_start` 를 같은 params 로 한 번 더 보낸다. 마지막 통합 흐름 task 라 V3~V7(회귀 전체·SEO 0건·UI 품질 0건·운영 빌드·`firebase.json` 확인)도 여기서 본다.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 아래 다섯은 값을 정한 문서가 없어 구현 기본값으로 정했다. 이견이 있으면 알려 달라. (1) `PricingView` 는 ADR-0003 6절의 `props: { plan; source? }` 꼴이 아니라 지금 꼴(prop 없음, `useSearchParams` 를 스스로 읽음)을 유지하고 `source` 도 스스로 읽는다. task 2절 40행이 어느 꼴이든 동작이 같으면 된다고 했고, PR 「먼저 볼 곳」 에 이 결정을 적는다. (2) 돌아가기 링크만 별도 `Suspense` 로 감싸 정적 HTML 에는 fallback 의 href `/` 가 남는다. `source=moveout` 으로 들어온 사람이 hydration 전에 누르면 `/` 로 간다(task 2절 39행이 인정한 꼴). (3) 정산 입력 화면의 퇴실 링크 줄은 참고 금액 문장(`text-label`) 뒤의 별도 `<p>`(`mt-2 text-body break-keep text-ink-muted`)이고 링크 클래스는 퇴실 페이지의 `linkClass` 와 같다. brief 4.2절은 자리·문구·Key 만 정하고 글 크기·간격은 정하지 않았다. (4) `consumeMoveoutReferral()` 은 `calc_start` 를 보내는 `if` 안에서 동의 여부와 상관없이 부른다. 동의 전에 시작한 계산은 동의 뒤에도 `moveout_main_calc_start` 로 세지 않는다(`calc_start` 의 기존 정책과 같다, `calcStartedRef` 주석). (5) 새 단위 시험은 `parsePricingSource` 만 쓴다. 이벤트를 보내는지 가르는 호출 단언은 `test-conventions.md` 「쓰지 않는 것」 이라 쓰지 않고 TC-013·014 가 본다.
- 남은 위험: (a) V1·V2·V3 은 에뮬레이터 안 Playwright·vitest 인수 시험이라 워커가 직접 돌리지 않고 오케스트레이터 검증의 `tc_runners` 가 돌린다. 워커는 6절에 「위임」 으로 적는다. (b) V7 의 TC-i3-015 는 task 가 S6 배포 뒤 사람이 서명한다고 적어 4절에 `out-of-scope` 로 둔다. (c) S6 가 Firestore 데이터베이스·보안 규칙을 배포하지 않으면 운영 `moveout_preregister_submit` 이 0 이다(task N절, ADR-0003 3절 Risks 첫 줄). (d) 이 worktree 에서 graphify MCP 가 연결되지 않아(`CONNECTION_CLOSED`) 공용 심볼 fan-in 은 Grep 으로 셌다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 task 명세, brief 4.2·4.3·4.6·4.7절, `context/TASK-2.md`(TC 원문·ADR-0003 2·6절 줄), 앞 구현 문서(TASK-1, 형식 참고), 인수 시험(읽기만)과 지금 코드다. 아래 Key·문구·이벤트 params 는 모두 인수 시험이 기대하는 값이다.
- A2: 새 화면·뷰는 없다. 정산 입력 화면 안 링크 한 줄과 가격 화면의 읽기 분기만 더하므로 컨테이너 대안 검토 대상이 아니다. 퇴실 페이지는 TASK-1 이 라우트 `/moveout` 으로 만들었다.
- A3: `parsePricingSource` 는 정확히 `'moveout'` 일 때만 `'moveout'`, 그 밖(null·빈 문자열·다른 값·대소문자 다른 `'Moveout'`)은 null 이다. `parsePlan` 이 정확 일치만 받는 것과 같은 정책이다.
- A4: 가격 화면은 `useSearchParams` 를 두 군데서 읽는다. `PricingView`(plan·source, 이벤트)와 새 `PricingBackLink`(source, href). 둘 다 서로 다른 `Suspense` 경계 안이라 한쪽 suspend 가 다른 쪽을 막지 않는다. 정적 내보내기라 주소 매개변수는 브라우저에서만 읽힌다(기존 `plan` 과 같다).
- A5: 돌아가기 링크는 `BackLink({ href })`(훅 없는 내부 컴포넌트) 하나가 `Link`·`data-ux-key=uxKeys.multiUnitUtilitySplitterI203PricingBack`·클래스·글 「계산으로 돌아가기」 를 그리고, `PricingBackLink`(실제, href 는 source 로 정함)와 `PricingBackLinkFallback`(href `/`)이 그것을 부른다. 그래서 fallback 과 실제의 모양·Key 가 같다. fallback 과 실제 링크가 동시에 DOM 에 있는 순간은 없다(`Suspense` 가 fallback 을 실제로 바꾼다). 따라서 2차 시험이 Key 로 링크를 찾아도 한 개다.
- A6: 퇴실 링크의 href 는 `lib/moveout-notice.ts` 의 `MOVEOUT_PATH`(`"/moveout"`)를 쓴다. 돌아가기 링크의 퇴실 href 도 같은 상수다. 리터럴 `"/moveout"` 을 새로 흩뿌리지 않는다. 가격 화면 진입 링크 `MOVEOUT_PRICING_HREF`(`/pricing?source=moveout`)는 TASK-1 이 이미 퇴실 페이지에서 쓰고 있어 그대로 둔다.
- A7: `PreregForm` 에 선택 prop `source?: PricingSource | null` 을 더한다. 선택이라 `prereg-form.test.ts` 의 기존 렌더(`{ plan: "monthly" }`)가 그대로 돈다. `plan ?? "none"` 은 한 번만 계산해 두 이벤트가 같은 값을 쓴다. 성공(`result.ok`) 분기에서만 보내고 형식 오류·저장 실패에는 두 이벤트 모두 없다(EVT-08).
- A8: `moveout_main_calc_start` 의 params 는 `calc_start` 와 같은 객체 하나(`{ utility: form.utility, method: form.method }`)를 만들어 둘 다에 넘긴다. `track` 은 `window.gtag("event", name, params)` 로 넘기기만 하고 params 를 바꾸지 않는다(`lib/analytics.ts` 144~148행). 표지가 없으면 `calc_start` 의 횟수·params·순서는 지금과 한 글자도 다르지 않아야 한다. `maybeTrackCycleReturn()` 은 그대로 둘째 이벤트 뒤에 부른다.
- A9: 퇴실 링크는 지표 이벤트 대상이 아니다(UX-i3-02 1절). `onClick` 에 `track` 을 달지 않는다. 퇴실 페이지는 저장하지 않으므로(UXDR-0003) 이 링크가 정산 입력 값을 들고 가지 않는다. 링크는 일반 `next/link` 이동이다.
- A10: 화면 batch(2·3)는 `web-ui` 규칙과 brief 4.7절 DESIGN.md 를 따른다. `app/globals.css` 토큰만 쓰고 새 색·크기를 더하지 않는다. `ui_lint` 가 잡는 글자(색 리터럴, 문구 끝 화살표, `...`)를 쓰지 않는다. 링크 높이는 44px 이상(`min-h-11`)이다.

## 2. 영향 파일

모든 기존 경로는 이 worktree 에서 Read 또는 Grep 으로 실재를 확인했다. 신규 경로는 부모 디렉토리가 실재하고 같은 이름 파일이 없음을 Grep·Glob 으로 확인했다. qmd 색인이 이 worktree 에서 0건이라 qmd 로는 찾지 못했고 출처는 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/plan.ts` | 수정 | `parsePricingSource` 스텁을 채운다(`'moveout'` 말고는 null). 스텁 주석을 지운다 | read |
| `apps/web/lib/plan.test.ts` | 신규 | `parsePricingSource` 단위 시험: `'moveout'`·null·다른 문자열·대문자 `'Moveout'` | read |
| `apps/web/components/pricing-view.tsx` | 수정 | `source` 를 스스로 읽고 마운트 이벤트를 가른다(moveout 이면 `pricing_view{moveout}`+`moveout_pricing_view`, 아니면 `pricing_view{page}`). `PreregForm` 에 `source` 를 넘긴다 | read |
| `apps/web/components/pricing/prereg-form.tsx` | 수정 | 선택 prop `source` 를 받아 성공 때 `source === 'moveout'` 이면 `moveout_preregister_submit` 을 더 보낸다 | read |
| `apps/web/components/pricing/pricing-back-link.tsx` | 신규 | `'use client'`: `PricingBackLink`(source 로 href 결정)·`PricingBackLinkFallback`(href `/`)·공유 `BackLink` | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 맨 위 정적 `Link` 를 `<Suspense fallback={<PricingBackLinkFallback />}><PricingBackLink /></Suspense>` 로 바꾼다. h1·출시 예정 문장·`PlanList` fallback·`PricingView` 경계는 그대로, 순서 불변 | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | 참고 금액 문장 뒤에 퇴실 링크 줄을 더하고 `changeUnit` 의 `calc_start` 직후 `moveout_main_calc_start` 를 조건부로 보낸다 | read |

읽기만 하는 기존 파일: `lib/analytics.ts`(`track`·이벤트 타입 `moveout_main_calc_start`·`moveout_pricing_view`·`moveout_preregister_submit`·`pricing_view` source `'moveout'` 이 이미 있다), `lib/moveout-analytics.ts`(`consumeMoveoutReferral`), `lib/moveout-notice.ts`(`MOVEOUT_PATH`), `lib/ux-keys.ts`(`I302MoveoutLink`·`I203PricingBack` 이 이미 있다), `app/moveout/page.tsx`(`linkClass` 문자열 참조), `components/moveout-main-link.tsx`(문장 모양 참조), `components/pricing/plan-list.tsx`, `components/settlement/settlement-screen.tsx`(`SettlementForm` 의 유일한 호출부), `e2e/acceptance/i3-links.spec.ts`·`e2e/support/app.ts`(QA 소유, 기대값 확인만).

**손대지 말 것**
- 퇴실 페이지 `app/moveout/**`·`components/moveout-*.tsx`·`lib/moveout*.ts`(TASK-1). 이 task 의 TC 가 퇴실 페이지 쪽 결함으로 지면 그 줄만 고치고 PR 「먼저 볼 곳」 에 적는다. 링크 스타일 문자열은 새로 복사하고 TASK-1 파일에서 꺼내 공유하지 않는다.
- `lib/analytics.ts`(이벤트 타입·`track`·2차 이벤트 이름·뜻), `components/pricing/plan-list.tsx`(가격 문구·「출시되면 열리는 것」 목록), `lib/preregister.ts`.
- 2차 Key 문자열·순서·개수. 퇴실 링크는 본문 맨 끝(참고 금액 문장 뒤)에 두어 2차 시험이 찾는 요소의 순서·개수를 바꾸지 않는다. `/pricing` 의 title·description·h1 도 그대로다.
- `calc_start` 의 횟수·params(표지 없을 때), 한도 창 `/pricing?plan=` 이동과 「고른 요금제」 표지(`plan` 읽기), TASK-1 TC-i3-001~007·010~012.
- 시험 파일 `apps/web/e2e/acceptance/i3-links.spec.ts`·`apps/web/test/acceptance/**`·`apps/web/e2e/support/**`(QA 소유), `.github/`·`ultra.config.json`·`firebase.json`·`firestore.rules`·`apps/web/package.json`(패키지 추가 금지).

## 3. Commit 로드맵

게이트·시험은 래퍼로만 돌린다. `~` 는 절대 경로로 풀지 않고 vitest·eslint·tsc·playwright 를 직접 부르지 않는다. 래퍼 `--only` 는 `apps/web/**/*.test.ts` 만 받는다. 인수 시험(V1·V2·V3)은 에뮬레이터가 필요해 오케스트레이터 검증의 `tc_runners` 가 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 가격 화면이 `source=moveout` 을 읽고 퇴실 유입 이벤트를 보낸다 | `apps/web/lib/plan.ts`, `apps/web/lib/plan.test.ts`, `apps/web/components/pricing-view.tsx`, `apps/web/components/pricing/prereg-form.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3 --only apps/web/lib/plan.test.ts` |
| 2 | 가격 화면 「계산으로 돌아가기」 를 들어온 곳으로 보낸다 | `apps/web/components/pricing/pricing-back-link.tsx`, `apps/web/app/pricing/page.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(새 시험 파일 없음) |
| 3 | 정산 입력 화면에 퇴실 링크와 `moveout_main_calc_start` 를 더한다 | `apps/web/components/settlement/settlement-form.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(`--only` 없이, 마지막 한 번) |

분할 근거: 가격 화면 전체는 파일 여섯(plan·plan.test·pricing-view·prereg-form·back-link·page)이라 5개 상한을 넘어 둘로 나눴다. batch 1 은 "가격 화면이 source 를 안다"(판정 `parsePricingSource` 와 그것을 쓰는 이벤트 분기·등록 성공 이벤트)이고, batch 2 는 "돌아가기 링크"(새 컴포넌트와 그 배치를 같은 batch 에 둔다, 위젯 신설과 배치를 나누지 않는다)이다. 정산 입력 화면은 책임이 달라 batch 3 이다. batch 1 은 화면 동작이 보이는 첫 batch 다(`/pricing?source=moveout` 이 바로 이벤트를 낸다). batch 2·3 은 새 시험 파일이 없다. 링크 href 결정(`source === 'moveout' ? MOVEOUT_PATH : '/'`)은 분기 둘이고 TC-009 가 두 값을 모두 본다. 이벤트 호출 단언은 시험으로 쓰지 않는다(5절). 시험 이름은 한국어 완결 문장이다.

### Batch 1 작성 요령(`plan.ts`·가격 화면 이벤트)

- `lib/plan.ts`: 본문을 `return value === "moveout" ? "moveout" : null;` 로 바꾸고 주석을 「주소의 source 는 'moveout' 과 정확히 같을 때만 받는다」 꼴로 고친다. 인자 이름을 `_value` 에서 `value` 로 바꾼다. `PricingSource`·`MOVEOUT_PRICING_HREF`·`parsePlan`·`pricingHref` 는 건드리지 않는다.
- `lib/plan.test.ts`(신규, jsdom 불필요): 결함 종류 null·빈값 처리에 든다. 케이스 넷. 통과 하나(`'moveout'` → `'moveout'`)와 탈락 셋(null → null, 다른 값 `'dialog'`·`'page'` 중 하나 → null, 대소문자 다른 `'Moveout'` → null). 같은 방향 탈락은 셋까지다. 이름 예: 「source 가 moveout 이면 moveout 으로 읽는다」, 「source 가 없으면 null 이다」, 「source 가 다른 값이면 null 이다」, 「대소문자가 다른 Moveout 은 받지 않는다」. 대응 V 는 V1(TC-009 의 `source=moveout`/없음 분기).
- `components/pricing-view.tsx`: `const params = useSearchParams();` 로 한 번 받아 `plan = parsePlan(params.get("plan"))`, `source = parsePricingSource(params.get("source"))`. 마운트 effect(deps `[source]`, 값이 문자열·null 이라 한 번만 돈다)에서 `source === "moveout"` 이면 `track({ name: "pricing_view", params: { source: "moveout" } })` 뒤 `track({ name: "moveout_pricing_view", params: {} })`, 아니면 `track({ name: "pricing_view", params: { source: "page" } })` 만. 윗 주석(「source=page」 라고만 적힌 부분)을 새 동작에 맞게 고친다. `<PreregForm plan={plan} source={source} />` 로 넘긴다. 화면 문구·구조·`PlanList` 는 그대로.
- `components/pricing/prereg-form.tsx`: `{ plan, source }: { plan: Plan | null; source?: PricingSource | null }`(`PricingSource` 는 `../../lib/plan` 에서 type import). 성공 분기에서 `const eventPlan = plan ?? "none"` 으로 `preregister_submit` 을 보낸 뒤 `if (source === "moveout")` 일 때만 `moveout_preregister_submit{ plan: eventPlan }`. 그 밖의 줄(이메일 검사·저장 실패 복구·문구·Key)은 바꾸지 않는다.

### Batch 2 작성 요령(돌아가기 링크)

- `components/pricing/pricing-back-link.tsx`: 첫 줄 `"use client"`. `BackLink({ href }: { href: string })` 는 지금 `page.tsx` 에 있는 `Link` 를 그대로 옮긴다(`data-ux-key={uxKeys.multiUnitUtilitySplitterI203PricingBack}`, 클래스 `inline-flex h-11 items-center text-body font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-action`, 글 「계산으로 돌아가기」). `export function PricingBackLink()` 는 `parsePricingSource(useSearchParams().get("source"))` 가 `"moveout"` 이면 `MOVEOUT_PATH`, 아니면 `"/"` 를 `BackLink` 에 준다. `export function PricingBackLinkFallback()` 은 `<BackLink href="/" />`. `BackLink` 는 export 하지 않는다.
- `app/pricing/page.tsx`: 맨 위 `Link` 블록을 `<Suspense fallback={<PricingBackLinkFallback />}><PricingBackLink /></Suspense>` 로 바꾼다. 더는 안 쓰는 `next/link`·`uxKeys.multiUnitUtilitySplitterI203PricingBack` 참조 import 를 정리하되 `uxKeys` 는 `ComingSoon` 이 쓰므로 남긴다(`Link` import 만 지운다). h1·출시 예정 문장·`<Suspense fallback={<PlanList selected={null} />}>` 블록은 한 글자도 바꾸지 않는다. `metadata` 도 그대로. 정적 HTML 에서 순서는 돌아가기 링크(fallback) → h1 → 출시 예정 문장 → 가격 줄 이고 `<h1` 은 하나다.
- 이 batch 끝에서 V4(`seo_static.py`)·V5(`ui_lint.py`)를 본다. 명령은 4절 V4·V5 원문이다.

### Batch 3 작성 요령(정산 입력 화면)

- `components/settlement/settlement-form.tsx`: import 에 `Link from "next/link"`, `consumeMoveoutReferral` from `"../../lib/moveout-analytics"`, `MOVEOUT_PATH` from `"../../lib/moveout-notice"` 를 더한다.
- 링크 줄: 지금 `<p className="mt-6 text-label text-ink-muted">사설 계량기 눈금으로 나눈 참고 금액입니다.</p>` 바로 뒤, `<BottomDock>` 앞에 `<p className="mt-2 text-body break-keep text-ink-muted">달 중간에 나가는 호실이 있으면{" "}<Link href={MOVEOUT_PATH} data-ux-key={uxKeys.multiUnitUtilitySplitterI302MoveoutLink} className="inline-flex min-h-11 items-center rounded-control font-medium text-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action">퇴실 일할 계산기</Link></p>`. 클래스는 `app/moveout/page.tsx` 의 `linkClass` 와 같은 문자열이다. 이 줄은 `hasSaved`·첫 방문 모두 늘 그려진다(UX-i3-02 default·empty 둘 다).
- `changeUnit`: 첫 `curr` 변경 분기에서 `const params = { utility: form.utility, method: form.method };` 로 한 번 만들어 `track({ name: "calc_start", params })` 를 보내고, 바로 뒤 `if (consumeMoveoutReferral()) { track({ name: "moveout_main_calc_start", params }); }`, 그 뒤 기존 `maybeTrackCycleReturn()`. 표지 소비는 이 `if (field === "curr" && !calcStartedRef.current)` 분기 안에서만 일어난다(첫 변경 한 번). 불러오기·다음 달 채우기는 `changeUnit` 을 거치지 않으므로 표지를 소비하지 않는다. `calcStartedRef` 주석(「동의 전에 시작한 계산을 동의 뒤에 다시 세지 않는다」)에 한 줄을 더해 `moveout_main_calc_start` 도 같다고 적는다.
- 그 밖의 줄(합계 바·한도 창·정산 파일 줄·문구)은 바꾸지 않는다.
- 이 batch 끝에서 래퍼 전체(`--only` 없이), V4·V5·V6·V7 을 본다.

## 4. 검증 매핑

V1·V2·V3 은 에뮬레이터와 정적 빌드가 필요해 워커가 직접 돌리지 않고 오케스트레이터 검증의 `tc_runners` 가 돌린다. 마지막 열의 명령은 task 원문 그대로이며 사람이 손으로 확인할 때 쓴다. V4·V5·V6·V7 은 워커가 batch 끝에서 직접 돌린다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(Playwright). `i3-links.spec.ts` TC-008(퇴실 링크를 눌러 빈 입력의 `/moveout` 이 열림)은 batch 3, TC-009 의 `/pricing?source=moveout` 가격·출시 예정·등록 입력 노출은 batch 1, 돌아가기 href(`/moveout`, `/pricing` 직접이면 `/`)는 batch 2 | (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i3-008·009 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"`. |
| V1 | 1 | unit | `lib/plan.test.ts`: `parsePricingSource('moveout')` 는 `'moveout'`, null·`'dialog'`·`'Moveout'` 는 null. batch 1 끝에 `gate_verify.sh --only apps/web/lib/plan.test.ts` 로 돌린다 | (integration, Playwright): 검증의 tc_runners Playwright 실행에서 TC-i3-008·009 가 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"`. |
| V2 | 1, 3 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners(Playwright, 에뮬레이터). `i3-links.spec.ts` TC-013(`moveout_main_calc_start` 한 번·같은 params·표지 삭제·직접 진입과 31분 전 표지에는 없음)은 batch 3, TC-014(`pricing_view{moveout}`·`moveout_pricing_view` 한 번씩, `abc@` 에는 등록 이벤트 없음, 성공 때 두 등록 이벤트 `{plan:'none'}`·이메일 값 없음·에뮬레이터 문서, `/pricing` 직접이면 퇴실용 이벤트 없음)는 batch 1 | (integration, 지표 이벤트): 같은 실행에서 TC-i3-013(EVT-04·05)·TC-i3-014(EVT-07·08, 에뮬레이터)가 green 이다. |
| V3 | 1, 2, 3 | integration | 실행 주체: 오케스트레이터 검증의 tc_runners. batch 3 끝(모든 변경 뒤)에 `npm run build` 와 vitest 인수 시험 전체·Playwright 전체 실패 0 을 본다. 2차 TC-i2-012·014·015·016(`calc_start`·`pricing_view{page}`·`preregister_submit`·한도 창 `/pricing?plan=` 이동과 요금제 표지)과 1차 TC-001~020, 3차 TC-i3-001~014 | (회귀, 인수 시험 전체): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test"` 에서 실패가 0 이다. 3차 TC-i3-001~014, 2차 TC-i2-001~016, 1차 TC-001~020 이 모두 green 이다. |
| V4 | 2, 3 | static | batch 2 끝과 3 끝에 래퍼가 `apps/web/out` 을 만든 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 종료 코드 0 과 「찾은 것 0건」(`legal_link_missing` 포함)을 6절에 붙이고, `apps/web/out/pricing.html` 의 `<h1` 이 하나인지 Grep 으로 센다 | (static, SEO 0건): `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이다(`legal_link_missing` 포함). `apps/web/out/pricing.html` 에 `<h1` 이 하나 있다. |
| V5 | 2, 3 | static | batch 2 끝과 3 끝에 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 종료 코드 0 | (static, UI 품질 0건): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V6 | 3 | static | batch 3 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i3`(`--only` 없이)가 `GATE_VERIFY_RESULT=green` 이다. 래퍼 `gates`(설치·lint·타입·단위 시험·빌드·운영 빌드)가 `npm --prefix apps/web ci && npm --prefix apps/web run build` 를 포함해 모두 종료 코드 0 이다 | (운영 빌드): `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `ultra.config.json` 의 `gates` 전부가 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |
| V7 | 3 | static | 저장소 루트 `firebase.json` 을 Read 해 `firestore.rules` 가 `"firestore": { "rules": "firestore.rules" }` 로 연결돼 있음을 확인만 한다(고치지 않는다, 지금 확인함) | (배포 뒤 확인 준비): TC-i3-015(device_manual, `phase: post_deploy`)는 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다. 저장소 루트 `firebase.json` 의 `firestore` 설정이 `firestore.rules` 를 가리키는지 확인만 한다(고치지 않는다). |
| V7 | - | out-of-scope | TC-i3-015 는 S6 운영 배포 뒤 사람이 서명하는 `post_deploy` 시험이라 task V7 줄이 스스로 이 task 에서 돌리지 않는다고 적었다. 운영 Firestore 데이터베이스·보안 규칙 배포와 GA4 실시간 확인은 S6 몫이다 | (배포 뒤 확인 준비): TC-i3-015(device_manual, `phase: post_deploy`)는 S6 배포 뒤 사람이 서명하므로 이 task 에서 돌리지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1(회귀, 돌아가기 링크): 링크를 `Suspense` 안으로 옮기면 정적 HTML 의 href 는 늘 `/` 라서 `source=moveout` 으로 직접 들어온 사람이 hydration 전에 누르면 퇴실 페이지가 아니라 `/` 로 간다. 대응: task 2절이 인정한 꼴이고, 정적 export 의 hydration 은 짧다. h1·출시 예정 문장·가격 줄은 경계 밖이라 SEO 정적 HTML 은 2차와 같다(V4 로 확인). fallback 과 실제가 같은 `BackLink` 를 쓰므로 모양·Key 가 어긋나지 않는다(A5).
- 리스크 2(회귀, `calc_start`): `consumeMoveoutReferral` 은 표지를 읽자마자 지운다. 이 호출을 `calc_start` 분기 밖에 두면 입력 전 렌더마다 표지가 지워져 이벤트가 사라진다. 대응: 호출을 첫 `curr` 변경 분기 안에만 두고(batch 3), 불러오기·다음 달 채우기 경로는 이 분기를 지나지 않는다. 표지 없음이면 `calc_start` 의 횟수·params 는 그대로라 TC-i2-012·016 이 지킨다.
- 리스크 3(이벤트 중복): `PricingView` 의 마운트 effect deps 를 `[source]` 로 둔다. 같은 마운트에서 `source` 가 바뀌는 클라이언트 이동은 돌아가기 링크가 `/moveout` 으로 가므로 사실상 없고, 그래도 바뀌면 새 source 로 한 번 더 센다(그 화면은 새로 열린 것과 같다). `[]` 로 두려면 lint 경고를 끄는 주석이 필요해 쓰지 않았다. `pricing_view` 가 moveout 일 때 `source:'page'` 가 같이 나가지 않도록 두 분기를 `return` 으로 가른다(TC-014).
- 리스크 4(공용 심볼 fan-in): graphify MCP 가 이 worktree 에서 연결되지 않아(`CONNECTION_CLOSED`) graphify 로는 못 셌다. 대신 `apps/web` 전체 Grep 으로 호출부를 셌다. `parsePricingSource` 호출부는 현재 0(스텁이라 아직 아무도 안 부른다, 이 task 가 `pricing-view.tsx`·`pricing-back-link.tsx` 둘을 새로 만든다). 대조군 `parsePlan` 은 같은 Grep 이 `pricing-view.tsx` 와 `test/acceptance/i2-pricing.test.ts` 를 찾아 Grep 이 호출부를 센다는 것을 확인했다. `PricingView` 호출부 1(`app/pricing/page.tsx`, prop 없음 꼴을 유지하므로 호환), `PreregForm` 호출부 2(`pricing-view.tsx`, `prereg-form.test.ts` — 새 prop `source` 는 선택이라 기존 렌더가 안 깨진다), `SettlementForm` 호출부 1(`settlement-screen.tsx`, 시그니처 불변), `consumeMoveoutReferral` 호출부는 시험 파일뿐(이 task 가 `settlement-form.tsx` 하나를 더한다). 모두 5 이하이고 시그니처가 호환이라 batch 분할·호환성 전략이 더 필요하지 않다.
- 리스크 5(스타일 복사): 퇴실 링크 클래스를 `app/moveout/page.tsx` 에서 꺼내 공유하지 않고 문자열을 복사한다. TASK-1 파일을 건드리지 않기 위해서다. 클래스가 바뀌면 두 곳을 같이 고쳐야 한다. 대응: 두 곳 모두 한 줄 문자열이고 `ui_lint` 가 잡는 값이 아니라 위험이 작다. 공유는 다음 정리 task 로 미룬다.
- 리스크 6(이벤트 시험 부재): `PreregForm` 의 `moveout_preregister_submit`·`PricingView`·`settlement-form` 의 이벤트 분기는 단위 시험이 없다. 호출 단언은 `test-conventions.md` 「쓰지 않는 것」 이라 쓰지 않았고 TC-013·014 인수 시험이 횟수·params·부정 경우를 본다(V2). 대응: batch 1·3 에서 인수 시험을 못 돌리므로 워커는 변경 줄이 4절 시나리오의 조건(성공 분기에서만, 표지 소비 위치)과 같은지 diff 로 스스로 대조해 6절에 적는다.
- 리스크 7(`verify_gate_mapping`): task V 줄이 `V1 (integration, Playwright):` 꼴이라 스크립트가 못 읽으면 `GATE_MAPPING=skipped` 일 수 있다(TASK-1 문서 리스크 7). 그때는 4절이 V1~V7 을 모두 덮음을 손으로 확인한다.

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
| 1 | V1(unit) 충족 · unit `apps/web/lib/plan.test.ts`, `GATE_PARTIAL_RESULT=green checks=1 sha=a1e0233 files=1`<br>V1·V2·V3(integration) 미실행 — 위임: 4절대로 오케스트레이터 검증의 tc_runners 가 TC-i3-009·014 와 회귀 전체를 돌린다(satisfied: not-yet)<br>V2 diff 대조: `pricing-view.tsx` 마운트 effect 가 source=moveout 이면 `pricing_view{moveout}`·`moveout_pricing_view` 를 보내고 `return` 해 `source:'page'` 가 같이 나가지 않는다. 아니면 `pricing_view{page}` 만. `prereg-form.tsx` 는 `result.ok` 분기 안에서만 `moveout_preregister_submit{plan: eventPlan}` 을 보내고 형식 오류·저장 실패 분기는 손대지 않았다<br>참고: 이 worktree 에 node_modules 가 없어 첫 partial 이 `Cannot find module 'vitest/config'` 로 red 였다. 래퍼 전체 1회(`GATE_VERIFY_RESULT=green checks=6 sha=a1e0233`)로 설치한 뒤 partial 을 다시 돌렸다 | skip: `.planning/graphify-out/graph.json` 이 이 worktree 에 없고 graphify MCP 가 `CONNECTION_CLOSED`. Grep 으로 셌다 — `parsePricingSource` 호출부 1(`pricing-view.tsx`, 시험 제외), `PreregForm` 호출부 2(`pricing-view.tsx`, `prereg-form.test.ts`, 새 prop 은 선택이라 호환), `PricingView` 호출부 1(`app/pricing/page.tsx`, 시그니처 그대로) | 판별자: `parsePricingSource` 본문. 옛 스텁(늘 null)으로 바꾸면 「moveout 이면 moveout 으로 읽는다」 red, 대소문자 무시(`toLowerCase()`) 변이면 「Moveout 이면 null」 red, null 을 받아 주는 변이면 「source 가 없으면 null」 red. 셋 다 확인 뒤 원래 코드로 돌려 green | 테스트: `apps/web/lib/plan.test.ts` ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 1개 삭제 — 계획의 「다른 값 'dialog'」 케이스는 같은 방향 탈락 셋째라 규약상 하나 줄였다. 이 케이스를 지우고 판정을 열어도(`value ? 'moveout' : null`) 「Moveout 이면 null」 케이스가 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 래퍼 전체 `GATE_VERIFY_RESULT=green checks=6 sha=a1e0233 tree=5ec3c46b6a4edaa533202b3dcd07dba951ae83cf tests=unset`<br>V4 충족 · static `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`. `apps/web/out/pricing.html` 의 `<h1` 은 1개(Grep -o). 정적 HTML 순서는 돌아가기 링크(fallback, `href="/"`, Key `ux.multi_unit_utility_splitter_i2.03.pricing_back`) → h1 → 출시 예정 문장 → 가격 줄<br>V5 충족 · static `ui_lint.py apps/web` 종료 코드 0, 출력 없음<br>V1·V3(integration) 미실행 — 위임: 오케스트레이터 검증의 tc_runners 가 TC-i3-009 돌아가기 href(`/moveout`·`/`)와 회귀 전체를 돌린다(satisfied: not-yet)<br>화면 띄워 보기(375·1280 캡처): 못 했다 — brief 가 playwright 를 직접 부르지 말라고 했고 개발 서버 실행도 위임 범위 밖이다. 링크 모양·Key·클래스는 옛 `page.tsx` 의 `Link` 를 글자 그대로 옮겼다 | skip: 기존 공용 심볼의 시그니처·이름은 바뀌지 않았다(새 export `PricingBackLink`·`PricingBackLinkFallback` 둘만 더했다, 호출부 `app/pricing/page.tsx` 1). `.planning/graphify-out/graph.json` 이 이 worktree 에 없고 graphify MCP 도 `CONNECTION_CLOSED` | 안 돌림 — 이 batch 는 새 시험 파일이 없다. 링크 목적지를 정하는 판정 `parsePricingSource` 는 batch 1 에서 revert-to-red 를 확인했다 | 테스트: 미작성 — href 결정은 `parsePricingSource` 결과에 대한 분기 둘이라 추출 문턱(분기 3개 이상) 아래이고, 판정 본체는 batch 1 `lib/plan.test.ts` 가 확인한다. 두 목적지(`/moveout`·`/`)는 V1 의 TC-i3-009(integration)가 모두 본다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 해당 없음(새 케이스 0개)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V6 충족 · static 래퍼 전체(`--only` 없이) `GATE_VERIFY_RESULT=green checks=6 sha=a1e0233 tree=e1ebfa2b04fdcf14c5a1986bf17cc708bf84b552 tests=unset`. gates 6개(설치·eslint·tsc·단위 시험·빌드·`npm --prefix apps/web ci && npm --prefix apps/web run build`) 모두 ok<br>V4 충족 · static `seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`. `out/pricing.html` 의 `<h1` 1개. `out/index.html` 에 퇴실 링크(Key `ux.multi_unit_utility_splitter_i3.02.moveout_link`, `href="/moveout"`)가 정적으로 들어 있다<br>V5 충족 · static `ui_lint.py apps/web` 종료 코드 0, 출력 없음<br>V7 충족 · static 저장소 루트 `firebase.json` 7~8행 `"firestore": { "rules": "firestore.rules" }` 를 Read 로 확인만 했다(고치지 않음). TC-i3-015 는 out-of-scope(S6 배포 뒤 사람 서명)<br>V1·V2·V3(integration) 미실행 — 위임: 오케스트레이터 검증의 tc_runners 가 TC-i3-008·013 과 회귀 전체를 돌린다(satisfied: not-yet)<br>V2 diff 대조: `consumeMoveoutReferral()` 은 `if (field === "curr" && !calcStartedRef.current)` 분기 안에서만, `calc_start` 직후에 한 번 불린다. 두 이벤트가 같은 `params` 객체를 쓴다. 표지가 없으면 `calc_start` 의 횟수·params·순서와 `maybeTrackCycleReturn()` 위치는 그대로다. 퇴실 링크는 `hasSaved` 와 상관없이 참고 금액 문장 바로 뒤, `<BottomDock>` 앞에 늘 그려지고 `onClick` 이 없다<br>화면 띄워 보기(375·1280 캡처): 못 했다 — batch 2 와 같은 사유 | skip: 공용 심볼의 시그니처·이름이 바뀌지 않았다(`SettlementForm` props 그대로, 호출부 `settlement-screen.tsx` 1). `consumeMoveoutReferral`·`MOVEOUT_PATH` 는 읽기만 한다. `.planning/graphify-out/graph.json` 이 이 worktree 에 없고 graphify MCP 도 `CONNECTION_CLOSED` | 안 돌림 — 이 batch 는 새 시험 파일이 없다. 이벤트 분기는 「쓰지 않는 것」 이라 단위 시험 대상이 아니고 TC-i3-008·013(integration, 위임)이 본다 | 테스트: 미작성 — `moveout_main_calc_start` 를 보낼지 가르는 판정은 `test-conventions.md` 「쓰지 않는 것」(분석 이벤트를 보낼지 확인하는 테스트)이다. 퇴실 링크는 조건 없이 늘 그려지고 목적지가 상수(`MOVEOUT_PATH`)라 가를 판정이 없다. 링크 이동은 V1 의 TC-i3-008(integration)이 본다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 해당 없음(새 케이스 0개)<br>주석 문체: 직역·의인화·자리 0건 |

### 메인 세션의 인수 시험 실행 (batch 3 뒤)

- 에뮬레이터 실행 막힘: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i3-links.spec.ts"` 를 두 번 돌렸고 두 번 다 `Could not start Firestore Emulator, port taken` 으로 끝났다. 8080·4400·4500 을 이 세션 밖의 프로세스가 잡고 있었다. 포트 확인 명령(`lsof`)은 권한에서 거부됐다.
- 에뮬레이터 없이 `apps/web` 에서 `npx playwright test` 전체를 돌렸다. 37건 가운데 31건 green, 6건 red.
- green: TC-i3-008·009·013(이 task 몫)과 TC-i3-001·003·004·005·007·011·012, 2차 TC-i2-001·003·004·005·009·011·012·013·014·016, 1차 notice·pricing 의 에뮬레이터 없는 TC.
- red 6건: TC-i2-006·008·015, TC-i3-014, 1차 TC-012·020. 모두 사전 등록 저장 또는 에뮬레이터 문서 읽기 단계에서 진다. TC-012 는 `에뮬레이터 없음(FIRESTORE_EMULATOR_HOST 가 없다)` 문자열로 지고, TC-i3-014 는 화면이 「신청 보내는 중」(버튼 disabled)에서 멈춰 `submitPreregistration` 이 끝나지 않았다(error-context 스냅숏). 이번 diff 는 `prereg-form.tsx` 의 `result.ok` 분기 안에 이벤트 한 줄만 더해 저장 요청 앞쪽을 바꾸지 않는다. 그래서 회귀가 아니라 에뮬레이터 부재로 판정했다.
- TC-i3-014 가운데 가격 화면 진입 단언(`pricing_view{source:'moveout'}` 1건·`moveout_pricing_view` 1건)과 `abc@` 제출 때 등록 이벤트 0건은 통과한 뒤 저장 단계에서 멈췄다.
- vitest 인수 시험(`apps/web` 에서 `npx vitest run test/acceptance`)도 에뮬레이터 없이 돌렸다. 13건 가운데 10건 green, 3건 red(TC-013 규칙·TC-011·TC-i2-007). 셋 모두 `에뮬레이터 없음` 또는 `error:no-emulator` 로 졌고 이번 diff 가 바꾸지 않은 `lib/preregister`·`firestore.rules` 를 본다.
- 오케스트레이터 검증의 tc_runners 가 에뮬레이터 안에서 V1·V2·V3 을 다시 돈다. 이 세션에서는 V1(TC-i3-008·009)과 V2 의 TC-i3-013 만 충족을 확인했고 TC-i3-014 와 V3 전체는 미확정이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`(Suspense·`useSearchParams`·정적 내보내기), `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/firebase-gcp.md`.
- PR 「먼저 볼 곳」 에 적을 것: (1) `PricingView` 꼴을 ADR-0003 6절의 props 꼴이 아니라 지금 꼴(prop 없음)로 유지하고 `source` 도 스스로 읽었다. (2) 돌아가기 링크는 별도 `Suspense` 로 감쌌고 정적 HTML 의 href 는 `/` 다. (3) 퇴실 페이지 쪽 결함으로 TC 가 졌다면 그 줄만 고치고 적는다.
- 같은 epic 의 TASK-1 impl 문서를 형식 참고로만 읽었다. 다른 task·INDEX 는 읽지 않았다.
