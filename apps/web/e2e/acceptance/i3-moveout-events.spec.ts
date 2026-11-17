import { expect, test } from "@playwright/test";
import { DAYS_INPUT } from "../../test/acceptance/support/i3-base";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterMoveoutMeterInput,
  eventParams,
  fillVisible,
  newTrackedContext,
  type AnalyticsTracker,
} from "../support/app";

// 이름과 상관없는 모든 이벤트 항목. 동의 전·거절 뒤에 하나도 없는지 볼 때 쓴다
function allEvents(tracker: AnalyticsTracker): unknown[][] {
  return tracker.entries
    .map(({ entry }) => entry)
    .filter((entry): entry is unknown[] => Array.isArray(entry))
    .filter(([kind]) => kind === "event");
}

// 이름이 moveout_ 로 시작하는 이벤트 항목
function moveoutEvents(tracker: AnalyticsTracker): unknown[][] {
  return allEvents(tracker).filter(
    ([, name]) => typeof name === "string" && name.startsWith("moveout_"),
  );
}

// params 가 없는 이벤트와 빈 객체를 같은 것으로 본다
function normalize(params: unknown): unknown {
  return params ?? {};
}

test("TC-multi-unit-utility-splitter-i3-011 퇴실 페이지 노출에 moveout_view 가 한 번 나고 검색 referrer 일 때만 moveout_organic_view 가 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(60_000);

  // 동의를 마친 컨텍스트: 동의 띠가 있는 / 에서 수락한 뒤 퇴실 페이지를 연다
  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);

  const organicPage = await consented.context.newPage();
  await organicPage.goto("/moveout", { referer: "https://www.google.com/" });
  await expect
    .poll(
      () => eventParams(consented.tracker, "moveout_view", organicPage).length,
    )
    .toBe(1);
  await expect
    .poll(
      () =>
        eventParams(consented.tracker, "moveout_organic_view", organicPage)
          .length,
    )
    .toBe(1);
  // 같은 이벤트가 조금 늦게 한 번 더 나가는 중복을 잡으려고 기다린 뒤 다시 본다
  await organicPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_view", organicPage).map(normalize),
  ).toEqual([{}]);
  expect(
    eventParams(consented.tracker, "moveout_organic_view", organicPage).map(
      normalize,
    ),
  ).toEqual([{}]);

  const directPage = await consented.context.newPage();
  await directPage.goto("/moveout");
  await expect
    .poll(
      () => eventParams(consented.tracker, "moveout_view", directPage).length,
    )
    .toBe(1);
  await directPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(
    eventParams(consented.tracker, "moveout_view", directPage),
  ).toHaveLength(1);
  expect(
    eventParams(consented.tracker, "moveout_organic_view", directPage),
  ).toHaveLength(0);

  const paidPage = await consented.context.newPage();
  await paidPage.goto("/moveout?utm_medium=cpc", {
    referer: "https://www.google.com/",
  });
  await expect
    .poll(() => eventParams(consented.tracker, "moveout_view", paidPage).length)
    .toBe(1);
  await paidPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(consented.tracker, "moveout_view", paidPage)).toHaveLength(
    1,
  );
  expect(
    eventParams(consented.tracker, "moveout_organic_view", paidPage),
  ).toHaveLength(0);
  await consented.context.close();

  // 동의 전: 이벤트도 측정 요청도 없다가 수락하는 순간 두 이벤트가 한 번씩 난다
  const before = await newTrackedContext(browser);
  await before.page.goto("/moveout", { referer: "https://search.naver.com/" });
  await expect(
    before.page.locator('[data-sdlc-consent="accept"]'),
  ).toBeVisible();
  // 늦게 나가는 이벤트·측정 요청까지 잡으려고 기다린 뒤 본다
  await before.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(allEvents(before.tracker)).toEqual([]);
  expect(before.tracker.blockedRequests).toEqual([]);
  await acceptConsent(before.page);
  await expect
    .poll(() => eventParams(before.tracker, "moveout_view").length)
    .toBe(1);
  await expect
    .poll(() => eventParams(before.tracker, "moveout_organic_view").length)
    .toBe(1);
  await before.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(before.tracker, "moveout_view")).toHaveLength(1);
  expect(eventParams(before.tracker, "moveout_organic_view")).toHaveLength(1);
  await before.context.close();

  // 거절하면 끝까지 이벤트가 없다
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/moveout", {
    referer: "https://www.google.com/",
  });
  await clickVisible(byKey(rejected.page, K.consentReject));
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(allEvents(rejected.tracker)).toEqual([]);
  await rejected.context.close();
});

