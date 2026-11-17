# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 테스트 계획과 ADR 원문은 검색 색인에도 없다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. 화면 상태·보이는 문구·Key 는 `../brief.md` 4.2·4.3·4.6절 사본을 본다.

## 1. 이 task 가 green 으로 만드는 TC

- 원본: Product `epics/multi-unit-utility-splitter-i3/test-plan.md` (git_blob `94b08e42810fcf81234255d62f6752d81620ef02`). 테스트 계획 1절 범위와 전략(기준 입력 정의)·4절 실행 환경 원문은 `./TASK-0d.md` 1·3절 사본과 같다.
- 시험 파일(TASK-0d 가 쓴다): `apps/web/e2e/acceptance/i3-links.spec.ts`(TC-008·009·013·014).

> ### TC-multi-unit-utility-splitter-i3-008 퇴실 페이지와 정산 입력 화면이 서로 링크로 열리고 다시 연 퇴실 페이지는 비어 있다
> verifies: AC-multi-unit-utility-splitter-i3-006; oracle: integration
>
> - 전제·동작·관측: `/moveout` 에 눈금 기준 입력을 넣은 뒤 `01.main_link`(「매달 호실 정산하기」)를 누르면 주소가 `/` 이고 `i2.01.bill_total` 과 `i2.01.unit_row` 가 보인다. 그 화면 본문 끝의 `02.moveout_link` 가 「퇴실 일할 계산기」 이고 그것을 누르면 주소가 `/moveout` 이며 `01.unit_name`·`01.moveout_date`·첫 `01.bill_total`·첫 `01.bill_usage`·첫 `01.meter_prev`·첫 `01.meter_moveout` 값이 모두 비어 있고 `01.utility_electric`·`01.basis_meter` 가 `aria-pressed="true"`, `01.result_empty` 가 보인다. `localStorage`·`sessionStorage` 어디에도 「201호」·「1160」 값이 없다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-006, UXDR-0003, ADR-0003 2절.
>
> ### TC-multi-unit-utility-splitter-i3-009 퇴실 페이지 구독 안내 줄에서 가격 화면을 열면 가격·출시 예정·사전 등록 입력이 보인다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: integration
>
> - 전제·동작·관측: `/moveout` 의 `01.sub_notice` 가 「본 정산표 안에서 여러 호실의 입주·퇴실 날짜를 반영하는 기능은 월 4,900원·연 39,000원 구독으로 출시 예정입니다.」 이고 `01.pricing_link` 가 「구독 안내 보기」 다. `01.pricing_link` 를 누르면 주소가 `/pricing?source=moveout` 이고 `i2.03.plan_monthly` 가 「월 4,900원」, `i2.03.plan_yearly` 가 「연 39,000원」 을 담으며 `i2.03.coming_soon` 이 「구독은 출시 예정입니다. 지금은 결제하지 않습니다.」, `i2.03.prereg_email` 이 보이고 `i2.03.plan_selected` 는 없다. 그 화면의 「계산으로 돌아가기」 링크 href 가 `/moveout` 이고, `/pricing` 을 바로 열면 같은 링크 href 가 `/` 다(Playwright). 근거: AC-multi-unit-utility-splitter-i3-007, UX-multi-unit-utility-splitter-i3-01 3절 문구.
>
> ### TC-multi-unit-utility-splitter-i3-013 매달 호실 정산하기 클릭 뒤 같은 탭 30분 안의 첫 정산 시작에만 moveout_main_calc_start 가 난다
> verifies: AC-multi-unit-utility-splitter-i3-006; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-04, EVT-multi-unit-utility-splitter-i3-05
>
> - 전제·동작·관측: 동의를 마친 저장소 빈 컨텍스트에서 `/moveout` 의 `01.main_link` 를 누르면 `moveout_to_main_click` 이 params 없이 한 번 나고 `sessionStorage['muus.moveout_ref.v1']` 에 시각이 써진다. 열린 `/` 에서 첫 `i2.01.unit_curr` 에 1100 을 넣으면 `calc_start` 와 `moveout_main_calc_start` 가 한 번씩 나고 두 params 가 같으며(`utility`·`method` 값) 표지가 지워진다. 다른 `i2.01.unit_curr` 를 더 바꿔도 `moveout_main_calc_start` 는 다시 나지 않는다. 퇴실 페이지를 거치지 않고 `/` 를 바로 연 새 컨텍스트와, `addInitScript` 로 `muus.moveout_ref.v1` 에 31분 전 시각을 넣은 새 컨텍스트에서는 `calc_start` 가 나도 `moveout_main_calc_start` 가 없다(페이지 이동을 넘어 모은 dataLayer, Playwright). 근거: EVT-multi-unit-utility-splitter-i3-04·05, MET-multi-unit-utility-splitter-i3-02.
>
> ### TC-multi-unit-utility-splitter-i3-014 퇴실 페이지에서 연 가격 화면에 moveout_pricing_view, 그 화면의 사전 등록 성공에 moveout_preregister_submit 이 난다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: integration; observes: EVT-multi-unit-utility-splitter-i3-07, EVT-multi-unit-utility-splitter-i3-08
>
> - 전제·동작·관측: 에뮬레이터에 붙은 빌드에서 동의 뒤 `/moveout` 의 `01.pricing_link` 를 누르면 `/pricing?source=moveout` 에서 `pricing_view`(`{ source: 'moveout' }`)와 `moveout_pricing_view`(params 없음)가 한 번씩 나고 `pricing_view`(`{ source: 'page' }`)는 없다. `abc@` 제출에는 두 등록 이벤트가 모두 없다. `owner@example.com` 을 제출해 `i2.03.prereg_done` 이 보이면 `preregister_submit`(`{ plan: 'none' }`)과 `moveout_preregister_submit`(`{ plan: 'none' }`)이 한 번씩 나고 params 어디에도 이메일 값이 없으며 에뮬레이터에 `{ email: 'owner@example.com', plan: null }` 문서가 하나 생긴다. 새 컨텍스트에서 동의 뒤 `/pricing` 을 바로 열어 `owner2@example.com` 을 저장하면 `pricing_view`(`{ source: 'page' }`)와 `preregister_submit` 만 나고 `moveout_pricing_view`·`moveout_preregister_submit` 은 없다(페이지 이동을 넘어 모은 dataLayer, Playwright, 에뮬레이터). 근거: EVT-multi-unit-utility-splitter-i3-07·08, MET-multi-unit-utility-splitter-i3-04.
>
> ### TC-multi-unit-utility-splitter-i3-015 운영 배포본의 퇴실 페이지에서 연 가격 화면의 사전 등록 한 건이 실제로 저장되고 집계된다
> verifies: AC-multi-unit-utility-splitter-i3-007; oracle: device_manual; phase: post_deploy; web-path: /moveout
>
> - 전제·동작·관측: S6 운영 배포가 끝난 뒤 운영 주소 `/moveout` 에서 쿠키 동의 후 「구독 안내 보기」 를 눌러 `/pricing?source=moveout` 에서 시험용 이메일 하나를 제출하면 「등록했습니다. 출시되면 이 이메일로 알려 드립니다.」 가 보이고, Firebase 콘솔의 운영 Firestore `preregistrations` 에 그 이메일과 plan null 문서가 하나 생기며, GA4 실시간 보고서에 `moveout_view`·`moveout_pricing_view`·`moveout_preregister_submit` 이 보인다. 확인 뒤 시험 문서를 지운다. 운영 Firestore 데이터베이스·보안 규칙이 실제로 배포돼 맞물리는지는 운영 배포 뒤에만 볼 수 있어 둔다(ADR-0003 3절 Risks 첫째 줄, 2차 TASK-2 발견). 배포 전에 볼 수 있는 저장 성공과 이벤트는 TC-009·014 가 에뮬레이터로 본다.

