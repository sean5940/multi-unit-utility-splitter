import { expect, test } from "vitest";
import { isSettlementMonthMissing } from "../../lib/settlement-file";
import { BASE_INPUT, attempt } from "./support/i2-base";

test("TC-multi-unit-utility-splitter-i4-010 isSettlementMonthMissing 이 YYYY-MM 이 아닌 정산 월을 빈 것으로 본다", () => {
  expect(
    attempt(() =>
      isSettlementMonthMissing({ ...BASE_INPUT, month: "2026-11" }),
    ),
  ).toBe(false);

  for (const month of ["", "2026-13", "2026-1", "2026-11-01"]) {
    expect(
      attempt(() => isSettlementMonthMissing({ ...BASE_INPUT, month })),
    ).toBe(true);
  }
});
