# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC 원문은 `TASK-0d.md` 2절(TC-012·013), ADR-0005 6절 시그니처 전문은 `TASK-0a.md` 2절이다. 화면 상태와 DESIGN.md 는 `../brief.md` 4.2·4.6·4.7절이다.

## 1. ADR-0005 2절 「다른 탭 동의」

- 원본: Product `decisions/adr/0005-next-month-cycle.md` (git_blob `54ab714742e193e424fe161ba04baa71de3f2ed8`)

> - 다른 탭 동의: `lib/analytics.ts` 가 브라우저에서 처음 읽힐 때 `window` 에 `storage` 리스너 하나를 단다. `event.key === CONSENT_STORAGE_KEY` 이고 새 값이 `granted`·`denied` 면, granted 일 때 이 탭에도 gtag 를 싣고(같은 탭 `setConsent('granted')` 와 같은 준비, 저장소에는 다시 쓰지 않는다) 등록된 리스너를 `(consent, 'other_tab')` 로 부른다. 같은 탭 `setConsent` 는 `(consent, 'this_tab')` 다. 키가 지워진 이벤트(새 값 null)는 무시한다.
>   - `ConsentBanner` 는 `onConsentChange` 를 구독해 어느 탭의 변경이든 띠를 닫는다(같은 부품이라 정산 입력 화면의 띠도 닫힌다, UXDR-0005 N절). 닫기 직전 포커스가 띠 안에 있으면 페이지 `h1`(tabIndex -1)로 옮긴다.
>   - `MoveoutCalculator` 는 granted 를 받으면 그 페이지 보기에서 `moveout_view` 를 아직 보내지 않았을 때만 한 번 보낸다(3차 페이지 보기당 한 번 규칙 그대로). `other_tab` 이면 `moveout_view`(와 3차 규칙의 `moveout_organic_view`)만 따라잡고 `moveout_calc_complete` 는 따라잡지 않는다(UX-i5-02 1절). `this_tab` 은 3·4차 그대로다. 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꿔도 아직 보내지 않았으면 보낸다(REQ-i5-004 문장 그대로, UX-i5-02 N절이 넘긴 경우).
>   - 정산 입력 화면과 가격 화면은 다른 탭 동의 때 노출 이벤트를 따라잡지 않는다(spec 6절).

ADR 3절 Risks 해당 행:

> | 저장소가 막힌 브라우저(사생활 모드 일부)에서 `storage` 이벤트가 오지 않는다 | 퇴실 탭이 동의를 몰라 `moveout_view` 를 따라잡지 못하고 띠가 남는다 | 3차 판정은 배포일로 앞뒤를 나눠 본다(hypothesis 3절). 동작은 4차와 같아질 뿐 나빠지지 않는다 |

## 2. UX-i5-02 1절 「다른 탭 동의를 받으면」

- 원본: Product `epics/multi-unit-utility-splitter-i5/ux/screens/UX-multi-unit-utility-splitter-i5-02.md` (git_blob `f357bfcdb3f4110b40249cb0c267dd5dedecfc4f`)

> - 탭 A 의 쿠키 동의가 아직 정해지지 않아(띠가 떠 있다) 이 방문의 `moveout_view` 를 보내지 않았을 때, 같은 브라우저의 다른 탭(어느 페이지든)에서 동의하면 탭 A 는 새로 고치지 않고:
>   - 하단 쿠키 동의 띠를 닫는다. 같은 질문을 두 번 묻지 않는다.
>   - `moveout_view` 를 한 번 보낸다. 그 뒤 탭 A 를 새로 고치기 전까지 다시 보내지 않는다.
> - 다른 탭에서 거절하면 탭 A 의 띠를 닫고 아무 이벤트도 보내지 않는다.
> - 띠 말고 화면은 바뀌지 않는다. 입력 중이던 값·결과 면·안내 문자는 그대로다. 띠가 닫혀 아래 가렸던 「퇴실 정산 안내 문자」 절이 보인다.
> - 포커스는 옮기지 않는다. 포커스가 띠 안 버튼에 있었으면 페이지 제목(h1)으로 옮긴다(사라진 요소에 포커스가 남지 않게).
> - 따라잡는 것은 페이지 노출(`moveout_view`) 하나다. 탭 A 에서 동의 전에 이미 끝낸 계산(`moveout_calc_complete`)이나 복사는 따라잡아 보내지 않는다(동의 전 행동을 분석에 쓰지 않는다, A-04). 퇴실 페이지 밖의 노출 따라잡기는 spec 6절 「다음 증분」 이다.
> - 탭 A 에서 이미 동의를 정했으면(띠가 닫혀 있다) 3차 그대로다.

## 3. 계획 세션이 지금 코드에서 본 것

- `ConsentBanner`(`components/consent-banner.tsx`)·`MoveoutCalculator`(`components/moveout-calculator.tsx`)·`SettlementForm` 은 동의 값을 `useSyncExternalStore(subscribeConsent, getConsent)` 로 읽는다. `subscribeConsent` 는 같은 탭 `setConsent` 와 다른 탭 `storage` 이벤트(키가 `null` 이거나 `muus.consent.v1`)를 모두 알린다. 그래서 지금도 다른 탭 동의 때 띠는 닫힐 수 있다. 빠진 것은 포커스 옮기기, `moveout_view` 따라잡기(지금 `onConsentChange` 는 같은 탭 `setConsent` 만 알린다), 다른 탭 granted 때 gtag 싣기다.
- 지금 `MoveoutCalculator` 의 `moveout_calc_complete` 효과는 `granted`(위 `useSyncExternalStore` 값)가 true 로 바뀌면 지금 결과로 한 번 보낸다(4차 「동의 뒤 따라잡기」). 다른 탭 동의로 `granted` 가 켜질 때 이 효과가 `moveout_calc_complete` 를 보내면 TC-012 의 「`moveout_calc_complete` 는 없으며」 가 깨진다. 동의 출처가 `other_tab` 이면 그 순간의 결과로 따라잡지 않게 막는다. 그 뒤 사용자가 입력을 바꿔 새 span 결과가 나오면 4차 규칙(span 별 처음 한 번)대로 보낸다. 같은 탭 동의 뒤 따라잡기(4차 TC-i4-013 등)는 그대로다.
- 정산 입력 화면의 `h1`(「공과금 정산」)은 `components/settlement/settlement-form.tsx` 에 있고 그 파일은 TASK-1 범위다. 띠가 포커스를 옮길 때 대상 `h1` 에 `tabIndex` 가 없으면 띠 코드가 옮기기 직전에 `tabIndex = -1` 을 단다(이 task 가 `settlement-form.tsx` 를 고치지 않게). 퇴실 페이지 `h1` 은 `app/moveout/page.tsx` 에 있다.
- `lib/analytics.ts` 는 TASK-1 도 고친다(다음 달 함수 넷의 본문). 이 task 는 `onConsentChange`·`setConsent`·`storage` 리스너 자리만 고친다.
- 4차 `MoveoutCalculator` 는 `onConsentChange((value) => …)` 로 `moveout_view` 를 따라잡는다. 리스너 둘째 인자 `origin` 을 받아 쓰면 된다.
