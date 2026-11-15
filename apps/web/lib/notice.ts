import type { SettlementInput, SplitResult } from "./split";

export const REFERENCE_NOTE = "사설 계량기 눈금으로 나눈 참고 금액입니다.";

// 스텁: 안내문 본문은 TASK-2 가 채운다
export function buildNoticeText(
  _input: SettlementInput,
  _result: SplitResult,
  _unitIndex: number,
): string {
  return "";
}
