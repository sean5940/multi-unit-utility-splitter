import type {
  DayRule,
  MoveoutBasis,
  MoveoutSpan,
  MoveoutUtilityChoice,
} from "./moveout";
import type { Method, Utility } from "./split";

export type Consent = "granted" | "denied";
export type ConsentOrigin = "this_tab" | "other_tab";
export const CONSENT_STORAGE_KEY = "muus.consent.v1";
export type HistoryPlacement = "after_notice" | "next_month";

export type AnalyticsEvent =
  | { name: "calc_start"; params: { utility: Utility; method: Method } }
  | {
      name: "notice_generate";
      params: { format: "sms" | "pdf"; units: number };
    }
  | { name: "unit_limit_hit"; params: Record<string, never> }
  | {
      name: "pricing_view";
      params: {
        source: "dialog" | "page" | "moveout" | "history" | "midmonth";
      };
    }
  | { name: "subscribe_intent_click"; params: { plan: "monthly" | "yearly" } }
  | {
      name: "preregister_submit";
      params: { plan: "monthly" | "yearly" | "none" };
    }
  | { name: "cycle_return"; params: { days_since_first_notice: number } }
  | { name: "moveout_view"; params: Record<string, never> }
  | { name: "moveout_organic_view"; params: Record<string, never> }
  | {
      name: "moveout_calc_complete";
      params: {
        basis: MoveoutBasis;
        utility: MoveoutUtilityChoice;
        day_rule?: DayRule;
        span: MoveoutSpan;
      };
    }
  | {
      name: "moveout_notice_copy";
      params: {
        basis: MoveoutBasis;
        utility: MoveoutUtilityChoice;
        day_rule?: DayRule;
      };
    }
  | { name: "moveout_to_main_click"; params: Record<string, never> }
  | {
      name: "moveout_main_calc_start";
      params: { utility: Utility; method: Method };
    } // calc_start 와 같은 값
  | { name: "moveout_pricing_view"; params: Record<string, never> }
  | {
      name: "moveout_preregister_submit";
      params: { plan: "monthly" | "yearly" | "none" };
    }
  | {
      name: "moveout_calc_two_month";
      params: { utility: MoveoutUtilityChoice; day_rule: DayRule };
    }
  | {
      name: "moveout_two_month_notice_copy";
      params: {
        basis: MoveoutBasis;
        utility: MoveoutUtilityChoice;
        day_rule?: DayRule;
      };
    } // moveout_notice_copy 와 같은 값
  | { name: "moveout_calc_pricing_view"; params: Record<string, never> }
  | { name: "next_month_start"; params: { prev_total_hint: "shown" | "none" } }
  | {
      name: "next_month_notice_generate";
      params: { format: "sms" | "pdf"; units: number };
    } // notice_generate 와 같은 값
  | {
      name: "next_month_pricing_view";
      params: {
        source: "dialog" | "page" | "moveout" | "history" | "midmonth";
      };
    } // pricing_view 와 같은 값
  | { name: "history_door_view"; params: { placement: HistoryPlacement } }
  | { name: "history_door_click"; params: { placement: HistoryPlacement } }
  | {
      name: "history_preregister_submit";
      params: { plan: "monthly" | "yearly" | "none" };
    } // preregister_submit 과 같은 값
  | { name: "midmonth_door_view"; params: Record<string, never> }
  | { name: "midmonth_door_click"; params: Record<string, never> }
  | {
      name: "midmonth_preregister_submit";
      params: { plan: "monthly" | "yearly" | "none" };
    }; // 같은 순간 preregister_submit 과 같은 값

