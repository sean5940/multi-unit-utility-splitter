# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC 원문은 `TASK-0d.md` 2절(TC-007·008), ADR-0006 6절 시그니처 전문은 `TASK-0a.md` 2절이다. 화면 상태와 DESIGN.md 는 `../brief.md` 4.3·4.6·4.7절이다.

## 1. ADR-0006 2절 「가격 화면 다른 탭 동의」

- 원본: Product `decisions/adr/0006-history-door-intent.md` (git_blob `cf4f25fe1381b5115d9ed3b84969b2e3bb5a4db6`)

> - 가격 화면 다른 탭 동의(REQ-i6-003): `PricingView` 가 마운트 때 노출 묶음을 보내는 코드를 `sendPricingPageView` 하나로 모은다. 묶음은 지금 마운트가 보내는 것 그대로다: `pricing_view{source}`(page|moveout), source moveout 이면 `moveout_pricing_view` 와 `hasRecentMoveoutCalc()` 일 때 `moveout_calc_pricing_view`, `hasNextMonthStarted()` 면 `next_month_pricing_view{source}`. 마운트 때 동의 granted 면 보내고 ref 에 보냈다고 적는다. `onConsentChange` 를 구독해 `origin === 'other_tab'` 이고 granted 이며 아직 보내지 않았으면 그 방문의 `source` 로 한 번 보낸다. 새로 고치기 전까지 다시 보내지 않는다. denied 면 보내지 않는다. 띠 닫기와 띠 안 포커스를 h1 로 옮기는 일은 ADR-0005 `ConsentBanner` 가 이미 한다. 같은 탭에서 띠의 동의를 누른 경우(`this_tab`)는 2차 그대로 따라잡지 않는다(spec 범위는 다른 탭이다). 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꿔도 아직 보내지 않았으면 보낸다(ADR-0005 퇴실 페이지와 같다). 동의 전에 끝낸 사전 등록은 따라잡지 않는다.

ADR-0006 3절 Risks 셋째 줄:

> | 저장소가 막힌 브라우저에서 `storage` 이벤트가 오지 않는다 | 가격 탭이 다른 탭 동의를 몰라 노출을 따라잡지 못한다 | 동작이 5차와 같아질 뿐 나빠지지 않는다. 2차 가격 판정에 배포일을 적는다 |

## 2. UX-i6-03 1절 바뀌는 곳

- 원본: Product `epics/multi-unit-utility-splitter-i6/ux/screens/UX-multi-unit-utility-splitter-i6-03.md` (git_blob `4bdcec9b386241c1547535b0a6dfb7fc873f4a5a`)

> ### 다른 탭 동의를 받으면
>
> 5차 퇴실 페이지(UX-i5-02 1절, UXDR-0005)와 같은 처리를 이 화면에 건다.
>
> - 탭 A 의 쿠키 동의가 아직 정해지지 않아(띠가 떠 있다) 이 방문의 `pricing_view` 를 보내지 않았을 때, 같은 브라우저의 다른 탭(어느 페이지든)에서 동의하면 탭 A 는 새로 고치지 않고:
>   - 하단 쿠키 동의 띠를 닫는다. 같은 질문을 두 번 묻지 않는다.
>   - `pricing_view` 를 한 번 보낸다. `source` 는 그 방문이 원래 냈을 값이다(주소로 바로 열었으면 page, 퇴실 페이지 링크로 열었으면 moveout). 그 뒤 새로 고치기 전까지 다시 보내지 않는다.
> - 다른 탭에서 거절하면 탭 A 의 띠를 닫고 아무 이벤트도 보내지 않는다.
> - 띠 말고 화면은 바뀌지 않는다. 적던 이메일·고른 요금제 표지·등록 완료 문장은 그대로다. 띠가 닫혀 아래 가렸던 이메일 쓰임 문장이 보인다.
> - 포커스는 옮기지 않는다. 포커스가 띠 안 버튼에 있었으면 화면 제목(h1)으로 옮긴다.
> - 따라잡는 것은 노출(`pricing_view`) 하나다. 동의 전에 끝낸 사전 등록(`preregister_submit`)은 따라잡아 보내지 않는다.
> - 탭 A 에서 이미 동의를 정했으면(띠가 닫혀 있다) 2차 그대로다.

> ### empty
>
> 탭 A 에서 동의를 정하기 전. 가격 화면을 주소로 바로 연 2차 화면(고른 요금제 표지 없음) 아래쪽을 하단 쿠키 동의 띠(거절·동의)가 덮는다. 이때 `pricing_view` 는 보내지 않았다.

> ## 4. 요소와 Key
>
> 이번 증분에서 새로 단 요소가 없어 새 Key 가 없다. 쿠키 동의 띠의 두 버튼은 2차 Key(`i2.01.consent_reject`·`i2.01.consent_accept`, 수락 버튼 `data-sdlc-consent="accept"`)를, 가격 화면의 나머지 요소는 2차 Key(`i2.03.*`)를 그대로 쓴다. 인수 시험은 탭 A 에서 동의 버튼 Key 가 사라진 것으로 띠가 닫혔음을 본다.

