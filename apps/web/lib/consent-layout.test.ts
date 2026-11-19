// @vitest-environment jsdom
import { act, createElement, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONSENT_STORAGE_KEY, type Consent } from "./analytics";
import {
  CONSENT_BOOT_SCRIPT,
  CONSENT_LAYOUT_ATTR,
  applyConsentLayout,
  consentLayoutFor,
  scrollCompensation,
  useRootSizeVar,
} from "./consent-layout";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute(CONSENT_LAYOUT_ATTR);
  document.documentElement.style.removeProperty("--action-bar-h");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function runBootScript(): string | undefined {
  new Function(CONSENT_BOOT_SCRIPT)();
  return document.documentElement.dataset.consent;
}

// 하단 바 높이를 <html> 변수로 쓰는 작은 부품
function MeasuredBar() {
  const ref = useRef<HTMLDivElement>(null);
  useRootSizeVar(ref, "--action-bar-h");
  // JSX 의 ref={ref} 와 같다. createElement 는 렌더 중에 ref 값을 읽지 않는다
  // eslint-disable-next-line react-hooks/refs
  return createElement("div", { ref });
}

function barHeightVar(): string {
  return document.documentElement.style.getPropertyValue("--action-bar-h");
}

// 관찰을 시작하면 바로 한 번 알리는 가짜 관찰자. 브라우저의 첫 알림과 같다
function stubResizeObserver() {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly callback: () => void) {}
      observe() {
        this.callback();
      }
      disconnect() {}
    },
  );
}

test.each<[Consent | null, string]>([
  ["granted", "decided"],
  ["denied", "decided"],
  [null, "pending"],
])("동의 값이 %s 이면 배치는 %s 로 정해진다", (consent, layout) => {
  expect(consentLayoutFor(consent)).toBe(layout);
});

test.each([
  [208, 48, -160],
  [48, 48, 0],
  [48, 208, 160],
])(
  "본문 위끝이 %i 에서 %i 로 옮겨 가면 스크롤을 %i 만큼 옮긴다",
  (before, after, delta) => {
    expect(scrollCompensation(before, after)).toBe(delta);
  },
);

test.each<[Consent | null, string, string]>([
  ["granted", "pending", "decided"],
  [null, "decided", "pending"],
])(
  "동의 값 %s 로 배치를 쓰면 <html> 속성이 %s 에서 %s 로 바뀐다",
  (consent, previous, next) => {
    document.documentElement.setAttribute(CONSENT_LAYOUT_ATTR, previous);
    applyConsentLayout(consent);
    expect(document.documentElement.dataset.consent).toBe(next);
  },
);

test.each<[string | null, string]>([
  [null, "pending"],
  ["granted", "decided"],
  ["denied", "decided"],
  ["xyz", "pending"],
])(
  "저장된 동의 값이 %s 일 때 부트 스크립트를 돌리면 <html> 속성이 %s 가 된다",
  (stored, layout) => {
    if (stored !== null) localStorage.setItem(CONSENT_STORAGE_KEY, stored);
    expect(runBootScript()).toBe(layout);
  },
);

test("저장소 읽기가 막힌 브라우저에서 부트 스크립트를 돌리면 던지지 않고 pending 이 된다", () => {
  localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("저장소 읽기 차단");
  });
  expect(runBootScript()).toBe("pending");
});

test("동의한 저장소에서 부트 스크립트를 돌려도 측정 스크립트와 dataLayer 는 생기지 않는다", () => {
  localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
  const layerBefore = window.dataLayer;
  const scriptsBefore = document.querySelectorAll("script[src]").length;

  expect(runBootScript()).toBe("decided");
  expect(window.dataLayer).toBe(layerBefore);
  expect(document.querySelectorAll("script[src]").length).toBe(scriptsBefore);
});

test("ResizeObserver 가 없는 브라우저에서 높이 변수 부품을 그리면 던지지 않고 변수도 쓰지 않는다", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  expect(() =>
    act(() => root.render(createElement(MeasuredBar))),
  ).not.toThrow();
  expect(barHeightVar()).toBe("");
});

test("높이 68px 인 바를 그리면 <html> 에 --action-bar-h 68px 가 써진다", () => {
  stubResizeObserver();
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(68);
  act(() => root.render(createElement(MeasuredBar)));
  expect(barHeightVar()).toBe("68px");
});

test("그린 바를 화면에서 빼면 <html> 의 --action-bar-h 가 지워진다", () => {
  stubResizeObserver();
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(68);
  act(() => root.render(createElement(MeasuredBar)));
  act(() => root.render(null));
  expect(barHeightVar()).toBe("");
});
