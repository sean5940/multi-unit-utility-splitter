// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from "vitest";
import { CONSENT_KEY, SETTLEMENT_KEY, attempt } from "./support/i5-base";

type AnalyticsModule = typeof import("../../lib/analytics");

// 동의 값을 모듈이 기억하더라도 처음 상태에서 시작하게 새로 불러온다
async function freshAnalytics(): Promise<AnalyticsModule> {
  vi.resetModules();
  return import("../../lib/analytics");
}

function sendStorage(key: string, newValue: string | null): void {
  window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

test("TC-multi-unit-utility-splitter-i5-013 onConsentChange 가 다른 탭의 동의 저장 변경을 other_tab 으로, 같은 탭 setConsent 를 this_tab 으로 알린다", async () => {
  const analytics = await freshAnalytics();
  const calls: unknown[][] = [];
  const singleCalls: unknown[][] = [];
  const unsubscribe = analytics.onConsentChange((...args: unknown[]) => {
    calls.push(args);
  });
  // 인자 하나만 받는 기존 리스너
  const unsubscribeSingle = analytics.onConsentChange((consent) => {
    singleCalls.push([consent]);
  });

  const storedBefore = localStorage.getItem(CONSENT_KEY);
  sendStorage(CONSENT_KEY, "granted");
  expect(calls).toEqual([["granted", "other_tab"]]);
  expect(singleCalls).toEqual([["granted"]]);
  expect(localStorage.getItem(CONSENT_KEY)).toBe(storedBefore);

  calls.length = 0;
  sendStorage(CONSENT_KEY, "denied");
  expect(calls).toEqual([["denied", "other_tab"]]);

  calls.length = 0;
  sendStorage(CONSENT_KEY, null);
  sendStorage(CONSENT_KEY, "maybe");
  sendStorage(SETTLEMENT_KEY, "granted");
  expect(calls).toEqual([]);

  attempt(() => analytics.setConsent("granted"));
  expect(calls).toEqual([["granted", "this_tab"]]);

  calls.length = 0;
  unsubscribe();
  unsubscribeSingle();
  singleCalls.length = 0;
  sendStorage(CONSENT_KEY, "granted");
  sendStorage(CONSENT_KEY, "denied");
  attempt(() => analytics.setConsent("denied"));
  expect(calls).toEqual([]);
  expect(singleCalls).toEqual([]);
});
