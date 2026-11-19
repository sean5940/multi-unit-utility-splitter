<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261119
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0008, UXDR-0008]
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0008 6절 `lib/consent-layout.ts` 시그니처 스텁과 이번 에픽 UX Key 상수 13개 더하기

## 1. 목적

이번 에픽 인수 시험이 import 하는 새 모듈 `apps/web/lib/consent-layout.ts`(`ConsentLayout`·`CONSENT_LAYOUT_ATTR`·`consentLayoutFor`·`applyConsentLayout`·`CONSENT_BOOT_SCRIPT`·`scrollCompensation`·`useRootSizeVar`)를 타입 기본값을 돌려주는 스텁으로 만들고, `lib/ux-keys.ts` 에 이번 에픽 Key 13개를 더하고, `lib/site.ts` 에 `SERVICE_NAME` 을 내보낸다. 인수 시험은 QA 소유 경로라 이 task 가 쓰지 않고 TASK-0d(QA)가 이 스텁과 새 Key 이름 위에 쓴다.

- 연결되는 brief 능력: ADR-0008 6절 공개 API 시그니처(`lib/consent-layout.ts`·`lib/site.ts`·`lib/ux-keys.ts` 부분), `ux/keys.md`(brief 4.1~4.3절 Key 표).
- 끝나면: 인수 시험이 import 할 새 export 가 모두 컴파일되고 스텁 기본값을 돌려주며 `uxKeys` 에 `epic2026111901SiteName` 등 13개가 있다. 화면 모습·동작·이벤트는 7차 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/lib/consent-layout.ts`: context 사본 2절 시그니처 그대로, 본문은 context 사본 1절 「스텁 규칙」 의 기본값. `Consent` 타입은 `lib/analytics.ts` 에서 가져온다. 화면 코드 어디에서도 아직 부르지 않는다.
  - `apps/web/lib/site.ts`: `export const SERVICE_NAME = SITE_NAME` 한 줄을 더한다(값 「호실 공과금 정산기」). `SITE_NAME` 과 `siteUrl` 은 그대로 둔다.
  - `apps/web/lib/ux-keys.ts`: 이번 에픽 Key 13개를 레지스트리 순서대로 맨 끝에 더한다(context 사본 3절 목록과 이름). 1~7차 항목은 그대로 둔다. 머리 주석의 개수 글도 맞춘다.
  - 옆 단위 시험: `apps/web/lib/ux-keys.test.ts` 를 일곱 묶음(2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개, 이번 13개)과 전체 123개로 세게 고친다. 지금 「이번」 묶음(7차)은 「7차」 로 이름만 바꾸고 기대값은 그대로 둔다. `apps/web/lib/consent-layout.test.ts` 는 이 task 에서 만들지 않는다(TASK-2 가 본문을 채우며 더한다).
- 명시적 제외 (non-goals): 화면 부품(`components/**`·`app/**`)과 `globals.css`(TASK-1·TASK-2), `lib/theme.ts`(TASK-1), 인수 시험과 시험 설정(QA, TASK-0d), CI 정의(인프라, TASK-0c), 패키지 추가, `ultra.config.json`.
- 건드리면 회귀 나는 것: `uxKeys` 1~7차 이름·값, 1~7차 인수 시험(지금 green), `SITE_NAME` 을 쓰는 메타·사이트맵·`lib/site.test.ts`.

## 3. 의존성

- 선행 task: 없음(lite 경로의 TASK-0a 는 deps 가 없다).
- 외부 자원·결정: ADR-0008 6절, `ux/keys.md`(brief 4.1~4.3절 Key 표).

## 4. 검증 기준

- [ ] V1 (static): `cd apps/web && npm ci --prefer-offline` 뒤 `cd apps/web && npx eslint .` 와 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다(1~7차 인수 시험 파일도 타입 검사에 든다).
- [ ] V2 (unit, 인수 시험을 CI 필수 체크에서 빼는 명령, plan-infra-07): ADR-0008 7절 CIC-0030 명령 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --exclude 'e2e/**' --reporter=default --reporter=json --outputFile.json=.ultra-test-report.json` 이 종료 코드 0 이고 `apps/web/test/acceptance/`·`apps/web/e2e/` 아래 시험을 하나도 돌리지 않는다. 고친 `lib/ux-keys.test.ts` 가 전체 123개, 2차 53개, 3차 38개, 4차 8개, 5차 2개, 6차 6개, 7차 3개, 이번 13개(화면 01 8개·02 3개·03 2개)와 이번 13개의 이름 목록·순서(context 사본 3절), 이름 규칙(`epic2026111901SiteName` 꼴), 값 중복 없음을 본다.
- [ ] V3 (static): `npm --prefix apps/web ci && npm --prefix apps/web run build`(ADR-0008 7절 CIC-0031, release.json `build.command`)가 종료 코드 0 이다.
- [ ] V4: `apps/web/lib/consent-layout.ts` 의 export 이름·타입이 context 사본 2절과 같고 본문이 context 사본 1절 「스텁 규칙」 의 기본값이다(`consentLayoutFor` → 늘 `'pending'`, `applyConsentLayout` → 아무것도 하지 않음, `CONSENT_BOOT_SCRIPT` → 빈 글자, `scrollCompensation` → `0`, `useRootSizeVar` → 아무것도 하지 않음). `CONSENT_LAYOUT_ATTR` 는 `'data-consent'` 다. `git grep -n "consent-layout" -- apps/web/app apps/web/components` 의 결과가 없다(화면이 아직 부르지 않는다).
- [ ] V5: `git diff --name-only epic/epic-20261119...HEAD` 의 경로가 `apps/web/lib/consent-layout.ts`·`apps/web/lib/site.ts`·`apps/web/lib/ux-keys.ts`·`apps/web/lib/ux-keys.test.ts` 뿐이다(`apps/web/app/`·`apps/web/components/`·`apps/web/test/`·`apps/web/e2e/`·`.github/`·`apps/web/package.json` 이 없다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`
- 원문 사본: `../context/TASK-0a.md`(스텁 규칙, ADR-0008 6절 전문, Key 이름 규칙과 13개 목록).
- lite 경로는 TASK-0a 가 인수 시험도 쓰는 것이 기본이지만 1~7차 에픽처럼 인수 시험 경로가 `owns.qa.source` 에 들어 TASK-0d(QA)가 쓴다(INDEX N절).
- 새 화면 부품(`SiteHeader`·`PageShell`·`ActionBar`)은 인수 시험이 import 하지 않아(DOM 으로만 본다) 이 task 에서 만들지 않는다. `lib/theme.ts` 도 시험이 import 하지 않는다.
- ADR 6절은 `lib/site.ts` 를 「새로」 라고 적었지만 파일과 같은 값의 상수 `SITE_NAME` 이 이미 있다. ADR 괄호 글(같은 값의 상수가 이미 있으면 그것을 내보낸다)대로 `SERVICE_NAME` 을 같은 값으로 더한다.
