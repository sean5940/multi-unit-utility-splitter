import {
  expect,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Locator,
  type Page,
} from "@playwright/test";
import { SETTLEMENT_STORAGE_KEY } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";

// 화면 요소는 data-ux-key 속성(uxKeys 상수 값)으로 찾는다
export const K = {
  nextMonth: uxKeys.multiUnitUtilitySplitter01NextMonth,
  billTotal: uxKeys.multiUnitUtilitySplitter01BillTotal,
  billUsage: uxKeys.multiUnitUtilitySplitter01BillUsage,
  methodProportional: uxKeys.multiUnitUtilitySplitter01MethodProportional,
  methodEqual: uxKeys.multiUnitUtilitySplitter01MethodEqual,
  methodCommon: uxKeys.multiUnitUtilitySplitter01MethodCommon,
  unitRow: uxKeys.multiUnitUtilitySplitter01UnitRow,
  unitPrev: uxKeys.multiUnitUtilitySplitter01UnitPrev,
  unitCurr: uxKeys.multiUnitUtilitySplitter01UnitCurr,
  resultRatio: uxKeys.multiUnitUtilitySplitter01ResultRatio,
  resultAmount: uxKeys.multiUnitUtilitySplitter01ResultAmount,
  commonShare: uxKeys.multiUnitUtilitySplitter01CommonShare,
  unitAdd: uxKeys.multiUnitUtilitySplitter01UnitAdd,
  readingError: uxKeys.multiUnitUtilitySplitter01ReadingError,
  usageSumError: uxKeys.multiUnitUtilitySplitter01UsageSumError,
  noticeOpen: uxKeys.multiUnitUtilitySplitter01NoticeOpen,
  consentReject: uxKeys.multiUnitUtilitySplitter01ConsentReject,
  limitDialog: uxKeys.multiUnitUtilitySplitter01LimitDialog,
  limitPriceMonthly: uxKeys.multiUnitUtilitySplitter01LimitPriceMonthly,
  limitPriceYearly: uxKeys.multiUnitUtilitySplitter01LimitPriceYearly,
  limitStartMonthly: uxKeys.multiUnitUtilitySplitter01LimitStartMonthly,
  limitStartYearly: uxKeys.multiUnitUtilitySplitter01LimitStartYearly,
  limitClose: uxKeys.multiUnitUtilitySplitter01LimitClose,
  noticeBack: uxKeys.multiUnitUtilitySplitter02NoticeBack,
  noticeCard: uxKeys.multiUnitUtilitySplitter02NoticeCard,
  noticeCopy: uxKeys.multiUnitUtilitySplitter02NoticeCopy,
  noticeCopied: uxKeys.multiUnitUtilitySplitter02NoticeCopied,
  noticeCopyError: uxKeys.multiUnitUtilitySplitter02NoticeCopyError,
  noticePrint: uxKeys.multiUnitUtilitySplitter02NoticePrint,
  comingSoon: uxKeys.multiUnitUtilitySplitter03ComingSoon,
  preregEmail: uxKeys.multiUnitUtilitySplitter03PreregEmail,
  preregSubmit: uxKeys.multiUnitUtilitySplitter03PreregSubmit,
  preregError: uxKeys.multiUnitUtilitySplitter03PreregError,
  preregOffline: uxKeys.multiUnitUtilitySplitter03PreregOffline,
  preregDone: uxKeys.multiUnitUtilitySplitter03PreregDone,
} as const;

export const FIRST_NOTICE_KEY = "muus.first_notice_at.v1";

// 이벤트가 「나지 않는다」 를 보기 전에 기다리는 시간
export const EVENT_SETTLE_MS = 1000;

export function byKey(scope: Page | Locator, key: string): Locator {
  return scope.locator(`[data-ux-key="${key}"]`);
}

// 요소가 보이는지 먼저 기대한 뒤 누른다. 요소가 없으면 동작 시간 초과가 아니라
// 기대 실패로 지게 하려는 것이다(red-first 가 assertion 실패로만 지게).
export async function clickVisible(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
  await locator.click();
}

export async function fillVisible(
  locator: Locator,
  value: string,
): Promise<void> {
  await expect(locator).toBeVisible();
  await locator.fill(value);
}

export async function acceptConsent(page: Page): Promise<void> {
  await clickVisible(page.locator('[data-sdlc-consent="accept"]'));
}

// 호실 줄을 count 개가 될 때까지 「호실 추가」 로 늘린다
export async function ensureUnitRows(page: Page, count: number): Promise<void> {
  const rows = byKey(page, K.unitRow);
  await expect(rows.first()).toBeVisible();
  for (let i = 0; i < count && (await rows.count()) < count; i += 1) {
    await clickVisible(byKey(page, K.unitAdd));
  }
  await expect(rows).toHaveCount(count);
}

// AC-001 입력: 총액 90000, 세 호실 지난달 1000·1000·1000, 이번 달 1100·1150·1200, 사용량 비례
export const TC001_UNITS = [
  { prev: "1000", curr: "1100" },
  { prev: "1000", curr: "1150" },
  { prev: "1000", curr: "1200" },
];

