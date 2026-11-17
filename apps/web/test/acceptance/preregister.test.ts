import { beforeAll, describe, expect, test } from "vitest";
import { isValidEmail, submitPreregistration } from "../../lib/preregister";
import {
  clearEmulatorDocuments,
  emulatorEnabled,
  readEmulatorDocuments,
} from "./support/emulator";

describe("사전 등록 인수 시험", () => {
  // 앞 파일의 정리에 기대지 않고 문서 0개에서 시작한다
  beforeAll(async () => {
    if (emulatorEnabled()) await clearEmulatorDocuments();
  });

  test("TC-multi-unit-utility-splitter-011 이메일 형식 검사가 형식 틀린 값을 막는다", async () => {
    const checks = {
      "owner@example": isValidEmail("owner@example"),
      "@example.com": isValidEmail("@example.com"),
      "owner@": isValidEmail("owner@"),
      "owner@example.com": isValidEmail("owner@example.com"),
    };
    const submitted = await submitPreregistration("owner@example", "monthly");
    // 에뮬레이터가 없으면 사유 문자열이 와서 아래 「문서 0개」 기대가 진다
    const documents = await readEmulatorDocuments("preregistrations");

    expect(checks).toEqual({
      "owner@example": false,
      "@example.com": false,
      "owner@": false,
      "owner@example.com": true,
    });
    expect(submitted).toEqual({ ok: false, reason: "invalid_email" });
    expect(documents).toEqual([]);
  });
});
