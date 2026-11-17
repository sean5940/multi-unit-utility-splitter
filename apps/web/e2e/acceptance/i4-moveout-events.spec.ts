import { expect, test, type Browser, type Page } from "@playwright/test";
import { MOVEOUT_CALC_KEY } from "../../test/acceptance/support/i4-base";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterMoveoutDaysInput,
  enterMoveoutDaysInputWith,
  enterMoveoutMeterInput,
  enterMoveoutTwoMonthInput,
  eventParams,
  fillVisible,
  newTrackedContext,
  type AnalyticsTracker,
} from "../support/app";

const CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"];

// 이름과 상관없는 모든 이벤트 항목. 동의 전·거절 뒤에 하나도 없는지 볼 때 쓴다
function allEvents(tracker: AnalyticsTracker): unknown[][] {
  return tracker.entries
    .map(({ entry }) => entry)
    .filter((entry): entry is unknown[] => Array.isArray(entry))
    .filter(([kind]) => kind === "event");
}

// params 가 없는 이벤트와 빈 객체를 같은 것으로 본다
function normalize(params: unknown): unknown {
  return params ?? {};
}

function pathAndSearch(page: Page): string {
  const url = new URL(page.url());
  return url.pathname + url.search;
}

// 계산 완료·두 달 이벤트의 params 를 글자로 모은다. 개인 값이 실렸는지 볼 때 쓴다
function sentCalcParams(tracker: AnalyticsTracker): string {
  return JSON.stringify(
    ["moveout_calc_complete", "moveout_calc_two_month"].flatMap((name) =>
      eventParams(tracker, name).map(normalize),
    ),
  );
}

test("TC-multi-unit-utility-splitter-i4-011 퇴실 몫이 보일 때 span 값마다 moveout_calc_complete 가 한 번 나고 두 달이면 moveout_calc_two_month 가 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  // 동의를 마친 컨텍스트: / 에서 수락한 뒤 새 페이지로 퇴실 페이지를 연다
  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);
  const page = await consented.context.newPage();
  await page.goto("/moveout");

  // 한 달 결과: 완료 이벤트만 한 번 난다
  await enterMoveoutDaysInput(page);
  await expect(byKey(page, K3.resultShare).first()).toHaveText("10,000원");
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_complete", page).map(
        normalize,
      ),
    )
    .toEqual([
      {
        basis: "days",
        utility: "water",
        day_rule: "actual",
        span: "one_month",
      },
    ]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_calc_two_month", page),
  ).toHaveLength(0);

  // 시작일을 앞 달로 당기면 두 달 결과가 되어 완료 이벤트와 두 달 이벤트가 난다
  await fillVisible(byKey(page, K3.startDate), "2026-11-21");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("20,333원");
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_complete", page).map(
        normalize,
      ),
    )
    .toEqual([
      {
        basis: "days",
        utility: "water",
        day_rule: "actual",
        span: "one_month",
      },
      {
        basis: "days",
        utility: "water",
        day_rule: "actual",
        span: "two_month",
      },
    ]);
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_two_month", page).map(
        normalize,
      ),
    )
    .toEqual([{ utility: "water", day_rule: "actual" }]);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const value = sessionStorage.getItem(key);
        return value !== null && !Number.isNaN(Date.parse(value));
      }, MOVEOUT_CALC_KEY),
    )
    .toBe(true);

  // 30일 고정으로 바꾸고 시작일을 되돌려도 span 마다 처음 한 번뿐이다
  await clickVisible(byKey(page, K3.dayruleFixed30));
  await fillVisible(byKey(page, K3.startDate), "2026-12-01");
  await expect(byKey(page, K3.resultShare).first()).toHaveText("10,333원");
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_calc_complete", page),
  ).toHaveLength(2);
  expect(
    eventParams(consented.tracker, "moveout_calc_two_month", page),
  ).toHaveLength(1);

  // 범위를 벗어난 시작일이나 달력에 없는 퇴실일은 결과가 막혀 이벤트가 없다
  const tooEarly = await consented.context.newPage();
  await tooEarly.goto("/moveout");
  await enterMoveoutDaysInputWith(tooEarly, {
    startDate: "2026-10-31",
    moveoutDate: "2026-12-10",
  });
  await expect(byKey(tooEarly, K3.resultBlocked)).toBeVisible();
  const badDate = await consented.context.newPage();
  await badDate.goto("/moveout");
  await enterMoveoutDaysInputWith(badDate, {
    startDate: "2026-12-01",
    moveoutDate: "2026-12-32",
  });
  await expect(byKey(badDate, K3.resultBlocked)).toBeVisible();
  await badDate.waitForTimeout(EVENT_SETTLE_MS);
  for (const blocked of [tooEarly, badDate]) {
    expect(
      eventParams(consented.tracker, "moveout_calc_complete", blocked),
    ).toHaveLength(0);
    expect(
      eventParams(consented.tracker, "moveout_calc_two_month", blocked),
    ).toHaveLength(0);
  }

  // 눈금 기준은 한 달 결과다
  const meterPage = await consented.context.newPage();
  await meterPage.goto("/moveout");
  await enterMoveoutMeterInput(meterPage);
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_complete", meterPage).map(
        normalize,
      ),
    )
    .toEqual([{ basis: "meter", utility: "electric", span: "one_month" }]);
  await meterPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_calc_two_month", meterPage),
  ).toHaveLength(0);
  const consentedSent = sentCalcParams(consented.tracker);
  await consented.context.close();

  // 동의 전에 두 달 기준 입력을 넣으면 이벤트도 측정 요청도 없다가 수락하는 순간 난다
  const before = await newTrackedContext(browser);
  await before.page.goto("/moveout");
  await enterMoveoutDaysInputWith(before.page, {
    startDate: "2026-11-21",
    moveoutDate: "2026-12-10",
  });
  await expect(byKey(before.page, K3.resultShare).first()).toHaveText(
    "20,333원",
  );
  await before.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(allEvents(before.tracker)).toEqual([]);
  expect(before.tracker.blockedRequests).toEqual([]);
  await acceptConsent(before.page);
  await expect
    .poll(() =>
      eventParams(before.tracker, "moveout_calc_complete").map(normalize),
    )
    .toEqual([
      {
        basis: "days",
        utility: "water",
        day_rule: "actual",
        span: "two_month",
      },
    ]);
  await expect
    .poll(() =>
      eventParams(before.tracker, "moveout_calc_two_month").map(normalize),
    )
    .toEqual([{ utility: "water", day_rule: "actual" }]);
  const beforeSent = sentCalcParams(before.tracker);
  await before.context.close();

  // 이벤트 params 에는 호실 이름·날짜·금액이 실리지 않는다
  for (const sent of [consentedSent, beforeSent]) {
    for (const secret of [
      "102호",
      "2026",
      "31000",
      "20333",
      "10333",
      "10000",
    ]) {
      expect(sent).not.toContain(secret);
    }
  }
});

