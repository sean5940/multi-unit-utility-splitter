import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { parsePlan, pricingHref } from "../../lib/plan";
import { isValidEmail, submitPreregistration } from "../../lib/preregister";
import { attempt, attemptAsync } from "./support/i2-base";
import {
  clearEmulatorDocuments,
  emulatorEnabled,
  readEmulatorDocuments,
} from "./support/emulator";

// 구현이 모듈을 불러올 때든 호출할 때든 에뮬레이터 주소를 읽을 수 있게 import 평가 전에 둔다
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST ??=
    process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080";
});

beforeEach(async () => {
  if (emulatorEnabled()) await clearEmulatorDocuments();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// 에뮬레이터가 없거나 읽지 못하면 사유 문자열이 와서 문서 기대가 단언 실패로 진다
async function registered() {
  const documents = await readEmulatorDocuments("preregistrations");
  if (typeof documents === "string") return documents;
  return documents.map(({ fields }) => ({
    email: fields.email?.stringValue,
    plan:
      fields.plan && "nullValue" in fields.plan
        ? null
        : fields.plan?.stringValue,
  }));
}

test("TC-multi-unit-utility-splitter-i2-007 이메일 형식·요금제 해석·연결 없음 결과를 함수가 돌려준다", async () => {
  expect(attempt(() => isValidEmail("abc@"))).toBe(false);
  expect(attempt(() => isValidEmail("owner@example.com"))).toBe(true);

  expect(parsePlan("monthly")).toBe("monthly");
  expect(parsePlan("yearly")).toBe("yearly");
  expect(parsePlan(null)).toBeNull();
  expect(parsePlan("free")).toBeNull();
  expect(pricingHref("monthly")).toBe("/pricing?plan=monthly");

  expect(
    await attemptAsync(() => submitPreregistration("abc@", "monthly")),
  ).toEqual({ ok: false, reason: "invalid_email" });
  expect(await registered()).toEqual([]);

  vi.stubGlobal("navigator", { onLine: false });
  const offline = await attemptAsync(() =>
    submitPreregistration("owner@example.com", "monthly"),
  );
  vi.unstubAllGlobals();
  expect(offline).toEqual({ ok: false, reason: "offline" });
  expect(await registered()).toEqual([]);

  // Node 의 navigator 에는 onLine 이 없어서 온라인 상태를 명시해 둔다
  vi.stubGlobal("navigator", {
    userAgent: globalThis.navigator?.userAgent ?? "node",
    onLine: true,
  });
  const online = await attemptAsync(() =>
    submitPreregistration("owner@example.com", null),
  );
  vi.unstubAllGlobals();
  expect(online).toEqual({ ok: true });
  expect(await registered()).toEqual([
    { email: "owner@example.com", plan: null },
  ]);
});
