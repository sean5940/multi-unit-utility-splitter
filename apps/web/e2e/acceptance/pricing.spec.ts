import { expect, test, type Page } from "@playwright/test";
import {
  clearEmulatorDocuments,
  emulatorEnabled,
  readEmulatorDocuments,
} from "../support/emulator";
import {
  EVENT_SETTLE_MS,
  K,
  acceptConsent,
  byKey,
  clickVisible,
  ensureUnitRows,
  eventParams,
  fillVisible,
  trackAnalytics,
  type AnalyticsTracker,
} from "../support/app";

// 에뮬레이터 문서를 시험끼리 나눠 쓰지 않게 한 워커에서 차례로 돌린다.
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로
// 건너뛰지 않는 "default" 로 두고 순서는 설정의 workers 1·fullyParallel false 가 지킨다.
test.describe.configure({ mode: "default" });

const INVALID_EMAIL_MESSAGE =
  "이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  // 에뮬레이터 밖에서는 비우지 않는다. 준비가 예외로 지면 시험이 판정 없이 끝난다
  if (emulatorEnabled()) await clearEmulatorDocuments();
  tracker = await trackAnalytics(context);
});

// 호실 4개에서 「호실 추가」 를 한 번 더 눌러 한도 창을 연다
async function openLimitDialog(page: Page) {
  await ensureUnitRows(page, 4);
  await clickVisible(byKey(page, K.unitAdd));
  const dialog = byKey(page, K.limitDialog);
  await expect(dialog).toBeVisible();
  return dialog;
}

// 에뮬레이터가 없거나 읽지 못하면 사유 문자열이 와서 문서 수·내용 기대가 진다
async function preregistrationDocuments() {
  const documents = await readEmulatorDocuments("preregistrations");
  if (typeof documents === "string") return documents;
  return documents.map((document) => ({
    email: document.fields.email?.stringValue,
    plan: document.fields.plan?.stringValue,
  }));
}

test("TC-multi-unit-utility-splitter-012 구독 시작에서 가격 화면으로 가 사전 등록을 마친다", async ({
  page,
}) => {
  await page.goto("/");
  const dialog = await openLimitDialog(page);
  await clickVisible(byKey(dialog, K.limitStartMonthly));

  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);
  await expect(byKey(page, K.comingSoon)).toHaveText(
    "구독은 출시 예정입니다. 지금은 결제하지 않습니다.",
  );
  const email = byKey(page, K.preregEmail);
  await expect(email).toBeVisible();

  await fillVisible(email, "owner@example");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregError)).toHaveText(INVALID_EMAIL_MESSAGE);
  await expect(email).toBeFocused();
  expect(await preregistrationDocuments()).toEqual([]);

  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toHaveText(
    "등록했습니다. 출시되면 이 이메일로 알려 드립니다.",
  );
  await expect
    .poll(preregistrationDocuments)
    .toEqual([{ email: "owner@example.com", plan: "monthly" }]);
});

test("TC-multi-unit-utility-splitter-019 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다", async ({
  page,
}) => {
  await page.goto("/");
  await acceptConsent(page);
  const dialog = await openLimitDialog(page);

  await expect
    .poll(() => eventParams(tracker, "unit_limit_hit").length)
    .toBe(1);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([{ source: "dialog" }]);

  await clickVisible(byKey(dialog, K.limitStartYearly));
  await expect(page).toHaveURL(/\/pricing\?plan=yearly$/);
  await expect
    .poll(() => eventParams(tracker, "subscribe_intent_click"))
    .toEqual([{ plan: "yearly" }]);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([{ source: "dialog" }, { source: "page" }]);
});

test("TC-multi-unit-utility-splitter-020 가격 화면 직접 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다", async ({
  page,
  context,
}) => {
  // 동의 띠는 / 에만 있으므로 / 에서 동의한 뒤 가격 화면으로 간다
  await page.goto("/");
  await acceptConsent(page);
  await page.goto("/pricing");
  await expect
    .poll(() => eventParams(tracker, "pricing_view", page))
    .toEqual([{ source: "page" }]);

  const email = byKey(page, K.preregEmail);
  await fillVisible(email, "owner@example");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregError)).toHaveText(INVALID_EMAIL_MESSAGE);

  await context.setOffline(true);
  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregOffline)).toHaveText(
    "연결이 없어 신청을 보내지 못했습니다. 적은 이메일은 그대로 있으니 연결된 뒤 다시 눌러 주세요.",
  );
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "preregister_submit")).toHaveLength(0);

  await context.setOffline(false);
  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toBeVisible();
  await expect
    .poll(() => eventParams(tracker, "preregister_submit"))
    .toEqual([{ plan: "none" }]);
  expect(
    JSON.stringify(tracker.entries.map((item) => item.entry)),
  ).not.toContain("owner@example");
});
