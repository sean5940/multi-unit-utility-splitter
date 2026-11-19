# TASK-2 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC-epic-20261119-002~008·010 원문과 ADR-0008 6절 관측 방법은 `TASK-0d.md` 2·5절, ADR-0008 6절 시그니처 전문은 `TASK-0a.md` 2절, 색 변수 값 표는 `TASK-1.md` 2절, 화면 상태·문구·Key 표와 UXDR-0008·DESIGN.md 는 `../brief.md` 4.1~4.3·4.8·4.9절이다.

- 원본: Product `decisions/adr/0008-theme-tokens-page-shell-consent-layout.md` (git_blob `eac6c05562b03eafac59eb5e30d539d3e781d4e0`)
- 원본: Product `epics/epic-20261119/ux/screens/UX-epic-20261119-01.md` (git_blob `c2d0b6ced27bcda2d9393a9da306baeefd3efef4`), `UX-epic-20261119-02.md` (git_blob `5c5f849b80a0cf8aef6dda1cc94b8a1d14db60ac`), `UX-epic-20261119-03.md` (git_blob `cee4c66cc82e8a97046710d20e8e51c4ef781c4d`)
- 원본: Product `epics/epic-20261119/analytics-spec.md` (git_blob `8a316943aa5e1cce07be860dd44d8041aae4ce0e`)

## 1. ADR-0008 2절 Decision 과 부연(색을 뺀 나머지)

