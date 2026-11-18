<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i5
task-id: TASK-2
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i5/brief.md
  - .planning/epics/multi-unit-utility-splitter-i5/tasks/TASK-2.md
  - .planning/epics/multi-unit-utility-splitter-i5/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 다른 탭 동의를 `onConsentChange` 로 알리고 동의 띠 닫기·퇴실 페이지 `moveout_view` 따라잡기(UX-i5-02)

## 판정 요약

- 만드는 것: `lib/analytics.ts` 가 브라우저에서 처음 읽힐 때 `window` 에 `storage` 리스너 하나를 달아 다른 탭의 동의 저장을 `onConsentChange` 리스너에 `(값, "other_tab")` 으로 알린다(granted 면 이 탭에도 gtag 를 먼저 싣는다). `ConsentBanner` 는 어느 탭의 동의든 받으면, 포커스가 띠 안이었을 때 페이지 `h1` 로 옮긴다(띠 닫기는 기존 `useSyncExternalStore` 가 이미 한다). `MoveoutCalculator` 는 `other_tab` granted 순간의 입력으로는 `moveout_calc_complete`·`moveout_calc_two_month` 를 따라잡지 않는다. 앱 파일 셋과 단위 시험 하나, 파일 넷을 한 batch 로 고친다.
- 지금 판정할 것: 사람이 정할 결정은 없다. 화면 문구·배치·Key 는 brief 4.2절과 대조해 바뀌는 것이 없다(아래 A6). 메인이 확인한 설계와 다르게 가는 점 하나만 알린다 — 「따라잡지 않을 결과」를 `outcome` 객체 비교가 아니라 `input` 객체 비교로 표시한다(A5). `outcome` 은 칸을 떠날 때(`touched` 변경)도 새 객체가 되어, 다른 탭 동의 뒤 날짜 칸을 떠나기만 해도 동의 전에 끝낸 계산이 `moveout_calc_complete` 로 새어 나간다. `input` 은 사용자가 값을 고칠 때만 바뀐다.
- 남은 위험: (1) 이 task 는 4개 파일로 묶여 있어(V7) 새 컴포넌트 시험 파일을 둘 수 없다. `MoveoutCalculator` 의 따라잡기 건너뛰기 판정과 `ConsentBanner` 의 포커스 이동은 TC-i5-012(Playwright)만 받는다. (2) 탭 A 에서 이미 거절한 뒤 탭 B 가 동의로 바꾸는 경우는 AC 밖이라 TC 가 없다. 구현은 따라잡지만 시험이 없다. (3) 포커스 이동은 `this_tab` 에도 적용되어 정산 입력 화면에서 「동의」 를 누르면 `h1` 로 포커스가 간다(A4). graphify 는 연결 실패로 못 썼다(5절). (4) `verify_gate_mapping.py` 가 task 파일의 V 항목을 못 읽어(`- [ ] V1 (...)` 꼴이 형식 밖) `GATE_MAPPING=skipped` 로 끝났다. 판정을 안 한 것이라 통과로 세지 않고, V1~V7 이 4절에 빠짐없이 있고 게이트 칸이 다섯 값(integration·unit·static)뿐임을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 정본은 `context/TASK-2.md`(ADR-0005 2절 「다른 탭 동의」, UX-i5-02 1절, 지금 코드에서 본 것)와 brief 4.2·4.6절이다. 시험 정본 TC-i5-012·013 은 TASK-0d 가 이미 `apps/web/e2e/acceptance/i5-consent-tab.spec.ts`·`apps/web/test/acceptance/i5-consent-tab.test.ts` 로 써 두었다. 이 task 는 시험 파일을 건드리지 않는다.
- A2: `storage` 리스너는 `lib/analytics.ts` 모듈이 평가될 때 한 번 달고 해제하지 않는다(모듈 수명 = 문서 수명). `typeof window !== "undefined"` 일 때만 단다. 서버 렌더에 `window` 가 없어 안 달리는 것은 V6 의 `npm run build`(정적 프리렌더)가 받는다. 새로 불러온 모듈마다 리스너가 하나씩 붙는 것은 시험(`vi.resetModules`)에서만 생기고 각 모듈은 제 집합만 부른다.
- A3: 리스너는 `event.key === CONSENT_STORAGE_KEY` 이고 `event.newValue` 가 `"granted"`·`"denied"` 일 때만 일한다. `storageArea` 는 보지 않는다(TC-i5-013 이 `storageArea` 없는 `StorageEvent` 를 보낸다). granted 면 `loadGtag()` 를 먼저 부르고(다른 탭이 이미 저장했으므로 `getConsent()` 가 granted 를 읽는다. 저장소에는 쓰지 않는다) 그다음 `consentChangeListeners` 를 `(value, "other_tab")` 으로 부른다. 이 리스너는 `consentListeners`(= `subscribeConsent` 쪽 `useSyncExternalStore` 알림)를 부르지 않는다. 그쪽은 `subscribeConsent` 가 각자 단 `storage` 리스너가 이미 맡는다.
- A4: 포커스 이동은 `ConsentBanner` 의 `onConsentChange` 리스너가 `origin` 을 가리지 않고 한다(ADR 「어느 탭의 변경이든」). 그래서 `this_tab`(띠의 「동의」·「거절」 를 누른 직후)에도 포커스가 띠 안 버튼이면 `h1` 로 간다. 지금은 띠가 사라지며 포커스가 `body` 로 떨어진다. 이 동작 변화는 ADR 문장 그대로라 받아들이고, `focus({ preventScroll: true })` 로 옮겨 하단 띠에서 누른 사용자의 스크롤 위치가 맨 위로 튀지 않게 한다(UX-i5-02 「띠 말고 화면은 바뀌지 않는다」). 1~4차 인수 시험에 동의 뒤 포커스를 단언하는 곳은 없다(`toBeFocused` 8곳이 모두 다른 장면, 확인함).
- A5: 순서 근거. 이 모듈의 `storage` 리스너는 모듈 평가 때 달려 어느 컴포넌트의 `subscribeConsent` 리스너보다 먼저 돈다. 한 `storage` 이벤트 안에서 `onConsentChange` 리스너(포커스 이동·건너뛰기 표시·`moveout_view` 전송)가 모두 끝난 뒤에야 React 가 다시 그린다. 그래서 (a) 리스너가 도는 동안 띠는 아직 마운트되어 있어 `ref.current` 가 살아 있고, (b) 건너뛰기 표시가 `granted` 가 켜진 재렌더의 효과보다 앞선다. 건너뛰기 표시는 `outcome` 이 아니라 `input` 객체 참조로 한다. `calcMoveout(input, { touched })` 의 `useMemo` 는 `touched` 가 바뀌어도 새 `outcome` 객체를 만들지만 `input` 은 값을 고칠 때만 새 객체가 된다. 입력을 고쳐 새 `input` 이 생기면 4차 규칙(한 달·두 달 span 마다 처음 한 번)대로 보낸다. `this_tab` 동의는 표시하지 않아 4차 따라잡기가 그대로다.
- A6: UI 명세 대조(brief 4.2절). 이 task 는 화면 동작(띠 닫힘·포커스)만 바꾸고 문구·배치·`data-ux-key` 는 바꾸지 않는다. 4.2절 「보이는 문구」 가 이번 증분에 새로 생기거나 바뀌는 문구가 없다고 했고, 띠 문구·버튼 글(「거절」·「동의」)과 Key 를 손대지 않는다. 상태별로는 `default`(다른 탭 동의 직후: 띠 없음, `moveout_view` 한 번, `h1` 포커스)·`empty`(동의 전: 띠 그대로, `moveout_view` 없음)·`rejected`(다른 탭 거절 직후: 띠만 닫힘, 이벤트·태그 요청 없음)를 TC-i5-012 가 이미 단언한다. 4.2절의 `na:` 상태(loading·error·offline)는 해당 없다. 대조 결과 명세와 다른 곳은 없다.
- A7: `MoveoutCalculator` 의 `moveout_view` 효과는 고치지 않는다. 그 효과의 `onConsentChange((value) => …)` 는 마운트 때 동의가 안 정해져 있을 때만 달리고 `value === "granted"` 면 `sendView()`(방문당 한 번·3차 organic 규칙 포함)를 부른다. 이제 `other_tab` 도 불리므로 `origin` 인자 없이도 task 가 원하는 따라잡기가 된다. 건너뛰기 표시용 구독은 이 효과에 끼우지 않고 따로 둔 `useEffect` 에 둔다. 이유: 그 효과는 마운트 때 이미 granted 면 구독하지 않는데, 건너뛰기는 거절·미정이던 탭이 나중에 granted 로 바뀌는 경우에만 필요하고 표시는 언제나 붙여 두는 쪽이 단순하다(granted 로 마운트한 뒤 `other_tab` granted 가 또 오는 일은 값이 같아 표시해도 무해하다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | 모듈 끝 평가 때 `storage` 리스너 추가(granted 면 `loadGtag()` 뒤 `other_tab` 알림). 139줄 「다른 탭 동의(other_tab)는 TASK-2 가 더한다」 주석 갱신. 205줄 이후 다음 달 함수 넷(TASK-1 몫)과 `setConsent`·`subscribeConsent` 본문은 건드리지 않는다 | read |
| `apps/web/lib/analytics.test.ts` | 수정(추가만) | 다른 탭 `storage` 이벤트 granted·denied·null·다른 값·다른 키, 저장소 재기록 없음, 해제 뒤 호출 없음, `setConsent` 의 `this_tab` 을 단위로 본다(V3) | read |
| `apps/web/components/consent-banner.tsx` | 수정 | 바깥 `div` 에 `ref`, `onConsentChange` 구독 효과 추가: 포커스가 띠 안이면 `main h1`(없으면 `h1`)에 `tabIndex` 가 없을 때 `-1` 을 달고 `focus({ preventScroll: true })` | read |
| `apps/web/components/moveout-calculator.tsx` | 수정 | `inputRef`·`skipInputRef` 추가, `other_tab` granted 리스너가 지금 `input` 을 표시, `moveout_calc_complete` 효과(226줄)가 표시된 `input` 이면 보내지도 span 을 기록하지도 않는다 | read |

**손대지 말 것**: `apps/web/app/moveout/page.tsx`(띠 코드가 `h1` 에 `tabIndex -1` 을 런타임에 달아 고치지 않는다), `apps/web/components/settlement/**`·`pricing-view.tsx`·안내문 화면(노출 이벤트를 따라잡지 않는다), `lib/analytics.ts` 의 `trackNextMonthStart`·`hasRecentNextMonthStart`·`hasNextMonthStarted`·`recordFirstNotice`(TASK-1), `lib/storage.ts`·`lib/split.ts`·`lib/notice.ts`·`lib/ux-keys.ts`, 띠 문구·모양·`data-ux-key`, `MoveoutCalculator` 의 `moveout_view` 효과(`sendView`·`isDocumentLanding`)와 `moveout_notice_copy` 경로, 1~4차 인수 시험, TASK-0d 가 쓴 `i5-consent-tab` 시험 두 파일, `package.json`·시험 설정.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 다른 탭 동의 알림과 띠 닫기·포커스·`moveout_view` 따라잡기 | `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/components/consent-banner.tsx`, `apps/web/components/moveout-calculator.tsx` (약 150줄) | 중간: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5 --only apps/web/lib/analytics.test.ts`. 끝: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5` 전체. V1·V2·V4 는 오케스트레이터 tc_runners 가 에뮬레이터 안에서 돈다 |

한 책임(다른 탭 동의라는 새 신호와 그 소비자 셋)이고 파일 4개·약 150줄이라 쪼개지 않는다. 이 batch 는 결함 종류 둘을 새로 쓴다. null·다른 값·다른 키 이벤트를 무시하는 null 빈값 판정, 다른 탭 granted 순간의 결과를 따라잡지 않는 화면 동작 판정이다. 앞의 것은 같은 batch 포함 파일인 `apps/web/lib/analytics.test.ts` 가 받는다. 뒤의 것은 TC-i5-012 가 받고 컴포넌트 시험 파일은 V7 범위 때문에 새로 두지 않는다(5절).

구현 요점(워커가 따른다):

1. `analytics.ts` — `onConsentChange` 정의 바로 아래(모듈 최상위)에 둔다.
   ```ts
   if (typeof window !== "undefined") {
     window.addEventListener("storage", (event) => {
       if (event.key !== CONSENT_STORAGE_KEY) return;
       if (event.newValue !== "granted" && event.newValue !== "denied") return;
       const consent: Consent = event.newValue;
       if (consent === "granted") loadGtag();
       consentChangeListeners.forEach((listener) => listener(consent, "other_tab"));
     });
   }
   ```
   `loadGtag` 는 함수 선언이라 호이스팅된다. 139줄 주석은 「같은 탭 setConsent 는 this_tab, 다른 탭이 저장한 동의는 이 모듈이 처음 읽힐 때 단 storage 리스너가 other_tab 으로 부른다」 로 바꾼다.
2. `consent-banner.tsx` — `useRef<HTMLDivElement>(null)` 을 바깥 `div` 에 건다. 훅은 `if (consent !== null) return null` 앞에 둔다.
   ```ts
   useEffect(() => {
     return onConsentChange(() => {
       if (!bannerRef.current?.contains(document.activeElement)) return;
       const heading =
         document.querySelector<HTMLElement>("main h1") ??
         document.querySelector<HTMLElement>("h1");
       if (heading === null) return;
       if (heading.getAttribute("tabindex") === null) heading.tabIndex = -1;
       heading.focus({ preventScroll: true });
     });
   }, []);
   ```
   `onConsentChange` 를 import 에 더한다.
3. `moveout-calculator.tsx` — 훅 순서와 ref 쓰기 시점이 규칙이다(`react-hooks` 의 render 중 ref 쓰기 금지에 걸리지 않게 효과 안에서 쓴다).
   ```ts
   const inputRef = useRef(input);
   const skipInputRef = useRef<MoveoutInput | null>(null);
   // 매 커밋 뒤 최신 입력을 담는다. 동의 알림이 오는 사이에는 렌더가 끼지 않아 지금 화면의 입력이다
   useEffect(() => { inputRef.current = input; }, [input]);
   // 다른 탭 동의가 켜지는 순간의 입력으로는 계산 완료를 따라잡지 않는다(동의 전 행동은 분석에 쓰지 않는다)
   useEffect(() => onConsentChange((value, origin) => {
     if (value === "granted" && origin === "other_tab") skipInputRef.current = inputRef.current;
   }), []);
   ```
   calc 효과는 첫 줄 가드 `if (!granted || !outcome.ok) return;` 바로 뒤에 `if (input === skipInputRef.current) return;` 를 두고 나머지(span 기록·`track`·`markMoveoutCalc`·두 달 `track`)는 그대로 둔다. 이 가드가 `sentSpansRef` 에 span 을 넣기 앞에 있어야 건너뛴 입력이 span 을 소비하지 않는다(그 뒤 입력을 고쳐 같은 span 의 새 결과가 나오면 4차 규칙대로 보낸다).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 오케스트레이터 tc_runners 가 Playwright `e2e/acceptance/i5-consent-tab.spec.ts` 를 에뮬레이터 안에서 돈다. TC-i5-012: 탭 B 동의 뒤 탭 A 띠 닫힘·`moveout_view` 1건·`moveout_calc_complete` 0건·`h1` 포커스·gtag 요청, 탭 C 띠만 닫힘, 거절은 띠만 닫힘 | 검증의 tc_runners Playwright 실행에서 TC-i5-012 가 green 이다. 손으로는 `cd apps/web && npm run build` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance/i5-consent-tab.spec.ts"`. |
| V2 | 1 | integration | 오케스트레이터 tc_runners 가 vitest `test/acceptance/i5-consent-tab.test.ts` 를 돈다. TC-i5-013: granted·denied 는 `other_tab`, null·`maybe`·다른 키는 무시, 저장소 값 불변, `setConsent` 는 `this_tab`, 해제 뒤 0건 | 같은 검증에서 TC-i5-013 이 green 이다. 손으로는 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance/i5-consent-tab.test.ts"`. |
| V3 | 1 | unit | `apps/web/lib/analytics.test.ts` 에 `describe("다른 탭 동의 알림")` 을 더한다(5절 시험 목록). 중간 실행은 `gate_verify.sh --only apps/web/lib/analytics.test.ts` | `cd apps/web && npx vitest run lib/analytics.test.ts` 가 green 이고, 다른 탭 `storage` 이벤트(granted·denied·null·다른 키)마다 리스너 호출과 `origin`, 다른 탭 granted 때 저장소에 다시 쓰지 않음, 해제 뒤 불리지 않음을 각각 본다. |
| V4 | 1 | integration | 오케스트레이터 tc_runners 가 `--grep-invert TC-multi-unit-utility-splitter-i5` Playwright 와 `--exclude 'test/acceptance/i5-*'` vitest 를 돈다. 특히 4차 TC-i4-011·013 과 3차 동의 시험 | `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx playwright test e2e/acceptance --grep-invert TC-multi-unit-utility-splitter-i5"` 와 `npx firebase-tools emulators:exec --only firestore --project demo-multi-unit-utility-splitter "cd apps/web && npx vitest run test/acceptance --exclude 'test/acceptance/i5-*'"` 에서 실패가 0 이다(1~4차 인수 시험, 특히 4차 TC-i4-011·013 과 3차 동의 시험. 이번 에픽 TASK-1 몫 TC 는 TASK-1 이 머지되기 전 red 라 뺀다). |
| V5 | 1 | static | `cd apps/web && npm run build` 뒤 `seo_static.py`·`ui_lint.py` 실행. 문구·`data-ux-key`·메타를 바꾸지 않아 결과가 지금과 같아야 한다 | `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://hosil-utility-split.web.app` 가 찾은 것 0건으로 종료 코드 0 이고, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 종료 코드 0 이다. |
| V6 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i5` 가 `ultra.config.json` 의 `gates` 전부를 돌리고 `npm --prefix apps/web ci && npm --prefix apps/web run build`(서버 렌더에서 `window` 를 안 읽는지 프리렌더가 받는다) 를 별도로 확인한다 | `npm --prefix apps/web ci && npm --prefix apps/web run build`(release.json `build.command`)가 종료 코드 0 이고 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 `ultra.config.json` 의 `gates` 전부가 green 이다. |
| V7 | 1 | static | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 가 네 파일(과 이 구현 문서)만 보이는지 본다 | `git diff --name-only epic/multi-unit-utility-splitter-i5...HEAD` 의 경로가 `apps/web/lib/analytics.ts`·`apps/web/lib/analytics.test.ts`·`apps/web/components/consent-banner.tsx`·`apps/web/components/moveout-calculator.tsx`·`apps/web/app/moveout/` 아래뿐이다. |

## 5. 리스크·트레이드오프

- 시험 목록(V3, `analytics.test.ts` 기존 스타일: 정적 import, jsdom, `beforeEach` 의 `localStorage.clear()`·측정 ID 스텁, `afterEach` 의 `gtag`·`dataLayer`·`head` 정리). 파일에 `sendStorage(key, newValue)` 도우미(`window.dispatchEvent(new StorageEvent("storage", { key, newValue }))`)를 더하고 다른 탭이 저장한 상황은 `localStorage.setItem` 을 먼저 불러 흉내 낸다.
  1. granted: 저장소에 granted 를 먼저 쓴 뒤 `setItem` 스파이를 걸고 이벤트를 보내면 리스너가 `("granted", "other_tab")` 한 번 받고, `setItem` 스파이 호출 0, gtag 스크립트 하나가 실린다.
  2. denied: `("denied", "other_tab")` 한 번, `watchDataLayer()` 접근 0·gtag 스크립트 0, `setItem` 호출 0.
  3. 새 값 null, `"maybe"`, 다른 키(`muus.first_notice_at.v1` 에 `"granted"`): 리스너 호출 0, `getConsent()` 불변. `test.each` 로 묶는다.
  4. 해제 뒤: 돌려받은 함수를 부른 뒤 granted·denied 이벤트를 보내도 0건.
  5. 같은 리스너가 다른 탭 이벤트와 `setConsent` 를 섞어 받으면 `[["granted","other_tab"],["denied","this_tab"]]`.
  기존 「동의 변경 구독을 끊으면…」(`this_tab` 단언)와 겹치지 않게 5번이 출처 구분을 맡는다.
- 리스크: `MoveoutCalculator` 건너뛰기 판정과 `ConsentBanner` 포커스 이동이 단위·위젯 시험 없이 TC-i5-012 한 장면에만 기댄다. 대응: V7 이 새 시험 파일을 막으므로 구현 문서에 판정 규칙을 적고(3절 요점 3), 워커 자가검증에서 TC-012 의 `moveout_calc_complete` 0건 단언과 `h1` 포커스 단언이 각각 건너뛰기 가드와 포커스 이동을 지웠을 때 red 가 되는지 한 번씩 확인한다(revert-to-red).
- 리스크: 순서 가정(A5)이 깨지면 `granted` 재렌더가 표시보다 먼저 돌아 `moveout_calc_complete` 가 새어 나간다. 대응: 이 모듈의 리스너가 모듈 평가 때 달려 가장 먼저 돈다는 사실에 기댄다. 모듈 평가 순서를 바꾸는 import 재배치(예: `analytics` 를 지연 import)를 하지 않는다. TC-012 가 새면 red 로 잡는다.
- 리스크: 저장소가 막힌 브라우저는 `storage` 이벤트가 오지 않아 띠가 남고 따라잡지 못한다(ADR-0005 3절, 4차와 같은 동작). 대응 없음, 받아들인다.
- 리스크: `h1` 을 포커스하면 브라우저 기본 포커스 링이 보일 수 있다. 이 task 는 `h1` 모양을 못 고친다(`settlement-form.tsx` 는 TASK-1 몫, `moveout/page.tsx` 는 범위 밖 판단). 대응: 포커스 링이 거슬리면 후속 task 로 넘긴다.
- 리스크: 정산 입력 화면의 띠도 함께 닫혀 `consentDecided` 가 바뀌고 하단 바가 보일 수 있다(task Notes). 대응: 2차 시험이 이미 같은 탭 동의로 이 표시를 본다. 이번엔 다른 탭 동의 때도 같은 규칙이라 새 판정이 없다.
- 리스크: 탭 A 에서 이미 거절한 뒤 탭 B 가 동의하면 `storage` 이벤트가 `other_tab` granted 로 오고 구현은 따라잡는다(ADR 가 정함, AC 밖이라 TC 없음). 대응: 시험을 더하지 않고 Notes 에 남긴다.
- 공용 심볼 fan-in: graphify 가 이 세션에서 연결 실패(`CONNECTION_CLOSED`)라 쓰지 못했고, qmd 색인도 0건이라 Grep 으로 대신했다. 바뀌는 export 는 `onConsentChange` 의 리스너가 불리는 경우(`other_tab` 추가)뿐이고 시그니처는 그대로다. `apps/web` 안 호출처는 `components/moveout-calculator.tsx` 하나(기존)와 이 task 가 더하는 `consent-banner.tsx`, 시험 `lib/analytics.test.ts`·`test/acceptance/i5-consent-tab.test.ts` 이다. `ConsentBanner` 사용처는 `components/settlement/settlement-form.tsx`·`components/moveout-calculator.tsx` 둘이다. 대조군: 같은 Grep 이 호출된다고 아는 `ConsentBanner`(두 곳 사용)를 찾았다. 둘 다 5곳 이하라 batch 를 나누지 않는다. 기존 리스너는 인자 하나만 받아도 호환된다(TC-i5-013 이 단언).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration 메인이 task V1 손 명령(`emulators:exec … playwright test e2e/acceptance/i5-consent-tab.spec.ts`)을 직접 돌려 1 passed(래퍼 `--only` 는 spec 파일을 받지 않는다)<br>V2 충족 · integration `gate_verify.sh --only apps/web/test/acceptance/i5-consent-tab.test.ts` green<br>V3 충족 · unit `gate_verify.sh --only apps/web/lib/analytics.test.ts` green(25건)<br>V4 충족 · 메인이 task V4 손 명령 둘을 에뮬레이터 안에서 직접 돌림. Playwright 1~4차 47 passed, vitest 1~4차 12파일 18건 passed. 워커 단계에서 `rules`·`preregister`·`i2-pricing` 이 red 였던 것은 에뮬레이터 없이 돌린 탓이고 에뮬레이터 안에서는 green<br>V5 충족 · static `seo_static.py apps/web/out` rc=0 errors=0, `ui_lint.py apps/web` 종료 코드 0<br>V6 충족 · static `gate_verify.sh` 전체 `GATE_VERIFY_RESULT=green checks=6`(eslint·tsc·vitest·build·ci+build)<br>V7 충족 · static `git status` 에 앱 파일은 넷뿐(구현 문서·`.edit-scope.txt` 제외) | skip: `onConsentChange`·`ConsentBanner` 시그니처·props 변경 없음(부르는 경우만 `other_tab` 추가). graphify MCP 는 이 세션에서도 연결 실패. Grep 으로 본 `onConsentChange` 호출처는 앱 코드 셋(`analytics.ts`·`moveout-calculator.tsx`·`consent-banner.tsx`)과 시험 둘 | (a) `storage` 리스너 등록 조건을 뒤집어 끔 → `analytics.test.ts` granted·denied 다른 탭 알림 2건 red, TC-i5-013 red<br>(b) 값 가드를 지우고 저장소에 다시 쓰게 바꿈 → null·`maybe` 무시 2건과 재기록 없음 1건, 모두 3건 red<br>복원 뒤 둘 다 green<br>`MoveoutCalculator` 건너뛰기 가드와 `ConsentBanner` 포커스 이동은 revert-to-red 를 돌리지 않았다(TC-i5-012 green 은 메인이 확인). 코드 리뷰 근거: TC-i5-012 는 동의 전 입력을 넣고 「동의」 버튼에 포커스를 둔 채 탭 B 가 동의한다. 가드가 없으면 `sentSpansRef` 가 비어 있어 granted 재렌더의 calc 효과가 `moveout_calc_complete` 를 보내 86줄이 red, 포커스 이동이 없으면 띠가 사라질 때 포커스가 `body` 로 떨어져 87~96줄이 red 다 | 테스트: apps/web/lib/analytics.test.ts ← V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 2<br>테스트 이름: 제목 4개(test.each 템플릿 둘 포함) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 구현 문서 5절 목록에서 셋 뺌 — granted 때 gtag 스크립트 단언(V3 문구 밖, V1 이 받는다), denied 때 `dataLayer` 단언(`loadGtag` 가 동의 값을 다시 확인해 리스너를 망가뜨려도 결과가 같다), 5번 출처 섞어 받기(기존 「동의 변경 구독을 끊으면…」 의 `this_tab` 단언과 새 granted·denied `other_tab` 단언이 같은 변이를 이미 잡는다)<br>주석 문체: 직역·의인화·자리 0건(`moveout-calculator.tsx` 연결어미 뒤 쉼표 한 곳은 쓰는 중에 고침) |

## N. Notes

- 이 task 와 TASK-1 은 `apps/web/lib/analytics.ts` 를 함께 고친다. 이 task 는 `onConsentChange` 정의 아래 `storage` 리스너 블록과 139줄 주석만 건드리고 다음 달 함수 넷(205줄 이후)은 건드리지 않아 서로 병합 충돌이 나지 않아야 한다. 충돌이 나면 두 쪽 변경을 모두 살린다.
- 이번 증분에서 탭 A 가 거절한 뒤 탭 B 의 동의로 바뀌는 따라잡기는 시험이 없다. 다음 증분에서 TC 를 더할 후보다.
