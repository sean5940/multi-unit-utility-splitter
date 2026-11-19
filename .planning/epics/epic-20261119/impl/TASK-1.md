<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261119
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 색 역할 변수(라이트·다크)와 면 구성을 DESIGN.md 로 바꾸기

## 판정 요약

- 만드는 것: 색 값을 `globals.css` 역할 변수 17개와 Tailwind 토큰으로 한곳에 모으고, 화면 부품 20개 파일의 색·면·포커스 클래스를 새 역할로 바꾼다. 새 파일은 `lib/theme.ts` 하나다. 문구·동작·이벤트·Key·배치는 그대로다. batch 는 6개다(파일 5개 상한 때문에 task 가 예시한 4개보다 많다).
- 지금 판정할 것:
  - 포커스 링은 `globals.css` 의 `@layer base` `:focus-visible` 규칙 하나와 `--focus-ring` 변수로 둔다. 검은 판(`BottomDock`) 안만 `focus-on-panel` 유틸이 변수를 on-panel 로 바꾼다. 숫자창과 고른 분할 버튼은 링이 바깥 2px 에 그려져 바깥 면(바탕·종이) 위이므로 기본 ink 를 쓴다(task 2절 「포커스 링」 허용 꼴).
  - 퇴실 페이지 흰 카드 네 곳(`moveout-calculator.tsx` 2곳, `moveout-notice-panel.tsx`, `moveout-utility-group.tsx`)은 모양을 남기고 색 클래스만 바꾼다. 원문은 task 2절 「퇴실 페이지 부품 … 같은 규칙으로 색 클래스만」 과 brief 4.9절 「앞 증분에서 정해 그대로 가는 것」 의 「그 페이지는 테마 색만 바뀐다」 다. 같은 절 Do's and Don'ts 의 「내용을 둥근 흰 카드로 싸지 않는다」 와 어긋나 보이나 task 문구를 따른다.
  - V5 「글자 그대로」 의 `--scrim`·`--dialog-shadow`: 저장소에 prettier 3.10 이 있어 `rgba(27,31,35,.55)` 를 `rgba(27, 31, 35, 0.55)` 로 고친다. 값은 같고 공백·선행 0 표기만 다르다. 글자 단위로 맞추려 prettier 를 피하지 않는다.
  - DESIGN.md 에 없는 비활성 주 버튼 테두리는 바탕 토큰과 같은 값(`disabled:border-divider`, 검은 판 위 `disabled:border-panel-raised`)으로 정한다. 근거 문서가 없어 추정 기본값이다.
  - shadcn 별칭 11개(`--background` … `--destructive`)는 ADR-0008 2절 글자대로 넣는다. 저장소에 shadcn 이 없어 `--ring` 말고는 소비자가 없다.
  - 새 색이 필요한 자리는 찾지 못했다. 모든 자리를 DESIGN.md 색 역할 17개로 채웠다(`spec_gap` 없음). `og.png/route.ts` 의 6px 아래선은 노란 선이라 DESIGN.md 의 「노랑은 주 버튼 바탕에만」 과 어긋나 보인다. task 2절이 상수 네 값 교체만 정했으므로 그림은 그대로 둔다.
  - UI 배치 대조(brief 4.1~4.3): 배치가 다른 곳은 없다. 다만 하단 틀 안에 동의 띠가 그대로 있어 「띠가 떠 있는 동안 하단 바 흐름 배치」 (UXDR-0008)는 아직 아니다. 그 전환은 TASK-2 몫이다.
- 남은 위험:
  - TC-002(대비·포커스 링)는 `01.site_name` 이 TASK-2 에서 생겨야 돌아 이 task 에서는 green 을 못 본다. 어긋난 색 쌍이 나오면 TASK-2 가 고친다.
  - 노랑이 주 버튼 바탕에만 쓰였는지는 grep 으로 못 가른다(task N절). S5 화면 검토가 본다.
  - 에뮬레이터 포트 8080·4173 이 다른 워커에 잡히면 V1·V6 Playwright 를 워커가 못 돌린다(TASK-0d 실측). 그때는 메인이 돌린다.
  - `lib/theme.ts` 의 소비자가 이 task 에 없다(`layout.tsx` 는 V8 금지). 상수만 둔다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task 의 V 줄이 `V1 (integration, …):` 꼴이라 검사기가 V 항목을 못 읽었다(형식 밖). 판정이 아니므로 통과로 세지 않고, V1~V8 배정 누락 없음과 게이트 값(integration·static·unit)을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 쓰기 범위는 2절 표의 23개 파일과 이 문서다. 시험(`test/`·`e2e/`)·`layout.tsx`·`ux-keys.ts`·`consent-layout.ts` 는 고치지 않는다(V8).
