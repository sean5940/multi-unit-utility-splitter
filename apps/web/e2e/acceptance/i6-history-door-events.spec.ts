import { expect, test, type Browser, type Page } from "@playwright/test";
import { MINUTE_MS, isIsoTime } from "../../test/acceptance/support/i5-base";
import {
  EVENT_SETTLE_MS,
  HISTORY_CLICK_SESSION_KEY,
  K,
  K6,
  acceptConsent,
  byKey,
  clickVisible,
  closeAndOpenNextMonth,
  computeBaseInput,
  copyNoticeCard,
  denyClipboardWrite,
  eventParams,
  fillVisible,
  goToNotice,
  newTrackedContext,
  readHistoryClickMarker,
  readPrintRecord,
  recordPrint,
  subscribeDialog,
  waitForSavedSettlement,
  type AnalyticsTracker,
} from "../support/app";

// 에뮬레이터 문서를 쓰는 사전 등록 장면이 있어 한 워커에서 차례로 돌린다(설정 workers 1).
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로 "default" 로 둔다
test.describe.configure({ mode: "default" });

const CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"];

const AFTER_NOTICE = { placement: "after_notice" };
const NEXT_MONTH = { placement: "next_month" };
const HISTORY = { source: "history" };

// 이번 에픽 이벤트 params 에 들어가면 안 되는 개인 값(테스트 계획 1절)
const PRIVATE_VALUES = [
  "90000",
  "90,000",
  "20000",
  "30000",
  "40000",
  "1000",
  "1100",
  "1150",
  "1200",
  "101",
  "102",
  "201",
];

const NEW_EVENTS = ["history_door_view", "history_door_click", "pricing_view"];

function joinedParams(tracker: AnalyticsTracker, names: string[]): string {
  return names
    .map((name) => JSON.stringify(eventParams(tracker, name)))
    .join("|");
}

function sourceCount(tracker: AnalyticsTracker, source: string): number {
  return eventParams(tracker, "pricing_view").filter(
    (params) =>
      typeof params === "object" &&
      params !== null &&
      (params as { source?: unknown }).source === source,
  ).length;
}

// / 에서 동의 띠를 정한다. undefined 면 정하지 않는다
async function decideConsent(
  page: Page,
  consent: "accept" | "reject" | undefined,
): Promise<void> {
  if (consent === "accept") await acceptConsent(page);
  if (consent === "reject") await clickVisible(byKey(page, K.consentReject));
}

// 이력 입구를 누르고 창이 열리면 닫는다
async function openAndCloseHistory(
  page: Page,
  door: string,
  title: string,
): Promise<void> {
  await clickVisible(byKey(page, door));
  const dialog = subscribeDialog(page);
  await expect(dialog).toBeVisible();
  await expect(byKey(page, title)).toBeVisible();
  await clickVisible(byKey(dialog, K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
}

// 사전 등록을 내고 완료 문장을 기다린다
async function preregister(page: Page, email: string): Promise<void> {
  await fillVisible(byKey(page, K.preregEmail), email);
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toBeVisible();
}

test("TC-multi-unit-utility-splitter-i6-003 동의한 브라우저의 안내문 뒤 입구는 노출을 방문당 한 번, 클릭 때 history_door_click 과 pricing_view(history)를 한 번씩 개인 값 없이 낸다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const consented = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  const { page, tracker } = consented;
  await page.goto("/");
  await acceptConsent(page);
  await computeBaseInput(page);
  await goToNotice(page);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "history_door_view")).toHaveLength(0);

  await copyNoticeCard(page, 0);
  await expect(byKey(page, K6.door02)).toBeVisible();
  await expect
    .poll(() => eventParams(tracker, "history_door_view"))
    .toEqual([AFTER_NOTICE]);
  await copyNoticeCard(page, 1);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "history_door_view")).toEqual([AFTER_NOTICE]);

  await clickVisible(byKey(page, K6.door02));
  await expect
    .poll(() => eventParams(tracker, "history_door_click"))
    .toEqual([AFTER_NOTICE]);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([HISTORY]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "unit_limit_hit")).toHaveLength(0);
  expect(eventParams(tracker, "subscribe_intent_click")).toHaveLength(0);
  const joined = joinedParams(tracker, NEW_EVENTS);
  for (const value of PRIVATE_VALUES) expect(joined).not.toContain(value);

  // 닫고 한 번 더 누르면 클릭 이벤트만 하나씩 더 난다(누를 때마다, ADR-0006 2절)
  await clickVisible(byKey(subscribeDialog(page), K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await clickVisible(byKey(page, K6.door02));
  await expect
    .poll(() => eventParams(tracker, "history_door_click"))
    .toEqual([AFTER_NOTICE, AFTER_NOTICE]);
  await expect.poll(() => sourceCount(tracker, "history")).toBe(2);
  expect(eventParams(tracker, "history_door_view")).toEqual([AFTER_NOTICE]);
  expect(isIsoTime(await readHistoryClickMarker(page))).toBe(true);
  await consented.context.close();

  // PDF 인쇄로 만든 안내문 뒤 입구도 노출을 한 번 낸다
  const printed = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(printed.context);
  await printed.page.goto("/");
  await acceptConsent(printed.page);
  await computeBaseInput(printed.page);
  await goToNotice(printed.page);
  await clickVisible(byKey(printed.page, K.noticePrint));
  await expect
    .poll(async () => (await readPrintRecord(printed.page)).calls)
    .toBe(1);
  await expect
    .poll(() => eventParams(printed.tracker, "history_door_view"))
    .toEqual([AFTER_NOTICE]);
  await printed.context.close();

  // 복사가 거절되면 노출이 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  await computeBaseInput(denied.page);
  await goToNotice(denied.page);
  await copyNoticeCard(denied.page, 0);
  await expect(
    byKey(byKey(denied.page, K.noticeCard).nth(0), K.noticeCopyError),
  ).toBeVisible();
  await denied.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "history_door_view")).toHaveLength(0);
  await denied.context.close();
});

