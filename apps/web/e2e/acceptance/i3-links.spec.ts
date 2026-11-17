import { expect, test, type Page } from "@playwright/test";
import {
  clearEmulatorDocuments,
  emulatorEnabled,
  readEmulatorDocuments,
} from "../support/emulator";
import { uxKeys } from "../../lib/ux-keys";
import { MOVEOUT_REF_KEY } from "../../test/acceptance/support/i3-base";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  ensureUnitRows,
  enterMoveoutMeterInput,
  eventParams,
  fillVisible,
  newTrackedContext,
  trackAnalytics,
  type AnalyticsTracker,
} from "../support/app";

// 에뮬레이터 문서를 시험끼리 나눠 쓰지 않게 한 워커에서 차례로 돌린다(2차 i2-pricing 과 같다)
test.describe.configure({ mode: "default" });

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  // 에뮬레이터 밖에서는 비우지 않는다. 준비가 예외로 지면 시험이 판정 없이 끝난다
  if (emulatorEnabled()) await clearEmulatorDocuments();
  tracker = await trackAnalytics(context);
});

// params 가 없는 이벤트와 빈 객체를 같은 것으로 본다
function normalize(params: unknown): unknown {
  return params ?? {};
}

function pathAndSearch(page: Page): string {
  const url = new URL(page.url());
  return url.pathname + url.search;
}

// 에뮬레이터가 없거나 읽지 못하면 사유 문자열이 와서 문서 내용 기대가 진다
async function registered() {
  const documents = await readEmulatorDocuments("preregistrations");
  if (typeof documents === "string") return documents;
  return documents.map(({ fields }) => ({
    email: fields.email?.stringValue,
    plan:
      fields.plan && "nullValue" in fields.plan
        ? null
        : fields.plan?.stringValue,
  }));
}

test("TC-multi-unit-utility-splitter-i3-008 퇴실 페이지와 정산 입력 화면이 서로 링크로 열리고 다시 연 퇴실 페이지는 비어 있다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await enterMoveoutMeterInput(page);
  const mainLink = byKey(page, K3.mainLink);
  await expect(mainLink).toHaveText("매달 호실 정산하기");
  await clickVisible(mainLink);
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");
  await expect(byKey(page, K.billTotal)).toBeVisible();
  await expect(byKey(page, K.unitRow).first()).toBeVisible();

  const moveoutLink = byKey(page, K3.moveoutLink);
  await expect(moveoutLink).toHaveText("퇴실 일할 계산기");
  await clickVisible(moveoutLink);
  await expect.poll(() => new URL(page.url()).pathname).toBe("/moveout");

  // 다시 연 퇴실 페이지는 앞에서 넣은 값을 하나도 기억하지 않는다
  await expect(byKey(page, K3.unitName)).toHaveValue("");
  await expect(byKey(page, K3.moveoutDate)).toHaveValue("");
  await expect(byKey(page, K3.billTotal).first()).toHaveValue("");
  await expect(byKey(page, K3.billUsage).first()).toHaveValue("");
  await expect(byKey(page, K3.meterPrev).first()).toHaveValue("");
  await expect(byKey(page, K3.meterMoveout).first()).toHaveValue("");
  await expect(byKey(page, K3.utilityElectric)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(byKey(page, K3.basisMeter)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(byKey(page, K3.resultEmpty)).toBeVisible();

  // 퇴실 시각 표지(muus.moveout_ref.v1)는 시각 문자열이라 값 검사에서 뺀다
  const stored = await page.evaluate((refKey) => {
    const values: string[] = [];
    for (const storage of [localStorage, sessionStorage]) {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key === null || key === refKey) continue;
        const value = storage.getItem(key);
        if (value !== null) values.push(value);
      }
    }
    return values.join("\n");
  }, MOVEOUT_REF_KEY);
  expect(stored).not.toContain("201호");
  expect(stored).not.toContain("1160");
});

test("TC-multi-unit-utility-splitter-i3-009 퇴실 페이지 구독 안내 줄에서 가격 화면을 열면 가격·출시 예정·사전 등록 입력이 보인다", async ({
  page,
}) => {
  await page.goto("/moveout");
  await expect(byKey(page, K3.subNotice)).toHaveText(
    "본 정산표 안에서 여러 호실의 입주·퇴실 날짜를 반영하는 기능은 월 4,900원·연 39,000원 구독으로 출시 예정입니다.",
  );
  const pricingLink = byKey(page, K3.pricingLink);
  await expect(pricingLink).toHaveText("구독 안내 보기");
  await clickVisible(pricingLink);
  await expect.poll(() => pathAndSearch(page)).toBe("/pricing?source=moveout");

  await expect(byKey(page, K.planMonthly)).toContainText("월 4,900원");
  await expect(byKey(page, K.planYearly)).toContainText("연 39,000원");
  await expect(byKey(page, K.comingSoon)).toHaveText(
    "구독은 출시 예정입니다. 지금은 결제하지 않습니다.",
  );
  await expect(byKey(page, K.preregEmail)).toBeVisible();
  await expect(byKey(page, K.planSelected)).toHaveCount(0);

  // 돌아가기 링크는 들어온 화면으로 간다
  const back = byKey(page, uxKeys.multiUnitUtilitySplitterI203PricingBack);
  await expect(back).toContainText("계산으로 돌아가기");
  await expect(back).toHaveAttribute("href", "/moveout");
  await page.goto("/pricing");
  await expect(back).toContainText("계산으로 돌아가기");
  await expect(back).toHaveAttribute("href", "/");
});

