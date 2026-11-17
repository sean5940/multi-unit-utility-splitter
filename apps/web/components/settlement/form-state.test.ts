import { describe, expect, test } from "vitest";
import {
  BILL_TOTAL_MAX_DIGITS,
  READING_MAX_DIGITS,
  fromInput,
  sanitizeDigits,
  toInput,
  type FormState,
} from "./form-state";

const FORM: FormState = {
  month: "2026-11",
  utility: "water",
  method: "common_split",
  billTotal: "90000",
  billUsage: "",
  units: [
    { id: 1, name: "101호", prev: "1000", curr: "1100" },
    { id: 2, name: "", prev: "0", curr: "" },
  ],
};

describe("입력 칸 문자열을 계산 입력으로 바꾸기", () => {
  test("빈 칸은 null 이 되고 0 은 숫자 0 이 되며 호실 이름은 비어 있어도 그대로 둔다", () => {
    expect(toInput(FORM)).toEqual({
      month: "2026-11",
      utility: "water",
      billTotal: 90000,
      billUsage: null,
      method: "common_split",
      units: [
        { name: "101호", prev: 1000, curr: 1100 },
        { name: "", prev: 0, curr: null },
      ],
    });
  });

  test("계산 입력을 칸 문자열로 바꾸면 null 은 빈 문자열이 되고 호실 id 는 1부터 순서대로 붙는다", () => {
    const form = fromInput(toInput(FORM));

    expect(form.billUsage).toBe("");
    expect(form.units.map((unit) => unit.curr)).toEqual(["1100", ""]);
    expect(form.units.map((unit) => unit.id)).toEqual([1, 2]);
  });
});

describe("숫자 칸에 입력한 글자 걸러내기", () => {
  test("숫자가 아닌 글자(쉼표·공백·문자)는 지우고 앞자리 0 은 그대로 둔다", () => {
    expect(sanitizeDigits("1,234 원", 8)).toBe("1234");
    expect(sanitizeDigits("007", 8)).toBe("007");
  });

  test("최대 자릿수까지만 받고 그 위 자릿수는 잘라 낸다", () => {
    expect(sanitizeDigits("99999999", 8)).toBe("99999999");
    expect(sanitizeDigits("999999999", 8)).toBe("99999999");
  });

  test("총액 칸은 8자리, 눈금과 고지서 사용량 칸은 7자리까지 받는다", () => {
    expect(BILL_TOTAL_MAX_DIGITS).toBe(8);
    expect(READING_MAX_DIGITS).toBe(7);
  });
});
