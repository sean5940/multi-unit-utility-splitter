# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC 원문은 `TASK-0d.md` 2절(TC-001~006), ADR-0006 6절 시그니처 전문은 `TASK-0a.md` 2절이다. 화면 상태·보이는 문구·Key 와 DESIGN.md 는 `../brief.md` 4.1·4.2·4.6·4.7절이다.

## 1. ADR-0006 2절 해당 부연

- 원본: Product `decisions/adr/0006-history-door-intent.md` (git_blob `cf4f25fe1381b5115d9ed3b84969b2e3bb5a4db6`)

> **결정**: 이력 입구는 저장소에 표지를 남기지 않는 페이지 방문 상태로만 그리고 그 부품이 그려질 때 동의 granted 면 `history_door_view` 를 방문당 한 번 보내며, 2차 한도 창을 `SubscribeDialog` 공용 부품(변형 limit·history)으로 옮겨 입구가 history 변형으로 열고, 입구를 누르면 `trackHistoryDoorClick` 이 `history_door_click`·`pricing_view{source:'history'}` 와 세션 표지를 남겨 그 뒤 30분 안의 사전 등록에 파생 `history_preregister_submit` 을 붙이고, 가격 화면은 `onConsentChange` 의 other_tab granted 를 받아 그 방문에서 아직 보내지 않은 노출 묶음을 한 번 보낸다.
>
> - 입구가 보이는 때(페이지 방문 상태):
>   - 정산 입력 화면(`components/settlement/settlement-form.tsx`): 「다음 달 정산 시작」(`i2.01.next_month`)을 눌러 `startNextMonth` 가 입력을 바꾸는 같은 핸들러에서 `historyDoorShown` 상태를 true 로 둔다. 다시 눌러도 입구는 하나다. 상태는 저장하지 않아 새로 고치거나 다른 화면에서 돌아오면 사라진다(UX-i6-01 1절). 이번 달 입력·오류·총액 대기와 상관없이 남는다.
>   - 안내문 화면(`/notice` 를 그리는 클라이언트 부품): `NoticeCard` 의 새 선택 prop `onGenerated` 가 복사 성공 순간(`notice_generate{format:'sms'}` 를 부르는 자리, 동의와 상관없이) 불리고, 「PDF 인쇄」 핸들러는 `printNotices` 를 부르기 전에 같은 상태를 true 로 둔다. 복사 실패는 부르지 않는다. 계산 직후에는 없다(AC-i6-001).
>   - 입구는 하단 고정 바 맨 위 줄에 그리고 본문 아래 여백을 바 높이만큼 늘린다. 인쇄 스타일에서는 바와 함께 숨긴다.
> - 노출 이벤트: `HistoryDoor` 가 처음 그려진 effect 에서 `trackHistoryDoorView(placement)` 를 부른다. 그 순간 동의가 granted 일 때만 보낸다. 부품 안 ref 로 방문당 한 번만 부르고(같은 방문에서 다른 호실을 더 복사하거나 「다음 달 정산 시작」 을 다시 눌러도 부품은 그대로 남아 있다) 동의가 나중에 정해져도 따라잡지 않는다(spec N절 「동의 전 행동」, UXDR-0006 2절). 바에 고정돼 그려진 순간이 곧 보인 순간이라 보임 판정(IntersectionObserver)을 두지 않는다.
> - 입구를 누르면(마우스·Enter·Space): 여는 쪽이 `trackHistoryDoorClick(placement)` 를 부르고 `SubscribeDialog` 를 `{ kind: 'history', screen }` 로 연다. `trackHistoryDoorClick` 은 동의 granted 일 때만 누를 때마다 `history_door_click{placement}` 와 `pricing_view{source:'history'}` 를 한 번씩 보내고, ADR-0005 규칙대로 `hasNextMonthStarted()` 면 `next_month_pricing_view{source:'history'}` 도 보내며, `sessionStorage` `muus.history_door_click.v1` 에 시각을 쓴다. `unit_limit_hit` 는 보내지 않는다. 정산 입력·호실·금액 상태를 건드리지 않는다.
> - 창(`SubscribeDialog`): 2차 한도 창의 틀·가림막·가격 두 줄·「월/연 구독 시작」·닫기·포커스 가두기·ESC 를 한 부품으로 옮기고 머리 두 줄만 변형으로 고른다. limit 은 2차 문구 그대로이고 history 는 `i6.<screen>.history_title`(창의 `aria-labelledby`)·`i6.<screen>.history_desc`(창의 `aria-describedby`)에 UX-i6-01·02 3절 문구를 그린다. 창은 열 때 이벤트를 보내지 않는다(limit 의 `unit_limit_hit`·`pricing_view{source:'dialog'}` 는 2차대로 여는 쪽이 보낸다). 「월/연 구독 시작」 은 두 변형 모두 2차 그대로 `subscribe_intent_click{plan}` 뒤 `pricingHref(plan)` 로 간다. 닫으면 `returnFocusRef` 로 포커스를 돌린다(이력이면 입구). 창에 이메일 칸을 두지 않는다(UXDR-0006).
> - 창의 구독 시작으로 들어온 가격 화면은 2차 그대로 자기 방문 노출을 `pricing_view{source:'page'}` 로 낸다. 이력 입구 클릭은 창이 열린 순간 이미 `source=history` 로 세었고, 가격 화면까지 history 로 세면 한 클릭이 두 번 들어가서다. 한도 창에서 들어온 가격 화면도 page 라 2차 뜻 그대로다.
> - MET-02 파생 `history_preregister_submit`: 가격 화면이 사전 등록 성공으로 `preregister_submit{plan}` 을 보내는 순간 `hasRecentHistoryDoorClick()`(세션 표지가 30분, GA4 세션 제한 시간 안)이면 같은 `plan` 으로 함께 한 번 보낸다. 표지는 지우지 않는다. 창의 구독 시작은 같은 탭에서 가격 화면으로 가므로 `sessionStorage` 가 이어진다. hypothesis 의 「같은 세션에서 그 뒤」 를 같은 탭 30분 안으로 좁혀 엄격하다(ADR-0005 `next_month_notice_generate` 와 같은 방식).
> - UX Key: 이번 에픽 Key 6개를 `lib/ux-keys.ts` 의 `uxKeys` 에 더한다. 1~5차 항목은 그대로다.

