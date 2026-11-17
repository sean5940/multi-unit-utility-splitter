import { expect, test } from "@playwright/test";
import { BASE_EXPECTED } from "../../test/acceptance/support/i2-base";
import { MONTH_ERROR_TEXT } from "../../test/acceptance/support/i4-base";
import {
  K,
  K4,
  byKey,
  clickVisible,
  describedByIds,
  enterBaseInput,
  fillVisible,
  importSettlementFile,
  readDownloadText,
} from "../support/app";

test("TC-multi-unit-utility-splitter-i4-009 정산 월이 빈 내보내기는 파일 없이 정산 월 칸 아래 문장을 보이고, 정산 월을 넣고 내보낸 파일은 다시 불러와진다", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);

  // 정산 월을 비우고 내보내면 2초 동안 내려받기가 없고 칸 아래 문장이 보인다
  const billMonth = byKey(page, K.billMonth);
  const fileExport = byKey(page, K.fileExport);
  await fillVisible(billMonth, "");
  let downloads = 0;
  page.on("download", () => {
    downloads += 1;
  });
  await expect(fileExport).toBeEnabled();
  await clickVisible(fileExport);
  await page.waitForTimeout(2000);
  expect(downloads).toBe(0);

  const monthError = byKey(page, K4.monthError);
  await expect(monthError).toHaveText(MONTH_ERROR_TEXT);
  await expect(monthError).toHaveAttribute("role", "alert");
  await expect(billMonth).toHaveAttribute("aria-invalid", "true");
  const errorId = await monthError.getAttribute("id");
  expect(errorId).toBeTruthy();
  expect(await describedByIds(billMonth)).toContain(errorId);
  expect(await describedByIds(fileExport)).toContain(errorId);
  await expect(billMonth).toBeFocused();
  await expect(fileExport).toBeEnabled();
  await expect(byKey(page, K.resultAmount)).toHaveText(
    BASE_EXPECTED.units.map((unit) => unit.amount),
  );

  // 정산 월을 넣으면 문장이 사라지고 다시 누른 내보내기는 파일을 내려준다
  await fillVisible(billMonth, "2026-11");
  await expect(monthError).toHaveCount(0);
  await expect(billMonth).not.toHaveAttribute("aria-invalid", "true");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    fileExport.click(),
  ]);
  expect(download.suggestedFilename()).toBe("공과금정산-2026-11.json");
  const text = await readDownloadText(download);

  // 저장소가 빈 새 컨텍스트에서 그 파일을 불러오면 정산 월과 금액이 되살아난다
  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto("/");
  await importSettlementFile(freshPage, {
    name: "공과금정산-2026-11.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await expect(byKey(freshPage, K.billMonth)).toHaveValue("2026-11");
  await expect(byKey(freshPage, K.resultAmount)).toHaveText(
    BASE_EXPECTED.units.map((unit) => unit.amount),
  );
  await fresh.close();
});
