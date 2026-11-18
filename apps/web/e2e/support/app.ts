import { readFile } from "node:fs/promises";
import {
  expect,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Download,
  type ElementHandle,
  type Locator,
  type Page,
} from "@playwright/test";
import { SETTLEMENT_STORAGE_KEY } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { BASE_INPUT } from "../../test/acceptance/support/i2-base";
import { DAYS_INPUT, METER_INPUT } from "../../test/acceptance/support/i3-base";
import { TWO_MONTH_INPUT } from "../../test/acceptance/support/i4-base";

// 화면 요소는 data-ux-key 속성(uxKeys 상수 값)으로 찾는다
export const K = {
  nextMonth: uxKeys.multiUnitUtilitySplitterI201NextMonth,
  billTotal: uxKeys.multiUnitUtilitySplitterI201BillTotal,
  billUsage: uxKeys.multiUnitUtilitySplitterI201BillUsage,
  methodProportional: uxKeys.multiUnitUtilitySplitterI201MethodProportional,
  methodEqual: uxKeys.multiUnitUtilitySplitterI201MethodEqual,
  methodCommon: uxKeys.multiUnitUtilitySplitterI201MethodCommon,
  unitRow: uxKeys.multiUnitUtilitySplitterI201UnitRow,
  unitPrev: uxKeys.multiUnitUtilitySplitterI201UnitPrev,
  unitCurr: uxKeys.multiUnitUtilitySplitterI201UnitCurr,
  resultRatio: uxKeys.multiUnitUtilitySplitterI201ResultRatio,
  resultAmount: uxKeys.multiUnitUtilitySplitterI201ResultAmount,
  commonShare: uxKeys.multiUnitUtilitySplitterI201CommonShare,
  unitAdd: uxKeys.multiUnitUtilitySplitterI201UnitAdd,
  readingError: uxKeys.multiUnitUtilitySplitterI201ReadingError,
  usageSumError: uxKeys.multiUnitUtilitySplitterI201UsageSumError,
  noticeOpen: uxKeys.multiUnitUtilitySplitterI201NoticeOpen,
  consentReject: uxKeys.multiUnitUtilitySplitterI201ConsentReject,
  limitDialog: uxKeys.multiUnitUtilitySplitterI201LimitDialog,
  limitPriceMonthly: uxKeys.multiUnitUtilitySplitterI201LimitPriceMonthly,
  limitPriceYearly: uxKeys.multiUnitUtilitySplitterI201LimitPriceYearly,
  limitStartMonthly: uxKeys.multiUnitUtilitySplitterI201LimitStartMonthly,
  limitStartYearly: uxKeys.multiUnitUtilitySplitterI201LimitStartYearly,
  limitClose: uxKeys.multiUnitUtilitySplitterI201LimitClose,
  fileExport: uxKeys.multiUnitUtilitySplitterI201FileExport,
  fileImport: uxKeys.multiUnitUtilitySplitterI201FileImport,
  importDone: uxKeys.multiUnitUtilitySplitterI201ImportDone,
  importError: uxKeys.multiUnitUtilitySplitterI201ImportError,
  totalAmount: uxKeys.multiUnitUtilitySplitterI201TotalAmount,
  billMonth: uxKeys.multiUnitUtilitySplitterI201BillMonth,
  utilityElectric: uxKeys.multiUnitUtilitySplitterI201UtilityElectric,
  unitName: uxKeys.multiUnitUtilitySplitterI201UnitName,
  noticeBack: uxKeys.multiUnitUtilitySplitterI202NoticeBack,
  noticeCard: uxKeys.multiUnitUtilitySplitterI202NoticeCard,
  noticeCopy: uxKeys.multiUnitUtilitySplitterI202NoticeCopy,
  noticeCopied: uxKeys.multiUnitUtilitySplitterI202NoticeCopied,
  noticeCopyError: uxKeys.multiUnitUtilitySplitterI202NoticeCopyError,
  noticePrint: uxKeys.multiUnitUtilitySplitterI202NoticePrint,
  copyFallback: uxKeys.multiUnitUtilitySplitterI202CopyFallback,
  comingSoon: uxKeys.multiUnitUtilitySplitterI203ComingSoon,
  preregEmail: uxKeys.multiUnitUtilitySplitterI203PreregEmail,
  preregSubmit: uxKeys.multiUnitUtilitySplitterI203PreregSubmit,
  preregError: uxKeys.multiUnitUtilitySplitterI203PreregError,
  preregSaveError: uxKeys.multiUnitUtilitySplitterI203PreregSaveError,
  preregDone: uxKeys.multiUnitUtilitySplitterI203PreregDone,
  planSelected: uxKeys.multiUnitUtilitySplitterI203PlanSelected,
  planMonthly: uxKeys.multiUnitUtilitySplitterI203PlanMonthly,
  planYearly: uxKeys.multiUnitUtilitySplitterI203PlanYearly,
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

// 5차 다음 달 정산 고리 화면 요소. 속성 이름은 Key 끝 이름을 camelCase 로 쓴 것이다
export const K5 = {
  prevTotalHint: uxKeys.multiUnitUtilitySplitterI501PrevTotalHint,
  totalWait: uxKeys.multiUnitUtilitySplitterI501TotalWait,
} as const;

// 새 페이지에서 기준 입력을 계산해 저장소에 남긴 뒤 그 페이지를 닫는다(탭을 닫는 것과 같다).
// 기다리는 것은 입력 Key 와 2차 결과 Key 뿐이다
export async function saveBaseSettlement(
  context: BrowserContext,
): Promise<void> {
  const page = await context.newPage();
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await waitForSavedSettlement(page);
  await page.close();
}

// 같은 컨텍스트의 새 페이지로 / 를 열어 「다음 달 정산 시작」 을 누르고 그 페이지를 돌려준다
export async function openNextMonth(context: BrowserContext): Promise<Page> {
  const page = await context.newPage();
  await page.goto("/");
  await clickVisible(byKey(page, K.nextMonth));
  return page;
}

export interface PrintRecord {
  // window.print 가 불린 횟수(이 페이지 로드 안)
  calls: number;
  // 부를 때마다 그 순간 dataLayer 에 있던 ['event', name, params] 항목
  seenEvents: unknown[][][];
}

// window.print 를 호출 기록 함수로 바꾼다. 페이지를 새로 열 때마다 기록은 0 에서 시작한다
export async function recordPrint(scope: BrowserContext | Page): Promise<void> {
  await scope.addInitScript(() => {
    const target = window as unknown as {
      dataLayer?: unknown[];
      __muusPrint: { calls: number; seenEvents: unknown[][][] };
    };
    target.__muusPrint = { calls: 0, seenEvents: [] };
    window.print = () => {
      const events = (target.dataLayer ?? [])
        .map((item) =>
          typeof item === "object" && item !== null && "length" in item
            ? Array.from(item as ArrayLike<unknown>)
            : item,
        )
        .filter(
          (entry): entry is unknown[] =>
            Array.isArray(entry) && entry[0] === "event",
        );
      target.__muusPrint.calls += 1;
      target.__muusPrint.seenEvents.push(
        JSON.parse(JSON.stringify(events)) as unknown[][],
      );
    };
  });
}

export async function readPrintRecord(page: Page): Promise<PrintRecord> {
  return page.evaluate(
    () =>
      (window as unknown as { __muusPrint?: PrintRecord }).__muusPrint ?? {
        calls: 0,
        seenEvents: [],
      },
  );
}

// 6차 이력 입구·이력 안내 창 요소. 속성 이름은 화면 번호와 Key 끝 이름을 camelCase 로 쓴 것이다
export const K6 = {
  door01: uxKeys.multiUnitUtilitySplitterI601HistoryDoor,
  title01: uxKeys.multiUnitUtilitySplitterI601HistoryTitle,
  desc01: uxKeys.multiUnitUtilitySplitterI601HistoryDesc,
  door02: uxKeys.multiUnitUtilitySplitterI602HistoryDoor,
  title02: uxKeys.multiUnitUtilitySplitterI602HistoryTitle,
  desc02: uxKeys.multiUnitUtilitySplitterI602HistoryDesc,
} as const;

// 이력 입구를 누른 시각을 담는 세션 표지(ADR-0006 6절). 구현 상수를 가져오지 않고 원문 글자를 둔다
export const HISTORY_CLICK_SESSION_KEY = "muus.history_door_click.v1";

// 6차 이력 입구 시험의 준비 도우미. 기다리는 요소는 입력 Key 와 2차 결과 Key 뿐이고
// 입구·창 머리 문구·이벤트·세션 표지는 단언하지도 기다리지도 않는다(테스트 계획 1절)

// / 에서 기준 입력을 계산한다(동의 처리는 부르는 쪽이 먼저 한다)
export async function computeBaseInput(page: Page): Promise<void> {
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
}

// 계산한 페이지가 저장을 마치면 닫고 같은 컨텍스트의 새 페이지로 / 를 열어
// 「다음 달 정산 시작」 을 누른 페이지를 돌려준다(테스트 계획 1절)
export async function closeAndOpenNextMonth(
  context: BrowserContext,
  page: Page,
): Promise<Page> {
  await waitForSavedSettlement(page);
  await page.close();
  return openNextMonth(context);
}

// 계산한 화면에서 「안내문 만들기」 로 /notice 에 간다
export async function goToNotice(page: Page): Promise<void> {
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
}

// 호실 순서(0: 101호, 1: 102호, 2: 201호)의 안내문 카드에서 「문자 복사」 를 누른다
export async function copyNoticeCard(page: Page, index: number): Promise<void> {
  await clickVisible(byKey(byKey(page, K.noticeCard).nth(index), K.noticeCopy));
}

// 구독 안내 창 틀(2차 한도 창과 같은 부품)
export function subscribeDialog(page: Page): Locator {
  return page.getByRole("dialog").and(byKey(page, K.limitDialog));
}

// 지금 포커스가 있는 요소의 data-ux-key(없으면 null)
export async function activeUxKey(page: Page): Promise<string | null> {
  return page.evaluate(
    () => document.activeElement?.getAttribute("data-ux-key") ?? null,
  );
}

// 세션 표지(이력 입구를 누른 시각)를 읽는다
export async function readHistoryClickMarker(
  page: Page,
): Promise<string | null> {
  return page.evaluate(
    (key) => sessionStorage.getItem(key),
    HISTORY_CLICK_SESSION_KEY,
  );
}

// 7차 달 중간 입구·창 머리 문구 요소. 속성 이름은 Key 끝 이름을 camelCase 로 쓴 것이다
export const K7 = {
  door: uxKeys.multiUnitUtilitySplitterI701MidmonthDoor,
  title: uxKeys.multiUnitUtilitySplitterI701MidmonthTitle,
  desc: uxKeys.multiUnitUtilitySplitterI701MidmonthDesc,
} as const;

// 달 중간 입구를 누른 시각을 담는 세션 표지(ADR-0007 6절). 구현 상수를 가져오지 않고 원문 글자를 둔다
export const MIDMONTH_CLICK_SESSION_KEY = "muus.midmonth_door_click.v1";

// 7차 시험의 준비 도우미. 단언하지 않는다. 입구가 있는지(toHaveCount)는 부르는 시험이 먼저 단언한다

// 입구가 보이도록 스크롤한다(이미 보이면 스크롤하지 않는다)
export async function scrollToMidmonthDoor(page: Page): Promise<void> {
  await byKey(page, K7.door).scrollIntoViewIfNeeded();
}

// 세션 표지(달 중간 입구를 누른 시각)를 읽는다
export async function readMidmonthClickMarker(
  page: Page,
): Promise<string | null> {
  return page.evaluate(
    (key) => sessionStorage.getItem(key),
    MIDMONTH_CLICK_SESSION_KEY,
  );
}

// 포커스가 그 data-ux-key 요소에 올 때까지 Tab 을 limit 번 안에서 누른다
export async function tabUntil(
  page: Page,
  key: string,
  limit: number,
): Promise<void> {
  for (let i = 0; i < limit; i += 1) {
    if ((await activeUxKey(page)) === key) return;
    await page.keyboard.press("Tab");
  }
}

// 2차 기준 입력(BASE_INPUT)을 화면에 넣는다. 결과는 입력칸에 미리 쓰지 않는다
export async function enterBaseInput(page: Page): Promise<void> {
  await ensureUnitRows(page, BASE_INPUT.units.length);
  await fillVisible(byKey(page, K.billMonth), BASE_INPUT.month);
  await clickVisible(byKey(page, K.utilityElectric));
  await fillVisible(byKey(page, K.billTotal), String(BASE_INPUT.billTotal));
  await clickVisible(byKey(page, K.methodProportional));
  const rows = byKey(page, K.unitRow);
  for (const [index, unit] of BASE_INPUT.units.entries()) {
    await fillVisible(byKey(rows.nth(index), K.unitName), unit.name);
    await fillVisible(byKey(rows.nth(index), K.unitPrev), String(unit.prev));
    await fillVisible(byKey(rows.nth(index), K.unitCurr), String(unit.curr));
  }
}

// 기준 입력의 결과를 만들고 「안내문 만들기」 로 /notice 에 간다
export async function openNoticeWithBase(page: Page): Promise<void> {
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
}

// 호실 4개에서 「호실 추가」 를 눌러 한도 창을 띄우고 그 창을 돌려준다
export async function openLimitDialog(page: Page): Promise<Locator> {
  await ensureUnitRows(page, 4);
  await clickVisible(byKey(page, K.unitAdd));
  const dialog = page.getByRole("dialog").and(byKey(page, K.limitDialog));
  await expect(dialog).toBeVisible();
  return dialog;
}

export interface FilePayload {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

const SETTLEMENT_FILE_FORMAT = "hosil-utility-split/settlement";

function settlementFileOf(settlement: unknown): FilePayload {
  const content = {
    format: SETTLEMENT_FILE_FORMAT,
    version: 1,
    exportedAt: "2026-11-17T00:00:00.000Z",
    settlement,
  };
  return {
    name: "공과금정산-2026-11.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(content, null, 2)),
  };
}

// 기준 입력을 담은 정산 파일. 구현의 직렬화 함수를 거치지 않고 글자를 그대로 쓴다
export function baseSettlementFile(): FilePayload {
  return settlementFileOf(BASE_INPUT);
}

// 표지와 판은 맞고 settlement 에서 호실 목록만 뺀 파일
export function fileWithoutUnits(): FilePayload {
  const { month, utility, billTotal, billUsage, method } = BASE_INPUT;
  return settlementFileOf({ month, utility, billTotal, billUsage, method });
}

// 이 정산기가 내보낸 파일이 아닌 메모 파일
export function memoTextFile(): FilePayload {
  return {
    name: "memo.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("101호 1100"),
  };
}

// 「정산 파일 불러오기」 를 눌러 파일 선택창에 파일을 넣는다
export async function importSettlementFile(
  page: Page,
  file: FilePayload,
): Promise<void> {
  const fileImport = byKey(page, K.fileImport);
  await expect(fileImport).toBeVisible();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    fileImport.click(),
  ]);
  await chooser.setFiles(file);
}