ADR-0006 3절 Risks 첫 줄:

> | 동의를 정하지 않은 채 입구가 그려진 뒤 같은 탭에서 동의하고 입구를 누르면 `history_door_click` 은 나는데 그 방문의 `history_door_view` 는 없다 | MET-01 분자가 분모 밖 사용자를 조금 센다 | 동의 띠가 하단 바를 덮어 띠를 정하기 전에는 「안내문 만들기」·「PDF 인쇄」·입구를 누를 수 없어 드물다. GA4 탐색에서 `history_door_click` 사용자 가운데 `history_door_view` 가 없는 사용자 수를 본다 |

## 2. 화면 명세 바뀌는 곳

### UX-i6-01 1절(정산 입력 화면)

- 원본: Product `epics/multi-unit-utility-splitter-i6/ux/screens/UX-multi-unit-utility-splitter-i6-01.md` (git_blob `3164afafa5edb8e6c42663f22c68e465dc99ae9d`)

> ### 이력 입구(next_month)
>
> - **보이는 때**: 「다음 달 정산 시작」 을 눌러 지난달 눈금이 채워진 순간부터 이 페이지 방문이 끝날 때까지(다른 화면으로 가거나 새로 고치면 사라진다). 정산 기준 입력을 계산만 한 화면, 첫 방문 화면에는 보이지 않는다. 이번 달 눈금·총액을 넣는 동안에도, 「안내문 만들기」 가 켜진 뒤에도 그대로 남는다. 「다음 달 정산 시작」 을 다시 눌러도 하나뿐이다.
> - **자리**: 하단 고정 바의 맨 위 줄. 바는 두 줄이 된다: 위는 입구(높이 44px, 바 너비 가득), 아래는 기존 합계와 「안내문 만들기」. 본문 아래 여백을 바 높이만큼 늘려 마지막 호실 줄을 가리지 않는다. 쿠키 동의 띠가 떠 있는 동안에는 띠가 바 위를 덮는 기존 배치 그대로이고 띠가 닫히면 입구가 보인다.
> - **꼴**: 보조 버튼(올린 면 바탕, ink 글자, hairline 경계, radius 8px). 왼쪽에 자물쇠 선 아이콘(20px, 장식이라 `aria-hidden`), 「월별 정산 이력」(15px 500), 오른쪽 끝에 「구독·출시 예정」 알약 표지(13px, ink-muted 글자와 hairline 경계). 표지는 색이 아닌 글로 잠김을 알린다. 접근 이름은 버튼 글 전체 「월별 정산 이력 구독·출시 예정」 이다.
> - **누르면**(마우스·Enter·Space 모두): 구독 안내 창을 이력 머리 문구로 연다(아래). 정산 입력·호실 목록·금액·정산 월은 바뀌지 않는다.
> - **측정**(정본은 엔지니어 analytics-spec): 분석에 동의한 사용자에게 입구가 그려진 순간 이 페이지 방문에 한 번 `history_door_view`(placement=next_month). 바가 화면에 고정돼 있어 그려진 순간이 곧 보인 순간이다. 누르면 `history_door_click`(placement=next_month)과 `pricing_view`(source=history)를 한 번씩. 동의 전에 그려지거나 눌린 입구는 나중에 동의해도 따라잡아 보내지 않는다. `unit_limit_hit` 는 보내지 않는다.
>
> ### 구독 안내 창(이력 머리 문구)
>
> - 2차 무료 한도 창(`i2.01.limit_dialog`)과 같은 부품이다. 하단에서 올라온 대화 창, 같은 가림막·그림자·닫기, 월 4,900원·연 39,000원 두 줄과 「월 구독 시작」·「연 구독 시작」 을 그대로 쓴다. 바뀌는 것은 머리 두 줄(제목과 설명)뿐이다. 한도 문구는 나오지 않는다.
> - 닫기·ESC·가림막 누르기로 닫히고 포커스는 이력 입구로 돌아간다. 창이 열린 동안 포커스는 창 안에 갇힌다.
> - 「월 구독 시작」·「연 구독 시작」 은 2차 그대로 결제 없이 그 요금제를 고른 가격 화면(`/pricing?plan=monthly|yearly`)으로 가고 `subscribe_intent_click` 을 2차 정의 그대로 보낸다. 사전 등록 이메일은 창에서 받지 않고 가격 화면에서 받는다(UXDR-0006).

