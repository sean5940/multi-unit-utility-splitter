import { expect, test, type Page } from "@playwright/test";
import { SETTLEMENT_STORAGE_KEY } from "../../lib/storage";
import {
  BASE_EXPECTED,
  BASE_INPUT,
} from "../../test/acceptance/support/i2-base";
import {
  EVENT_SETTLE_MS,
  FIRST_NOTICE_KEY,
  K,
  acceptConsent,
  baseSettlementFile,
  byKey,
  clickVisible,
  daysAgoIso,
  enterBaseInput,
  eventParams,
  fileWithoutUnits,
  fillVisible,
  importSettlementFile,
  memoTextFile,
  newTrackedContext,
  openLimitDialog,
  readDownloadText,
  trackAnalytics,
  waitForSavedSettlement,
  type AnalyticsTracker,
} from "../support/app";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  tracker = await trackAnalytics(context);
});

// 기준 입력의 호실 이름·눈금과 금액이 화면에 있는지 본다
async function expectBaseValues(page: Page): Promise<void> {
  const rows = byKey(page, K.unitRow);
  for (const [index, unit] of BASE_INPUT.units.entries()) {
    await expect(byKey(rows.nth(index), K.unitName)).toHaveValue(unit.name);
    await expect(byKey(rows.nth(index), K.unitPrev)).toHaveValue(
      String(unit.prev),
    );
    await expect(byKey(rows.nth(index), K.unitCurr)).toHaveValue(
      String(unit.curr),
    );
  }
  await expect(byKey(page, K.resultAmount)).toHaveText(
    BASE_EXPECTED.units.map((unit) => unit.amount),
  );
  await expect(byKey(page, K.totalAmount)).toHaveText(BASE_EXPECTED.total);
}

async function storedSettlement(page: Page): Promise<string | null> {
  return page.evaluate(
    (key) => localStorage.getItem(key),
    SETTLEMENT_STORAGE_KEY,
  );
}

test("TC-multi-unit-utility-splitter-i2-005 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 닫은 뒤 호실은 4개다", async ({
  page,
}) => {
  await page.goto("/");
  const dialog = await openLimitDialog(page);
  await expect(dialog).toContainText("5번째 호실부터는 구독으로 계산합니다");
  await expect(byKey(page, K.unitRow)).toHaveCount(4);
  await expect(byKey(page, K.limitPriceMonthly)).toHaveText("월 4,900원");
  await expect(byKey(page, K.limitPriceYearly)).toHaveText("연 39,000원");
  await expect(byKey(page, K.limitStartMonthly)).toHaveText("월 구독 시작");
  await expect(byKey(page, K.limitStartYearly)).toHaveText("연 구독 시작");

  await clickVisible(byKey(page, K.limitClose));
  await expect(dialog).toBeHidden();
  await expect(byKey(page, K.unitRow)).toHaveCount(4);
  await expect(byKey(page, K.unitAdd)).toBeFocused();

  await clickVisible(byKey(page, K.unitAdd));
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(byKey(page, K.unitRow)).toHaveCount(4);
});

test("TC-multi-unit-utility-splitter-i2-009 내보낸 정산 파일을 저장소가 빈 화면에서 불러오면 기준 입력과 금액이 되살아난다", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await expect(byKey(page, K.fileExport)).toBeEnabled();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    byKey(page, K.fileExport).click(),
  ]);
  expect(download.suggestedFilename()).toBe("공과금정산-2026-11.json");

  const text = await readDownloadText(download);
  const file = JSON.parse(text);
  expect(file.format).toBe("hosil-utility-split/settlement");
  expect(file.version).toBe(1);
  // 기준 입력에 든 칸만 견준다. 비어 있는 고지서 사용량 칸을 빼고 쓰는 직렬화도 받는다
  expect(file.settlement).toMatchObject({
    month: BASE_INPUT.month,
    utility: BASE_INPUT.utility,
    billTotal: BASE_INPUT.billTotal,
    method: BASE_INPUT.method,
    units: BASE_INPUT.units,
  });
  expect(text).not.toContain('"amount"');
  expect(text).not.toContain('"ratioPct"');

  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto("/");
  await expect(byKey(freshPage, K.nextMonth)).toHaveCount(0);
  await expect(byKey(freshPage, K.fileExport)).toBeDisabled();

  await importSettlementFile(freshPage, {
    name: "공과금정산-2026-11.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await expect(byKey(freshPage, K.utilityElectric)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(byKey(freshPage, K.methodProportional)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(byKey(freshPage, K.billTotal)).toHaveValue("90,000");
  await expectBaseValues(freshPage);
  await expect(byKey(freshPage, K.importDone)).toHaveText(
    "정산 파일을 불러왔습니다.",
  );
  await expect(byKey(freshPage, K.importDone)).toHaveAttribute(
    "role",
    "status",
  );
  await expect.poll(() => storedSettlement(freshPage)).not.toBeNull();
  await fresh.close();
});

