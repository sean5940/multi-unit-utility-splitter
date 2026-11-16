import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import {
  EVENT_SETTLE_MS,
  FIRST_NOTICE_KEY,
  K,
  acceptConsent,
  byKey,
  clickVisible,
  daysAgoIso,
  enterTc001,
  eventParams,
  fillVisible,
  newTrackedContext,
  readDataLayer,
  trackAnalytics,
  waitForSavedSettlement,
  type AnalyticsTracker,
} from "../support/app";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  tracker = await trackAnalytics(context);
});

// 호실 이름·눈금·금액 값이 이벤트 params 에 섞이지 않았는지 볼 값
const PRIVATE_VALUES = ["101호", "1100", "1150", "1200", "90000", "20,000"];

test("TC-multi-unit-utility-splitter-016 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 동의 전·거절 뒤에는 아무것도 나가지 않는다", async ({
  page,
  browser,
}) => {
  // 동의 전
  await page.goto("/");
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readDataLayer(page)).toBeUndefined();
  expect(tracker.blockedRequests).toHaveLength(0);

  // 거절 뒤
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await enterTc001(rejected.page);
  await expect(byKey(rejected.page, K.resultAmount)).toHaveCount(3);
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readDataLayer(rejected.page)).toBeUndefined();
  expect(rejected.tracker.blockedRequests).toHaveLength(0);
  await rejected.context.close();

  // 동의 뒤 이번 달 눈금 칸 세 번 입력
  const accepted = await newTrackedContext(browser);
  await accepted.page.goto("/");
  await acceptConsent(accepted.page);
  await enterTc001(accepted.page);
  await expect(byKey(accepted.page, K.resultAmount)).toHaveCount(3);
  await expect
    .poll(() => eventParams(accepted.tracker, "calc_start").length)
    .toBe(1);
  // 뒤늦게 둘째 calc_start 가 나지 않는지 한 번 더 기다려 본다
  await accepted.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(accepted.tracker, "calc_start")).toHaveLength(1);
  const [calcStart] = eventParams(accepted.tracker, "calc_start");
  expect(calcStart).toMatchObject({
    utility: "electric",
    method: "proportional",
  });
  for (const value of PRIVATE_VALUES) {
    expect(JSON.stringify(calcStart)).not.toContain(value);
  }

  // 저장된 정산을 불러와 채운 뒤 아무 칸도 바꾸지 않는다
  const reopened = await accepted.context.newPage();
  await reopened.goto("/");
  await expect(byKey(reopened, K.unitCurr).first()).toHaveValue("1100");
  await expect(byKey(reopened, K.resultAmount)).toHaveCount(3);
  await reopened.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(accepted.tracker, "calc_start", reopened)).toHaveLength(0);
  await accepted.context.close();
});

// 동의한 컨텍스트에 TC-001 정산을 저장하고 첫 안내문 시각을 days 일 전으로 둔다
async function prepareSavedSettlement(
  context: BrowserContext,
  days: number,
): Promise<void> {
  const page = await context.newPage();
  await page.goto("/");
  await acceptConsent(page);
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    FIRST_NOTICE_KEY,
    daysAgoIso(days),
  ] as const);
  await waitForSavedSettlement(page);
  await page.close();
}

// 저장된 정산으로 / 를 열어 「다음 달 정산 시작」 뒤 이번 달 눈금 하나를 넣는다
async function startNextMonthAndEnterOneReading(
  context: BrowserContext,
): Promise<Page> {
  const page = await context.newPage();
  await page.goto("/");
  await clickVisible(byKey(page, K.nextMonth));
  await fillVisible(byKey(page, K.unitCurr).first(), "1200");
  return page;
}

test("TC-multi-unit-utility-splitter-017 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 난다", async ({
  context,
  browser,
}) => {
  await prepareSavedSettlement(context, 25);
  const firstReturn = await startNextMonthAndEnterOneReading(context);
  await expect
    .poll(() => eventParams(tracker, "cycle_return", firstReturn))
    .toEqual([{ days_since_first_notice: 25 }]);
  await expect
    .poll(() => eventParams(tracker, "calc_start", firstReturn).length)
    .toBe(1);

  // 같은 브라우저에서 다시 열어 눈금을 넣어도 다시 나지 않는다
  const secondReturn = await startNextMonthAndEnterOneReading(context);
  await secondReturn.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "cycle_return", secondReturn)).toHaveLength(0);

  // 첫 안내문이 10일 전이나 45일 전이면 나지 않는다
  for (const days of [10, 45]) {
    const other = await newTrackedContext(browser);
    await prepareSavedSettlement(other.context, days);
    const returned = await startNextMonthAndEnterOneReading(other.context);
    await returned.waitForTimeout(EVENT_SETTLE_MS);
    expect(eventParams(other.tracker, "cycle_return", returned)).toHaveLength(
      0,
    );
    await other.context.close();
  }
});