> ## 5. 닫힘 경로
>
> - 창 닫기·ESC·가림막 → 같은 화면, 입력 그대로, 포커스는 이력 입구.
> - 창 「월 구독 시작」·「연 구독 시작」 → 가격 화면(UX-i6-03, push). 「계산으로 돌아가기」 로 돌아오면 새 페이지 방문이라 입구는 다시 「다음 달 정산 시작」 을 눌러야 보인다.

### UX-i6-02 1절(안내문 화면)

- 원본: Product `epics/multi-unit-utility-splitter-i6/ux/screens/UX-multi-unit-utility-splitter-i6-02.md` (git_blob `ab63ccd9e5ca95b151a9e3b0336bebac2a902278`)

> ### 이력 입구(after_notice)
>
> - **보이는 때**: 이 페이지 방문에서 안내문을 처음 만든 순간부터 방문이 끝날 때까지. 「안내문을 만든 순간」 은 2차 `notice_generate` 가 나는 순간과 같다: 어느 호실이든 「문자 복사」 가 성공해 「복사했습니다」 가 뜬 순간, 또는 「PDF 인쇄」 를 눌러 인쇄 미리보기를 열기 직전. 복사가 실패해 복사 실패 문구와 글 칸이 펼쳐진 경우는 만든 것으로 세지 않아 입구가 나오지 않는다. 화면에 막 들어온 상태(계산 직후)에는 입구가 없다.
> - 「복사했습니다」 가 3초 뒤 사라져도 입구는 남는다. 다른 호실을 더 복사해도 입구는 하나다. 「입력으로 돌아가기」 로 나갔다 다시 들어오면 새 방문이라 다시 안내문을 만들어야 보인다.
> - **자리**: 하단 고정 바의 맨 위 줄, 「PDF 인쇄」 바로 위. 입구가 나타나도 안내문 카드는 움직이지 않는다(바가 화면 아래에 고정돼 있어 본문이 밀리지 않는다). 본문 아래 여백을 바 높이만큼 늘려 마지막 카드를 가리지 않는다. 입구는 인쇄 스타일에서 바와 함께 숨긴다.
> - **꼴과 누르면**: UX-i6-01 1절 「이력 입구」 와 같은 부품·문구·창이다. 창을 닫으면 포커스가 이 입구로 돌아오고 안내문 카드(호실·금액)는 그대로다.
> - **측정**(정본은 엔지니어 analytics-spec): 분석에 동의한 사용자에게 입구가 그려진 순간 이 방문에 한 번 `history_door_view`(placement=after_notice). 102호를 더 복사해도 늘지 않는다. 누르면 `history_door_click`(placement=after_notice)과 `pricing_view`(source=history)를 한 번씩. `unit_limit_hit` 는 보내지 않는다. 동의 전에 그려지거나 눌린 입구는 따라잡아 보내지 않는다.

