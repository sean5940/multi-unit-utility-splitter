import { describe, expect, test } from "vitest";
import { buildNoticeText } from "../../lib/notice";
import type { SettlementInput, SplitResult } from "../../lib/split";

// TC-002 proportional 입력. 결과는 splitBill(TASK-1) 을 부르지 않고 TC-002 가 정한 값을
// 그대로 적어 넘긴다. 안내문(TASK-2) 시험이 계산 구현에 기대지 않게 하려는 것이다.
function input(billTotal: number): SettlementInput {
  return {
    month: "2026-11",
    utility: "electric",
    billTotal,
    billUsage: null,
    method: "proportional",
    units: [
      { name: "101호", prev: 1000, curr: 1100 },
      { name: "102호", prev: 1000, curr: 1150 },
      { name: "103호", prev: 1000, curr: 1200 },
    ],
  };
}

function result(
  amounts: [number, number, number],
  remainders: [number, number, number],
): SplitResult {
  const usages = [100, 150, 200];
  const ratios = [22.2, 33.3, 44.4];
  return {
    units: usages.map((usage, index) => ({
      name: `10${index + 1}호`,
      prev: 1000,
      curr: 1000 + usage,
      usage,
      ratioPct: ratios[index],
      commonShare: 0,
      remainder: remainders[index],
      amount: amounts[index],
    })),
    usageSum: 450,
    commonUsage: null,
    commonAmount: null,
    commonPerUnit: null,
    total: amounts[0] + amounts[1] + amounts[2],
  };
}

describe("안내문 본문 인수 시험", () => {
  test("TC-multi-unit-utility-splitter-007 buildNoticeText 가 첫 호실 근거 항목을 모두 담는다", () => {
    const firstUnitText = buildNoticeText(
      input(90000),
      result([20000, 30000, 40000], [0, 0, 0]),
      0,
    );
    const remainderUnitText = buildNoticeText(
      input(100000),
      result([22222, 33333, 44445], [0, 0, 1]),
      2,
    );

    for (const part of [
      "1000",
      "1100",
      "사용량 100",
      "22.2%",
      "20,000원",
      "사설 계량기 눈금으로 나눈 참고 금액입니다.",
    ]) {
      expect(firstUnitText).toContain(part);
    }
    expect(firstUnitText).not.toContain("원 단위 아래를 버려");
    expect(remainderUnitText).toContain("남은 1원");
  });
});
