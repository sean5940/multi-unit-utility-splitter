import { expect, test } from "@playwright/test";
import {
  BASE_EXPECTED,
  BASE_NOTICE_LINES,
  REFERENCE_NOTE_TEXT,
} from "../../test/acceptance/support/i2-base";
import {
  EVENT_SETTLE_MS,
  FIRST_NOTICE_KEY,
  K,
  acceptConsent,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterBaseInput,
  eventParams,
  newTrackedContext,
  openNoticeWithBase,
  trackAnalytics,
  type AnalyticsTracker,
} from "../support/app";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  tracker = await trackAnalytics(context);
});

test("TC-multi-unit-utility-splitter-i2-001 기준 입력의 101호 문자 복사가 근거 문구 전체를 클립보드에 쓰고 복사 완료를 보인다", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText("공과금 정산", { exact: true }).first(),
  ).toBeVisible();
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
  await expect(byKey(page, K.noticeCard)).toHaveCount(3);

  const firstCard = byKey(page, K.noticeCard).first();
  await clickVisible(byKey(firstCard, K.noticeCopy));
  await expect(byKey(firstCard, K.noticeCopied)).toHaveText("복사했습니다");

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const lines = copied.split(/\r?\n/);
  const expectedLines = BASE_NOTICE_LINES[0].filter(
    (line) => line !== "배분 방식 사용량 비례",
  );
  for (const line of expectedLines) {
    expect(lines).toContain(line);
  }
  await expect(byKey(firstCard, K.noticeCopyError)).toHaveCount(0);
  await expect(byKey(firstCard, K.copyFallback)).toHaveCount(0);
});

test("TC-multi-unit-utility-splitter-i2-004 클립보드 쓰기가 거절되면 실패 문구와 본문 전체 글 칸이 보이고 복사 완료는 없다", async ({
  page,
  context,
}) => {
  await denyClipboardWrite(context);
  await openNoticeWithBase(page);

  const cards = byKey(page, K.noticeCard);
  const first = cards.first();
  await clickVisible(byKey(first, K.noticeCopy));
  const copyError = byKey(first, K.noticeCopyError);
  await expect(copyError).toHaveText(
    "복사하지 못했습니다. 아래 칸의 글을 직접 선택해 복사해 주세요.",
  );
  await expect(copyError).toHaveAttribute("role", "alert");

  const fallback = byKey(first, K.copyFallback);
  await expect(fallback).toHaveJSProperty("readOnly", true);
  expect((await fallback.inputValue()).split("\n")).toEqual(
    BASE_NOTICE_LINES[0],
  );
  await expect(fallback).toBeFocused();
  // 포커스 뒤 다음 틱에 전체 선택하는 구현도 받도록 선택 범위는 기다려 본다
  await expect
    .poll(() =>
      fallback.evaluate((element) => {
        const area = element as HTMLTextAreaElement;
        return area.value.length > 0 &&
          area.selectionStart === 0 &&
          area.selectionEnd === area.value.length
          ? "all"
          : `${area.selectionStart}-${area.selectionEnd}/${area.value.length}`;
      }),
    )
    .toBe("all");

  await expect(byKey(page, K.noticeCopied)).toHaveCount(0);
  await expect(byKey(page, K.copyFallback)).toHaveCount(1);
  await expect(byKey(cards.nth(1), K.copyFallback)).toHaveCount(0);
});

// 인쇄 매체로 렌더한 PDF 의 쪽 수를 센다(쪽 객체 /Type /Page 개수)
function countPdfPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? [])
    .length;
}