> **결정**: 색·그림자·가림막 값은 `apps/web/app/globals.css` 의 역할 CSS 변수에만 적고(`prefers-color-scheme: dark` 에서 같은 변수를 다크 값으로 바꾼다) 화면 코드는 그 변수를 가리키는 Tailwind 역할 토큰만 쓰며, 정산 입력·안내문·가격 화면(과 퇴실 페이지)을 `PageShell` 하나로 싸서 머리줄 → 동의 띠 → 본문 → 하단 바 순서와 폭 구간(600·960)을 한 곳에서 정하고, `<head>` 의 한 줄 스크립트가 첫 페인트 전에 `<html data-consent="pending|decided">` 를 정해 CSS 가 그 속성으로 동의 띠를 보이거나 숨기고 하단 바를 흐름 안(pending)이나 화면 아래 고정(decided)으로 놓는다.
>
> 부연:
>
> - 등록부를 따른 줄: 호스팅 「Firebase Hosting」, 저장 「Firestore + 에뮬레이터」(사전 등록, 2차 그대로), 지표 「GA4」. 공용 계정과 절차는 1~7차 그대로다. 이번 에픽은 서버·저장 꼴·이벤트를 건드리지 않는다.
> - 공통 틀(REQ-002·003): `PageShell` 이 문서 순서 `SiteHeader` → `ConsentBanner` → `<main>` → `ActionBar`(있을 때)를 그린다. 폭 기준점 둘(`mid` 600px, `wide` 960px)을 Tailwind 테마에 더하고 다른 기준점은 쓰지 않는다. 내용 틀은 최대 1120px 가운데, 좌우 여백 16px(600 미만)·24px(600 이상)·최소 32px(960 이상)이다. 머리줄 안쪽과 본문, 하단 바 안쪽이 같은 틀 폭을 써서 왼쪽 끝이 같은 선이다.
> - 넓은 화면(960 이상): DOM 순서는 폰과 같게 두고 CSS grid 로만 자리를 바꾼다. 정산 입력은 344px 고지서 단 + 48px + 호실 단(화면 제목 줄은 두 단에 걸치고 오른쪽 끝에 버튼 셋), 안내문은 세 열(600 이상 두 열, 열 사이 16px), 가격은 가격표·목록 단 + 64px + 448px 사전 등록 단이다(화면 명세 1절). 호실 줄은 600 이상에서 한 줄 표가 된다. 문단은 `max-width: 40em` 이다. 단 폭 같은 치수는 `globals.css` 의 변수와 배치 클래스로 두고 화면 코드에 임의 값 클래스를 쓰지 않는다.
> - 동의 띠와 하단 바(REQ-003):
>   - `layout.tsx` 의 `<head>` 에 `CONSENT_BOOT_SCRIPT` 를 인라인으로 넣는다. `localStorage['muus.consent.v1']` 이 granted·denied 면 `document.documentElement.dataset.consent = 'decided'`, 아니면(읽기 실패 포함) `'pending'` 이다. 속성이 없는 때(스크립트 꺼짐)는 pending 과 같게 그린다.
>   - `ConsentBanner` 는 정적 HTML 에 띠를 늘 그리고(머리줄 바로 아래, `position: sticky; top: 0`) CSS 가 `html[data-consent="decided"]` 에서 숨긴다. 마운트 뒤 동의가 이미 정해져 있으면 띠를 DOM 에서 뺀다. 그래서 첫 방문자는 띠가 나중에 끼어들어 본문이 밀리는 일이 없고 재방문자는 띠를 보지 않는다. 동의·거절·다른 탭 변경 때는 ADR-0005 그대로 띠를 닫고(포커스가 띠 안이면 `main h1` 로) `applyConsentLayout` 으로 속성을 `decided` 로 바꾼다.
>   - `ActionBar` 는 본문 다음에 흐름 안으로 그려지고 `html[data-consent="decided"]` 일 때만 `position: fixed; bottom: 0` 이다. 안쪽은 내용 틀 폭이고 960 이상에서 합계와 주 버튼(폭 280px)을 오른쪽에 둔다. 그림자는 없다.
>   - 높이는 재서 쓴다. 띠와 바가 `ResizeObserver` 로 자기 높이를 루트 변수 `--consent-band-h`·`--action-bar-h` 에 적고(없는 환경은 CSS 기본값 160px·68px) CSS 가 `scroll-padding-top`(pending: 띠 높이 + 8px), `scroll-padding-bottom` 과 본문 아래 여백(decided 이고 바가 있을 때: 바 높이 + 16px)에 쓴다.
>   - 띠가 닫히는 순간의 스크롤 보정: `body` 에 `overflow-anchor: none` 을 두고, 닫기 직전 `<main>` 의 뷰포트 top 을 재고 닫은 뒤(layout effect) 다시 재서 `window.scrollBy(0, scrollCompensation(before, after))` 를 한 번 부른다. 스크롤 0 에서는 올릴 곳이 없어 본문이 띠 높이만큼 올라오고, 띠가 위에 붙어 있던 때는 보던 내용이 제자리에 남는다.
> - 기능·이벤트 불변(REQ-004): `lib/split.ts`·`storage.ts`·`notice.ts`·`analytics.ts`·`preregister.ts` 와 `SubscribeDialog`·`HistoryDoor`·`MidmonthDoor` 의 동작·문구·Key·이벤트는 바꾸지 않는다. `AnalyticsEvent` 합집합에 항목을 더하지 않는다. 이력 입구 노출은 바가 흐름 안에 있어도 마운트 순간(ADR-0006), 달 중간 입구 노출은 절반 이상 보인 순간(ADR-0007) 그대로다. `data-sdlc-consent="accept"` 와 2차 동의 Key 도 그대로다.
> - UX Key: 이번 에픽 Key 13개를 `lib/ux-keys.ts` 에 더하고 앞 증분 Key 는 값 그대로 둔다. 요소 하나에 `data-ux-key` 는 하나다.

## 2. ADR-0008 3절 Risks 와 N절 해당 줄

> | 폭 375 에서 동의 띠 글이 다섯 줄을 넘어 띠가 166px 를 넘는다(서체 대체) | AC-005 실패 | 인수 시험이 375×667 에서 띠 높이를 잰다. 넘으면 문구를 줄이지 않고 UXDR-0008 N절대로 상류 결함으로 알린다 |
> | 스크롤 여백을 포커스 이동에 반영하지 않는 브라우저 | Tab 으로 옮긴 요소가 붙어 있는 띠 밑에 일부 들어간다(AC-006) | Playwright(Chromium) 인수 시험이 포커스 요소와 띠의 겹침을 잰다. S5 화면 검토가 Safari 에서 한 번 본다 |
> | 배치가 바뀌어 달 중간 입구가 첫 화면 안에 들어오는 방문이 늘어난다 | 7차 MET-01 분모(`midmonth_door_view`)가 배포 앞뒤로 달라진다 | spec N절·hypothesis 3절대로 앞 증분 판정에 이번 배포일을 적어 나눠 본다 |