- A2: Tailwind 는 4.3.5 다(`@import "tailwindcss"`, `@theme inline`, `postcss.config.mjs` 에 `@tailwindcss/postcss`). `@custom-variant` 가 없어 `dark:` 변종은 `prefers-color-scheme` 를 따른다.
- A3: 변수 값은 context 사본 2절 표를 쓰고 brief 4.9절 DESIGN.md 표와 17개 모두 맞춰 봤다(같다). `--selected`·`--on-selected` 는 표에 값이 있어 `var()` 가 아닌 hex 로 적는다.
- A4: 다크 `:root` 블록에도 변수 17개를 모두 적는다(라이트와 같은 `--action`·`--on-action`·`--panel-raised` 포함). V5 가 블록별로 읽어도 빠지지 않게 하려는 것이다.
- A5: 토큰 이름(`@theme inline`): 색 `--color-panel`·`--color-on-panel`·`--color-on-panel-muted`·`--color-panel-raised`·`--color-selected`·`--color-on-selected`·`--color-scrim` 일곱을 더한다. 기존 아홉(`canvas`·`raised`·`ink`·`ink-muted`·`action`·`on-action`·`hairline`·`error`·`divider`)은 그대로다. 그림자 `--shadow-overlay` 는 지우고 `--shadow-dialog: var(--dialog-shadow)` 로 바꾼다. 반지름은 `--radius-control` 6px(0.375rem), `--radius-segment` 4px(0.25rem), `--radius-meter` 4px, `--radius-paper` 4px 로 맞추고 `--radius-surface` 12px 는 대화 창 위쪽(`rounded-t-surface`)과 퇴실 카드용으로 둔다.
- A6: 포커스 링 구조. `:root` 에 `--focus-ring: var(--ring)`, `@layer base { :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; } }`, 유틸 `@utility focus-on-panel { --focus-ring: var(--on-panel); }`·`@utility focus-on-paper { --focus-ring: var(--ring); }`. `outline` 두께·간격 계산값이 `2px` 가 되어 TC-002 (다)와 맞다. 링 색은 요소가 아니라 가까운 조상의 변수를 따르므로 `BottomDock` 에 `focus-on-panel`, 그 안의 `ConsentBanner` 뿌리에 `focus-on-paper` 를 걸어 되돌린다.
- A7: 옛 `ring-offset-*` 는 링과 노랑 면을 떼려는 장치였다. 새 링은 `outline-offset` 이 그 일을 하므로 `focus-visible:ring-2`·`focus-visible:ring-action`·`focus-visible:ring-offset-*`·`outline-none` 을 같은 줄에서 함께 지운다. 레이어가 `base` 라 utilities 층의 `outline-none` 이 남으면 링을 이기므로 batch 마다 `git grep` 으로 0 건을 확인한다.
- A8: 퇴실 페이지·정산 입력의 숫자창은 두 파일에 같은 클래스 문자열이 따로 있다(`unit-row.tsx`, `moveout-utility-group.tsx`). 합치지 않고 각자 고친다(리팩터링 범위 밖).
- A9: 옆 단위 시험·인수 시험·e2e 에는 색 리터럴과 클래스 단언이 없다(`git grep` 결과 0, `readFileSync` 로 소스를 읽는 시험은 빌드 산출물·rules 뿐). 맞출 시험 파일이 0 이고 새 테스트 파일은 V8 이 막는다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 가 없다. TC-001·009 는 TASK-0d 가 이미 썼다.
- A10: 컨테이너 대안 검토는 해당 없다(새 화면·뷰를 띄우는 task 가 아니다).

## 2. 영향 파일

