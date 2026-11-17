import { describe, expect, test } from "vitest";
import {
  isEmptyInput,
  isSettlementMonthMissing,
  parseSettlementFile,
  serializeSettlement,
} from "./settlement-file";
import type { SettlementInput } from "./split";

const BASE: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [{ name: "101호", prev: 1000, curr: 1100 }],
};

// 표지와 판이 맞는 정산 파일 글. settlement 칸과 맨 위 칸만 바꿔 끼운다
function fileText(settlement: unknown, top: object = {}): string {
  return JSON.stringify({
    format: "hosil-utility-split/settlement",
    version: 1,
    ...top,
    settlement,
  });
}

function parse(settlement: unknown) {
  return parseSettlementFile(fileText(settlement));
}

function unitsOf(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    name: `${index + 1}호`,
    prev: 0,
    curr: 10,
  }));
}

const INVALID = { ok: false, reason: "invalid_settlement" };

describe("파일 크기 검사", () => {
  // 맨 위에 모르는 칸 pad 를 더해 글의 바이트 수를 목표에 맞춘다
  function paddedText(targetBytes: number): string {
    const encoder = new TextEncoder();
    const empty = fileText(BASE, { pad: "" });
    return fileText(BASE, {
      pad: "a".repeat(targetBytes - encoder.encode(empty).length),
    });
  }

  test("글이 정확히 65,536바이트이면 크기 검사를 통과하고 65,537바이트이면 too_large 가 된다", () => {
    const limit = paddedText(65_536);
    expect(new TextEncoder().encode(limit).length).toBe(65_536);
    expect(parseSettlementFile(limit)).toEqual({ ok: true, input: BASE });
    expect(parseSettlementFile(paddedText(65_537))).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  test("한글로 채운 글은 글자 수가 65,536 아래여도 바이트가 넘으면 too_large 가 된다", () => {
    const text = fileText(BASE, { pad: "가".repeat(21_846) });
    expect(text.length).toBeLessThan(65_536);
    expect(parseSettlementFile(text)).toEqual({
      ok: false,
      reason: "too_large",
    });
  });
});

describe("판정 순서", () => {
  test("표지가 없는 JSON 은 정산 칸을 보기 전에 wrong_format 이 된다", () => {
    expect(parseSettlementFile('{"units": []}')).toEqual({
      ok: false,
      reason: "wrong_format",
    });
  });

  test("맨 위가 배열이거나 null 이면 wrong_format 이 된다", () => {
    expect(parseSettlementFile("[]")).toEqual({
      ok: false,
      reason: "wrong_format",
    });
    expect(parseSettlementFile("null")).toEqual({
      ok: false,
      reason: "wrong_format",
    });
  });

  test("판 번호가 2 이면 wrong_format 이 된다", () => {
    expect(parseSettlementFile(fileText(BASE, { version: 2 }))).toEqual({
      ok: false,
      reason: "wrong_format",
    });
  });

  test("표지와 판이 맞아도 settlement 가 객체가 아니면 invalid_settlement 가 된다", () => {
    expect(parse("101호")).toEqual(INVALID);
  });
});

describe("호실 규칙", () => {
  test("호실 이름이 40자이면 받고 41자이면 invalid_settlement 가 된다", () => {
    const withName = (name: string) => ({
      ...BASE,
      units: [{ name, prev: 1000, curr: 1100 }],
    });
    expect(parse(withName("가".repeat(40)))).toHaveProperty("ok", true);
    expect(parse(withName("가".repeat(41)))).toEqual(INVALID);
  });

  test("호실이 4개이면 받고 0개나 5개이면 invalid_settlement 가 된다", () => {
    expect(parse({ ...BASE, units: unitsOf(4) })).toHaveProperty("ok", true);
    expect(parse({ ...BASE, units: unitsOf(0) })).toEqual(INVALID);
    expect(parse({ ...BASE, units: unitsOf(5) })).toEqual(INVALID);
  });

  test("눈금이 상한이면 받고 상한보다 1 크면 invalid_settlement 가 된다", () => {
    const withCurr = (curr: number) => ({
      ...BASE,
      units: [{ name: "101호", prev: 0, curr }],
    });
    expect(parse(withCurr(9_999_999))).toHaveProperty("ok", true);
    expect(parse(withCurr(10_000_000))).toEqual(INVALID);
  });

  test("눈금이 음수·소수·문자열이면 invalid_settlement 가 된다", () => {
    for (const prev of [-1, 1000.5, "1000"]) {
      expect(
        parse({ ...BASE, units: [{ name: "101호", prev, curr: 1100 }] }),
      ).toEqual(INVALID);
    }
  });
});

describe("정산 칸 규칙", () => {
  test("청구 금액이 상한이면 받고 상한보다 1 크면 invalid_settlement 가 된다", () => {
    expect(parse({ ...BASE, billTotal: 99_999_999 })).toHaveProperty(
      "ok",
      true,
    );
    expect(parse({ ...BASE, billTotal: 100_000_000 })).toEqual(INVALID);
  });

  test("청구 사용량이 상한이면 받고 상한보다 1 크면 invalid_settlement 가 된다", () => {
    expect(parse({ ...BASE, billUsage: 9_999_999 })).toHaveProperty("ok", true);
    expect(parse({ ...BASE, billUsage: 10_000_000 })).toEqual(INVALID);
  });

  test("정산 월이 12월이면 받고 00월이나 13월이면 invalid_settlement 가 된다", () => {
    expect(parse({ ...BASE, month: "2026-12" })).toHaveProperty("ok", true);
    expect(parse({ ...BASE, month: "2026-00" })).toEqual(INVALID);
    expect(parse({ ...BASE, month: "2026-13" })).toEqual(INVALID);
  });

  test("비운 칸을 null 로 적으면 그대로 받는다", () => {
    const empty = {
      ...BASE,
      billTotal: null,
      billUsage: null,
      units: [{ name: "", prev: null, curr: null }],
    };
    expect(parse(empty)).toEqual({ ok: true, input: empty });
  });

  test("billUsage 칸 자체가 없으면 null 로 보지 않고 invalid_settlement 가 된다", () => {
    const { month, utility, billTotal, method, units } = BASE;
    const withoutBillUsage = { month, utility, billTotal, method, units };
    expect(parse(withoutBillUsage)).toEqual(INVALID);
  });
});

describe("빈 입력 판정", () => {
  const empty: SettlementInput = {
    ...BASE,
    billTotal: null,
    billUsage: null,
    units: [{ name: "", prev: null, curr: null }],
  };

  test("호실 이름에 한 글자만 있어도 빈 입력이 아니다", () => {
    expect(isEmptyInput(empty)).toBe(true);
    expect(
      isEmptyInput({
        ...empty,
        units: [{ name: "a", prev: null, curr: null }],
      }),
    ).toBe(false);
  });

  test("지난달 눈금에 0 이 있으면 null 과 달라서 빈 입력이 아니다", () => {
    expect(
      isEmptyInput({ ...empty, units: [{ name: "", prev: 0, curr: null }] }),
    ).toBe(false);
  });
});

describe("정산 월 빈 판정", () => {
  test("정산 월이 1월·12월처럼 YYYY-MM 꼴의 달이면 비었다고 보지 않는다", () => {
    for (const month of ["2026-01", "2026-12", "2026-11"]) {
      expect(isSettlementMonthMissing({ ...BASE, month })).toBe(false);
    }
  });

  test("정산 월이 비었거나 00월·13월·한 자리 달·날짜·다섯 자리 연도·끝 공백이면 비었다고 본다", () => {
    for (const month of [
      "",
      "2026-00",
      "2026-13",
      "2026-1",
      "2026-11-01",
      "12026-11",
      "2026-11 ",
    ]) {
      expect(isSettlementMonthMissing({ ...BASE, month })).toBe(true);
    }
  });
});

describe("직렬화", () => {
  test("호출자가 넘긴 객체에 금액과 비율이 섞여 있어도 파일에는 쓰지 않는다", () => {
    const polluted = {
      ...BASE,
      units: [{ ...BASE.units[0], amount: 90000, ratioPct: 100 }],
    };
    const text = serializeSettlement(
      polluted,
      new Date("2026-11-17T00:00:00Z"),
    );
    expect(text).not.toContain("amount");
    expect(text).not.toContain("ratioPct");
  });
});