test("TC-multi-unit-utility-splitter-i6-004 다음 달 입구는 next_month 자리로 노출·클릭을 내고 동의를 거절한 브라우저에서는 같은 화면에 이벤트가 하나도 없다", async ({
  browser,
}) => {
  test.setTimeout(150_000);

  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);
  await computeBaseInput(consented.page);
  const started = await closeAndOpenNextMonth(
    consented.context,
    consented.page,
  );
  const { tracker } = consented;
  await expect
    .poll(() => eventParams(tracker, "history_door_view"))
    .toEqual([NEXT_MONTH]);
  await clickVisible(byKey(started, K.nextMonth));
  await started.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "history_door_view")).toEqual([NEXT_MONTH]);

  await clickVisible(byKey(started, K6.door01));
  await expect
    .poll(() => eventParams(tracker, "history_door_click"))
    .toEqual([NEXT_MONTH]);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([HISTORY]);
  await expect
    .poll(() => eventParams(tracker, "next_month_pricing_view"))
    .toEqual([HISTORY]);
  await started.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "unit_limit_hit")).toHaveLength(0);
  const joined = joinedParams(tracker, NEW_EVENTS);
  for (const value of PRIVATE_VALUES) expect(joined).not.toContain(value);
  await consented.context.close();

  // 거절한 브라우저: 화면은 같고 이벤트·세션 표지·태그 요청이 없다
  const rejected = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await computeBaseInput(rejected.page);
  await waitForSavedSettlement(rejected.page);
  await goToNotice(rejected.page);
  await copyNoticeCard(rejected.page, 0);
  await copyNoticeCard(rejected.page, 1);
  await openAndCloseHistory(rejected.page, K6.door02, K6.title02);
  expect(await readHistoryClickMarker(rejected.page)).toBeNull();
  const rejectedNext = await closeAndOpenNextMonth(
    rejected.context,
    rejected.page,
  );
  await openAndCloseHistory(rejectedNext, K6.door01, K6.title01);
  await rejectedNext.waitForTimeout(EVENT_SETTLE_MS);
  for (const name of NEW_EVENTS) {
    expect(eventParams(rejected.tracker, name)).toHaveLength(0);
  }
  expect(await readHistoryClickMarker(rejectedNext)).toBeNull();
  expect(rejected.tracker.blockedRequests).toHaveLength(0);
  await rejected.context.close();

  // 동의를 정하지 않은 채 그린 입구는 나중에 동의해도 따라잡지 않는다
  const later = await newTrackedContext(browser);
  await later.page.goto("/");
  await computeBaseInput(later.page);
  const laterNext = await closeAndOpenNextMonth(later.context, later.page);
  await openAndCloseHistory(laterNext, K6.door01, K6.title01);
  await acceptConsent(laterNext);
  await laterNext.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(later.tracker, "history_door_view")).toHaveLength(0);
  expect(eventParams(later.tracker, "history_door_click")).toHaveLength(0);
  await later.context.close();
});

