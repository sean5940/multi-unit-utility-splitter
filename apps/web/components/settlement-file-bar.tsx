import type { JSX } from "react";
import type { SettlementInput } from "../lib/split";

export interface SettlementFileBarProps {
  input: SettlementInput;
  // 검사를 통과한 파일만 부른다
  onImport: (input: SettlementInput) => void;
}

// 스텁: 내보내기·가져오기 버튼 줄은 TASK-1 이 채운다
export function SettlementFileBar(_props: SettlementFileBarProps): JSX.Element {
  return <></>;
}