## 2. 테스트 계획 5절 회귀 보존

> - 1차 에픽 테스트 계획 TC-multi-unit-utility-splitter-001~020 과 2차 에픽 테스트 계획 TC-multi-unit-utility-splitter-i2-001~016 인수 시험은 이번 에픽에서도 그대로 green 이어야 한다. 이번 증분은 본 정산기의 입력·계산·저장 키·안내문·정산 파일·가격 안내 문구·2차 이벤트 이름과 뜻을 바꾸지 않는다(ADR-0003 2절, UXDR-0003).
> - 2차 Key 문자열과 `uxKeys` 의 2차·1차 항목은 그대로다(UXDR-0003 대안 B 거절). 이번 증분 task 는 2차 시험의 Key 를 고치지 않는다.
> - 특히 깨지기 쉬운 자리: `pricing_view` 의 `source` 타입이 넓어져도 source 없이 연 가격 화면은 `{ source: 'page' }` 그대로다(2차 TC-014·015). source 없이 연 가격 화면의 「계산으로 돌아가기」 는 `/` 그대로다. 쿠키 동의 띠 문장은 퇴실 페이지에서만 바뀌고 정산 입력·가격 화면은 2차 문장 그대로다. 정산 입력 화면에 더한 `02.moveout_link` 는 본문 끝에 있어 2차 시험이 찾는 요소의 순서·개수를 바꾸지 않는다. `calc_start` 를 보내는 자리에 더한 `consumeMoveoutReferral` 은 표지가 없으면 `calc_start` 의 횟수·params 를 바꾸지 않는다(2차 TC-012·016).

