import { expect, test, type Locator, type Page } from "@playwright/test";
import { BASE_INPUT } from "../../test/acceptance/support/i2-base";
import {
  EVENT_SETTLE_MS,
  K,
  K6,
  acceptConsent,
  activeUxKey,
  byKey,
  clickVisible,
  computeBaseInput,
  copyNoticeCard,
  denyClipboardWrite,
  fillVisible,
  goToNotice,
  readPrintRecord,
  recordPrint,
  selectedPlanRow,
  subscribeDialog,
  waitForSavedSettlement,
} from "../support/app";

// 에뮬레이터 문서를 쓰는 사전 등록 장면이 있어 한 워커에서 차례로 돌린다(설정 workers 1).
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로 "default" 로 둔다
test.describe.configure({ mode: "default" });

const CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"];

// 화면 명세 UX-i6-01·02 3절 문구
const DOOR_TEXT = "월별 정산 이력 구독·출시 예정";
const HISTORY_TITLE = "월별 정산 이력은 구독 기능입니다";
const HISTORY_DESC =
  "지난 달들의 정산 입력과 호실 금액을 다시 꺼내 볼 수 있습니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";
// 2차 사전 등록 완료 문장(UX-i2-03 3절)
const PREREG_DONE_TEXT = "등록했습니다. 출시되면 이 이메일로 알려 드립니다.";
// 2차 한도 창 머리 문구(UX-i2-01 3절, 2차 TC-i2-005 가 보는 글). 이력 창에는 없어야 한다
const LIMIT_HEAD_TEXT = "5번째 호실부터는 구독으로 계산합니다";

const BASE_AMOUNTS = ["20,000원", "30,000원", "40,000원"];
const BASE_NAMES = BASE_INPUT.units.map((unit) => unit.name);
// 「다음 달 정산 시작」 뒤 지난달 눈금(기준 입력의 이번 달 눈금)
const NEXT_PREV = ["1100", "1150", "1200"];

// 문서 기준 세로 위치(뷰포트 스크롤과 상관없이 요소가 밀렸는지 본다)
async function documentTop(locator: Locator): Promise<number> {
  return locator.evaluate(
    (element) => element.getBoundingClientRect().top + window.scrollY,
  );
}

// aria 속성이 가리키는 노드의 id 와 그 노드의 실제 id 를 함께 읽는다
async function idOf(locator: Locator): Promise<string | null> {
  return locator.getAttribute("id");
}

// 포커스가 그 data-ux-key 요소에 올 때까지 Tab 을 limit 번 안에서 누른다
async function tabUntil(page: Page, key: string, limit: number): Promise<void> {
  for (let i = 0; i < limit; i += 1) {
    if ((await activeUxKey(page)) === key) return;
    await page.keyboard.press("Tab");
  }
}

// 호실 줄마다 그 Key 칸의 값이 호실 순서대로 expected 와 같은지 본다(재시도하는 기대)
async function expectUnitValues(
  page: Page,
  key: string,
  expected: readonly string[],
): Promise<void> {
  const rows = byKey(page, K.unitRow);
  await expect(rows).toHaveCount(expected.length);
  for (const [index, value] of expected.entries()) {
    await expect(byKey(rows.nth(index), key)).toHaveValue(value);
  }
}

// 포커스가 창 틀 안에 있는지
async function focusInsideDialog(page: Page): Promise<boolean> {
  return page.evaluate(
    (key) =>
      document
        .querySelector(`[data-ux-key="${key}"]`)
        ?.contains(document.activeElement) ?? false,
    K.limitDialog,
  );
}

