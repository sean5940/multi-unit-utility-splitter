import { expect, test, type Page } from "@playwright/test";
import { uxKeys } from "../../lib/ux-keys";
import {
  BASE_EXPECTED,
  NEXT_MONTH_READINGS,
  PREV_TOTAL_HINT_TEXT,
  PREV_TOTAL_KEY,
  SETTLEMENT_KEY,
  TOTAL_WAIT_TEXT,
} from "../../test/acceptance/support/i5-base";
import {
  K,
  K5,
  byKey,
  describedByIds,
  enterBaseInput,
  fillVisible,
  importSettlementFile,
  openNextMonth,
  readDownloadText,
  saveBaseSettlement,
  waitForSavedSettlement,
} from "../support/app";

const RESULT_ROW = uxKeys.multiUnitUtilitySplitterI201ResultRow;
const BASE_AMOUNTS = BASE_EXPECTED.units.map((unit) => unit.amount);

// 이번 달 눈금 칸에 호실 순서대로 값을 넣는다
async function fillCurrentReadings(
  page: Page,
  readings: readonly string[],
): Promise<void> {
  const rows = byKey(page, K.unitRow);
  for (const [index, value] of readings.entries()) {
    await fillVisible(byKey(rows.nth(index), K.unitCurr), value);
  }
}

// 저장된 완결 정산의 고지서 총액이 그 값이 될 때까지 기다린다(탭을 닫기 전 저장을 잃지 않게)
async function waitForSavedBillTotal(page: Page, total: number): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const raw = localStorage.getItem(key);
        if (raw === null) return null;
        try {
          return (JSON.parse(raw) as { billTotal?: unknown }).billTotal ?? null;
        } catch {
          return null;
        }
      }, SETTLEMENT_KEY),
    )
    .toBe(total);
}

test("TC-multi-unit-utility-splitter-i5-001 탭을 닫고 다시 열어 다음 달 정산을 시작하면 지난달 눈금이 채워지고 두 칸이 비며 총액 칸 아래 지난달 총액 문구가 보인다", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const first = await context.newPage();
  await first.goto("/");
  await expect(
    first.getByText("공과금 정산", { exact: true }).first(),
  ).toBeVisible();
  await enterBaseInput(first);
  await expect(byKey(first, K.resultAmount)).toHaveText(BASE_AMOUNTS);
  await waitForSavedSettlement(first);
  await first.close();

  const page = await openNextMonth(context);
  const rows = byKey(page, K.unitRow);
  for (const [index, prev] of ["1100", "1150", "1200"].entries()) {
    await expect(byKey(rows.nth(index), K.unitPrev)).toHaveValue(prev);
    await expect(byKey(rows.nth(index), K.unitCurr)).toHaveValue("");
  }
  const billTotal = byKey(page, K.billTotal);
  await expect(billTotal).toHaveValue("");
  await expect(byKey(page, K.billMonth)).toHaveValue("2026-12");

  const hint = byKey(page, K5.prevTotalHint);
  await expect(hint).toHaveCount(1);
  await expect(hint).toHaveText(PREV_TOTAL_HINT_TEXT);
  const hintId = await hint.getAttribute("id");
  expect(hintId).toBeTruthy();
  expect(await describedByIds(billTotal)).toContain(hintId);
  expect(
    await hint.evaluate((element) => element.closest("button, a") === null),
  ).toBe(true);
  expect(
    await hint.evaluate(
      (element) => element.querySelector("button, a") === null,
    ),
  ).toBe(true);
  await hint.click();
  await expect(billTotal).toHaveValue("");
  const placeholder = (await billTotal.getAttribute("placeholder")) ?? "";
  expect(placeholder).not.toContain("90,000");
  expect(placeholder).not.toContain("90000");

  await expect(byKey(page, K.resultAmount)).toHaveCount(0);
  await expect(byKey(page, K.totalAmount)).toHaveText("계산 전");
  await expect(byKey(page, K.noticeOpen)).toBeDisabled();

  await page.reload();
  await expect(byKey(page, K5.prevTotalHint)).toHaveText(PREV_TOTAL_HINT_TEXT);
  await context.close();
});

