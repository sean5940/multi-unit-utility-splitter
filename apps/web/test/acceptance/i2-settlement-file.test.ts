import { expect, test } from "vitest";
import {
  isEmptyInput,
  parseSettlementFile,
  readSettlementFile,
  serializeSettlement,
  settlementFileName,
} from "../../lib/settlement-file";
import { BASE_INPUT, attempt, attemptAsync } from "./support/i2-base";

// 표지와 판이 맞는 정산 파일 글. settlement 칸만 바꿔 끼운다
function fileText(settlement: unknown, extra: object = {}): string {
  return JSON.stringify({
    format: "hosil-utility-split/settlement",
    version: 1,
    exportedAt: "2026-11-17T00:00:00.000Z",
    ...extra,
    settlement,
  });
}

test("TC-multi-unit-utility-splitter-i2-010 정산 파일 함수가 왕복을 지키고 이 정산기 파일이 아니면 거절한다", async () => {
  // 왕복
  const written = attempt(() =>
    serializeSettlement(BASE_INPUT, new Date("2026-11-17T00:00:00Z")),
  );
  const parsed = attempt(() =>
    parseSettlementFile(typeof written === "string" ? written : ""),
  );
  expect(parsed).toEqual({ ok: true, input: BASE_INPUT });

  // 모르는 칸은 버린다
  const withUnknown = attempt(() =>
    parseSettlementFile(fileText({ ...BASE_INPUT, memo: "m" }, { extra: "x" })),
  );
  expect(withUnknown).toEqual({ ok: true, input: BASE_INPUT });
  expect(withUnknown).not.toHaveProperty("input.memo");

  // 파일 이름
  expect(attempt(() => settlementFileName(BASE_INPUT))).toBe(
    "공과금정산-2026-11.json",
  );
  expect(
    attempt(() => settlementFileName({ ...BASE_INPUT, month: "2026-13" })),
  ).toBe("공과금정산.json");

  // 빈 입력 판정
  const emptyInput = {
    ...BASE_INPUT,
    billTotal: null,
    billUsage: null,
    units: [{ name: "", prev: null, curr: null }],
  };
  expect(attempt(() => isEmptyInput(emptyInput))).toBe(true);
  expect(attempt(() => isEmptyInput(BASE_INPUT))).toBe(false);

  // 이 정산기 파일이 아니면 거절한다
  expect(attempt(() => parseSettlementFile("101호 1100"))).toEqual({
    ok: false,
    reason: "not_json",
  });
  const { month, utility, billTotal, billUsage, method } = BASE_INPUT;
  const withoutUnits = { month, utility, billTotal, billUsage, method };
  expect(attempt(() => parseSettlementFile(fileText(withoutUnits)))).toEqual({
    ok: false,
    reason: "invalid_settlement",
  });
  expect(attempt(() => parseSettlementFile('{"units": []}'))).toEqual({
    ok: false,
    reason: "wrong_format",
  });

  // 값이 규칙을 어기면 거절한다
  const fiveUnits = {
    ...BASE_INPUT,
    units: [
      ...BASE_INPUT.units,
      { name: "202호", prev: 1000, curr: 1100 },
      { name: "203호", prev: 1000, curr: 1100 },
    ],
  };
  const otherMethod = { ...BASE_INPUT, method: "other" };
  const negativePrev = {
    ...BASE_INPUT,
    units: [{ name: "101호", prev: -1, curr: 1100 }],
  };
  for (const settlement of [fiveUnits, otherMethod, negativePrev]) {
    expect(
      attempt(() => parseSettlementFile(fileText(settlement))),
    ).toHaveProperty("ok", false);
  }

  // 65,537바이트 파일은 너무 크다
  const big = new File([new Uint8Array(65_537)], "big.json", {
    type: "application/json",
  });
  expect(await attemptAsync(() => readSettlementFile(big))).toEqual({
    ok: false,
    reason: "too_large",
  });
});
