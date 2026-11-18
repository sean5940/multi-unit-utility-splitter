import { describe, expect, test } from "vitest";
import {
  MAX_BILL_TOTAL,
  isAwaitingBillTotal,
  splitBill,
  type SettlementInput,
  type UnitInput,
} from "./split";

// 지난달 1000, 이번 달 1100·1150·1200 인 세 호실(사용량 100·150·200)
const THREE_UNITS: UnitInput[] = [
  { name: "101호", prev: 1000, curr: 1100 },
  { name: "102호", prev: 1000, curr: 1150 },
  { name: "103호", prev: 1000, curr: 1200 },
];

function inputOf(overrides: Partial<SettlementInput> = {}): SettlementInput {
  return {
    month: "2026-11",
    utility: "electric",
    billTotal: 90000,
    billUsage: null,
    method: "proportional",
    units: THREE_UNITS,
    ...overrides,
  };
}

function usageUnits(...usages: number[]): UnitInput[] {
  return usages.map((usage, index) => ({
    name: `${index + 1}호`,
    prev: 0,
    curr: usage,
  }));
}

describe("splitBill 금액 계산", () => {
  test("사용량 비례로 나누면 호실 금액과 소수 첫째 자리 비율이 나온다", () => {
    const outcome = splitBill(inputOf());

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 20000, ratioPct: 22.2 },
          { amount: 30000, ratioPct: 33.3 },
          { amount: 40000, ratioPct: 44.4 },
        ],
        usageSum: 450,
        commonUsage: null,
        commonAmount: null,
        commonPerUnit: null,
        total: 90000,
      },
    });
  });

  test("사용량이 같은 호실이 남은 원을 나눠 받지 않고 앞 호실 하나가 모두 받는다", () => {
    const outcome = splitBill(
      inputOf({ billTotal: 10, units: usageUnits(1, 1, 1, 1) }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 4, remainder: 2 },
          { amount: 2, remainder: 0 },
          { amount: 2, remainder: 0 },
          { amount: 2, remainder: 0 },
        ],
        total: 10,
      },
    });
  });

  test("균등으로 나눠도 남은 원은 사용량이 가장 큰 호실이 받는다", () => {
    const outcome = splitBill(inputOf({ method: "equal", billTotal: 100000 }));

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 33333, remainder: 0 },
          { amount: 33333, remainder: 0 },
          { amount: 33334, remainder: 1 },
        ],
        total: 100000,
      },
    });
  });

  test("공용분 분리에서 남은 원은 사용량이 가장 큰 호실이 받고 공용분 합은 호실 공용분의 합이다", () => {
    const outcome = splitBill(
      inputOf({ method: "common_split", billUsage: 500, billTotal: 100000 }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 23333, commonShare: 3333, remainder: 0 },
          { amount: 33333, commonShare: 3333, remainder: 0 },
          { amount: 43334, commonShare: 3333, remainder: 1 },
        ],
        commonUsage: 50,
        commonAmount: 9999,
        commonPerUnit: 3333,
        total: 100000,
      },
    });
  });

  test("총액과 고지서 사용량이 상한값이어도 곱이 정확해서 합이 총액과 같다", () => {
    const outcome = splitBill(
      inputOf({
        method: "common_split",
        billTotal: MAX_BILL_TOTAL,
        billUsage: 9_999_999,
        units: usageUnits(2_499_999, 2_499_999, 2_499_999, 2_499_999),
      }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      result: {
        units: [
          { amount: 25000002, remainder: 3 },
          { amount: 24999999 },
          { amount: 24999999 },
          { amount: 24999999 },
        ],
        commonUsage: 3,
        total: 99_999_999,
      },
    });
  });
});

describe("splitBill 금액을 숨기는 입력", () => {
  test("총액 0원이면 금액을 숨기고 1원이면 계산한다", () => {
    expect(splitBill(inputOf({ billTotal: 0 }))).toEqual({
      ok: false,
      errors: [{ kind: "incomplete" }],
    });
    expect(splitBill(inputOf({ billTotal: 1 }))).toMatchObject({
      ok: true,
      result: { total: 1 },
    });
  });

  test("총액이 비어 있으면 오류 문구 없이 금액을 숨긴다", () => {
    expect(splitBill(inputOf({ billTotal: null }))).toEqual({
      ok: false,
      errors: [{ kind: "incomplete" }],
    });
  });

  test("한 호실의 이번 달 눈금이 비어 있으면 오류 문구 없이 금액을 숨긴다", () => {
    const outcome = splitBill(
      inputOf({
        units: [
          THREE_UNITS[0],
          THREE_UNITS[1],
          { name: "103호", prev: 1000, curr: null },
        ],
      }),
    );

    expect(outcome).toEqual({ ok: false, errors: [{ kind: "incomplete" }] });
  });

  test("모든 호실 눈금이 그대로여서 사용량 합이 0이면 오류 문구 없이 금액을 숨긴다", () => {
    const outcome = splitBill(
      inputOf({
        units: [
          { name: "101호", prev: 1000, curr: 1000 },
          { name: "102호", prev: 500, curr: 500 },
        ],
      }),
    );

    expect(outcome).toEqual({ ok: false, errors: [{ kind: "incomplete" }] });
  });

  test("공용분 분리인데 고지서 사용량이 비어 있으면 오류 문구 없이 금액을 숨긴다", () => {
    const outcome = splitBill(
      inputOf({ method: "common_split", billUsage: null }),
    );

    expect(outcome).toEqual({ ok: false, errors: [{ kind: "incomplete" }] });
  });

  test("상한을 넘긴 총액과 소수 눈금은 빈 칸으로 보고 금액을 숨긴다", () => {
    const overMax = splitBill(inputOf({ billTotal: MAX_BILL_TOTAL + 1 }));
    const fraction = splitBill(
      inputOf({
        units: [{ name: "101호", prev: 1000, curr: 1100.5 }, THREE_UNITS[1]],
      }),
    );

    expect(overMax).toEqual({ ok: false, errors: [{ kind: "incomplete" }] });
    expect(fraction).toEqual({ ok: false, errors: [{ kind: "incomplete" }] });
  });
});

