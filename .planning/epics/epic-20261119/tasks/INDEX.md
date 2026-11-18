<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119 — Task Index

## 1. 개요

호실 공과금 정산기 화면 다시 디자인(기능 불변, lite 경로)을 구현한다. 승인된 spec 의 REQ-epic-20261119-001~004·AC-epic-20261119-001~008, 화면 UX-epic-20261119-01·02·03, ADR-0008(색은 `globals.css` 역할 변수 한 곳, 공통 틀 `PageShell`, 첫 페인트 전 `data-consent` 와 CSS 로 가르는 하단 바 고정, CI 체크 CIC-0029~0032)과 UXDR-0008(봉인 노랑 주 버튼, 회색 철판·검은 판·흰 종이, 폭 960 이상 두 단, 머리줄 아래 동의 띠), 테스트 계획 TC-epic-20261119-001~010 을 task 다섯과 머지 게이트 하나로 나눴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_
- 진입 웨이브: TASK-0a(`lib/consent-layout.ts` 스텁과 이번 에픽 Key 13개, 엔지니어), TASK-0c(CI job 을 CIC-0029~0032 로 바꾸기, 인프라), TASK-0d(이번 에픽 인수 시험 10개, QA). lite 라 TASK-0b 가 없다.
- 구현: TASK-1(색 변수와 면 구성), TASK-2(공통 틀·동의 띠와 하단 바·넓은 화면 구성). TASK-2 가 TASK-1 에 기댄다.

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0008 6절 `lib/consent-layout.ts` 시그니처 스텁과 이번 에픽 UX Key 상수 13개 더하기 | todo | _N/A_ | 5 |
| [TASK-0c](./TASK-0c.md) | CI job 정의를 ADR-0008 7절 CIC-0029~0032 로 바꾸기 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 이번 에픽 인수 시험 TC-epic-20261119-001~010 작성 | todo | TASK-0a | 9 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 색 역할 변수(라이트·다크)와 면 구성을 DESIGN.md 로 바꾸기(봉인 노랑 주 버튼, 회색 철판 바탕, 검은 판, 흰 종이, 전경색 포커스 링) | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 공통 틀 `PageShell`(머리줄·동의 띠·본문·하단 바), 첫 페인트 전 `data-consent` 로 가르는 하단 바 고정, 폭 600·960 의 넓은 화면 구성(UX-epic-20261119-01·02·03) | todo | TASK-0m, TASK-1 | 10 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

### TC 배정

| TC | 작성(authors) | green 으로 만드는 task(tested-by) | 층 |
|---|---|---|---|
| TC-001(색, AC-001) | TASK-0d | TASK-1 | integration(Playwright) |
| TC-009(`ui_lint` 0 줄, AC-001) | TASK-0d | TASK-1 | integration(vitest) |
| TC-002(대비·포커스 링, AC-002) | TASK-0d | TASK-2 | integration(Playwright) |
| TC-003·004(폭 1280, AC-003·004) | TASK-0d | TASK-2 | integration(Playwright) |
| TC-005·006(폭 375 고정 요소, AC-005·006) | TASK-0d | TASK-2 | integration(Playwright) |
| TC-010(배치 속성 함수, AC-005·006) | TASK-0d | TASK-2 | integration(vitest) |
| TC-007·008(기능·이벤트 불변, AC-007·008, `baseline: green`) | TASK-0d | TASK-2 | integration(Playwright) |

