<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-2
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
  - .planning/epics/multi-unit-utility-splitter-i6/tasks/TASK-2.md
  - .planning/epics/multi-unit-utility-splitter-i6/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 가격 화면 동의 띠와 다른 탭 동의 뒤 `pricing_view` 한 번 따라잡기(UX-i6-03)

이 PR 은 UI task 다. 화면 명세 UX-i6-03 이 있고 가격 화면 하단에 동의 띠가 새로 뜬다. 띠 부품·문구·Key 는 2차 그대로다(새 Key 없음).

## 판정 요약

- 만드는 것: `sendPricingPageView(source, now?)` 에 지금 마운트 노출 묶음을 옮기고, `PricingView` 는 마운트 때 동의가 granted 면 부르고, 다른 탭 granted 를 받으면 아직 안 보낸 방문에 한 번 부른다. `/pricing` 하단에 `BottomDock` 안 `ConsentBanner`(기본 문구)를 붙인다.
- 지금 판정할 것(task V·brief 와 다르게 가는 것은 없다. 아래는 관습적 선택이다):
  - 보냈는지 표시는 `useRef` 하나로 마운트 노출과 다른 탭 따라잡기가 함께 쓴다. 그래서 개발 모드 이중 effect 에서도 묶음이 한 번만 나간다(5차까지는 개발 모드에서 두 번 나갔다. 운영 빌드 동작은 같다).
  - 띠 문구는 기본 `dataNote`(「호실 이름과 눈금은 이 브라우저에만 저장됩니다.」)를 그대로 쓴다. context 사본 4절이 「문구는 기본 `dataNote` 그대로」 라고 정했다. 가격 화면에는 호실 입력이 없어 문장이 어색할 수 있으나 문구 변경은 이 task 범위 밖(`consent-banner.tsx` 제외)이다.
  - `h1` 에 `tabIndex={-1}` 을 미리 달지 않았다. `ConsentBanner` 가 포커스를 옮길 때 없으면 단다(TC-007 green 으로 확인).
  - 작은 변경 예외: 바꾼 파일이 셋(소스 둘, 옆 단위 시험 하나)이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다.
- 남은 위험: 저장소가 막힌 브라우저에서는 `storage` 이벤트가 오지 않아 띠가 남고 따라잡지 못한다(ADR-0006 3절 Risks). 같은 탭 띠 동의는 2차 그대로 그 방문의 노출을 따라잡지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `onConsentChange`·`ConsentOrigin`·`getConsent` 는 5차 그대로 쓴다(`lib/analytics.ts` 153·116행). 다른 탭 granted 면 리스너보다 먼저 `loadGtag()` 가 돈다.
- A2: 묶음 순서는 5차 마운트 그대로다(`pricing_view` → `next_month_pricing_view` → `moveout_pricing_view` → `moveout_calc_pricing_view`).
- A3: `sendPricingPageView` 는 동의를 다시 보지 않는다. `track` 이 동의 전·거절이면 버린다(TC-008).
- A4: graphify MCP 가 연결 실패라 관계 질의는 못 했다. 영향 파일은 단일 파일 Read·Grep 으로 확인했다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/components/pricing-view.tsx` | 수정 | 스텁 `sendPricingPageView` 본문, 마운트 effect·`onConsentChange` 구독과 `sentRef` |
| `apps/web/app/pricing/page.tsx` | 수정 | `main` 끝에 `<BottomDock><ConsentBanner /></BottomDock>` |
| `apps/web/components/pricing-view.test.ts` | 신규 | Strict Mode 마운트 한 번, 다른 탭 동의 따라잡기 한 번, 같은 탭·거절 무시 |

**손대지 말 것**: `lib/analytics.ts`, `components/consent-banner.tsx`, `components/settlement/bottom-dock.tsx`, `components/pricing/prereg-form.tsx`, `lib/ux-keys.ts`, 가격 화면 title·description·h1, 인수 시험.

## 3. batch

- batch 1(커밋 하나): 위 세 파일.

## 4. 검증 매핑

| V | 확인 방법 | 결과 |
|---|---|---|
| V1 | `npx firebase-tools emulators:exec ... "cd apps/web && npx playwright test e2e/acceptance/i6-pricing-consent.spec.ts"` | 1 passed |
| V2 | `gate_verify.sh --only apps/web/test/acceptance/i6-pricing-consent.test.ts` | `GATE_PARTIAL_RESULT=green` |
| V3 | Playwright `e2e/acceptance --grep-invert TC-...-i6-00[1-6]` / vitest `test/acceptance --exclude i6-history-door` | 56 passed / 15 파일 24 passed |
| V4 | `apps/web/out/pricing.html` 의 `<h1` 1개, title 「구독 안내 - 호실 공과금 정산기」. 마운트 effect 는 `sendPricingPageView` 만 부른다 | 확인 |
| V5 | `seo_static.py` / `ui_lint.py apps/web` | `errors=0 warnings=0` rc 0 / rc 0 |
| V6 | `gate_verify.sh --base origin/epic/multi-unit-utility-splitter-i6` | `GATE_VERIFY_RESULT=green checks=6` |
| V7 | `git diff --name-only` | 위 세 파일과 이 구현 문서 |

## 6. 자가검증 기록

### batch 1

- 테스트: `apps/web/components/pricing-view.test.ts` 의 4건(「동의한 방문은 개발 모드 이중 실행으로 그리고 다시 그려도 가격 화면 노출을 한 번만 보낸다」, 「동의를 정하지 않고 연 화면은 마운트 때 보내지 않고 다른 탭 동의 때 그 방문의 source 로 한 번 따라잡는다」, 「같은 탭 띠에서 동의하면 그 방문의 노출을 따라잡지 않는다」, 「다른 탭에서 거절하면 아무 이벤트도 보내지 않는다」).
- 빨간불 확인: 다른 탭 리스너의 `if (sentRef.current) return;` 줄을 Edit 로 잠시 빼고 `--only apps/web/components/pricing-view.test.ts` 를 돌리면 따라잡기 시험이 묶음 두 번으로 red(1 failed | 3 passed)였다. 줄을 되돌린 뒤 green.
- 게이트: `GATE_VERIFY_RESULT=green checks=6`. 첫 실행은 작업 트리에 `node_modules` 가 없어 `npm ci --prefer-offline` 이 출력 없이 134 로 끝났고, 같은 실행 마지막 게이트의 `npm --prefix apps/web ci` 가 설치한 뒤 다시 돌려 green 이 됐다.
- 화면: `web_shot.py` 로 `/pricing`·`/pricing?source=moveout` 375·1280·다크 6장 모두 통과(넘침 없음, 첫 로드 스크롤 0, 콘솔 오류 0). 375 폭에서 띠가 하단에 붙고 「출시 알림 신청」 버튼과 이메일 쓰임 문장이 띠 위에 보인다.
