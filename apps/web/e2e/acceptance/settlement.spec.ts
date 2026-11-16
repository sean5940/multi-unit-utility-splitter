import { expect, test } from "@playwright/test";
import {
  K,
  byKey,
  clickVisible,
  enterTc001,
  ensureUnitRows,
  fillVisible,
  trackAnalytics,
  waitForSavedSettlement,
} from "../support/app";

test.beforeEach(async ({ context }) => {
  await trackAnalytics(context);
});

test("TC-multi-unit-utility-splitter-001 첫 화면에서 사용량 비례·균등 금액이 호실 줄에 보인다", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText("공과금 정산", { exact: true }).first(),
  ).toBeVisible();

  await enterTc001(page);
  const amounts = byKey(page, K.resultAmount);
  await expect(amounts).toHaveText(["20,000원", "30,000원", "40,000원"]);
  await expect(byKey(page, K.resultRatio)).toHaveText([
    "22.2%",
    "33.3%",
    "44.4%",
  ]);

  await clickVisible(byKey(page, K.methodEqual));
  await expect(amounts).toHaveText(["30,000원", "30,000원", "30,000원"]);
  await expect(page.getByText("90,000원", { exact: true })).toBeVisible();
});

test("TC-multi-unit-utility-splitter-004 공용분 분리를 고르면 금액과 공용분 문장이 보인다", async ({
  page,
}) => {
  await page.goto("/");
  await enterTc001(page);
  await fillVisible(byKey(page, K.billUsage), "500");
  await clickVisible(byKey(page, K.methodCommon));

  await expect(byKey(page, K.resultAmount)).toHaveText([
    "21,000원",
    "30,000원",
    "39,000원",
  ]);
  await expect(byKey(page, K.commonShare)).toHaveText(
    "공용분 9,000원(사용량 50)을 호실마다 3,000원씩 더했습니다.",
  );

  await clickVisible(byKey(page, K.methodProportional));
  await expect(byKey(page, K.commonShare)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-006 잘못된 눈금을 넣으면 칸 옆 오류 문구가 보이고 금액이 숨는다", async ({
  page,
}) => {
  await page.goto("/");
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);

  const thirdRow = byKey(page, K.unitRow).nth(2);
  const thirdCurr = byKey(thirdRow, K.unitCurr);
  await fillVisible(byKey(thirdRow, K.unitPrev), "1200");
  await fillVisible(thirdCurr, "1180");
  await thirdCurr.blur();

  await expect(byKey(thirdRow, K.readingError)).toHaveText(
    "이번 달 눈금이 지난달 눈금보다 작습니다. 계량기를 다시 읽어 이번 달 눈금을 고쳐 주세요.",
  );
  await expect(thirdCurr).toHaveAttribute("aria-invalid", "true");
  await expect(byKey(page, K.resultAmount)).toHaveCount(0);
  await expect(page.getByText("계산 전", { exact: true })).toBeVisible();
  await expect(byKey(page, K.noticeOpen)).toBeDisabled();

  // 눈금을 TC-001 값으로 되돌린 뒤 공용분 분리에서 고지서 사용량을 호실 합보다 작게 넣는다
  await fillVisible(byKey(thirdRow, K.unitPrev), "1000");
  await fillVisible(thirdCurr, "1200");
  await clickVisible(byKey(page, K.methodCommon));
  await fillVisible(byKey(page, K.billUsage), "200");

  await expect(byKey(page, K.usageSumError)).toHaveText(
    "호실 사용량 합이 고지서 사용량보다 큽니다. 고지서의 사용량이나 호실 눈금을 다시 확인해 주세요.",
  );
  await expect(byKey(page, K.resultAmount)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-010 호실 4개에서 호실 추가를 누르면 구독 안내 창이 뜨고 호실은 4개로 남는다", async ({
  page,
}) => {
  await page.goto("/");
  await ensureUnitRows(page, 4);
  const unitAdd = byKey(page, K.unitAdd);
  const dialog = page.getByRole("dialog").and(byKey(page, K.limitDialog));

  await clickVisible(unitAdd);
  await expect(dialog).toBeVisible();
  await expect(byKey(dialog, K.limitPriceMonthly)).toHaveText("월 4,900원");
  await expect(byKey(dialog, K.limitPriceYearly)).toHaveText("연 39,000원");
  await expect(byKey(dialog, K.limitStartMonthly)).toBeVisible();
  await expect(byKey(dialog, K.limitStartYearly)).toBeVisible();

  await clickVisible(byKey(dialog, K.limitClose));
  await expect(dialog).toBeHidden();
  await expect(byKey(page, K.unitRow)).toHaveCount(4);
  await expect(unitAdd).toBeFocused();

  await clickVisible(unitAdd);
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(byKey(page, K.unitRow)).toHaveCount(4);
});

test("TC-multi-unit-utility-splitter-015 탭을 닫고 다시 열어 다음 달 정산을 시작한다", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(byKey(page, K.nextMonth)).toHaveCount(0);
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await waitForSavedSettlement(page);
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto("/");
  await clickVisible(byKey(reopened, K.nextMonth));

  const prevValues = byKey(reopened, K.unitPrev);
  const currValues = byKey(reopened, K.unitCurr);
  await expect(prevValues).toHaveCount(3);
  for (const [index, value] of ["1100", "1150", "1200"].entries()) {
    await expect(prevValues.nth(index)).toHaveValue(value);
    await expect(currValues.nth(index)).toHaveValue("");
  }
});
