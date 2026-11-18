// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MOVEOUT_CALC_KEY } from "./support/i4-base";
import { MINUTE_MS, NEXT_MONTH_STARTED_KEY, attempt } from "./support/i5-base";

type AnalyticsModule = typeof import("../../lib/analytics");
type PricingViewModule = typeof import("../../components/pricing-view");

// 동의 값을 모듈이 기억하더라도 시험마다 처음 상태에서 시작하게 새로 불러온다.
// 가격 화면 모듈이 같은 analytics 모듈을 보도록 둘을 같은 판에서 불러온다
async function freshModules(): Promise<{
  analytics: AnalyticsModule;
  pricing: PricingViewModule;
}> {
  vi.resetModules();
  const analytics = await import("../../lib/analytics");
  const pricing = await import("../../components/pricing-view");
  return { analytics, pricing };
}

// dataLayer 의 ['event', name, params] 항목을 [name, params] 로 모은다.
// params 없이 보낸 이벤트는 빈 객체로 읽는다(ADR-0003·0004 의 params 없는 이벤트)
function sentEvents(): [unknown, unknown][] {
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  return (layer ?? [])
    .map((item) =>
      typeof item === "object" && item !== null && "length" in item
        ? Array.from(item as ArrayLike<unknown>)
        : item,
    )
    .filter(
      (entry): entry is unknown[] =>
        Array.isArray(entry) && entry[0] === "event",
    )
    .map((entry) => [entry[1], entry[2] ?? {}]);
}

// 한 번 부를 때 더해진 묶음을 순서와 상관없이 견준다(개수와 항목마다의 params)
function expectBundle(
  actual: [unknown, unknown][],
  expected: [string, Record<string, string>][],
): void {
  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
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

test("TC-multi-unit-utility-splitter-i6-008 sendPricingPageView 가 마운트 때와 같은 노출 묶음을 동의 granted 일 때만 보낸다", async () => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST000000");
  const { analytics, pricing } = await freshModules();
  const t = new Date("2026-12-05T09:00:00.000Z");

  // 동의를 정하지 않았을 때와 거절했을 때는 event 항목이 없다
  attempt(() => pricing.sendPricingPageView("page", t));
  expect(sentEvents()).toEqual([]);
  analytics.setConsent("denied");
  attempt(() => pricing.sendPricingPageView("page", t));
  expect(sentEvents()).toEqual([]);

  analytics.setConsent("granted");
  const startAt = sentEvents().length;
  const sentSince = (from: number) => sentEvents().slice(from);

  attempt(() => pricing.sendPricingPageView("page", t));
  expectBundle(sentSince(startAt), [["pricing_view", { source: "page" }]]);

  const moveoutAt = sentEvents().length;
  attempt(() => pricing.sendPricingPageView("moveout", t));
  expectBundle(sentSince(moveoutAt), [
    ["pricing_view", { source: "moveout" }],
    ["moveout_pricing_view", {}],
  ]);

  // 3·4차 퇴실 계산 세션 표지가 10분 전이면 moveout_calc_pricing_view 도 더한다
  sessionStorage.setItem(
    MOVEOUT_CALC_KEY,
    new Date(t.getTime() - 10 * MINUTE_MS).toISOString(),
  );
  const calcAt = sentEvents().length;
  attempt(() => pricing.sendPricingPageView("moveout", t));
  expectBundle(sentSince(calcAt), [
    ["pricing_view", { source: "moveout" }],
    ["moveout_pricing_view", {}],
    ["moveout_calc_pricing_view", {}],
  ]);

  // 5차 다음 달 정산 시작 표지가 있으면 next_month_pricing_view{source} 가 더해진다
  localStorage.setItem(NEXT_MONTH_STARTED_KEY, "2026-12-01T09:00:00.000Z");
  const nextMonthAt = sentEvents().length;
  attempt(() => pricing.sendPricingPageView("page", t));
  expectBundle(sentSince(nextMonthAt), [
    ["pricing_view", { source: "page" }],
    ["next_month_pricing_view", { source: "page" }],
  ]);
});
