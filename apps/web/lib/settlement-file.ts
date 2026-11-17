import type { SettlementInput } from "./split";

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

// 스텁: 정산 파일 쓰기·읽기는 TASK-1 이 채운다
export function serializeSettlement(
  _input: SettlementInput,
  _now?: Date,
): string {
  return "";
}

export function parseSettlementFile(_text: string): ParseSettlementResult {
  return { ok: false, reason: "not_json" };
}

export function settlementFileName(_input: SettlementInput): string {
  return "";
}

export function isEmptyInput(_input: SettlementInput): boolean {
  return false;
}

export function downloadSettlement(_input: SettlementInput): void {
  // 스텁: TASK-1 이 채운다
}

export function readSettlementFile(
  _file: File,
): Promise<ParseSettlementResult> {
  return Promise.resolve({ ok: false, reason: "not_json" });
}
