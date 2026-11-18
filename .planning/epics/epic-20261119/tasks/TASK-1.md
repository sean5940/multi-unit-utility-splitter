<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261119-001, UX-epic-20261119-01, UX-epic-20261119-02, UX-epic-20261119-03]
tested-by: [TC-epic-20261119-001, TC-epic-20261119-009]
decided-by: [ADR-0008, UXDR-0008]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 색 역할 변수(라이트·다크)와 면 구성을 DESIGN.md 로 바꾸기(봉인 노랑 주 버튼, 회색 철판 바탕, 검은 판, 흰 종이, 전경색 포커스 링)

## 1. 목적

모든 화면의 색을 `apps/web/app/globals.css` 의 역할 변수 한 곳에서 DESIGN.md(brief 4.9절) 값으로 바꾸고, 화면 코드의 색 클래스와 면 구성을 새 역할에 맞춘다(REQ-epic-20261119-001, AC-epic-20261119-001). 주 버튼만 봉인 노랑이고 선택은 검은 판, 포커스 링은 그 자리의 전경색 2px(바깥 2px 띄움), 링크는 밑줄이다. 둥근 흰 카드를 없애고 호실 목록·가격표를 굵은 윗선 하나와 가로줄의 표로 그린다. 배치(머리줄, 동의 띠 자리, 하단 바 고정 방식, 넓은 화면 단 구성)는 이 task 가 바꾸지 않는다(TASK-2).

- 연결되는 brief 능력: REQ-epic-20261119-001, AC-epic-20261119-001, ADR-0008 2절 「색」, UXDR-0008 2절 「색」·「면」, DESIGN.md Colors·Elevation·Shapes·Components(brief 4.9절), 화면 명세 1절 「색과 면」(context 사본 3절).
- 끝나면: 세 화면과 퇴실 페이지가 라이트·다크 모두 새 색으로 보이고 저장소에 옛 청록·옛 회녹 바탕 값이 없으며 `ui_lint` 의 `raw_color`·`design_color_drift`·`ai_tell_hex` 줄이 0 이다. 문구·동작·이벤트·배치는 7차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/globals.css`(테마 파일, 색 값이 있는 유일한 자리): `:root` 와 `@media (prefers-color-scheme: dark)` 의 `:root` 에 context 사본 2절 변수 표의 값을 넣는다(`--canvas`·`--raised`·`--ink`·`--ink-muted`·`--action`·`--on-action`·`--hairline`·`--divider`·`--error`·`--panel`·`--on-panel`·`--on-panel-muted`·`--panel-raised`·`--selected`·`--on-selected`·`--scrim`·`--dialog-shadow`). shadcn 변수(`--background`·`--foreground`·`--card`·`--popover`·`--primary`·`--primary-foreground`·`--muted-foreground`·`--border`·`--input`·`--ring`·`--destructive`)는 이 변수를 가리킨다. `@theme inline` 에 새 역할의 Tailwind 색 토큰을 더한다(저장소는 Tailwind v4 다). radius 단계를 DESIGN.md Shapes 로 맞춘다(숫자창 4px, 입력 칸·버튼 6px, 대화 창 위쪽 12px, 안내문 종이 4px, 분할 버튼 바깥 6px·안쪽 4px). 그림자는 대화 창 하나(`--dialog-shadow`)만 남기고 `--shadow-overlay` 의 옛 `rgba(22, 32, 28, …)` 값을 지운다. `@media print` 는 라이트 값(raised 바탕, ink 글자)으로 찍는다. 다크 `--canvas` 줄의 옛 주석(#101614 보정)도 지운다.
  - 포커스 링: `outline-none focus-visible:ring-2 focus-visible:ring-action` 꼴을 모두 `outline` 2px·`outline-offset` 2px 의 전경색 링으로 바꾼다(바탕·종이 위 `--ring`=ink, 검은 판 위 on-panel). `globals.css` 의 `:focus-visible` 규칙 하나로 두고 검은 판 위 요소만 색을 바꾸는 꼴이어도 된다. 포커스 받은 요소의 `outlineStyle` 이 `none` 이 아니어야 한다(TC-002·006 이 본다).
  - 화면 부품의 색 클래스와 면(문구·구조·Key·이벤트는 그대로): `components/settlement/settlement-form.tsx`(고지서 묶음의 흰 카드 벗기기, 호실 목록을 윗선 ink 2px·줄 사이 divider 1px 표로, 분할 버튼 고른 칸을 `selected`/`on-selected` 로, 보조 버튼), `components/settlement/unit-row.tsx`(숫자창을 panel 바탕·on-panel 글자, 다크는 hairline 1px 테두리, 오류 2px error), `components/settlement/bottom-bar.tsx` 와 `components/settlement/bottom-dock.tsx`(바 바탕 panel, 「합계」 on-panel-muted, 금액 on-panel, 그림자 없음, 다크는 위쪽 divider 1px 선. 주 버튼 action 바탕·on-action 글자·on-action 1px 테두리, 비활성은 panel-raised 바탕·on-panel-muted 글자), `components/notice/notice-view.tsx`·`components/notice-card.tsx`(안내문 종이 raised·radius 4px·테두리와 그림자 없음, 「PDF 인쇄」 바, 결과 없음 화면의 노란 「입력으로 돌아가기」 에 1px 테두리, 돌아가기 링크 밑줄), `components/pricing/plan-list.tsx`(가격표를 선 표로, 「고른 요금제」 표지를 `selected` 바탕 알약으로)·`components/pricing/prereg-form.tsx`(주 버튼, 비활성은 divider 바탕·ink-muted 글자)·`components/pricing/pricing-back-link.tsx`, `components/subscribe-dialog.tsx`(raised 면, 위쪽 radius 12px, `--dialog-shadow`, 가림막 `--scrim`, 가격 두 줄 선 표, 구독 시작 둘은 노란 주 버튼 44px), `components/history-door.tsx`·`components/midmonth-door.tsx`(흰 보조 버튼, hairline 경계·ink-muted 알약), `components/consent-banner.tsx`(raised 바탕, 글 13px ink-muted, 같은 꼴 보조 버튼 둘. 자리는 그대로 하단), `components/settlement-file-bar.tsx`, `components/site-footer.tsx`, 퇴실 페이지 부품(`components/moveout-*.tsx`, `app/moveout/page.tsx`. 같은 규칙으로 색 클래스만).
  - `apps/web/lib/theme.ts`(새로, 테마 파일): `THEME_COLOR_LIGHT = '#E3E6E8'`, `THEME_COLOR_DARK = '#22282E'`. `viewport.themeColor` 를 달면 이 상수에서 가져온다(달지 않아도 된다).
  - `apps/web/app/og.png/route.ts`: 색 상수 넷(지금 `#F5F7F6`·`#FFFFFF`·`#16201C`·`#0F6B57`)을 DESIGN.md 값(canvas `#E3E6E8`, raised `#FFFFFF`, ink `#1B1F23`, action `#F0BE00`)으로 바꾼다. `.ts` 파일의 색은 `design_color_drift` 가 본다. 그림 크기·글·주소는 그대로다.
  - 옆 단위 시험(`apps/web/components/**/*.test.ts`·`apps/web/lib/*.test.ts`) 가운데 색 클래스를 본 것이 있으면 맞춘다.
