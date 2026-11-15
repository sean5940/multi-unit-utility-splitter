export type Utility = "electric" | "water";
export type Method = "proportional" | "equal" | "common_split";
export const FREE_UNIT_LIMIT = 4;
export const MAX_BILL_TOTAL = 99_999_999;
export const MAX_READING = 9_999_999;

export interface UnitInput {
  name: string;
  prev: number | null;
  curr: number | null;
}

export interface SettlementInput {
  month: string; // 'YYYY-MM'
  utility: Utility;
  billTotal: number | null; // 원
  billUsage: number | null; // common_split 에서만 필수
  method: Method;
  units: UnitInput[]; // 1..FREE_UNIT_LIMIT
}

export interface UnitResult {
  name: string;
  prev: number;
  curr: number;
  usage: number; // curr - prev
  ratioPct: number; // usage / usageSum * 100, 소수 첫째 자리 반올림 (22.2)
  commonShare: number; // 이 호실에 더한 공용분(원). common_split 이 아니면 0
  remainder: number; // 원 단위 아래를 버려 이 호실에 더한 원. 받은 호실 하나만 0 보다 클 수 있다
  amount: number; // 최종 부담액(원), 정수
}

export interface SplitResult {
  units: UnitResult[];
  usageSum: number;
  commonUsage: number | null; // common_split: billUsage - usageSum
  commonAmount: number | null; // common_split: 호실 commonShare 의 합
  commonPerUnit: number | null; // common_split: floor(commonAmount 정확값 / 호실 수)
  total: number; // = billTotal, units[].amount 의 합과 같다
}

export type SplitError =
  | { kind: "reading_decreased"; unitIndex: number } // AC-003, UX-01 reading_error
  | { kind: "usage_sum_exceeds_bill" } // AC-003, UX-01 usage_sum_error
  | { kind: "incomplete" }; // 빈 칸·사용량 합 0 등. 오류 문구 없이 금액만 숨긴다

export type SplitOutcome =
  { ok: true; result: SplitResult } | { ok: false; errors: SplitError[] };

// 스텁: 계산은 TASK-1 이 채운다
export function splitBill(_input: SettlementInput): SplitOutcome {
  return { ok: false, errors: [] };
}
