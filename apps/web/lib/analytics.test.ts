// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  CONSENT_STORAGE_KEY,
  CYCLE_RETURN_SENT_STORAGE_KEY,
  FIRST_NOTICE_STORAGE_KEY,
  HISTORY_CLICK_SESSION_KEY,
  HISTORY_CLICK_SESSION_TTL_MS,
  MIDMONTH_CLICK_SESSION_KEY,
  MIDMONTH_CLICK_SESSION_TTL_MS,
  NEXT_MONTH_SESSION_KEY,
  NEXT_MONTH_SESSION_TTL_MS,
  NEXT_MONTH_STARTED_KEY,
  createMidmonthViewTracker,
  getConsent,
  hasNextMonthStarted,
  hasRecentHistoryDoorClick,
  hasRecentMidmonthDoorClick,
  hasRecentNextMonthStart,
  maybeTrackCycleReturn,
  onConsentChange,
  recordFirstNotice,
  setConsent,
  subscribeConsent,
  track,
  trackHistoryDoorClick,
  trackHistoryDoorView,
  trackMidmonthDoorClick,
  trackNextMonthStart,
} from "./analytics";

const MEASUREMENT_ID = "G-TEST123";
const DAY_MS = 86_400_000;
const FIRST_NOTICE_AT = new Date("2026-10-01T00:00:00.000Z");
const CALC_START = {
  name: "calc_start",
  params: { utility: "electric", method: "proportional" },
} as const;

// window.dataLayer 를 읽거나 쓴 횟수를 센다
function watchDataLayer() {
  const touched = { count: 0 };
  Object.defineProperty(window, "dataLayer", {
    configurable: true,
    get() {
      touched.count += 1;
      return undefined;
    },
    set() {
      touched.count += 1;
    },
  });
  return touched;
}

// gtag 로 쌓인 항목을 일반 배열로 바꿔 돌려준다
function gtagCalls(): unknown[][] {
  return (window.dataLayer ?? []).map((entry) =>
    Array.from(entry as ArrayLike<unknown>),
  );
}

function sentEvents(): unknown[][] {
  return gtagCalls().filter((call) => call[0] === "event");
}

function gtagScripts(): HTMLScriptElement[] {
  return Array.from(document.querySelectorAll("script")).filter((script) =>
    script.src.startsWith("https://www.googletagmanager.com/gtag/js"),
  );
}

function daysAfterFirstNotice(days: number): Date {
  return new Date(FIRST_NOTICE_AT.getTime() + days * DAY_MS);
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", MEASUREMENT_ID);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  Reflect.deleteProperty(window, "dataLayer");
  Reflect.deleteProperty(window, "gtag");
  document.head.innerHTML = "";
});

describe("동의 값과 구독", () => {
  test("동의 값은 granted 와 denied 만 읽고 그 밖의 값이나 빈 저장소는 null 이다", () => {
    expect(getConsent()).toBeNull();

    localStorage.setItem(CONSENT_STORAGE_KEY, "maybe");
    expect(getConsent()).toBeNull();

    setConsent("denied");
    expect(getConsent()).toBe("denied");
  });

  test("저장소에 쓰지 못해도 이번 방문에서 고른 동의 값을 돌려준다", () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("쓰기 거부", "SecurityError");
      });

    try {
      setConsent("denied");
      expect(getConsent()).toBe("denied");
    } finally {
      // 모듈에 남은 값을 저장에 성공한 호출로 비운다
      setItem.mockRestore();
      setConsent("denied");
    }
  });

  test("동의를 바꾸면 구독한 쪽에 알리고 구독을 끊으면 알리지 않는다", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeConsent(onChange);

    setConsent("granted");
    expect(onChange).toHaveBeenCalledTimes(1);

    unsubscribe();
    setConsent("denied");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test("동의를 바꿀 때마다 동의 변경 구독자가 방금 정한 값을 받는다", () => {
    const received: string[] = [];
    const unsubscribe = onConsentChange((consent) => received.push(consent));

    try {
      setConsent("granted");
      setConsent("denied");

      expect(received).toEqual(["granted", "denied"]);
    } finally {
      unsubscribe();
    }
  });

  test("동의 변경 구독을 끊으면 이후 동의 변경을 받지 않는다", () => {
    const listener = vi.fn();
    const unsubscribe = onConsentChange(listener);

    setConsent("granted");
    unsubscribe();
    setConsent("denied");

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith("granted", "this_tab");
  });
});