> - UXDR-0008 이 넘긴 것: 고정 여부는 루트 속성 `data-consent` 와 CSS 로 가른다(상태로 내리지 않는다). 띠가 닫히는 순간의 스크롤 위치는 `scrollCompensation` 으로 한 번 보정한다. 폭 375 띠 높이는 인수 시험이 재고 166px 를 넘으면 상류 결함으로 알린다.
> - 부품 이름: 이 세션은 Source 코드를 보지 못했다. 2차 하단 바·머리 부분이 다른 이름의 부품으로 이미 있으면 6절 이름과 꼴로 옮긴다(ADR-0006 이 `SubscribeDialog` 를 들일 때와 같은 방식).
> - 지표 이벤트 명세(analytics-spec): 새 이벤트가 없다. hypothesis 의 세 지표가 쓰는 기존 이벤트 셋(`calc_start`·`pricing_view`·`notice_generate`)만 EVT 로 올렸고 이름·매개변수·시점은 1~7차 그대로다. North Star 분자 `pricing_view` 에 전환 표시를 건다. 측정 ID 는 빌드 환경 변수 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 로 받고 동의 전에는 gtag 를 싣지 않는다(ADR-0001 그대로).

## 3. 화면 명세 1절(폭 1280·폭 구간·고정 요소)

### UX-epic-20261119-01 정산 입력

> 첫 화면(스크롤 전)에 두는 것: 맨 위 머리줄에 서비스 이름 「호실 공과금 정산기」, 그 아래 화면 제목 「공과금 정산」 과 첫 방문 설명 「고지서 총액과 호실 눈금을 넣으면 호실별 금액이 나옵니다.」(무엇을 얻는지), 이어서 입력 칸들. 주 행동 「안내문 만들기」 는 금액이 나온 뒤 하단 바에서 스크롤 없이 닿는다.
>
> 폭 1280: 내용 폭 1120px 을 가운데 두고(왼쪽 80px 부터) 두 단으로 나눈다. 왼쪽 344px 단에 정산 월·공과금·고지서 총액·고지서 사용량·배분 방식, 48px 띄우고 오른쪽 728px 단에 호실 표·「호실 추가」·참고 금액 문장·달 중간 입구·퇴실 링크. 머리줄의 서비스 이름과 본문 첫 요소(화면 제목)의 왼쪽 끝이 같은 80px 선이다. 화면 제목 줄 오른쪽 끝에 「다음 달 정산 시작」·「파일로 내보내기」·「파일 불러오기」 를 한 줄로 둔다. 본문 최대 폭은 1120px 이고 문단은 40em 을 넘기지 않는다. 남는 면(왼쪽 단 아래와 화면 아래쪽)은 바탕 그대로 비운다.
>
> ### 폭 구간
>
> - 600 미만: 한 단, 좌우 여백 16px. 머리 아래에 「파일로 내보내기」·「파일 불러오기」 두 칸 줄. 호실 줄은 이름·지난달·이번 달·삭제 한 줄과 그 아래 결과 줄(사용량·비율·금액).
> - 600 이상 960 미만: 한 단, 좌우 여백 24px. 호실 줄이 한 줄 표가 된다(이름 120px, 지난달·이번 달 132px 씩, 사용량·비율·금액, 삭제). 칸 라벨 「이름」·「지난달」·「이번 달」 은 표 머리에 한 번만 보이고 줄마다의 칸은 같은 접근 이름을 갖는다.
> - 960 이상: 위 「폭 1280」 의 두 단. 문서 순서(DOM 순서와 Tab 순서)는 어느 폭에서나 같다: 머리줄 → (동의 띠) → 화면 제목 → 다음 달 정산 시작 → 내보내기·불러오기 → 정산 월 → 공과금 → 총액 → 사용량 → 배분 방식 → 호실 줄들 → 호실 추가 → 참고 금액 문장 → 달 중간 입구 → 퇴실 링크 → 하단 바(이력 입구 → 합계 → 안내문 만들기).
> - 어느 폭에서도 가로 넘침이 없다.
>
> ### 고정 요소(UXDR-0008)
>
> - 머리줄(서비스 이름, 높이 48px, 폭 960 이상 56px)은 고정하지 않는다.
> - 쿠키 동의 띠: 머리줄 바로 아래 흐름 안에 놓이고 스크롤하면 화면 위에 붙는다(`position: sticky; top: 0`). 스크롤 0 에서는 아무것도 덮지 않는다. 폭 375 에서 높이 160px 이하. 「거절」 과 「동의」 는 같은 꼴의 보조 버튼 둘이다. 문구·동작·다른 탭 따라잡기는 앞 증분 그대로다.
> - 하단 바(합계와 「안내문 만들기」, 「다음 달 정산 시작」 뒤에는 맨 위 줄에 이력 입구): 동의 띠가 떠 있는 동안에는 고정하지 않고 본문 맨 끝(퇴실 링크 다음)에 흐름 안으로 놓인다. 띠가 닫히면(동의·거절·다른 탭에서 정함) 그 자리에서 화면 아래 고정으로 바뀐다. 높이 68px, 이력 입구가 붙으면 120px.
> - 스크롤 여백: 포커스가 옮겨 갈 때 요소가 붙어 있는 띠 밑이나 고정된 바 밑에 들어가지 않게 위쪽은 띠 높이 + 8px, 아래쪽은 바 높이 + 16px 을 둔다. 본문 아래 여백도 바 높이 + 16px 이상이라 화면을 끝까지 내리면 퇴실 링크가 바 위에 온전히 보인다.
> - 구독 안내 창이 열린 동안에는 창과 가림막이 위에 온다(앞 증분 그대로).
> - 입구 노출 이벤트의 「화면에 보인 순간」 정의(UX-i6-01·UX-i7-01)는 그대로다. 이력 입구는 바가 흐름 안에 있을 때에도 「그려진 순간」 으로 센다(이름·매개변수·방문당 한 번 그대로). 배치가 바뀌어 나는 시점이 달라질 수 있다는 것은 spec N절이 이미 적었다.

