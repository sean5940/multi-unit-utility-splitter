import { FREE_UNIT_LIMIT, type SettlementInput } from "./split";

export const SETTLEMENT_STORAGE_KEY = "muus.settlement.v1"; // localStorage, 완결된 정산
export const DRAFT_STORAGE_KEY = "muus.draft.v1"; // sessionStorage, 완결 전 입력
export const PREV_TOTAL_STORAGE_KEY = "muus.prev_total.v1"; // localStorage, JSON { month: 'YYYY-MM', total: number }

function isCount(value: unknown): boolean {
  return value === null || typeof value === "number";
}

function isSettlementInput(value: unknown): value is SettlementInput {
  if (typeof value !== "object" || value === null) return false;
  const input = value as Record<string, unknown>;
  if (typeof input.month !== "string") return false;
  if (input.utility !== "electric" && input.utility !== "water") return false;
  if (!isCount(input.billTotal) || !isCount(input.billUsage)) return false;
  if (
    input.method !== "proportional" &&
    input.method !== "equal" &&
    input.method !== "common_split"
  ) {
    return false;
  }
  if (!Array.isArray(input.units)) return false;
  if (input.units.length < 1 || input.units.length > FREE_UNIT_LIMIT) {
    return false;
  }
  return input.units.every((unit: unknown) => {
    if (typeof unit !== "object" || unit === null) return false;
    const row = unit as Record<string, unknown>;
    return (
      typeof row.name === "string" && isCount(row.prev) && isCount(row.curr)
    );
  });
}

// 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)에서는 조용히 건너뛴다
function write(kind: "local" | "session", key: string, input: SettlementInput) {
  try {
    const store = kind === "local" ? localStorage : sessionStorage;
    store.setItem(key, JSON.stringify(input));
  } catch {
    // 저장하지 못해도 계산은 계속된다
  }
}

function read(kind: "local" | "session", key: string): SettlementInput | null {
  try {
    const store = kind === "local" ? localStorage : sessionStorage;
    const raw = store.getItem(key);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSettlementInput(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSettlement(input: SettlementInput): void {
  write("local", SETTLEMENT_STORAGE_KEY, input);
}

export function loadSettlement(): SettlementInput | null {
  return read("local", SETTLEMENT_STORAGE_KEY);
}

export function saveDraft(input: SettlementInput): void {
  write("session", DRAFT_STORAGE_KEY, input);
}

export function loadDraft(): SettlementInput | null {
  return read("session", DRAFT_STORAGE_KEY);
}

// 호실 이름·공과금 종류·방식은 두고, 지난달 이번 달 눈금을 이번 달 지난달 눈금으로 옮긴다.
// 지난달 총액·고지서 사용량을 남기면 눈금만 넣고도 틀린 금액이 나오므로 비운다
export function nextMonthInput(saved: SettlementInput): SettlementInput {
  return {
    ...saved,
    month: nextMonth(saved.month),
    billTotal: null,
    billUsage: null,
    units: saved.units.map((unit) => ({
      name: unit.name,
      prev: unit.curr,
      curr: null,
    })),
  };
}

export function nextMonth(month: string): string {
  const matched = /^(\d{4})-(\d{2})$/.exec(month);
  if (!matched) return month;
  const year = Number(matched[1]);
  const next = Number(matched[2]) + 1;
  if (next > 12) return `${year + 1}-01`;
  return `${year}-${String(next).padStart(2, "0")}`;
}

export interface PrevTotalHint {
  month: string; // 이 문구를 보일 정산 월(다음 달)
  total: number; // 직전 정산 billTotal
}

export interface NextMonthStart {
  input: SettlementInput;
  prevTotal: number | null;
}

// ADR: input = { ...nextMonthInput(base), billTotal: null }, prevTotal = base.billTotal. 순수 함수
export function startNextMonth(base: SettlementInput): NextMonthStart {
  return {
    input: { ...nextMonthInput(base), billTotal: null },
    prevTotal: base.billTotal,
  };
}

// 지난달 총액 참고 문구를 localStorage 에 저장한다. 저장소를 못 쓰면 건너뛴다
export function savePrevTotalHint(hint: PrevTotalHint): void {
  try {
    localStorage.setItem(
      PREV_TOTAL_STORAGE_KEY,
      JSON.stringify({ month: hint.month, total: hint.total }),
    );
  } catch {
    // 저장하지 못해도 이번 화면에서는 상태로 보인다
  }
}

// 없거나 꼴이 틀리거나 읽기를 거부하면 null
export function loadPrevTotalHint(): PrevTotalHint | null {
  try {
    const raw = localStorage.getItem(PREV_TOTAL_STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { month, total } = parsed as Record<string, unknown>;
    if (typeof month !== "string") return null;
    if (typeof total !== "number" || !Number.isFinite(total)) return null;
    return { month, total };
  } catch {
    return null;
  }
}

// 저장한 지난달 총액 참고 문구를 지운다
export function clearPrevTotalHint(): void {
  try {
    localStorage.removeItem(PREV_TOTAL_STORAGE_KEY);
  } catch {
    // 지우지 못해도 계산은 계속된다
  }
}

// hint 가 있고 hint.month === month 면 hint.total, 아니면 null. 순수 함수
export function prevTotalHintFor(
  hint: PrevTotalHint | null,
  month: string,
): number | null {
  return hint !== null && hint.month === month ? hint.total : null;
}