export async function readDownloadText(download: Download): Promise<string> {
  const path = await download.path();
  if (path === null) throw new Error("내려받은 파일 경로가 없다");
  return readFile(path, "utf8");
}

// 고른 요금제 줄: 「고른 요금제」 표시와 그 요금제 가격 문구를 함께 가진 aria-current 줄
export function selectedPlanRow(page: Page, priceKey: string): Locator {
  return page
    .locator('[aria-current="true"]')
    .filter({ has: byKey(page, K.planSelected) })
    .filter({ has: byKey(page, priceKey) });
}

// 3차 퇴실 페이지·정산 입력 퇴실 링크 요소. 속성 이름은 Key 끝 이름을 camelCase 로 쓴 것이다
export const K3 = {
  mainLink: uxKeys.multiUnitUtilitySplitterI301MainLink,
  unitName: uxKeys.multiUnitUtilitySplitterI301UnitName,
  moveoutDate: uxKeys.multiUnitUtilitySplitterI301MoveoutDate,
  utilityElectric: uxKeys.multiUnitUtilitySplitterI301UtilityElectric,
  utilityWater: uxKeys.multiUnitUtilitySplitterI301UtilityWater,
  utilityBoth: uxKeys.multiUnitUtilitySplitterI301UtilityBoth,
  basisMeter: uxKeys.multiUnitUtilitySplitterI301BasisMeter,
  basisDays: uxKeys.multiUnitUtilitySplitterI301BasisDays,
  startDate: uxKeys.multiUnitUtilitySplitterI301StartDate,
  dayruleActual: uxKeys.multiUnitUtilitySplitterI301DayruleActual,
  dayruleFixed30: uxKeys.multiUnitUtilitySplitterI301DayruleFixed30,
  dateError: uxKeys.multiUnitUtilitySplitterI301DateError,
  utilityGroup: uxKeys.multiUnitUtilitySplitterI301UtilityGroup,
  billTotal: uxKeys.multiUnitUtilitySplitterI301BillTotal,
  billUsage: uxKeys.multiUnitUtilitySplitterI301BillUsage,
  meterPrev: uxKeys.multiUnitUtilitySplitterI301MeterPrev,
  meterMoveout: uxKeys.multiUnitUtilitySplitterI301MeterMoveout,
  meterError: uxKeys.multiUnitUtilitySplitterI301MeterError,
  monthShare: uxKeys.multiUnitUtilitySplitterI301MonthShare,
  result: uxKeys.multiUnitUtilitySplitterI301Result,
  resultEmpty: uxKeys.multiUnitUtilitySplitterI301ResultEmpty,
  resultBlocked: uxKeys.multiUnitUtilitySplitterI301ResultBlocked,
  resultUnitPrice: uxKeys.multiUnitUtilitySplitterI301ResultUnitPrice,
  resultUsage: uxKeys.multiUnitUtilitySplitterI301ResultUsage,
  resultDays: uxKeys.multiUnitUtilitySplitterI301ResultDays,
  resultBasisDays: uxKeys.multiUnitUtilitySplitterI301ResultBasisDays,
  resultShare: uxKeys.multiUnitUtilitySplitterI301ResultShare,
  resultTotal: uxKeys.multiUnitUtilitySplitterI301ResultTotal,
  referenceNote: uxKeys.multiUnitUtilitySplitterI301ReferenceNote,
  noticePreview: uxKeys.multiUnitUtilitySplitterI301NoticePreview,
  noticeEmpty: uxKeys.multiUnitUtilitySplitterI301NoticeEmpty,
  noticeCopy: uxKeys.multiUnitUtilitySplitterI301NoticeCopy,
  noticeCopied: uxKeys.multiUnitUtilitySplitterI301NoticeCopied,
  noticeCopyError: uxKeys.multiUnitUtilitySplitterI301NoticeCopyError,
  copyFallback: uxKeys.multiUnitUtilitySplitterI301CopyFallback,
  subNotice: uxKeys.multiUnitUtilitySplitterI301SubNotice,
  pricingLink: uxKeys.multiUnitUtilitySplitterI301PricingLink,
  moveoutLink: uxKeys.multiUnitUtilitySplitterI302MoveoutLink,
} as const;

