import { expect, test } from "vitest";
import { parsePricingSource } from "./plan";

test("주소의 source 가 moveout 이면 moveout 으로 읽는다", () => {
  expect(parsePricingSource("moveout")).toBe("moveout");
});

test("주소에 source 가 없으면 null 을 돌려준다", () => {
  expect(parsePricingSource(null)).toBeNull();
});

test("대소문자가 다른 Moveout 이면 null 을 돌려준다", () => {
  expect(parsePricingSource("Moveout")).toBeNull();
});
