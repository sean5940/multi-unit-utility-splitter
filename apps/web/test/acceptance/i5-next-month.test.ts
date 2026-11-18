// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { isAwaitingBillTotal, splitBill } from "../../lib/split";
import {
  clearPrevTotalHint,
  loadPrevTotalHint,
  nextMonthInput,
  prevTotalHintFor,
  savePrevTotalHint,
  startNextMonth,
} from "../../lib/storage";
import {
  AWAITING_INPUT,
  FIRST_NOTICE_KEY,
  MINUTE_MS,
  NEXT_MONTH_SESSION_KEY,
  NEXT_MONTH_STARTED_KEY,
  PREV_TOTAL_KEY,
  SETTLEMENT_BASE,
  attempt,
} from "./support/i5-base";

type AnalyticsModule = typeof import("../../lib/analytics");

// 동의 값을 모듈이 기억하더라도 시험마다 처음 상태에서 시작하게 새로 불러온다
async function freshAnalytics(): Promise<AnalyticsModule> {
  vi.resetModules();
  return import("../../lib/analytics");
}

function dataLayerEvents(name: string): unknown[][] {
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  return (layer ?? [])
    .map((item) =>
      typeof item === "object" && item !== null && "length" in item
        ? Array.from(item as ArrayLike<unknown>)
        : item,
    )
    .filter(
      (entry): entry is unknown[] =>
        Array.isArray(entry) && entry[0] === "event" && entry[1] === name,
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

test("TC-multi-unit-utility-splitter-i5-002 startNextMonth 가 총액을 비운 다음 달 입력과 지난달 총액을 돌려주고 참고 문구 표지는 같은 달에만 값을 낸다", () => {
  const base = structuredClone(SETTLEMENT_BASE);
  const before = structuredClone(base);
  const started = attempt(() => startNextMonth(base));
  expect(started).toMatchObject({ prevTotal: 90000 });
  const { input } = started as { input: typeof base };
  expect(input).toEqual({ ...nextMonthInput(before), billTotal: null });
  expect(input.month).toBe("2026-12");
  expect(input.billTotal).toBeNull();
  expect(input.units.map((unit) => unit.prev)).toEqual([1100, 1150, 1200]);
  expect(input.units.map((unit) => unit.curr)).toEqual([null, null, null]);
  expect(base).toEqual(before);

  expect(
    attempt(() => startNextMonth({ ...before, billTotal: null })),
  ).toMatchObject({ prevTotal: null });

  const hint = { month: "2026-12", total: 90000 };
  expect(attempt(() => prevTotalHintFor(hint, "2026-12"))).toBe(90000);
  expect(attempt(() => prevTotalHintFor(hint, "2027-01"))).toBeNull();
  expect(attempt(() => prevTotalHintFor(null, "2026-12"))).toBeNull();

  attempt(() => savePrevTotalHint({ month: "2026-12", total: 90000 }));
  const saved = localStorage.getItem(PREV_TOTAL_KEY);
  expect(saved === null ? null : JSON.parse(saved)).toEqual({
    month: "2026-12",
    total: 90000,
  });
  expect(attempt(() => loadPrevTotalHint())).toEqual({
    month: "2026-12",
    total: 90000,
  });

  attempt(() => clearPrevTotalHint());
  expect(attempt(() => loadPrevTotalHint())).toBeNull();
  for (const broken of ["not json", '{"month":"2026-12"}']) {
    localStorage.setItem(PREV_TOTAL_KEY, broken);
    expect(attempt(() => loadPrevTotalHint())).toBeNull();
  }
});

test("TC-multi-unit-utility-splitter-i5-004 isAwaitingBillTotal 이 총액만 빈 입력에만 true 다", () => {
  const awaiting = structuredClone(AWAITING_INPUT);
  const before = structuredClone(awaiting);

  expect(attempt(() => isAwaitingBillTotal(awaiting))).toBe(true);
  expect(splitBill(awaiting).ok).toBe(false);

  const withTotal = { ...before, billTotal: 90000 };
  expect(attempt(() => isAwaitingBillTotal(withTotal))).toBe(false);
  const outcome = splitBill(withTotal);
  expect(outcome.ok).toBe(true);
  expect(
    outcome.ok ? outcome.result.units.map((unit) => unit.amount) : null,
  ).toEqual([20000, 30000, 40000]);

  const missingReading = {
    ...before,
    units: before.units.map((unit, index) =>
      index === 0 ? { ...unit, curr: null } : unit,
    ),
  };
  expect(attempt(() => isAwaitingBillTotal(missingReading))).toBe(false);

  const decreased = {
    ...before,
    units: before.units.map((unit, index) =>
      index === 2 ? { ...unit, curr: 1050 } : unit,
    ),
  };
  expect(attempt(() => isAwaitingBillTotal(decreased))).toBe(false);

  expect(awaiting).toEqual(before);
});

test("TC-multi-unit-utility-splitter-i5-007 trackNextMonthStart 는 동의 granted 일 때만 이벤트와 두 표지를 쓰고 hasRecentNextMonthStart 는 30분 안에만 true 다", async () => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST000000");
  const analytics = await freshAnalytics();
  const t = new Date("2026-12-05T09:00:00.000Z");
  const markers = () => ({
    session: sessionStorage.getItem(NEXT_MONTH_SESSION_KEY),
    started: localStorage.getItem(NEXT_MONTH_STARTED_KEY),
  });

  // 동의를 정하지 않았을 때와 거절했을 때는 아무것도 남지 않는다
  for (const consent of [null, "denied"] as const) {
    if (consent) analytics.setConsent(consent);
    attempt(() => analytics.trackNextMonthStart("shown", t));
    expect(dataLayerEvents("next_month_start")).toEqual([]);
    expect(markers()).toEqual({ session: null, started: null });
    expect(attempt(() => analytics.hasRecentNextMonthStart(t))).toBe(false);
    expect(attempt(() => analytics.hasNextMonthStarted())).toBe(false);
  }

  analytics.setConsent("granted");
  attempt(() => analytics.trackNextMonthStart("none", t));
  expect(dataLayerEvents("next_month_start")).toEqual([
    ["event", "next_month_start", { prev_total_hint: "none" }],
  ]);
  expect(markers().session).not.toBeNull();
  expect(markers().started).not.toBeNull();
  expect(attempt(() => analytics.hasNextMonthStarted())).toBe(true);
  expect(
    attempt(() =>
      analytics.hasRecentNextMonthStart(new Date(t.getTime() + 29 * MINUTE_MS)),
    ),
  ).toBe(true);
  expect(
    attempt(() =>
      analytics.hasRecentNextMonthStart(new Date(t.getTime() + 31 * MINUTE_MS)),
    ),
  ).toBe(false);
  expect(markers().session).not.toBeNull();
  expect(markers().started).not.toBeNull();
  expect(analytics.NEXT_MONTH_SESSION_TTL_MS).toBe(1800000);
});

test("TC-multi-unit-utility-splitter-i5-011 recordFirstNotice 는 동의 granted 이고 시각이 비었을 때만 한 번 쓴다", async () => {
  const analytics = await freshAnalytics();
  const t1 = new Date("2026-12-05T09:00:00.000Z");
  const t2 = new Date("2026-12-06T09:00:00.000Z");
  const firstNotice = () => localStorage.getItem(FIRST_NOTICE_KEY);

  attempt(() => analytics.recordFirstNotice(t1));
  expect(firstNotice()).toBeNull();
  analytics.setConsent("denied");
  attempt(() => analytics.recordFirstNotice(t1));
  expect(firstNotice()).toBeNull();

  analytics.setConsent("granted");
  attempt(() => analytics.recordFirstNotice(t1));
  expect(firstNotice()).toBe(t1.toISOString());
  attempt(() => analytics.recordFirstNotice(t2));
  expect(firstNotice()).toBe(t1.toISOString());

  analytics.setConsent("denied");
  attempt(() => analytics.recordFirstNotice(t2));
  expect(firstNotice()).toBe(t1.toISOString());
});
