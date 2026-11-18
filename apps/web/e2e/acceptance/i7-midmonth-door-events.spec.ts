import { expect, test, type Browser, type Page } from "@playwright/test";
import { uxKeys } from "../../lib/ux-keys";
import { MINUTE_MS, isIsoTime } from "../../test/acceptance/support/i5-base";
import {
  EVENT_SETTLE_MS,
  K,
  K7,
  MIDMONTH_CLICK_SESSION_KEY,
  acceptConsent,
  byKey,
  clickVisible,
  computeBaseInput,
  eventParams,
  fillVisible,
  newTrackedContext,
  readMidmonthClickMarker,
  scrollToMidmonthDoor,
  subscribeDialog,
  type AnalyticsTracker,
} from "../support/app";

// 에뮬레이터 문서를 쓰는 사전 등록 장면이 있어 한 워커에서 차례로 돌린다(설정 workers 1).
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로 "default" 로 둔다
test.describe.configure({ mode: "default" });

// 2차 동의 띠의 동의 버튼(i2.01.consent_accept). 공용 K 에 없어 5·6차 시험처럼 여기서 이름을 가져온다
const CONSENT_ACCEPT = uxKeys.multiUnitUtilitySplitterI201ConsentAccept;

const EMPTY = {};
const MIDMONTH = { source: "midmonth" };

// 화면 명세 UX-i7-01 3절 문구
const DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정";
const MIDMONTH_TITLE = "달 중간 입주·퇴실 날짜 반영은 구독 기능입니다";
const MIDMONTH_DESC =
  "달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";
// 2차 한도 창 머리 문구(UX-i2-01 3절). 달 중간 창에는 없어야 한다
const LIMIT_HEAD_TEXT = "5번째 호실부터는 구독으로 계산합니다";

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

const NEW_EVENTS = [
  "midmonth_door_view",
  "midmonth_door_click",
  "pricing_view",
];

// page 를 주면 그 페이지가 낸 항목만 본다
function joinedParams(
  tracker: AnalyticsTracker,
  names: string[],
  page?: Page,
): string {
  return names
    .map((name) => JSON.stringify(eventParams(tracker, name, page)))
    .join("|");
}

function sourceCount(
  tracker: AnalyticsTracker,
  source: string,
  page?: Page,
): number {
  return eventParams(tracker, "pricing_view", page).filter(
    (params) =>
      typeof params === "object" &&
      params !== null &&
      (params as { source?: unknown }).source === source,
  ).length;
}

// 입구가 하나 있는지 먼저 단언한 뒤 보이도록 스크롤하고 보이는지 단언한다
async function showDoor(page: Page): Promise<void> {
  await expect(byKey(page, K7.door)).toHaveCount(1);
  await scrollToMidmonthDoor(page);
  await expect(byKey(page, K7.door)).toBeVisible();
}

// 달 중간 머리 문구의 구독 안내 창이 떠 있는지 본다
async function expectMidmonthDialog(page: Page): Promise<void> {
  const dialog = subscribeDialog(page);
  await expect(byKey(page, K.limitDialog)).toHaveCount(1);
  await expect(dialog).toBeVisible();
  await expect(byKey(page, K7.title)).toHaveText(MIDMONTH_TITLE);
  await expect(byKey(page, K7.desc)).toHaveText(MIDMONTH_DESC);
  await expect(byKey(dialog, K.limitPriceMonthly)).toContainText("4,900원");
  await expect(byKey(dialog, K.limitPriceYearly)).toContainText("39,000원");
  await expect(byKey(dialog, K.limitStartMonthly)).toHaveCount(1);
  await expect(byKey(dialog, K.limitStartYearly)).toHaveCount(1);
  await expect(dialog).not.toContainText(LIMIT_HEAD_TEXT);
  await expect(dialog.locator('input[type="date"]')).toHaveCount(0);
}

// 사전 등록을 내고 완료 문장을 기다린다
async function preregister(page: Page, email: string): Promise<void> {
  await fillVisible(byKey(page, K.preregEmail), email);
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toBeVisible();
}

// / 에서 동의 띠를 정한다
async function decideConsent(
  page: Page,
  consent: "accept" | "reject",
): Promise<void> {
  if (consent === "accept") await acceptConsent(page);
  else await clickVisible(byKey(page, K.consentReject));
}

