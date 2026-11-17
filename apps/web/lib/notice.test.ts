import { expect, test } from "vitest";
import { buildNoticeText } from "./notice";
import { splitBill } from "./split";
import type { SettlementInput } from "./split";

function makeInput(overrides: Partial<SettlementInput>): SettlementInput {
  return {
    month: "2026-11",
    utility: "electric",
    billTotal: 90000,
    billUsage: null,
    method: "proportional",
    units: [
      { name: "101호", prev: 1000, curr: 1100 },
      { name: "102호", prev: 1000, curr: 1150 },
      { name: "201호", prev: 1000, curr: 1200 },
    ],
    ...overrides,
  };
}

// splitBill 을 실제로 불러 안내문 줄을 만든다
function noticeLines(input: SettlementInput, unitIndex: number): string[] {
  const outcome = splitBill(input);
  if (!outcome.ok) throw new Error("정산 결과가 없다");
  return buildNoticeText(input, outcome.result, unitIndex).split("\n");
}

test("총액 100000원을 사용량 100·150·200 으로 나누면 남은 1원 줄이 사용량이 가장 많은 호실에만 붙는다", () => {
  const input = makeInput({ billTotal: 100000 });

  const mostUsed = noticeLines(input, 2);
  const lessUsed = noticeLines(input, 0);

  expect(mostUsed).toContain(
    "원 단위 아래를 버려 남은 1원을 사용량이 가장 많은 이 호실에 더했습니다.",
  );
  expect(lessUsed.join("\n")).not.toContain("원 단위 아래를 버려");
});

test("공용분 분리로 나누면 배분 방식 줄 바로 다음에 호실마다 같은 공용분 줄이 붙는다", () => {
  const input = makeInput({ method: "common_split", billUsage: 600 });

  const lines = noticeLines(input, 0);

  const methodIndex = lines.indexOf("배분 방식 공용분 분리");
  expect(methodIndex).toBeGreaterThan(-1);
  expect(lines[methodIndex + 1]).toBe(
    "공용분 7,500원 포함(공용 사용량 150, 공용분 22,500원을 3호실이 똑같이 나눔)",
  );
});

test("수도 요금을 균등으로 나누면 첫 줄이 수도 요금 안내이고 배분 방식이 균등이다", () => {
  const input = makeInput({ utility: "water", method: "equal" });

  const lines = noticeLines(input, 0);

  expect(lines[0]).toBe("101호 수도 요금 안내");
  expect(lines).toContain("배분 방식 균등");
});