test("TC-multi-unit-utility-splitter-i5-003 이번 달 눈금만 넣으면 금액 대신 대기 문장이 보이고 총액을 넣으면 세 호실 금액이 나온다", async ({
  browser,
}) => {
  const context = await browser.newContext();
  await saveBaseSettlement(context);
  const page = await openNextMonth(context);

  await fillCurrentReadings(page, [NEXT_MONTH_READINGS[0]]);
  const wait = byKey(page, K5.totalWait);
  await expect(wait).toHaveCount(0);

  await fillCurrentReadings(page, NEXT_MONTH_READINGS);
  await expect(wait).toHaveCount(1);
  await expect(wait).toHaveText(TOTAL_WAIT_TEXT);
  await expect(wait).toHaveAttribute("role", "status");
  const billTotal = byKey(page, K.billTotal);
  const waitId = await wait.getAttribute("id");
  const hintId = await byKey(page, K5.prevTotalHint).getAttribute("id");
  expect(waitId).toBeTruthy();
  expect(hintId).toBeTruthy();
  const described = await describedByIds(billTotal);
  expect(described).toContain(waitId);
  expect(described).toContain(hintId);

  await expect(byKey(page, K.resultAmount)).toHaveCount(0);
  await expect(byKey(page, RESULT_ROW)).toHaveCount(0);
  for (const amount of BASE_AMOUNTS) {
    await expect(page.locator("body")).not.toContainText(amount);
  }
  await expect(byKey(page, K.totalAmount)).toHaveText("계산 전");
  await expect(byKey(page, K.noticeOpen)).toBeDisabled();
  await expect(billTotal).not.toHaveAttribute("aria-invalid", "true");
  await expect(byKey(page, K.readingError)).toHaveCount(0);

  await fillVisible(billTotal, "90000");
  await expect(wait).toHaveCount(0);
  await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);
  await expect(byKey(page, K.totalAmount)).toHaveText(BASE_EXPECTED.total);
  await expect(byKey(page, K.noticeOpen)).toBeEnabled();
  await context.close();

  // 셋째 이번 달 눈금이 지난달보다 작으면 눈금 오류가 먼저이고 대기 문장은 없다
  const other = await browser.newContext();
  await saveBaseSettlement(other);
  const decreased = await openNextMonth(other);
  await fillCurrentReadings(decreased, ["1200", "1300", "1050"]);
  // 눈금 오류는 칸을 떠날 때 보인다(1차 TC-006 과 같은 방식)
  await byKey(byKey(decreased, K.unitRow).nth(2), K.unitCurr).blur();
  await expect(byKey(decreased, K.readingError).first()).toBeVisible();
  await expect(byKey(decreased, K5.totalWait)).toHaveCount(0);
  await other.close();
});

test("TC-multi-unit-utility-splitter-i5-005 지난달 총액 문구는 이번 달 총액을 넣은 뒤에도 남고 파일 불러오기나 정산 월 변경에는 사라진다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  const context = await browser.newContext();
  await saveBaseSettlement(context);
  const page = await openNextMonth(context);
  await fillCurrentReadings(page, NEXT_MONTH_READINGS);
  await fillVisible(byKey(page, K.billTotal), "85000");
  await expect(byKey(page, K5.prevTotalHint)).toHaveText(PREV_TOTAL_HINT_TEXT);
  await waitForSavedBillTotal(page, 85000);
  await page.reload();
  await expect(byKey(page, K5.prevTotalHint)).toHaveText(PREV_TOTAL_HINT_TEXT);
  await page.close();

  const next = await openNextMonth(context);
  await expect(byKey(next, K5.prevTotalHint)).toHaveText(
    "지난달 총액 85,000원",
  );
  await expect(byKey(next, K.billMonth)).toHaveValue("2027-01");
  await fillVisible(byKey(next, K.billMonth), "2026-11");
  await expect(byKey(next, K5.prevTotalHint)).toHaveCount(0);
  await context.close();

  // 새 컨텍스트에서 기준 입력을 내보낸 파일
  const exporter = await browser.newContext({ acceptDownloads: true });
  const exportPage = await exporter.newPage();
  await exportPage.goto("/");
  await enterBaseInput(exportPage);
  await expect(byKey(exportPage, K.resultAmount)).toHaveCount(3);
  const fileExport = byKey(exportPage, K.fileExport);
  await expect(fileExport).toBeVisible();
  const [download] = await Promise.all([
    exportPage.waitForEvent("download"),
    fileExport.click(),
  ]);
  const text = await readDownloadText(download);
  await exporter.close();

  // 다음 달 정산을 시작해 문구가 보이는 상태에서 그 파일을 불러온다
  const importer = await browser.newContext();
  await saveBaseSettlement(importer);
  const importPage = await openNextMonth(importer);
  await expect(byKey(importPage, K5.prevTotalHint)).toHaveText(
    PREV_TOTAL_HINT_TEXT,
  );
  await importSettlementFile(importPage, {
    name: download.suggestedFilename(),
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await expect(byKey(importPage, K.importDone)).toBeVisible();
  await expect(byKey(importPage, K5.prevTotalHint)).toHaveCount(0);
  expect(
    await importPage.evaluate(
      (key) => localStorage.getItem(key),
      PREV_TOTAL_KEY,
    ),
  ).toBeNull();
  // 총액 칸은 i2 TC-009 처럼 천 단위 쉼표 꼴로 보인다(값은 90000)
  await expect(byKey(importPage, K.billTotal)).toHaveValue("90,000");
  expect((JSON.parse(text) as { version?: unknown }).version).toBe(1);
  await importer.close();
});