test("TC-multi-unit-utility-splitter-i4-012 두 달 계산 뒤 복사 성공에는 moveout_notice_copy 와 moveout_two_month_notice_copy 가 함께 나고 한 달 계산만 한 복사에는 앞의 것만 난다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  const consented = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await consented.page.goto("/");
  await acceptConsent(consented.page);

  // 두 달 기준 입력의 복사 성공에는 두 이벤트가 같은 params 로 한 번씩 난다
  const twoMonthPage = await consented.context.newPage();
  await twoMonthPage.goto("/moveout");
  await enterMoveoutTwoMonthInput(twoMonthPage);
  await expect(byKey(twoMonthPage, K3.noticeCopy)).toBeEnabled();
  await clickVisible(byKey(twoMonthPage, K3.noticeCopy));
  const copyParams = { basis: "days", utility: "water", day_rule: "actual" };
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_notice_copy", twoMonthPage).map(
        normalize,
      ),
    )
    .toEqual([copyParams]);
  await expect
    .poll(() =>
      eventParams(
        consented.tracker,
        "moveout_two_month_notice_copy",
        twoMonthPage,
      ).map(normalize),
    )
    .toEqual([copyParams]);

  // 한 달 계산만 한 새 페이지의 복사에는 앞의 이벤트만 난다
  const oneMonthPage = await consented.context.newPage();
  await oneMonthPage.goto("/moveout");
  await enterMoveoutDaysInput(oneMonthPage);
  await expect(byKey(oneMonthPage, K3.noticeCopy)).toBeEnabled();
  await clickVisible(byKey(oneMonthPage, K3.noticeCopy));
  await expect
    .poll(
      () =>
        eventParams(consented.tracker, "moveout_notice_copy", oneMonthPage)
          .length,
    )
    .toBe(1);
  await oneMonthPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(
      consented.tracker,
      "moveout_two_month_notice_copy",
      oneMonthPage,
    ),
  ).toHaveLength(0);

  // 같은 페이지 보기에서 두 달 계산을 본 뒤 시작일을 되돌려 복사해도 두 이벤트가 함께 난다
  const backPage = await consented.context.newPage();
  await backPage.goto("/moveout");
  await enterMoveoutTwoMonthInput(backPage);
  await fillVisible(byKey(backPage, K3.startDate), "2026-12-01");
  await expect(byKey(backPage, K3.resultShare).first()).toHaveText("10,000원");
  await expect(byKey(backPage, K3.noticeCopy)).toBeEnabled();
  await clickVisible(byKey(backPage, K3.noticeCopy));
  await expect
    .poll(
      () =>
        eventParams(consented.tracker, "moveout_notice_copy", backPage).length,
    )
    .toBe(1);
  await expect
    .poll(
      () =>
        eventParams(
          consented.tracker,
          "moveout_two_month_notice_copy",
          backPage,
        ).length,
    )
    .toBe(1);
  await consented.context.close();

  // 클립보드 쓰기가 거절되면 두 이벤트 모두 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  await denied.page.goto("/moveout");
  await enterMoveoutTwoMonthInput(denied.page);
  await expect(byKey(denied.page, K3.noticeCopy)).toBeEnabled();
  await clickVisible(byKey(denied.page, K3.noticeCopy));
  await expect(byKey(denied.page, K3.noticeCopyError)).toBeVisible();
  await denied.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "moveout_notice_copy")).toHaveLength(0);
  expect(
    eventParams(denied.tracker, "moveout_two_month_notice_copy"),
  ).toHaveLength(0);
  await denied.context.close();

  // 동의 전에 복사하고 나중에 동의하면 두 복사 이벤트는 끝까지 없다
  const early = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await early.page.goto("/moveout");
  await enterMoveoutTwoMonthInput(early.page);
  await expect(byKey(early.page, K3.noticeCopy)).toBeEnabled();
  await clickVisible(byKey(early.page, K3.noticeCopy));
  await expect(byKey(early.page, K3.noticeCopied)).toBeVisible();
  expect(allEvents(early.tracker)).toEqual([]);
  await acceptConsent(early.page);
  // 수락이 반영됐는지 기다리는 자리다. 한 달 결과를 거친 입력이라 완료 이벤트 수는 span 마다 1건씩일 수 있어 세지 않는다(TC-011 몫)
  await expect
    .poll(() => eventParams(early.tracker, "moveout_calc_complete").length)
    .toBeGreaterThan(0);
  await early.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(early.tracker, "moveout_notice_copy")).toHaveLength(0);
  expect(
    eventParams(early.tracker, "moveout_two_month_notice_copy"),
  ).toHaveLength(0);
  await early.context.close();
});

