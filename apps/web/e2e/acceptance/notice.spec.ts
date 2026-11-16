import { expect, test } from "@playwright/test";
import {
  EVENT_SETTLE_MS,
  FIRST_NOTICE_KEY,
  K,
  acceptConsent,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterTc001,
  eventParams,
  newTrackedContext,
  openNoticeWithTc001,
  trackAnalytics,
  type AnalyticsTracker,
} from "../support/app";

const REFERENCE_NOTE = "사설 계량기 눈금으로 나눈 참고 금액입니다.";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  tracker = await trackAnalytics(context);
});

test("TC-multi-unit-utility-splitter-008 문자 복사를 누르면 클립보드에 근거 문구가 들고 복사 완료가 보인다", async ({
  page,
  browser,
}) => {
  await openNoticeWithTc001(page);
  const firstCard = byKey(page, K.noticeCard).first();
  await clickVisible(byKey(firstCard, K.noticeCopy));

  await expect(byKey(firstCard, K.noticeCopied)).toHaveText("복사했습니다");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  for (const part of [
    "1000",
    "1100",
    "사용량 100",
    "22.2%",
    "20,000원",
    REFERENCE_NOTE,
  ]) {
    expect(copied).toContain(part);
  }

  // 클립보드 쓰기를 거절하는 브라우저
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await openNoticeWithTc001(denied.page);
  const deniedCard = byKey(denied.page, K.noticeCard).first();
  await clickVisible(byKey(deniedCard, K.noticeCopy));
  await expect(byKey(deniedCard, K.noticeCopyError)).toBeVisible();
  await expect(byKey(deniedCard, K.noticeCopied)).toHaveCount(0);
  await denied.context.close();
});

// 인쇄 매체로 렌더한 PDF 의 쪽 수를 센다(쪽 객체 /Type /Page 개수)
function countPdfPages(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? [])
    .length;
}

test("TC-multi-unit-utility-splitter-009 PDF 인쇄를 누르면 호실마다 한 쪽씩 세 쪽 인쇄본이 된다", async ({
  page,
}) => {
  await openNoticeWithTc001(page);
  await page.evaluate(() => {
    const target = window as unknown as { __printCalls: number };
    target.__printCalls = 0;
    window.print = () => {
      target.__printCalls += 1;
    };
  });
  await clickVisible(byKey(page, K.noticePrint));
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { __printCalls: number }).__printCalls,
      ),
    )
    .toBe(1);

  await page.emulateMedia({ media: "print" });
  const cards = byKey(page, K.noticeCard);
  await expect(cards).toHaveCount(3);
  const expected = [
    ["1000", "1100", "사용량 100", "22.2%", "20,000원"],
    ["1000", "1150", "사용량 150", "33.3%", "30,000원"],
    ["1000", "1200", "사용량 200", "44.4%", "40,000원"],
  ];
  for (const [index, parts] of expected.entries()) {
    const card = cards.nth(index);
    await expect(card).toBeVisible();
    for (const part of [...parts, REFERENCE_NOTE]) {
      await expect(card).toContainText(part);
    }
  }
  await expect(byKey(page, K.noticeBack)).toBeHidden();
  await expect(byKey(page, K.noticePrint)).toBeHidden();
  // 「문자 복사」 문구는 DOM 에 남아 있어도 인쇄 매체에서 보이지 않으면 된다
  for (const copyButton of await page
    .getByText("문자 복사", { exact: true })
    .all()) {
    await expect(copyButton).toBeHidden();
  }

  const pdf = await page.pdf({ format: "A4" });
  expect(countPdfPages(pdf)).toBe(3);
});

test("TC-multi-unit-utility-splitter-018 문자 복사 성공과 PDF 인쇄에 notice_generate 가 난다", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await acceptConsent(page);
  await enterTc001(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
  await page.evaluate(() => {
    window.print = () => undefined;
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

  // 클립보드 쓰기를 거절하면 notice_generate 가 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  await enterTc001(denied.page);
  await expect(byKey(denied.page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(denied.page, K.noticeOpen));
  const deniedCard = byKey(denied.page, K.noticeCard).first();
  await clickVisible(byKey(deniedCard, K.noticeCopy));
  await expect(byKey(deniedCard, K.noticeCopyError)).toBeVisible();
  await denied.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "notice_generate")).toHaveLength(0);
  await denied.context.close();
});
