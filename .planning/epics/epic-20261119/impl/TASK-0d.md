<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261119
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 이번 에픽 인수 시험 TC-epic-20261119-001~010 작성

## 판정 요약

- 만드는 것: 인수 시험 새 파일 일곱(vitest 둘, Playwright 다섯)과 `apps/web/e2e/support/app.ts` 도우미 추가. 앱 코드는 한 줄도 건드리지 않는다. TC-001~006·009·010 은 assertion 으로 red, TC-007·008 만 green 으로 끝낸다. 파일 일곱이 TC 열을 나눠 갖는다(009·010 / 007·008 / 001 / 002 / 003·004 / 005·006).
- 지금 판정할 것: TC-002 (가) 「보이는 글자」 판정을 테스트 계획 원문의 `offsetParent` 대신 경계 상자(`getClientRects`) 기준으로 쓴다(원문: `.planning/epics/epic-20261119/context/TASK-0d.md` 2절 TC-002 전제·동작·관측). 이유는 1절 A3 에 있다. 원문대로 쓰면 하단 바가 고정된 뒤(`position: fixed` 는 `offsetParent` 가 `null`) 주 버튼 글자가 표집에서 빠져 구현이 끝나도 TC-002 가 red 로 남는다. 계획 문장을 고치는 일은 이 task 범위 밖이라 아래 미결 사안에 올린다.
- 남은 위험: TC-002 거짓 red(서체 대체·반투명 바탕·보조 글자 판별 근사), `:focus-visible` 이 `focus()` 호출로 안 켜지는 경우, 1~7차 시험이 새 배치에서 깨지는지는 이 task 시점에 실측할 길이 없다(TASK-2 뒤에야 보인다). V4 의 green 은 옛 배치에서 실제로 도는지 메인 워커 실행으로만 닫힌다. `verify_gate_mapping.py` 는 이 세션에서 Bash 가 거부되어 돌리지 못했다(`skipped`). 게이트 칸 값(unit·static·integration)과 V1~V9 배정 누락 없음은 손으로 확인했으니 메인이 한 번 돌려 `GATE_MAPPING=green` 을 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-002 (가) 보임 판정을 `offsetParent` 에서 경계 상자 기준으로 바꾼 것을 테스트 계획 문장에 되돌려 적는 일 | 사람(PR 검토) 또는 S5 화면 검토 | 승인하면 계획 TC-002 문장을 「경계 상자가 있고 넓이가 0 보다 큰」 으로 고친다. 거절하면 `fixed` 바 안 주 버튼 글자를 집합에 넣을 다른 판정을 정한다 |
| 새 배치에서 깨지는 1~7차 시험(옛 배치 단언)을 누가 고치나 | TASK-1·TASK-2 구현 뒤 CIC-0032 결과 | 이 task 는 1~7차 파일을 수정하지 않는다(정적 점검 결과 대상 0, 2절). TASK-2 뒤 V6 가 red 로 나오면 QA task 를 새로 연다 |

## 1. 가정·전제