test("TC-multi-unit-utility-splitter-i4-013 퇴실 페이지 노출에 moveout_view 가 3차 그대로 한 번 난다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  // 동의를 마친 컨텍스트: 페이지를 열면 한 번 나고 입력·기준 일수를 바꿔도 더 나지 않는다
  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);
  const page = await consented.context.newPage();
  await page.goto("/moveout");
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_view", page).map(normalize),
    )
    .toEqual([{}]);
  await enterMoveoutTwoMonthInput(page);
  await clickVisible(byKey(page, K3.dayruleFixed30));
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_view", page).map(normalize),
  ).toEqual([{}]);
  await consented.context.close();

  // 동의 전에는 이벤트 항목이 없다가 수락하는 순간 한 번 난다
  const before = await newTrackedContext(browser);
  await before.page.goto("/moveout");
  await expect(
    before.page.locator('[data-sdlc-consent="accept"]'),
  ).toBeVisible();
  await before.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(allEvents(before.tracker)).toEqual([]);
  await acceptConsent(before.page);
  await expect
    .poll(() => eventParams(before.tracker, "moveout_view").map(normalize))
    .toEqual([{}]);
  await before.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(before.tracker, "moveout_view")).toHaveLength(1);
  await before.context.close();

  // 거절하면 두 달 기준 입력까지 넣어도 끝까지 없다
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/moveout");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await enterMoveoutTwoMonthInput(rejected.page);
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(allEvents(rejected.tracker)).toEqual([]);
  await rejected.context.close();
});