export const FIRST_NOTICE_STORAGE_KEY = "muus.first_notice_at.v1"; // cycle_return 판단용 첫 안내문 시각(ISO)
export const CYCLE_RETURN_SENT_STORAGE_KEY = "muus.cycle_return_sent.v1"; // cycle_return 을 이미 보냈다는 표지
export const NEXT_MONTH_SESSION_KEY = "muus.next_month_start.v1"; // sessionStorage, next_month_start 를 보낸 시각(ISO)
export const NEXT_MONTH_STARTED_KEY = "muus.next_month_started.v1"; // localStorage, next_month_start 를 보낸 시각(ISO)
export const NEXT_MONTH_SESSION_TTL_MS = 30 * 60 * 1000;
export const HISTORY_CLICK_SESSION_KEY = "muus.history_door_click.v1"; // sessionStorage, history_door_click 을 보낸 시각(ISO)
export const HISTORY_CLICK_SESSION_TTL_MS = 30 * 60 * 1000;
export const MIDMONTH_CLICK_SESSION_KEY = "muus.midmonth_door_click.v1"; // sessionStorage, midmonth_door_click 을 보낸 시각(ISO)
export const MIDMONTH_CLICK_SESSION_TTL_MS = 30 * 60 * 1000;

const DAY_MS = 86_400_000;
const CYCLE_RETURN_MIN_DAYS = 20;
const CYCLE_RETURN_MAX_DAYS = 40;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const consentListeners = new Set<() => void>();
const consentChangeListeners = new Set<
  (consent: Consent, origin: ConsentOrigin) => void
>();

// 저장소에 쓰지 못한 방문에서 고른 값이다. 이 값이 없으면 동의 띠가 닫히지 않는다
let unsavedConsent: Consent | null = null;

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : unsavedConsent;
  } catch {
    return unsavedConsent;
  }
}

export function setConsent(consent: Consent): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, consent);
    unsavedConsent = null;
  } catch {
    unsavedConsent = consent;
  }
  loadGtag();
  consentListeners.forEach((listener) => listener());
  consentChangeListeners.forEach((listener) => listener(consent, "this_tab"));
}

// useSyncExternalStore 용. 같은 탭의 setConsent 와 다른 탭의 storage 이벤트를 모두 알린다
export function subscribeConsent(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CONSENT_STORAGE_KEY) onChange();
  };
  consentListeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    consentListeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// setConsent 가 부를 때마다 방금 정한 값을 listener 에 넘긴다. 돌려준 함수로 해제한다
// 같은 탭 setConsent 는 'this_tab' 으로 부른다. 다른 탭이 저장한 동의는 이 모듈을 처음 읽을 때 단
// storage 리스너가 'other_tab' 으로 부른다
export function onConsentChange(
  listener: (consent: Consent, origin: ConsentOrigin) => void,
): () => void {
  consentChangeListeners.add(listener);
  return () => {
    consentChangeListeners.delete(listener);
  };
}

// 다른 탭이 동의 값을 저장하면 이 탭의 동의 변경 구독자에게 알린다. 저장소에는 다시 쓰지 않는다.
// 동의면 구독자가 이벤트를 보내기 전에 gtag 를 먼저 싣는다. 값이 지워졌거나 모르는 값이면 알리지 않는다
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== CONSENT_STORAGE_KEY) return;
    if (event.newValue !== "granted" && event.newValue !== "denied") return;
    const consent: Consent = event.newValue;
    if (consent === "granted") loadGtag();
    consentChangeListeners.forEach((listener) =>
      listener(consent, "other_tab"),
    );
  });
}

function measurementId(): string | undefined {
  return process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || undefined;
}