- A1: 쓰기 범위는 `apps/web/test/acceptance/**`·`apps/web/e2e/**`·이 문서뿐이다. 구현 코드(`components/**`·`app/**`)는 읽지 않는다. 읽는 것은 task·context·brief, `lib/ux-keys.ts`(Key 상수 이름), `lib/consent-layout.ts`(스텁 시그니처), 기존 시험·도우미, 두 설정 파일, `package.json` 이다.
- A2: 테스트 이름 앞머리는 `TC-epic-20261119-NNN`, TC 하나에 `test()` 하나다. 두 테마를 도는 TC-001·002 도 테스트 하나 안에서 `for (const scheme of ["light", "dark"] as const)` 로 돈다. 파일마다 앞 증분 관례대로 `test.describe.configure({ mode: "default" })` 를 둔다(serial 은 앞이 지면 뒤를 건너뛰어 TC 별 판정이 안 나온다).
- A3: TC-002 (가) 의 「보이는」 은 `el.getClientRects().length > 0 && width > 0 && height > 0 && visibility !== "hidden"` 로 판정한다. 근거: `position: fixed` 요소는 `offsetParent` 가 `null` 이라 계획 문장대로면 TASK-2 뒤 고정된 하단 바 안 주 버튼 글자(`i2.01.notice_open`·`i2.02.notice_print`)가 집합에서 빠지고 「주 버튼 글자가 하나 이상 든다」 확인이 영영 red 다. 뜻(화면에 그려진 글자)은 같다.
- A4: 「놓인 면」 은 요소 자신부터 `html` 까지 `getComputedStyle().backgroundColor` 문자열을 모아(`chain`) 노드 쪽 순수 함수 `surfaceFromChain` 이 고른다. 알파가 1 인 첫 값, 없으면 `body` 값, `body` 도 투명하면 `html` 값이다. 입력 칸 「바깥 면」 과 포커스 링의 「바깥 면」 은 `chain` 에서 자기 자신을 뺀 부모 쪽부터 센다.
- A5: TC-002 (가) 의 「본문 글자·보조 글자가 하나 이상씩」 은 계획이 판별식을 정하지 않았다. 색 값을 시험에 적을 수 없으므로(`ui_lint`) 이렇게 가정한다. 표집에서 주 버튼 글자 셋·오류 문장 셋 Key 요소와 비활성 컨트롤을 뺀 글자 요소의 `color` 값이 서로 다른 것이 둘 이상이면 본문과 보조 글자가 다 든 것으로 본다(DESIGN 은 ink 와 ink-muted 두 전경을 모든 화면에 쓴다). 주 버튼·오류 문장은 Key 로 직접 찾아 표집에 든 요소 안에 있는지로 본다.
- A6: 포커스 링(TC-002 (다))은 `locator.focus()` 앞에 `page.keyboard.press("Tab")` 한 번으로 키보드 방식 포커스로 바꾼 뒤 잰다. 앞선 마우스 클릭 뒤 스크립트 `focus()` 는 버튼·링크에서 `:focus-visible` 을 안 켜는 경우가 있어 링이 없는 것으로 거짓 red 가 날 수 있다. 입력 칸은 늘 켜진다.
- A7: TC-004 가격 화면 「내용 요소」 는 `03.content` 안에서 `data-ux-key` 가 2차 가격 화면 접두(`ux.multi_unit_utility_splitter_i2.03.`)로 시작하고 경계 상자 넓이가 0 보다 큰 요소 전부다. 접두는 `uxKeys.multiUnitUtilitySplitterI203PlanMonthly` 값에서 마지막 점 앞까지 잘라 얻는다(글자로 적지 않는다). 가격 줄만 고르면 줄 안 가격 글이 오른쪽 정렬일 때 왼쪽 끝이 줄 시작과 달라 거짓 red 가 날 수 있어 돌아가기 링크까지 든 위 집합을 택했다.
- A8: TC-004 의 「안내문 본문 글 덩어리」 는 각 `i2.02.notice_card` 안에서 `button`·`a`·`textarea` 의 자손이 아니면서 글자 노드를 직접 가진 요소다. 줄 나눔은 글자 하나마다 `Range` 를 만들어 `getClientRects()` 의 `top`(±2px)이 같으면 한 줄로 묶고 공백 글자(너비 0)는 세지 않는다.
- A9: `browser.newContext(options)` 는 Playwright 가 설정 `use` 값(baseURL·권한)을 이어받는다(기존 5·6·7차 시험이 같은 방식으로 상대 주소를 쓴다). 뷰포트·`colorScheme` 만 시험마다 덮어쓴다. TC-008 만 클립보드 권한을 명시한다.
- A10: 이 task 는 앱 판정 로직을 새로 쓰거나 고치지 않는다(시험·시험 도우미만). 결함 종류 다섯 중 하나를 새로 쓰는 batch 가 없어 「3. Commit 로드맵」 검증 칸에 앱 옆 단위 시험 파일이 없다. 도우미는 값을 재서 돌려줄 뿐 단언하지 않는다(task 2절).
- A11: 색은 시험 파일과 도우미 어디에도 `rgb(`·`rgba(`·`hsl(`·`#RRGGBB` 글자로 적지 않는다(주석 포함, 안전하게 0). 기대 색은 `[240, 190, 0]` 같은 채널 배열이고 화면에서 읽은 글자는 숫자만 뽑아(`/[\d.]+/g`) 푼다. `ui_lint` 는 `e2e/` 의 모든 줄을 다른 규칙(`ascii_ellipsis`·`caps_label`·`arrow_suffix`·`vague_cta`)으로도 보므로 문자열 리터럴에 마침표 셋(`"..."`)과 영문 대문자뿐인 낱말(`"DOM"` 같은)을 두지 않고 V8 이 e2e 경로 줄 0 을 요구한다. 객체 펼침(`...x`)은 리터럴 밖이라 괜찮다. 같은 줄 끝 주석도 줄이 `//` 로 시작하지 않으면 검사 대상이라 코드 줄 뒤에 색 이야기를 쓰지 않는다.
- A12: 컨테이너 대안 검토는 해당 없다(화면·뷰를 새로 띄우는 task 가 아니라 시험 작성 task).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/e2e/support/app.ts` | 수정 | 이번 에픽 Key 묶음 `K8`, 뷰포트 상수, 거절 컨텍스트·색·표집·치수·고정 요소 도우미를 끝에 더한다. 기존 export 는 바꾸지 않는다(import 하는 시험 21개) | read |
| `apps/web/test/acceptance/epic-20261119-ui-lint.test.ts` | 신규 | TC-009. node 환경, 자식 프로세스로 `ui_lint.py` 실행 | read |
| `apps/web/test/acceptance/epic-20261119-consent-layout.test.ts` | 신규 | TC-010. 파일 머리 `// @vitest-environment jsdom`, `lib/consent-layout.ts` 스텁 import | read |
| `apps/web/e2e/acceptance/epic-20261119-color.spec.ts` | 신규 | TC-001 주 버튼 바탕과 `body` 바탕 | read |
| `apps/web/e2e/acceptance/epic-20261119-contrast.spec.ts` | 신규 | TC-002 글자 대비·입력 칸 경계·포커스 링 | read |
| `apps/web/e2e/acceptance/epic-20261119-wide.spec.ts` | 신규 | TC-003·004 폭 1280 배치 | read |
| `apps/web/e2e/acceptance/epic-20261119-fixed.spec.ts` | 신규 | TC-005·006 폭 375 고정 요소·포커스·재방문 | read |
| `apps/web/e2e/acceptance/epic-20261119-unchanged.spec.ts` | 신규 | TC-007·008 기능·이벤트 불변(baseline green) | read |

읽기만 하는 것(수정 없음, 실재 확인함): `apps/web/lib/ux-keys.ts`(Key 13개 이름 `epic2026111901…`~`epic2026111903…` 확인), `apps/web/lib/consent-layout.ts`, `apps/web/test/acceptance/support/i2-base.ts`(`BASE_EXPECTED`·`BASE_INPUT`·`REFERENCE_NOTE_TEXT`·`attempt`), `apps/web/test/acceptance/support/i5-base.ts`(`CONSENT_KEY`), `apps/web/playwright.config.ts`, `apps/web/vitest.config.ts`, `apps/web/package.json`, `apps/web/tsconfig.json`(`**/*.ts` 포함이라 시험도 `tsc` 대상), `apps/web/eslint.config.mjs`.

**손대지 말 것**: 앱 코드(`apps/web/lib`·`app`·`components`)와 스텁, `package.json`, `vitest.config.ts`·`playwright.config.ts`, `apps/web/lib/*.test.ts`·`components/**/*.test.ts`, CI 정의. `app.ts` 의 기존 export(`K`·`K3`~`K7` 와 기존 도우미) 이름·동작, 1~7차 인수 시험 파일 전부(`e2e/acceptance/i*.spec.ts`·`notice`·`pricing`·`settlement*.spec.ts`, `test/acceptance/*.test.ts`)와 1~7차 기본 뷰포트 390×844. 정적 점검(`position`·`getComputedStyle`·`toHaveCSS`·스크린샷·`toBeInViewport`·Tab 횟수) 결과 옛 배치를 단언하는 곳이 없어 고칠 파일이 0 이다(`getBoundingClientRect` 는 `i6-history-door.spec.ts` 47행의 문서 기준 위치와 `i7-midmonth-door.spec.ts` 59·60행 순서 비교뿐이라 새 배치에서도 통과해야 한다).

## 3. Commit 로드맵