// 눈금 기준 입력(METER_INPUT)을 퇴실 페이지에 넣는다. moveout 을 주면 퇴실일 눈금만 바꾼다
export async function enterMoveoutMeterInput(
  page: Page,
  options: { moveout?: string } = {},
): Promise<void> {
  const electric = METER_INPUT.meter.electric;
  await fillVisible(byKey(page, K3.unitName), METER_INPUT.unitName);
  await fillVisible(byKey(page, K3.moveoutDate), METER_INPUT.moveoutDate);
  await clickVisible(byKey(page, K3.utilityElectric));
  await clickVisible(byKey(page, K3.basisMeter));
  await fillVisible(
    byKey(page, K3.billTotal).first(),
    String(electric.billTotal),
  );
  await fillVisible(
    byKey(page, K3.billUsage).first(),
    String(electric.billUsage),
  );
  await fillVisible(byKey(page, K3.meterPrev).first(), String(electric.prev));
  await fillVisible(
    byKey(page, K3.meterMoveout).first(),
    options.moveout ?? String(electric.moveout),
  );
}

// 일수 기준 입력(DAYS_INPUT)을 퇴실 페이지에 넣는다. 순서는 테스트 계획 1절을 따른다
export async function enterMoveoutDaysInput(page: Page): Promise<void> {
  await fillVisible(byKey(page, K3.unitName), DAYS_INPUT.unitName);
  await clickVisible(byKey(page, K3.utilityWater));
  await clickVisible(byKey(page, K3.basisDays));
  await fillVisible(byKey(page, K3.moveoutDate), DAYS_INPUT.moveoutDate);
  await fillVisible(byKey(page, K3.startDate), DAYS_INPUT.startDate);
  await fillVisible(
    byKey(page, K3.monthShare).first(),
    String(DAYS_INPUT.monthShare.water),
  );
  await clickVisible(byKey(page, K3.dayruleActual));
}

