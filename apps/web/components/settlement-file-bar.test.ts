// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { downloadSettlement } from "../lib/settlement-file";
import type { SettlementInput } from "../lib/split";
import { uxKeys } from "../lib/ux-keys";
import { SettlementFileBar } from "./settlement-file-bar";

// jsdom 에는 내려받기가 없으니 내려받기 함수만 바꿔 불린 횟수를 센다
vi.mock("../lib/settlement-file", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/settlement-file")>()),
  downloadSettlement: vi.fn(),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const SHOWN: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [{ name: "101호", prev: 1000, curr: 1100 }],
};

// 이 정산기가 내보낸 꼴을 글자로 직접 쓴 파일
const validFile = new File(
  [
    JSON.stringify({
      format: "hosil-utility-split/settlement",
      version: 1,
      exportedAt: "2026-11-17T00:00:00.000Z",
      settlement: {
        month: "2026-10",
        utility: "water",
        billTotal: 30000,
        billUsage: null,
        method: "equal",
        units: [{ name: "201호", prev: 10, curr: 20 }],
      },
    }),
  ],
  "공과금정산-2026-10.json",
  { type: "application/json" },
);
const memoFile = new File(["101호 1100"], "memo.txt", { type: "text/plain" });

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.mocked(downloadSettlement).mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function byKey(key: string): Element | null {
  return container.querySelector(`[data-ux-key="${key}"]`);
}

// 숨긴 파일 칸에 파일 하나를 고른 것처럼 넣고, 다 읽어 결과 문구(shownKey)가 보일 때까지 기다린다
async function pickFile(file: File, shownKey: string): Promise<void> {
  const fileInput =
    container.querySelector<HTMLInputElement>('input[type="file"]');
  if (fileInput === null) throw new Error("파일 칸이 없다");
  Object.defineProperty(fileInput, "files", {
    configurable: true,
    value: [file],
  });
  await act(async () => {
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
  });
  // FileReader 가 끝나는 시점을 모르니 act 로 갱신을 비우며 문구가 생길 때까지 다시 본다
  await vi.waitFor(async () => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(byKey(shownKey)).not.toBeNull();
  });
}

test("오류 문구가 보일 때 올바른 정산 파일을 고르면 오류 문구가 완료 문구로 바뀌고 불러오기 버튼이 더는 오류를 가리키지 않는다", async () => {
  const onImport = vi.fn();
  act(() =>
    root.render(createElement(SettlementFileBar, { input: SHOWN, onImport })),
  );
  await pickFile(memoFile, uxKeys.multiUnitUtilitySplitterI201ImportError);
  const importButton = byKey(uxKeys.multiUnitUtilitySplitterI201FileImport);
  expect(byKey(uxKeys.multiUnitUtilitySplitterI201ImportError)).not.toBeNull();
  expect(importButton?.getAttribute("aria-describedby")).toBeTruthy();

  await pickFile(validFile, uxKeys.multiUnitUtilitySplitterI201ImportDone);

  expect(byKey(uxKeys.multiUnitUtilitySplitterI201ImportError)).toBeNull();
  expect(importButton?.getAttribute("aria-describedby")).toBeNull();
  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI201ImportDone)?.textContent,
  ).toBe("정산 파일을 불러왔습니다.");
  expect(onImport).toHaveBeenCalledTimes(1);
  expect(onImport).toHaveBeenCalledWith(
    expect.objectContaining({ month: "2026-10", utility: "water" }),
  );
});

function clickExport(): void {
  const exportButton = byKey(uxKeys.multiUnitUtilitySplitterI201FileExport);
  if (!(exportButton instanceof HTMLButtonElement)) {
    throw new Error("내보내기 버튼이 없다");
  }
  act(() => exportButton.click());
}

test("정산 월이 빈 입력에서 내보내기를 누르면 파일을 내려받지 않고 막혔다는 신호를 한 번 보낸다", () => {
  const onExportBlocked = vi.fn();
  act(() =>
    root.render(
      createElement(SettlementFileBar, {
        input: { ...SHOWN, month: "" },
        onImport: vi.fn(),
        onExportBlocked,
      }),
    ),
  );

  clickExport();

  expect(onExportBlocked).toHaveBeenCalledTimes(1);
  expect(onExportBlocked).toHaveBeenCalledWith("month_missing");
  expect(downloadSettlement).not.toHaveBeenCalled();
});

test("정산 월이 있는 입력에서 내보내기를 누르면 그 입력을 파일로 내려받고 막혔다는 신호는 보내지 않는다", () => {
  const onExportBlocked = vi.fn();
  act(() =>
    root.render(
      createElement(SettlementFileBar, {
        input: SHOWN,
        onImport: vi.fn(),
        onExportBlocked,
      }),
    ),
  );

  clickExport();

  expect(downloadSettlement).toHaveBeenCalledTimes(1);
  expect(downloadSettlement).toHaveBeenCalledWith(SHOWN);
  expect(onExportBlocked).not.toHaveBeenCalled();
});
