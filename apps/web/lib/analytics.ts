import type { Method, Utility } from "./split";

export type Consent = "granted" | "denied";
export const CONSENT_STORAGE_KEY = "muus.consent.v1";

export type AnalyticsEvent =
  | { name: "calc_start"; params: { utility: Utility; method: Method } }
  | {
      name: "notice_generate";
      params: { format: "sms" | "pdf"; units: number };
    }
  | { name: "unit_limit_hit"; params: Record<string, never> }
  | { name: "pricing_view"; params: { source: "dialog" | "page" } }
  | { name: "subscribe_intent_click"; params: { plan: "monthly" | "yearly" } }
  | {
      name: "preregister_submit";
      params: { plan: "monthly" | "yearly" | "none" };
    }
  | { name: "cycle_return"; params: { days_since_first_notice: number } };

export const FIRST_NOTICE_STORAGE_KEY = "muus.first_notice_at.v1"; // cycle_return 판단용 첫 안내문 시각(ISO)

// 스텁: 동의 저장과 gtag 전송은 TASK-2 가 채운다
export function getConsent(): Consent | null {
  return null;
}

export function setConsent(_consent: Consent): void {}

export function track(_event: AnalyticsEvent): void {}