// 4차 퇴실 일할 계산 화면 요소. 속성 이름은 Key 끝 이름을 camelCase 로 쓴 것이다
export const K4 = {
  moveoutDateError: uxKeys.multiUnitUtilitySplitterI401MoveoutDateError,
  startDateError: uxKeys.multiUnitUtilitySplitterI401StartDateError,
  monthShareHint: uxKeys.multiUnitUtilitySplitterI401MonthShareHint,
  segmentRow: uxKeys.multiUnitUtilitySplitterI401SegmentRow,
  segmentBasis: uxKeys.multiUnitUtilitySplitterI401SegmentBasis,
  segmentShare: uxKeys.multiUnitUtilitySplitterI401SegmentShare,
  capNote: uxKeys.multiUnitUtilitySplitterI401CapNote,
  monthError: uxKeys.multiUnitUtilitySplitterI402MonthError,
} as const;

// 값을 넣고 Tab 으로 칸을 떠난다(날짜 칸의 오류는 칸을 떠날 때 나타난다)
export async function fillAndLeave(
  locator: Locator,
  value: string,
): Promise<void> {
  await fillVisible(locator, value);
  await locator.press("Tab");
}

// aria-describedby 에 든 id 목록
export async function describedByIds(locator: Locator): Promise<string[]> {
  return ((await locator.getAttribute("aria-describedby")) ?? "").split(/\s+/);
}