N절 해당 줄:

> - 서비스 이름을 화면에 올린 것은 AC-005(서비스 이름이 첫 화면에 온전히 보인다)와 진입 화면 규칙 때문이다. 이름은 계보가 쓰는 값(venture-brief 1절, release.json `service_name`) 그대로이고 새 문구를 짓지 않았다. 지금 코드에 같은 이름이 이미 보이면 그 요소를 머리줄로 옮겨 Key 만 단다.
> - 폭 600 이상 호실 표의 사용량 칸은 폰과 같은 「사용량 <n>」 문구를 쓴다. 표 머리에 「사용량」·「비율」·「금액」 라벨을 새로 만들지 않았다(문구 불변).
> - 폭 375 동의 띠 높이 160px 이하는 13px 글이 다섯 줄로 넘어가는 경우까지 잡은 값이다(여백 8 + 글 91 + 간격 8 + 버튼 44 + 여백 8 = 159). 구현이 화면에서 다시 잰다.

### UX-epic-20261119-02 세입자 안내문

> 폭 1280: 내용 폭 1120px 을 가운데 두고(왼쪽 80px 부터) 안내문 종이를 한 줄에 세 열(열 사이 16px, 한 장 약 362px)로 놓는다. 호실이 넷이면 넷째 장은 다음 줄 첫 열이다. 머리줄의 서비스 이름과 본문 첫 요소(「입력으로 돌아가기」)·화면 제목·설명·첫 안내문의 왼쪽 끝이 같은 80px 선이다. 안내문 한 장 안의 가장 긴 줄은 한 줄 30자 안팎이고 설명 문장은 한 줄 80자 미만이다. 화면 아래 고정 검은 바 안쪽 오른쪽에 폭 280px 「PDF 인쇄」(이력 입구가 나오면 그 왼쪽). 남는 면(안내문 줄 아래)은 바탕 그대로 비운다.
>
> ### 폭 구간
>
> - 600 미만: 한 단, 좌우 여백 16px. 안내문 종이를 세로로 쌓는다.
> - 600 이상 960 미만: 좌우 여백 24px, 안내문 두 열.
> - 960 이상: 위 「폭 1280」 의 세 열.
> - 문서 순서는 어느 폭에서나 같다: 머리줄 → (동의 띠) → 입력으로 돌아가기 → 화면 제목 → 설명 → 안내문(호실 순서)마다 본문·문자 복사·(복사 문구·글 칸) → 하단 바(이력 입구 → PDF 인쇄). 열로 놓여도 호실 순서는 왼쪽에서 오른쪽, 위에서 아래다.
>
> ### 고정 요소(UXDR-0008)
>
> - 머리줄과 동의 띠는 정산 입력 화면과 같은 부품이고 같은 규칙이다(UX-epic-20261119-01 1절). Key 도 그 화면 것(`01.site_name`·`01.consent_band`·`01.consent_text`)을 그대로 단다.
> - 하단 바(「PDF 인쇄」, 안내문을 처음 만든 뒤에는 맨 위 줄에 이력 입구): 동의 띠가 떠 있는 동안에는 본문 맨 끝 흐름 안, 띠가 닫히면 화면 아래 고정. 높이 68px, 이력 입구가 붙으면 120px. 계산 결과가 없으면 바를 그리지 않는다.
> - 이력 입구가 나타나도 안내문 종이가 움직이지 않는다는 6차 규칙은 바가 고정일 때 그대로다. 바가 흐름 안에 있을 때(동의 전)에는 입구가 바 안에서 「PDF 인쇄」 위에 생겨 그 아래 내용이 없으므로 안내문은 역시 밀리지 않는다.
> - 스크롤 여백과 본문 아래 여백은 정산 입력 화면과 같다. 복사 실패 때 포커스가 옮겨 가는 글 칸이 고정된 바 밑에 들어가지 않는다.
> - 인쇄 스타일은 머리줄·동의 띠·버튼·하단 바를 숨기고 안내문 한 장을 한 쪽에 둔다(UX-i2-02 그대로). 인쇄 종이는 흰 바탕에 검은 글자다.