> - 이미 입구가 보이는 방문에서 다른 호실 복사가 실패하면 입구는 남고 실패 표시는 2차 그대로다.

## 3. analytics-spec 이벤트 넷

- 원본: Product `epics/multi-unit-utility-splitter-i6/analytics-spec.md` (git_blob `687c2dea3f1dc87ff094ea3d8f6dcc4b56adc163`)

> ### EVT-multi-unit-utility-splitter-i6-01 이력 입구 노출(MET-01 분모)
> instruments: MET-multi-unit-utility-splitter-i6-01; event-name: history_door_view; trigger-path: /notice; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `placement`=after_notice|next_month(안내문 화면 `/notice` 의 안내문 뒤 입구면 after_notice, 정산 입력 화면 `/` 의 「다음 달 정산 시작」 뒤 입구면 next_month)
> 세는 시점: 입구가 하단 고정 바에 그려진 순간, 그 페이지 방문의 입구 자리마다 한 번. 바에 고정돼 그려진 순간이 곧 화면에 보인 순간이다(UXDR-0006). after_notice 는 그 방문에서 처음 안내문을 만든 순간(문자 복사 성공이나 PDF 인쇄 직전, 복사 실패는 제외)에, next_month 는 「다음 달 정산 시작」 을 누른 순간에 그려진다. 같은 방문에서 다른 호실을 더 복사하거나 다시 눌러도 늘지 않는다. 그려진 순간 동의가 granted 가 아니면 보내지 않고 나중에 동의해도 따라잡지 않는다. 앞 입력(저장된 정산, 안내문 생성)이 있어야 나서 `trigger: flow` 다. trigger-path 는 두 경로(`/notice`·`/`) 가운데 하나만 적는 칸이라 after_notice 쪽을 적었다.
>
> ### EVT-multi-unit-utility-splitter-i6-02 이력 입구 클릭(North Star 분자, MET-02 분모)
> instruments: MET-multi-unit-utility-splitter-i6-01, MET-multi-unit-utility-splitter-i6-02; event-name: history_door_click; trigger-path: /notice; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `placement`=after_notice|next_month(EVT-01 과 같은 뜻)
> 세는 시점: 입구를 누른 순간(마우스·Enter·Space), 누를 때마다 한 번. 같은 순간 기존 이벤트 `pricing_view` 를 `source`=history 로 한 번 보내고(창이 열려 가격 두 줄이 보이는 순간이다), 같은 브라우저에 5차 `next_month_start` 표지가 있으면 5차 규칙 그대로 `next_month_pricing_view`(source=history)도 한 번 보낸다. `unit_limit_hit` 는 보내지 않는다. 동의 granted 일 때만 보내고 실제로 보낸 순간 `sessionStorage` `muus.history_door_click.v1` 에 시각을 쓴다(EVT-03 판단용). trigger-path 는 EVT-01 과 같은 이유로 `/notice` 를 적었고 `/` 에서도 난다.
>
> ### EVT-multi-unit-utility-splitter-i6-03 이력 입구 클릭 뒤 사전 등록(MET-02 분자)
> instruments: MET-multi-unit-utility-splitter-i6-02; event-name: history_preregister_submit; trigger-path: /pricing; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan`=monthly|yearly|none(같은 순간 보내는 EVT-04 와 같은 값)
> 세는 시점: EVT-04 를 보내는 순간, 같은 탭의 `muus.history_door_click.v1` 표지가 30분(GA4 세션 제한 시간) 안이면 함께 한 번. hypothesis 의 「`history_door_click` 뒤 같은 세션의 `preregister_submit`」 을 이벤트 하나로 옮겼고 다른 탭·30분 넘는 세션은 빠져 더 엄격하다. 이메일 값은 싣지 않는다(이메일은 사전 등록 저장에만 들어간다).
>
> ### EVT-multi-unit-utility-splitter-i6-04 사전 등록 제출 성공
> instruments: MET-multi-unit-utility-splitter-i6-02; event-name: preregister_submit; trigger-path: /pricing; trigger: flow; conversion: false; collects: preregister_email
>
> 매개변수: `plan`=monthly|yearly|none(2차 그대로)
> 세는 시점: 2차 그대로다. 가격 화면에서 사전 등록 이메일 저장이 성공한 순간. hypothesis MET-02 가 이름으로 가리키는 이벤트이고 판정 숫자는 EVT-03 으로 센다. 2차의 전환 표시는 2차 그대로 두고 이 문서가 새로 걸지 않는다.

## 4. 계획 세션이 지금 코드에서 본 자리(ADR 6절과 다른 곳)

- 안내문 화면을 그리는 클라이언트 부품은 `apps/web/app/notice/page.tsx` 가 아니라 `apps/web/components/notice/notice-view.tsx` 의 `NoticeContent` 다. 「PDF 인쇄」 버튼과 하단 바(`BottomDock`)도 그 파일에 있고 바 묶음은 이미 `print:hidden` 안이다. 입구 상태·입구·창은 그 파일에 둔다. `app/notice/page.tsx` 는 고치지 않아도 된다.
- 첫 안내문 시각과 `notice_generate` 는 `apps/web/lib/notice.ts` 의 `trackNoticeGenerate` 에 모여 있고 `components/notice-card.tsx`(복사 성공)와 `lib/print.ts`(`printNotices`)가 부른다. `onGenerated` 는 `NoticeCard.handleCopy` 의 성공 갈래(`trackNoticeGenerate("sms", …)` 다음)에서 부른다. `lib/notice.ts`·`lib/print.ts` 는 고치지 않는다.
- 2차 한도 창은 `apps/web/components/settlement/limit-dialog.tsx` 의 `LimitDialog({ dialogRef, onClose })` 다. 네이티브 `<dialog>` 를 `showModal()` 로 열고 닫기·ESC·바깥 누르기는 `close` 이벤트 하나로 모은다. 머리는 `h2`(aria-labelledby)와 설명 `p` 둘이고 설명에는 id 가 없다. ADR 은 이것을 `components/subscribe-dialog.tsx` 의 `SubscribeDialog` 로 옮기라고 했다(「구현에 따로 있는 한도 창 부품이 있으면 이 이름과 꼴로 바꾼다」). 네이티브 `<dialog>` 로 두든 `open` prop 으로 바꾸든, 아래를 지킨다.
  - TC-001 은 창에 `aria-modal="true"` 속성과 `aria-describedby`(history 변형)를 본다. 네이티브 모달은 이 속성을 스스로 달지 않으므로 속성으로 단다. limit 변형의 머리 문구·Key·`aria-labelledby` 는 2차 그대로다.
  - TC-002 는 창이 열린 동안 `Tab` 열 번 뒤에도 포커스가 창 안에 있기를 본다. 브라우저 기본 모달 포커스가 창 밖(문서 끝)으로 빠지면 창 안에서 돌게 막는다.
  - 2차 시험 도우미 `openLimitDialog` 는 `getByRole("dialog").and(byKey(page, K.limitDialog))` 로 찾는다. 창 틀의 role 이 dialog 로 남아야 한다.
  - 지금 「월/연 구독 시작」 은 `Link href="/pricing?plan=…"` 와 `subscribe_intent_click` 이다. 그대로 쓴다(ADR 의 `pricingHref(plan)` 은 같은 주소다).
- 정산 입력 화면의 「다음 달 정산 시작」 핸들러는 `settlement-form.tsx` 의 `handleStartNextMonth` 다. 입구 상태는 그 안에서 켠다. 저장된 정산이 없어 일찍 돌아가는 갈래(`if (!saved) return`)에서는 켜지 않는다. 하단 바는 `BottomDock` 안에 `ConsentBanner` 다음 `BottomBar` 순서이고 `showBar` 조건으로 그린다. 입구는 `BottomBar` 위 줄이고 동의 띠가 떠 있으면 그 아래에 둔다(띠가 바 위를 덮는 기존 배치). `BottomDock` 은 `ResizeObserver` 로 `--dock-h` 를 써 본문 아래 여백을 맞추므로 줄이 늘어도 따로 여백을 계산하지 않아도 된다.
- 지금 한도 창 여는 쪽(`addUnit`)이 `unit_limit_hit`·`pricing_view{source:'dialog'}`·`next_month_pricing_view{source:'dialog'}` 를 보낸다. 창으로 옮겨도 이 자리는 그대로 여는 쪽에 둔다.
- 사전 등록 성공 이벤트는 `apps/web/components/pricing-view.tsx` 가 아니라 `apps/web/components/pricing/prereg-form.tsx` 의 `handleSubmit` 이 보낸다(`preregister_submit` 다음 `source === "moveout"` 이면 `moveout_preregister_submit`). `history_preregister_submit` 은 그 자리에서 `preregister_submit` 바로 뒤에 둔다. 그래서 이 task 는 `pricing-view.tsx` 를 고치지 않는다(TASK-2 몫).
- `lib/analytics.ts` 에는 TASK-0a 가 `HistoryPlacement`·두 상수·함수 셋 스텁과 이벤트 타입을 둔다. 이 task 는 함수 셋 본문만 채운다. 본문은 5차 `trackNextMonthStart`·`hasRecentNextMonthStart` 와 같은 꼴(`canTrack()` 조건, 저장소 예외 삼킴)로 쓴다. 동의 리스너 자리(`onConsentChange`·`setConsent`·`storage` 리스너)는 고치지 않는다.
- 입구 노출 effect 는 React 개발 모드의 effect 두 번 실행(Strict Mode)에도 한 번만 부르도록 ref 로 막는다(ADR 「부품 안 ref 로 방문당 한 번」).
