import { afterEach, expect, test, vi } from "vitest";
import { isValidEmail, submitPreregistration } from "./preregister";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("이메일이 254자면 받고 255자면 거절한다", () => {
  const domain = "@example.com";
  const email254 = `${"a".repeat(254 - domain.length)}${domain}`;
  const email255 = `${"a".repeat(255 - domain.length)}${domain}`;

  expect(email254).toHaveLength(254);
  expect(email255).toHaveLength(255);
  expect(isValidEmail(email254)).toBe(true);
  expect(isValidEmail(email255)).toBe(false);
});

test("앞뒤에 공백이 있거나 @ 가 둘이면 거절한다", () => {
  expect(isValidEmail(" owner@example.com ")).toBe(false);
  expect(isValidEmail("owner@@example.com")).toBe(false);
});

test("오프라인에서 형식이 틀린 이메일을 보내면 오프라인이 아니라 형식 오류를 돌려준다", async () => {
  vi.stubGlobal("navigator", { onLine: false });

  const result = await submitPreregistration("abc@", "monthly");

  expect(result).toEqual({ ok: false, reason: "invalid_email" });
});

test("오프라인에서 앞뒤 공백이 붙은 맞는 이메일을 보내면 공백을 지운 뒤 오프라인을 돌려준다", async () => {
  vi.stubGlobal("navigator", { onLine: false });

  const result = await submitPreregistration(" owner@example.com ", null);

  expect(result).toEqual({ ok: false, reason: "offline" });
});
