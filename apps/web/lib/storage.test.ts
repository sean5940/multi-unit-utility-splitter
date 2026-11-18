// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { SettlementInput } from "./split";
import {
  DRAFT_STORAGE_KEY,
  PREV_TOTAL_STORAGE_KEY,
  SETTLEMENT_STORAGE_KEY,
  clearPrevTotalHint,
  loadDraft,
  loadPrevTotalHint,
  loadSettlement,
  nextMonth,
  nextMonthInput,
  prevTotalHintFor,
  saveDraft,
  savePrevTotalHint,
  saveSettlement,
  startNextMonth,
} from "./storage";

const SAVED: SettlementInput = {
  month: "2026-11",
  utility: "water",
  billTotal: 90000,
  billUsage: 500,
  method: "common_split",
  units: [
    { name: "101호", prev: 1000, curr: 1100 },
    { name: "", prev: 1000, curr: 1150 },
  ],
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("정산과 draft 저장", () => {
  test("정산은 localStorage 에, draft 는 sessionStorage 에 따로 저장하고 각각 읽는다", () => {
    saveSettlement(SAVED);
    expect(loadDraft()).toBeNull();

    saveDraft({ ...SAVED, billTotal: null });

    expect(loadSettlement()).toEqual(SAVED);
    expect(loadDraft()).toEqual({ ...SAVED, billTotal: null });
    expect(localStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SETTLEMENT_STORAGE_KEY)).toBeNull();
  });

  test("저장된 값이 없으면 null 이다", () => {
    expect(loadSettlement()).toBeNull();
    expect(loadDraft()).toBeNull();
  });

  test("저장된 값이 JSON 이 아니면 null 이다", () => {
    localStorage.setItem(SETTLEMENT_STORAGE_KEY, "{깨진 값");

    expect(loadSettlement()).toBeNull();
  });

  test("모양이 틀린 값(모르는 방식·빈 호실 목록·문자열 눈금)은 null 이다", () => {
    const store = (value: unknown) =>
      localStorage.setItem(SETTLEMENT_STORAGE_KEY, JSON.stringify(value));

    store({ ...SAVED, method: "weighted" });
    expect(loadSettlement()).toBeNull();

    store({ ...SAVED, units: [] });
    expect(loadSettlement()).toBeNull();

    store({ ...SAVED, units: [{ name: "101호", prev: "1000", curr: 1100 }] });
    expect(loadSettlement()).toBeNull();
  });

  test("저장소가 쓰기를 거부해도 예외 없이 넘어가고 읽기를 거부하면 null 이다", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });
    expect(() => saveSettlement(SAVED)).not.toThrow();
    expect(() => saveDraft(SAVED)).not.toThrow();

    vi.restoreAllMocks();
    saveSettlement(SAVED);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    expect(loadSettlement()).toBeNull();
  });
});

describe("다음 달 정산 입력", () => {
  test("12월 다음은 다음 해 1월이고 그 밖의 달은 한 달 올리며 형식이 틀린 달은 그대로 둔다", () => {
    expect(nextMonth("2026-11")).toBe("2026-12");
    expect(nextMonth("2026-12")).toBe("2027-01");
    expect(nextMonth("2026-01")).toBe("2026-02");
    expect(nextMonth("")).toBe("");
  });

  test("지난달 총액과 고지서 사용량은 비우고 눈금과 달만 다음 달로 옮긴다", () => {
    const next = nextMonthInput(SAVED);

    expect(next).toEqual({
      month: "2026-12",
      utility: "water",
      billTotal: null,
      billUsage: null,
      method: "common_split",
      units: [
        { name: "101호", prev: 1100, curr: null },
        { name: "", prev: 1150, curr: null },
      ],
    });
  });
});

describe("지난달 총액 표지", () => {
  test("지난달 총액이 있는 정산으로 다음 달을 시작하면 그 총액을 돌려주고 원본은 그대로다", () => {
    const base: SettlementInput = JSON.parse(JSON.stringify(SAVED));

    const started = startNextMonth(base);

    expect(started).toEqual({
      input: { ...nextMonthInput(SAVED), billTotal: null },
      prevTotal: 90000,
    });
    expect(base).toEqual(SAVED);
  });

  test("지난달 총액이 비어 있는 정산으로 다음 달을 시작하면 총액은 null 이다", () => {
    const started = startNextMonth({ ...SAVED, billTotal: null });

    expect(started.prevTotal).toBeNull();
  });

  test("표지의 달이 같은 달일 때만 총액을 돌려준다", () => {
    const hint = { month: "2026-12", total: 90000 };

    expect(prevTotalHintFor(hint, "2026-12")).toBe(90000);
    expect(prevTotalHintFor(hint, "2026-11")).toBeNull();
    expect(prevTotalHintFor(null, "2026-12")).toBeNull();
  });

  test("저장한 표지를 읽으면 달과 총액만 돌려주고 지우면 null 이다", () => {
    savePrevTotalHint({ month: "2026-12", total: 90000 });

    const stored = localStorage.getItem(PREV_TOTAL_STORAGE_KEY) ?? "";
    expect(JSON.parse(stored)).toEqual({ month: "2026-12", total: 90000 });
    expect(loadPrevTotalHint()).toEqual({ month: "2026-12", total: 90000 });

    clearPrevTotalHint();

    expect(loadPrevTotalHint()).toBeNull();
  });

  test("총액이 문자열이거나 달이 숫자인 표지는 null 이다", () => {
    localStorage.setItem(
      PREV_TOTAL_STORAGE_KEY,
      JSON.stringify({ month: "2026-12", total: "90000" }),
    );
    expect(loadPrevTotalHint()).toBeNull();

    localStorage.setItem(
      PREV_TOTAL_STORAGE_KEY,
      JSON.stringify({ month: 202612, total: 90000 }),
    );
    expect(loadPrevTotalHint()).toBeNull();
  });

  test("저장소가 쓰기를 거부해도 표지를 쓰고 지울 때 예외가 나지 않는다", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    expect(() =>
      savePrevTotalHint({ month: "2026-12", total: 90000 }),
    ).not.toThrow();
    expect(() => clearPrevTotalHint()).not.toThrow();
  });

  test("저장소가 읽기를 거부하면 표지는 null 이다", () => {
    savePrevTotalHint({ month: "2026-12", total: 90000 });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    expect(loadPrevTotalHint()).toBeNull();
  });
});
