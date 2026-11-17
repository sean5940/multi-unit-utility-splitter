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

const DAY_MS = 86_400_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// 'YYYY-MM-DD' 이고 달력에 있는 날이면 그 날 0시(UTC)의 ms, 아니면 null
function parseDate(date: string): number | null {
  if (!DATE_PATTERN.test(date)) return null;
  const [year, month, day] = date.split("-").map(Number);
  const ms = Date.UTC(year, month - 1, day);
  const back = new Date(ms);
  const sameDay =
    back.getUTCFullYear() === year &&
    back.getUTCMonth() === month - 1 &&
    back.getUTCDate() === day;
  return sameDay ? ms : null;
}

// '2026-12-10' -> 31. 날짜가 아니면 0
export function daysInMonth(date: string): number {
  const ms = parseDate(date);
  if (ms === null) return 0;
  const parsed = new Date(ms);
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth() + 1, 0),
  ).getUTCDate();
}

// ('2026-12-01','2026-12-10') -> 10. 양끝을 넣어 센다. 날짜가 아니거나 end 가 start 보다 앞서면 0
export function occupiedDays(start: string, end: string): number {
  const startMs = parseDate(start);
  const endMs = parseDate(end);
  if (startMs === null || endMs === null || endMs < startMs) return 0;
  return Math.round((endMs - startMs) / DAY_MS) + 1;
}

// '2026-12-10' -> '2026-12-01'. 날짜가 아니면 ''
export function firstDayOfMonth(date: string): string {
  return parseDate(date) === null ? "" : `${date.slice(0, 8)}01`;
}

// 'electric' -> 'kWh', 'water' -> 'm³'
export function utilityUnit(utility: MoveoutUtility): string {
  return utility === "electric" ? "kWh" : "m³";
}

// 일할 시작일 칸이 비어 있을 때만 퇴실일이 속한 달 1일을 돌려준다. 값이 있으면 그대로 둔다
export function fillStartDate(startDate: string, moveoutDate: string): string {
  if (startDate !== "") return startDate;
  return firstDayOfMonth(moveoutDate);
}

// 숫자 아닌 글자를 지우고 maxDigits 자리에서 자른다. 남은 글자가 없으면 null
export function parseCount(raw: string, maxDigits: number): number | null {
  const digits = raw.replace(/\D/g, "").slice(0, maxDigits);
  return digits === "" ? null : Number(digits);
}

function isMeterDecreased(meter: MeterInput): boolean {
  const { billTotal, billUsage, prev, moveout } = meter;
  if (
    billTotal === null ||
    billUsage === null ||
    prev === null ||
    moveout === null
  ) {
    return false;
  }
  return moveout < prev;
}

function isDateOutOfRange(input: MoveoutInput): boolean {
  const startMs = parseDate(input.startDate);
  const moveoutMs = parseDate(input.moveoutDate);
  if (startMs === null || moveoutMs === null) return false;
  const otherMonth =
    input.startDate.slice(0, 7) !== input.moveoutDate.slice(0, 7);
  return moveoutMs < startMs || otherMonth;
}

function meterShare(
  utility: MoveoutUtility,
  meter: MeterInput,
): MeterShare | null {
  const { billTotal, billUsage, prev, moveout } = meter;
  if (
    billTotal === null ||
    billUsage === null ||
    billUsage <= 0 ||
    prev === null ||
    moveout === null
  ) {
    return null;
  }
  const usage = moveout - prev;
  return {
    kind: "meter",
    utility,
    billTotal,
    billUsage,
    unitPriceWon: Math.floor(billTotal / billUsage),
    prev,
    moveout,
    usage,
    amount: Math.floor((billTotal * usage) / billUsage),
  };
}

function daysShare(
  utility: MoveoutUtility,
  input: MoveoutInput,
): DaysShare | null {
  const monthShare = input.monthShare[utility];
  if (monthShare === null || monthShare <= 0) return null;
  const basisDays =
    input.dayRule === "actual"
      ? daysInMonth(input.moveoutDate)
      : FIXED_BASIS_DAYS;
  const days = occupiedDays(input.startDate, input.moveoutDate);
  return {
    kind: "days",
    utility,
    monthShare,
    startDate: input.startDate,
    moveoutDate: input.moveoutDate,
    occupiedDays: days,
    basisDays,
    amount: Math.floor((monthShare * days) / basisDays),
  };
}

// 오류가 있으면 incomplete 보다 invalid 를 먼저 돌려준다(눈금 오류는 그 공과금 칸이 다 차 있을 때만 판정)
export function calcMoveout(input: MoveoutInput): MoveoutOutcome {
  const utilities: MoveoutUtility[] =
    input.utility === "both" ? ["electric", "water"] : [input.utility];

  const errors: MoveoutError[] = [];
  if (input.basis === "meter") {
    for (const utility of utilities) {
      if (isMeterDecreased(input.meter[utility])) {
        errors.push({ kind: "meter_decreased", utility });
      }
    }
  } else if (isDateOutOfRange(input)) {
    errors.push({ kind: "date_out_of_range" });
  }
  if (errors.length > 0) return { ok: false, reason: "invalid", errors };

  if (parseDate(input.moveoutDate) === null) {
    return { ok: false, reason: "incomplete" };
  }
  if (input.basis === "days" && parseDate(input.startDate) === null) {
    return { ok: false, reason: "incomplete" };
  }

  const shares: UtilityShare[] = [];
  for (const utility of utilities) {
    const share =
      input.basis === "meter"
        ? meterShare(utility, input.meter[utility])
        : daysShare(utility, input);
    if (share === null) return { ok: false, reason: "incomplete" };
    shares.push(share);
  }

  return {
    ok: true,
    result: {
      unitName: input.unitName.trim(),
      moveoutDate: input.moveoutDate,
      basis: input.basis,
      dayRule: input.basis === "days" ? input.dayRule : null,
      shares,
      total: shares.reduce((sum, share) => sum + share.amount, 0),
    },
  };
}
