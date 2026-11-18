import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import {
  FIRST_NOTICE_KEY,
  MINUTE_MS,
  NEXT_MONTH_READINGS,
  NEXT_MONTH_SESSION_KEY,
  NEXT_MONTH_STARTED_KEY,
  isIsoTime,
} from "../../test/acceptance/support/i5-base";
import {
  EVENT_SETTLE_MS,
  K,
  K3,
  acceptConsent,
  byKey,
  clickVisible,
  denyClipboardWrite,
  enterBaseInput,
  eventParams,
  fillVisible,
  newTrackedContext,
  openNextMonth,
  readPrintRecord,
  recordPrint,
  waitForSavedSettlement,
  type AnalyticsTracker,
} from "../support/app";

const CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"];
const SMS = { format: "sms", units: 3 };
const PDF = { format: "pdf", units: 3 };

async function readMarkers(
  page: Page,
): Promise<{ session: string | null; started: string | null }> {
  return page.evaluate(
    ({ sessionKey, startedKey }) => ({
      session: sessionStorage.getItem(sessionKey),
      started: localStorage.getItem(startedKey),
    }),
    { sessionKey: NEXT_MONTH_SESSION_KEY, startedKey: NEXT_MONTH_STARTED_KEY },
  );
}

async function readFirstNotice(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), FIRST_NOTICE_KEY);
}

// / 에서 기준 입력을 계산한다(동의 처리는 부르는 쪽이 먼저 한다)
async function computeBase(page: Page): Promise<void> {
  await enterBaseInput(page);
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
}

// 계산이 저장될 때까지 기다린 뒤 같은 컨텍스트의 새 페이지로 / 를 열어
// 「다음 달 정산 시작」 을 누르고 그 페이지를 돌려준다(ADR-0005 6절 관측 방법)
async function computeAndOpenNextMonth(
  context: BrowserContext,
  page: Page,
): Promise<Page> {
  await computeBase(page);
  await waitForSavedSettlement(page);
  return openNextMonth(context);
}

// 다음 달 정산을 시작한 페이지에 이번 달 눈금·총액을 넣어 /notice 로 간다
async function fillNextMonthAndOpenNotice(page: Page): Promise<void> {
  const rows = byKey(page, K.unitRow);
  for (const [index, value] of NEXT_MONTH_READINGS.entries()) {
    await fillVisible(byKey(rows.nth(index), K.unitCurr), value);
  }
  await fillVisible(byKey(page, K.billTotal), "90000");
  await expect(byKey(page, K.resultAmount)).toHaveCount(3);
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
}

async function openNotice(page: Page): Promise<void> {
  await clickVisible(byKey(page, K.noticeOpen));
  await expect(page).toHaveURL(/\/notice$/);
}

async function copyFirstCard(page: Page): Promise<void> {
  await clickVisible(byKey(byKey(page, K.noticeCard).first(), K.noticeCopy));
}

// 세션 표지를 지금으로부터 minutes 분 전 시각으로 심은 새 동의 컨텍스트에서
// 기준 입력으로 /notice 에 가 첫 카드를 복사한 뒤의 기록을 돌려준다
async function copyWithSessionMarker(
  browser: Browser,
  minutes: number,
): Promise<AnalyticsTracker> {
  const marked = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  const value = new Date(Date.now() - minutes * MINUTE_MS).toISOString();
  await marked.context.addInitScript(
    ({ key, at }) => sessionStorage.setItem(key, at),
    { key: NEXT_MONTH_SESSION_KEY, at: value },
  );
  await marked.page.goto("/");
  await acceptConsent(marked.page);
  await computeBase(marked.page);
  await openNotice(marked.page);
  await copyFirstCard(marked.page);
  await expect
    .poll(() => eventParams(marked.tracker, "notice_generate"))
    .toEqual([SMS]);
  await marked.page.waitForTimeout(EVENT_SETTLE_MS);
  await marked.context.close();
  return marked.tracker;
}

test("TC-multi-unit-utility-splitter-i5-006 동의한 브라우저의 다음 달 정산 시작에 next_month_start 가 개인 값 없이 한 번 나고 거절·동의 전에는 나지 않는다", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  const consented = await newTrackedContext(browser);
  await consented.page.goto("/");
  await acceptConsent(consented.page);
  const started = await computeAndOpenNextMonth(
    consented.context,
    consented.page,
  );
  await expect
    .poll(() => eventParams(consented.tracker, "next_month_start"))
    .toEqual([{ prev_total_hint: "shown" }]);
  const markers = await readMarkers(started);
  expect(isIsoTime(markers.session)).toBe(true);
  expect(isIsoTime(markers.started)).toBe(true);

  await clickVisible(byKey(started, K.nextMonth));
  await expect
    .poll(() => eventParams(consented.tracker, "next_month_start"))
    .toEqual([{ prev_total_hint: "shown" }, { prev_total_hint: "shown" }]);
  await consented.context.close();

  // 거절한 브라우저: 이벤트·표지·태그 요청이 없다
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  const rejectedStarted = await computeAndOpenNextMonth(
    rejected.context,
    rejected.page,
  );
  await rejectedStarted.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(rejected.tracker, "next_month_start")).toHaveLength(0);
  expect(await readMarkers(rejectedStarted)).toEqual({
    session: null,
    started: null,
  });
  expect(rejected.tracker.blockedRequests).toHaveLength(0);
  await rejected.context.close();

  // 동의 전에 누르고 나중에 동의해도 따라잡지 않는다
  const later = await newTrackedContext(browser);
  await later.page.goto("/");
  const laterStarted = await computeAndOpenNextMonth(later.context, later.page);
  await acceptConsent(laterStarted);
  await laterStarted.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(later.tracker, "next_month_start")).toHaveLength(0);
  await later.context.close();
});