// 다른 탭이 저장소 값을 바꿨을 때 브라우저가 이 탭에 보내는 storage 이벤트를 흉내 낸다
function sendStorage(key: string, newValue: string | null): void {
  window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
}

describe("다른 탭 동의 알림", () => {
  test.each(["granted", "denied"] as const)(
    "다른 탭이 동의 값 %s 를 저장하면 구독자가 그 값을 다른 탭 출처로 한 번 받는다",
    (consent) => {
      const listener = vi.fn();
      const unsubscribe = onConsentChange(listener);

      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, consent);
        sendStorage(CONSENT_STORAGE_KEY, consent);

        expect(listener.mock.calls).toEqual([[consent, "other_tab"]]);
      } finally {
        unsubscribe();
      }
    },
  );

  test("다른 탭이 동의를 저장했다는 알림을 받아도 이 탭은 저장소에 다시 쓰지 않는다", () => {
    const unsubscribe = onConsentChange(() => {});
    localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    try {
      sendStorage(CONSENT_STORAGE_KEY, "granted");

      expect(setItem).not.toHaveBeenCalled();
    } finally {
      setItem.mockRestore();
      unsubscribe();
    }
  });

  test.each([
    ["동의 값이 지워지면", CONSENT_STORAGE_KEY, null],
    ["동의 값이 granted·denied 가 아니면", CONSENT_STORAGE_KEY, "maybe"],
    ["다른 키에 granted 를 쓰면", FIRST_NOTICE_STORAGE_KEY, "granted"],
  ])(
    "다른 탭에서 %s 구독자는 아무것도 받지 않는다",
    (_title, key, newValue) => {
      const listener = vi.fn();
      const unsubscribe = onConsentChange(listener);

      try {
        sendStorage(key, newValue);

        expect(listener).not.toHaveBeenCalled();
      } finally {
        unsubscribe();
      }
    },
  );

  test("동의 변경 구독을 끊은 뒤에는 다른 탭이 동의를 저장해도 받지 않는다", () => {
    const listener = vi.fn();
    const unsubscribe = onConsentChange(listener);

    unsubscribe();
    sendStorage(CONSENT_STORAGE_KEY, "granted");
    sendStorage(CONSENT_STORAGE_KEY, "denied");

    expect(listener).not.toHaveBeenCalled();
  });
});

