# TASK-1 원문 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문의 사본이다. 인용 줄은 원문 그대로다. TC-epic-20261119-001·009 원문과 ADR-0008 6절 관측 방법은 `TASK-0d.md` 2·5절, ADR-0008 6절 시그니처 전문은 `TASK-0a.md` 2절, DESIGN.md 전문과 UXDR-0008 Decision 절은 `../brief.md` 4.9·4.8절이다.

- 원본: Product `decisions/adr/0008-theme-tokens-page-shell-consent-layout.md` (git_blob `eac6c05562b03eafac59eb5e30d539d3e781d4e0`)
- 원본: Product `DESIGN.md` (승인 blob `f83ca658bd77251e178004c26b2759aa930e7765`, 사본은 `../brief.md` 4.9절)
- 원본: Product `epics/epic-20261119/ux/screens/UX-epic-20261119-01.md` (git_blob `c2d0b6ced27bcda2d9393a9da306baeefd3efef4`), `UX-epic-20261119-02.md` (git_blob `5c5f849b80a0cf8aef6dda1cc94b8a1d14db60ac`), `UX-epic-20261119-03.md` (git_blob `cee4c66cc82e8a97046710d20e8e51c4ef781c4d`)

## 1. ADR-0008 2절 Decision 과 「색」 부연, 3절 Risks 해당 줄

> **결정**: 색·그림자·가림막 값은 `apps/web/app/globals.css` 의 역할 CSS 변수에만 적고(`prefers-color-scheme: dark` 에서 같은 변수를 다크 값으로 바꾼다) 화면 코드는 그 변수를 가리키는 Tailwind 역할 토큰만 쓰며, 정산 입력·안내문·가격 화면(과 퇴실 페이지)을 `PageShell` 하나로 싸서 머리줄 → 동의 띠 → 본문 → 하단 바 순서와 폭 구간(600·960)을 한 곳에서 정하고, `<head>` 의 한 줄 스크립트가 첫 페인트 전에 `<html data-consent="pending|decided">` 를 정해 CSS 가 그 속성으로 동의 띠를 보이거나 숨기고 하단 바를 흐름 안(pending)이나 화면 아래 고정(decided)으로 놓는다.

이 task 몫은 첫 구절(색·그림자·가림막 값과 역할 토큰)이다. `PageShell` 과 `data-consent` 는 TASK-2 다.

> - 색(REQ-001):
>   - `globals.css` `:root` 에 DESIGN.md 색 역할 표의 라이트 값을, `@media (prefers-color-scheme: dark)` 의 `:root` 에 다크 값을 같은 변수 이름으로 적는다. 테마 전환 스위치는 두지 않는다. 변수는 `--canvas`·`--raised`·`--ink`·`--ink-muted`·`--action`·`--on-action`·`--hairline`·`--divider`·`--error`·`--panel`·`--on-panel`·`--on-panel-muted`·`--panel-raised` 와 뜻 변수 `--selected`·`--on-selected`(라이트 panel·on-panel, 다크 dark-ink·dark-canvas), `--scrim`, `--dialog-shadow` 다.
>   - shadcn 테마 변수는 이 변수를 가리킨다: `--background`=canvas, `--foreground`=ink, `--card`·`--popover`=raised, `--primary`=action, `--primary-foreground`=on-action, `--muted-foreground`=ink-muted, `--border`·`--input`=hairline, `--ring`=ink, `--destructive`=error. 옛 청록 값과 옛 바탕 값은 저장소에서 모두 지운다.
>   - 화면 코드(`.tsx`)에는 색 리터럴을 두지 않는다. 그림자·가림막은 DESIGN.md 에 적힌 글자 그대로(`rgba(27,31,35,.16)` 등) `globals.css` 에만 적는다. `viewport.themeColor` 같은 메타 색이 필요하면 `apps/web/lib/theme.ts`(테마 파일)의 상수에서 가져온다.
>   - 주 버튼은 action 바탕·on-action 글자·on-action 1px 테두리, 포커스 링은 `--ring` 2px 에 2px 띄움(검은 판 위에서는 on-panel)이다. 인쇄(`@media print`)는 다크에서도 라이트 값(raised 바탕, ink 글자)을 쓴다.
>   - DESIGN.md 에 없는 색이 필요해지면 값을 지어 넣지 않고 상류 결함으로 알린다.

