export type MoveoutUtility = "electric" | "water";
export type MoveoutUtilityChoice = "electric" | "water" | "both";
export type MoveoutBasis = "meter" | "days";
export type DayRule = "actual" | "fixed30";

export type MoveoutSpan = "one_month" | "two_month";
export type MoveoutDateField = "moveoutDate" | "startDate";

export interface DateTouch {
  moveoutDate: boolean;
  startDate: boolean;
}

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

export interface DaySegment {
  month: string; // 'YYYY-MM'
  start: string; // 'YYYY-MM-DD', 양끝 포함
  end: string; // 'YYYY-MM-DD', 양끝 포함
  days: number;
  basisDays: number; // actual: 그 달의 날 수, fixed30: 30
  rawAmount: number; // floor(monthShare * days / basisDays)
  amount: number; // capped 면 monthShare, 아니면 rawAmount
  capped: boolean; // dayRule 'fixed30' 이고 days > 30
}

export interface DaysShare {
  kind: "days";
  utility: MoveoutUtility;
  monthShare: number;
  startDate: string;
  moveoutDate: string;
  occupiedDays: number; // 구간 days 의 합
  basisDays: number | null; // one_month 면 그 구간의 basisDays, two_month 면 null
  span: MoveoutSpan;
  segments: DaySegment[]; // one_month 하나, two_month [앞 달, 퇴실 달]
  capped: boolean; // 구간 하나라도 capped
  amount: number; // segments[].amount 의 합
}

export type UtilityShare = MeterShare | DaysShare;

export interface MoveoutResult {
  unitName: string;
  moveoutDate: string;
  basis: MoveoutBasis;
  dayRule: DayRule | null; // basis 'meter' 면 null
  span: MoveoutSpan; // basis 'meter' 면 'one_month'
  capped: boolean; // shares 가운데 하나라도 capped
  shares: UtilityShare[]; // utility 'both' 면 [전기, 수도], 아니면 하나
  total: number; // shares[].amount 의 합
}

export type MoveoutError =
  | { kind: "meter_decreased"; utility: MoveoutUtility } // AC-i3-003, 01.meter_error
  | { kind: "date_format"; field: MoveoutDateField } // AC-i4-003, i4.01.moveout_date_error | i4.01.start_date_error
  | { kind: "moveout_before_start" } // AC-i4-002, i4.01.moveout_date_error
  | { kind: "start_too_early" } // AC-i4-002, i4.01.start_date_error
  | { kind: "date_out_of_range" }; // AC-i3-003, 01.date_error. TASK-1 이 뺀다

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

// '2026-12-10' 이면 true, '2026-12-32'·'20261201'·'' 이면 false
export function isIsoDate(value: string): boolean {
  return parseDate(value) !== null;
}

// '2026-12-10' -> '2026-11-01', '2027-01-05' -> '2026-12-01'. 날짜가 아니면 ''
export function prevMonthStart(date: string): string {
  const ms = parseDate(date);
  if (ms === null) return "";
  const parsed = new Date(ms);
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth() - 1, 1),
  )
    .toISOString()
    .slice(0, 10);
}

// 같은 달이면 구간 하나, end 의 바로 앞 달에서 시작하면 둘. 그 밖(두 날짜가 올바르지 않거나 end 가 앞서거나 두 달 넘게 벌어짐)은 []
export function monthSegments(
  start: string,
  end: string,
): Array<{ month: string; start: string; end: string; days: number }> {
  if (!isIsoDate(start) || !isIsoDate(end) || start > end) return [];
  if (start.slice(0, 7) === end.slice(0, 7)) {
    return [
      {
        month: end.slice(0, 7),
        start,
        end,
        days: occupiedDays(start, end),
      },
    ];
  }
  if (start.slice(0, 7) === prevMonthStart(end).slice(0, 7)) {
    const startMonthLastDay = `${start.slice(0, 8)}${String(
      daysInMonth(start),
    ).padStart(2, "0")}`;
    return [
      {
        month: start.slice(0, 7),
        start,
        end: startMonthLastDay,
        days: occupiedDays(start, startMonthLastDay),
      },
      {
        month: end.slice(0, 7),
        start: firstDayOfMonth(end),
        end,
        days: occupiedDays(firstDayOfMonth(end), end),
      },
    ];
  }
  return [];
}

