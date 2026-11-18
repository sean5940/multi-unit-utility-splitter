// @vitest-environment jsdom
import { act, createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONSENT_STORAGE_KEY, setConsent } from "../lib/analytics";
import { PricingView } from "./pricing-view";

let searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParams,
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
  searchParams = new URLSearchParams();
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

function sentEvents(): unknown[][] {
  return (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((call) => call[0] === "event")
    .map((call) => [call[1], call[2]]);
}

function renderView(): void {
  act(() => {
    root.render(createElement(StrictMode, null, createElement(PricingView)));
  });
}

// 같은 브라우저의 다른 탭이 동의 값을 저장했을 때 이 탭이 받는 storage 이벤트를 흉내 낸다
function consentFromOtherTab(value: "granted" | "denied"): void {
  act(() => {
    localStorage.setItem(CONSENT_STORAGE_KEY, value);
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: CONSENT_STORAGE_KEY,
        newValue: value,
      }),
    );
  });
}

test("동의한 방문은 개발 모드 이중 실행으로 그리고 다시 그려도 가격 화면 노출을 한 번만 보낸다", () => {
  setConsent("granted");

  renderView();
  renderView();

  expect(sentEvents()).toEqual([["pricing_view", { source: "page" }]]);
});

test("동의를 정하지 않고 연 화면은 마운트 때 보내지 않고 다른 탭 동의 때 그 방문의 source 로 한 번 따라잡는다", () => {
  searchParams = new URLSearchParams("source=moveout");
  renderView();
  expect(sentEvents()).toEqual([]);

  consentFromOtherTab("granted");
  consentFromOtherTab("granted");

  expect(sentEvents()).toEqual([
    ["pricing_view", { source: "moveout" }],
    ["moveout_pricing_view", {}],
  ]);
});

test("같은 탭 띠에서 동의하면 그 방문의 노출을 따라잡지 않는다", () => {
  renderView();

  act(() => setConsent("granted"));

  expect(sentEvents()).toEqual([]);
});

test("다른 탭에서 거절하면 아무 이벤트도 보내지 않는다", () => {
  renderView();

  consentFromOtherTab("denied");

  expect(sentEvents()).toEqual([]);
});