- must AC 덮기: AC-001 은 TASK-1 의 V1(TC-001)·V2(TC-009), AC-002 는 TASK-2 의 V4(TC-002), AC-003·004 는 TASK-2 의 V2(TC-003·004), AC-005·006 은 TASK-2 의 V3(TC-005·006)·V1(TC-010), AC-007·008 은 TASK-2 의 V5(TC-007·008)다.
- REQ·UX 덮기: REQ-001 은 TASK-1, REQ-002·003·004 는 TASK-2 의 `implements` 다. UX-epic-20261119-01·02·03 은 두 task 모두의 `implements` 다(색은 TASK-1, 배치는 TASK-2).
- 이벤트 TC(observes): TC-008(EVT-01·02·03)은 TASK-2 V5 이고 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- `baseline: green`: 승인된 테스트 계획이 TC-007·008 에만 달았다. 그 둘은 진입 웨이브에서 green 이고 TASK-1·TASK-2 내내 green 이어야 한다(TASK-1 V6, TASK-2 V5·V7). 나머지 여덟은 진입 웨이브에서 red 다.
- TC-002 를 테스트 계획 N절의 짝(색 테마)과 달리 TASK-2 에 둔 까닭: (다) 포커스 링 단계가 머리줄 서비스 이름 `01.site_name` 에 포커스를 준다. 그 요소는 `SiteHeader` 를 들이는 TASK-2 가 만든다. TASK-1 만으로는 green 이 될 수 없어 `tested-by` 를 TASK-2 로 옮겼고 색을 놓는 TASK-1 이 TASK-2 의 `deps` 에 있다(plan-qa-07). TC-006 의 포커스 링(`outlineStyle` 이 `none` 이 아님)도 TASK-1 이 바꾸는 전경색 링에 기댄다.
- 웹 venture 기본 셋(SEO 파일·지표 이벤트와 동의 띠·바닥 법적 링크)은 1차 에픽이 만들었고 spec 5절은 검색 노출을 바꾸지 않는다. lite 묶음 상한 때문에 따로 세우지 않는다. `seo_static`·`ui_lint` 0건과 운영 빌드(release.json `build.command`)·게이트는 마지막 구현 task TASK-2 의 V8·V9 가 본다(plan-infra-08). 바닥 링크가 이미 있어 0건을 그 task 범위 안에서 채울 수 있다. TASK-1 도 V7 에서 `ui_lint` 0건과 운영 빌드를 본다.

### 구현 task 를 둘로 나눈 까닭

- lite 경로 규칙(구현 task 1~2개, 게이트를 뺀 묶음 다섯까지)을 따랐다. 진입 웨이브 셋에 구현 둘로 다섯이다.
- 둘은 나란히 서지 못한다. 색 클래스(TASK-1)와 배치(TASK-2)가 같은 부품 파일(`settlement-form.tsx`·`unit-row.tsx`·`notice-view.tsx`·`consent-banner.tsx`·`globals.css` 등)을 고쳐 영향 경로가 겹치고, TC-002·006 이 두 task 의 결과를 함께 요구한다. 그래서 처리 절차 4의 「TASK-0m 다음 줄에 task 가 둘 이상」 대신 사슬 둘(TASK-0m → TASK-1 → TASK-2)로 두었다(7차 INDEX 와 같은 판단).
- 하나로 합치지 않은 까닭: 네 페이지와 스무 개 남짓한 부품의 색 클래스를 바꾸는 일과 틀·고정 방식·넓은 화면을 바꾸는 일을 한 PR 에 담으면 한 세션에 끝나기 어렵다. 색 task 는 TC-001·009 로 혼자 닫힌다.
- 진입 웨이브는 TASK-0a·0c 가 나란히 돌고 TASK-0d 가 TASK-0a 뒤에 돈다.

### 드레인 설정

- 작업 디렉토리 루트에 `ultra.config.json` 이 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 처리 절차 3 대로 이 세션은 고치지 않았다. 이 세션의 파일 도구는 작업 디렉토리 밖을 열지 못해 내용도 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없었다.
- ADR-0008 7절·N절은 그 `gates` 가 네 줄(`npm --prefix apps/web ci && npm --prefix apps/web run build`, `cd apps/web && npx eslint .`, `cd apps/web && npx tsc --noEmit`, 인수 시험을 경로로 뺀 vitest 명령)이고 `tc_runners`(`wrap`·`prepare`)와 `allowlist` 가 1~7차 그대로라고 적었다. 이 계획의 V 명령 꼴(`npx firebase-tools emulators:exec`, `npx playwright test`, `npx vitest run`, `npx eslint`, `npx tsc`, `npm ci`, `npm run build`, `npm --prefix`, `git grep`, `git diff`, `git status`, `seo_static.py`, `ui_lint.py`, `gate_verify.sh`)은 7차 계획과 같은 접두다. 단계 루프 게이트 `ultra_config_check` 가 WARNING 을 내면 사람이 Source 루트 정본에 더한다.
- TASK-0c V2 가 CI 필수 job 명령과 그 `gates` 를 글자 그대로 대조한다(plan-infra-05).

### 열린 점