test("TC-multi-unit-utility-splitter-i7-003 동의한 브라우저에서 입구 노출은 방문당 한 번, 누르면 midmonth_door_click 과 pricing_view(midmonth)를 한 번씩 개인 값 없이 낸다", async ({
  browser,
}) => {
  test.setTimeout(150_000);

  const { context, page, tracker } = await newTrackedContext(browser);
  await page.goto("/");
  await acceptConsent(page);
  // 동의해 둔 브라우저로 같은 컨텍스트의 새 페이지를 연다. 이 페이지의 항목만 센다
  const visit = await context.newPage();
  await visit.goto("/");
  const views = () => eventParams(tracker, "midmonth_door_view", visit);
  const clicks = () => eventParams(tracker, "midmonth_door_click", visit);
  const pricingViews = () => eventParams(tracker, "pricing_view", visit);

  await showDoor(visit);
  await expect.poll(views).toEqual([EMPTY]);
  await visit.evaluate(() => window.scrollTo(0, 0));
  await showDoor(visit);
  await visit.waitForTimeout(EVENT_SETTLE_MS);
  expect(views()).toEqual([EMPTY]);

  await computeBaseInput(visit);
  await clickVisible(byKey(visit, K.unitAdd));
  await showDoor(visit);
  await visit.waitForTimeout(EVENT_SETTLE_MS);
  expect(views()).toEqual([EMPTY]);

  await clickVisible(byKey(visit, K7.door));
  await expect.poll(clicks).toEqual([EMPTY]);
  await expect.poll(pricingViews).toEqual([MIDMONTH]);
  await visit.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "unit_limit_hit", visit)).toHaveLength(0);
  expect(eventParams(tracker, "subscribe_intent_click", visit)).toHaveLength(0);
  expect(eventParams(tracker, "next_month_pricing_view", visit)).toHaveLength(
    0,
  );
  const joined = joinedParams(tracker, NEW_EVENTS, visit);
  for (const value of PRIVATE_VALUES) expect(joined).not.toContain(value);
  expect(isIsoTime(await readMidmonthClickMarker(visit))).toBe(true);

  // 닫고 한 번 더 누르면 누름 이벤트만 하나씩 더 난다(누를 때마다, ADR-0007 2절)
  await clickVisible(byKey(subscribeDialog(visit), K.limitClose));
  await expect(byKey(visit, K.limitDialog)).toHaveCount(0);
  await clickVisible(byKey(visit, K7.door));
  await expect.poll(clicks).toEqual([EMPTY, EMPTY]);
  await expect.poll(() => sourceCount(tracker, "midmonth", visit)).toBe(2);
  await visit.waitForTimeout(EVENT_SETTLE_MS);
  expect(views()).toEqual([EMPTY]);

  // 새로 고치면 새 방문이라 그 페이지의 노출이 하나 더해진다
  const viewsBefore = views().length;
  await visit.reload();
  await showDoor(visit);
  await expect.poll(() => views().length).toBe(viewsBefore + 1);
  await visit.waitForTimeout(EVENT_SETTLE_MS);
  expect(views().length).toBe(viewsBefore + 1);
  await context.close();
});

test("TC-multi-unit-utility-splitter-i7-004 같은 방문에서 동의하면 이미 보인 입구의 노출만 그때 한 번 나고 동의 전 누름은 따라잡지 않는다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const { context, page, tracker } = await newTrackedContext(browser);
  await page.goto("/");
  const accept = byKey(page, CONSENT_ACCEPT);
  await expect(accept).toBeVisible();
  await showDoor(page);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "midmonth_door_view")).toHaveLength(0);

  // 동의하지 않은 채 눌러 열고 닫으면 이벤트도 세션 표지도 남지 않는다
  await clickVisible(byKey(page, K7.door));
  await expect(subscribeDialog(page)).toBeVisible();
  await clickVisible(byKey(subscribeDialog(page), K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "midmonth_door_click")).toHaveLength(0);
  expect(eventParams(tracker, "pricing_view")).toHaveLength(0);
  expect(await readMidmonthClickMarker(page)).toBeNull();

  // 입구가 보이는 채 동의하면 이미 보인 입구의 노출이 그때 한 번 난다
  await expect(byKey(page, K7.door)).toBeVisible();
  await clickVisible(accept);
  await expect
    .poll(() => eventParams(tracker, "midmonth_door_view"))
    .toEqual([EMPTY]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "midmonth_door_click")).toHaveLength(0);
  expect(eventParams(tracker, "pricing_view")).toHaveLength(0);

  await clickVisible(byKey(page, K7.door));
  await expect
    .poll(() => eventParams(tracker, "midmonth_door_click"))
    .toEqual([EMPTY]);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([MIDMONTH]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "midmonth_door_view")).toEqual([EMPTY]);
  const joined = joinedParams(tracker, NEW_EVENTS);
  for (const value of PRIVATE_VALUES) expect(joined).not.toContain(value);
  await context.close();
});

