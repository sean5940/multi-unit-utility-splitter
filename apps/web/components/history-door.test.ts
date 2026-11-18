// @vitest-environment jsdom
import { act, createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setConsent } from "../lib/analytics";
import { uxKeys } from "../lib/ux-keys";
import { HistoryDoor } from "./history-door";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const DOOR_KEY = uxKeys.multiUnitUtilitySplitterI601HistoryDoor;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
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

function renderDoor(onOpen: () => void): void {
  act(() => {
    root.render(
      createElement(
        StrictMode,
        null,
        createElement(HistoryDoor, {
          placement: "next_month",
          uxKey: DOOR_KEY,
          onOpen,
        }),
      ),
    );
  });
}

test("동의한 방문에서 개발 모드 이중 실행으로 입구를 그리고 다시 그려도 입구 노출 이벤트는 입구 위치 값으로 한 번만 나간다", () => {
  enableAnalytics();
  const onOpen = vi.fn();

  renderDoor(onOpen);
  renderDoor(onOpen);

  expect(sentEvents()).toEqual([
    ["history_door_view", { placement: "next_month" }],
  ]);
});

test("입구를 누르면 창 열기 요청이 한 번 간다", () => {
  const onOpen = vi.fn();
  renderDoor(onOpen);

  act(() => {
    container
      .querySelector<HTMLElement>(`[data-ux-key="${DOOR_KEY}"]`)
      ?.click();
  });

  expect(onOpen).toHaveBeenCalledTimes(1);
});