describe("동의 전후 지표 전송", () => {
  test("동의 전에 이벤트를 보내도 dataLayer 를 만지지 않고 gtag 스크립트도 싣지 않는다", () => {
    const touched = watchDataLayer();

    track(CALC_START);

    expect(touched.count).toBe(0);
    expect(gtagScripts()).toHaveLength(0);
  });

  test("거절한 뒤 이벤트를 보내도 dataLayer 를 만지지 않고 gtag 스크립트도 싣지 않는다", () => {
    const touched = watchDataLayer();
    setConsent("denied");

    track(CALC_START);

    expect(touched.count).toBe(0);
    expect(gtagScripts()).toHaveLength(0);
  });

  test("동의한 뒤 이벤트를 보내면 dataLayer 에 이벤트 이름과 params 가 쌓인다", () => {
    setConsent("granted");

    track(CALC_START);

    expect(sentEvents()).toEqual([
      ["event", "calc_start", { utility: "electric", method: "proportional" }],
    ]);
  });

  test("동의하면 측정 ID 로 구성한 gtag 스크립트를 한 번만 싣는다", () => {
    setConsent("granted");
    track(CALC_START);
    track(CALC_START);

    expect(gtagScripts().map((script) => script.src)).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`,
    ]);
    expect(gtagCalls().filter((call) => call[0] === "config")).toEqual([
      ["config", MEASUREMENT_ID],
    ]);
  });

  test("측정 ID 가 없으면 동의해도 dataLayer 를 만지지 않고 스크립트도 싣지 않는다", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
    const touched = watchDataLayer();
    setConsent("granted");

    track(CALC_START);

    expect(touched.count).toBe(0);
    expect(gtagScripts()).toHaveLength(0);
  });

  test("동의로 gtag 를 켠 뒤 거절로 바꾸면 이벤트를 더 보내지 않는다", () => {
    setConsent("granted");
    setConsent("denied");

    track(CALC_START);

    expect(sentEvents()).toEqual([]);
  });
});

describe("첫 안내문 뒤 다시 돌아온 계산(cycle_return)", () => {
  beforeEach(() => {
    localStorage.setItem(
      FIRST_NOTICE_STORAGE_KEY,
      FIRST_NOTICE_AT.toISOString(),
    );
    setConsent("granted");
  });

  test.each([
    ["20일에 1밀리초 모자라면 보내지 않는다", 20 * DAY_MS - 1, []],
    ["20일이 지났으면 20 으로 보낸다", 20 * DAY_MS, [20]],
    ["40일을 채우고 하루가 덜 지났으면 40 으로 보낸다", 41 * DAY_MS - 1, [40]],
    ["41일이 지났으면 보내지 않는다", 41 * DAY_MS, []],
  ])("%s", (_title, elapsedMs, expectedDays) => {
    maybeTrackCycleReturn(new Date(FIRST_NOTICE_AT.getTime() + elapsedMs));

    expect(sentEvents()).toEqual(
      expectedDays.map((days) => [
        "event",
        "cycle_return",
        { days_since_first_notice: days },
      ]),
    );
  });

  test("한 번 보낸 뒤에는 기간 안이어도 다시 보내지 않는다", () => {
    maybeTrackCycleReturn(daysAfterFirstNotice(25));
    maybeTrackCycleReturn(daysAfterFirstNotice(26));

    expect(sentEvents()).toEqual([
      ["event", "cycle_return", { days_since_first_notice: 25 }],
    ]);
    expect(localStorage.getItem(CYCLE_RETURN_SENT_STORAGE_KEY)).not.toBeNull();
  });

  test("첫 안내문 시각이 없거나 날짜가 아니면 보내지 않는다", () => {
    localStorage.removeItem(FIRST_NOTICE_STORAGE_KEY);
    maybeTrackCycleReturn(daysAfterFirstNotice(25));

    localStorage.setItem(FIRST_NOTICE_STORAGE_KEY, "어제");
    maybeTrackCycleReturn(daysAfterFirstNotice(25));

    expect(sentEvents()).toEqual([]);
  });

  test("거절한 뒤에는 보내지 않고 보냈다는 표지도 남기지 않는다", () => {
    setConsent("denied");

    maybeTrackCycleReturn(daysAfterFirstNotice(25));

    expect(sentEvents()).toEqual([]);
    expect(localStorage.getItem(CYCLE_RETURN_SENT_STORAGE_KEY)).toBeNull();
  });
});

describe("다음 달 정산 시작 뒤 30분 안 판정", () => {
  const STARTED_AT = new Date("2026-11-18T09:00:00.000Z");

  beforeEach(() => {
    sessionStorage.clear();
  });

  test("표지를 쓴 지 정확히 30분이 지났으면 아직 30분 안이다", () => {
    sessionStorage.setItem(NEXT_MONTH_SESSION_KEY, STARTED_AT.toISOString());

    const now = new Date(STARTED_AT.getTime() + NEXT_MONTH_SESSION_TTL_MS);

    expect(hasRecentNextMonthStart(now)).toBe(true);
  });

  test("표지를 쓴 지 30분에서 1밀리초가 더 지났으면 30분 안이 아니다", () => {
    sessionStorage.setItem(NEXT_MONTH_SESSION_KEY, STARTED_AT.toISOString());

    const now = new Date(STARTED_AT.getTime() + NEXT_MONTH_SESSION_TTL_MS + 1);

    expect(hasRecentNextMonthStart(now)).toBe(false);
  });

  test("표지가 없거나 시각 글자가 아니면 30분 안이 아니다", () => {
    expect(hasRecentNextMonthStart(STARTED_AT)).toBe(false);

    sessionStorage.setItem(NEXT_MONTH_SESSION_KEY, "방금");
    expect(hasRecentNextMonthStart(STARTED_AT)).toBe(false);

    sessionStorage.setItem(NEXT_MONTH_SESSION_KEY, "");
    expect(hasRecentNextMonthStart(STARTED_AT)).toBe(false);
  });
});

describe("다음 달 정산 시작 표지 쓰기", () => {
  const STARTED_AT = new Date("2026-11-18T09:00:00.000Z");

  beforeEach(() => {
    sessionStorage.clear();
  });

  test("동의했고 측정 ID 가 있으면 두 표지에 같은 시각을 쓴다", () => {
    setConsent("granted");

    trackNextMonthStart("shown", STARTED_AT);

    expect(sessionStorage.getItem(NEXT_MONTH_SESSION_KEY)).toBe(
      STARTED_AT.toISOString(),
    );
    expect(localStorage.getItem(NEXT_MONTH_STARTED_KEY)).toBe(
      STARTED_AT.toISOString(),
    );
    expect(hasNextMonthStarted()).toBe(true);
  });

  test("측정 ID 가 비어 있으면 동의해도 표지를 쓰지 않는다", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
    setConsent("granted");

    trackNextMonthStart("shown", STARTED_AT);

    expect(sessionStorage.getItem(NEXT_MONTH_SESSION_KEY)).toBeNull();
    expect(localStorage.getItem(NEXT_MONTH_STARTED_KEY)).toBeNull();
    expect(hasNextMonthStarted()).toBe(false);
  });

  test("동의하지 않았으면 표지를 쓰지 않는다", () => {
    trackNextMonthStart("none", STARTED_AT);

    expect(sessionStorage.getItem(NEXT_MONTH_SESSION_KEY)).toBeNull();
    expect(localStorage.getItem(NEXT_MONTH_STARTED_KEY)).toBeNull();
  });

  test("저장소가 쓰기를 거부해도 표지와 첫 안내문 시각을 쓸 때 예외가 나지 않는다", () => {
    setConsent("granted");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("쓰기 거부", "SecurityError");
    });

    try {
      expect(() => trackNextMonthStart("shown", STARTED_AT)).not.toThrow();
      expect(() => recordFirstNotice(STARTED_AT)).not.toThrow();
    } finally {
      vi.restoreAllMocks();
    }
  });

  test("저장소가 읽기를 거부하면 30분 안 판정과 시작 표지 확인이 던지지 않고 false 다", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("읽기 거부", "SecurityError");
    });

    try {
      expect(hasRecentNextMonthStart(STARTED_AT)).toBe(false);
      expect(hasNextMonthStarted()).toBe(false);
    } finally {
      vi.restoreAllMocks();
    }
  });
});

describe("이력 입구 이벤트와 표지", () => {
  const CLICKED_AT = new Date("2026-11-18T09:00:00.000Z");

  beforeEach(() => {
    sessionStorage.clear();
  });

  test("동의했으면 입구 노출 이벤트가 자리 값과 함께 한 줄 쌓인다", () => {
    setConsent("granted");

    trackHistoryDoorView("after_notice");

    expect(sentEvents()).toEqual([
      ["event", "history_door_view", { placement: "after_notice" }],
    ]);
  });

  test.each([
    ["동의 전에는", () => {}],
    ["거절한 뒤에는", () => setConsent("denied")],
  ])("%s 입구를 보여도 dataLayer 를 만지지 않는다", (_title, prepare) => {
    const touched = watchDataLayer();
    prepare();

    trackHistoryDoorView("next_month");

    expect(touched.count).toBe(0);
  });

  test("동의했으면 입구를 누를 때 클릭과 이력 가격 조회 이벤트가 나가고 표지에 누른 시각이 남는다", () => {
    setConsent("granted");

    trackHistoryDoorClick("next_month", CLICKED_AT);

    expect(sentEvents()).toEqual([
      ["event", "history_door_click", { placement: "next_month" }],
      ["event", "pricing_view", { source: "history" }],
    ]);
    expect(sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY)).toBe(
      CLICKED_AT.toISOString(),
    );
  });

  test("입구를 두 번 누르면 이벤트가 두 번씩 나가고 표지는 뒤에 누른 시각이 된다", () => {
    setConsent("granted");
    const secondClickAt = new Date(CLICKED_AT.getTime() + 60_000);

    trackHistoryDoorClick("after_notice", CLICKED_AT);
    trackHistoryDoorClick("after_notice", secondClickAt);

    expect(
      sentEvents().filter((call) => call[1] === "history_door_click"),
    ).toHaveLength(2);
    expect(
      sentEvents().filter((call) => call[1] === "pricing_view"),
    ).toHaveLength(2);
    expect(sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY)).toBe(
      secondClickAt.toISOString(),
    );
  });

  test("다음 달 정산을 시작한 표지가 있으면 입구를 누를 때 다음 달 가격 조회 이벤트도 나간다", () => {
    localStorage.setItem(NEXT_MONTH_STARTED_KEY, CLICKED_AT.toISOString());
    setConsent("granted");

    trackHistoryDoorClick("next_month", CLICKED_AT);

    expect(sentEvents()).toEqual([
      ["event", "history_door_click", { placement: "next_month" }],
      ["event", "pricing_view", { source: "history" }],
      ["event", "next_month_pricing_view", { source: "history" }],
    ]);
  });

  test.each([
    ["동의 전에는", () => {}],
    ["거절한 뒤에는", () => setConsent("denied")],
    [
      "측정 ID 가 비어 있으면 동의해도",
      () => {
        vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
        setConsent("granted");
      },
    ],
  ])("%s 입구를 눌러도 이벤트도 표지도 남기지 않는다", (_title, prepare) => {
    const touched = watchDataLayer();
    prepare();

    trackHistoryDoorClick("next_month", CLICKED_AT);

    expect(touched.count).toBe(0);
    expect(sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY)).toBeNull();
  });

  test("저장소가 쓰기를 거부해도 입구 클릭은 던지지 않고 이벤트는 나간다", () => {
    setConsent("granted");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("쓰기 거부", "SecurityError");
    });

    try {
      expect(() =>
        trackHistoryDoorClick("after_notice", CLICKED_AT),
      ).not.toThrow();
      expect(sentEvents()).toEqual([
        ["event", "history_door_click", { placement: "after_notice" }],
        ["event", "pricing_view", { source: "history" }],
      ]);
    } finally {
      vi.restoreAllMocks();
    }
  });

  test("저장소가 읽기를 거부하면 입구를 최근에 눌렀는지 던지지 않고 false 다", () => {
    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, CLICKED_AT.toISOString());
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("읽기 거부", "SecurityError");
    });

    try {
      expect(hasRecentHistoryDoorClick(CLICKED_AT)).toBe(false);
    } finally {
      vi.restoreAllMocks();
    }
  });

  test("입구를 누른 지 정확히 30분이 지났으면 아직 30분 안이다", () => {
    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, CLICKED_AT.toISOString());

    const now = new Date(CLICKED_AT.getTime() + HISTORY_CLICK_SESSION_TTL_MS);

    expect(hasRecentHistoryDoorClick(now)).toBe(true);
  });

  test("입구를 누른 지 30분에서 1밀리초가 더 지났으면 30분 안이 아니다", () => {
    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, CLICKED_AT.toISOString());

    const now = new Date(
      CLICKED_AT.getTime() + HISTORY_CLICK_SESSION_TTL_MS + 1,
    );

    expect(hasRecentHistoryDoorClick(now)).toBe(false);
  });

  test("표지가 없거나 시각 글자가 아니면 입구를 최근에 누른 것이 아니다", () => {
    expect(hasRecentHistoryDoorClick(CLICKED_AT)).toBe(false);

    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, "방금");
    expect(hasRecentHistoryDoorClick(CLICKED_AT)).toBe(false);
  });
});

describe("달 중간 입구 노출·클릭·표지", () => {
  const CLICKED_AT = new Date("2026-11-18T09:00:00.000Z");

  beforeEach(() => {
    sessionStorage.clear();
  });

  test("동의 전에 입구가 보이면 dataLayer 를 만지지 않고 보냈다고 기억하지도 않는다", () => {
    const touched = watchDataLayer();
    const tracker = createMidmonthViewTracker();

    tracker.markVisible();

    expect(touched.count).toBe(0);
    expect(tracker.sent).toBe(false);
  });

  test("동의 전에 보인 입구는 같은 탭에서 동의하는 순간 한 번 보내고 다시 불러도 늘지 않는다", () => {
    const tracker = createMidmonthViewTracker();
    tracker.markVisible();

    setConsent("granted");
    tracker.onConsentGranted();
    tracker.onConsentGranted();
    tracker.markVisible();

    expect(sentEvents()).toEqual([["event", "midmonth_door_view", {}]]);
    expect(tracker.sent).toBe(true);
  });

  test("동의가 먼저면 입구가 보이기 전에는 보내지 않고 처음 보인 순간 한 번 보낸다", () => {
    setConsent("granted");
    const tracker = createMidmonthViewTracker();

    tracker.onConsentGranted();
    expect(sentEvents()).toEqual([]);
    expect(tracker.sent).toBe(false);

    tracker.markVisible();
    tracker.markVisible();

    expect(sentEvents()).toEqual([["event", "midmonth_door_view", {}]]);
    expect(tracker.sent).toBe(true);
  });

  test.each([
    ["거절한 뒤에는", () => setConsent("denied")],
    [
      "측정 ID 가 비어 있으면 동의해도",
      () => {
        vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
        setConsent("granted");
      },
    ],
  ])(
    "%s 입구가 두 번 보여도 보내지 않고 보냈다고 기억하지도 않는다",
    (_title, prepare) => {
      const touched = watchDataLayer();
      prepare();
      const tracker = createMidmonthViewTracker();

      tracker.markVisible();
      tracker.markVisible();
      tracker.onConsentGranted();

      expect(touched.count).toBe(0);
      expect(tracker.sent).toBe(false);
    },
  );

  test("방문마다 객체가 하나라 객체가 둘이면 노출도 둘 나간다", () => {
    setConsent("granted");
    const visitA = createMidmonthViewTracker();
    const visitB = createMidmonthViewTracker();

    visitA.markVisible();
    visitB.markVisible();

    expect(sentEvents()).toEqual([
      ["event", "midmonth_door_view", {}],
      ["event", "midmonth_door_view", {}],
    ]);
  });

  test("동의했으면 입구를 누를 때 클릭과 달 중간 가격 조회가 차례로 나가고 표지에 누른 시각이 남는다", () => {
    setConsent("granted");

    trackMidmonthDoorClick(CLICKED_AT);

    expect(sentEvents()).toEqual([
      ["event", "midmonth_door_click", {}],
      ["event", "pricing_view", { source: "midmonth" }],
    ]);
    expect(sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY)).toBe(
      CLICKED_AT.toISOString(),
    );
  });

  test("다음 달 정산을 시작한 표지가 있으면 입구를 누를 때 다음 달 가격 조회 이벤트도 나간다", () => {
    localStorage.setItem(NEXT_MONTH_STARTED_KEY, CLICKED_AT.toISOString());
    setConsent("granted");

    trackMidmonthDoorClick(CLICKED_AT);

    expect(sentEvents()).toEqual([
      ["event", "midmonth_door_click", {}],
      ["event", "pricing_view", { source: "midmonth" }],
      ["event", "next_month_pricing_view", { source: "midmonth" }],
    ]);
  });

  test.each([
    ["동의 전에는", () => {}],
    ["거절한 뒤에는", () => setConsent("denied")],
    [
      "측정 ID 가 비어 있으면 동의해도",
      () => {
        vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
        setConsent("granted");
      },
    ],
  ])("%s 입구를 눌러도 이벤트도 표지도 남기지 않는다", (_title, prepare) => {
    const touched = watchDataLayer();
    prepare();

    trackMidmonthDoorClick(CLICKED_AT);

    expect(touched.count).toBe(0);
    expect(sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY)).toBeNull();
  });

  test("저장소가 쓰기를 거부해도 입구 클릭은 던지지 않고 이벤트는 나간다", () => {
    setConsent("granted");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("쓰기 거부", "SecurityError");
    });

    try {
      expect(() => trackMidmonthDoorClick(CLICKED_AT)).not.toThrow();
      expect(sentEvents()).toEqual([
        ["event", "midmonth_door_click", {}],
        ["event", "pricing_view", { source: "midmonth" }],
      ]);
    } finally {
      vi.restoreAllMocks();
    }
  });

  test("저장소가 읽기를 거부하면 입구를 최근에 눌렀는지 던지지 않고 false 다", () => {
    sessionStorage.setItem(
      MIDMONTH_CLICK_SESSION_KEY,
      CLICKED_AT.toISOString(),
    );
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("읽기 거부", "SecurityError");
    });

    try {
      expect(hasRecentMidmonthDoorClick(CLICKED_AT)).toBe(false);
    } finally {
      vi.restoreAllMocks();
    }
  });

  test("입구를 누른 지 정확히 30분이 지났으면 아직 30분 안이고 읽어도 표지는 남는다", () => {
    sessionStorage.setItem(
      MIDMONTH_CLICK_SESSION_KEY,
      CLICKED_AT.toISOString(),
    );

    const now = new Date(CLICKED_AT.getTime() + MIDMONTH_CLICK_SESSION_TTL_MS);

    expect(hasRecentMidmonthDoorClick(now)).toBe(true);
    expect(sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY)).toBe(
      CLICKED_AT.toISOString(),
    );
  });

  test("입구를 누른 지 30분에서 1밀리초가 더 지났으면 30분 안이 아니다", () => {
    sessionStorage.setItem(
      MIDMONTH_CLICK_SESSION_KEY,
      CLICKED_AT.toISOString(),
    );

    const now = new Date(
      CLICKED_AT.getTime() + MIDMONTH_CLICK_SESSION_TTL_MS + 1,
    );

    expect(hasRecentMidmonthDoorClick(now)).toBe(false);
  });

  test("표지가 없거나 시각 글자가 아니면 입구를 최근에 누른 것이 아니다", () => {
    expect(hasRecentMidmonthDoorClick(CLICKED_AT)).toBe(false);

    sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, "방금");
    expect(hasRecentMidmonthDoorClick(CLICKED_AT)).toBe(false);
  });
});

describe("첫 안내문 시각 기록", () => {
  const FIRST_AT = new Date("2026-11-18T09:00:00.000Z");
  const LATER_AT = new Date("2026-11-19T09:00:00.000Z");

  test("동의를 정하지 않았으면 시각을 쓰지 않는다", () => {
    recordFirstNotice(FIRST_AT);

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBeNull();
  });

  test("거절했으면 시각을 쓰지 않는다", () => {
    setConsent("denied");

    recordFirstNotice(FIRST_AT);

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBeNull();
  });

  test("동의했고 비어 있으면 그 시각을 쓴다", () => {
    setConsent("granted");

    recordFirstNotice(FIRST_AT);

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBe(
      FIRST_AT.toISOString(),
    );
  });

  test("이미 값이 있으면 동의해도 그 값을 그대로 둔다", () => {
    setConsent("granted");
    recordFirstNotice(FIRST_AT);

    recordFirstNotice(LATER_AT);

    expect(localStorage.getItem(FIRST_NOTICE_STORAGE_KEY)).toBe(
      FIRST_AT.toISOString(),
    );
  });
});
