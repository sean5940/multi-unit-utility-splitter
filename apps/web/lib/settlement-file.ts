import { FREE_UNIT_LIMIT, MAX_BILL_TOTAL, MAX_READING } from "./split";
import type { Method, SettlementInput, UnitInput, Utility } from "./split";

export const SETTLEMENT_FILE_FORMAT = "hosil-utility-split/settlement";
export const SETTLEMENT_FILE_VERSION = 1;
export const MAX_SETTLEMENT_FILE_BYTES = 65_536;
export const MAX_UNIT_NAME_LENGTH = 40;

export interface SettlementFile {
  format: typeof SETTLEMENT_FILE_FORMAT;
  version: typeof SETTLEMENT_FILE_VERSION;
  // ISO 8601. 읽을 때는 보지 않는다
  exportedAt: string;
  settlement: SettlementInput;
}

export type SettlementFileError =
  "too_large" | "not_json" | "wrong_format" | "invalid_settlement";

export type ParseSettlementResult =
  | { ok: true; input: SettlementInput }
  | { ok: false; reason: SettlementFileError };

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const UTILITIES: readonly string[] = ["electric", "water"] satisfies Utility[];
const METHODS: readonly string[] = [
  "proportional",
  "equal",
  "common_split",
] satisfies Method[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// null 이거나 0 이상 max 이하 정수
function isCount(value: unknown, max: number): value is number | null {
  if (value === null) return true;
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= max
  );
}

// 규칙을 어기면 null. 모르는 칸은 새 객체에 담지 않는다
function toUnit(value: unknown): UnitInput | null {
  if (!isRecord(value)) return null;
  const { name, prev, curr } = value;
  if (typeof name !== "string" || name.length > MAX_UNIT_NAME_LENGTH) {
    return null;
  }
  if (!isCount(prev, MAX_READING) || !isCount(curr, MAX_READING)) return null;
  return { name, prev, curr };
}

function toSettlement(value: unknown): SettlementInput | null {
  if (!isRecord(value)) return null;
  const { month, utility, billTotal, billUsage, method, units } = value;
  if (typeof month !== "string" || !MONTH_PATTERN.test(month)) return null;
  if (typeof utility !== "string" || !UTILITIES.includes(utility)) return null;
  if (typeof method !== "string" || !METHODS.includes(method)) return null;
  if (!isCount(billTotal, MAX_BILL_TOTAL)) return null;
  if (!isCount(billUsage, MAX_READING)) return null;
  if (!Array.isArray(units)) return null;
  if (units.length < 1 || units.length > FREE_UNIT_LIMIT) return null;
  const parsedUnits: UnitInput[] = [];
  for (const unit of units) {
    const parsed = toUnit(unit);
    if (parsed === null) return null;
    parsedUnits.push(parsed);
  }
  return {
    month,
    utility: utility as Utility,
    billTotal,
    billUsage,
    method: method as Method,
    units: parsedUnits,
  };
}

// 호출자가 넘긴 객체에 금액 같은 칸이 섞여 있어도 파일에 새지 않게 칸을 하나씩 골라 담는다
export function serializeSettlement(
  input: SettlementInput,
  now: Date = new Date(),
): string {
  const file: SettlementFile = {
    format: SETTLEMENT_FILE_FORMAT,
    version: SETTLEMENT_FILE_VERSION,
    exportedAt: now.toISOString(),
    settlement: {
      month: input.month,
      utility: input.utility,
      billTotal: input.billTotal,
      billUsage: input.billUsage,
      method: input.method,
      units: input.units.map(({ name, prev, curr }) => ({ name, prev, curr })),
    },
  };
  return JSON.stringify(file, null, 2);
}

export function parseSettlementFile(text: string): ParseSettlementResult {
  if (new TextEncoder().encode(text).length > MAX_SETTLEMENT_FILE_BYTES) {
    return { ok: false, reason: "too_large" };
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: "not_json" };
  }
  if (
    !isRecord(data) ||
    data.format !== SETTLEMENT_FILE_FORMAT ||
    data.version !== SETTLEMENT_FILE_VERSION
  ) {
    return { ok: false, reason: "wrong_format" };
  }
  const input = toSettlement(data.settlement);
  if (input === null) return { ok: false, reason: "invalid_settlement" };
  return { ok: true, input };
}

export function settlementFileName(input: SettlementInput): string {
  return MONTH_PATTERN.test(input.month)
    ? `공과금정산-${input.month}.json`
    : "공과금정산.json";
}

export function isEmptyInput(input: SettlementInput): boolean {
  return (
    input.billTotal === null &&
    input.billUsage === null &&
    input.units.every(
      (unit) => unit.name === "" && unit.prev === null && unit.curr === null,
    )
  );
}

// input.month 가 YYYY-MM 이 아니면 true('' 포함)
export function isSettlementMonthMissing(input: SettlementInput): boolean {
  return !MONTH_PATTERN.test(input.month);
}

export function downloadSettlement(input: SettlementInput): void {
  const blob = new Blob([serializeSettlement(input)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = settlementFileName(input);
  document.body.appendChild(link);
  link.click();
  link.remove();
  // 바로 해제하면 일부 브라우저에서 내려받기가 끊겨 잠시 뒤에 해제한다
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// 크기는 읽기 전에 file.size 로 먼저 판정한다. 읽기 오류도 거절 결과로 돌려준다
export function readSettlementFile(file: File): Promise<ParseSettlementResult> {
  if (file.size > MAX_SETTLEMENT_FILE_BYTES) {
    return Promise.resolve({ ok: false, reason: "too_large" });
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(parseSettlementFile(String(reader.result)));
    reader.onerror = () => resolve({ ok: false, reason: "not_json" });
    reader.readAsText(file);
  });
}
