import { expect, test } from "@playwright/test";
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
  eventParams,
  fillVisible,
  newTrackedContext,
  openLimitDialog,
  selectedPlanRow,
  trackAnalytics,
  type AnalyticsTracker,
} from "../support/app";

// 에뮬레이터 문서를 시험끼리 나눠 쓰지 않게 한 워커에서 차례로 돌린다.
// mode "serial" 은 앞 시험이 지면 뒤 시험을 건너뛰어 TC 마다 판정이 나오지 않으므로
// 건너뛰지 않는 "default" 로 두고 순서는 설정의 workers 1·fullyParallel false 가 지킨다.
test.describe.configure({ mode: "default" });

const INVALID_EMAIL_MESSAGE =
  "이메일 형식이 맞지 않습니다. name@example.com 처럼 @ 뒤에 도메인까지 적어 주세요.";
const SAVE_ERROR_MESSAGE =
  "저장하지 못했습니다. 연결을 확인하고 다시 등록해 주세요.";
const DONE_MESSAGE = "등록했습니다. 출시되면 이 이메일로 알려 드립니다.";

let tracker: AnalyticsTracker;

test.beforeEach(async ({ context }) => {
  // 에뮬레이터 밖에서는 비우지 않는다. 준비가 예외로 지면 시험이 판정 없이 끝난다
  if (emulatorEnabled()) await clearEmulatorDocuments();
  tracker = await trackAnalytics(context);
});

// 에뮬레이터가 없거나 읽지 못하면 사유 문자열이 와서 문서 수·내용 기대가 진다
async function registered() {
  const documents = await readEmulatorDocuments("preregistrations");
  if (typeof documents === "string") return documents;
  return documents.map(({ fields }) => ({
    email: fields.email?.stringValue,
    plan:
      fields.plan && "nullValue" in fields.plan
        ? null
        : fields.plan?.stringValue,
  }));
}

test("TC-multi-unit-utility-splitter-i2-006 월 구독 시작에서 가격 화면으로 가 고른 요금제를 보이고 형식 검사 뒤 사전 등록을 저장한다", async ({
  page,
}) => {
  await page.goto("/");
  const dialog = await openLimitDialog(page);
  await clickVisible(byKey(dialog, K.limitStartMonthly));
  await expect(page).toHaveURL(/\/pricing\?plan=monthly$/);

  await expect(byKey(page, K.planSelected)).toHaveCount(1);
  await expect(byKey(page, K.planSelected)).toHaveText("고른 요금제");
  const row = selectedPlanRow(page, K.planMonthly);
  await expect(row).toHaveCount(1);
  await expect(byKey(row, K.planMonthly)).toHaveText("월 4,900원");
  await expect(byKey(row, K.planSelected)).toHaveCount(1);
  await expect(byKey(page, K.comingSoon)).toHaveText(
    "구독은 출시 예정입니다. 지금은 결제하지 않습니다.",
  );
  const email = byKey(page, K.preregEmail);
  await expect(email).toBeVisible();

  await fillVisible(email, "abc@");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregError)).toHaveText(INVALID_EMAIL_MESSAGE);
  await expect(email).toBeFocused();
  await expect(byKey(page, K.preregDone)).toHaveCount(0);
  expect(await registered()).toEqual([]);

  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toHaveText(DONE_MESSAGE);
  await expect
    .poll(registered)
    .toEqual([{ email: "owner@example.com", plan: "monthly" }]);

  for (const path of ["/pricing", "/pricing?plan=free"]) {
    await page.goto(path);
    await expect(byKey(page, K.comingSoon)).toBeVisible();
    await expect(byKey(page, K.planSelected)).toHaveCount(0);
  }
});

test("TC-multi-unit-utility-splitter-i2-008 연결이 끊긴 채 제출하면 저장 실패 문구와 적은 이메일이 남고 연결을 되살려 다시 내면 등록된다", async ({
  page,
  context,
}) => {
  await page.goto("/pricing?plan=monthly");
  const email = byKey(page, K.preregEmail);
  await expect(email).toBeVisible();
  await context.setOffline(true);

  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  const saveError = byKey(page, K.preregSaveError);
  await expect(saveError).toHaveText(SAVE_ERROR_MESSAGE);
  await expect(saveError).toHaveAttribute("role", "alert");
  await expect(email).toHaveValue("owner@example.com");
  await expect(byKey(page, K.preregDone)).toHaveCount(0);
  expect(await registered()).toEqual([]);

  await context.setOffline(false);
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregDone)).toHaveText(DONE_MESSAGE);
  await expect(byKey(page, K.preregSaveError)).toHaveCount(0);
  await expect
    .poll(registered)
    .toEqual([{ email: "owner@example.com", plan: "monthly" }]);
});

test("TC-multi-unit-utility-splitter-i2-014 한도 창이 열리고 구독 시작을 누르면 unit_limit_hit·pricing_view·subscribe_intent_click 이 난다", async ({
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
  // 늦게 나는 중복을 잡으려고 잠시 기다린 뒤 다시 센다
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(tracker, "unit_limit_hit")).toHaveLength(1);
  expect(eventParams(tracker, "pricing_view")).toHaveLength(1);

  await clickVisible(byKey(dialog, K.limitStartYearly));
  await expect(page).toHaveURL(/\/pricing\?plan=yearly$/);
  await expect
    .poll(() => eventParams(tracker, "subscribe_intent_click"))
    .toEqual([{ plan: "yearly" }]);
  await expect
    .poll(() => eventParams(tracker, "pricing_view"))
    .toEqual([{ source: "dialog" }, { source: "page" }]);

  const row = selectedPlanRow(page, K.planYearly);
  await expect(row).toHaveCount(1);
  await expect(byKey(row, K.planYearly)).toHaveText("연 39,000원");
  await expect(byKey(row, K.planSelected)).toHaveCount(1);
});

test("TC-multi-unit-utility-splitter-i2-015 가격 화면 진입과 사전 등록 성공에 pricing_view·preregister_submit 이 나고 실패에는 나지 않는다", async ({
  page,
  context,
  browser,
}) => {
  // 동의 띠는 / 에만 있으므로 / 에서 동의한 뒤 가격 화면으로 간다
  await page.goto("/");
  await acceptConsent(page);
  await page.goto("/pricing");
  await expect
    .poll(() => eventParams(tracker, "pricing_view", page))
    .toEqual([{ source: "page" }]);

  const email = byKey(page, K.preregEmail);
  await fillVisible(email, "abc@");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregError)).toHaveText(INVALID_EMAIL_MESSAGE);

  await context.setOffline(true);
  await fillVisible(email, "owner@example.com");
  await clickVisible(byKey(page, K.preregSubmit));
  await expect(byKey(page, K.preregSaveError)).toBeVisible();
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

  const fresh = await newTrackedContext(browser);
  await fresh.page.goto("/");
  await acceptConsent(fresh.page);
  await fresh.page.goto("/pricing?plan=monthly");
  await fillVisible(byKey(fresh.page, K.preregEmail), "owner2@example.com");
  await clickVisible(byKey(fresh.page, K.preregSubmit));
  await expect(byKey(fresh.page, K.preregDone)).toBeVisible();
  await expect
    .poll(() => eventParams(fresh.tracker, "preregister_submit"))
    .toEqual([{ plan: "monthly" }]);
  await fresh.context.close();
});