Risks 표 첫 줄:

> | `ui_lint` 가 DESIGN.md 본문의 `rgba(...)` 그림자·가림막 값을 색으로 읽지 못한다 | `globals.css` 의 그림자 줄이 `design_color_drift` 로 잡혀 AC-001 이 막힌다 | S4b 첫 화면 task 가 `ui_lint` 를 돌려 본다. 잡히면 값을 바꾸지 않고 상류 결함(DESIGN.md 색 역할 표에 그 값을 올릴 일)으로 알린다 |

ADR N절 해당 줄:

> - Tailwind 판: 기준점과 역할 색을 테마에 더하는 방법은 저장소의 Tailwind 판을 따른다(v4 는 `globals.css` 의 `@theme`, v3 는 `tailwind.config` 의 `theme.extend`). 어느 쪽이든 색 값은 `globals.css` 변수에만 있다. 이 세션은 Source 코드를 보지 못해 판을 확인하지 못했다.

## 2. 변수 값 표(DESIGN.md 색 역할 표와 ADR 2절에서 옮긴 값)

계획 세션이 `../brief.md` 4.9절 DESIGN.md 「Colors (색 역할)」 표와 그 아래 그림자·가림막 줄에서 옮겼다. 값이 어긋나 보이면 brief 4.9절이 정본이다.

| 변수 | 라이트 | 다크 | DESIGN.md 역할 |
|---|---|---|---|
| `--canvas` | `#E3E6E8` | `#22282E` | 바탕(계량기함 철판) |
| `--raised` | `#FFFFFF` | `#2E353C` | 올린 면(종이) |
| `--ink` | `#1B1F23` | `#E8ECEF` | 전경(본문·포커스 링) |
| `--ink-muted` | `#4A5057` | `#A9B1B9` | 보조 전경 |
| `--action` | `#F0BE00` | `#F0BE00` | 주 행동(봉인 노랑) |
| `--on-action` | `#1B1F23` | `#1B1F23` | 주 행동 위 글자 |
| `--hairline` | `#6B737B` | `#8A929A` | 경계(입력 칸·보조 버튼) |
| `--divider` | `#C3C8CC` | `#3A4047` | 장식 선(표 가로줄·비활성 버튼 바탕) |
| `--error` | `#B42318` | `#FF8A7A` | 상태: 오류 |
| `--panel` | `#1B1F23` | `#14181C` | 계량기 판(숫자창·하단 바·고른 분할 버튼) |
| `--on-panel` | `#FFFFFF` | `#E8ECEF` | 판 위 글자 |
| `--on-panel-muted` | `#B9C0C7` | `#A9B1B9` | 판 위 보조 글자 |
| `--panel-raised` | `#3A4047` | `#3A4047` | 판 위 비활성 버튼·다크 구분선 |
| `--selected` | `#1B1F23`(panel) | `#E8ECEF`(dark-ink) | 고른 분할 버튼·「고른 요금제」 표지 바탕 |
| `--on-selected` | `#FFFFFF`(on-panel) | `#22282E`(dark-canvas) | 그 위 글자 |
| `--scrim` | `rgba(27,31,35,.55)` | `rgba(0,0,0,.6)` | 대화 창 뒤 가림막 |
| `--dialog-shadow` | `0 -8px 24px rgba(27,31,35,.16)` | `0 -8px 24px rgba(0,0,0,.4)` | 대화 창 그림자 |