상태 `empty` 원문(결과 없음 화면에도 화면 제목이 있다):

> 저장소를 비운 브라우저로 주소를 바로 연 화면(AC-005). 머리줄, 동의 띠, 화면 제목, 결과 없음 문장, 노란 주 버튼 꼴의 「입력으로 돌아가기」. 하단 바가 없다. 고정 요소는 동의 띠 하나이고 스크롤 0 에서 아무것도 덮지 않는다.

### UX-epic-20261119-03 가격·사전 등록

> 첫 화면(스크롤 전)에 두는 것: 머리줄의 서비스 이름, 화면 제목 「구독 안내」 와 출시 예정 문장, 가격 두 줄. 주 행동 「출시 알림 신청」 은 폭 1280 에서 첫 화면 오른쪽 단에 있고 폰에서는 가격과 목록 아래 본문 안에 있다(하단 바를 두지 않는다).
>
> 폭 1280: 내용 폭 1120px 을 가운데 두고(왼쪽 80px 부터) 두 단으로 나눈다. 왼쪽 608px 단에 가격표(월·연 두 줄)와 「출시되면 열리는 것」 목록, 64px 띄우고 오른쪽 448px 단에 이메일 라벨·칸·「출시 알림 신청」·이메일 쓰임 문장(오류·저장 실패·등록 완료 문장도 이 단). 머리줄의 서비스 이름과 본문 첫 요소(「계산으로 돌아가기」)·화면 제목·출시 예정 문장·가격표의 왼쪽 끝이 같은 80px 선이다. 문단은 모두 한 줄 80자 미만이다. 남는 면(두 단 아래)은 바탕 그대로 비운다.
>
> ### 폭 구간
>
> - 960 미만: 한 단(좌우 여백 16px, 폭 600 이상 24px). 위에서부터 돌아가기, 화면 제목, 출시 예정 문장, 가격표, 목록, 사전 등록 폼.
> - 960 이상: 위 「폭 1280」 의 두 단.
> - 문서 순서는 어느 폭에서나 같다: 머리줄 → (동의 띠) → 계산으로 돌아가기 → 화면 제목 → 출시 예정 문장 → 월 가격 줄 → 연 가격 줄 → 목록 → 이메일 칸 → 출시 알림 신청 → 이메일 쓰임 문장.
>
> ### 고정 요소(UXDR-0008)
>
> - 머리줄과 동의 띠는 정산 입력 화면과 같은 부품이고 같은 규칙이다(UX-epic-20261119-01 1절). Key 도 그 화면 것(`01.site_name`·`01.consent_band`·`01.consent_text`)을 그대로 단다. 다른 탭에서 동의를 정하면 띠가 닫히는 6차 동작은 그대로다.
> - 이 화면에는 하단 바가 없다. 고정 요소는 답하기 전의 동의 띠 하나다. 띠가 위에 붙어 있어 화면 아래쪽 이메일 쓰임 문장을 가리지 않는다.
> - 형식 오류 때 포커스가 옮겨 가는 이메일 칸이 붙어 있는 띠 밑에 들어가지 않게 위쪽 스크롤 여백(띠 높이 + 8px)을 둔다.

