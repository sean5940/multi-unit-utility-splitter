import { describe, expect, test } from "vitest";
import {
  currentMonth,
  formatMonth,
  formatRatio,
  formatThousands,
  formatWon,
} from "./format";

describe("formatWon", () => {
  test("999원은 쉼표 없이, 1000원부터 천 단위 쉼표를 넣고 뒤에 원을 붙인다", () => {
    expect(formatWon(999)).toBe("999원");
    expect(formatWon(1000)).toBe("1,000원");
    expect(formatWon(20000)).toBe("20,000원");
  });
});

describe("formatRatio", () => {
  test("소수 첫째 자리까지 고정해서 정수 비율도 33.0% 로 적는다", () => {
    expect(formatRatio(22.2)).toBe("22.2%");
    expect(formatRatio(33)).toBe("33.0%");
  });
});

describe("formatMonth", () => {
  test("한 자리 달의 앞 0 을 떼고 년과 월을 붙인다", () => {
    expect(formatMonth("2026-01")).toBe("2026년 1월");
    expect(formatMonth("2026-11")).toBe("2026년 11월");
  });

  test("YYYY-MM 형식이 아닌 값은 그대로 돌려준다", () => {
    expect(formatMonth("")).toBe("");
  });
});

describe("formatThousands", () => {
  test("숫자 문자열에 세 자리마다 쉼표를 넣고 빈 문자열은 빈 문자열로 둔다", () => {
    expect(formatThousands("")).toBe("");
    expect(formatThousands("999")).toBe("999");
    expect(formatThousands("1000")).toBe("1,000");
    expect(formatThousands("99999999")).toBe("99,999,999");
  });
});

describe("currentMonth", () => {
  test("1월과 12월을 두 자리 달로 적는다", () => {
    expect(currentMonth(new Date(2026, 0, 5))).toBe("2026-01");
    expect(currentMonth(new Date(2026, 11, 31))).toBe("2026-12");
  });
});