모든 경로를 Read 또는 `git grep` 으로 실재 확인했다(`theme.ts` 만 신규).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/globals.css` | 수정 | 변수 17개·shadcn 별칭·포커스 규칙·토큰·반지름·인쇄 블록. 옛 hex 7줄과 `--shadow-overlay` 제거 | read |
| `apps/web/lib/theme.ts` | 신규 | `THEME_COLOR_LIGHT`·`THEME_COLOR_DARK` 상수 둘 | read |
| `apps/web/app/og.png/route.ts` | 수정 | 색 상수 넷(7~10행)을 DESIGN.md 값으로 | read |
| `apps/web/components/settlement/settlement-form.tsx` | 수정 | 고지서 카드 벗기기, 호실 표 윗선, 분할 버튼 선택색, 포커스 정리 | read |
| `apps/web/components/settlement/unit-row.tsx` | 수정 | 숫자창 panel 색·반지름 4px·다크 hairline, 줄 좌우 여백 | read |
| `apps/web/components/settlement-file-bar.tsx` | 수정 | 보조 버튼 포커스 정리 | read |
| `apps/web/components/midmonth-door.tsx` | 수정 | 입구 버튼 포커스 정리 | read |
| `apps/web/components/settlement/bottom-dock.tsx` | 수정 | 바탕 panel·그림자 제거·다크 위 선·링 변수 | read |
| `apps/web/components/settlement/bottom-bar.tsx` | 수정 | 합계 글자와 주 버튼·비활성 색 | read |
| `apps/web/components/consent-banner.tsx` | 수정 | raised 바탕·글 13px ink-muted·링 변수 되돌림 | read |
| `apps/web/components/history-door.tsx` | 수정 | 입구 버튼 포커스 정리 | read |
| `apps/web/components/site-footer.tsx` | 수정 | 바닥 링크 포커스 정리 | read |
| `apps/web/components/notice/notice-view.tsx` | 수정 | 주 버튼 테두리, 돌아가기 링크 밑줄, 포커스 정리 | read |
| `apps/web/components/notice-card.tsx` | 수정 | 종이 반지름 4px, 글 칸 테두리, 포커스 정리 | read |
| `apps/web/components/pricing/plan-list.tsx` | 수정 | 가격표 선 표, 「고른 요금제」 표지, 기능 목록 네모 표식 | read |
| `apps/web/components/pricing/prereg-form.tsx` | 수정 | 주 버튼·비활성, 입력 칸 포커스 정리 | read |
| `apps/web/components/pricing/pricing-back-link.tsx` | 수정 | 돌아가기 링크 밑줄 | read |
| `apps/web/components/subscribe-dialog.tsx` | 수정 | 그림자·가림막 토큰, 가격 선 표, 주 버튼 44px | read |
| `apps/web/app/moveout/page.tsx` | 수정 | 링크 포커스 정리 | read |
| `apps/web/components/moveout-calculator.tsx` | 수정 | 분할 버튼 선택색, 포커스 정리 | read |
| `apps/web/components/moveout-main-link.tsx` | 수정 | 링크 포커스 정리 | read |
| `apps/web/components/moveout-notice-panel.tsx` | 수정 | 주 버튼, 글 칸 테두리, 포커스 정리 | read |
| `apps/web/components/moveout-utility-group.tsx` | 수정 | 입력 칸·숫자창 색, 포커스 정리 | read |

**손대지 말 것**: `lib/ux-keys.ts`·`lib/consent-layout.ts`·`lib/analytics.ts`·`lib/split.ts`·`lib/storage.ts`·`app/layout.tsx`·`package.json`·`.github/`·`test/`·`e2e/`(V8). `html { scroll-padding-bottom }`·`body { padding-bottom }`·`--dock-h`·`--container-content`·`max-w-content` 규칙, `bottom-dock.tsx` 의 `fixed`·`ResizeObserver` 로직(TASK-2). `app/page.tsx`·`app/notice/page.tsx`·`app/pricing/page.tsx`·`pricing-view.tsx`·`settlement-screen.tsx` 는 색 클래스가 없어 건드리지 않는다. 문구·`aria-*`·`data-ux-key`·이벤트·`print:break-after-page`·`print:hidden`.

## 3. Commit 로드맵

한 batch 는 한 책임이고 파일 5개 이하다. 모든 batch 끝에 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 가 `GATE_VERIFY_RESULT=green` 이어야 커밋한다. 중간 확인은 `--only <시험 파일>` 이다. `--only` 가 e2e 를 받지 못하면(종료 코드 2) task V1 의 에뮬레이터 명령으로 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 색 역할 변수·토큰·포커스 규칙과 메타 색·공유 이미지 | `apps/web/app/globals.css`, `apps/web/lib/theme.ts`, `apps/web/app/og.png/route.ts` | 래퍼 green. `--only apps/web/test/acceptance/epic-20261119-ui-lint.test.ts` green(TC-009). `--only apps/web/e2e/acceptance/epic-20261119-color.spec.ts` green(TC-001) |
| 2 | 정산 입력 본문의 면·선택색·숫자창 | `apps/web/components/settlement/settlement-form.tsx`, `apps/web/components/settlement/unit-row.tsx`, `apps/web/components/settlement-file-bar.tsx`, `apps/web/components/midmonth-door.tsx` | 래퍼 green. 금지어 grep 0. `--only apps/web/e2e/acceptance/settlement.spec.ts`·`i2-settlement.spec.ts`·`epic-20261119-unchanged.spec.ts` green |
| 3 | 하단 검은 판·동의 띠·바닥 링크 | `apps/web/components/settlement/bottom-dock.tsx`, `apps/web/components/settlement/bottom-bar.tsx`, `apps/web/components/consent-banner.tsx`, `apps/web/components/history-door.tsx`, `apps/web/components/site-footer.tsx` | 래퍼 green. 금지어 grep 0. `--only apps/web/e2e/acceptance/i5-consent-tab.spec.ts`·`i6-history-door.spec.ts`·`epic-20261119-unchanged.spec.ts` green |
| 4 | 안내문 화면 | `apps/web/components/notice/notice-view.tsx`, `apps/web/components/notice-card.tsx` | 래퍼 green. 금지어 grep 0. `--only apps/web/e2e/acceptance/notice.spec.ts`·`i2-notice.spec.ts` green |
| 5 | 가격 화면·구독 안내 창 | `apps/web/components/pricing/plan-list.tsx`, `apps/web/components/pricing/prereg-form.tsx`, `apps/web/components/pricing/pricing-back-link.tsx`, `apps/web/components/subscribe-dialog.tsx` | 래퍼 green. 금지어 grep 0. `--only apps/web/e2e/acceptance/pricing.spec.ts`·`i2-pricing.spec.ts`·`i6-pricing-consent.spec.ts` green |
| 6 | 퇴실 페이지와 마무리 grep | `apps/web/app/moveout/page.tsx`, `apps/web/components/moveout-calculator.tsx`, `apps/web/components/moveout-main-link.tsx`, `apps/web/components/moveout-notice-panel.tsx`, `apps/web/components/moveout-utility-group.tsx` | 래퍼 green. 금지어 grep 0(V4 두 줄 전체). `--only apps/web/e2e/acceptance/i3-moveout.spec.ts`·`i4-moveout.spec.ts` green. 래퍼 전체와 ui_lint 종료 코드 0 |

### 공통 규칙

- 포커스: 아래 토큰을 모든 줄에서 지운다. `outline-none`, `focus-visible:ring-2`, `focus-visible:ring-action`, `focus-visible:ring-offset-2`, `focus-visible:ring-offset-canvas|raised`.
- 반지름: `rounded-control` 은 이름을 두고 값만 6px 로 바뀐다. `rounded-surface` 는 대화 창 위쪽에만 `rounded-t-surface` 로 남고 정산·가격·안내문 면에서는 없앤다(퇴실 카드 제외).
- 주 버튼: `border border-on-action bg-action text-on-action font-bold`. 비활성은 바탕 위 `disabled:border-divider disabled:bg-divider disabled:text-ink-muted`, 검은 판 위 `disabled:border-panel-raised disabled:bg-panel-raised disabled:text-on-panel-muted`.
- 링크: `hover:underline` 만 있던 곳은 `underline underline-offset-4` 로 바꾼다.
- 각 batch 끝 확인: ① `git grep -n -E "ring-action|text-action|border-action|outline-action|decoration-action|ring-offset|outline-none|focus-visible:ring" -- <그 batch 파일>` 결과 0 ② `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 그 batch 파일 줄 0.

### Batch 1 상세 (`globals.css`·`theme.ts`·`og.png/route.ts`)

`globals.css` 새 꼴(순서·이름 확정):

```css
:root {
  --canvas: #e3e6e8; --raised: #ffffff; --ink: #1b1f23; --ink-muted: #4a5057;
  --action: #f0be00; --on-action: #1b1f23; --hairline: #6b737b; --divider: #c3c8cc;
  --error: #b42318; --panel: #1b1f23; --on-panel: #ffffff; --on-panel-muted: #b9c0c7;
  --panel-raised: #3a4047; --selected: #1b1f23; --on-selected: #ffffff;
  --scrim: rgba(27, 31, 35, 0.55);
  --dialog-shadow: 0 -8px 24px rgba(27, 31, 35, 0.16);
  /* shadcn 별칭 */
  --background: var(--canvas); --foreground: var(--ink); --card: var(--raised);
  --popover: var(--raised); --primary: var(--action); --primary-foreground: var(--on-action);
  --muted-foreground: var(--ink-muted); --border: var(--hairline); --input: var(--hairline);
  --ring: var(--ink); --destructive: var(--error);
  --focus-ring: var(--ring);
  --font-body: …기존 그대로; --font-meter: 기존 그대로;
}
```

(실제 파일은 prettier 꼴로 한 줄에 변수 하나로 쓴다.) 이어서 다음을 둔다.

