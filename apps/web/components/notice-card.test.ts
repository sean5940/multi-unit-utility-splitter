// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { copyText } from "../lib/clipboard";
import { uxKeys } from "../lib/ux-keys";
import { NoticeCard } from "./notice-card";

vi.mock("../lib/clipboard", () => ({ copyText: vi.fn() }));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const TEXT = [
  "101호 전기 요금 안내",
  "정산 월 2026-11",
  "사용량 100",
  "부담액 20,000원",
  "사설 계량기 눈금으로 나눈 참고 금액입니다.",
].join("\n");

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root.render(
      createElement(
        "ul",
        null,
        createElement(NoticeCard, { text: TEXT, unitCount: 3 }),
      ),
    );
  });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.mocked(copyText).mockReset();
});

function byKey(key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

// 같은 카드를 안내문 생성 알림 콜백과 함께 다시 그린다
function renderWithOnGenerated(onGenerated: () => void): void {
  act(() => {
    root.render(
      createElement(
        "ul",
        null,
        createElement(NoticeCard, { text: TEXT, unitCount: 3, onGenerated }),
      ),
    );
  });
}

// 「문자 복사」 를 누르고 복사 결과 문구가 그려질 때까지 기다린다
async function pressCopy(): Promise<void> {
  await act(async () => {
    byKey(uxKeys.multiUnitUtilitySplitterI202NoticeCopy)?.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

test("클립보드 쓰기가 거절되면 실패 알림과 본문 전체가 선택된 읽기 전용 글 칸이 열린다", async () => {
  vi.mocked(copyText).mockResolvedValue(false);

  await pressCopy();

  const copyError = byKey(uxKeys.multiUnitUtilitySplitterI202NoticeCopyError);
  expect(copyError?.getAttribute("role")).toBe("alert");
  const fallback = byKey(
    uxKeys.multiUnitUtilitySplitterI202CopyFallback,
  ) as HTMLTextAreaElement | null;
  expect(fallback?.readOnly).toBe(true);
  expect(fallback?.value).toBe(TEXT);
  expect(document.activeElement).toBe(fallback);
  expect(fallback?.selectionStart).toBe(0);
  expect(fallback?.selectionEnd).toBe(TEXT.length);
  expect(byKey(uxKeys.multiUnitUtilitySplitterI202NoticeCopied)).toBeNull();
});

test("복사에 실패한 뒤 다시 눌러 성공하면 실패 알림과 글 칸이 사라지고 「복사했습니다」 가 보인다", async () => {
  vi.mocked(copyText).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  await pressCopy();
  expect(byKey(uxKeys.multiUnitUtilitySplitterI202CopyFallback)).not.toBeNull();

  await pressCopy();

  expect(byKey(uxKeys.multiUnitUtilitySplitterI202NoticeCopyError)).toBeNull();
  expect(byKey(uxKeys.multiUnitUtilitySplitterI202CopyFallback)).toBeNull();
  expect(
    byKey(uxKeys.multiUnitUtilitySplitterI202NoticeCopied)?.textContent,
  ).toBe("복사했습니다");
});

test("복사에 성공하면 안내문 생성 알림 콜백이 한 번 불린다", async () => {
  vi.mocked(copyText).mockResolvedValue(true);
  const onGenerated = vi.fn();
  renderWithOnGenerated(onGenerated);

  await pressCopy();

  expect(onGenerated).toHaveBeenCalledTimes(1);
});

test("복사에 실패하면 안내문 생성 알림 콜백이 불리지 않는다", async () => {
  vi.mocked(copyText).mockResolvedValue(false);
  const onGenerated = vi.fn();
  renderWithOnGenerated(onGenerated);

  await pressCopy();

  expect(onGenerated).not.toHaveBeenCalled();
});

test("복사에 실패한 뒤 다시 눌러 성공하면 안내문 생성 알림 콜백이 그때 한 번 불린다", async () => {
  vi.mocked(copyText).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const onGenerated = vi.fn();
  renderWithOnGenerated(onGenerated);
  await pressCopy();

  await pressCopy();

  expect(onGenerated).toHaveBeenCalledTimes(1);
});
