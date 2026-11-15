import type { SettlementInput } from "./split";

export const SETTLEMENT_STORAGE_KEY = "muus.settlement.v1"; // localStorage, 완결된 정산
export const DRAFT_STORAGE_KEY = "muus.draft.v1"; // sessionStorage, 완결 전 입력

// 스텁: 저장·불러오기는 TASK-1 이 채운다
export function saveSettlement(_input: SettlementInput): void {}

export function loadSettlement(): SettlementInput | null {
  return null;
}

export function saveDraft(_input: SettlementInput): void {}

export function loadDraft(): SettlementInput | null {
  return null;
}

// 반환 타입에 타입 기본값이 없어 입력을 그대로 돌려준다(AC-008 계산은 TASK-1)
export function nextMonthInput(_saved: SettlementInput): SettlementInput {
  return _saved;
}

export function nextMonth(_month: string): string {
  return "";
}