test("TC-multi-unit-utility-splitter-i6-001 안내문을 만든 뒤에만 이력 입구가 나타나고 누르면 이력 머리 문구의 구독 안내 창이 뜨며 닫아도 호실·금액이 그대로다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const context = await browser.newContext({
    permissions: CLIPBOARD_PERMISSIONS,
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("공과금 정산").first()).toBeVisible();
  await computeBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);
  await expect(byKey(page, K6.door01)).toHaveCount(0);

  await goToNotice(page);
  const cards = byKey(page, K.noticeCard);
  const firstCard = cards.nth(0);
  await expect(firstCard).toBeVisible();
  await expect(byKey(page, K6.door02)).toHaveCount(0);
  const firstCardTop = await documentTop(firstCard);

  await copyNoticeCard(page, 0);
  await expect(byKey(firstCard, K.noticeCopied)).toBeVisible();
  const door = byKey(page, K6.door02);
  await expect(door).toHaveCount(1);
  expect(await door.evaluate((element) => element.tagName)).toBe("BUTTON");
  await expect(door).toHaveText(DOOR_TEXT);
  await expect(door).toHaveAccessibleName(DOOR_TEXT);

  await copyNoticeCard(page, 1);
  await expect(byKey(cards.nth(1), K.noticeCopied)).toBeVisible();
  await page.waitForTimeout(3500);
  await expect(byKey(page, K.noticeCopied)).toHaveCount(0);
  await expect(door).toHaveCount(1);
  expect(await documentTop(firstCard)).toBe(firstCardTop);

  await clickVisible(door);
  const dialog = subscribeDialog(page);
  await expect(byKey(page, K.limitDialog)).toHaveCount(1);
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  const title = byKey(page, K6.title02);
  const desc = byKey(page, K6.desc02);
  await expect(title).toHaveText(HISTORY_TITLE);
  await expect(desc).toHaveText(HISTORY_DESC);
  const titleId = await idOf(title);
  const descId = await idOf(desc);
  expect(titleId).toBeTruthy();
  expect(descId).toBeTruthy();
  await expect(dialog).toHaveAttribute("aria-labelledby", titleId ?? "");
  await expect(dialog).toHaveAttribute("aria-describedby", descId ?? "");
  await expect(byKey(dialog, K.limitPriceMonthly)).toContainText("4,900원");
  await expect(byKey(dialog, K.limitPriceYearly)).toContainText("39,000원");
  await expect(byKey(dialog, K.limitStartMonthly)).toHaveCount(1);
  await expect(byKey(dialog, K.limitStartYearly)).toHaveCount(1);
  await expect(dialog).not.toContainText(LIMIT_HEAD_TEXT);

  await clickVisible(byKey(dialog, K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect(door).toBeFocused();
  await expect(cards).toHaveCount(3);
  for (const [index, amount] of BASE_AMOUNTS.entries()) {
    await expect(cards.nth(index)).toContainText(amount);
  }

  await clickVisible(byKey(page, K.noticeBack));
  await expect(page).toHaveURL(/\/$/);
  await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);
  await expectUnitValues(page, K.unitName, BASE_NAMES);
  await context.close();

  // 복사가 거절되면 입구가 나타나지 않는다
  const denied = await browser.newContext({ permissions: ["clipboard-read"] });
  await denyClipboardWrite(denied);
  const deniedPage = await denied.newPage();
  await deniedPage.goto("/");
  await computeBaseInput(deniedPage);
  await goToNotice(deniedPage);
  await copyNoticeCard(deniedPage, 0);
  await expect(
    byKey(byKey(deniedPage, K.noticeCard).nth(0), K.noticeCopyError),
  ).toBeVisible();
  await deniedPage.waitForTimeout(EVENT_SETTLE_MS);
  await expect(byKey(deniedPage, K6.door02)).toHaveCount(0);
  await denied.close();

  // PDF 인쇄로 안내문을 만들면 입구가 나타나고 인쇄 화면에서는 보이지 않는다
  const printed = await browser.newContext({
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(printed);
  const printPage = await printed.newPage();
  await printPage.goto("/");
  await computeBaseInput(printPage);
  await goToNotice(printPage);
  await clickVisible(byKey(printPage, K.noticePrint));
  await expect
    .poll(async () => (await readPrintRecord(printPage)).calls)
    .toBe(1);
  await expect(byKey(printPage, K6.door02)).toHaveCount(1);
  await printPage.emulateMedia({ media: "print" });
  await expect(byKey(printPage, K6.door02)).toBeHidden();
  await printed.close();
});

test("TC-multi-unit-utility-splitter-i6-002 다음 달 정산 시작 뒤 이력 입구를 키보드로 열고 ESC 로 닫으면 포커스가 입구에 있고 월 구독 시작에서 사전 등록까지 간다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const context = await browser.newContext();
  const first = await context.newPage();
  await first.goto("/");
  await acceptConsent(first);
  await computeBaseInput(first);
  // 「다음 달 정산 시작」 을 누르기 전 입구가 없는지 보려고 새 페이지를 직접 연다
  await waitForSavedSettlement(first);
  await first.close();
  const page = await context.newPage();
  await page.goto("/");
  await expect(byKey(page, K.nextMonth)).toBeVisible();
  const door = byKey(page, K6.door01);
  await expect(door).toHaveCount(0);

  await clickVisible(byKey(page, K.nextMonth));
  await expectUnitValues(page, K.unitPrev, NEXT_PREV);
  await expect(door).toHaveCount(1);
  await expect(door).toHaveText(DOOR_TEXT);
  await clickVisible(byKey(page, K.nextMonth));
  await expect(door).toHaveCount(1);

  await tabUntil(page, K6.door01, 30);
  expect(await activeUxKey(page)).toBe(K6.door01);
  await page.keyboard.press("Enter");
  const dialog = subscribeDialog(page);
  await expect(dialog).toBeVisible();
  await expect(byKey(page, K6.title01)).toHaveText(HISTORY_TITLE);
  await expect(byKey(page, K6.desc01)).toHaveText(HISTORY_DESC);
  await expect(byKey(dialog, K.limitPriceMonthly)).toHaveCount(1);
  await expect(byKey(dialog, K.limitPriceYearly)).toHaveCount(1);
  await expect(byKey(dialog, K.limitStartMonthly)).toHaveCount(1);
  await expect(byKey(dialog, K.limitStartYearly)).toHaveCount(1);

  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press("Tab");
    await expect.poll(() => focusInsideDialog(page)).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect(door).toBeFocused();
  await expectUnitValues(page, K.unitPrev, NEXT_PREV);
  await expectUnitValues(page, K.unitCurr, ["", "", ""]);
  await expect(byKey(page, K.billMonth)).toHaveValue("2026-12");

  await page.keyboard.press("Space");
  await expect(dialog).toBeVisible();
  await clickVisible(byKey(dialog, K.limitStartMonthly));
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
  await expect(selectedPlanRow(page, K.planMonthly)).toHaveCount(1);
  await expect(byKey(page, K.planSelected)).toHaveCount(1);
  await expect(byKey(page, K.comingSoon)).toBeVisible();
  await fillVisible(byKey(page, K.preregEmail), "history-door@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toHaveText(PREREG_DONE_TEXT);
  await context.close();
});