- 다크 `@media (prefers-color-scheme: dark) :root`: 변수 17개를 다크 열 값으로(`--canvas #22282e`, `--raised #2e353c`, `--ink #e8ecef`, `--ink-muted #a9b1b9`, `--action #f0be00`, `--on-action #1b1f23`, `--hairline #8a929a`, `--divider #3a4047`, `--error #ff8a7a`, `--panel #14181c`, `--on-panel #e8ecef`, `--on-panel-muted #a9b1b9`, `--panel-raised #3a4047`, `--selected #e8ecef`, `--on-selected #22282e`, `--scrim rgba(0, 0, 0, 0.6)`, `--dialog-shadow 0 -8px 24px rgba(0, 0, 0, 0.4)`). 옛 보정 주석 3줄(`#101614` 이야기)은 지운다.
- `@media print`: `--canvas #ffffff`, `--raised #ffffff`, `--ink #1b1f23`, `--ink-muted #4a5057`, `--divider #c3c8cc` 다섯(라이트 열 값, canvas 는 raised 값). `footer`·`body` 규칙은 그대로다.
- `@theme inline`: A5 의 색 일곱과 `--shadow-dialog`·반지름 다섯을 더하고 `--shadow-overlay` 와 그 주석을 지운다. 글자 크기 단계·`--container-content` 는 건드리지 않는다.
- 포커스: `@layer base { :focus-visible { … } }` 와 `@utility focus-on-panel`·`@utility focus-on-paper`(A6).
- `lib/theme.ts`: 주석 한 줄(메타 색, DESIGN.md canvas 값)과 `export const THEME_COLOR_LIGHT = "#E3E6E8"`, `export const THEME_COLOR_DARK = "#22282E"`.
- `og.png/route.ts`: `CANVAS "#E3E6E8"`, `RAISED "#FFFFFF"`, `INK "#1B1F23"`, `ACTION "#F0BE00"`. 크기·글·주소·구조는 그대로다.
- 끝 확인: ① V4 첫 grep 0 ② `ui_lint` 의 `raw_color`·`design_color_drift`·`ai_tell_hex` 줄 0. `rgba` 줄이 `design_color_drift` 로 잡히면 값·표기를 바꿔 피하지 말고 멈추고 `BLOCK_REASON=spec_gap`(상류 결함)으로 알린다.
- TC-001 은 이 batch 에서 이미 green 이어야 한다(주 버튼 클래스가 `bg-action`·`text-on-action` 이라 변수만으로 [240, 190, 0]·[27, 31, 35] 가 된다). 이후 batch 는 채널을 바꾸지 않는다.

### Batch 2 상세 (정산 입력 본문)

| 파일 | 옛 클래스 → 새 역할 |
|---|---|
| `settlement-form.tsx` | `fieldBaseClass`: 포커스 토큰 삭제. 「다음 달 정산 시작」(342행)·「호실 추가」(523행)·퇴실 링크(556행): 포커스 삭제(링크 밑줄 유지). 고지서 `section`(360행) `rounded-surface bg-raised p-4` 삭제(`mt-6 flex flex-col gap-4` 만). 호실 틀 `div`(491행) `rounded-surface bg-raised` → `border-t-2 border-ink`. 총액 대기 문장 `p`(512행) `px-4` 삭제. `Segmented` 버튼(635~638행): 기본 `h-11 min-w-0 flex-1 rounded-segment border px-2 text-body`, 고른 칸 `border-selected bg-selected font-bold text-on-selected`, 안 고른 칸 `border-hairline bg-raised font-medium text-ink`. 묶음 `div`(624행)는 그대로(바깥 `rounded-control` 6px·안쪽 4px 동심) |
| `unit-row.tsx` | `meterClass` → `h-11 w-full rounded-meter bg-panel px-3 text-right font-mono text-meter font-semibold text-on-panel tabular-nums placeholder:text-on-panel-muted`(`dark:` 셋과 `text-canvas`·`bg-ink` 삭제). `meterBorderClass` → `border border-panel dark:border-hairline`. `errorBorderClass` 는 그대로(2px error). `li`(57행) `px-4 py-4` → `py-4`. 이름 칸(73행)·삭제 버튼(82행) 포커스 삭제 |
| `settlement-file-bar.tsx` | `buttonClass`(38행) 포커스 삭제 |
| `midmonth-door.tsx` | 버튼(70행) 포커스 삭제 |

끝 확인: 숫자창 링은 바깥(캔버스) 위 ink 이므로 `focus-on-*` 유틸을 달지 않는다.

### Batch 3 상세 (하단 판·띠·바닥)

| 파일 | 옛 클래스 → 새 역할 |
|---|---|
| `bottom-dock.tsx` | `bg-raised shadow-overlay` → `bg-panel text-on-panel focus-on-panel dark:border-t dark:border-divider`. 나머지(`fixed inset-x-0 bottom-0 mx-auto w-full max-w-content empty:hidden`)와 `ResizeObserver` 는 그대로 |
| `bottom-bar.tsx` | 「합계」 `text-ink-muted` → `text-on-panel-muted`. 금액 `text-amount font-bold tabular-nums` 에 `text-on-panel` 추가, 「계산 전」 `text-ink-muted` → `text-on-panel-muted`. 버튼 → 공통 규칙의 주 버튼(검은 판 위 비활성) + `h-13 flex-1 rounded-control text-body` |
| `consent-banner.tsx` | 뿌리 `div` 에 `bg-raised text-ink focus-on-paper` 추가(`border-b border-divider` 유지). 글 `text-label text-ink` → `text-meta text-ink-muted`. `buttonClass` 포커스 삭제(같은 꼴 보조 버튼 둘 그대로) |
| `history-door.tsx` | 버튼(37행) 포커스 삭제. 흰 보조 버튼·hairline 알약은 이미 맞다 |
| `site-footer.tsx` | `linkClass`(2행) 포커스 삭제 |

### Batch 4 상세 (안내문)

| 파일 | 옛 클래스 → 새 역할 |
|---|---|
| `notice-view.tsx` | 결과 없음 링크(56행)와 인쇄 버튼(113행): 주 버튼(`border border-on-action bg-action text-on-action font-bold`), 포커스 삭제. 돌아가기 링크(71행) → `inline-flex h-11 items-center text-body font-medium text-ink underline underline-offset-4` |
| `notice-card.tsx` | `li`(63행) `rounded-surface` → `rounded-paper`(`bg-raised p-4 print:break-after-page print:last:break-after-auto` 유지). 「문자 복사」(96행) 포커스 삭제. 글 칸(164행) `border-2 border-action` → `border border-hairline`, 포커스 삭제(포커스를 받으면 ink 2px 링) |

### Batch 5 상세 (가격·구독 안내 창)