## 3. ADR-0003 2·6절(이 task 해당 줄)

- 원본: Product `decisions/adr/0003-moveout-page.md` (git_blob `555c72327cace70d825f509ee1dee7080e3cb2ec`). 6절 시그니처 전문은 `./TASK-0a.md` 2절 사본과 같다.

2절:

> - 서로 잇기: 퇴실 페이지 「매달 호실 정산하기」 는 `/`, 정산 입력 화면 「퇴실 일할 계산기」 는 `/moveout`, 「구독 안내 보기」 는 `/pricing?source=moveout` 이다. 가격 화면은 2차의 `plan` 처럼 `Suspense` 안에서 `useSearchParams().get('source')` 를 `parsePricingSource` 로 읽는다. `source` 가 moveout 이면 「계산으로 돌아가기」 가 `/moveout` 으로 가고(UX-i3-03 5절), 그 밖에는 2차 그대로다. 가격 안내 문구·목록은 바꾸지 않는다.
> - 파생 이벤트(판정용): S7 이 이벤트 이름별 고유 사용자 수로만 셀 수 있게 클라이언트가 조건을 확인해 낸다.
>   - MET-02 분자 `moveout_main_calc_start`: 「매달 호실 정산하기」 클릭 때 `sessionStorage` `muus.moveout_ref.v1` 에 시각을 쓰고, 정산 입력 화면이 `calc_start` 를 보내는 바로 그 자리에서 그 표지가 30분 안이면 이 이벤트를 함께 한 번 보내고 표지를 지운다. 30분은 GA4 세션 제한 시간이다(같은 탭·같은 세션의 「클릭 뒤 calc_start」).
>   - MET-04 분모 `moveout_pricing_view`: 가격 화면이 `source=moveout` 으로 열려 `pricing_view{source:'moveout'}` 를 보낼 때 함께 보낸다. 분자 `moveout_preregister_submit`: 그 화면에서 사전 등록이 성공해 `preregister_submit` 을 보낼 때 함께 보낸다.

6절 해당 줄:

```text
apps/web/app/page.tsx                                // 정산 입력(UX-i3-02 = UX-i2-01)
  // 참고 금액 문장 아래(첫 방문이면 호실 면 아래) 본문 맨 끝에 '달 중간에 나가는 호실이 있으면' + 링크 02.moveout_link('퇴실 일할 계산기', href '/moveout').
  // calc_start 를 보내는 자리에서 consumeMoveoutReferral() 이 true 면 moveout_main_calc_start(calc_start 와 같은 params) 를 함께 보낸다

apps/web/lib/plan.ts                                 // ADR-0002 위에 더한다
  export type PricingSource = 'moveout'
  export function parsePricingSource(value: string | null): PricingSource | null   // 'moveout' 말고는 null
  export const MOVEOUT_PRICING_HREF = '/pricing?source=moveout'

apps/web/components/pricing-view.tsx                 // UX-i3-03 = UX-i2-03
  export function PricingView(props: { plan: Plan | null; source?: PricingSource | null }): JSX.Element | null
    // 마운트 때 source 가 'moveout' 이면 pricing_view{source:'moveout'} 와 moveout_pricing_view, 아니면 2차 그대로 pricing_view{source:'page'}.
    // source 'moveout' 이면 「계산으로 돌아가기」 href '/moveout', 아니면 '/'. 사전 등록 성공 때 preregister_submit 에 더해
    // source 'moveout' 이면 moveout_preregister_submit{plan: plan ?? 'none'}. 화면 문구·Key 는 2차 그대로
apps/web/app/pricing/page.tsx
  export default function PricingPage(): JSX.Element  // Suspense 안에서 plan(parsePlan)과 source(parsePricingSource)를 읽어 PricingView 에 넘긴다
```

- 지금 코드와의 차이: `components/pricing-view.tsx` 의 `PricingView()` 는 prop 없이 `useSearchParams` 로 `plan` 을 스스로 읽고 `PlanList`·`PreregForm` 을 그린다. 「계산으로 돌아가기」(`uxKeys.multiUnitUtilitySplitterI203PricingBack`)는 `app/pricing/page.tsx` 의 `Suspense` 밖 `Link href="/"` 다. 사전 등록 성공 이벤트는 `components/pricing/prereg-form.tsx` 쪽에 있다. task 2절대로 동작이 맞으면 어느 꼴이든 된다.