describe("splitBill 오류 판정", () => {
  test("이번 달 눈금이 지난달과 같으면 사용량 0으로 계산하고 하나 작으면 오류다", () => {
    const same = splitBill(
      inputOf({
        units: [
          { name: "101호", prev: 1000, curr: 1000 },
          { name: "102호", prev: 1000, curr: 1100 },
        ],
      }),
    );
    const smaller = splitBill(
      inputOf({
        units: [
          { name: "101호", prev: 1000, curr: 999 },
          { name: "102호", prev: 1000, curr: 1100 },
        ],
      }),
    );

    expect(same).toMatchObject({
      ok: true,
      result: { units: [{ usage: 0, amount: 0 }, { amount: 90000 }] },
    });
    expect(smaller).toEqual({
      ok: false,
      errors: [{ kind: "reading_decreased", unitIndex: 0 }],
    });
  });

  test("호실 사용량 합이 고지서 사용량과 같으면 계산하고 1 크면 오류다", () => {
    const equalToBill = splitBill(
      inputOf({ method: "common_split", billUsage: 450 }),
    );
    const exceedsByOne = splitBill(
      inputOf({ method: "common_split", billUsage: 449 }),
    );

    expect(equalToBill).toMatchObject({
      ok: true,
      result: { commonUsage: 0, commonAmount: 0 },
    });
    expect(exceedsByOne).toEqual({
      ok: false,
      errors: [{ kind: "usage_sum_exceeds_bill" }],
    });
  });

  test("눈금 감소와 사용량 합 초과가 겹치면 호실 번호 순으로 감소를 낸 뒤 합 초과를 낸다", () => {
    const outcome = splitBill(
      inputOf({
        method: "common_split",
        billUsage: 100,
        units: [
          { name: "101호", prev: 1200, curr: 1100 },
          { name: "102호", prev: 1000, curr: 1150 },
          { name: "103호", prev: 1300, curr: 1200 },
        ],
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      errors: [
        { kind: "reading_decreased", unitIndex: 0 },
        { kind: "reading_decreased", unitIndex: 2 },
        { kind: "usage_sum_exceeds_bill" },
      ],
    });
  });

  test("총액이 비어 있어도 눈금 감소가 있으면 금액 숨김 대신 감소 오류를 낸다", () => {
    const outcome = splitBill(
      inputOf({
        billTotal: null,
        units: [{ name: "101호", prev: 1200, curr: 1100 }],
      }),
    );

    expect(outcome).toEqual({
      ok: false,
      errors: [{ kind: "reading_decreased", unitIndex: 0 }],
    });
  });
});

describe("isAwaitingBillTotal 총액 대기 판정", () => {
  test("총액이 비어 있고 이번 달 눈금이 모두 있으면 총액을 기다리는 중이다", () => {
    expect(isAwaitingBillTotal(inputOf({ billTotal: null }))).toBe(true);
  });

  test("같은 입력에 총액이 들어 있으면 기다리는 중이 아니다", () => {
    expect(isAwaitingBillTotal(inputOf({ billTotal: 90000 }))).toBe(false);
  });

  test("총액이 비어 있어도 이번 달 눈금 하나가 비어 있으면 기다리는 중이 아니다", () => {
    const units = THREE_UNITS.map((unit, index) =>
      index === 2 ? { ...unit, curr: null } : unit,
    );

    expect(isAwaitingBillTotal(inputOf({ billTotal: null, units }))).toBe(
      false,
    );
  });

  test("총액이 비어 있어도 한 호실의 이번 달 눈금이 지난달보다 작으면 기다리는 중이 아니다", () => {
    const units = THREE_UNITS.map((unit, index) =>
      index === 1 ? { ...unit, curr: 900 } : unit,
    );

    expect(isAwaitingBillTotal(inputOf({ billTotal: null, units }))).toBe(
      false,
    );
  });

  test("총액 칸에 0 이 들어 있으면 비어 있는 것이 아니므로 기다리는 중이 아니다", () => {
    expect(isAwaitingBillTotal(inputOf({ billTotal: 0 }))).toBe(false);
  });
});