| 파일 | 옛 클래스 → 새 역할 |
|---|---|
| `plan-list.tsx` | `section`(29행) `rounded-surface bg-raised p-4` 삭제(`mt-6`). 가격 `ul`(30행) → `border-t-2 border-ink divide-y divide-divider`. 표지(46행) → `rounded-full bg-selected px-2.5 py-0.5 text-meta font-medium text-on-selected`. 「출시되면 열리는 것」 `h2` `mt-4` → `mt-6`. 기능 `ul`(63행) `list-disc pl-5` → `flex flex-col gap-2`+`list-none`, `li` 에 `flex gap-3 before:mt-2 before:size-1.5 before:shrink-0 before:bg-ink`(6px 네모 표식) |
| `prereg-form.tsx` | `fieldClass`(18행) 포커스 삭제. 제출 버튼(177행) 주 버튼(바탕 위 비활성) `h-13 w-full rounded-control text-body` |
| `pricing-back-link.tsx` | 링크(16행) 밑줄 꼴(공통 규칙) |
| `subscribe-dialog.tsx` | `dialog`(125행) `shadow-overlay backdrop:bg-ink/55` → `shadow-dialog backdrop:bg-scrim`(`rounded-t-surface bg-raised` 유지). 닫기(140행) 포커스 삭제. 가격 `ul`(159행) → `border-t-2 border-ink divide-y divide-divider`. 구독 시작 링크(183행) → `flex h-11 shrink-0 items-center rounded-control border border-on-action bg-action px-4 text-body font-bold text-on-action` |

### Batch 6 상세 (퇴실 페이지)

| 파일 | 옛 클래스 → 새 역할 |
|---|---|
| `moveout/page.tsx` | `linkClass`(46행) 포커스 삭제 |
| `moveout-main-link.tsx` | 링크(18행) 포커스 삭제 |
| `moveout-calculator.tsx` | `Segmented` 버튼(704~707행): Batch 2 와 같은 꼴(고른 칸 `border-selected bg-selected font-bold text-on-selected`). 카드 `section`·결과 `div`(313·430행)는 그대로 |
| `moveout-notice-panel.tsx` | `copyButtonClass`(10행) 주 버튼(바탕 위 비활성) `h-13 shrink-0 rounded-control px-5 text-body`. 글 칸(179행) `border-2 border-action` → `border border-hairline`, 포커스 삭제. 미리보기 `p`(100행)는 그대로 |
| `moveout-utility-group.tsx` | `fieldBaseClass`(21행) 포커스 삭제. `meterClass`·`meterBorderClass`(26·27행)는 Batch 2 의 `unit-row.tsx` 와 같은 새 꼴. 카드 `section`(104행)은 그대로 |

끝 확인(task 전체): V4 두 grep 0, V8 `git diff --name-only epic/epic-20261119...HEAD` 가 2절 23개 파일(`.planning/` 제외)과 같다.

## 4. 검증 매핑

래퍼가 `ultra.config.json` 의 `gates`(build·eslint·tsc·단위 vitest 등)를 한 번에 돌린다. 에뮬레이터·Playwright 명령은 task 파일 문구 그대로 batch 6 끝(전체)에 돌리고, 앞 batch 는 3절 `--only` 로 중간 확인한다. V4 의 금지어 파일 배정은 아래 표다.