// 일수 기준 입력을 일할 시작일·퇴실일을 지정해 넣는다. 테스트 계획 TC-i4-011 대로
// 거주 일수 기준을 고르자마자 시작일을 먼저 넣고 나머지(기준 일수·한 달 몫)를 넣은 뒤
// 퇴실일을 마지막에 넣는다. 시작일 자동 채움(2026-12-01)이 결과를 먼저 내지 않고
// 퇴실일을 떠나는 순간에야 결과가 처음 나온다
export async function enterMoveoutDaysInputWith(
  page: Page,
  dates: { startDate: string; moveoutDate: string },
): Promise<void> {
  await fillVisible(byKey(page, K3.unitName), DAYS_INPUT.unitName);
  await clickVisible(byKey(page, K3.utilityWater));
  await clickVisible(byKey(page, K3.basisDays));
  await fillVisible(byKey(page, K3.startDate), dates.startDate);
  await clickVisible(byKey(page, K3.dayruleActual));
  await fillVisible(
    byKey(page, K3.monthShare).first(),
    String(DAYS_INPUT.monthShare.water),
  );
  await fillAndLeave(byKey(page, K3.moveoutDate), dates.moveoutDate);
}

// 두 달 기준 입력: 일수 기준 입력을 넣고 일할 시작일만 2026-11-21 로 바꾼다
export async function enterMoveoutTwoMonthInput(page: Page): Promise<void> {
  await enterMoveoutDaysInput(page);
  await fillVisible(byKey(page, K3.startDate), TWO_MONTH_INPUT.startDate);
}

// 이번 에픽(epic-20261119) 공통 틀·배치 요소. 속성 이름은 화면 번호와 Key 끝 이름을 camelCase 로 쓴 것이다
export const K8 = {
  siteName: uxKeys.epic2026111901SiteName,
  screenTitle01: uxKeys.epic2026111901ScreenTitle,
  content01: uxKeys.epic2026111901Content,
  unitTitle: uxKeys.epic2026111901UnitTitle,
  consentBand: uxKeys.epic2026111901ConsentBand,
  consentText: uxKeys.epic2026111901ConsentText,
  actionBar01: uxKeys.epic2026111901ActionBar,
  barTotalLabel: uxKeys.epic2026111901BarTotalLabel,
  screenTitle02: uxKeys.epic2026111902ScreenTitle,
  content02: uxKeys.epic2026111902Content,
  actionBar02: uxKeys.epic2026111902ActionBar,
  screenTitle03: uxKeys.epic2026111903ScreenTitle,
  content03: uxKeys.epic2026111903Content,
} as const;

// 이번 에픽 시험의 뷰포트(폰·넓은 화면). 1~7차 시험의 기본 뷰포트는 설정 그대로 둔다
export const VIEWPORT_PHONE = { width: 375, height: 667 } as const;
export const VIEWPORT_WIDE = { width: 1280, height: 800 } as const;

// 가격 화면 돌아가기 링크. 2차 묶음 K 에 없어 여기서 가져온다
export const PRICING_BACK_KEY = uxKeys.multiUnitUtilitySplitterI203PricingBack;

// 뷰포트(와 테마·권한)를 시험마다 정하는 새 컨텍스트와 페이지. 어느 주소로도 옮기지 않는다.
// 시험이 denyClipboardWrite(context) 같은 준비를 이동 전에 먼저 걸 수 있게 하려는 것이다
export async function newScreenContext(
  browser: Browser,
  options: {
    viewport: { width: number; height: number };
    colorScheme?: "light" | "dark";
    permissions?: string[];
  },
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  return { context, page };
}

// / 를 열고 동의 띠에서 「거절」 을 눌러 거절을 저장소에 남긴다
export async function rejectConsent(page: Page): Promise<void> {
  await page.goto("/");
  await clickVisible(byKey(page, K.consentReject));
}

// 동의를 거절해 둔 새 컨텍스트. 거절을 누른 / 화면의 페이지를 돌려준다
export async function openRejected(
  browser: Browser,
  options: {
    viewport: { width: number; height: number };
    colorScheme?: "light" | "dark";
    permissions?: string[];
  },
): Promise<{ context: BrowserContext; page: Page }> {
  const opened = await newScreenContext(browser, options);
  await rejectConsent(opened.page);
  return opened;
}

