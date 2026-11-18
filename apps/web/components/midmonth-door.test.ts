// @vitest-environment jsdom
import { act, createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONSENT_STORAGE_KEY, setConsent } from "../lib/analytics";
import { uxKeys } from "../lib/ux-keys";
import { MidmonthDoor } from "./midmonth-door";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const DOOR_KEY = uxKeys.multiUnitUtilitySplitterI701MidmonthDoor;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  FakeIntersectionObserver.instances = [];
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  Reflect.deleteProperty(window, "dataLayer");
  Reflect.deleteProperty(window, "gtag");
  document.head.innerHTML = "";
});

// 브라우저의 보임 관찰 대신 쓴다. 만든 관찰자를 모아 두고 보임 비율은 각 시험에서 직접 넣는다
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element[] = [];
  disconnect = vi.fn();

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.callback = callback;
    this.options = options;
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.observed.push(target);
  }

  unobserve(): void {}

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

function stubIntersectionObserver(): void {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
}

// 측정 ID 만 넣고 동의는 정하지 않은 방문이다
function enableMeasurement(): void {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
}

function enableAnalytics(): void {
  enableMeasurement();
  setConsent("granted");
}

function sentEvents(): unknown[][] {
  return (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((call) => call[0] === "event")
    .map((call) => [call[1], call[2]]);
}

function viewCount(): number {
  return sentEvents().filter(([name]) => name === "midmonth_door_view").length;
}

function renderDoor(): void {
  act(() => {
    root.render(
      createElement(
        StrictMode,
        null,
        createElement(MidmonthDoor, { onOpen: () => {} }),
      ),
    );
  });
}

function door(): HTMLElement {
  return container.querySelector<HTMLElement>(`[data-ux-key="${DOOR_KEY}"]`)!;
}

// 개발 모드 이중 실행으로 관찰자가 둘 생긴다. 지금 쓰이는 것은 마지막에 만든 관찰자라서 관찰 대상에 입구가 있는지 확인하고 돌려준다
function lastObserver(): FakeIntersectionObserver {
  const observer = FakeIntersectionObserver.instances.at(-1)!;
  expect(observer.observed).toContain(door());
  return observer;
}

function showDoor(observer: FakeIntersectionObserver, ratio: number): void {
  act(() => {
    observer.callback(
      [{ intersectionRatio: ratio } as IntersectionObserverEntry],
      observer as unknown as IntersectionObserver,
    );
  });
}

test("보임을 잴 수 없는 브라우저의 동의한 방문에서 개발 모드 이중 실행으로 입구를 그리고 다시 그리면 노출 이벤트가 한 번만 나간다", () => {
  enableAnalytics();

  renderDoor();
  renderDoor();

  expect(sentEvents()).toEqual([["midmonth_door_view", {}]]);
});

test("동의한 방문에서 입구가 절반에 못 미치게 보이면 노출 이벤트가 나가지 않는다", () => {
  stubIntersectionObserver();
  enableAnalytics();
  renderDoor();

  showDoor(lastObserver(), 0.4);

  expect(viewCount()).toBe(0);
});

test("동의한 방문에서 입구가 절반 보이면 노출 이벤트가 한 번 나간다", () => {
  stubIntersectionObserver();
  enableAnalytics();
  renderDoor();
  const observer = lastObserver();
  expect(observer.options).toEqual({ threshold: 0.5 });

  showDoor(observer, 0.5);

  expect(viewCount()).toBe(1);
});

test("입구가 절반 보이면 그 뒤로는 입구의 보임을 더 관찰하지 않는다", () => {
  stubIntersectionObserver();
  enableAnalytics();
  renderDoor();
  const observer = lastObserver();

  showDoor(observer, 0.5);

  expect(observer.disconnect).toHaveBeenCalled();
});

test("동의 전에 입구가 보인 방문에서 같은 탭의 동의 띠로 동의하면 노출 이벤트가 그때 한 번 나간다", () => {
  enableMeasurement();
  renderDoor();

  act(() => setConsent("granted"));

  expect(viewCount()).toBe(1);
});

test("같은 탭에서 먼저 동의하고 나중에 입구가 절반 보이면 노출 이벤트가 동의 순간이 아니라 보인 순간에 한 번 나간다", () => {
  stubIntersectionObserver();
  enableMeasurement();
  renderDoor();
  const observer = lastObserver();

  act(() => setConsent("granted"));
  expect(viewCount()).toBe(0);
  showDoor(observer, 1);

  expect(viewCount()).toBe(1);
});

test("동의 전에 입구가 보인 방문에서 다른 탭이 동의를 저장해도 노출 이벤트가 나가지 않는다", () => {
  enableMeasurement();
  renderDoor();

  act(() => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: CONSENT_STORAGE_KEY,
        newValue: "granted",
      }),
    );
  });

  expect(viewCount()).toBe(0);
});

test("입구가 보인 뒤 화면에서 사라지고 나서 같은 탭에서 동의하면 노출 이벤트가 나가지 않는다", () => {
  enableMeasurement();
  renderDoor();

  act(() => root.unmount());
  setConsent("granted");

  expect(viewCount()).toBe(0);
});

test("동의한 방문에서 입구가 화면에서 사라진 뒤 늦게 보임 알림이 와도 노출 이벤트가 나가지 않는다", () => {
  stubIntersectionObserver();
  enableAnalytics();
  renderDoor();
  const observer = lastObserver();

  act(() => root.unmount());
  showDoor(observer, 1);

  expect(viewCount()).toBe(0);
});