| 금지어 | 파일(줄) → batch |
|---|---|
| 옛 hex | `app/globals.css`(5·7·9·22·26·27·40행), `app/og.png/route.ts`(7·9·10행) → 1 |
| `ring-action` 등 | `settlement-form.tsx`(71·342·523·556·635·637)·`unit-row.tsx`(20·73·82)·`settlement-file-bar.tsx`(38)·`midmonth-door.tsx`(70) → 2. `bottom-bar.tsx`(34)·`consent-banner.tsx`(14)·`history-door.tsx`(37)·`site-footer.tsx`(2) → 3. `notice-view.tsx`(56·71·113)·`notice-card.tsx`(96·164) → 4. `plan-list.tsx`(46)·`prereg-form.tsx`(18·177)·`pricing-back-link.tsx`(16)·`subscribe-dialog.tsx`(140·183) → 5. `moveout/page.tsx`(46)·`moveout-calculator.tsx`(704·706)·`moveout-main-link.tsx`(18)·`moveout-notice-panel.tsx`(10·179)·`moveout-utility-group.tsx`(21·26) → 6 |

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 6 | integration | batch 1 에서 `--only` 로 TC-001 green, batch 6 에서 에뮬레이터 감싸기 Playwright 로 한 번 더. 세 화면 주 버튼 바탕 [240, 190, 0]·글자 [27, 31, 35], `body` 바탕 라이트 [227, 230, 232]·다크 [34, 40, 46] | 검증의 tc_runners Playwright 실행에서 TC-epic-20261119-001 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-color.spec.ts"`. |
| V2 | 1, 6 | integration | batch 1 에서 `--only` 로 TC-009 green(`ui_lint` 세 규칙 줄 0), batch 6 에서 `npm run build` 뒤 에뮬레이터 감싸기 vitest 로 한 번 더 | 같은 검증의 vitest 인수 시험 실행에서 TC-epic-20261119-009 가 green 이다(`raw_color`·`design_color_drift`·`ai_tell_hex` 줄 0, DESIGN.md 를 찾지 못했다는 알림 없음). 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/epic-20261119-ui-lint.test.ts"`. |
| V3 | 1~6 | static | 래퍼 안 `npx eslint .`·`npx tsc --noEmit`. 클래스 문자열 변경이라 타입·린트가 깨질 곳은 `theme.ts` 신규와 미사용 import 정도다 | `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 가 종료 코드 0 이다. |
| V3 | 1~6 | unit | 래퍼 안 단위 vitest(`components/**/*.test.ts`·`lib/*.test.ts`) 통과. 맞출 시험 0(A9) | `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 가 종료 코드 0 이다. |
| V4 | 1~6 | static | 위 배정 표의 파일을 batch 마다 비운다. batch 6 끝에 두 `git grep` 을 task 문구 그대로 돌려 결과 0 | `git grep -n -i -E "0f6b57\|4fc1a2\|f5f7f6\|101a16\|16201c\|0b1f19" -- apps/web/app apps/web/components apps/web/lib` 의 결과가 없다(옛 청록·옛 바탕·옛 전경 값이 없다). `git grep -n -E "ring-action\|text-action\|border-action\|outline-action\|decoration-action" -- apps/web/app apps/web/components` 의 결과가 없다(노랑을 링·글자·선에 쓰지 않는다). 화면 코드의 색 리터럴은 V7 의 `ui_lint` `raw_color` 가 본다. |
| V5 | 1 | static | `globals.css` 라이트·다크 블록의 17개 값을 context 사본 2절 표와 한 줄씩 대조(대소문자 무시), 인쇄 블록 다섯 값이 라이트 열 값, `theme.ts` 두 상수 확인. `--scrim`·`--dialog-shadow` 는 prettier 표기(판정 요약) | `apps/web/app/globals.css` 의 `:root`·다크 `:root` 변수 값이 context 사본 2절 표와 글자 그대로 같고(대소문자만 달라도 된다), `--scrim`·`--dialog-shadow` 가 DESIGN.md 글자 그대로이며, `@media print` 블록의 색 값이 라이트 열 값뿐이다. `apps/web/lib/theme.ts` 의 두 상수가 `#E3E6E8`·`#22282E` 다. |
| V6 | 2~6 | integration | 각 batch 끝 `--only` 로 그 화면의 1~7차 시험과 TC-007·008 green. batch 6 끝에 task 명령 두 줄(Playwright 전체와 vitest 전체)을 에뮬레이터로 돌려 실패 0 | `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert 'TC-epic-20261119-00[2-6]'"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude test/acceptance/epic-20261119-consent-layout.test.ts"` 에서 실패가 0 이다(1~7차 인수 시험과 TC-epic-20261119-001·007·008·009. TC-002~006·010 은 TASK-2 몫이라 뺐다). |
| V7 | 1, 6 | static | batch 1 에서 `ui_lint` 종료 코드 0(남은 줄이 `globals.css`·`og.png` 뿐이었다). batch 6 에서 `npm --prefix apps/web ci && npm --prefix apps/web run build` 와 래퍼 전체 green | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이고, `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이며 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V8 | 1~6 | static | batch 마다 `git diff --name-only epic/epic-20261119...HEAD` 를 훑어 2절 밖 경로가 없는지, 새 파일이 `theme.ts` 뿐인지 본다 | `git diff --name-only epic/epic-20261119...HEAD` 에 `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/consent-layout.ts`·`apps/web/lib/analytics.ts`·`apps/web/lib/split.ts`·`apps/web/lib/storage.ts`·`apps/web/app/layout.tsx`·`apps/web/package.json` 이 없고 새 파일이 `apps/web/lib/theme.ts` 뿐이다(`components/site-header.tsx`·`page-shell.tsx`·`action-bar.tsx` 가 없다). |

## 5. 리스크·트레이드오프

- 리스크 1(포커스 링 지워짐): `@layer base` 규칙은 utilities 층의 `outline-none` 에 진다. 대응: batch 마다 `outline-none`·`ring-offset`·`focus-visible:ring` grep 0 을 확인한다. utilities 가 아닌 비레이어로 두면 이 실수가 숨는다고 보고 `base` 를 택했다.
- 리스크 2(링 색 잘못): 링이 바깥 2px 에 그려지므로 요소 색이 아니라 바깥 면이 기준이다. 검은 판 안 컨트롤(주 버튼·입구 버튼)은 on-panel, 안의 띠 버튼은 ink 다. 대응: A6 의 유틸 둘. 두 테마 대비는 TASK-2 의 TC-002 가 잰다.
- 리스크 3(하단 틀 중간 상태): 이 task 뒤에도 동의 띠가 하단 틀 안에 있어 검은 판 위에 흰 띠가 얹힌다. 대응: 띠 뿌리에 raised 바탕을 직접 건다. 위치는 TASK-2 가 바꾼다.
- 리스크 4(prettier 표기): V5 의 「글자 그대로」 는 `rgba` 표기만 다르다. 대응: 판정 요약에 적었다. 검토자가 거절하면 그 두 변수에 `/* prettier-ignore */` 를 단다.
- 리스크 5(`ui_lint` 와 `rgba`): `design_color_drift` 가 `rgba` 줄을 잡으면 상류 결함이다(task N절·ADR-0008 3절). 값을 바꿔 피하지 않는다. `color_values.colors` 가 `rgba(…)` 를 읽고 DESIGN.md 본문의 같은 값이 팔레트에 들어 있어 잡히지 않을 것으로 본다.
- 리스크 6(공용 심볼 fan-in): 클래스 문자열만 바뀌고 export 이름·시그니처는 그대로다. `BottomDock` 호출 3곳(`settlement-form.tsx`·`notice-view.tsx`·`moveout-calculator.tsx`), `ConsentBanner` 2곳, `HistoryDoor` 2곳, `SubscribeDialog` 2곳, `errorBorderClass` 5개 파일이라 모두 5 이하다. 호출 수는 파일을 Read 해 import 줄로 셌다. graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`)다. caller 0 단정에는 쓰지 않는다.
- 리스크 7(에뮬레이터 포트): V1·V6 가 8080·4173 충돌로 안 돌 수 있다. 대응: 래퍼와 `--only` 로 가능한 범위를 6절에 적고 나머지는 메인이 돌린다.
- 트레이드오프: 숫자창 클래스를 한 곳으로 합치면 읽기 쉬우나 파일이 task 범위 밖으로 늘어 두 곳을 각자 고친다(A8).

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
| 1 | V1 미충족(not-yet) · 미실행 — 래퍼 `--only` 가 e2e 를 받지 않았다(종료 코드 2). 러너 직접 호출이 막혀 메인이 task V1 에뮬레이터 명령으로 돌린다<br>V2 충족 · integration `test/acceptance/epic-20261119-ui-lint.test.ts`(래퍼 `--only` green)<br>V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4)<br>V4 batch 1 몫 충족 · static 옛 hex `git grep` 0건<br>V5 충족 · static 라이트·다크 17개씩, 인쇄 5개, `theme.ts` 2개를 context 2절 표와 한 줄씩 대조. `--scrim`·`--dialog-shadow` 는 prettier 표기<br>V7 batch 1 몫 충족 · static `ui_lint` 종료 코드 0<br>V8 batch 1 몫 충족 · static 바꾼 경로 3개가 2절 표 안이고 새 파일은 `theme.ts` 뿐 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없고 MCP 연결도 실패했다. 지운 토큰 `--shadow-overlay` 의 소비자는 `git grep` 으로 2곳(`bottom-dock.tsx:27`, `subscribe-dialog.tsx:125`)이고 batch 3·5 가 바꾼다. 새 export `THEME_COLOR_LIGHT`·`THEME_COLOR_DARK` 의 소비자는 0(계획대로) | 판별자 TC-009. `og.png/route.ts` 의 `ACTION` 을 옛 `#0F6B57` 로 임시로 되돌리자 red(`design_color_drift` 1줄). 새 값으로 돌려 green | 테스트: 미작성 — 색 변수 값과 토큰만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색 값 단언은 렌더 결과 단언이라 쓰지 않는다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `globals.css` 포커스 변수 주석의 「유틸이 바꾼다」 → 「유틸로 쓴다」, 그 밖에 직역·의인화·자리 0건 |
| 2 | V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4, sha=cf7af61 위 작업트리)<br>V4 batch 2 몫 충족 · static 네 파일에 `git grep -n -E "ring-action\|text-action\|border-action\|outline-action\|decoration-action\|ring-offset\|outline-none\|focus-visible:ring"` 0건<br>V6 batch 2 몫 미충족(not-yet) · integration 일부만 실행. 래퍼 `--only` 로 vitest 인수 시험 `i2-settlement-file`·`i5-next-month`·`i7-midmonth-door`·`epic-20261119-ui-lint`(TC-009) green. 계획한 e2e `settlement.spec.ts`·`i2-settlement.spec.ts`·`epic-20261119-unchanged.spec.ts` 는 미실행 — 래퍼 `--only` 가 e2e 를 받지 않고 러너 직접 호출이 막혀 메인이 에뮬레이터 명령으로 돌린다<br>V7 batch 2 몫 · `ui_lint.py` 직접 실행은 권한 거부로 못 했다. 같은 검사를 도는 TC-009 vitest 가 green<br>V8 batch 2 몫 충족 · static 바꾼 경로 4개가 모두 2절 표 안이고 새 파일 0 | skip: export 이름·시그니처 변경 없음(클래스 문자열만 바꿨다. `errorBorderClass` 는 그대로). graphify MCP 연결도 실패했다 | 안 돌렸다 — 판정 코드를 바꾸지 않아 되돌려 red 를 볼 판별 시험이 없다. 금지어 grep 0건이 이 batch 의 판별이다 | 테스트: 미작성 — 클래스 문자열만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색·면 단언은 렌더 결과 단언이라 쓰지 않는다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `unit-row.tsx:18` 숫자창 주석을 새 면 구성(두 테마 모두 검은 판, 다크는 밝은 테두리)으로 고쳐 썼다. 직역·의인화·자리 0건 |
| 3 | V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4, sha=8cf2724 위 작업트리)<br>V4 batch 3 몫 충족 · static 다섯 파일에 `git grep -n -E "ring-action\|text-action\|border-action\|outline-action\|decoration-action\|ring-offset\|outline-none\|focus-visible:ring\|shadow-overlay"` 0건<br>V6 batch 3 몫 미충족(not-yet) · integration 일부만 실행. 래퍼 `--only` 로 vitest 인수 시험 `i5-consent-tab`·`i6-history-door`·`epic-20261119-ui-lint`(TC-009)와 옆 단위 시험 `components/history-door.test.ts` green. 계획한 e2e `i5-consent-tab.spec.ts`·`i6-history-door.spec.ts`·`epic-20261119-unchanged.spec.ts` 는 미실행 — 래퍼 `--only` 가 e2e 를 받지 않고 러너 직접 호출이 막혀 메인이 에뮬레이터 명령으로 돌린다<br>V7 batch 3 몫 · `ui_lint.py` 직접 실행은 하지 않았다(러너·린트 직접 호출 금지). 같은 검사를 도는 TC-009 vitest 가 green<br>V8 batch 3 몫 충족 · static 바꾼 경로 5개가 모두 2절 표 안이고 새 파일 0 | skip: export 이름·시그니처·props 변경 없음(클래스 문자열만 바꿨다). graphify MCP 연결도 실패했다 | 안 돌렸다 — 판정 코드를 바꾸지 않아 되돌려 red 를 볼 판별 시험이 없다. 금지어 grep 0건이 이 batch 의 판별이다 | 테스트: 미작성 — 클래스 문자열만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색·면 단언은 렌더 결과 단언이라 쓰지 않는다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석을 더하거나 고치지 않았다. 직역·의인화·자리 0건 |
| 4 | V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4, sha=643154b 위 작업트리)<br>V4 batch 4 몫 충족 · static 두 파일에 `git grep -n -E "ring-action\|text-action\|border-action\|outline-action\|decoration-action\|ring-offset\|outline-none\|focus-visible:ring\|rounded-surface\|shadow-overlay"` 0건<br>V6 batch 4 몫 미충족(not-yet) · integration 일부만 실행. 래퍼 `--only` 로 vitest 인수 시험 `notice`·`i2-notice`·`epic-20261119-ui-lint`(TC-009)와 옆 단위 시험 `components/notice-card.test.ts` green. 계획한 e2e `notice.spec.ts`·`i2-notice.spec.ts` 는 미실행 — 래퍼 `--only` 가 e2e 를 받지 않고 러너 직접 호출이 막혀 메인이 에뮬레이터 명령으로 돌린다<br>V7 batch 4 몫 · `ui_lint.py` 직접 실행은 하지 않았다(러너·린트 직접 호출 금지). 같은 검사를 도는 TC-009 vitest 가 green<br>V8 batch 4 몫 충족 · static 바꾼 경로 2개가 모두 2절 표 안이고 새 파일 0 | skip: export 이름·시그니처·props 변경 없음(클래스 문자열만 바꿨다). graphify MCP 연결도 실패했다 | 안 돌렸다 — 판정 코드를 바꾸지 않아 되돌려 red 를 볼 판별 시험이 없다. 금지어 grep 0건이 이 batch 의 판별이다 | 테스트: 미작성 — 클래스 문자열만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색·면 단언은 렌더 결과 단언이라 쓰지 않는다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석을 더하거나 고치지 않았다. 직역·의인화·자리 0건 |
| 5 | V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4, sha=4fd66a1 위 작업트리)<br>V4 batch 5 몫 충족 · static 네 파일에 `git grep -n -E "ring-action\|text-action\|border-action\|outline-action\|decoration-action\|ring-offset\|outline-none\|focus-visible:ring\|shadow-overlay\|rounded-surface\|bg-ink/"` 0건<br>V6 batch 5 몫 미충족(not-yet) · integration 일부만 실행. 래퍼 `--only` 로 vitest 인수 시험 `i6-pricing-consent`·`epic-20261119-ui-lint`(TC-009)와 옆 단위 시험 `components/pricing-view.test.ts`·`components/pricing/prereg-form.test.ts` green. `i2-pricing.test.ts`(TC-i2-007)는 red — `FIRESTORE_EMULATOR_HOST` 가 없어 `registered()` 가 에뮬레이터 없음 문자열을 돌려줬다. `lib/preregister` 함수 시험이라 이 batch 의 클래스 변경과 무관하고 메인이 에뮬레이터로 돌린다. 계획한 e2e `pricing.spec.ts`·`i2-pricing.spec.ts`·`i6-pricing-consent.spec.ts` 는 미실행 — 래퍼 `--only` 가 e2e 를 받지 않고 러너 직접 호출이 막혀 메인이 에뮬레이터 명령으로 돌린다<br>V7 batch 5 몫 · `ui_lint.py` 직접 실행은 하지 않았다(러너·린트 직접 호출 금지). 같은 검사를 도는 TC-009 vitest 가 green<br>V8 batch 5 몫 충족 · static 바꾼 경로 4개가 모두 2절 표 안이고 새 파일 0 | skip: export 이름·시그니처·props 변경 없음(클래스 문자열만 바꿨다). graphify MCP 연결도 실패했다 | 안 돌렸다 — 판정 코드를 바꾸지 않아 되돌려 red 를 볼 판별 시험이 없다. 금지어 grep 0건이 이 batch 의 판별이다 | 테스트: 미작성 — 클래스 문자열만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색·면 단언은 렌더 결과 단언이라 쓰지 않는다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석을 더하거나 고치지 않았다. 직역·의인화·자리 0건 |
| 6 | V1 미충족(not-yet) · 미실행 — 에뮬레이터 감싸기 Playwright(TC-001)는 래퍼 `--only` 가 e2e 를 받지 않고 러너 직접 호출이 막혀 메인이 돌린다<br>V2 batch 6 몫 충족 · integration `test/acceptance/epic-20261119-ui-lint.test.ts`(TC-009) 래퍼 `--only` green. `npm run build` 뒤 에뮬레이터 감싸기 재실행은 메인 몫<br>V3 충족 · static·unit 래퍼 전체 green(build·eslint·tsc·단위 vitest, checks=4, sha=64d6a8e 위 작업트리)<br>V4 충족 · static task 문구 두 `git grep`(옛 hex, `ring-action\|text-action\|border-action\|outline-action\|decoration-action`)을 `apps/web/app`·`components`·`lib` 에 돌려 0건. 덧붙여 `shadow-overlay\|ring-offset\|focus-visible:ring\|outline-none\|bg-ink/\|text-canvas` 도 0건. `rounded-surface` 4줄(`moveout-calculator.tsx:313·430`, `moveout-notice-panel.tsx:100`, `moveout-utility-group.tsx:104`)은 판정 요약대로 남긴 퇴실 카드다<br>V6 batch 6 몫 미충족(not-yet) · integration 일부만 실행. 래퍼 `--only` 로 vitest 인수 시험 `i3-moveout`·`i4-moveout`·`epic-20261119-ui-lint` green. e2e `i3-moveout.spec.ts`·`i4-moveout.spec.ts` 와 task 명령 두 줄 전체 실행은 미실행 — 메인이 에뮬레이터로 돌린다<br>V7 일부 충족 · static 래퍼 전체 green(release `build.command` 포함). `ui_lint.py` 직접 실행은 하지 않았다(러너·린트 직접 호출 금지). 같은 검사를 도는 TC-009 vitest 가 green<br>V8 충족 · static `git diff --name-only origin/epic/epic-20261119...HEAD` 가 커밋 전 18개 코드 경로와 impl 문서였고 이 batch 다섯 파일을 더하면 2절 표 23개와 같다. 금지 경로 0, 새 파일은 `apps/web/lib/theme.ts`(와 `.planning/` impl 문서)뿐 | skip: export 이름·시그니처·props 변경 없음(클래스 문자열만 바꿨다. `fieldBaseClass` 는 값만 바뀌고 이름은 그대로). graphify MCP 연결도 실패했다 | 안 돌렸다 — 판정 코드를 바꾸지 않아 되돌려 red 를 볼 판별 시험이 없다. 금지어 grep 0건이 이 batch 의 판별이다 | 테스트: 미작성 — 클래스 문자열만 바꿨고 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 색·면 단언은 렌더 결과 단언이라 쓰지 않는다. 옆 단위 시험에 옛 클래스 단언이 없어(`git grep` 0건) 맞출 시험도 없다. V8 이 `test/` 변경도 막는다<br>테스트 이름: 새 제목 0개라 대조할 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석을 더하거나 고치지 않았다. 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/stacks/nextjs/ui-guidelines.md`.
- batch 가 6개인 까닭: 화면 부품 파일이 20개라 5개 상한을 지키면 task 예시(4개)로 안 맞는다. 책임은 면·선택색(2), 하단 판(3), 안내문(4), 가격(5), 퇴실(6)로 나눴다.
- 테스트 파일을 더하지 않는 까닭: 이 task 는 클래스 문자열만 바꾸고 V8 이 `test/`·`e2e/` 변경과 새 파일을 막는다. 인수 시험 TC-001·009 는 TASK-0d 가 써 두었다.
- 점검한 값(Read 한 파일의 줄 번호)은 착수 시점 `2f2bdaf` 기준이다. 앞 batch 가 줄 수를 바꾸면 클래스 문자열로 찾는다.