// 기록한 dataLayer 의 ['event', name, params] 항목에서 이름만 모은다(들어간 순서 그대로)
export function eventNames(tracker: AnalyticsTracker): string[] {
  return tracker.entries
    .map((item) => item.entry)
    .filter(
      (entry): entry is unknown[] =>
        Array.isArray(entry) && entry[0] === "event",
    )
    .map((entry) => String(entry[1]));
}

// 색 시험 도우미. 화면에서 읽은 값을 숫자로 풀어 돌려줄 뿐 단언하지 않는다.
// 읽지 못한 값은 NaN 으로 흘려 보내 뒤 비교가 예외가 아니라 거짓으로 끝나게 한다.
// 색을 글자로 적지 않으려고(ui_lint) 기대 색은 부르는 시험이 채널 배열로 둔다

export type Rgb = [number, number, number];

// 계산된 색 문자열에서 숫자만 뽑는다. 알파가 없으면 1 이다.
// 채널 꼴이 아닌 값(color-mix 가 풀어 낸 다른 색 공간 등)은 숫자를 잘못 읽지 않도록 NaN 으로 흘린다
export function parseColor(text: string): { channels: Rgb; alpha: number } {
  if (!text.trim().startsWith("rgb")) {
    return { channels: [NaN, NaN, NaN], alpha: NaN };
  }
  const [r, g, b, a] = (text.match(/[\d.]+/g) ?? []).map(Number);
  return {
    channels: [r ?? NaN, g ?? NaN, b ?? NaN],
    alpha: a ?? 1,
  };
}

// HSL 색상각(0~360)과 채도(0~1)
export function hueAndSaturation(rgb: Rgb): {
  hue: number;
  saturation: number;
} {
  const [r, g, b] = rgb.map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (Number.isNaN(delta)) return { hue: NaN, saturation: NaN };
  if (delta === 0) return { hue: 0, saturation: 0 };
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return { hue: (hue * 60 + 360) % 360, saturation };
}

// 옛 청록 범위는 색상각 116 이상 215 이하다. 채도가 0.10 미만이면 범위 밖으로 본다
export function isOutsideOldTeal(rgb: Rgb): boolean {
  const { hue, saturation } = hueAndSaturation(rgb);
  return saturation < 0.1 || hue < 116 || hue > 215;
}

// 채널 셋 가운데 두 색이 가장 크게 다른 차이
export function maxChannelDiff(a: Rgb, b: Rgb): number {
  return Math.max(
    Math.abs(a[0] - b[0]),
    Math.abs(a[1] - b[1]),
    Math.abs(a[2] - b[2]),
  );
}

// WCAG 2 상대 휘도
export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2 대비(1~21)
export function contrastRatio(a: Rgb, b: Rgb): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

// 요소에서 html 까지 올라가며 모은 바탕색 글자(chain)에서 놓인 면의 색을 고른다.
// 알파가 1 인 첫 값, 없으면 body 값, body 도 투명하면 html 값이다
export function surfaceFromChain(chain: string[]): Rgb {
  if (chain.length === 0) return [NaN, NaN, NaN];
  for (const text of chain) {
    const color = parseColor(text);
    if (color.alpha >= 1) return color.channels;
  }
  const body = parseColor(chain[chain.length - 2] ?? chain[chain.length - 1]);
  if (body.alpha > 0) return body.channels;
  return parseColor(chain[chain.length - 1]).channels;
}

// 첫 요소의 계산된 스타일 값을 이름별로 모은다. 요소가 없으면 빈 글자로 채워 던지지 않는다
export async function readStyle(
  locator: Locator,
  props: string[],
): Promise<Record<string, string>> {
  const values = await locator.evaluateAll(
    (elements, names) =>
      names.map((name) => {
        const element = elements[0];
        if (!element) return "";
        const style = getComputedStyle(element) as unknown as Record<
          string,
          unknown
        >;
        return String(style[name] ?? "");
      }),
    props,
  );
  return Object.fromEntries(props.map((name, index) => [name, values[index]]));
}

// 첫 요소가 놓인 면의 색. outer 를 주면 요소 자신은 빼고 부모부터 센다(칸의 바깥 면)
export async function surfaceColorOf(
  locator: Locator,
  options: { outer?: boolean } = {},
): Promise<Rgb> {
  const chain = await locator.evaluateAll((elements, outer) => {
    const first = elements[0];
    const colors: string[] = [];
    if (!first) return colors;
    let node: Element | null = outer ? first.parentElement : first;
    for (; node; node = node.parentElement) {
      colors.push(getComputedStyle(node).backgroundColor);
    }
    return colors;
  }, options.outer === true);
  return surfaceFromChain(chain);
}

// 글자 대비 시험 도우미. 화면에서 값을 재서 돌려줄 뿐 단언하지 않는다

export interface TextSample {
  // 가장 가까운 data-ux-key(요소 자신이거나 조상). 없으면 빈 글자
  key: string;
  tag: string;
  // 요소가 직접 가진 글자 노드를 이어 공백을 접은 글
  text: string;
  color: string;
  fontSize: string;
  // 요소에서 html 까지 올라가며 모은 backgroundColor 글자(surfaceFromChain 입력)
  chain: string[];
}

