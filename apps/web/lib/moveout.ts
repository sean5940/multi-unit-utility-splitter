export type MoveoutUtility = "electric" | "water";
export type MoveoutUtilityChoice = "electric" | "water" | "both";
export type MoveoutBasis = "meter" | "days";
export type DayRule = "actual" | "fixed30";

export const FIXED_BASIS_DAYS = 30;

export interface MeterInput {
  billTotal: number | null;
  billUsage: number | null;
  prev: number | null;
  moveout: number | null;
}

export interface MoveoutInput {
  unitName: string; // 40자 이하(MAX_UNIT_NAME_LENGTH, lib/settlement-file.ts). 빈 문자열 허용
  moveoutDate: string; // 'YYYY-MM-DD' 또는 ''
  utility: MoveoutUtilityChoice;
  basis: MoveoutBasis;
  startDate: string; // 'YYYY-MM-DD' 또는 ''. basis 'days' 에서만 본다
  dayRule: DayRule; // basis 'days' 에서만 본다
  meter: { electric: MeterInput; water: MeterInput };
  monthShare: { electric: number | null; water: number | null }; // 원
}

// unitName '', 날짜 '', utility 'electric', basis 'meter', dayRule 'actual', 숫자 칸 모두 null
export function emptyMoveoutInput(): MoveoutInput {
  return {
    unitName: "",
    moveoutDate: "",
    utility: "electric",
    basis: "meter",
    startDate: "",
    dayRule: "actual",
    meter: {
      electric: { billTotal: null, billUsage: null, prev: null, moveout: null },
      water: { billTotal: null, billUsage: null, prev: null, moveout: null },
    },
    monthShare: { electric: null, water: null },
  };
}

export interface MeterShare {
  kind: "meter";
  utility: MoveoutUtility;
  billTotal: number;
  billUsage: number;
  unitPriceWon: number; // floor(billTotal / billUsage). 표시용
  prev: number;
  moveout: number;
  usage: number; // usage = moveout - prev
  amount: number; // floor(billTotal * usage / billUsage)
}

export interface DaysShare {
  kind: "days";
  utility: MoveoutUtility;
  monthShare: number;
  startDate: string;
  moveoutDate: string;
  occupiedDays: number; // 양끝 포함
  basisDays: number; // actual: 퇴실일이 속한 달의 날 수, fixed30: 30
  amount: number; // floor(monthShare * occupiedDays / basisDays)
}

export type UtilityShare = MeterShare | DaysShare;

export interface MoveoutResult {
  unitName: string;
  moveoutDate: string;
  basis: MoveoutBasis;
  dayRule: DayRule | null; // basis 'meter' 면 null
  shares: UtilityShare[]; // utility 'both' 면 [전기, 수도], 아니면 하나
  total: number; // shares[].amount 의 합
}

export type MoveoutError =
  | { kind: "meter_decreased"; utility: MoveoutUtility } // AC-i3-003, 01.meter_error
  | { kind: "date_out_of_range" }; // AC-i3-003, 01.date_error

export type MoveoutOutcome =
  | { ok: true; result: MoveoutResult }
  | { ok: false; reason: "incomplete" } // 01.result_empty
  | { ok: false; reason: "invalid"; errors: MoveoutError[] }; // 01.result_blocked, 금액 Key 없음, 복사 비활성

// 오류가 있으면 incomplete 보다 invalid 를 먼저 돌려준다(눈금 오류는 그 공과금 칸이 다 차 있을 때만 판정)
// 스텁: 계산 구현 task 가 채운다
export function calcMoveout(_input: MoveoutInput): MoveoutOutcome {
  return { ok: false, reason: "invalid", errors: [] };
}

// '2026-12-10' -> 31. 스텁: 계산 구현 task 가 채운다
export function daysInMonth(_date: string): number {
  return 0;
}

// ('2026-12-01','2026-12-10') -> 10. 스텁: 계산 구현 task 가 채운다
export function occupiedDays(_start: string, _end: string): number {
  return 0;
}

// '2026-12-10' -> '2026-12-01'. 스텁: 계산 구현 task 가 채운다
export function firstDayOfMonth(_date: string): string {
  return "";
}

// 'electric' -> 'kWh', 'water' -> 'm³'. 스텁: 계산 구현 task 가 채운다
export function utilityUnit(_utility: MoveoutUtility): string {
  return "";
}
