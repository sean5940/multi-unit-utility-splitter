import { describe, expect, test } from "vitest";
import { splitBill, type Method, type SettlementInput } from "../../lib/split";

// AC-001 입력: 세 호실 지난달 1000, 이번 달 1100·1150·1200
const AC001_UNITS = [
  { name: "101호", prev: 1000, curr: 1100 },
  { name: "102호", prev: 1000, curr: 1150 },
  { name: "103호", prev: 1000, curr: 1200 },
];

function settlementInput(
  overrides: Partial<SettlementInput> & { method: Method },
): SettlementInput {
  return {
    month: "2026-11",
    utility: "electric",
    billTotal: 90000,
    billUsage: null,
    units: AC001_UNITS,
    ...overrides,
  };
}

describe("splitBill 인수 시험", () => {
  test("TC-multi-unit-utility-splitter-002 splitBill 이 사용량 비례·균등 금액과 합계 불변식을 지킨다", () => {
    const proportional = splitBill(settlementInput({ method: "proportional" }));
    const equal = splitBill(settlementInput({ method: "equal" }));
    const withRemainder = splitBill(
      settlementInput({ method: "proportional", billTotal: 100000 }),
    );
    const tiedUsage = splitBill(
      settlementInput({
        method: "proportional",
        billTotal: 100000,
        units: [
          { name: "101호", prev: 1000, curr: 1100 },
          { name: "102호", prev: 1000, curr: 1100 },
          { name: "103호", prev: 1000, curr: 1100 },
        ],
      }),
    );

    expect(proportional).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 20000, usage: 100, ratioPct: 22.2 },
          { amount: 30000, usage: 150, ratioPct: 33.3 },
          { amount: 40000, usage: 200, ratioPct: 44.4 },
        ],
        total: 90000,
      },
    });
    expect(equal).toMatchObject({
      ok: true,
      result: {
        units: [{ amount: 30000 }, { amount: 30000 }, { amount: 30000 }],
        total: 90000,
      },
    });
    expect(withRemainder).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 22222, remainder: 0 },
          { amount: 33333, remainder: 0 },
          { amount: 44445, remainder: 1 },
        ],
        total: 100000,
      },
    });
    expect(tiedUsage).toMatchObject({
      ok: true,
      result: {
        units: [{ amount: 33334 }, { amount: 33333 }, { amount: 33333 }],
        total: 100000,
      },
    });
  });

  test("TC-multi-unit-utility-splitter-003 splitBill 이 공용분 분리 금액을 낸다", () => {
    const outcome = splitBill(
      settlementInput({ method: "common_split", billUsage: 500 }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 21000, commonShare: 3000 },
          { amount: 30000, commonShare: 3000 },
          { amount: 39000, commonShare: 3000 },
        ],
        commonUsage: 50,
        commonAmount: 9000,
        commonPerUnit: 3000,
        total: 90000,
      },
    });
  });

  test("TC-multi-unit-utility-splitter-005 splitBill 이 잘못된 눈금과 사용량 합 초과를 오류로 돌려준다", () => {
    const decreased = splitBill(
      settlementInput({
        method: "proportional",
        units: [
          { name: "101호", prev: 1000, curr: 1100 },
          { name: "102호", prev: 1000, curr: 1150 },
          { name: "103호", prev: 1200, curr: 1180 },
        ],
      }),
    );
    const exceeds = splitBill(
      settlementInput({ method: "common_split", billUsage: 200 }),
    );
    const proportionalWithBillUsage = splitBill(
      settlementInput({ method: "proportional", billUsage: 200 }),
    );

    expect(decreased).toMatchObject({ ok: false });
    expect(decreased).not.toHaveProperty("result");
    expect(decreased).toMatchObject({
      errors: expect.arrayContaining([
        { kind: "reading_decreased", unitIndex: 2 },
      ]),
    });
    expect(exceeds).toMatchObject({
      ok: false,
      errors: expect.arrayContaining([{ kind: "usage_sum_exceeds_bill" }]),
    });
    expect(proportionalWithBillUsage).toMatchObject({ ok: true });
  });
});