## 4. analytics-spec 의 EVT 셋(이름·매개변수·시점은 1~7차 그대로)

> ### EVT-epic-20261119-01 계산 시작(세 지표의 분모)
> instruments: MET-epic-20261119-01, MET-epic-20261119-02, MET-epic-20261119-03; event-name: calc_start; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `utility`=electric|water, `method`=proportional|equal|common_split(2차 그대로)
> 세는 시점: 정산 입력 화면을 연 뒤 처음으로 어느 호실의 이번 달 눈금 칸 값이 사용자 입력으로 바뀐 순간 한 번(2차 그대로). 저장된 정산이나 정산 파일을 불러와 채운 값은 세지 않는다. 눈금 입력이 있어야 나서 S6 스모크의 load 나 click 한 번으로 일으킬 수 없어 `trigger: flow` 다. 인수 시험이 동의 뒤 `window.dataLayer` 에서 확인한다.
>
> ### EVT-epic-20261119-02 가격 안내 노출(North Star 분자)
> instruments: MET-epic-20261119-01; event-name: pricing_view; trigger-path: /pricing; trigger: load; conversion: true; collects: ga4_cookie
>
> 매개변수: `source`=dialog|page|moveout|history|midmonth(7차까지의 값 그대로, 새 값 없음)
> 세는 시점: 가격 화면(`/pricing`)이 화면에 들어온 순간(page·moveout)과 구독 안내 창이 열린 순간(dialog·history·midmonth). MET-01 은 `source` 를 가리지 않고 센다. 고유 사용자로 세므로 한 사람이 여러 번 내도 한 명이다. 동의한 브라우저로 `/pricing` 을 열면 load 한 번으로 나서 S6 스모크가 확인할 수 있다. North Star 를 재는 이벤트라 전환으로 표시한다.
>
> ### EVT-epic-20261119-03 안내문 생성(MET-02·MET-03 분자)
> instruments: MET-epic-20261119-02, MET-epic-20261119-03; event-name: notice_generate; trigger-path: /notice; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `format`=sms|pdf, `units`=호실 수(1~4)(2차 그대로)
> 세는 시점: 안내문 화면에서 「문자 복사」 가 성공한 순간(sms) 또는 「PDF 인쇄」 를 눌러 `window.print()` 를 부르기 직전(pdf). 클립보드 쓰기가 거절되면 보내지 않는다. 계산 결과가 있어야 나서 `trigger: flow` 다. 2차가 건 전환 표시는 2차 그대로 두고 이 문서가 새로 걸지 않는다.

analytics-spec 2절 해당 줄:

> `<head>` 의 부트 스크립트는 동의 값을 읽어 화면 배치 속성만 정하고 gtag 를 싣거나 이벤트를 보내지 않는다(ADR-0008 2절).
> 수락 버튼은 `data-sdlc-consent="accept"` 를 단다(2차 그대로). S6 스모크가 이 속성으로 찾는다.

이 task 는 이벤트를 보내는 코드를 한 줄도 바꾸지 않는다. 틀을 바꾼 뒤에도 같은 호출이 같은 순간에 나는지만 TC-008 과 1~7차 이벤트 시험으로 본다.

## 5. 계획 세션이 지금 코드에서 본 것과 ADR 6절과의 차이