// 세션 표지를 지금으로부터 minutes 분 전 시각으로 비어 있을 때만 심은 새 컨텍스트에서
// / 에서 동의한 뒤 같은 페이지로 /pricing 에 가 사전 등록한 기록을 돌려준다
async function preregisterWithMarker(
  browser: Browser,
  minutes: number,
  email: string,
): Promise<AnalyticsTracker> {
  const marked = await newTrackedContext(browser);
  const at = new Date(Date.now() - minutes * MINUTE_MS).toISOString();
  await marked.context.addInitScript(
    ({ key, value }) => {
      if (sessionStorage.getItem(key) === null) {
        sessionStorage.setItem(key, value);
      }
    },
    { key: HISTORY_CLICK_SESSION_KEY, value: at },
  );
  await marked.page.goto("/");
  await acceptConsent(marked.page);
  await marked.page.goto("/pricing");
  await preregister(marked.page, email);
  await expect
    .poll(() => eventParams(marked.tracker, "preregister_submit"))
    .toEqual([{ plan: "none" }]);
  await marked.page.waitForTimeout(EVENT_SETTLE_MS);
  await marked.context.close();
  return marked.tracker;
}

// 동의를 정한 뒤 계산 → /notice → 101호 복사 → 입구 → 월 구독 시작으로 /pricing?plan=monthly 에 간다
async function doorToMonthlyPricing(
  page: Page,
  consent: "accept" | "reject",
): Promise<void> {
  await page.goto("/");
  await decideConsent(page, consent);
  await computeBaseInput(page);
  await goToNotice(page);
  await copyNoticeCard(page, 0);
  await clickVisible(byKey(page, K6.door02));
  const dialog = subscribeDialog(page);
  await expect(dialog).toBeVisible();
  await clickVisible(byKey(dialog, K.limitStartMonthly));
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
}

test("TC-multi-unit-utility-splitter-i6-006 이력 입구를 누른 뒤 30분 안에 같은 탭에서 사전 등록하면 preregister_submit 과 history_preregister_submit 이 같은 plan 으로 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const EMAIL = "history-prereg@example.com";

  const door = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await doorToMonthlyPricing(door.page, "accept");
  await preregister(door.page, EMAIL);
  await expect
    .poll(() => eventParams(door.tracker, "preregister_submit"))
    .toEqual([{ plan: "monthly" }]);
  await expect
    .poll(() => eventParams(door.tracker, "history_preregister_submit"))
    .toEqual([{ plan: "monthly" }]);
  expect(
    joinedParams(door.tracker, [
      "preregister_submit",
      "history_preregister_submit",
    ]),
  ).not.toContain(EMAIL);
  expect(sourceCount(door.tracker, "page")).toBe(1);
  expect(sourceCount(door.tracker, "history")).toBe(1);
  await door.context.close();

  // 입구를 누르지 않고 가격 화면에서 바로 등록하면 파생 이벤트가 없다
  const plain = await newTrackedContext(browser);
  await plain.page.goto("/");
  await acceptConsent(plain.page);
  await plain.page.goto("/pricing");
  await preregister(plain.page, "plain-prereg@example.com");
  await expect
    .poll(() => eventParams(plain.tracker, "preregister_submit"))
    .toEqual([{ plan: "none" }]);
  await plain.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(plain.tracker, "history_preregister_submit")).toHaveLength(
    0,
  );
  await plain.context.close();

  // 세션 표지가 31분 전이면 나지 않고 29분 전이면 한 번 난다
  const stale = await preregisterWithMarker(
    browser,
    31,
    "stale-prereg@example.com",
  );
  expect(eventParams(stale, "history_preregister_submit")).toHaveLength(0);
  const recent = await preregisterWithMarker(
    browser,
    29,
    "recent-prereg@example.com",
  );
  expect(eventParams(recent, "history_preregister_submit")).toEqual([
    { plan: "none" },
  ]);

  // 거절한 브라우저에서는 등록은 되고 두 이벤트 모두 없다
  const rejected = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await doorToMonthlyPricing(rejected.page, "reject");
  await preregister(rejected.page, "rejected-prereg@example.com");
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(rejected.tracker, "preregister_submit")).toHaveLength(0);
  expect(
    eventParams(rejected.tracker, "history_preregister_submit"),
  ).toHaveLength(0);
  await rejected.context.close();
});
