import { expect, test, type Browser, type Page } from "@playwright/test";
import { uxKeys } from "../../lib/ux-keys";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  eventParams,
  fillVisible,
  newTrackedContext,
  readDataLayer,
  type AnalyticsTracker,
} from "../support/app";

const CONSENT_ACCEPT = uxKeys.multiUnitUtilitySplitterI201ConsentAccept;
const TAB_A_EMAIL = "tab-a@example.com";

// 이 페이지에서 googletagmanager.com 으로 나가려던 요청 수(막혀도 요청은 센다)
function countTagRequests(page: Page): () => number {
  let count = 0;
  page.on("request", (request) => {
    if (/googletagmanager\.com/.test(request.url())) count += 1;
  });
  return () => count;
}

// 탭 A 의 dataLayer 에 pricing_view 항목이 있는지(dataLayer 가 없어도 된다)
async function hasPricingViewInLayer(page: Page): Promise<boolean> {
  const layer = await readDataLayer(page);
  if (!Array.isArray(layer)) return false;
  return layer.some((item) => {
    const entry =
      typeof item === "object" && item !== null && "length" in item
        ? Array.from(item as ArrayLike<unknown>)
        : item;
    return (
      Array.isArray(entry) &&
      entry[0] === "event" &&
      entry[1] === "pricing_view"
    );
  });
}

interface Tabs {
  tracker: AnalyticsTracker;
  close: () => Promise<void>;
  tabA: Page;
  tabB: Page;
  tagRequestsA: () => number;
}

// 저장소가 빈 컨텍스트에서 탭 A 로 /pricing 을 열어 동의 띠가 보이고 pricing_view 가
// 없는 것을 본 뒤 이메일을 적고 동의 버튼에 포커스를 둔다. 탭 B 로 / 를 연다
async function openPricingTabs(browser: Browser): Promise<Tabs> {
  const { context, page: tabA, tracker } = await newTrackedContext(browser);
  const tagRequestsA = countTagRequests(tabA);
  await tabA.goto("/pricing");
  await expect(byKey(tabA, CONSENT_ACCEPT)).toBeVisible();
  await tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(await hasPricingViewInLayer(tabA)).toBe(false);
  await fillVisible(byKey(tabA, K.preregEmail), TAB_A_EMAIL);
  await byKey(tabA, CONSENT_ACCEPT).focus();
  const tabB = await context.newPage();
  await tabB.goto("/");
  return {
    tracker,
    close: () => context.close(),
    tabA,
    tabB,
    tagRequestsA,
  };
}

test("TC-multi-unit-utility-splitter-i6-007 다른 탭에서 동의하면 열려 있던 가격 화면의 띠가 닫히고 pricing_view(page)가 한 번 나며 거절이면 띠만 닫힌다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const granted = await openPricingTabs(browser);
  const { tabA, tabB, tracker } = granted;
  await acceptConsent(tabB);
  await expect(byKey(tabA, CONSENT_ACCEPT)).toHaveCount(0);
  await expect(byKey(tabA, K.consentReject)).toHaveCount(0);
  await expect
    .poll(() => eventParams(tracker, "pricing_view", tabA))
    .toEqual([{ source: "page" }]);
  expect(
    await tabA.evaluate(() => {
      const active = document.activeElement;
      return (
        active !== null &&
        active.tagName === "H1" &&
        active === document.querySelector("h1")
      );
    }),
  ).toBe(true);
  await expect(byKey(tabA, K.preregEmail)).toHaveValue(TAB_A_EMAIL);
  await expect(byKey(tabA, K.planSelected)).toHaveCount(0);
  expect(granted.tagRequestsA()).toBeGreaterThanOrEqual(1);

  await tabA.waitForTimeout(2000);
  await clickVisible(byKey(tabA, K.preregEmail));
  await tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "pricing_view", tabA)).toEqual([
    { source: "page" },
  ]);
  await granted.close();

  // 탭 B 가 거절하면 탭 A 는 띠만 닫히고 노출·태그 요청이 없다
  const rejected = await openPricingTabs(browser);
  await clickVisible(byKey(rejected.tabB, K.consentReject));
  await expect(byKey(rejected.tabA, CONSENT_ACCEPT)).toHaveCount(0);
  await expect(byKey(rejected.tabA, K.consentReject)).toHaveCount(0);
  await rejected.tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(rejected.tracker, "pricing_view", rejected.tabA),
  ).toHaveLength(0);
  expect(rejected.tagRequestsA()).toBe(0);
  await rejected.close();

  // 퇴실 페이지에서 연 가격 화면은 그 방문의 source(moveout)로 따라잡는다
  const moveout = await newTrackedContext(browser);
  const moveoutTabA = moveout.page;
  await moveoutTabA.goto("/moveout");
  await clickVisible(byKey(moveoutTabA, K3.pricingLink));
  await expect(moveoutTabA).toHaveURL(/\/pricing\?source=moveout$/);
  const moveoutTabB = await moveout.context.newPage();
  await moveoutTabB.goto("/");
  await acceptConsent(moveoutTabB);
  await expect
    .poll(() => eventParams(moveout.tracker, "pricing_view", moveoutTabA))
    .toEqual([{ source: "moveout" }]);
  await moveout.context.close();
});
