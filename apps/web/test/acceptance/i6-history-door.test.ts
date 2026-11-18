// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MINUTE_MS, NEXT_MONTH_STARTED_KEY, attempt } from "./support/i5-base";

type AnalyticsModule = typeof import("../../lib/analytics");

// 구현 상수에 기대지 않으려고 ADR-0006 6절 원문의 글자를 그대로 둔다
const HISTORY_CLICK_SESSION_KEY = "muus.history_door_click.v1";

// 동의 값을 모듈이 기억하더라도 시험마다 처음 상태에서 시작하게 새로 불러온다
async function freshAnalytics(): Promise<AnalyticsModule> {
  vi.resetModules();
  return import("../../lib/analytics");
}

// dataLayer 의 ['event', name, params] 항목. name 을 주지 않으면 이름과 상관없이 모은다
function dataLayerEvents(name?: string): unknown[][] {
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  return (layer ?? [])
    .map((item) =>
      typeof item === "object" && item !== null && "length" in item
        ? Array.from(item as ArrayLike<unknown>)
        : item,
    )
    .filter(
      (entry): entry is unknown[] =>
        Array.isArray(entry) &&
        entry[0] === "event" &&
        (name === undefined || entry[1] === name),
    );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  const target = window as unknown as { dataLayer?: unknown[] };
  if (Array.isArray(target.dataLayer)) target.dataLayer.length = 0;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("TC-multi-unit-utility-splitter-i6-005 trackHistoryDoorView·trackHistoryDoorClick 은 동의 granted 일 때만 보내고 hasRecentHistoryDoorClick 은 클릭 뒤 30분 안에만 true 다", async () => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST000000");
  const analytics = await freshAnalytics();
  const t = new Date("2026-12-05T09:00:00.000Z");
  const marker = () => sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY);

  // 동의를 정하지 않았을 때와 거절했을 때는 이벤트도 세션 표지도 남지 않는다
  for (const consent of [null, "denied"] as const) {
    if (consent) analytics.setConsent(consent);
    attempt(() => analytics.trackHistoryDoorView("after_notice"));
    attempt(() => analytics.trackHistoryDoorClick("after_notice", t));
    expect(dataLayerEvents()).toEqual([]);
    expect(marker()).toBeNull();
    expect(attempt(() => analytics.hasRecentHistoryDoorClick(t))).toBe(false);
  }

  analytics.setConsent("granted");
  attempt(() => analytics.trackHistoryDoorView("next_month"));
  expect(dataLayerEvents("history_door_view")).toEqual([
    ["event", "history_door_view", { placement: "next_month" }],
  ]);

  // 5차 표지가 없을 때의 클릭
  attempt(() => analytics.trackHistoryDoorClick("next_month", t));
  expect(dataLayerEvents("history_door_click")).toEqual([
    ["event", "history_door_click", { placement: "next_month" }],
  ]);
  expect(dataLayerEvents("pricing_view")).toEqual([
    ["event", "pricing_view", { source: "history" }],
  ]);
  expect(dataLayerEvents("unit_limit_hit")).toEqual([]);
  expect(dataLayerEvents("next_month_pricing_view")).toEqual([]);
  expect(marker()).toBe(t.toISOString());

  // 5차 표지가 있으면 next_month_pricing_view{source:'history'} 가 하나 더해진다
  localStorage.setItem(NEXT_MONTH_STARTED_KEY, "2026-12-01T09:00:00.000Z");
  attempt(() => analytics.trackHistoryDoorClick("next_month", t));
  expect(dataLayerEvents("next_month_pricing_view")).toEqual([
    ["event", "next_month_pricing_view", { source: "history" }],
  ]);

  expect(
    attempt(() =>
      analytics.hasRecentHistoryDoorClick(
        new Date(t.getTime() + 29 * MINUTE_MS),
      ),
    ),
  ).toBe(true);
  expect(
    attempt(() =>
      analytics.hasRecentHistoryDoorClick(
        new Date(t.getTime() + 31 * MINUTE_MS),
      ),
    ),
  ).toBe(false);
  expect(marker()).toBe(t.toISOString());

  sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, "not a date");
  expect(attempt(() => analytics.hasRecentHistoryDoorClick(t))).toBe(false);

  expect(analytics.HISTORY_CLICK_SESSION_KEY).toBe(HISTORY_CLICK_SESSION_KEY);
  expect(analytics.HISTORY_CLICK_SESSION_TTL_MS).toBe(1800000);
});