test("TC-multi-unit-utility-splitter-i5-008 다음 달 정산 시작 뒤 30분 안의 안내문 생성에는 notice_generate 와 next_month_notice_generate 가 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const started = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(started.context);
  await started.page.goto("/");
  await acceptConsent(started.page);
  const noticePage = await computeAndOpenNextMonth(
    started.context,
    started.page,
  );
  await fillNextMonthAndOpenNotice(noticePage);
  await copyFirstCard(noticePage);
  await expect
    .poll(() => eventParams(started.tracker, "notice_generate"))
    .toEqual([SMS]);
  await expect
    .poll(() => eventParams(started.tracker, "next_month_notice_generate"))
    .toEqual([SMS]);

  await clickVisible(byKey(noticePage, K.noticePrint));
  await expect
    .poll(async () => (await readPrintRecord(noticePage)).calls)
    .toBe(1);
  await expect
    .poll(() => eventParams(started.tracker, "notice_generate"))
    .toEqual([SMS, PDF]);
  await expect
    .poll(() => eventParams(started.tracker, "next_month_notice_generate"))
    .toEqual([SMS, PDF]);
  const [seenAtPrint] = (await readPrintRecord(noticePage)).seenEvents;
  expect(seenAtPrint).toContainEqual(["event", "notice_generate", PDF]);
  expect(seenAtPrint).toContainEqual([
    "event",
    "next_month_notice_generate",
    PDF,
  ]);
  await started.context.close();

  // 다음 달 정산을 시작하지 않은 브라우저의 복사에는 notice_generate 만 난다
  const plain = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await plain.page.goto("/");
  await acceptConsent(plain.page);
  await computeBase(plain.page);
  await openNotice(plain.page);
  await copyFirstCard(plain.page);
  await expect
    .poll(() => eventParams(plain.tracker, "notice_generate"))
    .toEqual([SMS]);
  await plain.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(plain.tracker, "next_month_notice_generate")).toHaveLength(
    0,
  );
  await plain.context.close();

  // 세션 표지가 31분 전이면 나지 않고 29분 전이면 한 번 난다
  const stale = await copyWithSessionMarker(browser, 31);
  expect(eventParams(stale, "next_month_notice_generate")).toHaveLength(0);
  const recent = await copyWithSessionMarker(browser, 29);
  expect(eventParams(recent, "next_month_notice_generate")).toEqual([SMS]);

  // 복사가 거절되면 다음 달 정산을 시작했어도 두 이벤트 모두 없다
  const denied = await newTrackedContext(browser, {
    permissions: ["clipboard-read"],
  });
  await denyClipboardWrite(denied.context);
  await denied.page.goto("/");
  await acceptConsent(denied.page);
  const deniedPage = await computeAndOpenNextMonth(denied.context, denied.page);
  await fillNextMonthAndOpenNotice(deniedPage);
  const deniedCard = byKey(deniedPage, K.noticeCard).first();
  await clickVisible(byKey(deniedCard, K.noticeCopy));
  await expect(byKey(deniedCard, K.noticeCopyError)).toBeVisible();
  await deniedPage.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(denied.tracker, "notice_generate")).toHaveLength(0);
  expect(
    eventParams(denied.tracker, "next_month_notice_generate"),
  ).toHaveLength(0);
  await denied.context.close();
});

