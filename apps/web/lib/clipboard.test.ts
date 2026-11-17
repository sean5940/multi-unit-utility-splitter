// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import { copyText } from "./clipboard";

function stubClipboard(writeText: ((text: string) => Promise<void>) | null) {
  Object.defineProperty(navigator, "clipboard", {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  });
}

// jsdom 은 execCommand 를 구현하지 않아 호출 시점의 textarea 값을 기록하는 함수로 바꾼다
function stubExecCommand(result: boolean) {
  const copied: string[] = [];
  document.execCommand = vi.fn(() => {
    const area = document.querySelector("textarea");
    copied.push(area?.value ?? "");
    return result;
  });
  return copied;
}

afterEach(() => {
  stubClipboard(null);
  document.body.innerHTML = "";
});

describe("클립보드 복사", () => {
  test("클립보드 API 가 받아 주면 true 를 돌려주고 대체 경로는 쓰지 않는다", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const copied = stubExecCommand(true);

    const ok = await copyText("안내문");

    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("안내문");
    expect(copied).toEqual([]);
  });

  test("클립보드 API 가 거절해도 대체 경로가 복사하면 그 글을 복사하고 true 를 돌려준다", async () => {
    stubClipboard(() => Promise.reject(new Error("NotAllowedError")));
    const copied = stubExecCommand(true);

    const ok = await copyText("안내문");

    expect(ok).toBe(true);
    expect(copied).toEqual(["안내문"]);
  });

  test("클립보드 API 가 없는 브라우저에서도 대체 경로로 복사하고 true 를 돌려준다", async () => {
    stubClipboard(null);
    const copied = stubExecCommand(true);

    const ok = await copyText("안내문");

    expect(ok).toBe(true);
    expect(copied).toEqual(["안내문"]);
  });

  test("클립보드 API 와 대체 경로가 모두 막히면 false 를 돌려준다", async () => {
    stubClipboard(() => Promise.reject(new Error("NotAllowedError")));
    stubExecCommand(false);

    const ok = await copyText("안내문");

    expect(ok).toBe(false);
  });

  test("대체 경로가 예외를 던져도 false 를 돌려주고 임시 입력칸이 화면에 남지 않는다", async () => {
    stubClipboard(null);
    document.execCommand = vi.fn(() => {
      throw new Error("blocked");
    });

    const ok = await copyText("안내문");

    expect(ok).toBe(false);
    expect(document.querySelector("textarea")).toBeNull();
  });
});
