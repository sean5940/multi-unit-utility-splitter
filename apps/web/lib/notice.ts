import { FIRST_NOTICE_STORAGE_KEY, getConsent, track } from "./analytics";
import { formatRatio, formatWon } from "./format";
import type { Method, SettlementInput, SplitResult } from "./split";

export const REFERENCE_NOTE = "사설 계량기 눈금으로 나눈 참고 금액입니다.";

const METHOD_LABEL: Record<Method, string> = {
  proportional: "사용량 비례",
  equal: "균등",
  common_split: "공용분 분리",
};

// 호실 하나의 안내문 본문. 줄은 '\n' 으로 잇고 끝에 개행을 두지 않는다
export function buildNoticeText(
  input: SettlementInput,
  result: SplitResult,
  unitIndex: number,
): string {
  const unit = result.units[unitIndex];
  const utilityLabel = input.utility === "water" ? "수도" : "전기";

  const lines = [
    `${unit.name} ${utilityLabel} 요금 안내`,
    `정산 월 ${input.month}`,
    `지난달 눈금 ${unit.prev}`,
    `이번 달 눈금 ${unit.curr}`,
    `사용량 ${unit.usage}`,
    `배분 비율 ${formatRatio(unit.ratioPct)}(호실 사용량 합 ${result.usageSum} 기준)`,
    `배분 방식 ${METHOD_LABEL[input.method]}`,
  ];

  if (input.method === "common_split" && result.commonPerUnit !== null) {
    lines.push(
      `공용분 ${formatWon(result.commonPerUnit)} 포함(공용 사용량 ${result.commonUsage}, 공용분 ${formatWon(result.commonAmount ?? 0)}을 ${result.units.length}호실이 똑같이 나눔)`,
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

// 동의해서 이벤트가 나가는 때만 첫 안내문 시각을 남긴다(덮어쓰지 않음)
export function trackNoticeGenerate(
  format: "sms" | "pdf",
  units: number,
): void {
  if (getConsent() === "granted") {
    try {
      if (localStorage.getItem(FIRST_NOTICE_STORAGE_KEY) === null) {
        localStorage.setItem(
          FIRST_NOTICE_STORAGE_KEY,
          new Date().toISOString(),
        );
      }
    } catch {
      // 저장소를 못 쓰면 시각을 남기지 않는다
    }
  }
  track({ name: "notice_generate", params: { format, units } });
}