- 틀: 네 페이지(`app/page.tsx`·`app/notice/page.tsx`·`app/pricing/page.tsx`·`app/moveout/page.tsx`)가 각자 `<main className="mx-auto w-full max-w-content px-4 pt-6 pb-8">` 를 그린다(`max-w-content` 는 30rem). `app/layout.tsx` 는 `<body>{children}<SiteFooter /></body>` 이고 `<head>` 를 직접 그리지 않는다. 바닥 법적 링크(`/privacy`·`/operator`)는 `components/site-footer.tsx` 다. `PageShell` 이 그리는 순서(머리줄 → 띠 → main → 하단 바) 뒤에 바닥 링크가 온다. 바가 고정일 때 바닥 링크가 바 밑에 깔리지 않게 아래 여백을 둔다. `seo_static` 의 `legal_link_missing` 은 첫 화면 정적 HTML 에 두 링크가 있어야 통과한다.
- 정산 입력: `app/page.tsx`(서버, JSON-LD 와 metadata) → `components/settlement/settlement-screen.tsx`(hydration 키) → `settlement-form.tsx`. 폼이 `<header>`(h1 「공과금 정산」 과 「다음 달 정산 시작」), 첫 방문 설명, `SettlementFileBar`, 고지서 `section`, 호실 `section`(h2 「호실」, `ul` 의 `UnitRow`, 「호실 추가」), 안내 문장들, `MidmonthDoor`, 퇴실 링크 문단, `<BottomDock>`(`ConsentBanner`, 이력 입구, `BottomBar`), `SubscribeDialog` 를 조각으로 돌려준다. ADR 6절대로 `settlement-form.tsx` 가 `PageShell` 을 그리고 `app/page.tsx` 의 `<main>` 을 벗긴다(JSON-LD `<script>` 는 그대로 둔다). 서버 HTML(hydration 전, `hydrated=false`)에도 h1 과 본문 글이 있어야 한다(`seo_static` 의 `static_text_empty`·`page_h1_not_one`).
- 하단 바를 그리는 조건: 지금 `showBar = hasAnyInput(form) || consentDecided` 라 저장소를 비운 첫 화면에는 `BottomBar` 가 없다. 화면 명세 `empty` 상태와 TC-005 는 그 화면에서도 `01.action_bar` 가 본문 끝 흐름 안에(`position: static`) 있다고 본다. 조건을 없애고 늘 그린다(합계 「계산 전」, 비활성 「안내문 만들기」). `BottomBar` 의 「합계」 `span` 에 `01.bar_total_label` 을 단다(금액 노드의 2차 Key `i2.01.total_amount` 와 따로).
- 하단 틀: `components/settlement/bottom-dock.tsx` 의 `BottomDock` 이 `fixed inset-x-0 bottom-0 mx-auto w-full max-w-content` 로 띠와 바를 함께 쌓고 `ResizeObserver` 로 `--dock-h` 를 쓴다. `settlement-form.tsx`·`notice-view.tsx`·`app/pricing/page.tsx`·`moveout-calculator.tsx` 가 쓴다. `ActionBar` 와 `useRootSizeVar` 로 바꾸고 `BottomDock`·`--dock-h` 를 지운다. 가격·퇴실 페이지는 `BottomDock` 안에 `ConsentBanner` 만 있었으므로 `PageShell` 이 띠를 그리면 그 자리는 없어진다.
- 동의 띠: `components/consent-banner.tsx` 는 `useSyncExternalStore(subscribeConsent, getConsent, () => undefined)` 로 동의를 읽고 `consent !== null` 이면 `null` 을 그린다. 서버 값이 `undefined` 라 정적 HTML 에는 띠가 그려진다. hydration 뒤 저장된 동의가 있으면 빠진다. 포커스 이동은 `onConsentChange` 리스너가 한다(띠 안에 포커스가 있었으면 `main h1`, 없으면 `h1` 에 `tabIndex=-1` 을 달고 `focus({ preventScroll: true })`). 퇴실 페이지는 `dataNote`(`moveout-calculator.tsx` 의 `CONSENT_DATA_NOTE`)를 넘긴다. `PageShell` 의 `consentNote` 로 옮긴다.
- 안내문: `app/notice/page.tsx`(서버, metadata `robots: { index: false }`) → `components/notice/notice-view.tsx`(`NoticeView` 가 hydration 뒤 `NoticeContent` 를 그린다). 결과 없음 갈래에는 h1 이 없고 문장과 노란 「입력으로 돌아가기」 뿐이다. 화면 명세 `empty` 와 TC-005 는 그 화면에도 화면 제목(`02.screen_title`)이 있다고 본다. h1 「세입자 안내문」 을 두 갈래 모두에 둔다. 안내문 목록은 `ul.mt-6.space-y-4` 의 `NoticeCard` 다. ADR 6절은 이 화면 자리를 `app/notice/page.tsx` 로 적었지만 `PageShell` 은 `notice-view.tsx` 가 그린다(`actionBar` 가 결과에 달렸다). hydration 전에는 `NoticeView` 가 `null` 을 그리는데 TC-005 는 `/notice` 를 연 뒤 `02.screen_title` 이 보인다고만 보므로 hydration 뒤 그려도 된다. 다만 머리줄과 띠가 hydration 전후로 튀지 않게 `PageShell` 은 서버 HTML 에도 그린다.
- 가격: ADR 6절은 틀을 `components/pricing-view.tsx` 에 적었지만 지금 h1 「구독 안내」, 출시 예정 문장, 돌아가기 링크(`components/pricing/pricing-back-link.tsx`, `Suspense`)는 서버 부품 `app/pricing/page.tsx` 에 있고 `PricingView` 는 `PlanList` 와 `PreregForm` 만 그린다. `PageShell` 과 h1 Key 는 `app/pricing/page.tsx` 에 두고 두 단 grid 는 `PricingView` 와 그 fallback(`<PlanList selected={null} />`)이 같은 꼴이 되게 놓는다. 가격 화면은 사이트맵에 있어 h1 이 정확히 하나여야 한다(`page_h1_not_one`).
- 서비스 이름: `lib/site.ts` 에 `SITE_NAME` 과 TASK-0a 가 더한 `SERVICE_NAME`(같은 값)이 있다. `SiteHeader` 는 `SERVICE_NAME` 을 쓴다. 지금 화면 본문에 서비스 이름을 보이는 요소는 없다(메타 title 에만 있다).
- 구독 안내 창: `components/subscribe-dialog.tsx` 의 `<dialog>` 가 `max-w-content`(30rem)로 폭을 잡는다. 내용 틀 폭을 1120px 로 바꾸면서 창까지 넓어지지 않게 창 전용 폭 값을 남긴다. 창의 동작·문구·Key 는 손대지 않는다.
- 호실 줄: `components/settlement/unit-row.tsx` 의 `li`(`i2.01.unit_row`)가 이름·삭제 줄, 지난달·이번 달 두 칸 줄, 결과 줄(`i2.01.result_row`)을 세로로 쌓는다. 600 이상에서 한 줄 표로 놓되 DOM 순서(이름 → 삭제 → 지난달 → 이번 달 → 결과)와 Tab 순서가 화면 명세 「폭 구간」 과 어긋나지 않게 CSS 로만 자리를 바꾼다. 화면 명세는 600 미만 줄을 「이름·지난달·이번 달·삭제 한 줄」 로 적었다. 칸 라벨은 600 이상에서 표 머리에 한 번만 보이고 줄마다의 칸은 같은 접근 이름을 갖는다(라벨을 시각적으로만 감춘다).
- 이벤트 호출 자리(바꾸지 않는다): `calc_start` 는 `settlement-form.tsx` 의 `changeUnit`, 이력 입구 노출은 `components/history-door.tsx` 마운트, 달 중간 입구 노출은 `components/midmonth-door.tsx` 의 IntersectionObserver, `notice_generate` 는 `notice-card.tsx`·`lib/print.ts`, `pricing_view` 는 `pricing-view.tsx`·`settlement-form.tsx`(창).
- 단위 시험: `components/settlement/settlement-form.test.ts` 가 `createElement(SettlementForm, { hydrated: true })` 를 jsdom 에 그린다. `PageShell` 을 폼 안에서 그리면 이 시험의 DOM 에 머리줄과 띠가 함께 생긴다. `components/pricing-view.test.ts`·`history-door.test.ts`·`midmonth-door.test.ts`·`notice-card.test.ts` 도 부품을 직접 그린다. jsdom 에는 `ResizeObserver` 가 없다(`useRootSizeVar` 는 없으면 아무것도 하지 않는다).
- Tailwind v4 라 기준점은 `globals.css` 의 `@theme` 에 `--breakpoint-mid: 600px`·`--breakpoint-wide: 960px` 꼴로 더한다. 다른 기준점 접두(`sm:`·`md:`·`lg:`)는 쓰지 않는다.