// 거절한 브라우저에서 입구와 창이 똑같이 보이고 이벤트·세션 표지·태그 요청이 없는지 본다
async function checkRejectedDoor(
  page: Page,
  tracker: AnalyticsTracker,
): Promise<void> {
  await showDoor(page);
  const door = byKey(page, K7.door);
  await expect(door).toHaveText(DOOR_TEXT);
  await clickVisible(door);
  await expectMidmonthDialog(page);
  await clickVisible(byKey(subscribeDialog(page), K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect(door).toBeFocused();
  await page.waitForTimeout(EVENT_SETTLE_MS);
  for (const name of NEW_EVENTS) {
    expect(eventParams(tracker, name)).toHaveLength(0);
  }
  expect(await readMidmonthClickMarker(page)).toBeNull();
  expect(tracker.blockedRequests).toHaveLength(0);
}

test("TC-multi-unit-utility-splitter-i7-005 동의를 거절한 브라우저에서는 입구와 창이 똑같이 보이지만 입구 이벤트가 하나도 없다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const { context, page, tracker } = await newTrackedContext(browser);
  await page.goto("/");
  await clickVisible(byKey(page, K.consentReject));
  await checkRejectedDoor(page, tracker);

  // 거절은 저장돼 새로 고쳐도 띠가 없고 같은 순서가 같은 결과를 낸다
  await page.reload();
  await checkRejectedDoor(page, tracker);
  await context.close();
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
    { key: MIDMONTH_CLICK_SESSION_KEY, value: at },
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

// 동의를 정한 뒤 입구 → 월 구독 시작으로 /pricing?plan=monthly 에 간다
async function doorToMonthlyPricing(
  page: Page,
  consent: "accept" | "reject",
): Promise<void> {
  await page.goto("/");
  await decideConsent(page, consent);
  await showDoor(page);
  await clickVisible(byKey(page, K7.door));
  const dialog = subscribeDialog(page);
  await expect(dialog).toBeVisible();
  await clickVisible(byKey(dialog, K.limitStartMonthly));
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
}

test("TC-multi-unit-utility-splitter-i7-006 입구를 누른 뒤 30분 안에 같은 탭에서 사전 등록하면 preregister_submit 과 midmonth_preregister_submit 이 같은 plan 으로 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const EMAIL = "midmonth-door@example.com";

  const door = await newTrackedContext(browser);
  await doorToMonthlyPricing(door.page, "accept");
  await preregister(door.page, EMAIL);
  await expect
    .poll(() => eventParams(door.tracker, "preregister_submit"))
    .toEqual([{ plan: "monthly" }]);
  await expect
    .poll(() => eventParams(door.tracker, "midmonth_preregister_submit"))
    .toEqual([{ plan: "monthly" }]);
  await door.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(door.tracker, "history_preregister_submit")).toHaveLength(
    0,
  );
  expect(
    joinedParams(door.tracker, [
      "preregister_submit",
      "midmonth_preregister_submit",
    ]),
  ).not.toContain(EMAIL);
  expect(sourceCount(door.tracker, "page")).toBe(1);
  expect(sourceCount(door.tracker, "midmonth")).toBe(1);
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
  expect(
    eventParams(plain.tracker, "midmonth_preregister_submit"),
  ).toHaveLength(0);
  await plain.context.close();

  // 세션 표지가 31분 전이면 나지 않고 29분 전이면 한 번 난다
  const stale = await preregisterWithMarker(
    browser,
    31,
    "stale-prereg@example.com",
  );
  expect(eventParams(stale, "midmonth_preregister_submit")).toHaveLength(0);
  const recent = await preregisterWithMarker(
    browser,
    29,
    "recent-prereg@example.com",
  );
  expect(eventParams(recent, "midmonth_preregister_submit")).toEqual([
    { plan: "none" },
  ]);

  // 거절한 브라우저에서는 등록은 되고 두 이벤트 모두 없다
  const rejected = await newTrackedContext(browser);
  await doorToMonthlyPricing(rejected.page, "reject");
  await preregister(rejected.page, "rejected-prereg@example.com");
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(rejected.tracker, "preregister_submit")).toHaveLength(0);
  expect(
    eventParams(rejected.tracker, "midmonth_preregister_submit"),
  ).toHaveLength(0);
  await rejected.context.close();
});
