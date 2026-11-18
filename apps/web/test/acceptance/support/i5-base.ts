// 5차 인수 시험이 함께 쓰는 기준 입력과 기대값.
// 구현 상수에 기대지 않으려고 lib 의 값을 가져오지 않고 시험 원문의 글자를 그대로 둔다.
import type { SettlementInput } from "../../../lib/split";
import { BASE_INPUT } from "./i2-base";

export { BASE_EXPECTED, attempt } from "./i2-base";

// 정산 기준 입력: 2026-11 전기 90,000원, 호실 101·102·201, 눈금 1000 → 1100·1150·1200, 사용량 비례
export const SETTLEMENT_BASE: SettlementInput = BASE_INPUT;

// 대기 입력: 다음 달(2026-12) 눈금 1100·1150·1200 → 1200·1300·1400, 고지서 총액만 빈 입력
export const AWAITING_INPUT: SettlementInput = {
  ...BASE_INPUT,
  month: "2026-12",
  billTotal: null,
  units: [
    { name: "101호", prev: 1100, curr: 1200 },
    { name: "102호", prev: 1150, curr: 1300 },
    { name: "201호", prev: 1200, curr: 1400 },
  ],
};

// 「다음 달 정산 시작」 뒤 넣는 이번 달 눈금
export const NEXT_MONTH_READINGS = ["1200", "1300", "1400"] as const;

export const PREV_TOTAL_HINT_TEXT = "지난달 총액 90,000원";
export const TOTAL_WAIT_TEXT = "고지서 총액을 넣으면 호실 금액이 나옵니다.";

export const PREV_TOTAL_KEY = "muus.prev_total.v1";
export const NEXT_MONTH_SESSION_KEY = "muus.next_month_start.v1";
export const NEXT_MONTH_STARTED_KEY = "muus.next_month_started.v1";
export const FIRST_NOTICE_KEY = "muus.first_notice_at.v1";
export const CONSENT_KEY = "muus.consent.v1";
export const SETTLEMENT_KEY = "muus.settlement.v1";

export const MINUTE_MS = 60 * 1000;

// ISO 시각 글자인지(Date 로 읽히고 다시 쓰면 같은 글자)
export function isIsoTime(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && new Date(time).toISOString() === value;
}