// result.span
export function moveoutSpan(result: MoveoutResult): MoveoutSpan {
  return result.span;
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

// 정수 나눗셈. 소수 연산 없이 몫을 구한다
function floorDiv(dividend: number, divisor: number): number {
  return (dividend - (dividend % divisor)) / divisor;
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
  const segments: DaySegment[] = monthSegments(
    input.startDate,
    input.moveoutDate,
  ).map((segment) => {
    const basisDays =
      input.dayRule === "actual"
        ? daysInMonth(segment.start)
        : FIXED_BASIS_DAYS;
    const rawAmount = floorDiv(monthShare * segment.days, basisDays);
    const capped =
      input.dayRule === "fixed30" && segment.days > FIXED_BASIS_DAYS;
    return {
      ...segment,
      basisDays,
      rawAmount,
      amount: capped ? monthShare : rawAmount,
      capped,
    };
  });
  if (segments.length === 0) return null;
  return {
    kind: "days",
    utility,
    monthShare,
    startDate: input.startDate,
    moveoutDate: input.moveoutDate,
    occupiedDays: segments.reduce((sum, segment) => sum + segment.days, 0),
    basisDays: segments.length === 1 ? segments[0].basisDays : null,
    span: segments.length === 2 ? "two_month" : "one_month",
    segments,
    capped: segments.some((segment) => segment.capped),
    amount: segments.reduce((sum, segment) => sum + segment.amount, 0),
  };
}

// 오류가 있으면 incomplete 보다 invalid 를 먼저 돌려준다(눈금 오류는 그 공과금 칸이 다 차 있을 때만 판정)
// 날짜 꼴 오류는 칸을 떠난(touched) 뒤에만 낸다. 범위 오류는 두 날짜가 모두 올바르면 touched 와 무관하게 낸다
export function calcMoveout(
  input: MoveoutInput,
  opts?: { touched?: DateTouch },
): MoveoutOutcome {
  const touched = opts?.touched ?? { moveoutDate: true, startDate: true };
  const utilities: MoveoutUtility[] =
    input.utility === "both" ? ["electric", "water"] : [input.utility];

  const errors: MoveoutError[] = [];
  if (input.basis === "meter") {
    for (const utility of utilities) {
      if (isMeterDecreased(input.meter[utility])) {
        errors.push({ kind: "meter_decreased", utility });
      }
    }
  }
  const moveoutValid = isIsoDate(input.moveoutDate);
  const startValid = isIsoDate(input.startDate);
  if (input.moveoutDate !== "" && !moveoutValid && touched.moveoutDate) {
    errors.push({ kind: "date_format", field: "moveoutDate" });
  }
  if (
    input.basis === "days" &&
    input.startDate !== "" &&
    !startValid &&
    touched.startDate
  ) {
    errors.push({ kind: "date_format", field: "startDate" });
  }
  if (input.basis === "days" && moveoutValid && startValid) {
    if (input.moveoutDate < input.startDate) {
      errors.push({ kind: "moveout_before_start" });
    } else if (
      input.startDate.slice(0, 7) !== input.moveoutDate.slice(0, 7) &&
      input.startDate.slice(0, 7) !==
        prevMonthStart(input.moveoutDate).slice(0, 7)
    ) {
      errors.push({ kind: "start_too_early" });
    }
  }
  if (errors.length > 0) return { ok: false, reason: "invalid", errors };

  if (!moveoutValid) return { ok: false, reason: "incomplete" };
  if (input.basis === "days" && !startValid) {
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
      span: shares.some(
        (share) => share.kind === "days" && share.span === "two_month",
      )
        ? "two_month"
        : "one_month",
      capped: shares.some((share) => share.kind === "days" && share.capped),
      shares,
      total: shares.reduce((sum, share) => sum + share.amount, 0),
    },
  };
}
