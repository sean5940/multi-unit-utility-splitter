// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import { uxKeys } from "../lib/ux-keys";
import { ActionBar, type ActionBarProps } from "./action-bar";
import { PageShell, type PageShellProps } from "./page-shell";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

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

function renderShell(props: Omit<PageShellProps, "children">) {
  act(() =>
    root.render(
      createElement(
        PageShell,
        {
          contentKey: uxKeys.epic2026111901Content,
          ...props,
        } as PageShellProps,
        createElement("h1", null, "공과금 정산"),
      ),
    ),
  );
}

function byKey(key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

function bar() {
  return createElement(
    ActionBar,
    { uxKey: uxKeys.epic2026111901ActionBar } as ActionBarProps,
    createElement("button", { type: "button" }, "안내문 만들기"),
  );
}

test("동의 전에 하단 바를 넘겨 틀을 그리면 머리줄, 동의 띠, 본문, 하단 바 순서로 놓인다", () => {
  renderShell({ actionBar: bar() });

  const order = [
    byKey(uxKeys.epic2026111901SiteName),
    byKey(uxKeys.multiUnitUtilitySplitterI201ConsentReject),
    byKey(uxKeys.epic2026111901Content),
    container.querySelector<HTMLElement>("[data-action-bar]"),
  ];
  expect(order.every((node) => node !== null)).toBe(true);
  expect(order[2]?.tagName).toBe("MAIN");
  for (let i = 0; i + 1 < order.length; i += 1) {
    const following =
      order[i]!.compareDocumentPosition(order[i + 1]!) &
      Node.DOCUMENT_POSITION_FOLLOWING;
    expect(following).not.toBe(0);
  }
});

test("하단 바를 넘기지 않고 틀을 그리면 하단 바가 없다", () => {
  renderShell({});
  expect(container.querySelectorAll("[data-action-bar]")).toHaveLength(0);
  expect(byKey(uxKeys.epic2026111901Content)).not.toBeNull();
});

test("퇴실 페이지 문장을 넘기면 동의 띠 끝 문장이 그 문장으로 바뀐다", () => {
  const note = "퇴실 계산에 넣은 값은 어디에도 저장하지 않습니다.";
  renderShell({ consentNote: note });
  expect(container.textContent).toContain(note);
  expect(container.textContent).not.toContain(
    "호실 이름과 눈금은 이 브라우저에만 저장됩니다.",
  );
});

test("머리줄의 서비스 이름은 정산 입력 화면으로 가는 링크다", () => {
  renderShell({});
  const link = byKey(uxKeys.epic2026111901SiteName);
  expect(link?.getAttribute("href")).toBe("/");
  expect(link?.textContent).toBe("호실 공과금 정산기");
});
