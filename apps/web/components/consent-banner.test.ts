// @vitest-environment jsdom
import { act, createElement, Fragment } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONSENT_STORAGE_KEY } from "../lib/analytics";
import { CONSENT_LAYOUT_ATTR } from "../lib/consent-layout";
import { uxKeys } from "../lib/ux-keys";
import { ConsentBanner } from "./consent-banner";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute(CONSENT_LAYOUT_ATTR);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

// 동의 띠와 화면 제목이 있는 본문을 함께 그린다
function renderPage() {
  act(() =>
    root.render(
      createElement(
        Fragment,
        null,
        createElement(ConsentBanner),
        createElement(
          "main",
          null,
          createElement("h1", { tabIndex: -1 }, "공과금 정산"),
        ),
      ),
    ),
  );
}

function bands() {
  return container.querySelectorAll("[data-consent-band]");
}

test("동의를 이미 고른 방문도 서버 HTML 에는 동의 띠가 들어 있다", () => {
  localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
  expect(renderToString(createElement(ConsentBanner))).toContain(
    "data-consent-band",
  );
});

test("동의를 이미 고른 저장소에서 화면을 열면 동의 띠가 빠진 decided 배치가 된다", () => {
  localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
  renderPage();
  expect(bands()).toHaveLength(0);
  expect(document.documentElement.dataset.consent).toBe("decided");
});

test("동의를 고르지 않은 저장소에서 화면을 열면 동의 띠가 있는 pending 배치가 된다", () => {
  renderPage();
  expect(bands()).toHaveLength(1);
  expect(document.documentElement.dataset.consent).toBe("pending");
});

function rejectButton() {
  return container.querySelector<HTMLButtonElement>(
    `[data-ux-key="${uxKeys.multiUnitUtilitySplitterI201ConsentReject}"]`,
  );
}

test("동의 띠에서 거절을 누르면 띠가 닫히고 배치가 decided 로 바뀐다", () => {
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  renderPage();
  act(() => rejectButton()?.click());
  expect(bands()).toHaveLength(0);
  expect(document.documentElement.dataset.consent).toBe("decided");
});

test("동의 띠에서 거절을 누르면 스크롤 위치를 한 번 맞춘다", () => {
  const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  renderPage();
  act(() => rejectButton()?.click());
  expect(scrollBy).toHaveBeenCalledTimes(1);
});

test("거절에 포커스를 두고 누르면 포커스가 본문의 화면 제목으로 간다", () => {
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  renderPage();
  rejectButton()?.focus();
  act(() => rejectButton()?.click());
  expect(document.activeElement).toBe(container.querySelector("main h1"));
});
