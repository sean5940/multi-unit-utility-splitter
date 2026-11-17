// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import {
  downloadSettlement,
  readSettlementFile,
  serializeSettlement,
} from "./settlement-file";
import type { SettlementInput } from "./split";

const BASE: SettlementInput = {
  month: "2026-11",
  utility: "electric",
  billTotal: 90000,
  billUsage: null,
  method: "proportional",
  units: [{ name: "101호", prev: 1000, curr: 1100 }],
};

// jsdom 에는 두 함수가 없다. 지연 해제 타이머가 파일이 끝난 뒤에 돌아도 터지지 않게 복원하지 않는다
const createObjectURL = vi.fn((_blob: Blob) => "blob:test-url");
const revokeObjectURL = vi.fn((_url: string) => {});
URL.createObjectURL = createObjectURL;
URL.revokeObjectURL = revokeObjectURL;

afterEach(() => {
  vi.unstubAllGlobals();
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
});

test("정산 파일을 고르면 파일 글을 읽어 정산 입력으로 돌려준다", async () => {
  const text = serializeSettlement(BASE, new Date("2026-11-17T00:00:00Z"));
  const file = new File([text], "정산.json", { type: "application/json" });

  expect(await readSettlementFile(file)).toEqual({ ok: true, input: BASE });
});

test("65,537바이트 파일을 고르면 파일을 읽지 않고 too_large 를 돌려준다", async () => {
  const fileReader = vi.fn();
  vi.stubGlobal("FileReader", fileReader);
  const big = new File([new Uint8Array(65_537)], "big.json", {
    type: "application/json",
  });

  expect(await readSettlementFile(big)).toEqual({
    ok: false,
    reason: "too_large",
  });
  expect(fileReader).not.toHaveBeenCalled();
});

// 링크 클릭을 실제 DOM 리스너로 받고 jsdom 의 이동 시도는 막는다
function downloadAndCollectClicks() {
  const clicks: { download: string; href: string; attached: boolean }[] = [];
  const onClick = (event: Event) => {
    event.preventDefault();
    const link = event.target as HTMLAnchorElement;
    clicks.push({
      download: link.download,
      href: link.href,
      attached: link.isConnected,
    });
  };
  document.addEventListener("click", onClick);
  try {
    downloadSettlement(BASE);
  } finally {
    document.removeEventListener("click", onClick);
  }
  return clicks;
}

test("내보내기를 누르면 정산 월이 든 이름으로 정산 파일을 한 번 내려받는다", async () => {
  const clicks = downloadAndCollectClicks();

  expect(clicks).toEqual([
    {
      download: "공과금정산-2026-11.json",
      href: "blob:test-url",
      attached: true,
    },
  ]);
  expect(document.querySelector("a[download]")).toBeNull();

  const blob = createObjectURL.mock.calls[0][0];
  expect(blob.type).toBe("application/json");
  expect(JSON.parse(await blob.text()).settlement).toEqual(BASE);
});

test("내려받기를 시작한 직후에는 파일 주소를 해제하지 않고 1초 안팎 뒤에 해제한다", async () => {
  downloadAndCollectClicks();

  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(revokeObjectURL).not.toHaveBeenCalled();
  await vi.waitFor(
    () => expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-url"),
    { timeout: 3000 },
  );
});