한 batch 는 파일 둘이고 코드 200줄 안팎이다. 도우미는 그것을 처음 쓰는 시험과 같은 batch 에 둔다(소비자 없는 export 를 따로 커밋하지 않는다). 모든 batch 는 끝에 `gate_verify.sh` 가 green 이다(시험 파일도 `tsc`·`eslint` 대상).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | vitest 인수 시험 둘(TC-009·010) | `apps/web/test/acceptance/epic-20261119-ui-lint.test.ts`, `apps/web/test/acceptance/epic-20261119-consent-layout.test.ts` | 래퍼 green. `npx vitest run test/acceptance/epic-20261119` 가 두 테스트를 실행해 assertion 실패로 red(컴파일·import 오류 0) |
| 2 | 공통 준비 도우미와 불변 시험(TC-007·008) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/epic-20261119-unchanged.spec.ts` | 래퍼 green. `npx playwright test e2e/acceptance/epic-20261119-unchanged.spec.ts` 두 테스트 green(에뮬레이터 감싸기) |
| 3 | 색 도우미와 색 시험(TC-001) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/epic-20261119-color.spec.ts` | 래퍼 green. `epic-20261119-color.spec.ts` red(assertion) |
| 4 | 글자 표집·포커스 링 도우미와 대비 시험(TC-002) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/epic-20261119-contrast.spec.ts` | 래퍼 green. `epic-20261119-contrast.spec.ts` red(assertion) |
| 5 | 치수·순서·줄 길이 도우미와 폭 1280 시험(TC-003·004) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/epic-20261119-wide.spec.ts` | 래퍼 green. `epic-20261119-wide.spec.ts` 두 테스트 red(assertion) |
| 6 | 고정 요소·포커스 순회 도우미와 폭 375 시험(TC-005·006) | `apps/web/e2e/support/app.ts`, `apps/web/e2e/acceptance/epic-20261119-fixed.spec.ts` | 래퍼 green. `epic-20261119-fixed.spec.ts` 두 테스트 red(assertion) |

batch 마다 `app.ts` 끝에 더하는 도우미(이름·시그니처 확정. 모두 `export`, 값만 재서 돌려주고 단언하지 않는다):

- Batch 2: `K8`(13개: `siteName`·`screenTitle01`·`content01`·`unitTitle`·`consentBand`·`consentText`·`actionBar01`·`barTotalLabel`·`screenTitle02`·`content02`·`actionBar02`·`screenTitle03`·`content03`, 값은 `uxKeys.epic2026111901SiteName` … `uxKeys.epic2026111903Content`), `VIEWPORT_PHONE`(375×667)·`VIEWPORT_WIDE`(1280×800), `PRICING_BACK_KEY`(`uxKeys.multiUnitUtilitySplitterI203PricingBack`, 기존 `K` 에 없다), `newScreenContext(browser, { viewport, colorScheme?, permissions? })` → `{ context, page }`(이동 없음, 시험이 `denyClipboardWrite(context)` 를 먼저 걸 수 있게), `rejectConsent(page)`(`/` 열고 `clickVisible(byKey(page, K.consentReject))`), `openRejected(browser, options)`(앞 둘 합침), `eventNames(tracker)`(`event` 항목의 이름 배열).
- Batch 3: `type Rgb = [number, number, number]`, `parseColor(text)`(숫자만 뽑아 `{ channels, alpha }`, 못 읽으면 채널 NaN 이라 뒤 단언이 예외가 아니라 실패로 진다), `hueAndSaturation(rgb)`(HSL 색상각 0~360·채도 0~1), `isOutsideOldTeal(rgb)`(채도 0.10 미만이거나 색상각 116 미만·215 초과), `maxChannelDiff(a, b)`, `relativeLuminance(rgb)`·`contrastRatio(a, b)`(WCAG 2), `surfaceFromChain(chain)`, `readStyle(locator, props)`(계산된 스타일 문자열 묶음), `surfaceColorOf(locator, { outer? })`(요소에서 `chain` 을 모아 `surfaceFromChain`).
- Batch 4: `sampleVisibleText(page)`(`body` 안 보이는 글자 요소 전부의 `{ key, tag, text, color, fontSize, chain }`, 비활성 `:disabled`·`aria-disabled="true"` 와 그 자손 제외), `focusRingOf(page, locator)`(Tab 한 번 뒤 `focus()`, `{ style, width, offset, color, chain }`).
- Batch 5: `type Box = { left; right; top; bottom; width; height }`, `boxesOf(locator)`, `spanOf(boxes)`(`right` 최댓값 − `left` 최솟값), `documentOrderHolds(page, locators)`(`compareDocumentPosition` 으로 앞에서 뒤 순), `pageFitsWidth(page)`(`scrollWidth <= innerWidth`), `longestLineLengths(locator)`(일치한 요소마다 가장 긴 줄의 글자 수).
- Batch 6: `fixedElements(page)`(`position` 이 `fixed`·`sticky` 이고 높이 > 0 인 요소의 `{ key, tag, position, box }`), `boxesIntersect(a, b)`(교집합 넓이 > 0), `controlsOverlappingFixed(page)`(뷰포트에 걸친 `button`·`input`·`select`·`textarea`·`a` 가운데 고정 요소의 자손이 아닌 것이 고정 요소와 겹치면 그 설명 문자열), `focusSnapshot(page, bandKey)`(지금 포커스의 `{ path, key, tag, isBody, outlineStyle, outlineWidth, box, inBand }`와 같은 순간의 고정 요소 상자들).

## 4. 검증 매핑

