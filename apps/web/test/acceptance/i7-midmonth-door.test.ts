// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { MINUTE_MS, NEXT_MONTH_STARTED_KEY, attempt } from "./support/i5-base";

type AnalyticsModule = typeof import("../../lib/analytics");

// 구현 상수에 기대지 않으려고 ADR-0007 6절 원문의 글자를 그대로 둔다
const MIDMONTH_CLICK_SESSION_KEY = "muus.midmonth_door_click.v1";

const VIEW = ["event", "midmonth_door_view", {}];

// 동의 값을 모듈이 기억하더라도 장면마다 처음 상태에서 시작하게 새로 불러온다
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

// 저장소와 dataLayer 를 비우고 모듈을 새로 불러온 뒤 동의 값을 정한다. 단언하지 않는다
async function startScene(
  consent: "granted" | "denied" | null,
): Promise<AnalyticsModule> {
  localStorage.clear();
  sessionStorage.clear();
  const target = window as unknown as { dataLayer?: unknown[] };
  if (Array.isArray(target.dataLayer)) target.dataLayer.length = 0;
  const analytics = await freshAnalytics();
  if (consent) analytics.setConsent(consent);
  return analytics;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

test("TC-multi-unit-utility-splitter-i7-007 노출 추적 객체는 보임과 같은 탭 동의가 처음 함께 성립할 때 한 번만 보내고 클릭 함수는 동의 granted 일 때만 보내며 세션 표지는 30분 안에만 true 다", async () => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST000000");
  const t0 = new Date("2026-12-05T09:00:00.000Z");
  const marker = () => sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY);

  // (가) 동의를 정하지 않은 채 보이면 보내지 않고 같은 탭에서 동의하는 순간 한 번 보낸다
  const first = await startScene(null);
  const tracker = first.createMidmonthViewTracker();
  attempt(() => tracker.markVisible());
  expect(dataLayerEvents()).toEqual([]);
  expect(tracker.sent).toBe(false);
  first.setConsent("granted");
  attempt(() => tracker.onConsentGranted());
  expect(dataLayerEvents("midmonth_door_view")).toEqual([VIEW]);
  expect(tracker.sent).toBe(true);
  attempt(() => tracker.markVisible());
  attempt(() => tracker.onConsentGranted());
  expect(dataLayerEvents("midmonth_door_view")).toEqual([VIEW]);

  // (나) 동의가 먼저면 보이기 전에는 보내지 않고 처음 보인 순간 한 번 보낸다
  const second = await startScene("granted");
  const afterConsent = second.createMidmonthViewTracker();
  attempt(() => afterConsent.onConsentGranted());
  expect(dataLayerEvents()).toEqual([]);
  attempt(() => afterConsent.markVisible());
  expect(dataLayerEvents("midmonth_door_view")).toEqual([VIEW]);
  attempt(() => afterConsent.markVisible());
  expect(dataLayerEvents("midmonth_door_view")).toEqual([VIEW]);

  // (다) 동의를 거절했으면 두 번 보여도 보내지 않고 쌓지도 않는다
  const third = await startScene("denied");
  const denied = third.createMidmonthViewTracker();
  attempt(() => denied.markVisible());
  attempt(() => denied.markVisible());
  expect(dataLayerEvents()).toEqual([]);
  expect(denied.sent).toBe(false);

  // (라) 방문마다 객체가 하나라 객체 둘이면 노출도 둘이다
  const fourth = await startScene("granted");
  const visitA = fourth.createMidmonthViewTracker();
  const visitB = fourth.createMidmonthViewTracker();
  attempt(() => visitA.markVisible());
  attempt(() => visitB.markVisible());
  expect(dataLayerEvents("midmonth_door_view")).toEqual([VIEW, VIEW]);

  // (마) 동의를 정하지 않았거나 거절했으면 클릭 이벤트도 세션 표지도 남지 않는다
  for (const consent of [null, "denied"] as const) {
    const closed = await startScene(consent);
    attempt(() => closed.trackMidmonthDoorClick(t0));
    expect(dataLayerEvents()).toEqual([]);
    expect(marker()).toBeNull();
    expect(attempt(() => closed.hasRecentMidmonthDoorClick(t0))).toBe(false);
  }

  // (마) granted 에서는 클릭과 pricing_view 를 한 번씩 보내고 세션 표지를 남긴다
  const fifth = await startScene("granted");
  attempt(() => fifth.trackMidmonthDoorClick(t0));
  expect(dataLayerEvents("midmonth_door_click")).toEqual([
    ["event", "midmonth_door_click", {}],
  ]);
  expect(dataLayerEvents("pricing_view")).toEqual([
    ["event", "pricing_view", { source: "midmonth" }],
  ]);
  expect(dataLayerEvents("unit_limit_hit")).toEqual([]);
  expect(dataLayerEvents("next_month_pricing_view")).toEqual([]);
  expect(marker()).toBe(t0.toISOString());

  // 5차 표지가 있으면 next_month_pricing_view{source:'midmonth'} 가 하나 더해진다
  localStorage.setItem(NEXT_MONTH_STARTED_KEY, "2026-12-01T09:00:00.000Z");
  attempt(() => fifth.trackMidmonthDoorClick(t0));
  expect(dataLayerEvents("next_month_pricing_view")).toEqual([
    ["event", "next_month_pricing_view", { source: "midmonth" }],
  ]);

  // (바) 세션 표지는 누른 뒤 30분 안에서만 true 이고 읽어도 지워지지 않는다
  const sixth = await startScene("granted");
  sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, t0.toISOString());
  expect(
    attempt(() =>
      sixth.hasRecentMidmonthDoorClick(new Date(t0.getTime() + 29 * MINUTE_MS)),
    ),
  ).toBe(true);
  expect(
    attempt(() =>
      sixth.hasRecentMidmonthDoorClick(new Date(t0.getTime() + 31 * MINUTE_MS)),
    ),
  ).toBe(false);
  expect(marker()).toBe(t0.toISOString());

  sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, "not a date");
  expect(attempt(() => sixth.hasRecentMidmonthDoorClick(t0))).toBe(false);

  expect(sixth.MIDMONTH_CLICK_SESSION_KEY).toBe(MIDMONTH_CLICK_SESSION_KEY);
  expect(sixth.MIDMONTH_CLICK_SESSION_TTL_MS).toBe(1800000);
});
