// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  isValidEmail,
  submitPreregistration,
  withTimeout,
} from "./preregister";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("이메일 형식 검사", () => {
  test("254자 이메일은 받고 255자 이메일은 거절한다", () => {
    const suffix = "@example.com";
    const email254 = `${"a".repeat(254 - suffix.length)}${suffix}`;
    const email255 = `${"a".repeat(255 - suffix.length)}${suffix}`;

    expect([isValidEmail(email254), isValidEmail(email255)]).toEqual([
      true,
      false,
    ]);
  });

  test("점 없는 도메인·앞뒤가 빈 주소·공백이나 골뱅이가 둘인 주소는 거절한다", () => {
    const rejected = [
      "owner@example",
      "@example.com",
      "owner@",
      "own er@example.com",
      "a@@example.com",
    ].filter(isValidEmail);

    expect(rejected).toEqual([]);
  });
});

describe("사전 등록 제출 전 판정", () => {
  test("앞뒤 공백을 지운 주소가 올바르면 오프라인일 때 offline 을 돌려준다", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    const result = await submitPreregistration(" owner@example.com ", null);

    expect(result).toEqual({ ok: false, reason: "offline" });
  });

  test("주소가 틀리면 오프라인이어도 invalid_email 을 돌려준다", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    const result = await submitPreregistration("owner@example", "monthly");

    expect(result).toEqual({ ok: false, reason: "invalid_email" });
  });
});

describe("보내기 시간 제한", () => {
  test("제한 시간 안에 끝난 작업은 그 값을 돌려준다", async () => {
    vi.useFakeTimers();
    const task = new Promise<string>((resolve) =>
      setTimeout(() => resolve("저장됨"), 9_999),
    );

    const guarded = withTimeout(task, 10_000);
    await vi.advanceTimersByTimeAsync(9_999);

    await expect(guarded).resolves.toBe("저장됨");
  });

  test("제한 시간을 넘긴 작업은 예외로 끝난다", async () => {
    vi.useFakeTimers();
    const task = new Promise<string>((resolve) =>
      setTimeout(() => resolve("저장됨"), 10_001),
    );

    const guarded = withTimeout(task, 10_000);
    const rejection = expect(guarded).rejects.toThrow("timeout");
    await vi.advanceTimersByTimeAsync(10_000);

    await rejection;
  });
});