export async function enterTc001(page: Page): Promise<void> {
  await ensureUnitRows(page, 3);
  await fillVisible(byKey(page, K.billTotal), "90000");
  await clickVisible(byKey(page, K.methodProportional));
  const rows = byKey(page, K.unitRow);
  for (const [index, unit] of TC001_UNITS.entries()) {
    await fillVisible(byKey(rows.nth(index), K.unitPrev), unit.prev);
    await fillVisible(byKey(rows.nth(index), K.unitCurr), unit.curr);
  }
}

// 탭을 닫기 전에 완결된 정산이 저장소에 써질 때까지 기다린다.
// 저장이 렌더 뒤에 늦게 일어나는 구현에서 닫는 순간 저장을 잃지 않게 하려는 것이다.
export async function waitForSavedSettlement(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate((key) => localStorage.getItem(key), SETTLEMENT_STORAGE_KEY),
    )
    .not.toBeNull();
}

// TC-001 결과를 만들고 「안내문 만들기」 로 /notice 에 간다
export async function openNoticeWithTc001(page: Page): Promise<void> {
  await page.goto("/");
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
}

export interface AnalyticsEntry {
  page: Page;
  entry: unknown;
}

export interface AnalyticsTracker {
  // dataLayer 에 들어간 항목(페이지 이동 뒤에도 남는다)
  entries: AnalyticsEntry[];
  // googletagmanager.com 으로 나가려다 막힌 요청 주소
  blockedRequests: string[];
}

// googletagmanager.com 요청을 가로채 막고 window.dataLayer 에 들어가는 항목을 기록한다.
// 기록은 페이지 밖(시험 쪽)에 쌓여서 전체 페이지 이동 뒤에도 앞 항목을 볼 수 있다.
export async function trackAnalytics(
  context: BrowserContext,
): Promise<AnalyticsTracker> {
  const tracker: AnalyticsTracker = { entries: [], blockedRequests: [] };
  await context.route(/googletagmanager\.com/, async (route) => {
    tracker.blockedRequests.push(route.request().url());
    await route.abort();
  });
  await context.exposeBinding(
    "__muusRecordAnalytics",
    (source, entry: unknown) => {
      tracker.entries.push({ page: source.page, entry });
    },
  );
  await context.addInitScript(() => {
    type Recorder = (entry: unknown) => void;
    const record = (item: unknown) => {
      const recorder = (
        window as unknown as { __muusRecordAnalytics?: Recorder }
      ).__muusRecordAnalytics;
      if (!recorder) return;
      const isListLike =
        typeof item === "object" && item !== null && "length" in item;
      const entry = isListLike ? Array.from(item as ArrayLike<unknown>) : item;
      try {
        recorder(JSON.parse(JSON.stringify(entry)));
      } catch {
        // 직렬화할 수 없는 항목은 기록하지 않는다
      }
    };
    const wrap = (value: unknown) => {
      if (!Array.isArray(value)) return value;
      for (const item of value) record(item);
      const originalPush = value.push;
      Object.defineProperty(value, "push", {
        configurable: true,
        writable: true,
        value(...items: unknown[]) {
          for (const item of items) record(item);
          return originalPush.apply(value, items);
        },
      });
      return value;
    };
    let current: unknown;
    Object.defineProperty(window, "dataLayer", {
      configurable: true,
      get: () => current,
      set: (value: unknown) => {
        current = wrap(value);
      },
    });
  });
  return tracker;
}

// ['event', name, params] 항목의 params 를 모은다. page 를 주면 그 페이지 항목만 본다.
export function eventParams(
  tracker: AnalyticsTracker,
  name: string,
  page?: Page,
): unknown[] {
  return tracker.entries
    .filter((item) => !page || item.page === page)
    .map((item) => item.entry)
    .filter(
      (entry): entry is unknown[] =>
        Array.isArray(entry) && entry[0] === "event" && entry[1] === name,
    )
    .map((entry) => entry[2]);
}

export async function readDataLayer(page: Page): Promise<unknown> {
  return page.evaluate(
    () => (window as unknown as { dataLayer?: unknown }).dataLayer,
  );
}

// 뷰포트·권한 등 설정의 use 값을 그대로 받는 새 컨텍스트에 기록 도구를 붙인다
export async function newTrackedContext(
  browser: Browser,
  options: BrowserContextOptions = {},
): Promise<{
  context: BrowserContext;
  page: Page;
  tracker: AnalyticsTracker;
}> {
  const context = await browser.newContext(options);
  const tracker = await trackAnalytics(context);
  const page = await context.newPage();
  return { context, page, tracker };
}

// 클립보드 쓰기를 브라우저가 거절하는 상태를 만든다
export async function denyClipboardWrite(
  context: BrowserContext,
): Promise<void> {
  await context.addInitScript(() => {
    if (navigator.clipboard) {
      Object.defineProperty(navigator.clipboard, "writeText", {
        configurable: true,
        value: () =>
          Promise.reject(
            new DOMException("Write permission denied.", "NotAllowedError"),
          ),
      });
    }
    document.execCommand = () => false;
  });
}

export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}