- 인쇄(`@media print`): 다크에서도 라이트 값으로 찍는다. 지금 인쇄 블록이 덮는 변수(`--canvas`·`--raised`·`--ink`·`--ink-muted`·`--divider`)를 라이트 열 값으로 둔다(인쇄 종이는 흰 바탕에 검은 글자, canvas 도 raised 값 `#FFFFFF`).
- 다크에서 숫자창과 하단 바는 바탕보다 어두운 panel 에 hairline 1px 테두리(하단 바는 위쪽 divider 1px 선)다(DESIGN.md Colors 절 끝에서 둘째 줄).
- `ui_lint` 의 `ai_tell_hex` 는 DESIGN.md 에 적힌 색을 잡지 않는다. 옛 다크 바탕처럼 값을 보정하지 않는다.

## 3. 화면 명세 1절 「색과 면(DESIGN.md)」

UX-epic-20261119-01 정산 입력:

> - 바탕은 회색 철판(canvas)이고 내용은 그 위에 바로 놓인다. 호실 목록은 흰 면이 아니라 위쪽 굵은 선 하나와 줄 사이 가는 선으로 된 표다.
> - 눈금 숫자창, 하단 바, 고른 분할 버튼은 검은 판(panel)이다. 입력 칸·보조 버튼·잠긴 입구·대화 창은 흰 종이(raised)다.
> - 「안내문 만들기」 와 창의 「월 구독 시작」·「연 구독 시작」 은 봉인 노랑(action) 바탕에 검은 글자다. 비활성 「안내문 만들기」 는 검은 바 위 panel-raised 바탕에 on-panel-muted 글자다.
> - 포커스 링은 ink 2px(검은 판 위에서는 on-panel)이고 바깥으로 2px 띄운다.
> - 다크 테마는 DESIGN.md 다크 열 그대로다(아트보드는 라이트만 그렸다).

UX-epic-20261119-02 세입자 안내문:

> - 안내문은 세입자에게 가는 종이라 흰 면(raised, radius 4px, 테두리·그림자 없음)으로 회색 바탕 위에 놓는다. 이 화면에서 흰 면은 안내문과 그 안 「문자 복사」 버튼, 복사 실패 글 칸뿐이다.
> - 「PDF 인쇄」 는 검은 하단 바 위 봉인 노랑 버튼이다. 결과 없음 화면의 「입력으로 돌아가기」 는 본문 안 노란 주 버튼(ink 1px 테두리)이다.
> - 「입력으로 돌아가기」 링크는 ink 글자에 밑줄, 높이 44px 이상이다.
> - 복사 실패 문구는 error 색 14px 와 아이콘, 포커스 받은 글 칸은 ink 2px 링이다.

UX-epic-20261119-03 가격·사전 등록:

> - 가격표는 흰 면이 아니라 위쪽 굵은 선 하나와 줄 사이 가는 선으로 된 표다(정산 입력의 호실 표, 구독 안내 창의 가격 줄과 같은 재료).
> - 「고른 요금제」 표지는 검은 판 바탕에 흰 글자 알약이고 그 줄의 이름과 가격을 굵게 한다(`aria-current=true` 그대로). 색이 아니라 글과 굵기로 알린다.
> - 구독 기능 목록은 6px 검은 네모 표식의 짧은 목록이다.
> - 「출시 알림 신청」 은 본문 안 봉인 노랑 주 버튼(ink 1px 테두리)이다. 보내는 동안에는 divider 바탕·ink-muted 글자의 비활성 버튼 「신청 보내는 중」 이다.
> - 형식 오류는 칸에 error 2px 테두리와 칸 아래 아이콘·error 색 14px 문장, 저장 실패는 칸 아래 연결 끊김 아이콘·error 색 문장이다.

## 4. 계획 세션이 지금 코드에서 본 것