test("TC-multi-unit-utility-splitter-i5-009 다음 달 정산 시작 표지가 있는 브라우저의 가격 안내 조회에는 pricing_view 와 next_month_pricing_view 가 함께 난다", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const PAGE = { source: "page" };
  const MOVEOUT = { source: "moveout" };

  const started = await newTrackedContext(browser);
  await started.page.goto("/");
  await acceptConsent(started.page);
  const pricingPage = await computeAndOpenNextMonth(
    started.context,
    started.page,
  );
  await pricingPage.goto("/pricing");
  await expect
    .poll(() => eventParams(started.tracker, "pricing_view", pricingPage))
    .toEqual([PAGE]);
  await expect
    .poll(() =>
      eventParams(started.tracker, "next_month_pricing_view", pricingPage),
    )
    .toEqual([PAGE]);
  await pricingPage.close();

  // 같은 컨텍스트의 새 페이지(탭·세션을 넘는 표지)
  const reopened = await started.context.newPage();
  await reopened.goto("/pricing");
  await expect
    .poll(() => eventParams(started.tracker, "pricing_view", reopened))
    .toEqual([PAGE]);
  await expect
    .poll(() =>
      eventParams(started.tracker, "next_month_pricing_view", reopened),
    )
    .toEqual([PAGE]);

  // 퇴실 페이지의 구독 안내로 연 가격 안내
  const moveout = await started.context.newPage();
  await moveout.goto("/moveout");
  await clickVisible(byKey(moveout, K3.pricingLink));
  await expect(moveout).toHaveURL(/\/pricing\?source=moveout$/);
  await expect
    .poll(() => eventParams(started.tracker, "pricing_view", moveout))
    .toEqual([MOVEOUT]);
  await expect
    .poll(() =>
      eventParams(started.tracker, "next_month_pricing_view", moveout),
    )
    .toEqual([MOVEOUT]);
  await started.context.close();

  // 다음 달 정산을 시작하지 않은 브라우저에는 pricing_view 만 난다
  const plain = await newTrackedContext(browser);
  await plain.page.goto("/");
  await acceptConsent(plain.page);
  await plain.page.goto("/pricing");
  await expect
    .poll(() => eventParams(plain.tracker, "pricing_view"))
    .toEqual([PAGE]);
  await plain.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(plain.tracker, "next_month_pricing_view")).toHaveLength(0);
  await plain.context.close();

  // 거절한 브라우저에는 둘 다 없다
  const rejected = await newTrackedContext(browser);
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await rejected.page.goto("/pricing");
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(eventParams(rejected.tracker, "pricing_view")).toHaveLength(0);
  expect(eventParams(rejected.tracker, "next_month_pricing_view")).toHaveLength(
    0,
  );
  await rejected.context.close();
});

test("TC-multi-unit-utility-splitter-i5-010 동의 전 문자 복사는 첫 안내문 시각을 남기지 않고 동의 뒤 첫 복사만 남기며 그 뒤 인쇄는 값을 바꾸지 않는다", async ({
  browser,
}) => {
  test.setTimeout(120_000);

  const fresh = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(fresh.context);
  const page = fresh.page;
  await page.goto("/");
  await computeBase(page);
  await openNotice(page);
  await copyFirstCard(page);
  await expect(
    byKey(byKey(page, K.noticeCard).first(), K.noticeCopied),
  ).toBeVisible();
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readFirstNotice(page)).toBeNull();

  await clickVisible(byKey(page, K.noticeBack));
  await expect(page).not.toHaveURL(/\/notice$/);
  await acceptConsent(page);
  await openNotice(page);
  const before = Date.now();
  await copyFirstCard(page);
  await expect.poll(() => readFirstNotice(page)).not.toBeNull();
  const after = Date.now();
  const recorded = await readFirstNotice(page);
  expect(isIsoTime(recorded)).toBe(true);
  const recordedAt = Date.parse(recorded ?? "");
  expect(recordedAt).toBeGreaterThanOrEqual(before);
  expect(recordedAt).toBeLessThanOrEqual(after);

  await clickVisible(byKey(page, K.noticePrint));
  await expect.poll(async () => (await readPrintRecord(page)).calls).toBe(1);
  await page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readFirstNotice(page)).toBe(recorded);
  await fresh.context.close();

  // 거절한 브라우저에서는 복사·인쇄 뒤에도 끝까지 없다
  const rejected = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(rejected.context);
  await rejected.page.goto("/");
  await clickVisible(byKey(rejected.page, K.consentReject));
  await computeBase(rejected.page);
  await openNotice(rejected.page);
  await copyFirstCard(rejected.page);
  await expect(
    byKey(byKey(rejected.page, K.noticeCard).first(), K.noticeCopied),
  ).toBeVisible();
  await clickVisible(byKey(rejected.page, K.noticePrint));
  await expect
    .poll(async () => (await readPrintRecord(rejected.page)).calls)
    .toBe(1);
  await rejected.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readFirstNotice(rejected.page)).toBeNull();
  await rejected.context.close();

  // 이미 남은 시각은 동의 뒤 복사·인쇄를 해도 그대로다
  const seededValue = "2026-10-01T00:00:00.000Z";
  const seeded = await newTrackedContext(browser, {
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await recordPrint(seeded.context);
  await seeded.context.addInitScript(
    ({ key, value }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    },
    { key: FIRST_NOTICE_KEY, value: seededValue },
  );
  await seeded.page.goto("/");
  await acceptConsent(seeded.page);
  await computeBase(seeded.page);
  await openNotice(seeded.page);
  await copyFirstCard(seeded.page);
  await expect(
    byKey(byKey(seeded.page, K.noticeCard).first(), K.noticeCopied),
  ).toBeVisible();
  await clickVisible(byKey(seeded.page, K.noticePrint));
  await expect
    .poll(async () => (await readPrintRecord(seeded.page)).calls)
    .toBe(1);
  await seeded.page.waitForTimeout(EVENT_SETTLE_MS);
  expect(await readFirstNotice(seeded.page)).toBe(seededValue);
  await seeded.context.close();
});