test("TC-multi-unit-utility-splitter-i3-012 퇴실 몫이 처음 보일 때 moveout_calc_complete, 복사 성공 때 moveout_notice_copy 가 나고 오류·복사 실패에는 나지 않는다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  // 동의를 마친 컨텍스트에서 눈금이 줄어든 오류 입력을 먼저 넣는다
  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);
  const page = await consented.context.newPage();
  await page.goto("/moveout");
  await enterMoveoutMeterInput(page, { moveout: "1090" });
  await expect(byKey(page, K3.resultBlocked)).toBeVisible();
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(consented.tracker, "moveout_calc_complete")).toHaveLength(
    0,
  );

  // 오류를 고치면 퇴실 몫이 처음 보이는 순간 한 번 난다
  const meterMoveout = byKey(page, K3.meterMoveout).first();
  await fillVisible(meterMoveout, "1160");
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_complete").map(normalize),
    )
    .toEqual([{ basis: "meter", utility: "electric", span: "one_month" }]);

  // 값을 다시 바꿔도 더 나지 않는다
  await fillVisible(meterMoveout, "1170");
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(consented.tracker, "moveout_calc_complete")).toHaveLength(
    1,
  );

  await clickVisible(byKey(page, K3.noticeCopy));
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_notice_copy").map(normalize),
    )
    .toEqual([{ basis: "meter", utility: "electric" }]);
  const sent = JSON.stringify([
    ...eventParams(consented.tracker, "moveout_calc_complete").map(normalize),
    ...eventParams(consented.tracker, "moveout_notice_copy").map(normalize),
  ]);
  for (const secret of [
    "201호",
    "2026",
    "1160",
    "1170",
    "12000",
    "90000",
    "안내",
  ]) {
    expect(sent).not.toContain(secret);
  }

  // 일수 기준: 30일 고정을 먼저 고르고 나머지 칸을 채워 day_rule 이 fixed30 으로 나게 한다
  const daysPage = await consented.context.newPage();
  await daysPage.goto("/moveout");
  await clickVisible(byKey(daysPage, K3.basisDays));
  await clickVisible(byKey(daysPage, K3.utilityWater));
  await clickVisible(byKey(daysPage, K3.dayruleFixed30));
  await fillVisible(byKey(daysPage, K3.unitName), DAYS_INPUT.unitName);
  await fillVisible(byKey(daysPage, K3.moveoutDate), DAYS_INPUT.moveoutDate);
  await fillVisible(byKey(daysPage, K3.startDate), DAYS_INPUT.startDate);
  await fillVisible(
    byKey(daysPage, K3.monthShare).first(),
    String(DAYS_INPUT.monthShare.water),
  );
  await expect
    .poll(() =>
      eventParams(consented.tracker, "moveout_calc_complete", daysPage).map(
        normalize,
      ),
    )
    .toEqual([
      {
        basis: "days",
        utility: "water",
        day_rule: "fixed30",
        span: "one_month",
      },
    ]);
  await consented.context.close();

  // 클립보드 쓰기가 거절되면 복사 이벤트가 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  await denied.page.goto("/moveout");
  await enterMoveoutMeterInput(denied.page);
  await expect
    .poll(() => eventParams(denied.tracker, "moveout_calc_complete").length)
    .toBe(1);
  await clickVisible(byKey(denied.page, K3.noticeCopy));
  await expect(byKey(denied.page, K3.noticeCopyError)).toBeVisible();
  await denied.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "moveout_notice_copy")).toHaveLength(0);
  await denied.context.close();

  // 동의 전에 입력하고 복사한 뒤 동의하면 계산 완료만 한 번 난다
  const early = await newTrackedContext(browser);
  await early.page.goto("/moveout");
  await enterMoveoutMeterInput(early.page);
  await clickVisible(byKey(early.page, K3.noticeCopy));
  await expect(byKey(early.page, K3.noticeCopied)).toBeVisible();
  expect(moveoutEvents(early.tracker)).toEqual([]);
  await acceptConsent(early.page);
  await expect
    .poll(() => eventParams(early.tracker, "moveout_calc_complete").length)
    .toBe(1);
  await early.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(early.tracker, "moveout_calc_complete")).toHaveLength(1);
  expect(eventParams(early.tracker, "moveout_notice_copy")).toHaveLength(0);
  await early.context.close();
});