- ADR-0008 6절 이름·자리와 지금 코드의 차이: 서비스 이름 상수는 `lib/site.ts` 에 `SITE_NAME` 으로 이미 있다(TASK-0a 가 `SERVICE_NAME` 을 같은 값으로 더한다). 가격 화면의 h1 과 틀은 `components/pricing-view.tsx` 가 아니라 `app/pricing/page.tsx` 에 있다. 안내문 화면 부품은 `components/notice/notice-view.tsx` 다. 하단 틀은 `components/settlement/bottom-dock.tsx` 의 `BottomDock` 이다. TASK-2 가 지금 코드에 맞춘다(TASK-2 context 5절). 인수 시험은 이 부품들을 import 하지 않아 영향이 없다.
- 지금 화면과 화면 명세·TC 의 차이 둘을 TASK-2 범위에 넣었다. 저장소를 비운 첫 화면에는 하단 바를 그리지 않는다(`showBar`). TC-005 와 화면 명세 `empty` 는 바가 본문 끝 흐름 안에 있다고 본다. `/notice` 결과 없음 화면에는 h1 이 없다. TC-005 는 `02.screen_title` 이 보인다고 본다.
- ADR-0008 N절 「CI job 교체」 는 「단계는 그대로」 라고 적었지만 7절 CIC-0031 명령은 한 줄이고 지금 빌드 job 은 설치·개발 빌드·배포 빌드 세 단계다. TASK-0c 는 7절(로컬 게이트 네 줄과 같은 명령)을 따라 한 줄로 둔다. `ultra.config.json` 의 `gates` 에 개발 빌드 줄(`cd apps/web && npm run build`)이 남아 있으면 TASK-0c V2 가 어긋난 줄로 PR 에 적는다.
- `app/og.png/route.ts` 의 색 상수 넷은 옛 값이다. `ui_lint` 의 `design_color_drift` 가 `.ts` 파일도 보므로 TASK-1 이 DESIGN.md 값으로 바꾼다. 공유 그림의 색이 바뀐다(주소·크기·글은 그대로). spec 5절이 그대로 두라고 한 것은 색인 방침·사이트맵·제목·설명 문구다.
- `ui_lint` 는 `apps/web/e2e/` 의 `.ts` 도 훑는다. 인수 시험이 옛 바탕 색을 `rgb(…)` 글자로 적으면 TC-009 가 영영 red 라 TASK-0d 에 숫자 배열로 적는 규칙과 V8 을 두었다.
- 테스트 계획 N절 확인 요청 「TC-002 의 오류 상태를 일으키는 방법」: 2차 시험에서 찾아 TASK-0d context 6절에 적었다(눈금을 작게 넣고 칸 떠나기, `denyClipboardWrite`, `abc@` 제출).
- 테스트 계획 N절 확인 요청 「깨지는 앞 증분 시험을 고칠 task」: 계획 세션이 `apps/web/e2e/acceptance/`·`apps/web/test/acceptance/` 에서 위치·색·스크린샷·Tab 횟수·빈 화면 하단 바 없음을 단언하는 곳을 찾지 못했다(TASK-0d context 6절). QA 소유 시험이라 혹시 있으면 TASK-0d 가 지금 화면과 새 화면 둘 다에서 통과하는 꼴로 고친다(TASK-0d 2절 「회귀 고치기」). 엔지니어 소유인 앱 옆 단위 시험은 TASK-1·TASK-2 가 자기 PR 에서 맞춘다. 구현 뒤에야 깨지는 QA 시험이 나오면 TASK-2 가 멈추고 알린다(TASK-2 N절).
- 테스트 계획 N절 확인 요청: Product `pipeline.yaml` 의 `trace.test_roots` 가 인수 시험 루트 `apps/web/test/acceptance/`·`apps/web/e2e/` 를 잡는지 사람이 확인한다(1~7차 INDEX 와 같은 요청). 엔지니어 세션은 Product 를 쓰지 못한다.
- release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이다. 이 에픽의 결정 기록은 ADR-0008 이다. S6 전에 Product 쪽에서 맞춘다.
- 소유 경로에 맞춘 lite 변형(1~7차와 같다): lite 규칙은 TASK-0a 가 인수 시험도 쓰게 하지만 인수 시험 경로가 `owns.qa.source` 에 들어 엔지니어 task 가 쓰면 `task_path_foreign` 이다. 그래서 QA task TASK-0d 가 자동 TC 열을 `authors` 로 가진다. lite 게이트가 「TASK-0a 가 자동 TC 를 모두 authors 로 가진다」 를 기계로 보면 이 변형과 부딪친다.
- TASK-0c 는 plan-infra-01 의 존재 조건(CI 가 없을 때)과 달리 CI 가 있는데도 둔다. ADR-0008 이 job 정의를 바꾸라고 정했고 CI 정의가 인프라 소유라서다.
- TC-009 는 이 장비의 `python3`, `~/.ai-config/scripts/sdlc/ui_lint.py`, `~/Product/multi-unit-utility-splitter/DESIGN.md` 가 있어야 돈다(테스트 계획 4절). 에픽 worktree 에서도 `ui_lint` 가 메인 저장소 이름으로 Product 기준 디렉토리를 찾는다.
