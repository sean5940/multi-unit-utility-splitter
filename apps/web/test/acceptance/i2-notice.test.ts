import { expect, test } from "vitest";
import { buildNoticeText } from "../../lib/notice";
import { splitBill } from "../../lib/split";
import { BASE_INPUT, BASE_NOTICE_LINES, attempt } from "./support/i2-base";

test("TC-multi-unit-utility-splitter-i2-002 buildNoticeText 가 정산 월과 근거 항목을 본문 틀 줄대로 낸다", () => {
  const outcome = splitBill(BASE_INPUT);
  expect(outcome.ok).toBe(true);
  if (!outcome.ok) return;

  const first = attempt(() => buildNoticeText(BASE_INPUT, outcome.result, 0));
  const firstText = typeof first === "string" ? first : "";
  expect(firstText.split("\n")).toEqual(BASE_NOTICE_LINES[0]);
  expect(firstText).not.toContain("공용분");
  expect(firstText).not.toContain("원 단위 아래를 버려");
  expect(firstText).not.toContain("2026년 11월");

  const third = attempt(() => buildNoticeText(BASE_INPUT, outcome.result, 2));
  const thirdText = typeof third === "string" ? third : "";
  expect(thirdText.split("\n")).toEqual(BASE_NOTICE_LINES[2]);
});
