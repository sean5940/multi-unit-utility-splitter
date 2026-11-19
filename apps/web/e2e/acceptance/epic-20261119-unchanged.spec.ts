import { expect, test, type Page } from "@playwright/test";
import { BASE_EXPECTED } from "../../test/acceptance/support/i2-base";
import {
  EVENT_SETTLE_MS,
  K,
  K7,
  VIEWPORT_PHONE,
  VIEWPORT_WIDE,
  acceptConsent,
  byKey,
  clickVisible,
  computeBaseInput,
  copyNoticeCard,
  eventNames,
  goToNotice,
  newTrackedContext,
  openRejected,
  scrollToMidmonthDoor,
  subscribeDialog,
} from "../support/app";

// 이번 에픽이 바꾸지 않는 기능과 이벤트를 앞 증분 Key·문구·이벤트 이름으로만 본다.
// 이번 에픽 Key·색·폭·고정 여부는 단언하지도 기다리지도 않는다.
// 앞 시험과 같이 한 워커에서 차례로 돌리고, 앞 시험이 져도 뒤 시험이 건너뛰어지지 않게 "default" 로 둔다
test.describe.configure({ mode: "default" });

const VIEWPORTS = [VIEWPORT_PHONE, VIEWPORT_WIDE];

// 화면 명세 UX-i7-01 3절 문구
const DOOR_TEXT = "달 중간 입주·퇴실 날짜 반영 구독·출시 예정";
const BASE_AMOUNTS = BASE_EXPECTED.units.map((unit) => unit.amount);

// 1~7차 analytics-spec 의 event-name 집합(테스트 계획 TC-008 원문 순서)
const ALLOWED_EVENTS: readonly string[] = [
  "calc_start",
  "notice_generate",
  "unit_limit_hit",
  "subscribe_intent_click",
  "pricing_view",
  "preregister_submit",
  "cycle_return",
  "moveout_view",
  "moveout_calc_complete",
  "moveout_notice_copy",
  "moveout_to_main_click",
  "moveout_main_calc_start",
  "moveout_organic_view",
  "moveout_pricing_view",
  "moveout_preregister_submit",
  "moveout_calc_two_month",
  "moveout_two_month_notice_copy",
  "moveout_calc_pricing_view",
  "next_month_start",
  "next_month_notice_generate",
  "next_month_pricing_view",
  "history_door_view",
  "history_door_click",
  "history_preregister_submit",
  "midmonth_door_view",
  "midmonth_door_click",
  "midmonth_preregister_submit",
];

// 입구가 마지막 호실 줄보다 문서에서 뒤에 있는지 본다
async function doorFollowsLastRow(page: Page): Promise<boolean> {
  return page.evaluate(
    ([rowKey, doorKey]) => {
      const rows = document.querySelectorAll(`[data-ux-key="${rowKey}"]`);
      const door = document.querySelector(`[data-ux-key="${doorKey}"]`);
      const last = rows.item(rows.length - 1);
      if (!last || !door) return false;
      return (
        (last.compareDocumentPosition(door) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
      );
    },
    [K.unitRow, K7.door],
  );
}

test("TC-epic-20261119-007 폭 375 와 1280 에서 호실 금액·달 중간 입구·구독 안내 창·안내문이 앞 증분과 같다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  for (const viewport of VIEWPORTS) {
    const { context, page } = await openRejected(browser, { viewport });
    await computeBaseInput(page);

    await expect(byKey(page, K.unitRow)).toHaveCount(3);
    await expect(byKey(page, K.resultAmount)).toHaveText(BASE_AMOUNTS);

    const door = byKey(page, K7.door);
    await expect(door).toHaveCount(1);
    expect(await doorFollowsLastRow(page)).toBe(true);
    await scrollToMidmonthDoor(page);
    await expect(door).toBeVisible();
    await expect(door).toHaveText(DOOR_TEXT);

    await clickVisible(door);
    const dialog = subscribeDialog(page);
    await expect(dialog).toBeVisible();
    await expect(byKey(dialog, K.limitPriceMonthly)).toContainText("4,900원");
    await expect(byKey(dialog, K.limitPriceYearly)).toContainText("39,000원");
    await expect(byKey(dialog, K.limitStartMonthly)).toHaveCount(1);
    await expect(byKey(dialog, K.limitStartMonthly)).toBeVisible();
    await expect(byKey(dialog, K.limitStartYearly)).toHaveCount(1);
    await expect(byKey(dialog, K.limitStartYearly)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(byKey(page, K.limitDialog)).toHaveCount(0);

    await expect(byKey(page, K.noticeOpen)).toHaveText("안내문 만들기");
    await goToNotice(page);
    await expect(byKey(page, K.noticeCard)).toHaveCount(3);
    await expect(byKey(page, K.noticeCard)).toContainText(BASE_AMOUNTS);
    await context.close();
  }
});

test("TC-epic-20261119-008 동의해 둔 브라우저에서 폭 375 와 1280 모두 calc_start·notice_generate·pricing_view 가 방문마다 한 번씩 나고 이름이 모두 앞 증분 이벤트 집합 안이다", async ({
  browser,
}) => {
  test.setTimeout(150_000);

  for (const viewport of VIEWPORTS) {
    const { context, page, tracker } = await newTrackedContext(browser, {
      viewport,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const countOf = (name: string) =>
      eventNames(tracker).filter((item) => item === name).length;

    // 동의해 둔 브라우저: 동의를 누른 뒤 / 를 다시 연다
    await page.goto("/");
    await acceptConsent(page);
    await page.goto("/");

    await computeBaseInput(page);
    await goToNotice(page);
    await copyNoticeCard(page, 0);
    await expect(
      byKey(byKey(page, K.noticeCard).first(), K.noticeCopied),
    ).toBeVisible();
    await page.goto("/pricing");

    await expect.poll(() => countOf("calc_start")).toBe(1);
    await expect.poll(() => countOf("notice_generate")).toBe(1);
    await expect.poll(() => countOf("pricing_view")).toBe(1);
    await page.waitForTimeout(EVENT_SETTLE_MS);
    expect(countOf("calc_start")).toBe(1);
    expect(countOf("notice_generate")).toBe(1);
    expect(countOf("pricing_view")).toBe(1);

    const unknownNames = eventNames(tracker).filter(
      (item) => !ALLOWED_EVENTS.includes(item),
    );
    expect(unknownNames).toEqual([]);
    await context.close();
  }
});