test("TC-multi-unit-utility-splitter-i3-013 매달 호실 정산하기 클릭 뒤 같은 탭 30분 안의 첫 정산 시작에만 moveout_main_calc_start 가 난다", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);

  // 동의를 마친 컨텍스트: / 에서 수락한 뒤 퇴실 페이지에서 본 정산기 링크를 누른다
  await page.goto("/");
  await acceptConsent(page);
  await page.goto("/moveout");
  await clickVisible(byKey(page, K3.mainLink));
  await expect
    .poll(() => eventParams(tracker, "moveout_to_main_click").map(normalize))
    .toEqual([{}]);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const value = sessionStorage.getItem(key);
        return value !== null && !Number.isNaN(Date.parse(value));
      }, MOVEOUT_REF_KEY),
    )
    .toBe(true);

  // 열린 정산 입력 화면의 첫 입력에서 두 이벤트가 같은 params 로 한 번씩 난다
  await fillVisible(byKey(page, K.unitCurr).first(), "1100");
  await expect.poll(() => eventParams(tracker, "calc_start").length).toBe(1);
  await expect
    .poll(() => eventParams(tracker, "moveout_main_calc_start").length)
    .toBe(1);
  expect(eventParams(tracker, "moveout_main_calc_start")).toEqual(
    eventParams(tracker, "calc_start"),
  );
  await expect
    .poll(() =>
      page.evaluate((key) => sessionStorage.getItem(key), MOVEOUT_REF_KEY),
    )
    .toBeNull();

  // 다른 칸을 더 바꿔도 다시 나지 않는다
  await ensureUnitRows(page, 2);
  await fillVisible(byKey(page, K.unitCurr).nth(1), "1150");
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "moveout_main_calc_start")).toHaveLength(1);

  // 퇴실 페이지를 거치지 않고 / 를 바로 연 컨텍스트
  const direct = await newTrackedContext(browser);
  await direct.page.goto("/");
  await acceptConsent(direct.page);
  await fillVisible(byKey(direct.page, K.unitCurr).first(), "1100");
  await expect
    .poll(() => eventParams(direct.tracker, "calc_start").length)
    .toBe(1);
  await direct.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(direct.tracker, "moveout_main_calc_start")).toHaveLength(
    0,
  );
  await direct.context.close();

  // 표지가 31분 전이면 30분이 지나 쓰지 않는다
  const stale = await newTrackedContext(browser);
  const staleStamp = new Date(Date.now() - 31 * 60_000).toISOString();
  await stale.context.addInitScript(
    ({ key, value }) => sessionStorage.setItem(key, value),
    { key: MOVEOUT_REF_KEY, value: staleStamp },
  );
  await stale.page.goto("/");
  await acceptConsent(stale.page);
  await fillVisible(byKey(stale.page, K.unitCurr).first(), "1100");
  await expect
    .poll(() => eventParams(stale.tracker, "calc_start").length)
    .toBe(1);
  await stale.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(stale.tracker, "moveout_main_calc_start")).toHaveLength(0);
  await stale.context.close();
});

test("TC-multi-unit-utility-splitter-i3-014 퇴실 페이지에서 연 가격 화면에 moveout_pricing_view, 그 화면의 사전 등록 성공에 moveout_preregister_submit 이 난다", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);

  await page.goto("/");
  await acceptConsent(page);
  await page.goto("/moveout");
  await clickVisible(byKey(page, K3.pricingLink));
  await expect.poll(() => pathAndSearch(page)).toBe("/pricing?source=moveout");
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([{ source: "moveout" }]);
  await expect
    .poll(() => eventParams(tracker, "moveout_pricing_view").map(normalize))
    .toEqual([{}]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "pricing_view")).toHaveLength(1);
  expect(eventParams(tracker, "moveout_pricing_view")).toHaveLength(1);

  // 형식이 틀린 이메일에는 등록 이벤트가 없다
  const email = byKey(page, K.preregEmail);
  await fillVisible(email, "abc@");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregError)).toBeVisible();
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "preregister_submit")).toHaveLength(0);
  expect(eventParams(tracker, "moveout_preregister_submit")).toHaveLength(0);

  // 등록에 성공하면 두 이벤트가 한 번씩 나고 이메일 값은 어디에도 없다
  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toBeVisible();
  await expect
    .poll(() => eventParams(tracker, "preregister_submit"))
    .toEqual([{ plan: "none" }]);
  await expect
    .poll(() => eventParams(tracker, "moveout_preregister_submit"))
    .toEqual([{ plan: "none" }]);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "preregister_submit")).toHaveLength(1);
  expect(eventParams(tracker, "moveout_preregister_submit")).toHaveLength(1);
  expect(
    JSON.stringify(tracker.entries.map((item) => item.entry)),
  ).not.toContain("owner@example");
  await expect
    .poll(registered)
    .toEqual([{ email: "owner@example.com", plan: null }]);

  // 퇴실 페이지를 거치지 않고 가격 화면을 바로 열면 퇴실용 이벤트는 없다
  const fresh = await newTrackedContext(browser);
  await fresh.page.goto("/");
  await acceptConsent(fresh.page);
  await fresh.page.goto("/pricing");
  await fillVisible(byKey(fresh.page, K.preregEmail), "owner2@example.com");
  await clickVisible(byKey(fresh.page, K.preregSubmit));
  await expect(byKey(fresh.page, K.preregDone)).toBeVisible();
  await expect
    .poll(() => eventParams(fresh.tracker, "pricing_view"))
    .toEqual([{ source: "page" }]);
  await expect
    .poll(() => eventParams(fresh.tracker, "preregister_submit").length)
    .toBe(1);
  await fresh.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(fresh.tracker, "moveout_pricing_view")).toHaveLength(0);
  expect(eventParams(fresh.tracker, "moveout_preregister_submit")).toHaveLength(
    0,
  );
  await fresh.context.close();
});
