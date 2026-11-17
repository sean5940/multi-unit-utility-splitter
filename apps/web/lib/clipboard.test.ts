import { afterEach, expect, test, vi } from "vitest";
import { copyText } from "./clipboard";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("클립보드 쓰기가 성공하면 true 를 돌려주고 글을 그대로 넘긴다", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });

  const copied = await copyText("101호 전기 요금 안내\n부담액 20,000원");

  expect(copied).toBe(true);
  expect(writeText).toHaveBeenCalledWith(
    "101호 전기 요금 안내\n부담액 20,000원",
  );
});

test("클립보드 쓰기가 거절되면 false 를 돌려준다", async () => {
  const writeText = vi.fn().mockRejectedValue(new Error("NotAllowedError"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });

  const copied = await copyText("안내문");

  expect(copied).toBe(false);
});

test("클립보드 API 가 없으면 false 를 돌려준다", async () => {
  vi.stubGlobal("navigator", {});

  const copied = await copyText("안내문");

  expect(copied).toBe(false);
});