verification_commands 래퍼(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`)가 단위 vitest·tsc·eslint·build 를 한 번에 돌려 V1 을 받는다. V2~V7 의 에뮬레이터·Playwright 명령은 메인 워커가 task 파일 문구 그대로 따로 돌린다(batch 마다 위 검증 칸의 개별 시험은 그 전에 돌려 보는 중간 확인이다). V8·V9 는 단일 명령이라 메인 워커가 돌린다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6 | unit | 래퍼 안 `npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**'` 로 기존 단위 시험이 그대로 통과(새 시험 파일은 제외 경로 안이라 안 돈다) | 단위 게이트 보존: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V1 | 1~6 | static | 래퍼 안 `npx tsc --noEmit`(새 시험·도우미 타입 검사), `npx eslint .`(미사용 변수·`@typescript-eslint` 규칙) | 단위 게이트 보존: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 와 `cd apps/web && npx tsc --noEmit` 와 `cd apps/web && npx eslint .` 가 종료 코드 0 이다. |
| V2 | 1 | integration | `npm run build` 뒤 에뮬레이터 감싸기 안에서 `npx vitest run test/acceptance` 리포트 `test-results/acceptance-vitest.json`. TC-009 는 `ui_lint` 출력에 옛 색 줄이 있어 expect 실패, TC-010 은 스텁 반환값(`'pending'`·빈 부트 스크립트)으로 expect 실패 | red-first, vitest 층, integration: `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/acceptance-vitest.json"` 를 돌리면 TC-epic-20261119-009·010 테스트가 실행되어 assertion 실패로 red 다. 컴파일 오류·import 실패·잡히지 않은 예외로 지는 테스트가 0 이다. 1~7차 vitest 인수 시험은 green 이다. |
| V3 | 3~6 | integration | color·contrast·wide·fixed 네 파일의 TC-001~006 여섯 테스트가 새 Key 요소 부재(`toHaveCount(1)` 실패)·옛 색·`outlineStyle: none`·옛 배치로 expect 실패 | red-first, Playwright 층, integration: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-color.spec.ts e2e/acceptance/epic-20261119-contrast.spec.ts e2e/acceptance/epic-20261119-wide.spec.ts e2e/acceptance/epic-20261119-fixed.spec.ts --reporter=list,json"` 를 돌리면 TC-epic-20261119-001~006 테스트가 모두 실행되어 assertion(expect·locator 기대) 실패로 red 다. webServer 기동 실패·action timeout·파일 로딩 오류로 지는 테스트가 0 이다. |
| V4 | 2 | integration | unchanged 파일의 TC-007(375·1280, 동의 거절 컨텍스트)·TC-008(375·1280, 동의한 컨텍스트)이 옛 배치에서 green | baseline green, 승인된 테스트 계획의 `baseline: green` 둘: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/epic-20261119-unchanged.spec.ts --reporter=list,json"` 에서 TC-epic-20261119-007·008 이 실행되어 green 이다. 이 둘 말고 green 인 이번 에픽 TC 가 있으면 고치지 말고 멈추고 PR 에 어느 단언이 이미 맞는지 적는다. |
| V5 | 1~6 | integration | V2·V3·V4 실행이 남긴 두 리포트(`test-results/acceptance-vitest.json`·`acceptance-e2e.json`)에서 테스트 제목 앞머리 `TC-epic-20261119-NNN` 을 모아 001~010 이 열 개 모두 있는지 센다 | TC 덮기: 두 리포트(`apps/web/test-results/acceptance-vitest.json`·`acceptance-e2e.json`)의 테스트 이름 앞머리를 모으면 TC-epic-20261119-001~010 이 빠짐없이 있다. |
| V6 | 2~6 | integration | 이번 에픽 TC 를 뺀 `e2e/acceptance` 전체(1~7차). `app.ts` 에는 더하기만 해서 기존 시험이 영향을 안 받는다 | 회귀: `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-epic-20261119"` 에서 실패가 0 이다(1~7차 Playwright 인수 시험). |
| V7 | 1~6 | integration | V2·V3·V4 를 같은 순서로 두 번 돌려 TC 별 결과가 같은지 비교하고 `git status --short` 에 추적 안 된 파일이 없는지 본다(`test-results`·`.ultra-test-report.json` 은 `.gitignore` 에 있다) | 되풀이: V2·V3·V4 를 한 번 더 같은 순서로 돌려 TC 별 결과가 첫 실행과 같고, 그 뒤 `git status --short` 에 추적 안 된 파일이 없다. |
| V8 | 2~6 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 경로가 `e2e/` 로 시작하는 줄 0(색 글자·`...`·대문자 라벨을 코드에 안 쓴다, 1절 A11). batch 2~6 마다 돌려 새로 생긴 줄을 바로 잡는다 | static, 시험 파일의 색 글자: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 표준 출력에 경로가 `e2e/` 로 시작하는 줄이 없다(이 task 가 쓴 시험·도우미가 `ui_lint` 에 잡히지 않는다. 앱 코드의 옛 색 때문에 나는 다른 줄은 TASK-1 이 없앤다). |
| V9 | 1~6 | static | `git diff --name-only epic/epic-20261119...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(이 문서 `.planning/` 경로는 plan 단계 커밋이라 별도) | `git diff --name-only epic/epic-20261119...HEAD` 가 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 경로만 보인다(`apps/web/lib/`·`apps/web/app/`·`apps/web/components/`·`apps/web/package.json`·시험 설정 파일이 없다). |

TC 별 시나리오(워커가 짤 단언. 단언 앞에는 늘 그 요소의 `toBeVisible()`, 이번 에픽 Key 는 `toHaveCount(1)` 이 먼저다):

- TC-009(Batch 1, node): 저장소 루트는 `fileURLToPath(new URL("../../../..", import.meta.url))`, 스크립트는 `path.join(os.homedir(), ".ai-config/scripts/sdlc/ui_lint.py")`. `existsSync(스크립트)` 가 `true`, `spawnSync("python3", [스크립트, "apps/web"], { cwd, encoding: "utf8", timeout: 60_000 })` 의 `error` 가 `undefined`(없거나 시작을 못 하면 expect 실패), 표준 출력을 줄로 나눠 둘째 낱말이 `raw_color`·`design_color_drift`·`ai_tell_hex` 인 줄 배열이 비어 있고, 표준 오류에 `design_color_drift` 와 「건너뛴다」 가 함께 든 줄이 없다. 테스트 인자에 `{ timeout: 60_000 }`(vitest 기본 5초 방지). 종료 코드는 단언하지 않는다.
- TC-010(Batch 1, jsdom): `beforeEach` 는 `localStorage.clear()` 와 `document.documentElement.removeAttribute(CONSENT_LAYOUT_ATTR)` 만, `afterEach` 는 `vi.restoreAllMocks()` 만. 순서: `consentLayoutFor("granted")`·`("denied")` 가 `"decided"`, `(null)` 이 `"pending"` → `CONSENT_LAYOUT_ATTR` 가 `"data-consent"` → `applyConsentLayout(null)` 뒤 `dataset.consent` `"pending"`, `("granted")`·`("denied")` 뒤 `"decided"` → `CONSENT_BOOT_SCRIPT` 를 `attempt(() => new Function(CONSENT_BOOT_SCRIPT)())` 로 실행(던지면 `{ threw }` 가 값으로 남아 `toBeUndefined()` 가 실패)하고 `CONSENT_KEY`(`i5-base`)에 값 없음→`"pending"`, `"granted"`·`"denied"`→`"decided"`, `"xyz"`→`"pending"`, `vi.spyOn(Storage.prototype, "getItem")` 이 던지게 한 뒤→`"pending"`(값마다 속성을 비우고 다시 실행) → 실행 뒤 `window.dataLayer` 없음과 `script[src]` 개수가 실행 전과 같음 → `scrollCompensation(208, 48)` `-160`, `(48, 48)` `0`. 스텁은 `'pending'`·빈 스크립트·`0` 이라 둘째 단언부터 값으로 실패한다.
- TC-007(Batch 2): `openRejected` 로 375×667 과 1280×800 각각 → `computeBaseInput`. `unitRow` 3개, `resultAmount` 가 `BASE_EXPECTED.units.map((u) => u.amount)`, `K7.door` 1개이고 마지막 `unitRow` 뒤(`documentOrderHolds` 는 Batch 5 도우미라 여기서는 `compareDocumentPosition` 을 `page.evaluate` 로 직접 한 번 쓴다) → `scrollToMidmonthDoor` 뒤 보이고 `toHaveText("달 중간 입주·퇴실 날짜 반영 구독·출시 예정")` → 눌러 `subscribeDialog(page)` 보임, `limitPriceMonthly`·`limitPriceYearly` 가 `toContainText` 「4,900원」·「39,000원」, 시작 버튼 둘 `toHaveCount(1)`+보임 → `Escape` 뒤 `byKey(page, K.limitDialog)` `toHaveCount(0)` → `noticeOpen` 글 「안내문 만들기」, 눌러 `/notice` 에 `noticeCard` 3장, 카드 글에 「20,000원」「30,000원」「40,000원」(`toContainText` 배열). 이번 에픽 Key·색·폭·고정 여부는 단언하지도 기다리지도 않는다.
- TC-008(Batch 2): `newTrackedContext(browser, { viewport, permissions: ["clipboard-read", "clipboard-write"] })` 375·1280 각각 → `/` 에서 `acceptConsent` → `page.goto("/")` → `computeBaseInput` → `goToNotice` → `copyNoticeCard(page, 0)` → `noticeCopied` 보임 → `page.goto("/pricing")`. `expect.poll` 로 `calc_start`·`notice_generate`·`pricing_view` 가 각 1, `EVENT_SETTLE_MS` 기다린 뒤에도 각 정확히 1, `eventNames(tracker)` 전부가 시험 파일 상수 `ALLOWED_EVENTS`(테스트 계획 TC-008 의 27개 이름 그대로, 순서도 같게) 안. 한 컨텍스트 안 이벤트 합계라 375 와 1280 은 컨텍스트를 따로 만들어 각각 센다.
- TC-001(Batch 3): 테마마다 `newScreenContext` 375×667 → `rejectConsent` → `/` 에 「공과금 정산」 글이 보임(`page.getByText("공과금 정산").first()`) → `computeBaseInput` → `noticeOpen` 보임·활성 → `readStyle` 로 `backgroundColor`·`color` → 눌러 `/notice` 의 `noticePrint`, `page.goto("/pricing")` 에서 `preregEmail` 에 형식이 맞는 이메일을 넣어 `preregSubmit` 활성(누르지 않는다) 을 같은 식으로 잰다. 버튼 셋 모두 `isOutsideOldTeal`·채널 `[240, 190, 0]`·`color` 채널 `[27, 31, 35]`. 세 화면 `body` `backgroundColor`: 라이트 `[227, 230, 232]` 이고 옛 바탕 `[245, 247, 246]` 과 `maxChannelDiff > 8`(옛 바탕 숫자는 이 파일 안 배열 상수), 다크 `[34, 40, 46]`. 색만 단언하고 Key 는 2차 것만 쓴다.
- TC-002(Batch 4, `test.setTimeout(120_000)`): 테마마다 컨텍스트 하나에 `denyClipboardWrite(context)` 를 처음부터 걸고 `rejectConsent`. 상태 여섯: (1) `/` 기준 입력 계산 (2) 같은 페이지에서 셋째 호실 `unitCurr` 에 지난달(1000)보다 작은 값을 넣고 `blur()` 해 `readingError` 보임 (3) `openNoticeWithBase` 뒤 `/notice` (4) 첫 카드 `noticeCopy` 를 눌러 `noticeCopyError` 보임 (5) `/pricing` 기본 (6) `abc@` 를 넣고 `preregSubmit` 을 눌러 `preregError` 보임. 상태마다 `sampleVisibleText` → 각 샘플 `contrastRatio(색, surfaceFromChain(chain)) >= 4.5` 와, 그 상태의 주 버튼(1·3·5) 또는 오류 문장(2·4·6) Key 요소의 글자가 표집에 들었는지, A5 의 본문·보조 포함. (나) 입력 칸: `billTotal`·`preregEmail` 은 `borderTopColor` 와 `surfaceColorOf(locator, { outer: true })` 대비 >= 3, `unitCurr`(첫 호실)는 라이트에서 `backgroundColor`(= 칸 자신의 `chain[0]`)와 바깥 면 >= 3, 다크에서 `borderTopWidth` >= 1px 이고 `borderTopColor` 와 바깥 면 >= 3. (다) 포커스 링: `billTotal`·`unitCurr`·`noticeOpen`(상태 1)·`noticePrint`(3)·`preregEmail`·`preregSubmit`(5)·`K8.siteName`(1, 먼저 `toHaveCount(1)`) 에 `focusRingOf` → `style` 이 `none` 아님, `width` `2px`, `offset` `2px`, `contrastRatio(color, surfaceFromChain(chain.slice(1))) >= 3`.
- TC-003·004(Batch 5): 1280×800 거절 컨텍스트. TC-003: `/` 계산 뒤 `window.scrollTo(0, 0)`, `scrollY` 0. `content01` 안의 `screenTitle01`·`billTotal`·`unitRow` 3개·`K7.door` 상자로 `spanOf >= 768`, `siteName` 과 `screenTitle01` `left` 차 절댓값 <= 1, `pageFitsWidth`, `documentOrderHolds([billTotal, 첫 unitRow, K7.door, noticeOpen])`, 입구 글 전체, `noticeOpen` 보임·글 「안내문 만들기」·`top >= 0`·`bottom <= 800`. 같은 컨텍스트에 새 페이지를 열어 375×667 로 바꾸고 같은 입력을 계산해 네 요소 문서 순서가 같다. TC-004: `goToNotice` 뒤 `noticeCard` 3장, 상자 `spanOf >= 768`, `siteName` 과 `screenTitle02`·`noticeBack` `left` 차 <= 1, `pageFitsWidth`. `/pricing` 에서 A7 집합 `spanOf >= 768`, `siteName` 과 `screenTitle03`·`PRICING_BACK_KEY` `left` 차 <= 1, `pageFitsWidth`. 두 화면의 `NN.content` 안 `p` 전부와 A8 덩어리의 `longestLineLengths` 가 비지 않고 모두 80 미만.
- TC-005·006(Batch 6): TC-005 는 화면 `/`·`/notice`·`/pricing` 마다 저장소가 빈 새 컨텍스트(375×667, 이동 뒤 `scrollY` 0). `html` `data-consent` 속성이 `pending`(속성 이름은 글자 `data-consent` 로 적는다, `lib` 를 import 하지 않는다), `fixedElements` 의 `key` 목록이 `[K8.consentBand]` 하나이고 높이 합 <= 166, `/` 의 `actionBar01` 은 `toHaveCount(1)` 뒤 `toHaveCSS("position", "static")`, `/notice`·`/pricing` 은 `actionBar01`·`actionBar02` `toHaveCount(0)`, `controlsOverlappingFixed` 가 빈 배열, `siteName` 이 뷰포트 안(`top >= 0`·`bottom <= 667`·`left >= 0`·`right <= 375`)이고 글 「호실 공과금 정산기」 이며 띠와 `boxesIntersect` 가 아니다. 같은 조건을 `/` 는 `K.billMonth`, `/notice` 는 `screenTitle02`, `/pricing` 은 `screenTitle03` 이 채운다. TC-006 은 빈 컨텍스트의 `/` 에서 거절하지 않고 `computeBaseInput`, `window.scrollTo(0, 0)` 과 활성 요소 `blur()`, `keyboard.press("Tab")` 을 120번 안에서 되풀이하며 매번 `focusSnapshot`(`isBody` 이거나 `path` 가 첫 요소와 같으면 멈춘다). 방문 `key` 에 `K.noticeOpen`·`K3.moveoutLink` 포함, 요소마다 `outlineStyle` 이 `none` 아님·`parseFloat(outlineWidth) > 0`, 띠 자손이 아니면 `box` 가 띠와 다른 고정 요소 상자와 안 겹침. 끝까지 내리면(`scrollTo(0, scrollHeight)`) `position` 이 `fixed` 인 요소 0개, `actionBar01` `static`, `K3.moveoutLink` `bottom` <= (아래쪽 고정 요소의 `top` 최솟값, 없으면 무한대). 이어 `scrollTo(0, 300)`(`scrollY > 0` 단언) 뒤 첫 `unitRow` `top` 을 재고 `K.consentReject` 를 눌러 `html` `data-consent` `decided`, `consentBand` 0개, `actionBar01` `toHaveCSS("position", "fixed")`, `expect.poll` 로 `top` 차 <= 1, 끝까지 내려 `moveoutLink` `bottom` <= `actionBar01` `top`, `page.goto("/")` 뒤 `data-consent` `decided` 이고 `consentBand` `toBeHidden()`.

## 5. 리스크·트레이드오프

- 리스크 1(TC-002 거짓 red): 글자 전부를 재므로 서체 대체·그라데이션·반투명 바탕에서 「놓인 면」 을 잘못 잡으면 구현이 맞아도 red 가 난다. 보조 글자 판별(A5)은 색 구별 근사다. 대응: 표집 결과를 실패 메시지에 `key·tag·text 앞 20자·대비값` 으로 싣는다(`expect(..., 메시지)`)고, 놓인 면은 계획 정의(불투명 조상 → `body`)에서 벗어나지 않는다. 계획 문장과 다른 곳은 A3 하나뿐이다.
- 리스크 2(링 판정): `:focus-visible` 거짓 red 는 A6 의 Tab 한 번으로 줄인다. 그래도 링을 `:focus` 아닌 `:focus-visible` 로만 그린 구현에서 Tab 순회(TC-006)와 TC-002 가 같은 결과를 내는지는 TASK-2 뒤 CIC-0032 에서 처음 보인다.
- 리스크 3(회귀 고치기): 옛 배치를 단언하는 1~7차 시험이 없다는 결론은 정적 점검이다. 새 배치 위에서 도는 실측은 TASK-2 뒤에만 가능해 이 task 의 V6 로는 닫히지 않는다. 대응: 미결 사안 둘째 행.
- 리스크 4(red 가 예외로 지는 길): 새 Key 요소가 없을 때 `evaluate`·`focus()` 가 action timeout 으로 지면 V3 가 깨진다. 대응: 재기 전 `toBeVisible()`·`toHaveCount(1)` 를 모든 batch 에서 먼저 쓰고, 도우미의 `evaluate` 는 요소 부재에 던지지 않게 `evaluateAll` 이나 `locator.count()` 선검사를 쓴다. 파싱 실패 값은 NaN 으로 흘려 비교가 거짓이 되게 한다.
- 리스크 5(`ui_lint` e2e 경로 줄): 6 batch 동안 `app.ts` 에 줄이 느는 만큼 `ui_lint` 규칙에 걸릴 위험이 커진다(A11). 대응: batch 2~6 끝에 V8 명령을 돌려 `e2e/` 줄 0 을 확인한 뒤 커밋한다. 시작 전 한 번 돌려 기존 `e2e/` 줄이 이미 있는지도 적어 둔다(task 는 0 으로 보고 있다).
- 리스크 6(공용 도우미 fan-in): `app.ts` 는 `../support/app` 를 import 하는 e2e 시험이 21개다(Grep 으로 셈, 모두 1회). 대응: 끝에 더하기만 하고 기존 export 의 이름·시그니처·동작을 바꾸지 않아 컴파일과 동작이 그대로다. graphify skip 사유: 이 세션에서 graphify MCP 가 연결되지 않았다(`CONNECTION_CLOSED`). 호출 수는 단일 파일 Grep 이 아니라 `e2e/` 전체 `from "../support/app"` 줄 Grep 으로 셌고 변경은 추가뿐이라 caller 0 으로 단정하는 근거로 쓰지 않는다.
- 리스크 7(시험 시간): TC-002 는 두 테마 × 상태 여섯이라 길다. `test.setTimeout(120_000)` 과 Playwright `webServer` 빌드가 먼저 돈다는 점이 V3·V7 총 시간을 늘린다. 시간이 모자라면 상태 여섯을 한 컨텍스트 안에서 이어 쓰는 현재 구조를 유지하고 컨텍스트를 더 만들지 않는다.
- 트레이드오프: 도우미를 `app.ts` 에 몰아 파일이 길어진다(task 2절이 그 자리를 정했다). 별도 `measure.ts` 로 나누면 읽기는 쉬워지나 task 가 열거한 파일 목록에서 벗어나 쓰지 않았다.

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
| 1 | V1 충족 · static+unit, 래퍼 `GATE_VERIFY_RESULT=green`(build·eslint·tsc·단위 vitest, 새 시험 둘은 제외 경로 안이라 단위에서 안 돈다)<br>V2 충족(이 batch 몫인 red-first) · integration, 래퍼 `--only` 로 두 시험을 단독 실행해 각각 assertion 실패 red 를 확인했다(TC-009 는 `app/globals.css`·`app/og.png/route.ts` 의 옛 색 `design_color_drift` 줄 17개로 `expect(colorLines).toEqual([])` 실패, TC-010 은 `consentLayoutFor("granted")` 가 스텁의 `pending` 을 돌려 `toBe("decided")` 실패, 컴파일·import 오류·예외 0). 에뮬레이터 감싸기 전체 실행(`test-results/acceptance-vitest.json`)은 메인 몫이다<br>V9 충족 · 이 batch 가 쓴 파일은 `apps/web/test/acceptance/` 아래 둘뿐이다 | skip: export 심볼을 바꾸지 않았다(신규 시험 파일 둘, 앱 코드 변경 0). graphify MCP 도 연결되지 않았다 | 안 돌림: 이 시험은 스텁과 옛 색에 대해 red 인 것이 목표 상태이고, green 으로 되돌릴 구현(TASK-1·TASK-2)이 이 batch 에 없다. 기대한 red 를 `--only` 출력에서 assertion 문구로 확인했다 | 테스트: `apps/web/test/acceptance/epic-20261119-ui-lint.test.ts`·`apps/web/test/acceptance/epic-20261119-consent-layout.test.ts` ← V2 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (TC-009 는 `ui_lint` 출력을 보는 인수 시험이라 다섯 종류 밖이고 TC-010 이 경계값 `scrollCompensation` 과 null 빈값 `consentLayoutFor(null)`·저장 값 없음을 함께 본다)<br>테스트 이름: 제목 2개 대조, task 가 정한 TC 제목 그대로라 고친 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 하나에 `test()` 하나(task 2절 규칙), 둘 다 V2 에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static+unit, 래퍼 `GATE_VERIFY_RESULT=green`(build·eslint·tsc·단위 vitest 4개 검사 통과, 새 시험은 제외 경로 안이라 단위에서 안 돈다)<br>V4 미확인 · integration, 메인 확인 대기(에뮬레이터 감싸기 안 Playwright 실행은 이 batch 에서 돌리지 않았다. `epic-20261119-unchanged.spec.ts` TC-007·008 이 옛 배치에서 green 인지는 메인이 돌려 확정한다. 시험은 앞 증분 Key·문구·이벤트 이름만 쓰고 이번 에픽 Key·색·폭·고정 여부·`data-consent` 를 단언하지 않는다)<br>V8 충족 · static, `ui_lint.py apps/web` 출력에서 `e2e/` 로 시작하는 줄 0(`app/globals.css`·`app/og.png/route.ts` 앱 코드 줄 17개만 남았다)<br>V9 충족 · 이 batch 가 바꾼 파일은 `apps/web/e2e/support/app.ts`·`apps/web/e2e/acceptance/epic-20261119-unchanged.spec.ts` 둘뿐이다 | skip: 기존 export 를 바꾸지 않고 `app.ts` 끝에 새 export 8개(`K8`·`VIEWPORT_PHONE`·`VIEWPORT_WIDE`·`PRICING_BACK_KEY`·`newScreenContext`·`rejectConsent`·`openRejected`·`eventNames`)만 더했다. graphify MCP 가 연결되지 않아 호출하지 못했다. `from "../support/app"` 를 쓰는 e2e 시험 21개는 추가만 되어 영향이 없다(1절 리스크 6) | 안 돌림: 두 시험은 baseline green 이라 구현을 되돌려 red 로 만들 대상이 없다. 단언이 거짓 green 이 아닌지는 메인이 Playwright 로 돌릴 때 확인한다 | 테스트: `apps/web/e2e/acceptance/epic-20261119-unchanged.spec.ts` ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (TC-007 은 호실 금액·입구 위치·구독 안내 창·안내문의 화면 동작을 보고 입구가 마지막 호실 줄 뒤에 있는지 문서 순서도 본다. TC-008 은 이벤트 이름·개수 인수 시험이라 다섯 종류 밖이다)<br>테스트 이름: 제목 2개 대조, context 2절 TC 제목 그대로라 고친 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 하나에 `test()` 하나(두 뷰포트는 테스트 안 반복), 둘 다 V4 에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static+unit, 래퍼 `GATE_VERIFY_RESULT=green`(build·eslint·tsc·단위 vitest 4개 검사 통과, 새 시험은 제외 경로 안이라 단위에서 안 돈다)<br>V3(이 batch 몫 TC-001) 충족(red-first) · integration, 에뮬레이터 감싸기 안 `epic-20261119-color.spec.ts` 1개 실행·1개 실패. 실패 줄은 `light 정산 입력 body 바탕 채널` `toEqual` 불일치(받은 값 옛 바탕 채널 245·247·246, 기대 227·230·232)이고 action timeout·evaluate 예외·파일 로딩 오류는 0. body 단언이 먼저 져서 주 버튼 단언까지는 가지 않았다. 나머지 TC-002~006 은 다른 batch 몫<br>V8 충족 · static, `ui_lint.py apps/web` 출력에서 `e2e/` 로 시작하는 줄 0(앱 코드 `app/globals.css`·`app/og.png/route.ts` 줄 21개만 남았다)<br>V9 충족 · 이 batch 가 바꾼 파일은 `apps/web/e2e/support/app.ts`·`apps/web/e2e/acceptance/epic-20261119-color.spec.ts` 둘뿐이다 | skip: 기존 export 를 바꾸지 않고 `app.ts` 끝에 새 export 10개(`Rgb`·`parseColor`·`hueAndSaturation`·`isOutsideOldTeal`·`maxChannelDiff`·`relativeLuminance`·`contrastRatio`·`surfaceFromChain`·`readStyle`·`surfaceColorOf`)만 더했다. graphify MCP 가 연결되지 않아 호출하지 못했다. `from "../support/app"` 를 쓰는 e2e 시험은 추가만 되어 영향이 없다(1절 리스크 6) | 안 돌림: 이 시험은 옛 색 화면에서 red 인 것이 목표 상태이고 green 으로 되돌릴 구현(TASK-1)이 이 batch 에 없다. 기대한 red 를 Playwright 출력의 `expect` 불일치 줄로 확인했다 | 테스트: `apps/web/e2e/acceptance/epic-20261119-color.spec.ts` ← V3 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (TC-001 은 색 채널 값과 옛 청록 색상각 범위 경계(116°·215°, 채도 0.10)·옛 바탕과의 채널 차 8 의 초과 경계를 재는 인수 시험이다)<br>테스트 이름: 제목 1개 대조, context 2절 TC 제목 그대로라 고친 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 하나에 `test()` 하나(두 테마는 테스트 안 반복), V3 에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static+unit, 래퍼 `GATE_VERIFY_RESULT=green`(build·eslint·tsc·단위 vitest 4개 검사 통과, 새 시험은 제외 경로 안이라 단위에서 안 돈다)<br>V3(이 batch 몫 TC-002) 충족(red-first) · integration, 에뮬레이터 감싸기 안 `epic-20261119-contrast.spec.ts` 1개 실행·1개 실패. 실패 줄은 `light 정산 입력 총액 칸 포커스 링 outlineStyle` 의 `not.toBe("none")` 불일치이고 action timeout·evaluate 예외·파일 로딩 오류는 0. 뒤 단언까지 도는지는 `expect` 를 잠깐 `expect.soft` 로 바꿔 한 번 더 돌려 확인하고 원래대로 되돌렸다(23.5초에 끝까지 돌았고 시간 초과·예외 0, 두 테마 여섯 상태 전부 닿았다). 지금 화면에서 이미 통과한 단언: (가) 글자 대비 4.5 이상·상태별 필수 Key 글자 포함·본문과 보조 색 둘 이상(12회 전부, 표집 문턱을 15 로 올려 본 탐침에서 모자란 샘플이 `key | tag | 글 앞 20자 | 대비값` 으로 찍혀 단언이 비어 있지 않음을 확인), (나) 라이트의 총액 칸·첫 호실 칸·이메일 칸, 다크의 첫 호실 칸·이메일 칸. 지는 단언: 다크 총액 칸 테두리 대비 2.99, 포커스 링 `outlineStyle` none·두께 1px·간격 0px(두 테마 전 요소), 다크 포커스 링 대비 3 미만, `01.site_name` 개수 0. 나머지 TC-001·003~006 은 다른 batch 몫<br>V8 충족 · static, `ui_lint.py apps/web` 출력에서 `e2e/` 로 시작하는 줄 0(앱 코드 `app/globals.css`·`app/og.png/route.ts` 줄만 남았다)<br>V9 충족 · 이 batch 가 바꾼 파일은 `apps/web/e2e/support/app.ts`·`apps/web/e2e/acceptance/epic-20261119-contrast.spec.ts` 둘뿐이다(이 문서 6절 행 제외) | skip: 기존 export 를 바꾸지 않고 `app.ts` 끝에 새 export 4개(`TextSample`·`sampleVisibleText`·`FocusRing`·`focusRingOf`)만 더했다. graphify MCP 가 연결되지 않아 호출하지 못했다. `from "../support/app"` 를 쓰는 e2e 시험은 추가만 되어 영향이 없다(1절 리스크 6) | 안 돌림: 이 시험은 옛 포커스 표시(`outline: none`)에서 red 인 것이 목표 상태이고 green 으로 되돌릴 구현(TASK-1·TASK-2)이 이 batch 에 없다. 기대한 red 를 Playwright 출력의 `expect` 불일치 줄로 확인했다 | 테스트: `apps/web/e2e/acceptance/epic-20261119-contrast.spec.ts` ← V3 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (TC-002 는 대비 4.5 와 3 의 이상 경계, 링 두께·간격 2px 을 재는 인수 시험이다)<br>테스트 이름: 제목 1개 대조, context 2절 TC 제목 그대로라 고친 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 하나에 `test()` 하나(두 테마·상태 여섯은 테스트 안 반복), V3 에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | | | | |
| 6 | | | | |

## N. Notes

- 착수 지점: 1b91d92
- stack_references: `~/.ai-config/references/infra/firebase-gcp.md`(Firestore 에뮬레이터 감싸기. 시험 안에서 빌드 환경값을 바꾸지 않는다, `webServer` 가 7차 그대로 `npm run build:acceptance` 로 띄운다).
- batch 2 의 TC-007 은 `documentOrderHolds` 가 아직 없어 순서 비교를 `page.evaluate` 로 직접 쓴다. Batch 5 가 도우미를 더한 뒤 TC-007 은 다시 고치지 않는다(green 시험을 건드리지 않는다).
- TC-009 는 이 장비의 `python3`, `~/.ai-config/scripts/sdlc/ui_lint.py`(실재 확인함), Product 기준 디렉토리의 DESIGN.md(`~/Product/multi-unit-utility-splitter/DESIGN.md`, 실재 확인함)가 있어야 돈다. worktree 에서는 `ui_lint` 가 저장소 안에서 DESIGN.md 를 못 찾으면 Product 기준 디렉토리를 `git` 공용 디렉토리 이름으로 찾는다.
- 무인 경로 가정 요약: 계획이 정하지 않은 판별식(A3·A5·A7·A8)은 가장 관습적인 쪽(경계 상자 보임 판정, 색 구별, 키 접두 일치, 글자별 `Range`)을 택했고 판정 요약 첫 행만 사람 확인이 필요하다. 그 행이 있어 무인 PR 은 draft 로 보낸다.
- 시험 이름 예: `test("TC-epic-20261119-001 세 화면의 주 버튼 바탕이 두 테마 모두 옛 청록 범위 밖이고 라이트 바탕이 옛 회녹색과 다르다", …)`. 제목은 context 사본 2절 TC 제목 그대로 쓴다.