- 명시적 제외 (non-goals): 새 부품 `SiteHeader`·`PageShell`·`ActionBar`, `lib/consent-layout.ts` 본문, `<head>` 부트 스크립트, 동의 띠를 머리줄 아래로 옮기기, 하단 바의 흐름/고정 전환, 폭 기준점 600·960 과 단 구성, `--dock-h`·`--container-content`·`max-w-content` 배치 규칙, 이번 에픽 Key 달기(모두 TASK-2). `lib/ux-keys.ts`(TASK-0a). 문구·계산·저장·이벤트(`lib/split.ts`·`storage.ts`·`notice.ts`·`analytics.ts`·`preregister.ts`). 인수 시험·시험 설정(QA), CI 정의(인프라), 패키지 추가. DESIGN.md 에 없는 색 값 지어 넣기.
- 건드리면 회귀 나는 것: 1~7차 인수 시험(문구·Key·`aria-*`·이벤트·포커스 복귀·인쇄 쪽 나눔 `breakAfter`), TC-007·008(baseline green), 오류를 색만으로 알리지 않는 규칙(2px 테두리와 문장), 「고른 요금제」 의 `aria-current`, 누를 수 있는 잠긴 입구가 비활성처럼 보이지 않는 것, 인쇄 때 숨기는 요소.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0008 2절 「색」·6절 `globals.css`·`lib/theme.ts`, DESIGN.md(brief 4.9절. Source 에 있는 값의 정본이다), UXDR-0008.

## 4. 검증 기준

