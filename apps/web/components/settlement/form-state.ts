import {
  MAX_BILL_TOTAL,
  MAX_READING,
  type Method,
  type SettlementInput,
  type Utility,
} from "../../lib/split";

export const BILL_TOTAL_MAX_DIGITS = String(MAX_BILL_TOTAL).length;
export const READING_MAX_DIGITS = String(MAX_READING).length;

// 칸에 든 값은 모두 문자열이다. 빈 칸은 빈 문자열로 둔다
export interface UnitFormState {
  id: number;
  name: string;
  prev: string;
  curr: string;
}

export interface FormState {
  month: string;
  utility: Utility;
  method: Method;
  billTotal: string;
  billUsage: string;
  units: UnitFormState[];
}

// 숫자만 남기고 maxDigits 자리에서 자른다. 앞자리 0 은 그대로 둔다
export function sanitizeDigits(raw: string, maxDigits: number): string {
  return raw.replace(/\D/g, "").slice(0, maxDigits);
}

function toCount(value: string): number | null {
  return /^\d+$/.test(value) ? Number(value) : null;
}

function fromCount(value: number | null): string {
  return value === null ? "" : String(value);
}

export function toInput(form: FormState): SettlementInput {
  return {
    month: form.month,
    utility: form.utility,
    billTotal: toCount(form.billTotal),
    billUsage: toCount(form.billUsage),
    method: form.method,
    units: form.units.map((unit) => ({
      name: unit.name,
      prev: toCount(unit.prev),
      curr: toCount(unit.curr),
    })),
  };
}

// 호실 id 는 1부터 순서대로 붙인다
export function fromInput(input: SettlementInput): FormState {
  return {
    month: input.month,
    utility: input.utility,
    method: input.method,
    billTotal: fromCount(input.billTotal),
    billUsage: fromCount(input.billUsage),
    units: input.units.map((unit, index) => ({
      id: index + 1,
      name: unit.name,
      prev: fromCount(unit.prev),
      curr: fromCount(unit.curr),
    })),
  };
}
