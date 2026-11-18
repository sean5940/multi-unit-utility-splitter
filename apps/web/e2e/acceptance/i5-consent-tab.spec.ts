import { expect, test, type Browser, type Page } from "@playwright/test";
import { uxKeys } from "../../lib/ux-keys";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  enterMoveoutDaysInput,
  eventParams,
  newTrackedContext,
  type AnalyticsTracker,
} from "../support/app";

const CONSENT_ACCEPT = uxKeys.multiUnitUtilitySplitterI201ConsentAccept;

// 이 페이지에서 googletagmanager.com 으로 나가려던 요청 수(막혀도 요청은 센다)
function countTagRequests(page: Page): () => number {
  let count = 0;
  page.on("request", (request) => {
    if (/googletagmanager\.com/.test(request.url())) count += 1;
  });
  return () => count;
}

// 이 페이지의 이름과 상관없는 모든 이벤트 항목
function pageEvents(tracker: AnalyticsTracker, page: Page): unknown[][] {
  return tracker.entries
    .filter((item) => item.page === page)
    .map(({ entry }) => entry)
    .filter((entry): entry is unknown[] => Array.isArray(entry))
    .filter(([kind]) => kind === "event");
}

interface Tabs {
  tracker: AnalyticsTracker;
  close: () => Promise<void>;
  tabA: Page;
  tabB: Page;
  tabC: Page;
  tagRequestsA: () => number;
}

// 저장소가 빈 컨텍스트에서 탭 A 로 퇴실 페이지를 열어 일수 기준 입력을 넣고
// 동의 버튼에 포커스를 둔 뒤 탭 B·C 로 / 를 연다
async function openTabs(browser: Browser): Promise<Tabs> {
  const { context, page: tabA, tracker } = await newTrackedContext(browser);
  const tagRequestsA = countTagRequests(tabA);
  await tabA.goto("/moveout");
  await expect(byKey(tabA, CONSENT_ACCEPT)).toBeVisible();
  await enterMoveoutDaysInput(tabA);
  await expect(byKey(tabA, K3.resultShare).first()).toHaveText("10,000원");
  await byKey(tabA, CONSENT_ACCEPT).focus();
  const tabB = await context.newPage();
  await tabB.goto("/");
  const tabC = await context.newPage();
  await tabC.goto("/");
  return {
    tracker,
    close: () => context.close(),
    tabA,
    tabB,
    tabC,
    tagRequestsA,
  };
}

test("TC-multi-unit-utility-splitter-i5-012 다른 탭에서 동의하면 열려 있던 퇴실 페이지의 띠가 닫히고 moveout_view 가 한 번 나며 거절이면 띠만 닫힌다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const granted = await openTabs(browser);
  const { tabA, tabB, tabC, tracker } = granted;
  await tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "moveout_view", tabA)).toHaveLength(0);

  await acceptConsent(tabB);
  await expect(byKey(tabA, CONSENT_ACCEPT)).toHaveCount(0);
  await expect(byKey(tabA, K.consentReject)).toHaveCount(0);
  await expect
    .poll(() => eventParams(tracker, "moveout_view", tabA).length)
    .toBe(1);
  await tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "moveout_calc_complete", tabA)).toHaveLength(0);
  expect(
    await tabA.evaluate(() => {
      const active = document.activeElement;
      return (
        active !== null &&
        active.tagName === "H1" &&
        active === document.querySelector("main h1")
      );
    }),
  ).toBe(true);
  await expect(byKey(tabA, K3.resultShare).first()).toHaveText("10,000원");
  expect(granted.tagRequestsA()).toBeGreaterThanOrEqual(1);

  await clickVisible(byKey(tabA, K3.dayruleFixed30));
  await tabA.waitForTimeout(2000);
  expect(eventParams(tracker, "moveout_view", tabA)).toHaveLength(1);

  // 정산 입력 화면 탭 C 는 띠만 닫히고 노출을 따라잡지 않는다
  await expect(byKey(tabC, CONSENT_ACCEPT)).toHaveCount(0);
  await expect(byKey(tabC, K.consentReject)).toHaveCount(0);
  expect(pageEvents(tracker, tabC)).toEqual([]);
  await granted.close();

  // 탭 B 가 거절하면 탭 A 는 띠만 닫히고 이벤트·태그 요청이 없다
  const rejected = await openTabs(browser);
  await clickVisible(byKey(rejected.tabB, K.consentReject));
  await expect(byKey(rejected.tabA, CONSENT_ACCEPT)).toHaveCount(0);
  await expect(byKey(rejected.tabA, K.consentReject)).toHaveCount(0);
  await rejected.tabA.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(rejected.tracker, "moveout_view", rejected.tabA),
  ).toHaveLength(0);
  expect(rejected.tagRequestsA()).toBe(0);
  await rejected.close();
});