// body 안에서 화면에 그려진 글자 요소 전부. 보임은 경계 상자 기준이다(position 이 fixed 인 요소는
// offsetParent 가 null 이라 그 기준을 쓰면 빠진다). 공백뿐인 글자 노드, script·style·noscript·option,
// 비활성 컨트롤과 그 자손은 뺀다
export async function sampleVisibleText(page: Page): Promise<TextSample[]> {
  return page.evaluate(() => {
    const skipped = new Set(["script", "style", "noscript", "option"]);
    const samples: TextSample[] = [];
    const elements = [
      document.body,
      ...Array.from(document.body.querySelectorAll("*")),
    ];
    for (const element of elements) {
      const tag = element.tagName.toLowerCase();
      if (skipped.has(tag)) continue;
      const text = Array.from(element.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text === "") continue;
      if (element.closest(':disabled, [aria-disabled="true"]')) continue;
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (
        element.getClientRects().length === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        style.visibility === "hidden"
      ) {
        continue;
      }
      const chain: string[] = [];
      for (
        let node: Element | null = element;
        node;
        node = node.parentElement
      ) {
        chain.push(getComputedStyle(node).backgroundColor);
      }
      samples.push({
        key:
          element.closest("[data-ux-key]")?.getAttribute("data-ux-key") ?? "",
        tag,
        text,
        color: style.color,
        fontSize: style.fontSize,
        chain,
      });
    }
    return samples;
  });
}

export interface FocusRing {
  // outlineStyle·outlineWidth·outlineOffset 계산값 글자. 요소가 없으면 빈 글자
  style: string;
  width: string;
  offset: string;
  color: string;
  // 요소에서 html 까지 모은 backgroundColor 글자. chain.slice(1) 이 링의 바깥 면 입력이다
  chain: string[];
}

// Tab 을 한 번 눌러 키보드 방식 포커스로 바꾼 뒤 요소에 focus() 하고 링 값을 잰다.
// 마우스로 누른 뒤의 스크립트 focus() 는 :focus-visible 을 안 켜는 경우가 있어서다.
// 요소가 없으면 던지지 않고 빈 값을 돌려준다(부르는 시험이 먼저 보임을 단언한다)
export async function focusRingOf(
  page: Page,
  locator: Locator,
): Promise<FocusRing> {
  await page.keyboard.press("Tab");
  const ring = await locator.evaluateAll((elements) => {
    const element = elements[0];
    if (!(element instanceof HTMLElement)) return null;
    element.focus();
    const style = getComputedStyle(element);
    const chain: string[] = [];
    for (let node: Element | null = element; node; node = node.parentElement) {
      chain.push(getComputedStyle(node).backgroundColor);
    }
    return {
      style: style.outlineStyle,
      width: style.outlineWidth,
      offset: style.outlineOffset,
      color: style.outlineColor,
      chain,
    };
  });
  return ring ?? { style: "", width: "", offset: "", color: "", chain: [] };
}

// 치수·순서·줄 길이 도우미. 값을 재서 돌려줄 뿐 단언하지 않는다.
// 요소가 없어도 던지지 않고 빈 배열·NaN·거짓을 돌려줘 뒤 단언이 예외가 아니라 실패로 끝나게 한다

export type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

// 일치한 요소마다 경계 상자(뷰포트 기준)를 문서 순서대로 돌려준다
export async function boxesOf(locator: Locator): Promise<Box[]> {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right, top, bottom, width, height } =
        element.getBoundingClientRect();
      return { left, right, top, bottom, width, height };
    }),
  );
}

// 상자들이 가로로 걸친 폭: right 최댓값에서 left 최솟값을 뺀다. 상자가 없으면 NaN
export function spanOf(boxes: Box[]): number {
  if (boxes.length === 0) return NaN;
  return (
    Math.max(...boxes.map((box) => box.right)) -
    Math.min(...boxes.map((box) => box.left))
  );
}

// 각 locator 의 첫 요소가 앞에서 뒤로 문서 순서대로 놓였는지. 요소가 하나라도 없으면 거짓
export async function documentOrderHolds(
  page: Page,
  locators: Locator[],
): Promise<boolean> {
  const handles: ElementHandle[] = [];
  for (const locator of locators) {
    const [handle] = await locator.first().elementHandles();
    if (!handle) return false;
    handles.push(handle);
  }
  return page.evaluate(
    (nodes) =>
      nodes.every((node, index) => {
        const previous = nodes[index - 1];
        return (
          previous === undefined ||
          (previous.compareDocumentPosition(node) &
            Node.DOCUMENT_POSITION_FOLLOWING) !==
            0
        );
      }),
    handles,
  );
}

// 가로 넘침이 없는지: 문서 가로 길이가 창 너비 이하인가
export async function pageFitsWidth(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
}

// 일치한 요소마다 안 글자를 하나씩 Range 로 재서 같은 top(2px 안)인 글자를 한 줄로 묶고
// 가장 긴 줄의 글자 수를 돌려준다. 너비 0 인 글자(줄 끝에서 접힌 공백)는 세지 않는다.
// 글자를 하나도 못 잰 요소는 0 이다
export async function longestLineLengths(locator: Locator): Promise<number[]> {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const lines: { top: number; count: number }[] = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        for (let index = 0; index < text.length; index += 1) {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          const rect = Array.from(range.getClientRects()).find(
            (item) => item.width > 0,
          );
          if (!rect) continue;
          const line = lines.find((item) => Math.abs(item.top - rect.top) <= 2);
          if (line) line.count += 1;
          else lines.push({ top: rect.top, count: 1 });
        }
      }
      return Math.max(0, ...lines.map((line) => line.count));
    }),
  );
}

// 고정 요소·포커스 순회 도우미. 값을 재서 돌려줄 뿐 단언하지 않는다.
// 요소가 없어도 던지지 않고 빈 배열·빈 글자를 돌려줘 뒤 단언이 예외가 아니라 실패로 끝나게 한다

