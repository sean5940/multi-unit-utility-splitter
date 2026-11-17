import { FIRST_NOTICE_STORAGE_KEY, track } from "./analytics";
import { formatMonth, formatRatio, formatThousands, formatWon } from "./format";
import type { Method, SettlementInput, SplitResult, Utility } from "./split";

export const REFERENCE_NOTE = "사설 계량기 눈금으로 나눈 참고 금액입니다.";

const UTILITY_LABEL: Record<Utility, string> = {
  electric: "전기",
  water: "수도",
};

const METHOD_LABEL: Record<Method, string> = {
  proportional: "사용량 비례",
  equal: "균등",
  common_split: "공용분 분리",
};

function count(value: number): string {
  return formatThousands(String(value));
}

// 호실 하나의 안내문. 카드 표시와 문자 복사가 같은 문자열을 쓴다
export function buildNoticeText(
  input: SettlementInput,
  result: SplitResult,
  unitIndex: number,
): string {
  const unit = result.units[unitIndex];
  if (!unit) return "";

  const name =
    unit.name.trim() === "" ? `${unitIndex + 1}번째 호실` : unit.name;
  const lines = [
    `${name} ${formatMonth(input.month)} ${UTILITY_LABEL[input.utility]} 요금 안내`,
    `지난달 눈금 ${unit.prev}`,
    `이번 달 눈금 ${unit.curr}`,
    `사용량 ${count(unit.usage)} (호실 사용량 합 ${count(result.usageSum)} 중 ${formatRatio(unit.ratioPct)})`,
    `배분 방식: ${METHOD_LABEL[input.method]}`,
  ];
  if (
    result.commonUsage !== null &&
    result.commonAmount !== null &&
    result.commonPerUnit !== null
  ) {
    lines.push(
      `공용분 ${formatWon(result.commonPerUnit)} 포함(공용 사용량 ${count(result.commonUsage)}, 공용분 ${formatWon(result.commonAmount)}을 ${result.units.length}호실이 똑같이 나눔)`,
    );
  }
  if (unit.remainder > 0) {
    lines.push(
      `원 단위 아래를 버려 남은 ${unit.remainder}원을 사용량이 가장 많은 이 호실에 더했습니다.`,
    );
  }
  lines.push(`부담액 ${formatWon(unit.amount)}`, REFERENCE_NOTE);
  return lines.join("\n");
}

// 첫 안내문 시각은 처음 한 번만 쓰고(깨진 값이면 다시 쓴다) notice_generate 를 보낸다
export function recordNoticeGenerate(
  format: "sms" | "pdf",
  units: number,
  now: Date = new Date(),
): void {
  try {
    const saved = localStorage.getItem(FIRST_NOTICE_STORAGE_KEY);
    if (saved === null || Number.isNaN(Date.parse(saved))) {
      localStorage.setItem(FIRST_NOTICE_STORAGE_KEY, now.toISOString());
    }
  } catch {
    // 저장소를 못 쓰면 첫 시각은 남기지 않는다
  }
  track({ name: "notice_generate", params: { format, units } });
}