- [ ] V1 (integration, Playwright, must AC-epic-20261119-001 앞 절반): 검증의 tc_runners Playwright 실행에서 TC-epic-20261119-001 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-color.spec.ts"`.
- [ ] V2 (integration, vitest, must AC-epic-20261119-001 뒤 절반): 같은 검증의 vitest 인수 시험 실행에서 TC-epic-20261119-009 가 green 이다(`raw_color`·`design_color_drift`·`ai_tell_hex` 줄 0, DESIGN.md 를 찾지 못했다는 알림 없음). 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/epic-20261119-ui-lint.test.ts"`.
- [ ] V3 (static·unit): `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 가 종료 코드 0 이다.
- [ ] V4 (static, 옛 색과 노랑의 쓰임): `git grep -n -i -E "0f6b57|4fc1a2|f5f7f6|101a16|16201c|0b1f19" -- apps/web/app apps/web/components apps/web/lib` 의 결과가 없다(옛 청록·옛 바탕·옛 전경 값이 없다). `git grep -n -E "ring-action|text-action|border-action|outline-action|decoration-action" -- apps/web/app apps/web/components` 의 결과가 없다(노랑을 링·글자·선에 쓰지 않는다). 화면 코드의 색 리터럴은 V7 의 `ui_lint` `raw_color` 가 본다.
- [ ] V5 (static, 변수 값): `apps/web/app/globals.css` 의 `:root`·다크 `:root` 변수 값이 context 사본 2절 표와 글자 그대로 같고(대소문자만 달라도 된다), `--scrim`·`--dialog-shadow` 가 DESIGN.md 글자 그대로이며, `@media print` 블록의 색 값이 라이트 열 값뿐이다. `apps/web/lib/theme.ts` 의 두 상수가 `#E3E6E8`·`#22282E` 다.
- [ ] V6 (회귀): `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert 'TC-epic-20261119-00[2-6]'"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude test/acceptance/epic-20261119-consent-layout.test.ts"` 에서 실패가 0 이다(1~7차 인수 시험과 TC-epic-20261119-001·007·008·009. TC-002~006·010 은 TASK-2 몫이라 뺐다).
- [ ] V7 (UI 품질·운영 빌드·게이트): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이고, `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이며 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다.
- [ ] V8 (범위): `git diff --name-only epic/epic-20261119...HEAD` 에 `apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/consent-layout.ts`·`apps/web/lib/analytics.ts`·`apps/web/lib/split.ts`·`apps/web/lib/storage.ts`·`apps/web/app/layout.tsx`·`apps/web/package.json` 이 없고 새 파일이 `apps/web/lib/theme.ts` 뿐이다(`components/site-header.tsx`·`page-shell.tsx`·`action-bar.tsx` 가 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/stacks/nextjs/ui-guidelines.md`
- 원문 사본: `../context/TASK-1.md`(ADR-0008 2절 「색」 과 Risks, 변수 값 표, 화면 명세 1절 「색과 면」 셋, 지금 코드의 자리). TC-001·009 원문은 `../context/TASK-0d.md` 2절, ADR-0008 6절 전문은 `../context/TASK-0a.md` 2절, DESIGN.md 전문은 `../brief.md` 4.9절이다.
- DESIGN.md 에 없는 색이 필요해지면 값을 지어 넣지 않고 멈춘다(`BLOCK_REASON=spec_gap`, ADR-0008 2절). `ui_lint` 가 `globals.css` 의 그림자·가림막 `rgba(...)` 줄을 `design_color_drift` 로 잡으면 값을 바꾸거나 표기를 바꿔 피하지 않고 상류 결함으로 알린다(ADR-0008 3절 Risks 첫 줄).
- TC-002(대비·포커스 링)는 머리줄 서비스 이름 `01.site_name` 에 포커스를 주는 단계가 있어 TASK-2 의 `tested-by` 다. 이 task 는 DESIGN.md 「잰 대비」 표의 쌍이 화면에서 지켜지게 색을 놓는다(글자 4.5:1, 입력 칸 경계·포커스 링 3:1). TASK-2 가 그 TC 를 돌려 어긋난 쌍이 나오면 TASK-2 가 고친다.
- 구현 task 가 둘이고 이 task 가 앞이다(INDEX N절 「구현 task 를 둘로 나눈 까닭」). 두 task 가 같은 부품 파일을 고쳐 나란히 돌 수 없다.
- 남은 위험: 노란 바탕이 주 버튼에만 쓰였는지(`bg-action` 의 자리)는 grep 으로 가를 수 없어 V 에 두지 않았다. S5 화면 검토가 본다. 형제 서비스와 눈으로 갈리는지도 S5 가 본다(spec N절).