// 동의했고 측정 ID 가 있을 때만 gtag 를 싣는다. 그 전에는 window.dataLayer 를 만지지 않는다
export function loadGtag(): void {
  const id = measurementId();
  if (!id || getConsent() !== "granted") return;
  if (typeof window.gtag === "function") return;

  const layer = window.dataLayer ?? [];
  window.dataLayer = layer;
  window.gtag = function () {
    // gtag.js 는 rest 배열이 아니라 arguments 객체를 읽는다
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function canTrack(): boolean {
  return Boolean(measurementId()) && getConsent() === "granted";
}

export function track(event: AnalyticsEvent): void {
  if (!canTrack()) return;
  loadGtag();
  window.gtag?.("event", event.name, event.params);
}

// 첫 안내문 뒤 20~40일 사이 첫 계산이면 cycle_return 을 한 번만 보낸다
export function maybeTrackCycleReturn(now: Date = new Date()): void {
  if (!canTrack()) return;
  try {
    if (localStorage.getItem(CYCLE_RETURN_SENT_STORAGE_KEY) !== null) return;
    const firstNoticeAt = localStorage.getItem(FIRST_NOTICE_STORAGE_KEY);
    if (firstNoticeAt === null) return;
    const first = Date.parse(firstNoticeAt);
    if (Number.isNaN(first)) return;
    const days = Math.floor((now.getTime() - first) / DAY_MS);
    if (days < CYCLE_RETURN_MIN_DAYS || days > CYCLE_RETURN_MAX_DAYS) return;
    track({ name: "cycle_return", params: { days_since_first_notice: days } });
    localStorage.setItem(CYCLE_RETURN_SENT_STORAGE_KEY, now.toISOString());
  } catch {
    // 저장소를 못 읽으면 보내지 않는다
  }
}

// 실제로 보낼 수 있을 때(동의 + 측정 ID)만 next_month_start 를 보내고 두 표지를 쓴다.
// 이벤트 없이 표지만 남으면 다음 달 지표의 분모와 분자가 어긋난다. 금액·눈금·호실 이름은 싣지 않는다
export function trackNextMonthStart(
  prevTotalHint: "shown" | "none",
  now: Date = new Date(),
): void {
  if (!canTrack()) return;
  track({
    name: "next_month_start",
    params: { prev_total_hint: prevTotalHint },
  });
  const startedAt = now.toISOString();
  try {
    sessionStorage.setItem(NEXT_MONTH_SESSION_KEY, startedAt);
  } catch {
    // 세션 표지를 못 써도 장기 표지는 쓴다
  }
  try {
    localStorage.setItem(NEXT_MONTH_STARTED_KEY, startedAt);
  } catch {
    // 장기 표지를 못 써도 세션 표지는 남는다
  }
}

// 세션 표지가 있고 30분 안이면 true. 지우지 않는다
export function hasRecentNextMonthStart(now: Date = new Date()): boolean {
  try {
    const raw = sessionStorage.getItem(NEXT_MONTH_SESSION_KEY);
    if (raw === null) return false;
    const startedAt = Date.parse(raw);
    if (Number.isNaN(startedAt)) return false;
    return now.getTime() - startedAt <= NEXT_MONTH_SESSION_TTL_MS;
  } catch {
    return false;
  }
}

// localStorage 표지가 있으면 true
export function hasNextMonthStarted(): boolean {
  try {
    return localStorage.getItem(NEXT_MONTH_STARTED_KEY) !== null;
  } catch {
    return false;
  }
}

// 이력 입구 노출. 동의 granted·측정 ID 일 때만 보낸다. 동의가 나중에 정해져도 따라잡지 않는다
export function trackHistoryDoorView(placement: HistoryPlacement): void {
  if (!canTrack()) return;
  track({ name: "history_door_view", params: { placement } });
}

// 이력 입구 클릭. 누를 때마다 클릭·pricing_view{history}(5차 표지가 있으면 next_month_pricing_view 도)를 보내고
// 실제로 보낸 순간에만 세션 표지를 쓴다. 저장소를 못 쓰면 표지만 건너뛴다
export function trackHistoryDoorClick(
  placement: HistoryPlacement,
  now: Date = new Date(),
): void {
  if (!canTrack()) return;
  track({ name: "history_door_click", params: { placement } });
  track({ name: "pricing_view", params: { source: "history" } });
  if (hasNextMonthStarted()) {
    track({ name: "next_month_pricing_view", params: { source: "history" } });
  }
  try {
    sessionStorage.setItem(HISTORY_CLICK_SESSION_KEY, now.toISOString());
  } catch {
    // 표지를 못 써도 이벤트는 이미 보냈다
  }
}

// 세션 표지가 있고 30분(경계 포함) 안이면 true. 지우지 않는다
export function hasRecentHistoryDoorClick(now: Date = new Date()): boolean {
  try {
    const raw = sessionStorage.getItem(HISTORY_CLICK_SESSION_KEY);
    if (raw === null) return false;
    const clickedAt = Date.parse(raw);
    if (Number.isNaN(clickedAt)) return false;
    return now.getTime() - clickedAt <= HISTORY_CLICK_SESSION_TTL_MS;
  } catch {
    return false;
  }
}

export interface MidmonthViewTracker {
  markVisible(): void; // 입구가 처음 절반 이상 보였다
  onConsentGranted(): void; // 같은 탭 동의 순간
  readonly sent: boolean; // 이 방문에서 보냈는가
}

// 방문마다 하나 만든다. 입구가 처음 절반 이상 보였고 동의 granted·측정 ID 가 갖춰진 순간 midmonth_door_view 를 한 번만 보낸다.
// 보임은 동의와 상관없이 기억해 두고, 동의가 나중에 정해지면 onConsentGranted 에서 따라잡는다.
// sent 는 실제로 보냈을 때만 켠다
export function createMidmonthViewTracker(): MidmonthViewTracker {
  let visible = false;
  let sent = false;

  function trySend() {
    if (sent || !visible || !canTrack()) return;
    track({ name: "midmonth_door_view", params: {} });
    sent = true;
  }

  return {
    markVisible() {
      visible = true;
      trySend();
    },
    onConsentGranted() {
      trySend();
    },
    get sent() {
      return sent;
    },
  };
}

// 달 중간 입구 클릭. 누를 때마다 클릭·pricing_view{midmonth}(5차 표지가 있으면 next_month_pricing_view 도)를 보내고
// 실제로 보낸 순간에만 세션 표지를 쓴다. 저장소를 못 쓰면 표지만 건너뛴다
export function trackMidmonthDoorClick(now: Date = new Date()): void {
  if (!canTrack()) return;
  track({ name: "midmonth_door_click", params: {} });
  track({ name: "pricing_view", params: { source: "midmonth" } });
  if (hasNextMonthStarted()) {
    track({ name: "next_month_pricing_view", params: { source: "midmonth" } });
  }
  try {
    sessionStorage.setItem(MIDMONTH_CLICK_SESSION_KEY, now.toISOString());
  } catch {
    // 표지를 못 써도 이벤트는 이미 보냈다
  }
}

// 세션 표지가 있고 30분(경계 포함) 안이면 true. 지우지 않는다
export function hasRecentMidmonthDoorClick(now: Date = new Date()): boolean {
  try {
    const raw = sessionStorage.getItem(MIDMONTH_CLICK_SESSION_KEY);
    if (raw === null) return false;
    const clickedAt = Date.parse(raw);
    if (Number.isNaN(clickedAt)) return false;
    return now.getTime() - clickedAt <= MIDMONTH_CLICK_SESSION_TTL_MS;
  } catch {
    return false;
  }
}

// 동의했고 첫 안내문 시각이 비었을 때만 now 의 ISO 시각을 쓴다. 이미 있으면 그대로 둔다
export function recordFirstNotice(now: Date = new Date()): void {
  if (getConsent() !== "granted") return;
  try {
    if (localStorage.getItem(FIRST_NOTICE_STORAGE_KEY) === null) {
      localStorage.setItem(FIRST_NOTICE_STORAGE_KEY, now.toISOString());
    }
  } catch {
    // 저장소를 못 쓰면 시각을 남기지 않는다
  }
}
