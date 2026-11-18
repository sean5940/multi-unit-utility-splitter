import { expect, test, type Locator, type Page } from "@playwright/test";
import { BASE_INPUT } from "../../test/acceptance/support/i2-base";
import {
  K,
  K6,
  K7,
  activeUxKey,
  byKey,
  clickVisible,
  closeAndOpenNextMonth,
  computeBaseInput,
  fillVisible,
  scrollToMidmonthDoor,
  selectedPlanRow,
  subscribeDialog,
  tabUntil,
} from "../support/app";

// 에뮬레이터 문서를 쓰는 사전 등록 장면이 있어 한 워커에서 차례로 돌린다(설정 workers 1).
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로 "default" 로 둔다
test.describe.configure({ mode: "default" });

// 화면 명세 UX-i7-01 3절 문구
const DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정";
const MIDMONTH_TITLE = "달 중간 입주·퇴실 날짜 반영은 구독 기능입니다";
const MIDMONTH_DESC =
  "달 중간에 들어오거나 나간 호실의 몫을 거주 일수로 나눠 이 정산표에 반영합니다. 구독은 출시 예정이고, 지금은 결제하지 않습니다.";
// 2차 사전 등록 완료 문장(UX-i2-03 3절)
const PREREG_DONE_TEXT = "등록했습니다. 출시되면 이 이메일로 알려 드립니다.";
// 2차 한도 창 머리 문구(UX-i2-01 3절). 달 중간 창에는 없어야 한다
const LIMIT_HEAD_TEXT = "5번째 호실부터는 구독으로 계산합니다";

const BASE_AMOUNTS = ["20,000원", "30,000원", "40,000원"];
const BASE_NAMES = BASE_INPUT.units.map((unit) => unit.name);
// 「다음 달 정산 시작」 뒤 지난달 눈금(기준 입력의 이번 달 눈금)
const NEXT_PREV = ["1100", "1150", "1200"];

// aria 속성이 가리키는 노드의 실제 id
async function idOf(locator: Locator): Promise<string | null> {
  return locator.getAttribute("id");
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

// lower 의 위쪽이 upper 의 아래쪽보다 큰지(lower 가 upper 아래에 있는지)를 같은 시점 좌표로 본다
async function expectBelow(lower: Locator, upper: Locator): Promise<void> {
  const [lowerBox, upperBox] = await Promise.all([
    lower.boundingBox(),
    upper.boundingBox(),
  ]);
  const lowerTop = lowerBox?.y ?? Number.NEGATIVE_INFINITY;
  const upperBottom = upperBox
    ? upperBox.y + upperBox.height
    : Number.POSITIVE_INFINITY;
  expect(lowerTop).toBeGreaterThan(upperBottom);
}

// 달 중간 머리 문구의 구독 안내 창이 떠 있는지 본다
async function expectMidmonthDialog(page: Page): Promise<void> {
  const dialog = subscribeDialog(page);
  await expect(byKey(page, K.limitDialog)).toHaveCount(1);
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  const title = byKey(page, K7.title);
  const desc = byKey(page, K7.desc);
  await expect(title).toHaveText(MIDMONTH_TITLE);
  await expect(desc).toHaveText(MIDMONTH_DESC);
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
  await expect(dialog.locator('input[type="date"]')).toHaveCount(0);
}

test("TC-multi-unit-utility-splitter-i7-001 호실 목록 아래 입구가 늘 보이고 누르면 달 중간 머리 문구의 구독 안내 창이 뜨며 닫아도 호실·금액이 그대로다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("공과금 정산").first()).toBeVisible();

  const door = byKey(page, K7.door);
  await expect(door).toHaveCount(1);
  expect(await door.evaluate((element) => element.tagName)).toBe("BUTTON");
  await scrollToMidmonthDoor(page);
  await expect(door).toBeVisible();
  await expect(door).toHaveText(DOOR_TEXT);
  await expect(door).toHaveAccessibleName(DOOR_TEXT);
  await expect(byKey(page, K.unitAdd)).toBeVisible();
  await expectBelow(door, byKey(page, K.unitAdd));

  await clickVisible(door);
  await expectMidmonthDialog(page);

  await clickVisible(byKey(subscribeDialog(page), K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect(byKey(page, K7.title)).toHaveCount(0);
  await expect.poll(() => activeUxKey(page)).toBe(K7.door);

  await computeBaseInput(page);
  const rows = byKey(page, K.unitRow);
  await expect(rows).toHaveCount(3);
  await expectUnitValues(page, K.unitName, BASE_NAMES);
  await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);

  await expect(door).toHaveCount(1);
  await scrollToMidmonthDoor(page);
  await expect(door).toBeVisible();
  await expect(byKey(page, K.resultAmount).last()).toBeVisible();
  await expectBelow(door, byKey(page, K.resultAmount).last());

  await clickVisible(door);
  await expectMidmonthDialog(page);
  await clickVisible(byKey(subscribeDialog(page), K.limitClose));
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect(rows).toHaveCount(3);
  await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);
  await context.close();
});

test("TC-multi-unit-utility-splitter-i7-002 다음 달 정산 시작 뒤에도 입구가 있고 키보드로 열어 ESC 로 닫으면 포커스가 입구에 있으며 월 구독 시작에서 사전 등록까지 간다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const context = await browser.newContext();
  const first = await context.newPage();
  await first.goto("/");
  await computeBaseInput(first);
  const page = await closeAndOpenNextMonth(context, first);
  await expectUnitValues(page, K.unitPrev, NEXT_PREV);

  const door = byKey(page, K7.door);
  await expect(door).toHaveCount(1);
  await scrollToMidmonthDoor(page);
  await expect(door).toBeVisible();
  await expect(door).toHaveText(DOOR_TEXT);
  const historyDoor = byKey(page, K6.door01);
  await expect(historyDoor).toHaveCount(1);
  const sameNode = await door.evaluate(
    (element, other) => element === other,
    await historyDoor.elementHandle(),
  );
  expect(sameNode).toBe(false);

  await tabUntil(page, K7.door, 30);
  expect(await activeUxKey(page)).toBe(K7.door);
  await page.keyboard.press("Enter");
  await expectMidmonthDialog(page);

  await page.keyboard.press("Escape");
  await expect(byKey(page, K.limitDialog)).toHaveCount(0);
  await expect.poll(() => activeUxKey(page)).toBe(K7.door);
  await expectUnitValues(page, K.unitPrev, NEXT_PREV);

  await page.keyboard.press("Space");
  const dialog = subscribeDialog(page);
  await expect(dialog).toBeVisible();
  await clickVisible(byKey(dialog, K.limitStartMonthly));
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
  await expect(selectedPlanRow(page, K.planMonthly)).toHaveCount(1);
  await expect(byKey(page, K.planSelected)).toHaveCount(1);
  await expect(byKey(page, K.comingSoon)).toBeVisible();
  await fillVisible(byKey(page, K.preregEmail), "midmonth-door@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toHaveText(PREREG_DONE_TEXT);
  await context.close();
});
