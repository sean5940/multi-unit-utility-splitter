// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { SettlementInput } from "../../lib/split";
import {
  PREV_TOTAL_STORAGE_KEY,
  saveDraft,
  saveSettlement,
} from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { SettlementForm } from "./settlement-form";

// 앱 라우터 없이 그리므로 안내문 화면 이동만 바꿔 끼운다
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// 지난달(2026-11)에 계산을 마친 정산. 호실 금액은 20,000원·30,000원·40,000원이다
const NOVEMBER: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [
    { name: "101호", prev: 1000, curr: 1100 },
    { name: "102호", prev: 1000, curr: 1150 },
    { name: "103호", prev: 1000, curr: 1200 },
  ],
};

// 다음 달(2026-12)을 시작한 직후의 입력. 이번 달 눈금과 총액이 비어 있다
const DECEMBER_STARTED: SettlementInput = {
  ...NOVEMBER,
  month: "2026-12",
  billTotal: null,
  units: [
    { name: "101호", prev: 1100, curr: null },
    { name: "102호", prev: 1150, curr: null },
    { name: "103호", prev: 1200, curr: null },
  ],
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function renderForm(): void {
  act(() => {
    root.render(createElement(SettlementForm, { hydrated: true }));
  });
}

function savePrevTotal(month: string, total: number): void {
  localStorage.setItem(
    PREV_TOTAL_STORAGE_KEY,
    JSON.stringify({ month, total }),
  );
}

function byKey(key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

function billTotalInput(): HTMLInputElement {
  return byKey(
    uxKeys.multiUnitUtilitySplitterI201BillTotal,
  ) as HTMLInputElement;
}

function describedByIds(element: HTMLElement): string[] {
  return (element.getAttribute("aria-describedby") ?? "").split(/\s+/);
}

// 칸의 onChange 가 불리도록 원래 value setter 로 값을 넣고 input 이벤트를 보낸다
function typeInto(input: HTMLInputElement, value: string): void {
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  act(() => {
    setValue?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function typeCurrentReadings(readings: readonly string[]): void {
  const fields = container.querySelectorAll<HTMLInputElement>(
    `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201UnitCurr}"]`,
  );
  readings.forEach((value, index) => typeInto(fields[index], value));
}

function pressNextMonth(): void {
  act(() => {
    byKey(uxKeys.multiUnitUtilitySplitterI201NextMonth)?.click();
  });
}

test("정산 월과 같은 달의 지난달 총액이 저장된 화면을 열면 총액 칸 아래 「지난달 총액 90,000원」 이 보이고 총액 칸이 그 문구를 설명으로 잇는다", () => {
  saveDraft(DECEMBER_STARTED);
  savePrevTotal("2026-12", 90000);

  renderForm();

  const hint = byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint);
  expect(hint?.textContent).toBe("지난달 총액 90,000원");
  expect(describedByIds(billTotalInput())).toContain(hint?.id);
});

test("저장된 지난달 총액의 달이 정산 월과 다르면 화면을 열어도 지난달 총액 문구가 없다", () => {
  saveDraft(DECEMBER_STARTED);
  savePrevTotal("2026-11", 90000);

  renderForm();

  expect(byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint)).toBeNull();
});

test("총액이 빈 채 이번 달 눈금 세 칸을 다 넣으면 호실 금액 대신 총액 대기 문장이 보이고 총액 칸은 오류로 표시되지 않는다", () => {
  saveDraft(DECEMBER_STARTED);
  savePrevTotal("2026-12", 90000);
  renderForm();

  typeCurrentReadings(["1200", "1300", "1400"]);

  const wait = byKey(uxKeys.multiUnitUtilitySplitterI501TotalWait);
  expect(wait?.textContent).toBe("고지서 총액을 넣으면 호실 금액이 나옵니다.");
  expect(wait?.getAttribute("role")).toBe("status");
  expect(byKey(uxKeys.multiUnitUtilitySplitterI201ResultAmount)).toBeNull();
  const billTotal = billTotalInput();
  expect(billTotal.hasAttribute("aria-invalid")).toBe(false);
  const hint = byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint);
  expect(describedByIds(billTotal)).toEqual(
    expect.arrayContaining([hint?.id, wait?.id]),
  );
});

test("총액 대기 중에 총액을 넣으면 대기 문장만 사라지고 지난달 총액 문구는 남는다", () => {
  saveDraft(DECEMBER_STARTED);
  savePrevTotal("2026-12", 90000);
  renderForm();
  typeCurrentReadings(["1200", "1300", "1400"]);
  expect(byKey(uxKeys.multiUnitUtilitySplitterI501TotalWait)).not.toBeNull();

  typeInto(billTotalInput(), "90000");

  expect(byKey(uxKeys.multiUnitUtilitySplitterI501TotalWait)).toBeNull();
  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint)?.textContent,
  ).toBe("지난달 총액 90,000원");
});

test("저장된 정산이 있는 화면에서 「다음 달 정산 시작」 을 누르면 「지난달 총액 90,000원」 이 보이고 새로 고쳐도 보이게 저장된다", () => {
  saveSettlement(NOVEMBER);
  renderForm();

  pressNextMonth();

  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint)?.textContent,
  ).toBe("지난달 총액 90,000원");
  expect(
    JSON.parse(localStorage.getItem(PREV_TOTAL_STORAGE_KEY) ?? "null"),
  ).toEqual({ month: "2026-12", total: 90000 });
});

test("총액이 빈 채 저장된 정산에서 「다음 달 정산 시작」 을 누르면 지난달 총액 문구가 없고 남아 있던 지난달 총액이 지워진다", () => {
  saveSettlement({ ...NOVEMBER, billTotal: null });
  // 앞서 다른 정산에서 남은 같은 달 표지. 지우지 않으면 누른 뒤 문구로 보인다
  savePrevTotal("2026-12", 70000);
  renderForm();

  pressNextMonth();

  expect(byKey(uxKeys.multiUnitUtilitySplitterI501PrevTotalHint)).toBeNull();
  expect(localStorage.getItem(PREV_TOTAL_STORAGE_KEY)).toBeNull();
});

function historyDoors(): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI601HistoryDoor}"]`,
    ),
  );
}

test("저장된 정산이 있는 화면을 막 열면 이력 입구가 없고 「다음 달 정산 시작」 을 누르면 「월별 정산 이력 구독·출시 예정」 입구 하나가 보인다", () => {
  saveSettlement(NOVEMBER);
  renderForm();
  expect(historyDoors()).toHaveLength(0);

  pressNextMonth();

  const doors = historyDoors();
  expect(doors).toHaveLength(1);
  expect(doors[0].textContent).toBe("월별 정산 이력 구독·출시 예정");
});

test("「다음 달 정산 시작」 을 두 번 누르면 이력 입구는 하나만 보인다", () => {
  saveSettlement(NOVEMBER);
  renderForm();
  pressNextMonth();

  pressNextMonth();

  expect(historyDoors()).toHaveLength(1);
});