test("TC-multi-unit-utility-splitter-i2-011 이 정산기가 만들지 않은 파일을 불러오면 오류 문구가 보이고 화면 입력과 저장소가 그대로다", async ({
  page,
}) => {
  const importErrorText =
    "불러오지 못했습니다. 이 정산기에서 내보낸 정산 파일(.json)을 골라 주세요.";
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await waitForSavedSettlement(page);
  const before = await storedSettlement(page);
  expect(before).not.toBeNull();

  await importSettlementFile(page, memoTextFile());
  const importError = byKey(page, K.importError);
  await expect(importError).toHaveText(importErrorText);
  await expect(importError).toHaveAttribute("role", "alert");
  // aria-describedby 가 가리키는 요소 가운데 하나가 오류 문구 요소이거나 그것을 감싸면 된다
  const describesError = await byKey(page, K.fileImport).evaluate(
    (element, errorKey) => {
      const ids = (element.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter(Boolean);
      return ids.some((id) => {
        const target = document.getElementById(id);
        if (!target) return false;
        return (
          target.getAttribute("data-ux-key") === errorKey ||
          target.querySelector(`[data-ux-key="${errorKey}"]`) !== null
        );
      });
    },
    K.importError,
  );
  expect(describesError).toBe(true);
  await expect(byKey(page, K.importDone)).toHaveCount(0);
  await expectBaseValues(page);
  expect(await storedSettlement(page)).toBe(before);

  await importSettlementFile(page, fileWithoutUnits());
  await expect(byKey(page, K.importError)).toHaveText(importErrorText);
  await expectBaseValues(page);
  expect(await storedSettlement(page)).toBe(before);
});

test("TC-multi-unit-utility-splitter-i2-012 동의 뒤 첫 이번 달 눈금 입력에 calc_start 가 한 번 나고 파일을 불러온 값과 동의 전·거절 뒤에는 나지 않는다", async ({
  page,
  browser,
}) => {
  // 동의 전
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(tracker.entries).toHaveLength(0);
  expect(tracker.blockedRequests).toHaveLength(0);

  // 거절 뒤
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await enterBaseInput(rejected.page);
  await expect(byKey(rejected.page, K.resultAmount)).toHaveCount(3);
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(rejected.tracker.entries).toHaveLength(0);
  expect(rejected.tracker.blockedRequests).toHaveLength(0);
  await rejected.context.close();

  // 수락 뒤 파일을 불러오면 calc_start 가 없다
  const accepted = await newTrackedContext(browser);
  await accepted.page.goto("/");
  await acceptConsent(accepted.page);
  await importSettlementFile(accepted.page, baseSettlementFile());
  await expect(byKey(accepted.page, K.importDone)).toBeVisible();
  await accepted.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(accepted.tracker, "calc_start")).toHaveLength(0);

  // 이번 달 눈금을 고치면 한 번만 난다
  const readings = byKey(accepted.page, K.unitCurr);
  await fillVisible(readings.nth(0), "1110");
  await fillVisible(readings.nth(1), "1160");
  await fillVisible(readings.nth(2), "1210");
  await expect
    .poll(() => eventParams(accepted.tracker, "calc_start"))
    .toEqual([{ utility: "electric", method: "proportional" }]);
  await accepted.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(accepted.tracker, "calc_start")).toHaveLength(1);
  await accepted.context.close();
});

// 동의를 마치고 첫 안내문 시각을 days 일 전으로 둔다
async function prepareConsented(page: Page, days: number): Promise<void> {
  await page.goto("/");
  await acceptConsent(page);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    FIRST_NOTICE_KEY,
    daysAgoIso(days),
  ] as const);
}

test("TC-multi-unit-utility-splitter-i2-016 첫 안내문 뒤 20~40일 사이에 다시 계산하면 cycle_return 이 나고 파일을 불러온 것만으로는 나지 않는다", async ({
  browser,
}) => {
  const first = await newTrackedContext(browser);
  await prepareConsented(first.page, 25);
  await importSettlementFile(first.page, baseSettlementFile());
  await expect(byKey(first.page, K.importDone)).toBeVisible();
  await first.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(first.tracker, "calc_start")).toHaveLength(0);
  expect(eventParams(first.tracker, "cycle_return")).toHaveLength(0);

  await fillVisible(byKey(first.page, K.unitCurr).first(), "1110");
  await expect
    .poll(() => eventParams(first.tracker, "cycle_return"))
    .toEqual([{ days_since_first_notice: 25 }]);
  await expect
    .poll(() => eventParams(first.tracker, "calc_start").length)
    .toBe(1);
  // 늦게 나는 중복을 잡으려고 잠시 기다린 뒤 다시 센다
  await first.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(first.tracker, "calc_start")).toHaveLength(1);
  expect(eventParams(first.tracker, "cycle_return")).toHaveLength(1);

  // 같은 컨텍스트에서 다시 열어 눈금을 바꿔도 다시 나지 않는다
  const second = await first.context.newPage();
  await second.goto("/");
  await fillVisible(byKey(second, K.unitCurr).first(), "1120");
  await second.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(first.tracker, "cycle_return", second)).toHaveLength(0);
  await first.context.close();

  // 10일 전이나 45일 전이면 눈금을 바꿔도 나지 않는다
  for (const days of [10, 45]) {
    const other = await newTrackedContext(browser);
    await prepareConsented(other.page, days);
    await importSettlementFile(other.page, baseSettlementFile());
    await expect(byKey(other.page, K.importDone)).toBeVisible();
    await fillVisible(byKey(other.page, K.unitCurr).first(), "1110");
    await other.page.waitForTimeout(EVENT_SETTLE_MS);
    expect(eventParams(other.tracker, "cycle_return")).toHaveLength(0);
    await other.context.close();
  }
});
