export type Utility = "electric" | "water";
export type Method = "proportional" | "equal" | "common_split";
export const FREE_UNIT_LIMIT = 4;
export const MAX_BILL_TOTAL = 99_999_999;
export const MAX_READING = 9_999_999;

export interface UnitInput {
  name: string;
  prev: number | null;
  curr: number | null;
}

export interface SettlementInput {
  month: string; // 'YYYY-MM'
  utility: Utility;
  billTotal: number | null; // 원
  billUsage: number | null; // common_split 에서만 필수
  method: Method;
  units: UnitInput[]; // 1..FREE_UNIT_LIMIT
}

export interface UnitResult {
  name: string;
  prev: number;
  curr: number;
  usage: number; // curr - prev
  ratioPct: number; // usage / usageSum * 100, 소수 첫째 자리 반올림 (22.2)
  commonShare: number; // 이 호실에 더한 공용분(원). common_split 이 아니면 0
  remainder: number; // 원 단위 아래를 버려 이 호실에 더한 원. 받은 호실 하나만 0 보다 클 수 있다
  amount: number; // 최종 부담액(원), 정수
}

export interface SplitResult {
  units: UnitResult[];
  usageSum: number;
  commonUsage: number | null; // common_split: billUsage - usageSum
  commonAmount: number | null; // common_split: 호실 commonShare 의 합
  commonPerUnit: number | null; // common_split: floor(commonAmount 정확값 / 호실 수)
  total: number; // = billTotal, units[].amount 의 합과 같다
}

export type SplitError =
  | { kind: "reading_decreased"; unitIndex: number } // AC-003, UX-01 reading_error
  | { kind: "usage_sum_exceeds_bill" } // AC-003, UX-01 usage_sum_error
  | { kind: "incomplete" }; // 빈 칸·사용량 합 0 등. 오류 문구 없이 금액만 숨긴다

export type SplitOutcome =
  { ok: true; result: SplitResult } | { ok: false; errors: SplitError[] };

// 부동소수 나눗셈 오차를 피하려고 나머지를 빼서 나눈다. 곱은 최대 5e15 로 2^53 안이다
function floorDiv(a: number, b: number): number {
  return (a - (a % b)) / b;
}

// 비었거나 정수가 아니거나 음수이거나 상한을 넘기면 빈 칸으로 본다
function toCount(value: number | null, max: number): number | null {
  if (value === null || !Number.isInteger(value)) return null;
  if (value < 0 || value > max) return null;
  return value;
}

export function splitBill(input: SettlementInput): SplitOutcome {
  const total = toCount(input.billTotal, MAX_BILL_TOTAL);
  const billUsage = toCount(input.billUsage, MAX_READING);
  const isCommon = input.method === "common_split";

  const readings = input.units.map((unit) => ({
    prev: toCount(unit.prev, MAX_READING),
    curr: toCount(unit.curr, MAX_READING),
  }));

  const errors: SplitError[] = [];
  readings.forEach((reading, unitIndex) => {
    if (
      reading.prev !== null &&
      reading.curr !== null &&
      reading.curr < reading.prev
    ) {
      errors.push({ kind: "reading_decreased", unitIndex });
    }
  });

  // 눈금이 온전한 호실만 센다. 눈금이 줄어든 호실은 사용량 0 으로 센다
  const rows = input.units.flatMap((unit, index) => {
    const { prev, curr } = readings[index];
    if (prev === null || curr === null) return [];
    return [{ name: unit.name, prev, curr, usage: Math.max(curr - prev, 0) }];
  });
  const usageSum = rows.reduce((sum, row) => sum + row.usage, 0);
  if (isCommon && billUsage !== null && usageSum > billUsage) {
    errors.push({ kind: "usage_sum_exceeds_bill" });
  }
  if (errors.length > 0) return { ok: false, errors };

  if (
    rows.length !== input.units.length ||
    total === null ||
    total <= 0 ||
    usageSum === 0 ||
    (isCommon && billUsage === null)
  ) {
    return { ok: false, errors: [{ kind: "incomplete" }] };
  }

  const count = rows.length;
  const common =
    isCommon && billUsage !== null
      ? { billUsage, usage: billUsage - usageSum }
      : null;
  const commonShare = common
    ? floorDiv(total * common.usage, common.billUsage * count)
    : 0;

  const amounts = rows.map((row) => {
    if (common) {
      return floorDiv(
        total * (common.usage + count * row.usage),
        common.billUsage * count,
      );
    }
    if (input.method === "equal") return floorDiv(total, count);
    return floorDiv(total * row.usage, usageSum);
  });

  // 원 단위 아래를 버리고 남은 원은 사용량이 가장 큰 호실(같으면 앞)이 받는다
  const remainder = total - amounts.reduce((sum, amount) => sum + amount, 0);
  let remainderIndex = 0;
  rows.forEach((row, index) => {
    if (row.usage > rows[remainderIndex].usage) remainderIndex = index;
  });

  const units: UnitResult[] = rows.map((row, index) => {
    const received = index === remainderIndex ? remainder : 0;
    return {
      ...row,
      ratioPct: Math.round((row.usage * 1000) / usageSum) / 10,
      commonShare,
      remainder: received,
      amount: amounts[index] + received,
    };
  });

  return {
    ok: true,
    result: {
      units,
      usageSum,
      commonUsage: common ? common.usage : null,
      commonAmount: common ? commonShare * count : null,
      commonPerUnit: common ? commonShare : null,
      total,
    },
  };
}

// 총액 칸만 비었고 나머지는 다 온전한 입력인지 본다.
// splitBill 은 총액 0 을 incomplete 로 돌려 0 으로는 나머지 입력이 온전한지 알 수 없다.
// 그래서 양수 하나를 넣어 총액 말고는 문제가 없는지만 본다
export function isAwaitingBillTotal(input: SettlementInput): boolean {
  return input.billTotal === null && splitBill({ ...input, billTotal: 1 }).ok;
}
