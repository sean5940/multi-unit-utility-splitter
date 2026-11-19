// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setConsent } from "../../lib/analytics";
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

// jsdom 31 의 <dialog> 에는 showModal·close 가 없어서 이 파일에서만 채운다.
// 열면 open 속성을 켜고, 닫으면 끈 뒤 close 이벤트를 보낸다
HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
  this.removeAttribute("open");
  this.dispatchEvent(new Event("close"));
};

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
  vi.unstubAllEnvs();
  Reflect.deleteProperty(window, "dataLayer");
  Reflect.deleteProperty(window, "gtag");
  document.head.innerHTML = "";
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

test("저장소를 비운 첫 방문을 열면 동의를 정하기 전에도 합계 「계산 전」 과 막힌 「안내문 만들기」 가 든 하단 바가 하나 보인다", () => {
  renderForm();

  const bars = container.querySelectorAll<HTMLElement>(
    `[data-ux-key="${uxKeys.epic2026111901ActionBar}"]`,
  );
  expect(bars).toHaveLength(1);
  const open = bars[0].querySelector<HTMLButtonElement>(
    `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201NoticeOpen}"]`,
  );
  expect(open?.disabled).toBe(true);
  expect(
    bars[0].querySelector(
      `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201TotalAmount}"]`,
    )?.textContent,
  ).toBe("계산 전");
});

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

// 무료 한도(4호실)에 닿은 정산. 「호실 추가」 를 누르면 호실이 늘지 않고 한도 창이 열린다
const FOUR_UNITS: SettlementInput = {
  ...NOVEMBER,
  units: [...NOVEMBER.units, { name: "104호", prev: 1000, curr: 1050 }],
};

const MIDMONTH_DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정";

function midmonthDoors(): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI701MidmonthDoor}"]`,
    ),
  );
}

function subscribeDialog(): HTMLElement | null {
  return byKey(uxKeys.multiUnitUtilitySplitterI201LimitDialog);
}

function press(element: HTMLElement | null): void {
  act(() => {
    element?.click();
  });
}

function closeDialog(): void {
  press(byKey(uxKeys.multiUnitUtilitySplitterI201LimitClose));
}