- `apps/web/app/globals.css`: Tailwind v4(`@import "tailwindcss"`, `@theme inline`). `:root` 에 옛 값(`--canvas: #f5f7f6`, `--action: #0f6b57` 등 아홉 변수), 다크 블록, `@media print` 블록(옛 라이트 값), `@theme inline` 의 `--color-*` 아홉과 글자 크기 단계·radius(`--radius-control: 0.5rem`·`--radius-surface: 0.75rem`·`--radius-segment: 0.375rem`)·`--shadow-overlay`(옛 `rgba(22, 32, 28, …)` 두 겹)·`--container-content: 30rem` 이 있다. 맨 아래 `html { scroll-padding-bottom: var(--dock-h, 0px) }` 와 `body { … padding-bottom: var(--dock-h, 0px) }` 는 배치 규칙이라 이 task 가 손대지 않는다(TASK-2).
- 포커스 표시는 부품마다 `outline-none focus-visible:ring-2 focus-visible:ring-action`(곳에 따라 `ring-offset-2 ring-offset-raised|canvas`)이다. `ring-action`·`bg-action`·`text-action`·`border-action`·`shadow-overlay`·`rounded-surface`·`bg-ink` 를 쓰는 `.tsx` 는 23개 파일 49곳이다(`app/moveout/page.tsx`, `components/consent-banner.tsx`, `history-door.tsx`, `midmonth-door.tsx`, `moveout-calculator.tsx`, `moveout-main-link.tsx`, `moveout-notice-panel.tsx`, `moveout-utility-group.tsx`, `notice-card.tsx`, `notice/notice-view.tsx`, `pricing/plan-list.tsx`, `pricing/prereg-form.tsx`, `pricing/pricing-back-link.tsx`, `settlement-file-bar.tsx`, `settlement/bottom-bar.tsx`, `settlement/bottom-dock.tsx`, `settlement/settlement-form.tsx`, `settlement/unit-row.tsx`, `site-footer.tsx`, `subscribe-dialog.tsx` 등).
- 분할 버튼(`settlement-form.tsx` 의 `Segmented`): 고른 칸이 `border-action bg-action text-on-action` 이다. `selected`/`on-selected` 로 바꾼다. 퇴실 페이지 분할 버튼도 같다.
- 숫자창(`unit-row.tsx` 의 `meterClass`): 라이트 `bg-ink text-canvas`, 다크 `dark:bg-raised dark:text-ink` 로 뒤집는다. panel·on-panel 로 바꾸고 다크는 hairline 1px 테두리다.
- 흰 카드: `settlement-form.tsx` 의 고지서 묶음 `section`(`rounded-surface bg-raised p-4`)과 호실 목록 틀(`rounded-surface bg-raised`, `ul.divide-y`). 하단 틀 `bottom-dock.tsx` 는 `bg-raised shadow-overlay` 다.
- 구독 안내 창(`subscribe-dialog.tsx`): 네이티브 `<dialog>`, `rounded-t-surface bg-raised … shadow-overlay backdrop:bg-ink/55`. 가림막을 `--scrim`, 그림자를 `--dialog-shadow` 로 바꾼다.
- 동의 띠(`consent-banner.tsx`): 지금 글이 `text-label text-ink` 다. DESIGN.md Components 는 raised 바탕, 글 13px ink-muted, 같은 무게 보조 버튼 둘이다.
- `apps/web/app/og.png/route.ts` 7~10행에 색 상수 `CANVAS = "#F5F7F6"`·`RAISED = "#FFFFFF"`·`INK = "#16201C"`·`ACTION = "#0F6B57"` 가 있다. `ui_lint` 의 `design_color_drift` 는 `.ts` 파일의 색도 DESIGN.md 와 견주므로 이 값들을 DESIGN.md 값으로 바꿔야 TC-009 가 green 이다.
- `ui_lint` 는 `apps/web` 아래 `test`·`tests`·`out`·`.next`·`node_modules` 와 점으로 시작하는 디렉토리를 훑지 않는다. `e2e/` 는 훑는다(시험 파일의 `rgb(…)` 글자는 `.ts` 라 `design_color_drift` 대상이다. 시험이 견주는 값이 DESIGN.md 값이면 잡히지 않는다).