// 계산 표지(sessionStorage)를 심은 새 동의 컨텍스트에서 가격 화면을 열고 이벤트가 난 뒤의 기록을 돌려준다.
// minutesAgo 는 표지 시각이 지금보다 몇 분 전인지다
async function openPricingWithMark(
  browser: Browser,
  minutesAgo: number,
  path: string,
): Promise<AnalyticsTracker> {
  const marked = await newTrackedContext(browser);
  const markedAt = new Date(Date.now() - minutesAgo * 60_000).toISOString();
  await marked.context.addInitScript(
    ({ key, value }) => sessionStorage.setItem(key, value),
    { key: MOVEOUT_CALC_KEY, value: markedAt },
  );
  await marked.page.goto("/");
  await acceptConsent(marked.page);
  await marked.page.goto(path);
  await expect
    .poll(() => eventParams(marked.tracker, "pricing_view").length)
    .toBe(1);
  await marked.page.waitForTimeout(EVENT_SETTLE_MS);
  await marked.context.close();
  return marked.tracker;
}

test("TC-multi-unit-utility-splitter-i4-014 퇴실 계산 뒤 30분 안에 구독 안내로 연 가격 화면에만 moveout_calc_pricing_view 가 난다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  // 퇴실 계산 뒤 구독 안내를 눌러 연 가격 화면에는 세 이벤트가 한 번씩 난다
  const calculated = await newTrackedContext(browser);
  await calculated.page.goto("/");
  await acceptConsent(calculated.page);
  await calculated.page.goto("/moveout");
  await enterMoveoutDaysInput(calculated.page);
  await expect
    .poll(() => eventParams(calculated.tracker, "moveout_calc_complete").length)
    .toBe(1);
  await clickVisible(byKey(calculated.page, K3.pricingLink));
  await expect
    .poll(() => pathAndSearch(calculated.page))
    .toBe("/pricing?source=moveout");
  await expect
    .poll(() => eventParams(calculated.tracker, "pricing_view"))
    .toEqual([{ source: "moveout" }]);
  await expect
    .poll(() =>
      eventParams(calculated.tracker, "moveout_pricing_view").map(normalize),
    )
    .toEqual([{}]);
  await expect
    .poll(() =>
      eventParams(calculated.tracker, "moveout_calc_pricing_view").map(
        normalize,
      ),
    )
    .toEqual([{}]);
  await calculated.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(calculated.tracker, "pricing_view")).toHaveLength(1);
  expect(eventParams(calculated.tracker, "moveout_pricing_view")).toHaveLength(
    1,
  );
  expect(
    eventParams(calculated.tracker, "moveout_calc_pricing_view"),
  ).toHaveLength(1);
  await calculated.context.close();

  // 결과를 내지 않고 연 가격 화면에는 퇴실 가격 이벤트만 난다
  const fresh = await newTrackedContext(browser);
  await fresh.page.goto("/");
  await acceptConsent(fresh.page);
  await fresh.page.goto("/moveout");
  await clickVisible(byKey(fresh.page, K3.pricingLink));
  await expect
    .poll(() => pathAndSearch(fresh.page))
    .toBe("/pricing?source=moveout");
  await expect
    .poll(() => eventParams(fresh.tracker, "pricing_view"))
    .toEqual([{ source: "moveout" }]);
  await expect
    .poll(() =>
      eventParams(fresh.tracker, "moveout_pricing_view").map(normalize),
    )
    .toEqual([{}]);
  await fresh.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(fresh.tracker, "moveout_pricing_view")).toHaveLength(1);
  expect(eventParams(fresh.tracker, "moveout_calc_pricing_view")).toHaveLength(
    0,
  );
  await fresh.context.close();

  // 표지가 31분 전이면 30분이 지나 이벤트가 없고 29분 전이면 한 번 난다
  const stale = await openPricingWithMark(
    browser,
    31,
    "/pricing?source=moveout",
  );
  expect(eventParams(stale, "moveout_calc_pricing_view")).toHaveLength(0);
  const recent = await openPricingWithMark(
    browser,
    29,
    "/pricing?source=moveout",
  );
  expect(
    eventParams(recent, "moveout_calc_pricing_view").map(normalize),
  ).toEqual([{}]);

  // source 없이 연 가격 화면은 표지가 있어도 이벤트가 없다
  const noSource = await openPricingWithMark(browser, 29, "/pricing");
  expect(eventParams(noSource, "pricing_view")).toEqual([{ source: "page" }]);
  expect(eventParams(noSource, "moveout_calc_pricing_view")).toHaveLength(0);
});