// a 가 문서에서 b 보다 앞에 있으면 true. Tab 키를 누르면 포커스도 이 순서로 옮겨 간다
function comesBefore(a: Node, b: Node): boolean {
  return Boolean(
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

function sentEvents(): unknown[][] {
  return (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((call) => call[0] === "event")
    .map((call) => [call[1], call[2]]);
}

test.each([
  ["저장소를 비운 첫 방문", () => renderForm()],
  [
    "저장된 정산이 있는 화면",
    () => {
      saveSettlement(NOVEMBER);
      renderForm();
    },
  ],
  [
    "「다음 달 정산 시작」 을 누른 뒤",
    () => {
      saveSettlement(NOVEMBER);
      renderForm();
      pressNextMonth();
    },
  ],
])(
  "%s에 달 중간 입구가 이력 입구와 따로 하나 보이고 버튼 글은 「달 중간 입주·퇴실 날짜 반영 구독·출시 예정」 이다",
  (_, arrange) => {
    arrange();

    const doors = midmonthDoors();
    expect(doors).toHaveLength(1);
    expect(doors[0].textContent).toBe(MIDMONTH_DOOR_TEXT);
    expect(historyDoors()).not.toContain(doors[0]);
  },
);

test("달 중간 입구는 「호실 추가」 와 참고 금액 문장 뒤, 퇴실 일할 계산기 링크 앞에 있다", () => {
  renderForm();

  const door = midmonthDoors()[0];
  const unitAdd = byKey(uxKeys.multiUnitUtilitySplitterI201UnitAdd);
  const notice = Array.from(container.querySelectorAll("p")).find(
    (p) => p.textContent === "사설 계량기 눈금으로 나눈 참고 금액입니다.",
  );
  const moveoutLink = byKey(uxKeys.multiUnitUtilitySplitterI302MoveoutLink);
  expect(unitAdd && comesBefore(unitAdd, door)).toBe(true);
  expect(notice && comesBefore(notice, door)).toBe(true);
  expect(moveoutLink && comesBefore(door, moveoutLink)).toBe(true);
});

test("달 중간 입구를 누르면 구독 안내 창이 달 중간 제목과 설명으로 열리고 한도 문구와 날짜 칸이 없다", () => {
  renderForm();

  press(midmonthDoors()[0]);

  const dialogs = container.querySelectorAll(
    `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201LimitDialog}"]`,
  );
  expect(dialogs).toHaveLength(1);
  const dialog = dialogs[0] as HTMLElement;
  const title = byKey(uxKeys.multiUnitUtilitySplitterI701MidmonthTitle);
  const desc = byKey(uxKeys.multiUnitUtilitySplitterI701MidmonthDesc);
  expect(title?.textContent).toBe(
    "달 중간 입주·퇴실 날짜 반영은 구독 기능입니다",
  );
  expect(desc?.textContent).toBe(
    "달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.",
  );
  expect(dialog.getAttribute("aria-labelledby")).toBe(title?.id);
  expect(dialog.getAttribute("aria-describedby")).toBe(desc?.id);
  expect(dialog.textContent).not.toContain(
    "5번째 호실부터는 구독으로 계산합니다",
  );
  expect(dialog.querySelectorAll('input[type="date"]')).toHaveLength(0);
});

test("계산한 정산에서 달 중간 입구로 창을 열었다 닫아도 호실 수와 고지서 총액이 그대로다", () => {
  saveSettlement(NOVEMBER);
  renderForm();

  press(midmonthDoors()[0]);
  expect(subscribeDialog()).not.toBeNull();
  closeDialog();

  expect(
    container.querySelectorAll(
      `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201UnitCurr}"]`,
    ),
  ).toHaveLength(3);
  expect(billTotalInput().value).toBe("90,000");
});

test("동의한 방문에서 달 중간 입구를 누르면 midmonth_door_click 과 source 가 midmonth 인 pricing_view 가 나가고 unit_limit_hit 은 나가지 않는다", () => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
  setConsent("granted");
  renderForm();

  press(midmonthDoors()[0]);

  const events = sentEvents();
  expect(events).toContainEqual(["midmonth_door_click", {}]);
  expect(events).toContainEqual(["pricing_view", { source: "midmonth" }]);
  const names = events.map(([name]) => name);
  expect(names).not.toContain("unit_limit_hit");
  expect(names).not.toContain("subscribe_intent_click");
});

test("4호실 화면에서 「호실 추가」 를 누르면 창 제목이 「5번째 호실부터는 구독으로 계산합니다」 이고 설명 연결이 없다", () => {
  saveSettlement(FOUR_UNITS);
  renderForm();

  press(byKey(uxKeys.multiUnitUtilitySplitterI201UnitAdd));

  const dialog = subscribeDialog();
  const title = dialog?.querySelector("h2");
  expect(title?.textContent).toBe("5번째 호실부터는 구독으로 계산합니다");
  expect(title?.hasAttribute("data-ux-key")).toBe(false);
  expect(dialog?.getAttribute("aria-labelledby")).toBe(title?.id);
  expect(dialog?.hasAttribute("aria-describedby")).toBe(false);
});

test("「다음 달 정산 시작」 뒤 이력 입구를 누르면 창 제목이 「월별 정산 이력은 구독 기능입니다」 이고 설명이 이력 안내 문장으로 이어진다", () => {
  saveSettlement(NOVEMBER);
  renderForm();
  pressNextMonth();

  press(historyDoors()[0]);

  const dialog = subscribeDialog();
  const title = byKey(uxKeys.multiUnitUtilitySplitterI601HistoryTitle);
  const desc = byKey(uxKeys.multiUnitUtilitySplitterI601HistoryDesc);
  expect(title?.textContent).toBe("월별 정산 이력은 구독 기능입니다");
  expect(dialog?.getAttribute("aria-describedby")).toBe(desc?.id);
  expect(desc?.textContent).toContain("지난 달들의 정산 입력과 호실 금액");
});

test.each([
  [
    "달 중간 입구",
    () => {
      renderForm();
      return midmonthDoors()[0];
    },
  ],
  [
    "4호실 화면의 「호실 추가」",
    () => {
      saveSettlement(FOUR_UNITS);
      renderForm();
      return byKey(uxKeys.multiUnitUtilitySplitterI201UnitAdd);
    },
  ],
  [
    "다음 달 화면의 이력 입구",
    () => {
      saveSettlement(NOVEMBER);
      renderForm();
      pressNextMonth();
      return historyDoors()[0];
    },
  ],
])(
  "%s로 연 구독 안내 창을 닫으면 창이 사라지고 포커스가 누른 버튼으로 돌아온다",
  (_, arrange) => {
    const opener = arrange();
    press(opener);
    expect(subscribeDialog()).not.toBeNull();

    closeDialog();

    expect(subscribeDialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  },
);
