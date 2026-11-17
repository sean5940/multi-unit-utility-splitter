// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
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
});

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
