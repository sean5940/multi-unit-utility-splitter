// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from "vitest";
import type { SettlementInput } from "../../lib/split";
import {
  loadSettlement,
  nextMonth,
  nextMonthInput,
  saveSettlement,
} from "../../lib/storage";

const SAVED: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [
    { name: "101호", prev: 1000, curr: 1100 },
    { name: "102호", prev: 1000, curr: 1150 },
    { name: "103호", prev: 1000, curr: 1200 },
  ],
};

describe("정산 저장 인수 시험", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test("TC-multi-unit-utility-splitter-014 다음 달 정산 입력을 직전 이번 달 눈금으로 만든다", () => {
    saveSettlement(SAVED);
    const loaded = loadSettlement();
    const next = nextMonthInput(SAVED);

    expect(loaded).toEqual(SAVED);
    expect(next).toMatchObject({
      month: "2026-12",
      utility: "electric",
      method: "proportional",
      units: [
        { name: "101호", prev: 1100, curr: null },
        { name: "102호", prev: 1150, curr: null },
        { name: "103호", prev: 1200, curr: null },
      ],
    });
    expect(nextMonth("2026-12")).toBe("2027-01");
  });
});
