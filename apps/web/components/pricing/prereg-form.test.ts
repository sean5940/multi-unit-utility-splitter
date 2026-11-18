// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  HISTORY_CLICK_SESSION_KEY,
  MIDMONTH_CLICK_SESSION_KEY,
  setConsent,
} from "../../lib/analytics";
import { submitPreregistration } from "../../lib/preregister";
import { uxKeys } from "../../lib/ux-keys";
import { PreregForm } from "./prereg-form";

// 저장만 바꿔 끼우고 이메일 형식 검사는 실제 함수를 쓴다
vi.mock("../../lib/preregister", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/preregister")>()),
  submitPreregistration: vi.fn(),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root.render(createElement(PreregForm, { plan: "monthly" }));
  });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.mocked(submitPreregistration).mockReset();
  vi.unstubAllEnvs();
  localStorage.clear();
  sessionStorage.clear();
  Reflect.deleteProperty(window, "dataLayer");
  Reflect.deleteProperty(window, "gtag");
  document.head.innerHTML = "";
});

// 분석 이벤트를 실제 전송 함수로 받는다. 동의한 방문에서 dataLayer 에 쌓인 이벤트를 [이름, params] 로 돌려준다
function enableAnalytics(): void {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
  setConsent("granted");
}

function sentEvents(): unknown[][] {
  return (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((call) => call[0] === "event")
    .map((call) => [call[1], call[2]]);
}

function byKey(key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

function emailInput(): HTMLInputElement {
  return byKey(
    uxKeys.multiUnitUtilitySplitterI203PreregEmail,
  ) as HTMLInputElement;
}

// 칸의 onChange 가 불리도록 원래 value setter 로 값을 넣고 input 이벤트를 보낸다
function typeEmail(value: string): void {
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  act(() => {
    setValue?.call(emailInput(), value);
    emailInput().dispatchEvent(new Event("input", { bubbles: true }));
  });
}

// 「출시 알림 신청」 을 누르고 저장 결과가 그려질 때까지 기다린다
async function pressSubmit(): Promise<void> {
  await act(async () => {
    byKey(uxKeys.multiUnitUtilitySplitterI203PreregSubmit)?.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

test("형식이 틀린 이메일로 신청하면 형식 오류 문장이 보이고 이메일 칸으로 포커스가 가며 저장하지 않는다", async () => {
  typeEmail("abc@");

  await pressSubmit();

  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI203PreregError)?.textContent,
  ).toBe(
    "이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.",
  );
  expect(document.activeElement).toBe(emailInput());
  expect(submitPreregistration).not.toHaveBeenCalled();
  expect(byKey(uxKeys.multiUnitUtilitySplitterI203PreregDone)).toBeNull();
});

test("연결이 끊겨 저장하지 못하면 저장 실패 알림이 보이고 적은 이메일이 칸에 남는다", async () => {
  vi.mocked(submitPreregistration).mockResolvedValue({
    ok: false,
    reason: "offline",
  });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI203PreregSaveError)?.getAttribute(
      "role",
    ),
  ).toBe("alert");
  expect(emailInput().value).toBe("owner@example.com");
  expect(byKey(uxKeys.multiUnitUtilitySplitterI203PreregDone)).toBeNull();
});

test("저장에 실패한 뒤 다시 신청해 저장되면 저장 실패 알림이 사라지고 등록 완료 문장이 보인다", async () => {
  vi.mocked(submitPreregistration)
    .mockResolvedValueOnce({ ok: false, reason: "offline" })
    .mockResolvedValueOnce({ ok: true });
  typeEmail("owner@example.com");
  await pressSubmit();
  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI203PreregSaveError),
  ).not.toBeNull();

  await pressSubmit();

  expect(byKey(uxKeys.multiUnitUtilitySplitterI203PreregSaveError)).toBeNull();
  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI203PreregDone)?.textContent,
  ).toBe("등록했습니다. 출시되면 이 이메일로 알려 드립니다.");
});

test("이력 입구를 최근에 누른 방문에서 사전 등록이 저장되면 일반 등록 이벤트 다음에 이력 사전 등록 이벤트가 같은 요금제로 나간다", async () => {
  enableAnalytics();
  sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, new Date().toISOString());
  vi.mocked(submitPreregistration).mockResolvedValue({ ok: true });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(sentEvents()).toEqual([
    ["preregister_submit", { plan: "monthly" }],
    ["history_preregister_submit", { plan: "monthly" }],
  ]);
});

test("이력 입구도 달 중간 입구도 누른 적이 없는 방문에서 사전 등록이 저장되면 일반 등록 이벤트만 나간다", async () => {
  enableAnalytics();
  vi.mocked(submitPreregistration).mockResolvedValue({ ok: true });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(sentEvents()).toEqual([["preregister_submit", { plan: "monthly" }]]);
});

test("달 중간 입구를 방금 누른 방문에서 사전 등록이 저장되면 일반 등록 이벤트 다음에 달 중간 사전 등록 이벤트가 같은 요금제로 나간다", async () => {
  enableAnalytics();
  sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, new Date().toISOString());
  vi.mocked(submitPreregistration).mockResolvedValue({ ok: true });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(sentEvents()).toEqual([
    ["preregister_submit", { plan: "monthly" }],
    ["midmonth_preregister_submit", { plan: "monthly" }],
  ]);
});

test("달 중간 입구를 두 시간 전에 누른 방문에서 사전 등록이 저장되면 달 중간 사전 등록 이벤트는 나가지 않는다", async () => {
  enableAnalytics();
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, twoHoursAgo.toISOString());
  vi.mocked(submitPreregistration).mockResolvedValue({ ok: true });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(sentEvents()).toEqual([["preregister_submit", { plan: "monthly" }]]);
});

test("이력 입구와 달 중간 입구를 둘 다 방금 누른 방문에서 사전 등록이 저장되면 이력과 달 중간 사전 등록 이벤트가 이 순서로 같은 요금제로 나간다", async () => {
  enableAnalytics();
  const now = new Date().toISOString();
  sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, now);
  sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, now);
  vi.mocked(submitPreregistration).mockResolvedValue({ ok: true });
  typeEmail("owner@example.com");

  await pressSubmit();

  expect(sentEvents()).toEqual([
    ["preregister_submit", { plan: "monthly" }],
    ["history_preregister_submit", { plan: "monthly" }],
    ["midmonth_preregister_submit", { plan: "monthly" }],
  ]);
});