## 3. analytics-spec 2절 해당 줄

- 원본: Product `epics/multi-unit-utility-splitter-i6/analytics-spec.md` (git_blob `687c2dea3f1dc87ff094ea3d8f6dcc4b56adc163`)

> 같은 브라우저의 다른 탭에서 동의하면 열려 있던 가격 화면이 그 방문에서 아직 보내지 않은 `pricing_view`(그 방문의 `source`, page 나 moveout)와 그 노출에 딸린 기존 파생 이벤트를 한 번 보낸다(REQ-i6-003, ADR-0006 2절). 거절이면 띠만 닫는다. 이것은 2차 `pricing_view` 의 보내는 때를 넓힌 것이라 이 문서에 새 EVT 로 두지 않는다(N절).
> 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(2차 그대로).

## 4. 계획 세션이 지금 코드에서 본 것

- 지금 `/pricing`(`apps/web/app/pricing/page.tsx`, 서버 컴포넌트)에는 쿠키 동의 띠가 없다. 동의 띠(`components/consent-banner.tsx` 의 `ConsentBanner`)는 `SettlementForm` 과 `MoveoutCalculator` 가 `BottomDock`(`components/settlement/bottom-dock.tsx`) 안에 그린다. UX-i6-03 empty 상태와 TC-007 은 가격 화면 하단에 그 띠가 떠 있기를 요구하므로 이 task 가 가격 화면에도 `<BottomDock><ConsentBanner /></BottomDock>` 꼴로 붙인다(문구는 기본 `dataNote` 그대로, 띠 부품은 고치지 않는다). 띠는 동의가 정해진 방문에는 그려지지 않으므로 동의한 사용자의 2차 화면은 그대로다.
- `ConsentBanner` 는 이미 `onConsentChange` 로 어느 탭의 동의든 받으면 닫히고(값은 `useSyncExternalStore`·`subscribeConsent`), 포커스가 띠 안이었으면 `main h1`(`tabIndex` 가 없으면 -1 을 단다)로 옮긴다. 가격 화면의 `h1` 「구독 안내」 는 `main` 안에 있다. 그래서 띠 닫기·포커스는 띠를 붙이는 것만으로 된다.
- 지금 `PricingView`(`components/pricing-view.tsx`)는 마운트 effect 에서 `track` 으로 `pricing_view` → `next_month_pricing_view`(표지 있을 때) → `moveout_pricing_view`·`moveout_calc_pricing_view`(source moveout) 순서로 보낸다. `track` 이 동의 granted·측정 ID 없으면 버린다. 이 묶음을 `sendPricingPageView(source, now?)` 로 옮기고 마운트에서는 `getConsent() === 'granted'` 일 때만 부르고 보냈다고 ref 에 적는다. 순서는 지금 그대로 둔다(TC-008 은 이름별 개수와 params 만 본다). `sendPricingPageView` 는 함수 안에서도 동의를 다시 보지 않아도 `track` 이 버리지만, TC-008 은 동의 전·거절에 `event` 항목이 없기를 본다(`track` 그대로면 충족된다).
- `onConsentChange` 와 `ConsentOrigin` 은 5차 그대로다(`lib/analytics.ts`, 다른 탭 granted 면 리스너를 부르기 전에 이 탭에도 `loadGtag()` 를 한다). 이 task 는 `lib/analytics.ts` 를 고치지 않는다.
- 사전 등록 성공 이벤트(`preregister_submit`·`history_preregister_submit`)는 `components/pricing/prereg-form.tsx` 에 있고 TASK-1 몫이다. 이 task 는 그 파일을 고치지 않는다.
- 같은 탭 동의(`this_tab`)는 따라잡지 않는다. 가격 화면에 띠가 생기면 사용자가 가격 화면 띠에서 바로 동의할 수 있는데, 그때도 2차 뜻 그대로 그 방문의 `pricing_view` 를 보내지 않는다(ADR 「같은 탭에서 띠의 동의를 누른 경우(`this_tab`)는 2차 그대로 따라잡지 않는다」).
- 회귀 주의: 1~5차 가격 화면 시험 가운데 동의를 정하지 않고 `/pricing` 을 연 시험은 띠가 하단을 덮은 화면에서 버튼을 누르게 된다. `BottomDock` 이 `--dock-h` 로 본문 아래 여백을 두지만 고정 띠가 「출시 알림 신청」 버튼 위에 겹치면 클릭이 가로막힐 수 있다. 회귀 V 에서 그런 실패가 나오면 시험을 고치지 말고(QA 소유) 화면 쪽(여백·스크롤 여백)에서 푼다.