export interface FixedElement {
  // 요소 자신의 data-ux-key. 없으면 빈 글자
  key: string;
  tag: string;
  position: string;
  box: Box;
}

// position 이 fixed 나 sticky 이고 경계 상자 높이가 0 보다 큰 요소 전부(테스트 계획 1절의 고정 요소 뜻)
export async function fixedElements(page: Page): Promise<FixedElement[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("*")).flatMap((element) => {
      const position = getComputedStyle(element).position;
      if (position !== "fixed" && position !== "sticky") return [];
      const { left, right, top, bottom, width, height } =
        element.getBoundingClientRect();
      if (height <= 0) return [];
      return [
        {
          key: element.getAttribute("data-ux-key") ?? "",
          tag: element.tagName.toLowerCase(),
          position,
          box: { left, right, top, bottom, width, height },
        },
      ];
    }),
  );
}

// 두 경계 상자의 교집합 넓이가 0 보다 크면 겹친 것이다
export function boxesIntersect(a: Box, b: Box): boolean {
  return (
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0
  );
}

// 뷰포트에 걸친 button·input·select·textarea·a 가운데 고정 요소의 자손이 아닌 것이
// 고정 요소와 겹치면 그 설명(태그, 키나 글, 겹친 고정 요소)을 모아 돌려준다. 안 겹치면 빈 배열
export async function controlsOverlappingFixed(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const fixed = Array.from(document.querySelectorAll("*"))
      .filter((element) => {
        const position = getComputedStyle(element).position;
        return (
          (position === "fixed" || position === "sticky") &&
          element.getBoundingClientRect().height > 0
        );
      })
      .map((element) => ({ element, box: element.getBoundingClientRect() }));
    const overlaps = (a: DOMRect, b: DOMRect) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
    const described: string[] = [];
    for (const control of document.querySelectorAll(
      "button, input, select, textarea, a",
    )) {
      const box = control.getBoundingClientRect();
      if (
        control.getClientRects().length === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        getComputedStyle(control).visibility === "hidden"
      ) {
        continue;
      }
      const inViewport =
        box.bottom > 0 &&
        box.top < window.innerHeight &&
        box.right > 0 &&
        box.left < window.innerWidth;
      if (!inViewport) continue;
      if (fixed.some((item) => item.element.contains(control))) continue;
      const hit = fixed.find((item) => overlaps(box, item.box));
      if (!hit) continue;
      const name = (element: Element) =>
        element.getAttribute("data-ux-key") ?? element.tagName.toLowerCase();
      const text = (control.textContent ?? "").replace(/\s+/g, " ").trim();
      described.push(
        `${control.tagName.toLowerCase()} ${name(control)} ${text.slice(0, 20)} 가 고정 요소 ${name(hit.element)} 와 겹침`,
      );
    }
    return described;
  });
}

export interface FocusSnapshot {
  // html 아래 형제 순번을 이은 글자. 같은 요소인지 견주는 데 쓴다
  path: string;
  // 요소 자신이거나 가장 가까운 조상의 data-ux-key. 없으면 빈 글자
  key: string;
  tag: string;
  // 포커스가 body(나 html)에 있다. 가리키는 요소가 없는 것과 같다
  isBody: boolean;
  outlineStyle: string;
  outlineWidth: string;
  box: Box;
  // 포커스 요소가 bandKey 요소 안(자신 포함)에 있다
  inBand: boolean;
  // 같은 순간 고정 요소 가운데 포커스 요소를 품지 않은 것의 상자
  fixedBoxes: Box[];
}

// 지금 포커스를 받은 요소와 같은 순간의 고정 요소 상자들을 잰다. 포커스가 스크롤을 일으켜도
// 위치가 멈춘 뒤 재려고 스크롤 위치가 두 번 같아질 때까지(최대 열 번) 30ms 씩 기다린다
export async function focusSnapshot(
  page: Page,
  bandKey: string,
): Promise<FocusSnapshot> {
  return page.evaluate(async (band) => {
    let previous = [window.scrollX, window.scrollY];
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 30));
      const current = [window.scrollX, window.scrollY];
      if (current[0] === previous[0] && current[1] === previous[1]) break;
      previous = current;
    }
    const element = document.activeElement ?? document.body;
    const parts: string[] = [];
    for (
      let node: Element | null = element;
      node && node !== document.documentElement;
      node = node.parentElement
    ) {
      const siblings = node.parentElement
        ? Array.from(node.parentElement.children)
        : [];
      parts.push(`${node.tagName.toLowerCase()}:${siblings.indexOf(node)}`);
    }
    const { left, right, top, bottom, width, height } =
      element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const fixedBoxes = Array.from(document.querySelectorAll("*"))
      .filter((candidate) => {
        const position = getComputedStyle(candidate).position;
        return (
          (position === "fixed" || position === "sticky") &&
          candidate.getBoundingClientRect().height > 0 &&
          !candidate.contains(element)
        );
      })
      .map((candidate) => {
        const rect = candidate.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        };
      });
    return {
      path: parts.reverse().join(">"),
      key: element.closest("[data-ux-key]")?.getAttribute("data-ux-key") ?? "",
      tag: element.tagName.toLowerCase(),
      isBody: element === document.body || element === document.documentElement,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      box: { left, right, top, bottom, width, height },
      inBand: element.closest(`[data-ux-key="${band}"]`) !== null,
      fixedBoxes,
    };
  }, bandKey);
}