test("TC-multi-unit-utility-splitter-i2-003 PDF 인쇄가 인쇄 미리보기를 한 번 열고 호실마다 한 쪽씩 세 쪽이 된다", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const target = window as unknown as { __printCalls: number };
    target.__printCalls = 0;
    window.print = () => {
      target.__printCalls += 1;
    };
  });
  await openNoticeWithBase(page);
  await clickVisible(byKey(page, K.noticePrint));
  const printCalls = () =>
    page.evaluate(
      () => (window as unknown as { __printCalls: number }).__printCalls,
    );
  await expect.poll(printCalls).toBe(1);
  // 늦게 한 번 더 불리는 경우를 잡으려고 잠시 기다린 뒤 다시 본다
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await printCalls()).toBe(1);

  await page.emulateMedia({ media: "print" });
  const cards = byKey(page, K.noticeCard);
  await expect(cards).toHaveCount(3);
  for (const [index, unit] of BASE_EXPECTED.units.entries()) {
    const card = cards.nth(index);
    await expect(card).toBeVisible();
    for (const part of [
      `${unit.name} 전기 요금 안내`,
      "정산 월 2026-11",
      "지난달 눈금 1000",
      `이번 달 눈금 ${unit.curr}`,
      `사용량 ${unit.usage}`,
      `배분 비율 ${unit.ratio}`,
      `부담액 ${unit.amount}`,
      REFERENCE_NOTE_TEXT,
    ]) {
      await expect(card).toContainText(part);
    }
  }
  await expect(byKey(page, K.noticeBack)).toBeHidden();
  await expect(byKey(page, K.noticePrint)).toBeHidden();
  for (const copyButton of await byKey(page, K.noticeCopy).all()) {
    await expect(copyButton).toBeHidden();
  }
  // 버튼 글은 DOM 에 남아 있어도 인쇄 매체에서 보이지 않으면 된다
  for (const label of ["문자 복사", "PDF 인쇄"]) {
    for (const element of await page.getByText(label, { exact: true }).all()) {
      await expect(element).toBeHidden();
    }
  }

  // 쪽 수와 카드 수를 따로 세면 한 카드가 두 쪽으로 넘치고 두 카드가 한 쪽에 몰려도 3 이 된다.
  // 카드마다 쪽을 넘기는지(ADR-0002 인쇄 스타일 break-after: page)를 앞 두 카드에서 함께 본다.
  for (const index of [0, 1]) {
    expect(
      await cards
        .nth(index)
        .evaluate((element) => getComputedStyle(element).breakAfter),
    ).toBe("page");
  }

  const pdf = await page.pdf({ format: "A4" });
  expect(countPdfPages(pdf)).toBe(3);
});

test("TC-multi-unit-utility-splitter-i2-013 문자 복사 성공과 PDF 인쇄에 notice_generate 가 나고 복사 실패에는 나지 않는다", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await acceptConsent(page);
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
  // 인쇄를 부르는 순간 dataLayer 에 pdf 이벤트가 이미 있었는지 적어 둔다
  await page.evaluate(() => {
    const target = window as unknown as {
      dataLayer?: unknown[];
      __printSawPdfEvent?: boolean;
    };
    window.print = () => {
      target.__printSawPdfEvent = (target.dataLayer ?? []).some((item) => {
        if (typeof item !== "object" || item === null || !("length" in item)) {
          return false;
        }
        const entry = Array.from(item as ArrayLike<unknown>);
        const params = entry[2] as { format?: string } | undefined;
        return (
          entry[0] === "event" &&
          entry[1] === "notice_generate" &&
          params?.format === "pdf"
        );
      });
    };
  });

  await clickVisible(byKey(byKey(page, K.noticeCard).first(), K.noticeCopy));
  await expect
    .poll(() => eventParams(tracker, "notice_generate"))
    .toEqual([{ format: "sms", units: 3 }]);
  await expect
    .poll(() =>
      page.evaluate((key) => localStorage.getItem(key), FIRST_NOTICE_KEY),
    )
    .not.toBeNull();

  await clickVisible(byKey(page, K.noticePrint));
  await expect
    .poll(() => eventParams(tracker, "notice_generate"))
    .toEqual([
      { format: "sms", units: 3 },
      { format: "pdf", units: 3 },
    ]);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __printSawPdfEvent?: boolean })
            .__printSawPdfEvent,
      ),
    )
    .toBe(true);

  // 클립보드 쓰기를 거절하는 새 컨텍스트에서는 notice_generate 가 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  await enterBaseInput(denied.page);
  await expect(byKey(denied.page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(denied.page, K.noticeOpen));
  const deniedCard = byKey(denied.page, K.noticeCard).first();
  await clickVisible(byKey(deniedCard, K.noticeCopy));
  await expect(byKey(deniedCard, K.noticeCopyError)).toBeVisible();
  await denied.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "notice_generate")).toHaveLength(0);
  await denied.context.close();
});