## 4. UX-i3-02·03 1절

- 원본: Product `epics/multi-unit-utility-splitter-i3/ux/screens/UX-multi-unit-utility-splitter-i3-02.md` (git_blob `72754977f3e0955fd4f0a048012136d4fa2b5413`)

> - **퇴실 링크**(AC-i3-006): 참고 금액 문장 아래(첫 방문이면 호실 면 아래) 본문 맨 끝에 「달 중간에 나가는 호실이 있으면」 과 링크 「퇴실 일할 계산기」 한 줄을 둔다. 링크는 퇴실 페이지를 빈 입력으로 연다. 본문 끝에 두어 하단 고정 바가 가리지 않고(본문 아래 바 높이만큼 여백이 있다), 2차 증분의 주 흐름(입력 → 안내문 만들기) 위계를 바꾸지 않는다.
> - 링크 클릭은 지표 이벤트 대상이 아니다(hypothesis 2절에 없다).

- 원본: Product `epics/multi-unit-utility-splitter-i3/ux/screens/UX-multi-unit-utility-splitter-i3-03.md` (git_blob `1fdca48d572642518ffdb65a11075842f96c1364`)

> - 퇴실 페이지에서 들어오면 요금제를 고르지 않은 상태라 「고른 요금제」 표지가 없다. 가격 두 줄은 같은 굵기다.
> - 가격 화면이 퇴실 페이지에서 왔음을 알아 `pricing_view` 의 `source` 를 `moveout` 으로 보낸다. 아는 방법(제안: 주소 매개변수 `source=moveout`)은 엔지니어 ADR 이 정한다. 화면에는 드러나지 않는다.
> - 「계산으로 돌아가기」 는 들어온 화면으로 돌아간다(pop). 퇴실 페이지에서 왔으면 퇴실 페이지로 간다.
> - 「출시되면 열리는 것」 목록과 가격 문구는 바꾸지 않는다(venture-brief A-multi-unit-utility-splitter-i3-07: 2차 증분 의향 지표 판정을 흐리지 않는다).

## 5. analytics-spec 해당 이벤트

- 원본: Product `epics/multi-unit-utility-splitter-i3/analytics-spec.md` (git_blob `aa06c68f8dbcff7d5edcc4a42c058b1e549440c5`)

> ### EVT-multi-unit-utility-splitter-i3-05 퇴실 페이지에서 넘어와 정산 시작(MET-02 분자)
> 매개변수: `utility`=electric|water, `method`=proportional|equal|common_split(같은 순간 보내는 `calc_start` 와 같은 값)
> 세는 시점: 정산 입력 화면이 `calc_start` 를 보내는 순간, 같은 탭의 `muus.moveout_ref.v1` 표지가 30분(GA4 세션 제한 시간) 안이면 함께 한 번 보내고 표지를 지운다. hypothesis 의 「`moveout_to_main_click` 뒤 같은 세션에서 `calc_start`」 를 이벤트 하나로 옮긴 것이다. `calc_start` 의 이름·뜻·보내는 시점은 그대로다.
>
> ### EVT-multi-unit-utility-splitter-i3-07 퇴실 페이지에서 연 가격 안내 노출(MET-04 분모)
> 매개변수: 없음
> 세는 시점: 퇴실 페이지의 「구독 안내 보기」 로 `/pricing?source=moveout` 이 열려 화면에 들어온 순간. 같은 순간 hypothesis 가 정한 `pricing_view`(`source`=moveout)도 보낸다. 주소로 바로 `/pricing?source=moveout` 을 열어도 같다.
>
> ### EVT-multi-unit-utility-splitter-i3-08 퇴실 페이지 유입의 사전 등록(MET-04 분자)
> 매개변수: `plan`=monthly|yearly|none(주소의 `plan` 이 없거나 다른 값이면 none. 퇴실 페이지 링크는 plan 을 주지 않아 대개 none)
> 세는 시점: `source=moveout` 으로 연 가격 화면에서 `submitPreregistration` 이 `{ ok: true }` 를 돌려줘 2차 `preregister_submit` 을 보내는 순간 함께 한 번. 형식 오류·연결 없음·저장 실패에는 보내지 않는다.

- EVT-04(`moveout_to_main_click`)는 TASK-1 이 퇴실 페이지에서 낸다(`./TASK-1.md` 4절).
