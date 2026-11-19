// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { SettlementInput } from "../../lib/split";
import { saveSettlement } from "../../lib/storage";
import { uxKeys } from "../../lib/ux-keys";
import { NoticeView } from "./notice-view";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// 호실 금액이 20,000원·30,000원·40,000원으로 나오는 정산
const SETTLED: SettlementInput = {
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

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function renderNotice() {
  act(() => root.render(createElement(NoticeView)));
}

function byKey(key: string) {
  return container.querySelectorAll(`[data-ux-key="${key}"]`);
}

test("계산한 정산이 없는 저장소로 안내문을 열면 하단 바를 그리지 않는다", () => {
  renderNotice();
  expect(byKey(uxKeys.multiUnitUtilitySplitterI202NoticeEmpty)).toHaveLength(1);
  expect(byKey(uxKeys.epic2026111902ActionBar)).toHaveLength(0);
});

test("계산되는 정산이 저장된 저장소로 안내문을 열면 하단 바에 PDF 인쇄가 있다", () => {
  saveSettlement(SETTLED);
  renderNotice();
  const bars = byKey(uxKeys.epic2026111902ActionBar);
  expect(bars).toHaveLength(1);
  expect(
    bars[0].querySelector(
      `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI202NoticePrint}"]`,
    ),
  ).not.toBeNull();
});
